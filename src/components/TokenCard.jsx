import { Coins, Sparkles } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export default function TokenCard({ summary, tokenUsdValue = 0.12 }) {
  return (
    <div className="glass-card tilt-card" style={{ padding: 24, borderColor: 'rgba(139, 92, 246, 0.35)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="brand-cube" style={{ width: 40, height: 40 }}>
            <Coins size={20} />
          </span>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>RE:FOUND Appreciation Tokens</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Simulated Prototype Reward Ledger
            </div>
          </div>
        </div>
        <span className="badge badge-violet">
          <Sparkles size={12} /> 1 Token ≈ {formatCurrency(tokenUsdValue)} Credit
        </span>
      </div>

      <div className="grid-3" style={{ gap: 14 }}>
        <div className="match-item-pane">
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Available Balance</div>
          <div className="font-display" style={{ fontSize: '2rem', fontWeight: 700, color: '#38bdf8' }}>
            {summary.availableBalance}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Est. Credit: {formatCurrency(summary.availableBalance * tokenUsdValue)}
          </div>
        </div>

        <div className="match-item-pane">
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Total Earned</div>
          <div className="font-display" style={{ fontSize: '2rem', fontWeight: 700, color: '#6ee7b7' }}>
            {summary.totalEarned}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Verified returns &amp; help</div>
        </div>

        <div className="match-item-pane">
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Redeemed</div>
          <div className="font-display" style={{ fontSize: '2rem', fontWeight: 700, color: '#c4b5fd' }}>
            {summary.totalRedeemed}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Delivery fee reductions</div>
        </div>
      </div>
    </div>
  );
}
