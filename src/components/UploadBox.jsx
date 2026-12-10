import { useRef, useState } from 'react';
import { Eye, Image as ImageIcon, Sparkles, Trash2, UploadCloud } from 'lucide-react';
import { analyzeImageFile } from '../services/imageAnalysisService';

export default function UploadBox({ imageDataUrl, imageAnalysis, onImageAnalyzed, onApplySuggestion }) {
  const inputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (file) => {
    if (!file) return;
    setError('');
    setLoading(true);
    try {
      const result = await analyzeImageFile(file);
      onImageAnalyzed({
        imageDataUrl: result.thumbnailDataUrl,
        imageAnalysis: result.analysis,
      });
    } catch (err) {
      setError(err?.message || 'Could not process image.');
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className="glass-card" style={{ padding: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
          <Eye size={18} color="#38bdf8" />
          <span>Visual Object Analyzer</span>
        </div>
        {imageDataUrl && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onImageAnalyzed({ imageDataUrl: null, imageAnalysis: null })}
            style={{ color: '#fda4af' }}
          >
            <Trash2 size={14} /> Remove
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {!imageDataUrl ? (
        <div
          className={`upload-zone ${dragActive ? 'drag-active' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
          }}
        >
          <UploadCloud size={28} color="#38bdf8" style={{ margin: '0 auto 8px' }} />
          <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
            {loading ? 'Running local canvas pixel analysis...' : 'Click or drag an item photo here'}
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
            Extracts dimensions, dominant colours &amp; 16-bin histogram locally in browser
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: 14, alignItems: 'start' }}>
          <img
            src={imageDataUrl}
            alt="Uploaded belonging preview"
            style={{
              width: 110,
              height: 110,
              objectFit: 'cover',
              borderRadius: 12,
              border: '1px solid rgba(56, 189, 248, 0.35)',
            }}
          />
          <div style={{ fontSize: '0.82rem' }}>
            <div style={{ fontWeight: 600, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
              <ImageIcon size={14} color="#38bdf8" /> {imageAnalysis?.fileName || 'Uploaded photo'}
            </div>
            <div style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>
              {imageAnalysis?.dimensions} • {imageAnalysis?.fileSizeKb} KB • Ratio {imageAnalysis?.aspectRatio}
            </div>

            {imageAnalysis?.topColours?.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                {imageAnalysis.topColours.map((col) => (
                  <button
                    key={col.name}
                    type="button"
                    className="quick-chip"
                    onClick={() => onApplySuggestion?.({ colour: col.name })}
                    title="Click to apply detected colour"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  >
                    <span className="color-swatch-dot" style={{ background: col.hex }} />
                    {col.name} ({col.share}%)
                  </button>
                ))}
              </div>
            )}

            {imageAnalysis?.suggestedCategories?.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>
                  <Sparkles size={12} style={{ verticalAlign: 'middle' }} /> Suggested:
                </span>
                {imageAnalysis.suggestedCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className="badge badge-violet"
                    onClick={() => onApplySuggestion?.({ category: cat })}
                    style={{ cursor: 'pointer' }}
                  >
                    + {cat}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {error && (
        <div style={{ marginTop: 10, color: '#fda4af', fontSize: '0.82rem' }}>
          {error}
        </div>
      )}

      <div style={{ marginTop: 10, fontSize: '0.74rem', color: 'var(--text-muted)' }}>
        Modular browser visual processing (Canvas pixel sampling). Does not use external ML weights.
      </div>
    </div>
  );
}
