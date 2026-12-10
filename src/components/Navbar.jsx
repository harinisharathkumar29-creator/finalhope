import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Coins, Compass, Menu, ShieldCheck, User, X } from 'lucide-react';
import { useAppState } from '../services/AppContext';
import { getInitials } from '../utils/formatters';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/lost', label: 'I Lost' },
  { to: '/found', label: 'I Found' },
  { to: '/matches', label: 'Matches' },
  { to: '/search', label: 'Search' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/rewards', label: 'Rewards' },
  { to: '/delivery', label: 'Delivery' },
  { to: '/admin', label: 'Admin' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { appState, tokenSummary } = useAppState();

  return (
    <>
      <header className="navbar">
        <div className="container navbar-inner">
          <Link to="/" className="brand-logo" onClick={() => setMobileOpen(false)}>
            <span className="brand-cube" aria-hidden="true">
              <Compass size={20} />
            </span>
            <span>
              RE:<span className="gradient-text">FOUND</span>
            </span>
          </Link>

          <nav className="nav-links" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="nav-actions">
            <Link to="/rewards" className="token-pill" title="Simulated Appreciation Tokens">
              <Coins size={15} />
              <span>{tokenSummary.availableBalance} Tokens</span>
            </Link>

            <Link
              to="/profile"
              className="btn btn-secondary btn-sm"
              title="User Profile & Trust Indicators"
              style={{ padding: '6px 11px' }}
            >
              <User size={15} />
              <span>{getInitials(appState.user?.name)}</span>
            </Link>

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            style={{ fontSize: '1.05rem', padding: '12px 14px' }}
          >
            {item.label}
          </NavLink>
        ))}
        <NavLink
          to="/profile"
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          style={{ fontSize: '1.05rem', padding: '12px 14px' }}
        >
          Profile ({appState.user?.name})
        </NavLink>
        <div className="prototype-notice" style={{ marginTop: 12 }}>
          <ShieldCheck size={18} style={{ flexShrink: 0 }} />
          <span>Local Prototype Mode: Data is stored in your browser via localStorage.</span>
        </div>
      </div>
    </>
  );
}
