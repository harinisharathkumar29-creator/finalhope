import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, Info, Settings, Truck } from 'lucide-react';
import TokenCard from '../components/TokenCard';
import { useAppState } from '../services/AppContext';
import { updateRewardRules } from '../services/storageService';
import { formatDateTime } from '../utils/formatters';

export default function Rewards() {
  const { appState, tokenSummary } = useAppState();
  const [returnTokens, setReturnTokens] = useState(appState.rewardRules?.returnItemTokens ?? 50);
  const [verifyTokens, setVerifyTokens] = useState(appState.rewardRules?.verifyAssistTokens ?? 10);
  const [savedMsg, setSavedMsg] = useState('');

  const handleSaveRules = (e) => {
    e.preventDefault();
    updateRewardRules({
      returnItemTokens: Math.max(5, Number(returnTokens) || 50),
      verifyAssistTokens: Math.max(1, Number(verifyTokens) || 10),
    });
    setSavedMsg('Reward rules updated locally.');
  };

  return (
    <section className="page-section">
      <div className="container">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 22 }}>
          <div>
            <span className="badge badge-violet" style={{ marginBottom: 10 }}>Appreciation Ecosystem</span>
            <h1 className="section-title">RE:FOUND Appreciation Tokens</h1>
            <p className="section-subtitle">
              Rewarding honest finders and verification helpers. Redeem tokens to offset simulated
              recovery delivery estimates.
            </p>
          </div>
          <Link to="/delivery" className="btn btn-primary">
            <Truck size={16} /> Redeem on Delivery Estimate
          </Link>
        </div>

        <div className="prototype-notice" style={{ marginBottom: 22 }}>
          <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Simulated Token Ledger:</strong> Appreciation tokens are stored in your local browser
            ledger for hackathon demonstration. They carry no real monetary value, prevent duplicate rewards
            per case, and strictly disallow negative balances.
          </div>
        </div>

        <div style={{ marginBottom: 24 }}>
          <TokenCard
            summary={tokenSummary}
            tokenUsdValue={appState.rewardRules?.tokenUsdValue ?? 0.12}
          />
        </div>

        <div className="grid-2" style={{ alignItems: 'start' }}>
          {/* Ledger Table */}
          <div className="glass-card" style={{ padding: 22 }}>
            <h3 style={{ fontSize: '1.15rem', marginBottom: 14 }}>Token Transaction Ledger</h3>
            {tokenSummary.transactions.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                No token transactions recorded yet. Complete a recovery return to earn +50 tokens.
              </p>
            ) : (
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Amount</th>
                      <th>Details</th>
                      <th>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tokenSummary.transactions.map((tx) => (
                      <tr key={tx.id}>
                        <td>
                          {tx.type === 'earn' ? (
                            <span className="badge badge-emerald">
                              <ArrowDownLeft size={12} /> Earned
                            </span>
                          ) : (
                            <span className="badge badge-amber">
                              <ArrowUpRight size={12} /> Redeemed
                            </span>
                          )}
                        </td>
                        <td>
                          <strong style={{ color: tx.type === 'earn' ? '#6ee7b7' : '#fcd34d' }}>
                            {tx.type === 'earn' ? `+${tx.amount}` : `-${tx.amount}`}
                          </strong>
                        </td>
                        <td style={{ fontSize: '0.84rem' }}>{tx.reason}</td>
                        <td style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {formatDateTime(tx.timestamp)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Configurable Reward Rules */}
          <div className="glass-card" style={{ padding: 22 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <Settings size={18} color="#38bdf8" />
              <h3 style={{ fontSize: '1.15rem' }}>Configurable Reward Rules</h3>
            </div>

            <form onSubmit={handleSaveRules} style={{ display: 'grid', gap: 14 }}>
              <div>
                <label className="input-label">Tokens for Completed Item Return</label>
                <input
                  type="number"
                  min="5"
                  max="500"
                  className="input-field"
                  value={returnTokens}
                  onChange={(e) => setReturnTokens(e.target.value)}
                />
              </div>

              <div>
                <label className="input-label">Tokens for Approved Verification Assistance</label>
                <input
                  type="number"
                  min="1"
                  max="200"
                  className="input-field"
                  value={verifyTokens}
                  onChange={(e) => setVerifyTokens(e.target.value)}
                />
              </div>

              {savedMsg && (
                <div style={{ color: '#6ee7b7', fontSize: '0.84rem' }}>{savedMsg}</div>
              )}

              <button type="submit" className="btn btn-secondary">
                Save Prototype Rules
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
