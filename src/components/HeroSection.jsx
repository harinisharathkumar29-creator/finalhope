import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Coins, PackageCheck, Search, Sparkles } from 'lucide-react';
import { useAppState } from '../services/AppContext';
import { findAllMatchPairs } from '../services/matchingService';
import FloatingObject from './FloatingObject';

export default function HeroSection() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { appState } = useAppState();

  const matchesCount = findAllMatchPairs(appState.reports, 45).length;
  const recoveredCount = appState.cases.filter((c) => c.status === 'Successfully Returned').length;
  const tokensIssued = appState.tokenLedger
    .filter((tx) => tx.type === 'earn')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  return (
    <section className="hero-section">
      <div className="container hero-grid">
        <div className="fade-up">
          <div className="section-eyebrow">
            <Sparkles size={14} /> Intelligent Lost &amp; Found Ecosystem
          </div>

          <h1 className="hero-title">
            Your belongings <br />
            <span className="gradient-text">deserve a way back.</span>
          </h1>

          <p className="hero-subtitle">
            RE:FOUND replaces scattered lost-and-found forms with a conversational intake assistant,
            transparent weighted matching, Haversine proximity intelligence, privacy-first ownership
            verification, and appreciation tokens.
          </p>

          <div className="hero-cta-group">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => navigate('/lost')}
            >
              I Lost Something <ArrowRight size={18} />
            </button>
            <button
              type="button"
              className="btn btn-violet btn-lg"
              onClick={() => navigate('/found')}
            >
              I Found Something <PackageCheck size={18} />
            </button>
          </div>

          <form className="hero-search-bar" onSubmit={handleQuickSearch}>
            <Search size={18} color="#38bdf8" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search lost or found items (e.g., black backpack, library, watch)..."
              aria-label="Quick search lost and found items"
            />
            <button type="submit" className="btn btn-secondary btn-sm">
              Search
            </button>
          </form>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, marginTop: 28 }}>
            <div>
              <div className="font-display" style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>
                {recoveredCount}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Verified Recoveries</div>
            </div>
            <div>
              <div className="font-display" style={{ fontSize: '1.5rem', fontWeight: 700, color: '#a78bfa' }}>
                {matchesCount}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Active Potential Matches</div>
            </div>
            <div>
              <div className="font-display" style={{ fontSize: '1.5rem', fontWeight: 700, color: '#6ee7b7', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Coins size={18} /> {tokensIssued}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Simulated Tokens Issued</div>
            </div>
          </div>
        </div>

        <div className="scene-3d">
          <FloatingObject />
        </div>
      </div>
    </section>
  );
}
