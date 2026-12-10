import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Info, ShieldCheck, Sparkles, X } from 'lucide-react';
import MatchCard from '../components/MatchCard';
import { useAppState } from '../services/AppContext';
import { findAllMatchPairs } from '../services/matchingService';
import { upsertCase } from '../services/storageService';
import { generateId } from '../utils/formatters';

export default function Matches() {
  const [searchParams] = useSearchParams();
  const highlightId = searchParams.get('highlight');
  const navigate = useNavigate();
  const { appState } = useAppState();

  const [strengthFilter, setStrengthFilter] = useState('all');
  const [claimMatch, setClaimMatch] = useState(null);
  const [claimantName, setClaimantName] = useState(appState.user?.name || 'Alex Rivera');
  const [claimantClue, setClaimantClue] = useState('');
  const [claimError, setClaimError] = useState('');
  const [claimSuccessCase, setClaimSuccessCase] = useState(null);

  const allMatches = useMemo(
    () => findAllMatchPairs(appState.reports, 20),
    [appState.reports]
  );

  const filteredMatches = useMemo(() => {
    return allMatches.filter((m) => {
      if (highlightId && m.id === highlightId) return true;
      if (strengthFilter === 'strong') return m.totalScore >= 70;
      if (strengthFilter === 'possible') return m.totalScore >= 45 && m.totalScore < 70;
      if (strengthFilter === 'low') return m.totalScore < 45;
      return true;
    });
  }, [allMatches, strengthFilter, highlightId]);

  const findExistingCase = (match) =>
    appState.cases.find(
      (c) => c.lostReportId === match.lostReportId && c.foundReportId === match.foundReportId
    );

  const handleOpenClaim = (match) => {
    setClaimMatch(match);
    setClaimantName(match.lostReport.reporterName || appState.user?.name || 'Claimant');
    setClaimantClue('');
    setClaimError('');
  };

  const handleSubmitClaim = (e) => {
    e.preventDefault();
    if (!claimantClue.trim() || claimantClue.trim().length < 6) {
      setClaimError('Please describe at least one specific identifying feature or hidden detail (6+ chars).');
      return;
    }

    const nowIso = new Date().toISOString();
    const newCase = {
      id: generateId('case'),
      isDemo: false,
      lostReportId: claimMatch.lostReportId,
      foundReportId: claimMatch.foundReportId,
      claimantName: claimantName.trim() || 'Claimant',
      finderName: claimMatch.foundReport.reporterName || 'Finder',
      claimantClue: claimantClue.trim(),
      finderNotes: 'Claim submitted. Pending finder verification review.',
      status: 'Verification Pending',
      matchScore: claimMatch.totalScore,
      rewardAwarded: false,
      verifyBonusAwarded: false,
      timeline: [
        {
          status: 'Reported',
          note: 'Lost and found reports recorded in RE:FOUND.',
          timestamp: claimMatch.lostReport.createdAt || nowIso,
        },
        {
          status: 'Potential Match',
          note: `Smart Matching Engine scored ${claimMatch.totalScore}% (${claimMatch.label}).`,
          timestamp: nowIso,
        },
        {
          status: 'Verification Pending',
          note: `Claimant "${claimantName.trim()}" submitted identifying details for finder review.`,
          timestamp: nowIso,
        },
      ],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    upsertCase(newCase);
    setClaimMatch(null);
    setClaimSuccessCase(newCase);
  };

  return (
    <section className="page-section">
      <div className="container">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 22 }}>
          <div>
            <span className="badge badge-cyan" style={{ marginBottom: 10 }}>Smart Matching Engine</span>
            <h1 className="section-title">Potential Match Results</h1>
            <p className="section-subtitle">
              Side-by-side comparison of lost and found reports using transparent 6-factor weighted scoring.
            </p>
          </div>

          <div className="tab-strip" style={{ marginBottom: 0 }}>
            {[
              ['all', `All (${allMatches.length})`],
              ['strong', 'Strong Potential Match (70%+)'],
              ['possible', 'Possible Match (45–69%)'],
              ['low', 'Low Similarity (<45%)'],
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                className={`tab-btn ${strengthFilter === val ? 'active' : ''}`}
                onClick={() => setStrengthFilter(val)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="prototype-notice" style={{ marginBottom: 22 }}>
          <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Heuristic Match Disclaimer:</strong> Match percentages reflect deterministic attribute
            overlap (category 20%, keywords 20%, colour 10%, traits 20%, proximity 20%, date 10%) — not a
            statistically validated probability. Handovers require explicit human ownership verification.
          </div>
        </div>

        {claimSuccessCase && (
          <div className="glass-card fade-up" style={{ padding: 20, marginBottom: 22, borderColor: 'rgba(16, 185, 129, 0.45)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CheckCircle2 size={22} color="#10b981" />
                <div>
                  <strong>Ownership Claim Submitted!</strong> Case <code>{claimSuccessCase.id}</code> is now{' '}
                  <span className="badge badge-amber">Verification Pending</span>.
                </div>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => navigate(`/dashboard?case=${encodeURIComponent(claimSuccessCase.id)}`)}
              >
                Manage Verification in Dashboard
              </button>
            </div>
          </div>
        )}

        {filteredMatches.length === 0 ? (
          <div className="glass-card" style={{ padding: 42, textAlign: 'center' }}>
            <Sparkles size={34} color="#64748b" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ marginBottom: 8 }}>No Matches in This Filter</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 18 }}>
              Report both a lost item and a found item (for example, a black backpack near the college library)
              to see the Smart Matching Engine score them side by side.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary" onClick={() => navigate('/lost')}>
                Report Lost Item
              </button>
              <button type="button" className="btn btn-violet" onClick={() => navigate('/found')}>
                Report Found Item
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 22 }}>
            {filteredMatches.map((match) => (
              <MatchCard
                key={match.id}
                match={match}
                existingCase={findExistingCase(match)}
                onInitiateVerification={handleOpenClaim}
              />
            ))}
          </div>
        )}

        {/* Ownership Verification Claim Modal */}
        {claimMatch && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 200,
              background: 'rgba(2, 6, 23, 0.78)',
              backdropFilter: 'blur(8px)',
              display: 'grid',
              placeItems: 'center',
              padding: 16,
            }}
          >
            <div className="glass-card fade-up" style={{ maxWidth: 560, width: '100%', padding: 26 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ShieldCheck size={20} color="#38bdf8" />
                  <h3 style={{ fontSize: '1.25rem' }}>Submit Ownership Verification</h3>
                </div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setClaimMatch(null)}>
                  <X size={18} />
                </button>
              </div>

              <div className="prototype-notice prototype-notice-amber" style={{ marginBottom: 16 }}>
                <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>Prototype Verification Notice:</strong> Local prototype verification checks hidden
                  identifying clues between claimant and finder. It is not formal government/KYC identity
                  verification. High match scores never auto-approve handover.
                </div>
              </div>

              <form onSubmit={handleSubmitClaim}>
                <div style={{ marginBottom: 12 }}>
                  <label className="input-label">Claimant Name</label>
                  <input
                    type="text"
                    className="input-field"
                    value={claimantName}
                    onChange={(e) => setClaimantName(e.target.value)}
                  />
                </div>

                <div style={{ marginBottom: 14 }}>
                  <label className="input-label">
                    Unique Identifying Characteristics / Hidden Proof *
                  </label>
                  <textarea
                    rows={3}
                    className="textarea-field"
                    value={claimantClue}
                    onChange={(e) => setClaimantClue(e.target.value)}
                    placeholder="Describe contents inside, engraving, lock-screen photo, or hidden mark only the owner knows..."
                  />
                </div>

                {claimError && (
                  <div style={{ color: '#fda4af', fontSize: '0.84rem', marginBottom: 12 }}>
                    {claimError}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setClaimMatch(null)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Submit Claim for Finder Review
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
