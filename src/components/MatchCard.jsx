import { ArrowLeftRight, Calendar, Eye, MapPin, ShieldCheck } from 'lucide-react';
import { formatDate } from '../utils/formatters';
import { getPublicLocationLabel } from '../utils/validators';

export default function MatchCard({ match, onInitiateVerification, existingCase }) {
  const { lostReport, foundReport, totalScore, label, breakdown, reasons, missingInfo, nextAction, distanceLabel, visualSimilarity } = match;

  const badgeClass =
    totalScore >= 70
      ? 'badge-emerald'
      : totalScore >= 45
      ? 'badge-amber'
      : 'badge-neutral';

  return (
    <div className="glass-card glass-card-hover fade-up" style={{ padding: 22 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className={`badge ${badgeClass}`}>{label}</span>
          <span className="badge badge-cyan">{lostReport.category}</span>
          {(lostReport.isDemo || foundReport.isDemo) && (
            <span className="badge badge-neutral">Demo Record</span>
          )}
        </div>

        <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          <MapPin size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
          {distanceLabel}
        </div>
      </div>

      {/* Side-by-side comparison */}
      <div className="match-compare-grid" style={{ marginBottom: 18 }}>
        <div className="match-item-pane">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span className="badge badge-amber">LOST ITEM</span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              <Calendar size={12} style={{ verticalAlign: 'middle' }} /> {formatDate(lostReport.eventDate)}
            </span>
          </div>
          {lostReport.imageDataUrl && (
            <img
              src={lostReport.imageDataUrl}
              alt={lostReport.itemName}
              style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 10, marginBottom: 10 }}
            />
          )}
          <h4 style={{ fontSize: '1.04rem', marginBottom: 6 }}>{lostReport.itemName}</h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 8 }}>
            {lostReport.description || 'No description provided.'}
          </p>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Colour: <strong style={{ color: 'var(--text-primary)' }}>{lostReport.colour}</strong> •{' '}
            {getPublicLocationLabel(lostReport)}
          </div>
        </div>

        <div className="score-ring-box">
          <ArrowLeftRight size={18} color="#38bdf8" style={{ marginBottom: 6 }} />
          <div className="font-display" style={{ fontSize: '2.1rem', fontWeight: 700, color: '#38bdf8' }}>
            {totalScore}%
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            Weighted Score
            <br />
            (Heuristic)
          </div>
          {visualSimilarity !== null && (
            <div className="badge badge-violet" style={{ marginTop: 8, fontSize: '0.7rem' }}>
              <Eye size={11} /> {Math.round(visualSimilarity * 100)}% Img Hist
            </div>
          )}
        </div>

        <div className="match-item-pane">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span className="badge badge-emerald">FOUND ITEM</span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              <Calendar size={12} style={{ verticalAlign: 'middle' }} /> {formatDate(foundReport.eventDate)}
            </span>
          </div>
          {foundReport.imageDataUrl && (
            <img
              src={foundReport.imageDataUrl}
              alt={foundReport.itemName}
              style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 10, marginBottom: 10 }}
            />
          )}
          <h4 style={{ fontSize: '1.04rem', marginBottom: 6 }}>{foundReport.itemName}</h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 8 }}>
            {foundReport.description || 'No description provided.'}
          </p>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Colour: <strong style={{ color: 'var(--text-primary)' }}>{foundReport.colour}</strong> •{' '}
            {getPublicLocationLabel(foundReport)}
          </div>
        </div>
      </div>

      {/* Transparent 6-factor Breakdown */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
          Transparent Scoring Breakdown (Total 100%)
        </div>
        <div className="grid-3" style={{ gap: 10 }}>
          {breakdown.map((b) => (
            <div key={b.key} style={{ padding: '8px 10px', borderRadius: 10, background: 'rgba(8,14,32,0.6)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.77rem', marginBottom: 5 }}>
                <span>{b.label} ({b.weight}%)</span>
                <strong>{b.weightedPoints}/{b.weight}</strong>
              </div>
              <div className="score-bar-track">
                <div className="score-bar-fill" style={{ width: `${b.score}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Reasons, Missing Info & Next Action */}
      <div className="grid-2" style={{ gap: 12, marginBottom: 16 }}>
        <div style={{ fontSize: '0.83rem' }}>
          <strong style={{ color: '#6ee7b7' }}>Match Reasons:</strong>
          <ul style={{ paddingLeft: 18, marginTop: 4, color: 'var(--text-secondary)' }}>
            {reasons.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
        <div style={{ fontSize: '0.83rem' }}>
          <strong style={{ color: '#fcd34d' }}>Missing / Gaps:</strong>
          {missingInfo.length > 0 ? (
            <ul style={{ paddingLeft: 18, marginTop: 4, color: 'var(--text-secondary)' }}>
              {missingInfo.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          ) : (
            <p style={{ color: 'var(--text-secondary)', marginTop: 4 }}>
              All primary comparison fields provided.
            </p>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingTop: 14, borderTop: '1px solid var(--border-subtle)' }}>
        <div style={{ fontSize: '0.84rem', color: '#bae6fd' }}>
          <strong>Next Action:</strong> {nextAction}
        </div>
        {existingCase ? (
          <span className="badge badge-violet">
            Case Status: {existingCase.status}
          </span>
        ) : (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onInitiateVerification(match)}
          >
            <ShieldCheck size={15} /> Claim &amp; Verify Ownership
          </button>
        )}
      </div>
    </div>
  );
}
