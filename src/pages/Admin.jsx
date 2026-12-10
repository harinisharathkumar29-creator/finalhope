import { useState } from 'react';
import { AlertTriangle, Database, RotateCcw, Trash2 } from 'lucide-react';
import { useAppState } from '../services/AppContext';
import { findAllMatchPairs } from '../services/matchingService';
import { formatDate } from '../utils/formatters';

export default function Admin() {
  const { appState, resetDemo, clearAll } = useAppState();
  const [notice, setNotice] = useState('');

  const lostCount = appState.reports.filter((r) => r.type === 'lost').length;
  const foundCount = appState.reports.filter((r) => r.type === 'found').length;
  const potentialMatches = findAllMatchPairs(appState.reports, 45).length;
  const completedRecoveries = appState.cases.filter(
    (c) => c.status === 'Successfully Returned'
  ).length;
  const tokensAwarded = appState.tokenLedger
    .filter((t) => t.type === 'earn')
    .reduce((sum, t) => sum + t.amount, 0);

  const handleResetDemo = () => {
    resetDemo();
    setNotice('Demo dataset restored in localStorage.');
  };

  const handleClearAll = () => {
    clearAll();
    setNotice('All local reports, cases, and ledger entries cleared (empty-state testing mode).');
  };

  return (
    <section className="page-section">
      <div className="container">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 22 }}>
          <div>
            <span className="badge badge-violet" style={{ marginBottom: 10 }}>Hackathon Demonstration Panel</span>
            <h1 className="section-title">Admin &amp; Demo Controls</h1>
            <p className="section-subtitle">
              Inspect locally stored records, verify sample demo data tags, or reset state for live hackathon demos.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleResetDemo}>
              <RotateCcw size={15} /> Reset Demo Data
            </button>
            <button type="button" className="btn btn-danger btn-sm" onClick={handleClearAll}>
              <Trash2 size={15} /> Clear All (Test Empty States)
            </button>
          </div>
        </div>

        <div className="prototype-notice prototype-notice-amber" style={{ marginBottom: 22 }}>
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Demonstration Notice:</strong> This panel is for hackathon inspection and local
            <code>localStorage</code> management only. It does not claim backend authentication or production
            administrative security.
          </div>
        </div>

        {notice && (
          <div className="prototype-notice" style={{ marginBottom: 20 }}>
            <Database size={16} style={{ flexShrink: 0 }} />
            <span>{notice}</span>
          </div>
        )}

        <div className="grid-3" style={{ marginBottom: 24 }}>
          <div className="glass-card stat-card">
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Total Reports</div>
            <div className="stat-value gradient-text">{appState.reports.length}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {lostCount} Lost • {foundCount} Found
            </div>
          </div>
          <div className="glass-card stat-card">
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Potential Matches</div>
            <div className="stat-value" style={{ color: '#38bdf8' }}>{potentialMatches}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Score ≥ 45%</div>
          </div>
          <div className="glass-card stat-card">
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Recoveries &amp; Tokens</div>
            <div className="stat-value" style={{ color: '#6ee7b7' }}>{completedRecoveries} / {tokensAwarded}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Completed recoveries / Tokens awarded</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: '1.15rem', marginBottom: 14 }}>All Local Reports Registry</h3>
          {appState.reports.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>
              Storage is currently empty. Click &ldquo;Reset Demo Data&rdquo; above to restore sample hackathon records.
            </p>
          ) : (
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Type</th>
                    <th>Item</th>
                    <th>Category</th>
                    <th>Location</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Origin</th>
                  </tr>
                </thead>
                <tbody>
                  {appState.reports.map((r) => (
                    <tr key={r.id}>
                      <td><code>{r.id}</code></td>
                      <td>
                        <span className={`badge ${r.type === 'lost' ? 'badge-amber' : 'badge-emerald'}`}>
                          {r.type}
                        </span>
                      </td>
                      <td><strong>{r.itemName}</strong></td>
                      <td>{r.category}</td>
                      <td>{r.locationLabel}</td>
                      <td>{formatDate(r.eventDate)}</td>
                      <td><span className="badge badge-cyan">{r.status}</span></td>
                      <td>
                        {r.isDemo ? (
                          <span className="badge badge-neutral">Demo Data</span>
                        ) : (
                          <span className="badge badge-violet">User Created</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
