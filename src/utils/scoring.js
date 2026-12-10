import { COLOUR_PALETTE } from '../data/categories';
import { calculateHaversineKm, distanceToProximityScore, formatDistance } from './distance';

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'near', 'from', 'that', 'this', 'have', 'lost',
  'found', 'item', 'some', 'very', 'around', 'inside', 'outside', 'has', 'had',
  'was', 'were', 'are', 'its', 'my', 'your', 'our', 'about', 'into', 'onto',
]);

export function tokenizeText(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

function jaccardAndOverlapScore(tokensA, tokensB) {
  if (!tokensA.length || !tokensB.length) return 0;
  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  let matches = 0;
  for (const t of setA) {
    if (setB.has(t)) {
      matches += 1;
      continue;
    }
    // Partial prefix/stem check for words >= 4 chars (e.g. backpack/backpacks, sticker/stickers)
    if (t.length >= 4) {
      for (const b of setB) {
        if (b.length >= 4 && (b.startsWith(t.slice(0, 4)) || t.startsWith(b.slice(0, 4)))) {
          matches += 0.75;
          break;
        }
      }
    }
  }
  const denom = Math.max(Math.min(setA.size, setB.size), 1);
  const overlapRatio = matches / denom;
  const unionSize = new Set([...setA, ...setB]).size || 1;
  const jaccard = matches / unionSize;
  return Math.min(1, overlapRatio * 0.65 + jaccard * 0.35);
}

function computeColourSimilarity(colourA = '', colourB = '') {
  const a = String(colourA).toLowerCase().trim();
  const b = String(colourB).toLowerCase().trim();
  if (!a || !b) return null;
  if (a === b) return 1.0;

  const findGroup = (val) =>
    COLOUR_PALETTE.find(
      (c) =>
        c.name.toLowerCase() === val ||
        c.aliases.some((alias) => val.includes(alias) || alias.includes(val))
    );

  const gA = findGroup(a);
  const gB = findGroup(b);
  if (gA && gB && gA.name === gB.name) return 1.0;
  if (a.includes(b) || b.includes(a)) return 0.85;

  // Neutral dark / metallic proximity
  const darkSet = new Set(['Black', 'Silver / Grey']);
  if (gA && gB && darkSet.has(gA.name) && darkSet.has(gB.name)) return 0.45;
  return 0.1;
}

function computeDateCompatibility(lostDateStr, foundDateStr) {
  if (!lostDateStr || !foundDateStr) return { score: null, note: 'One or both dates missing' };
  const lostDate = new Date(lostDateStr);
  const foundDate = new Date(foundDateStr);
  if (Number.isNaN(lostDate.getTime()) || Number.isNaN(foundDate.getTime())) {
    return { score: null, note: 'Invalid date format' };
  }

  const diffDays = (foundDate.getTime() - lostDate.getTime()) / (1000 * 60 * 60 * 24);
  // Found slightly before lost (e.g. timezone/memory error up to 1 day) is still plausible, > 2 days before lost is unlikely
  if (diffDays < -2) {
    return { score: 0.1, note: `Found ${Math.abs(Math.round(diffDays))} days before reported loss` };
  }
  if (diffDays <= 1) {
    return { score: 1.0, note: 'Same day / immediate timeframe' };
  }
  if (diffDays <= 4) {
    return { score: 0.82, note: `Found ${Math.round(diffDays)} days after loss` };
  }
  if (diffDays <= 14) {
    return { score: 0.58, note: `Found ${Math.round(diffDays)} days after loss` };
  }
  if (diffDays <= 45) {
    return { score: 0.3, note: `Found ${Math.round(diffDays)} days later` };
  }
  return { score: 0.12, note: 'Large time gap between dates' };
}

function computeVisualImageSimilarity(analysisA, analysisB) {
  if (!analysisA?.histogram || !analysisB?.histogram) return null;
  const hA = analysisA.histogram;
  const hB = analysisB.histogram;
  const len = Math.min(hA.length, hB.length);
  if (!len) return null;

  let intersection = 0;
  for (let i = 0; i < len; i += 1) {
    intersection += Math.min(hA[i], hB[i]);
  }
  return Math.max(0, Math.min(1, Number(intersection.toFixed(2))));
}

/**
 * Transparent Weighted Matching Engine
 * Weights:
 * - Object category similarity: 20%
 * - Description keyword similarity: 20%
 * - Colour similarity: 10%
 * - Distinctive characteristics: 20%
 * - Location proximity: 20%
 * - Date compatibility: 10%
 */
export function scoreLostFoundPair(lostReport, foundReport) {
  const reasons = [];
  const missingInfo = [];

  // 1. Category similarity (20%)
  const sameCategory =
    lostReport.category &&
    foundReport.category &&
    lostReport.category.toLowerCase() === foundReport.category.toLowerCase();
  const categoryScore = sameCategory ? 1.0 : 0.0;
  if (sameCategory) {
    reasons.push(`Exact category match: ${lostReport.category}`);
  }

  // 2. Description keyword similarity (20%)
  const descTokensA = tokenizeText(`${lostReport.itemName || ''} ${lostReport.description || ''}`);
  const descTokensB = tokenizeText(`${foundReport.itemName || ''} ${foundReport.description || ''}`);
  const descriptionScore = jaccardAndOverlapScore(descTokensA, descTokensB);
  if (descriptionScore >= 0.45) {
    reasons.push('Strong overlap in item name and appearance keywords');
  } else if (!lostReport.description || !foundReport.description) {
    missingInfo.push('Detailed appearance description is missing on one report');
  }

  // 3. Colour similarity (10%)
  const rawColour = computeColourSimilarity(lostReport.colour, foundReport.colour);
  const colourScore = rawColour === null ? 0.25 : rawColour;
  if (rawColour === null) {
    missingInfo.push('Colour information not provided on both reports');
  } else if (rawColour >= 0.85) {
    reasons.push(`Matching colour profile (${lostReport.colour})`);
  }

  // 4. Distinctive characteristics (20%)
  // Note: Compare public features + private/distinctive clues internally without exposing private text
  const featTokensA = tokenizeText(
    `${lostReport.distinctiveFeatures || ''} ${lostReport.privateVerificationClue || ''} ${lostReport.description || ''}`
  );
  const featTokensB = tokenizeText(
    `${foundReport.distinctiveFeatures || ''} ${foundReport.privateVerificationClue || ''} ${foundReport.description || ''}`
  );
  const hasFeatureText =
    Boolean(lostReport.distinctiveFeatures || lostReport.privateVerificationClue) &&
    Boolean(foundReport.distinctiveFeatures || foundReport.privateVerificationClue);
  const distinctiveScore = jaccardAndOverlapScore(featTokensA, featTokensB);
  if (!hasFeatureText) {
    missingInfo.push('Unique marks, stickers, or identifying clues are incomplete');
  } else if (distinctiveScore >= 0.4) {
    reasons.push('Shared distinctive markers or identifying traits detected');
  }

  // 5. Location proximity (20%)
  const distanceKm = calculateHaversineKm(
    lostReport.coordinates?.lat,
    lostReport.coordinates?.lng,
    foundReport.coordinates?.lat,
    foundReport.coordinates?.lng
  );
  let locationScore = distanceToProximityScore(distanceKm);
  if (locationScore === null) {
    // Fallback to location text matching if coordinates absent
    const locTokensA = tokenizeText(lostReport.locationLabel || '');
    const locTokensB = tokenizeText(foundReport.locationLabel || '');
    locationScore = jaccardAndOverlapScore(locTokensA, locTokensB);
    missingInfo.push('Exact coordinates unavailable; compared location names instead');
  } else if (distanceKm <= 0.6) {
    reasons.push(`High geographical proximity (${formatDistance(distanceKm)})`);
  }

  // 6. Date compatibility (10%)
  const dateEval = computeDateCompatibility(lostReport.eventDate, foundReport.eventDate);
  const dateScore = dateEval.score === null ? 0.35 : dateEval.score;
  if (dateEval.score === null) {
    missingInfo.push(dateEval.note);
  } else if (dateEval.score >= 0.8) {
    reasons.push(dateEval.note);
  }

  // Lightweight visual histogram comparison (informational bonus/context)
  const visualSimilarity = computeVisualImageSimilarity(
    lostReport.imageAnalysis,
    foundReport.imageAnalysis
  );
  if (visualSimilarity !== null && visualSimilarity >= 0.65) {
    reasons.push(`Lightweight colour-histogram image similarity (${Math.round(visualSimilarity * 100)}%)`);
  }

  const weighted =
    categoryScore * 20 +
    descriptionScore * 20 +
    colourScore * 10 +
    distinctiveScore * 20 +
    locationScore * 20 +
    dateScore * 10;

  const totalScore = Math.round(Math.max(0, Math.min(100, weighted)));

  let label = 'Low Similarity';
  if (totalScore >= 70) {
    label = 'Strong Potential Match';
  } else if (totalScore >= 45) {
    label = 'Possible Match';
  }

  let nextAction = 'Monitor for closer reports or add more identifying clues.';
  if (totalScore >= 70) {
    nextAction = 'Initiate ownership verification by submitting unique hidden details.';
  } else if (totalScore >= 45) {
    nextAction = 'Review comparison details and request clarification if traits align.';
  }

  if (reasons.length === 0) {
    reasons.push('Limited overlap across primary attributes.');
  }

  return {
    id: `${lostReport.id}__${foundReport.id}`,
    lostReportId: lostReport.id,
    foundReportId: foundReport.id,
    totalScore,
    label,
    distanceKm,
    distanceLabel: formatDistance(distanceKm),
    visualSimilarity,
    breakdown: [
      { key: 'category', label: 'Object Category', weight: 20, score: Math.round(categoryScore * 100), weightedPoints: Math.round(categoryScore * 20) },
      { key: 'description', label: 'Description Keywords', weight: 20, score: Math.round(descriptionScore * 100), weightedPoints: Math.round(descriptionScore * 20) },
      { key: 'colour', label: 'Colour Similarity', weight: 10, score: Math.round(colourScore * 100), weightedPoints: Math.round(colourScore * 10) },
      { key: 'distinctive', label: 'Distinctive Traits', weight: 20, score: Math.round(distinctiveScore * 100), weightedPoints: Math.round(distinctiveScore * 20) },
      { key: 'location', label: 'Location Proximity', weight: 20, score: Math.round(locationScore * 100), weightedPoints: Math.round(locationScore * 20) },
      { key: 'date', label: 'Date Compatibility', weight: 10, score: Math.round(dateScore * 100), weightedPoints: Math.round(dateScore * 10) },
    ],
    reasons,
    missingInfo,
    nextAction,
  };
}
