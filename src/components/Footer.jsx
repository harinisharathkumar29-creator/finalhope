import { Link } from 'react-router-dom';
import { Compass, Info } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand-logo" style={{ marginBottom: 12 }}>
              <span className="brand-cube" aria-hidden="true">
                <Compass size={19} />
              </span>
              <span>
                RE:<span className="gradient-text">FOUND</span>
              </span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: 320, marginBottom: 14 }}>
              Your belongings deserve a way back. Intelligent local matching, trust-first verification, and simulated appreciation rewards.
            </p>
            <span className="badge badge-cyan">NIAT Hackathon Prototype</span>
          </div>

          <div>
            <h4 className="footer-heading">Recovery Flows</h4>
            <ul className="footer-links">
              <li><Link to="/lost">Report Lost Item (AI Chat)</Link></li>
              <li><Link to="/found">Report Found Item (AI Chat)</Link></li>
              <li><Link to="/matches">Smart Match Results</Link></li>
              <li><Link to="/search">Search &amp; Discovery</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Ecosystem</h4>
            <ul className="footer-links">
              <li><Link to="/dashboard">Recovery Dashboard</Link></li>
              <li><Link to="/rewards">Appreciation Tokens</Link></li>
              <li><Link to="/delivery">Delivery Estimator</Link></li>
              <li><Link to="/profile">Trust &amp; Profile</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Prototype Notice</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', lineHeight: 1.55, marginBottom: 10 }}>
              Runs 100% locally in your browser using JavaScript rule-based NLP, Canvas pixel analysis, Haversine distance, and localStorage.
            </p>
            <Link to="/admin" className="badge badge-neutral">
              <Info size={13} /> Open Admin &amp; Demo Panel
            </Link>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 RE:FOUND Recovery Ecosystem — Prototype Demonstration</span>
          <span>LocalStorage Persistence • No External API Keys Required</span>
        </div>
      </div>
    </footer>
  );
}
