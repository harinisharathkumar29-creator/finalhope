import { COLOUR_PALETTE, ITEM_CATEGORIES } from '../data/categories';

const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB upload sanity guard

function closestPaletteColour(r, g, b) {
  let best = COLOUR_PALETTE[0];
  let bestDist = Infinity;
  for (const c of COLOUR_PALETTE) {
    const [cr, cg, cb] = c.rgb;
    const dist = Math.sqrt((r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2);
    if (dist < bestDist) {
      bestDist = dist;
      best = c;
    }
  }
  return best;
}

function inferCategorySuggestions(fileName = '', aspectRatio = 1, dominantColourName = '') {
  const lower = fileName.toLowerCase();
  const scores = new Map();

  for (const cat of ITEM_CATEGORIES) {
    let score = 0;
    for (const kw of cat.keywords) {
      if (lower.includes(kw)) score += 3;
    }
    if (score > 0) scores.set(cat.label, score);
  }

  // Lightweight heuristic cues (honest geometric/colour hints, not deep ML recognition)
  if (scores.size === 0) {
    if (aspectRatio >= 0.45 && aspectRatio <= 0.65) {
      scores.set('Mobile phones', 1.5);
    } else if (aspectRatio > 1.35) {
      scores.set('Laptops', 1.2);
      scores.set('Wallets', 1.0);
    } else {
      scores.set('Bags', 1.1);
      scores.set('Electronic accessories', 0.9);
    }
    if (dominantColourName === 'Brown / Tan') {
      scores.set('Wallets', (scores.get('Wallets') || 0) + 0.8);
    }
  }

  return Array.from(scores.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([label]) => label);
}

/**
 * Modular Browser-Based Visual Analyzer
 * Extracts image metadata, compact thumbnail, dominant colours, and a 16-bin normalized RGB histogram.
 * Designed so an external ML vision provider can replace `analyzeImageFile` in future versions.
 */
export function analyzeImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No image file provided.'));
      return;
    }
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please upload a valid image file (PNG, JPG, WEBP, or SVG).'));
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      reject(new Error('Image exceeds 8 MB limit. Please select a smaller photograph.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode uploaded image.'));
      img.onload = () => {
        try {
          const width = img.naturalWidth || img.width || 300;
          const height = img.naturalHeight || img.height || 300;
          const aspectRatio = Number((width / Math.max(height, 1)).toFixed(2));

          // 1. Generate lightweight thumbnail for localStorage persistence
          const thumbMax = 260;
          const scale = Math.min(1, thumbMax / Math.max(width, height));
          const thumbW = Math.max(1, Math.round(width * scale));
          const thumbH = Math.max(1, Math.round(height * scale));
          const thumbCanvas = document.createElement('canvas');
          thumbCanvas.width = thumbW;
          thumbCanvas.height = thumbH;
          const thumbCtx = thumbCanvas.getContext('2d');
          thumbCtx.drawImage(img, 0, 0, thumbW, thumbH);
          const thumbnailDataUrl = thumbCanvas.toDataURL('image/jpeg', 0.72);

          // 2. Sample 48x48 grid for colour extraction & 16-bin histogram
          const sampleSize = 48;
          const sampleCanvas = document.createElement('canvas');
          sampleCanvas.width = sampleSize;
          sampleCanvas.height = sampleSize;
          const sCtx = sampleCanvas.getContext('2d');
          sCtx.drawImage(img, 0, 0, sampleSize, sampleSize);
          const pixels = sCtx.getImageData(0, 0, sampleSize, sampleSize).data;

          const colourCounts = new Map();
          const histogram = new Array(16).fill(0);
          let totalSampled = 0;

          // Focus slightly more on center 70% of image to reduce background bias
          for (let y = 0; y < sampleSize; y += 1) {
            for (let x = 0; x < sampleSize; x += 1) {
              const idx = (y * sampleSize + x) * 4;
              const a = pixels[idx + 3];
              if (a < 100) continue;

              const r = pixels[idx];
              const g = pixels[idx + 1];
              const b = pixels[idx + 2];

              const isCenter = x >= 8 && x < 40 && y >= 8 && y < 40;
              const weight = isCenter ? 2 : 1;

              const mapped = closestPaletteColour(r, g, b);
              colourCounts.set(mapped.name, (colourCounts.get(mapped.name) || 0) + weight);

              // 4-bit quantized luminance/channel bucket (16 bins)
              const rBit = r >= 128 ? 8 : 0;
              const gBit = g >= 128 ? 4 : 0;
              const bBit = b >= 128 ? 2 : 0;
              const lumaBit = (r + g + b) / 3 >= 128 ? 1 : 0;
              const bin = rBit + gBit + bBit + lumaBit;
              histogram[bin] += weight;
              totalSampled += weight;
            }
          }

          const normalizedHistogram = histogram.map((v) =>
            totalSampled > 0 ? Number((v / totalSampled).toFixed(4)) : 0
          );

          const topColours = Array.from(colourCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([name, count]) => {
              const paletteObj = COLOUR_PALETTE.find((p) => p.name === name);
              return {
                name,
                hex: paletteObj?.hex || '#94a3b8',
                share: totalSampled > 0 ? Math.round((count / totalSampled) * 100) : 0,
              };
            });

          const dominantColour = topColours[0]?.name || 'Unknown';
          const suggestedCategories = inferCategorySuggestions(
            file.name,
            aspectRatio,
            dominantColour
          );

          resolve({
            thumbnailDataUrl,
            analysis: {
              fileName: file.name,
              fileSizeKb: Math.max(1, Math.round(file.size / 1024)),
              mimeType: file.type,
              dimensions: `${width} × ${height} px`,
              width,
              height,
              aspectRatio,
              dominantColour,
              topColours,
              suggestedCategories,
              histogram: normalizedHistogram,
              methodNote: 'Lightweight client-side Canvas pixel & histogram analysis (no external ML model).',
            },
          });
        } catch (err) {
          reject(new Error(err?.message || 'Image processing failed.'));
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
