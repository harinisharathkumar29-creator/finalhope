import { useState } from 'react';
import { CheckCircle2, MapPin, Sparkles } from 'lucide-react';

export default function FloatingObject() {
  const [tilt, setTilt] = useState({ x: 4, y: -6 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      x: Number((-py * 16).toFixed(2)),
      y: Number((px * 18).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ x: 4, y: -6 });

  return (
    <div
      className="hero-3d-stage"
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      aria-label="Interactive 3D recovery object showcase"
    >
      <div className="hero-orb-glow" aria-hidden="true" />
      <div className="orbit-ring" aria-hidden="true" />
      <div className="orbit-ring-secondary" aria-hidden="true" />

      <div
        className="floating-object-card"
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateZ(20px)`,
          transition: 'transform 0.18s ease-out',
        }}
      >
        <div className="scan-beam" aria-hidden="true" />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <span className="badge badge-cyan">
            <Sparkles size={12} /> Smart Scan
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID #RF-101</span>
        </div>

        {/* Lightweight custom SVG 3D-shaded backpack + radar beacon */}
        <div style={{ display: 'grid', placeItems: 'center', margin: '8px 0 14px' }}>
          <svg viewBox="0 0 180 150" width="170" height="142" aria-hidden="true">
            <defs>
              <linearGradient id="packBody" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="60%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#020617" />
              </linearGradient>
              <linearGradient id="packGlow" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
            {/* Soft floor shadow */}
            <ellipse cx="90" cy="136" rx="48" ry="8" fill="rgba(56, 189, 248, 0.22)" />
            {/* Handle */}
            <path d="M72 28 C72 14, 108 14, 108 28" fill="none" stroke="url(#packGlow)" strokeWidth="5" strokeLinecap="round" />
            {/* Main backpack body */}
            <rect x="46" y="28" width="88" height="96" rx="22" fill="url(#packBody)" stroke="url(#packGlow)" strokeWidth="2.2" />
            {/* Front pocket */}
            <rect x="56" y="70" width="68" height="44" rx="12" fill="#0b1329" stroke="rgba(56,189,248,0.45)" strokeWidth="1.5" />
            {/* Zipper line */}
            <line x1="64" y1="78" x2="116" y2="78" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 3" />
            {/* Rocket pin distinctive marker */}
            <circle cx="110" cy="52" r="8" fill="rgba(139,92,246,0.28)" stroke="#c084fc" strokeWidth="1.5" />
            <polygon points="110,46 113,55 110,53 107,55" fill="#38bdf8" />
            {/* Location ping rings */}
            <circle cx="90" cy="52" r="28" fill="none" stroke="rgba(56,189,248,0.2)" strokeDasharray="3 4" />
          </svg>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 4 }}>
            Matte Black Backpack
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
            College Central Library • 80 m apart
          </div>
          <div className="score-bar-track" style={{ marginBottom: 8 }}>
            <div className="score-bar-fill" style={{ width: '92%' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#7dd3fc' }}>
            <span>Strong Potential Match</span>
            <strong>92% Overlap</strong>
          </div>
        </div>
      </div>

      {/* Floating ambient telemetry chips */}
      <div
        className="floating-badge-chip float-slow"
        style={{ top: '26px', right: '8px', color: '#6ee7b7' }}
      >
        <CheckCircle2 size={15} /> Ownership Verified
      </div>
      <div
        className="floating-badge-chip float-3d"
        style={{ bottom: '28px', left: '4px', color: '#7dd3fc' }}
      >
        <MapPin size={15} /> Haversine Proximity
      </div>
    </div>
  );
}
