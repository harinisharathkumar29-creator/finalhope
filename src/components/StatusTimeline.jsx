import { Check } from 'lucide-react';
import { RECOVERY_STATUSES } from '../data/categories';
import { formatDateTime } from '../utils/formatters';

export default function StatusTimeline({ currentStatus, timeline = [] }) {
  const currentIdx = RECOVERY_STATUSES.indexOf(currentStatus);

  return (
    <div className="status-timeline">
      {RECOVERY_STATUSES.map((stepStatus, idx) => {
        const entry = [...timeline].reverse().find((t) => t.status === stepStatus);
        const isCompleted = idx < currentIdx || currentStatus === 'Successfully Returned';
        const isActive = idx === currentIdx && currentStatus !== 'Successfully Returned';

        return (
          <div key={stepStatus} className="timeline-step">
            <div className="timeline-rail">
              <div
                className={`timeline-node ${isCompleted ? 'completed' : ''} ${
                  isActive ? 'active' : ''
                }`}
              >
                {isCompleted ? <Check size={14} /> : idx + 1}
              </div>
              {idx < RECOVERY_STATUSES.length - 1 && (
                <div className={`timeline-line ${isCompleted ? 'completed' : ''}`} />
              )}
            </div>

            <div style={{ paddingBottom: 6 }}>
              <div style={{ fontWeight: 600, fontSize: '0.92rem', color: isActive || isCompleted ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                {stepStatus}
              </div>
              {entry ? (
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                  {entry.note} • <span style={{ color: 'var(--text-muted)' }}>{formatDateTime(entry.timestamp)}</span>
                </div>
              ) : (
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Pending stage</div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
