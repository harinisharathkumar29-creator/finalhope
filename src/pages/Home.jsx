import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Coins,
  Cpu,
  Lock,
  MapPin,
  MessageSquare,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import HeroSection from '../components/HeroSection';
import { useAppState } from '../services/AppContext';
import { findAllMatchPairs } from '../services/matchingService';

export default function Home() {
  const navigate = useNavigate();
  const { appState } = useAppState();

  const totalReports = appState.reports.length;
  const activeMatches = findAllMatchPairs(appState.reports, 45).length;
  const completedRecoveries = appState.cases.filter(
    (c) => c.status === 'Successfully Returned'
  ).length;
  const tokensAwarded = appState.tokenLedger
    .filter((t) => t.type === 'earn')
    .reduce((acc, t) => acc + t.amount, 0);

  return (
    <div>
      <HeroSection />

      {/* Live Ecosystem Metrics */}
      <section className="page-section" style={{ paddingTop: 10 }}>
        <div className="container">
          <div className="grid-4">
            <div className="glass-card glass-card-hover stat-card">
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>Items Reported</div>
              <div className="stat-value gradient-text">{totalReports}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Lost &amp; found locally indexed</div>
            </div>
            <div className="glass-card glass-card-hover stat-card">
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>Potential Matches</div>
              <div className="stat-value" style={{ color: '#38bdf8' }}>{activeMatches}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Flagged by weighted scoring</div>
            </div>
            <div className="glass-card glass-card-hover stat-card">
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>Recovered Items</div>
              <div className="stat-value" style={{ color: '#6ee7b7' }}>{completedRecoveries}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Confirmed handovers</div>
            </div>
            <div className="glass-card glass-card-hover stat-card">
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>Reward Tokens Issued</div>
              <div className="stat-value" style={{ color: '#c4b5fd' }}>{tokensAwarded}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Simulated community incentives</div>
            </div>
          </div>
        </div>
      </section>

      {/* How RE:FOUND Works */}
      <section className="page-section">
        <div className="container">
          <div className="section-eyebrow">
            <MessageSquare size={14} /> How It Works
          </div>
          <h2 className="section-title">From Lost Moment to Verified Handover</h2>
          <p className="section-subtitle" style={{ marginBottom: 30 }}>
            No tedious 20-field forms. RE:FOUND guides owners and finders through a structured conversation,
            scores overlapping signals transparently, and enforces ownership proof before recovery.
          </p>

          <div className="grid-3">
            <div className="glass-card glass-card-hover tilt-card" style={{ padding: 24 }}>
              <span className="badge badge-cyan" style={{ marginBottom: 14 }}>01 • Conversational Intake</span>
              <Bot size={28} color="#38bdf8" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: '1.18rem', marginBottom: 8 }}>Guided AI-Style Chat</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Answer one simple question at a time. Our local rule-based assistant extracts categories,
                colours, dates, and campus/city landmarks automatically, plus inspects uploaded photos.
              </p>
            </div>

            <div className="glass-card glass-card-hover tilt-card" style={{ padding: 24 }}>
              <span className="badge badge-violet" style={{ marginBottom: 14 }}>02 • Weighted Matching</span>
              <Cpu size={28} color="#a78bfa" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: '1.18rem', marginBottom: 8 }}>Transparent Score Engine</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Every lost-and-found pair is evaluated across 6 weighted dimensions totaling 100%,
                including Haversine geographical distance and lightweight canvas histogram similarity.
              </p>
            </div>

            <div className="glass-card glass-card-hover tilt-card" style={{ padding: 24 }}>
              <span className="badge badge-emerald" style={{ marginBottom: 14 }}>03 • Trust &amp; Rewards</span>
              <ShieldCheck size={28} color="#10b981" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: '1.18rem', marginBottom: 8 }}>Verify, Recover &amp; Reward</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Claimants submit hidden identifying clues for finder approval. Completed returns award
                Appreciation Tokens redeemable towards simulated recovery delivery estimates.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* AI-Assisted Matching + Location Intelligence */}
      <section className="page-section">
        <div className="container grid-2">
          <div className="glass-card" style={{ padding: 28 }}>
            <div className="section-eyebrow">
              <Sparkles size={14} /> Smart Matching Engine
            </div>
            <h3 style={{ fontSize: '1.55rem', marginBottom: 12 }}>
              Explainable 100% Weighted Scoring
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginBottom: 18 }}>
              Unlike opaque black boxes, RE:FOUND shows exactly why two reports align — and what details
              are missing — without claiming heuristic scores are statistical probabilities.
            </p>
            <div style={{ display: 'grid', gap: 10 }}>
              {[
                ['Object Category Similarity', '20%'],
                ['Description Keyword Overlap', '20%'],
                ['Distinctive Characteristics', '20%'],
                ['Haversine Location Proximity', '20%'],
                ['Colour Similarity', '10%'],
                ['Date Compatibility', '10%'],
              ].map(([label, weight]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 12px', borderRadius: 10, background: 'rgba(8,14,32,0.65)', border: '1px solid var(--border-subtle)', fontSize: '0.88rem' }}>
                  <span>{label}</span>
                  <strong style={{ color: '#38bdf8' }}>{weight}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card" style={{ padding: 28, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div className="section-eyebrow">
                <Lock size={14} /> Trust &amp; Ownership Verification
              </div>
              <h3 style={{ fontSize: '1.55rem', marginBottom: 12 }}>
                Privacy-Protected Claims Before Handover
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginBottom: 18 }}>
                Sensitive ownership clues and exact personal addresses never appear on public search cards.
                Matches never auto-approve solely on high scores — a finder must actively review and confirm
                the claimant’s hidden proof.
              </p>

              <div style={{ display: 'grid', gap: 10, marginBottom: 20 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: '0.9rem' }}>
                  <MapPin size={17} color="#38bdf8" /> Approximate area zones &amp; browser GPS opt-in
                </div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: '0.9rem' }}>
                  <ShieldCheck size={17} color="#10b981" /> 6-stage audited recovery timeline
                </div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: '0.9rem' }}>
                  <Truck size={17} color="#a78bfa" /> Optional simulated courier estimation when meetups aren’t possible
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <button type="button" className="btn btn-primary" onClick={() => navigate('/matches')}>
                Explore Smart Matches <ArrowRight size={16} />
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/dashboard')}>
                Open Recovery Dashboard
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Reward Ecosystem Banner */}
      <section className="page-section">
        <div className="container">
          <div className="glass-card" style={{ padding: 32, borderColor: 'rgba(139, 92, 246, 0.35)' }}>
            <div className="grid-2" style={{ alignItems: 'center' }}>
              <div>
                <div className="section-eyebrow">
                  <Coins size={14} /> Appreciation Token Ecosystem
                </div>
                <h2 style={{ fontSize: '1.85rem', marginBottom: 10 }}>
                  Good Samaritans Deserve Real Appreciation
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: 18 }}>
                  Earn simulated Appreciation Tokens when you verify and return a lost item (+50 tokens) or
                  assist in verification (+10 tokens). Apply tokens directly to reduce estimated recovery
                  delivery charges.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                  <button type="button" className="btn btn-violet" onClick={() => navigate('/rewards')}>
                    View Token Wallet &amp; Rules
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => navigate('/found')}>
                    <PackageCheck size={16} /> Report Found Item
                  </button>
                </div>
              </div>

              <div className="grid-2" style={{ gap: 14 }}>
                <div className="match-item-pane">
                  <div style={{ color: '#6ee7b7', fontWeight: 700, fontSize: '1.45rem' }}>+50 Tokens</div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                    Awarded once per confirmed successful item return
                  </div>
                </div>
                <div className="match-item-pane">
                  <div style={{ color: '#7dd3fc', fontWeight: 700, fontSize: '1.45rem' }}>+10 Tokens</div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                    Verification assistance bonus when approved
                  </div>
                </div>
                <div className="match-item-pane">
                  <div style={{ color: '#c4b5fd', fontWeight: 700, fontSize: '1.45rem' }}>Zero Duplicates</div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                    Ledger enforces unique transaction keys &amp; non-negative balance
                  </div>
                </div>
                <div className="match-item-pane">
                  <div style={{ color: '#fcd34d', fontWeight: 700, fontSize: '1.45rem' }}>Delivery Offset</div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                    Redeem tokens on simulated delivery cost estimates
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
