import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calendar, Filter, MapPin, RotateCcw, Search as SearchIcon, Sparkles } from 'lucide-react';
import { COLOUR_PALETTE, ITEM_CATEGORIES, KNOWN_LOCATIONS } from '../data/categories';
import { useAppState } from '../services/AppContext';
import { findMatchesForReport } from '../services/matchingService';
import { calculateHaversineKm, formatDistance } from '../utils/distance';
import { formatDate } from '../utils/formatters';
import { getPublicLocationLabel } from '../utils/validators';

export default function Search() {
  const [searchParams] = useSearchParams();
  const { appState } = useAppState();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [colourFilter, setColourFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [nearbyOnly, setNearbyOnly] = useState(false);
  const [referenceLocId, setReferenceLocId] = useState(KNOWN_LOCATIONS[0].id);
  const [sortBy, setSortBy] = useState('relevance');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 120);
    return () => clearTimeout(t);
  }, [query, typeFilter, categoryFilter, colourFilter, dateFrom, nearbyOnly, referenceLocId, sortBy]);

  const refLoc = KNOWN_LOCATIONS.find((l) => l.id === referenceLocId) || KNOWN_LOCATIONS[0];

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();

    const enriched = appState.reports.map((report) => {
      const distKm = calculateHaversineKm(
        refLoc.lat,
        refLoc.lng,
        report.coordinates?.lat,
        report.coordinates?.lng
      );

      let relevance = 0;
      if (q) {
        const hay = `${report.itemName} ${report.category} ${report.colour} ${report.description} ${report.distinctiveFeatures} ${report.locationLabel}`.toLowerCase();
        if (report.itemName.toLowerCase().includes(q)) relevance += 40;
        if (hay.includes(q)) relevance += 30;
        const terms = q.split(/\s+/).filter(Boolean);
        for (const t of terms) {
          if (hay.includes(t)) relevance += 12;
        }
      } else {
        relevance = 50;
      }

      const potentialMatchesCount = findMatchesForReport(report, appState.reports, 45).length;

      return {
        report,
        distKm,
        relevance,
        potentialMatchesCount,
      };
    });

    const filtered = enriched.filter(({ report, distKm }) => {
      if (typeFilter !== 'all' && report.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && report.category !== categoryFilter) return false;
      if (colourFilter !== 'all' && report.colour !== colourFilter) return false;
      if (dateFrom && report.eventDate < dateFrom) return false;
      if (nearbyOnly && (distKm === null || distKm > 2.5)) return false;

      if (q) {
        const hay = `${report.itemName} ${report.category} ${report.colour} ${report.description} ${report.distinctiveFeatures} ${report.locationLabel}`.toLowerCase();
        const terms = q.split(/\s+/).filter(Boolean);
        const matchesAny = terms.some((t) => hay.includes(t));
        if (!matchesAny) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (sortBy === 'closest') {
        return (a.distKm ?? 9999) - (b.distKm ?? 9999);
      }
      if (sortBy === 'newest') {
        return new Date(b.report.createdAt) - new Date(a.report.createdAt);
      }
      return b.relevance - a.relevance || new Date(b.report.createdAt) - new Date(a.report.createdAt);
    });

    return filtered;
  }, [appState.reports, query, typeFilter, categoryFilter, colourFilter, dateFrom, nearbyOnly, refLoc, sortBy]);

  const clearFilters = () => {
    setQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setColourFilter('all');
    setDateFrom('');
    setNearbyOnly(false);
    setSortBy('relevance');
  };

  return (
    <section className="page-section">
      <div className="container">
        <div style={{ marginBottom: 24 }}>
          <span className="badge badge-cyan" style={{ marginBottom: 10 }}>Search &amp; Discovery</span>
          <h1 className="section-title">Explore Locally Stored Reports</h1>
          <p className="section-subtitle">
            Search across lost and found belongings by keyword, category, colour, date, and Haversine distance.
            Private verification clues remain hidden.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="glass-card" style={{ padding: 20, marginBottom: 24 }}>
          <div className="grid-4" style={{ gap: 12, marginBottom: 14 }}>
            <div style={{ gridColumn: 'span 2' }}>
              <label className="input-label">Keyword / Item / Location Search</label>
              <div style={{ position: 'relative' }}>
                <SearchIcon size={16} color="#94a3b8" style={{ position: 'absolute', left: 12, top: 13 }} />
                <input
                  type="text"
                  className="input-field"
                  style={{ paddingLeft: 36 }}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search e.g. black backpack, library, watch, keys..."
                />
              </div>
            </div>

            <div>
              <label className="input-label">Report Type</label>
              <select className="select-field" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                <option value="all">All Reports</option>
                <option value="lost">Lost Only</option>
                <option value="found">Found Only</option>
              </select>
            </div>

            <div>
              <label className="input-label">Category</label>
              <select className="select-field" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                <option value="all">All Categories</option>
                {ITEM_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.label}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid-4" style={{ gap: 12, alignItems: 'end' }}>
            <div>
              <label className="input-label">Colour</label>
              <select className="select-field" value={colourFilter} onChange={(e) => setColourFilter(e.target.value)}>
                <option value="all">Any Colour</option>
                {COLOUR_PALETTE.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="input-label">Since Date</label>
              <input
                type="date"
                className="input-field"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>

            <div>
              <label className="input-label">Distance Reference Zone</label>
              <select
                className="select-field"
                value={referenceLocId}
                onChange={(e) => setReferenceLocId(e.target.value)}
              >
                {KNOWN_LOCATIONS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="input-label">Sort Order</label>
              <select className="select-field" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="relevance">Sort by Relevance</option>
                <option value="closest">Sort by Closest Distance</option>
                <option value="newest">Sort by Most Recent</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--border-subtle)' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={nearbyOnly}
                onChange={(e) => setNearbyOnly(e.target.checked)}
              />
              <Filter size={14} color="#38bdf8" /> Show nearby items only (≤ 2.5 km from {refLoc.label})
            </label>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                {results.length} item(s) found
              </span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
                <RotateCcw size={14} /> Reset Filters
              </button>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="glass-card" style={{ padding: 22, opacity: 0.6 }}>
                <div style={{ height: 18, width: '45%', background: 'rgba(148,163,184,0.18)', borderRadius: 6, marginBottom: 12 }} />
                <div style={{ height: 22, width: '75%', background: 'rgba(148,163,184,0.18)', borderRadius: 6, marginBottom: 10 }} />
                <div style={{ height: 50, width: '100%', background: 'rgba(148,163,184,0.12)', borderRadius: 8 }} />
              </div>
            ))}
          </div>
        ) : results.length === 0 ? (
          <div className="glass-card" style={{ padding: 42, textAlign: 'center' }}>
            <SearchIcon size={34} color="#64748b" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ marginBottom: 8 }}>No Matching Reports Found</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 18 }}>
              Try clearing active filters, or submit a new Lost/Found conversational report.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-secondary" onClick={clearFilters}>
                Clear Filters
              </button>
              <Link to="/lost" className="btn btn-primary">
                Report Lost Item
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid-3">
            {results.map(({ report, distKm, potentialMatchesCount }) => (
              <div key={report.id} className="glass-card glass-card-hover fade-up" style={{ padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <span className={`badge ${report.type === 'lost' ? 'badge-amber' : 'badge-emerald'}`}>
                      {report.type.toUpperCase()}
                    </span>
                    <span className="badge badge-neutral">{report.status}</span>
                  </div>

                  {report.imageDataUrl && (
                    <img
                      src={report.imageDataUrl}
                      alt={report.itemName}
                      style={{ width: '100%', height: 135, objectFit: 'cover', borderRadius: 12, marginBottom: 12 }}
                    />
                  )}

                  <h3 style={{ fontSize: '1.1rem', marginBottom: 6 }}>{report.itemName}</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 10 }}>
                    {report.description || 'No additional description.'}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                    <span className="badge badge-cyan">{report.category}</span>
                    <span className="badge badge-violet">{report.colour}</span>
                    {report.isDemo && <span className="badge badge-neutral">Demo</span>}
                  </div>
                </div>

                <div style={{ paddingTop: 12, borderTop: '1px solid var(--border-subtle)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <MapPin size={13} color="#38bdf8" />
                    <span>{getPublicLocationLabel(report)} ({formatDistance(distKm)})</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
                    <Calendar size={13} color="#94a3b8" />
                    <span>{formatDate(report.eventDate)}</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#7dd3fc', fontWeight: 600 }}>
                      <Sparkles size={13} style={{ verticalAlign: 'middle' }} /> {potentialMatchesCount} potential match(es)
                    </span>
                    <Link to="/matches" className="btn btn-secondary btn-sm">
                      Check Matches
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
