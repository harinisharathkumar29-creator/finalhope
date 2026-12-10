import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Coins,
  HelpCircle,
  PackageCheck,
  ShieldCheck,
  Truck,
  XCircle,
} from 'lucide-react';
import StatusTimeline from '../components/StatusTimeline';
import { useAppState } from '../services/AppContext';
import { findAllMatchPairs } from '../services/matchingService';
import { upsertCase } from '../services/storageService';
import { awardTokens } from '../services/tokenService';
import { formatDate, formatDateTime } from '../utils/formatters';
import { getPublicLocationLabel } from '../utils/validators';

export default function Dashboard() {
  const [searchParams] = useSearchParams();
  const initialCaseId = searchParams.get('case');
  const navigate = useNavigate();
  const { appState, tokenSummary } = useAppState();

  const [activeTab, setActiveTab] = useState(initialCaseId ? 'cases' : 'cases');
  const [selectedCaseId, setSelectedCaseId] = useState(
    initialCaseId || appState.cases[0]?.id || null
  );
  const [infoRequestText, setInfoRequestText] = useState('');
  const [confirmReturnChecked, setConfirmReturnChecked] = useState(false);
  const [actionFeedback, setActionFeedback] = useState('');

  useEffect(() => {
    if (initialCaseId) {
      setSelectedCaseId(initialCaseId);
      setActiveTab('cases');
    } else if (!selectedCaseId && appState.cases.length > 0) {
      setSelectedCaseId(appState.cases[0].id);
    }
  }, [initialCaseId, appState.cases, selectedCaseId]);

  const userName = appState.user?.name;
  const myLost = useMemo(
    () => appState.reports.filter((r) => r.type === 'lost' && (r.reporterId === appState.user?.id || r.reporterName === userName)),
    [appState.reports, appState.user, userName]
  );
  const myFound = useMemo(
    () => appState.reports.filter((r) => r.type === 'found' && (r.reporterId === appState.user?.id || r.reporterName === userName)),
    [appState.reports, appState.user, userName]
  );
  const potentialMatches = useMemo(
    () => findAllMatchPairs(appState.reports, 45),
    [appState.reports]
  );
  const verificationPending = appState.cases.filter((c) => c.status === 'Verification Pending');
  const completedRecoveries = appState.cases.filter((c) => c.status === 'Successfully Returned');

  const selectedCase = appState.cases.find((c) => c.id === selectedCaseId) || appState.cases[0] || null;
  const linkedLost = selectedCase
    ? appState.reports.find((r) => r.id === selectedCase.lostReportId)
    : null;
  const linkedFound = selectedCase
    ? appState.reports.find((r) => r.id === selectedCase.foundReportId)
    : null;

  const updateCaseStage = (caseObj, nextStatus, note) => {
    const nowIso = new Date().toISOString();
    const updated = {
      ...caseObj,
      status: nextStatus,
      finderNotes: note,
      timeline: [
        ...(caseObj.timeline || []),
        { status: nextStatus, note, timestamp: nowIso },
      ],
      updatedAt: nowIso,
    };
    upsertCase(updated);
    setActionFeedback(`Case updated to "${nextStatus}".`);
  };

  const handleConfirmReturn = (caseObj) => {
    if (!confirmReturnChecked) {
      setActionFeedback('Please tick the handover confirmation checkbox first.');
      return;
    }

    const nowIso = new Date().toISOString();
    const returnReward = appState.rewardRules?.returnItemTokens ?? 50;
    const rewardRes = awardTokens({
      amount: returnReward,
      reason: `Successfully returned "${linkedFound?.itemName || linkedLost?.itemName || caseObj.id}"`,
      referenceId: caseObj.id,
      txKind: 'return',
      recipient: appState.user?.name,
    });

    const rewardNote = rewardRes.ok
      ? `Item confirmed returned; +${returnReward} appreciation tokens issued.`
      : `Item confirmed returned (${rewardRes.error})`;

    const updated = {
      ...caseObj,
      status: 'Successfully Returned',
      rewardAwarded: true,
      finderNotes: rewardNote,
      timeline: [
        ...(caseObj.timeline || []),
        { status: 'Successfully Returned', note: rewardNote, timestamp: nowIso },
      ],
      updatedAt: nowIso,
    };
    upsertCase(updated);
    setConfirmReturnChecked(false);
    setActionFeedback(rewardNote);
  };

  const handleAwardVerifyBonus = (caseObj) => {
    const bonusAmt = appState.rewardRules?.verifyAssistTokens ?? 10;
    const res = awardTokens({
      amount: bonusAmt,
      reason: `Verification assistance approved for case ${caseObj.id}`,
      referenceId: caseObj.id,
      txKind: 'verify-assist',
      recipient: appState.user?.name,
    });
    if (!res.ok) {
      setActionFeedback(res.error);
      return;
    }
    upsertCase({ ...caseObj, verifyBonusAwarded: true, updatedAt: new Date().toISOString() });
    setActionFeedback(`Awarded +${bonusAmt} verification assistance tokens.`);
  };

  return (
    <section className="page-section">
      <div className="container">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 22 }}>
          <div>
            <span className="badge badge-cyan" style={{ marginBottom: 10 }}>Recovery Tracking &amp; Verification</span>
            <h1 className="section-title">Recovery Control Dashboard</h1>
            <p className="section-subtitle">
              Track your lost and found reports, review ownership verification clues, advance recovery stages,
              and issue simulated appreciation tokens.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/lost" className="btn btn-primary btn-sm">+ Report Lost</Link>
            <Link to="/found" className="btn btn-violet btn-sm">+ Report Found</Link>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid-4" style={{ marginBottom: 24 }}>
          <div className="glass-card stat-card">
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>My Lost Reports</div>
            <div className="stat-value" style={{ color: '#fcd34d' }}>{myLost.length}</div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>Tracked for {userName}</div>
          </div>
          <div className="glass-card stat-card">
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>My Found Reports</div>
            <div className="stat-value" style={{ color: '#6ee7b7' }}>{myFound.length}</div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>Available for verification</div>
          </div>
          <div className="glass-card stat-card">
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Verification Requests</div>
            <div className="stat-value" style={{ color: '#38bdf8' }}>{verificationPending.length}</div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>Awaiting finder confirmation</div>
          </div>
          <div className="glass-card stat-card">
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Tokens Available</div>
            <div className="stat-value" style={{ color: '#c4b5fd' }}>{tokenSummary.availableBalance}</div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{completedRecoveries.length} completed recovery(ies)</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tab-strip">
          {[
            ['cases', `Recovery Cases & Verification (${appState.cases.length})`],
            ['lost', `My Lost Reports (${myLost.length})`],
            ['found', `My Found Reports (${myFound.length})`],
            ['matches', `Potential Matches (${potentialMatches.length})`],
            ['completed', `Completed Recoveries (${completedRecoveries.length})`],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`tab-btn ${activeTab === id ? 'active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        {activeTab === 'cases' && (
          <div className="grid-2" style={{ alignItems: 'start' }}>
            {/* Left: Case Selector List */}
            <div style={{ display: 'grid', gap: 14 }}>
              {appState.cases.length === 0 ? (
                <div className="glass-card" style={{ padding: 30, textAlign: 'center' }}>
                  <ShieldCheck size={30} color="#64748b" style={{ margin: '0 auto 10px' }} />
                  <h3 style={{ marginBottom: 6 }}>No Active Verification Cases</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 14 }}>
                    Go to Matches and click &ldquo;Claim &amp; Verify Ownership&rdquo; on a matched pair to start a recovery case.
                  </p>
                  <Link to="/matches" className="btn btn-primary btn-sm">Go to Match Results</Link>
                </div>
              ) : (
                appState.cases.map((c) => {
                  const lost = appState.reports.find((r) => r.id === c.lostReportId);
                  const found = appState.reports.find((r) => r.id === c.foundReportId);
                  const isSelected = selectedCase?.id === c.id;
                  return (
                    <div
                      key={c.id}
                      className="glass-card glass-card-hover"
                      onClick={() => {
                        setSelectedCaseId(c.id);
                        setActionFeedback('');
                        setConfirmReturnChecked(false);
                      }}
                      style={{
                        padding: 18,
                        cursor: 'pointer',
                        borderColor: isSelected ? 'var(--accent-cyan)' : undefined,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <span className="badge badge-cyan">{c.status}</span>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {c.matchScore}% Match Score
                        </span>
                      </div>
                      <h4 style={{ fontSize: '1.05rem', marginBottom: 4 }}>
                        {lost?.itemName || found?.itemName || c.id}
                      </h4>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        Claimant: <strong>{c.claimantName}</strong> • Finder: <strong>{c.finderName}</strong>
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 6 }}>
                        Updated {formatDateTime(c.updatedAt)} {c.isDemo ? '• Demo Case' : ''}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Right: Detailed Case Page & Verification Workflow */}
            {selectedCase && (
              <div className="glass-card" style={{ padding: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                  <div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Case ID: {selectedCase.id}</div>
                    <h3 style={{ fontSize: '1.28rem' }}>
                      {linkedLost?.itemName || linkedFound?.itemName || 'Recovery Case Details'}
                    </h3>
                  </div>
                  <span className="badge badge-violet">{selectedCase.status}</span>
                </div>

                <div className="prototype-notice prototype-notice-amber" style={{ marginBottom: 16 }}>
                  <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>
                    Prototype ownership verification relies on user-submitted secret clues and finder review — it is not formal KYC or legal identity verification.
                  </span>
                </div>

                {/* Comparison of clues for finder review */}
                <div className="grid-2" style={{ gap: 12, marginBottom: 18 }}>
                  <div className="match-item-pane">
                    <div style={{ fontSize: '0.76rem', color: '#fcd34d', fontWeight: 700, marginBottom: 4 }}>
                      CLAIMANT&apos;S SUBMITTED PROOF
                    </div>
                    <p style={{ fontSize: '0.86rem' }}>{selectedCase.claimantClue}</p>
                  </div>
                  <div className="match-item-pane">
                    <div style={{ fontSize: '0.76rem', color: '#6ee7b7', fontWeight: 700, marginBottom: 4 }}>
                      FINDER&apos;S PRIVATE REFERENCE CLUE
                    </div>
                    <p style={{ fontSize: '0.86rem' }}>
                      {linkedFound?.privateVerificationClue || linkedFound?.distinctiveFeatures || 'No hidden note stored on found item.'}
                    </p>
                  </div>
                </div>

                {actionFeedback && (
                  <div className="prototype-notice" style={{ marginBottom: 16 }}>
                    <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
                    <span>{actionFeedback}</span>
                  </div>
                )}

                {/* Finder Review & Recovery Stage Actions */}
                <div style={{ padding: 16, borderRadius: 14, background: 'rgba(8,14,32,0.72)', border: '1px solid var(--border-subtle)', marginBottom: 20 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 10 }}>
                    Verification &amp; Recovery Actions
                  </div>

                  {selectedCase.status === 'Verification Pending' && (
                    <>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
                        <button
                          type="button"
                          className="btn btn-emerald btn-sm"
                          onClick={() =>
                            updateCaseStage(
                              selectedCase,
                              'Ownership Confirmed',
                              'Finder verified identifying clues and confirmed ownership.'
                            )
                          }
                        >
                          <CheckCircle2 size={15} /> Accept Ownership Claim
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() =>
                            updateCaseStage(
                              selectedCase,
                              'Potential Match',
                              'Ownership claim rejected by finder because clues did not match.'
                            )
                          }
                        >
                          <XCircle size={15} /> Reject Claim
                        </button>
                      </div>

                      <div style={{ display: 'flex', gap: 8 }}>
                        <input
                          type="text"
                          className="input-field"
                          value={infoRequestText}
                          onChange={(e) => setInfoRequestText(e.target.value)}
                          placeholder="Ask claimant for an additional detail..."
                        />
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            if (!infoRequestText.trim()) return;
                            updateCaseStage(
                              selectedCase,
                              'Verification Pending',
                              `Finder requested more info: "${infoRequestText.trim()}"`
                            );
                            setInfoRequestText('');
                          }}
                        >
                          <HelpCircle size={14} /> Request Info
                        </button>
                      </div>
                    </>
                  )}

                  {selectedCase.status === 'Ownership Confirmed' && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() =>
                          updateCaseStage(
                            selectedCase,
                            'Recovery Arranged',
                            'Campus meetup / handover arranged between claimant and finder.'
                          )
                        }
                      >
                        <PackageCheck size={15} /> Arrange Handover Meetup
                      </button>
                      <button
                        type="button"
                        className="btn btn-violet btn-sm"
                        onClick={() => navigate(`/delivery?case=${encodeURIComponent(selectedCase.id)}`)}
                      >
                        <Truck size={15} /> Request Simulated Delivery
                      </button>
                    </div>
                  )}

                  {selectedCase.status === 'Recovery Arranged' && (
                    <div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem', marginBottom: 12, cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={confirmReturnChecked}
                          onChange={(e) => setConfirmReturnChecked(e.target.checked)}
                        />
                        <span>I confirm the belonging has been physically handed over to the verified owner.</span>
                      </label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                        <button
                          type="button"
                          className="btn btn-emerald btn-sm"
                          onClick={() => handleConfirmReturn(selectedCase)}
                        >
                          <Award size={15} /> Mark Successfully Returned (+{appState.rewardRules?.returnItemTokens ?? 50} Tokens)
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => navigate(`/delivery?case=${encodeURIComponent(selectedCase.id)}`)}
                        >
                          <Truck size={15} /> Open Delivery Estimator
                        </button>
                      </div>
                    </div>
                  )}

                  {selectedCase.status === 'Successfully Returned' && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                      <span style={{ color: '#6ee7b7', fontSize: '0.88rem', fontWeight: 600 }}>
                        Completed Recovery • Return reward {selectedCase.rewardAwarded ? 'issued' : 'logged'}.
                      </span>
                      {!selectedCase.verifyBonusAwarded && (
                        <button
                          type="button"
                          className="btn btn-violet btn-sm"
                          onClick={() => handleAwardVerifyBonus(selectedCase)}
                        >
                          <Coins size={14} /> Claim +{appState.rewardRules?.verifyAssistTokens ?? 10} Verify Assist Bonus
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Progress Timeline */}
                <div>
                  <h4 style={{ fontSize: '0.96rem', marginBottom: 14 }}>Recovery Progress Timeline</h4>
                  <StatusTimeline currentStatus={selectedCase.status} timeline={selectedCase.timeline} />
                </div>
              </div>
            )}
          </div>
        )}

        {(activeTab === 'lost' || activeTab === 'found') && (
          <div className="grid-3">
            {(activeTab === 'lost' ? myLost : myFound).map((rep) => (
              <div key={rep.id} className="glass-card" style={{ padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span className={`badge ${rep.type === 'lost' ? 'badge-amber' : 'badge-emerald'}`}>
                    {rep.type.toUpperCase()}
                  </span>
                  <span className="badge badge-neutral">{rep.status}</span>
                </div>
                <h4 style={{ marginBottom: 6 }}>{rep.itemName}</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 10 }}>
                  {rep.description}
                </p>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {getPublicLocationLabel(rep)} • {formatDate(rep.eventDate)}
                </div>
              </div>
            ))}
            {(activeTab === 'lost' ? myLost : myFound).length === 0 && (
              <div className="glass-card" style={{ padding: 32, gridColumn: '1 / -1', textAlign: 'center' }}>
                <p style={{ color: 'var(--text-secondary)' }}>No reports in this category yet.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'matches' && (
          <div className="glass-card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3>Top Ranked Potential Matches</h3>
              <Link to="/matches" className="btn btn-primary btn-sm">Open Full Comparison View</Link>
            </div>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Lost Item</th>
                    <th>Found Item</th>
                    <th>Distance</th>
                    <th>Score</th>
                    <th>Classification</th>
                  </tr>
                </thead>
                <tbody>
                  {potentialMatches.map((m) => (
                    <tr key={m.id}>
                      <td>{m.lostReport.itemName}</td>
                      <td>{m.foundReport.itemName}</td>
                      <td>{m.distanceLabel}</td>
                      <td><strong>{m.totalScore}%</strong></td>
                      <td><span className="badge badge-cyan">{m.label}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'completed' && (
          <div className="grid-2">
            {completedRecoveries.map((c) => {
              const lost = appState.reports.find((r) => r.id === c.lostReportId);
              return (
                <div key={c.id} className="glass-card" style={{ padding: 22 }}>
                  <span className="badge badge-emerald" style={{ marginBottom: 10 }}>Successfully Returned</span>
                  <h3 style={{ marginBottom: 6 }}>{lost?.itemName || c.id}</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 10 }}>
                    Claimant: {c.claimantName} • Finder: {c.finderName}
                  </p>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Completed {formatDateTime(c.updatedAt)}
                  </div>
                </div>
              );
            })}
            {completedRecoveries.length === 0 && (
              <div className="glass-card" style={{ padding: 32, gridColumn: '1 / -1', textAlign: 'center' }}>
                <p style={{ color: 'var(--text-secondary)' }}>No completed recoveries yet.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
