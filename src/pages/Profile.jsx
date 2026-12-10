import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Coins, Compass, ShieldCheck, Truck, User } from 'lucide-react';
import { useAppState } from '../services/AppContext';
import { updateUserProfile } from '../services/storageService';
import { formatDateTime, getInitials } from '../utils/formatters';

export default function Profile() {
  const { appState, tokenSummary } = useAppState();
  const [name, setName] = useState(appState.user?.name || 'Alex Rivera');
  const [role, setRole] = useState(appState.user?.role || 'Campus Member & Verified Helper');
  const [saved, setSaved] = useState(false);

  const reportsSubmitted = appState.reports.filter(
    (r) => r.reporterId === appState.user?.id || r.reporterName === appState.user?.name
  ).length;
  const itemsReturned = appState.cases.filter(
    (c) => c.status === 'Successfully Returned' && c.finderName === appState.user?.name
  ).length;
  const itemsRecovered = appState.cases.filter(
    (c) => c.status === 'Successfully Returned' && c.claimantName === appState.user?.name
  ).length;

  const handleSave = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateUserProfile({ name: name.trim(), role: role.trim() });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <section className="page-section">
      <div className="container">
        <div style={{ marginBottom: 24 }}>
          <span className="badge badge-cyan" style={{ marginBottom: 10 }}>Member Identity &amp; Trust</span>
          <h1 className="section-title">User Profile &amp; Contributions</h1>
        </div>

        <div className="grid-2" style={{ alignItems: 'start', marginBottom: 24 }}>
          <div className="glass-card" style={{ padding: 26 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 20,
                  background: 'var(--gradient-brand)',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: '1.5rem',
                  fontWeight: 700,
                  color: '#fff',
                  boxShadow: '0 0 28px rgba(56, 189, 248, 0.35)',
                }}
              >
                {getInitials(appState.user?.name)}
              </div>
              <div>
                <h2 style={{ fontSize: '1.35rem' }}>{appState.user?.name}</h2>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{appState.user?.role}</div>
                <div style={{ marginTop: 6, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span className="badge badge-emerald">
                    <ShieldCheck size={12} /> {appState.user?.trustBadge}
                  </span>
                </div>
              </div>
            </div>

            <form onSubmit={handleSave} style={{ display: 'grid', gap: 12 }}>
              <div>
                <label className="input-label">Display Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <label className="input-label">Community Role</label>
                <input
                  type="text"
                  className="input-field"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                />
              </div>
              {saved && (
                <div style={{ color: '#6ee7b7', fontSize: '0.85rem' }}>
                  <CheckCircle2 size={14} style={{ verticalAlign: 'middle' }} /> Profile updated locally.
                </div>
              )}
              <button type="submit" className="btn btn-primary btn-sm" style={{ width: 'fit-content' }}>
                <User size={14} /> Update Local Profile
              </button>
            </form>
          </div>

          <div style={{ display: 'grid', gap: 18 }}>
            <div className="grid-2" style={{ gap: 14 }}>
              <div className="glass-card stat-card">
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Reports Submitted</div>
                <div className="stat-value" style={{ color: '#38bdf8' }}>{reportsSubmitted}</div>
              </div>
              <div className="glass-card stat-card">
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Appreciation Tokens</div>
                <div className="stat-value" style={{ color: '#c4b5fd' }}>{tokenSummary.availableBalance}</div>
              </div>
              <div className="glass-card stat-card">
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Items Returned</div>
                <div className="stat-value" style={{ color: '#6ee7b7' }}>{itemsReturned}</div>
              </div>
              <div className="glass-card stat-card">
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Items Recovered</div>
                <div className="stat-value" style={{ color: '#fcd34d' }}>{itemsRecovered}</div>
              </div>
            </div>

            <div className="glass-card" style={{ padding: 20 }}>
              <h3 style={{ fontSize: '1.05rem', marginBottom: 12 }}>Quick Module Navigation</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <Link to="/lost" className="btn btn-secondary btn-sm">Report Lost</Link>
                <Link to="/found" className="btn btn-secondary btn-sm">Report Found</Link>
                <Link to="/matches" className="btn btn-secondary btn-sm"><Compass size={14} /> Matches</Link>
                <Link to="/dashboard" className="btn btn-secondary btn-sm"><Award size={14} /> Dashboard</Link>
                <Link to="/rewards" className="btn btn-secondary btn-sm"><Coins size={14} /> Rewards</Link>
                <Link to="/delivery" className="btn btn-secondary btn-sm"><Truck size={14} /> Delivery</Link>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: 12 }}>Contribution &amp; Reward History</h3>
          {tokenSummary.transactions.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>No contribution history recorded yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {tokenSummary.transactions.map((tx) => (
                <div key={tx.id} className="match-item-pane" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{tx.reason}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {formatDateTime(tx.timestamp)}
                    </div>
                  </div>
                  <span className={`badge ${tx.type === 'earn' ? 'badge-emerald' : 'badge-amber'}`}>
                    {tx.type === 'earn' ? `+${tx.amount}` : `-${tx.amount}`} Tokens
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
