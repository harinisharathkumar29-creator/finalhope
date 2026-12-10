import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Coins, MapPin, Truck } from 'lucide-react';
import { DELIVERY_STATUSES, KNOWN_LOCATIONS } from '../data/categories';
import { useAppState } from '../services/AppContext';
import {
  calculateDeliveryEstimate,
  createDeliveryRequest,
  updateDeliveryStatus,
} from '../services/deliveryService';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function Delivery() {
  const [searchParams] = useSearchParams();
  const initialCaseId = searchParams.get('case') || '';
  const { appState, tokenSummary } = useAppState();

  const [selectedCaseId, setSelectedCaseId] = useState(initialCaseId);
  const [itemName, setItemName] = useState('Matte Black Campus Backpack');
  const [pickupLoc, setPickupLoc] = useState(KNOWN_LOCATIONS[0].label);
  const [destLoc, setDestLoc] = useState(KNOWN_LOCATIONS[4].label);
  const [tokensToApply, setTokensToApply] = useState(0);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const tokenValue = appState.rewardRules?.tokenUsdValue ?? 0.12;

  const pickupObj = KNOWN_LOCATIONS.find((l) => l.label === pickupLoc) || KNOWN_LOCATIONS[0];
  const destObj = KNOWN_LOCATIONS.find((l) => l.label === destLoc) || KNOWN_LOCATIONS[4];

  const liveEstimate = useMemo(
    () =>
      calculateDeliveryEstimate({
        pickupCoords: pickupObj,
        destinationCoords: destObj,
      }),
    [pickupObj, destObj]
  );

  const requestedTokensNum = Math.max(0, Math.floor(Number(tokensToApply) || 0));
  const rawDiscount = Number((requestedTokensNum * tokenValue).toFixed(2));
  const appliedDiscount = Math.min(liveEstimate.baseEstimateUsd, rawDiscount);
  const remainingEstimate = Number(Math.max(0, liveEstimate.baseEstimateUsd - appliedDiscount).toFixed(2));

  const handleSelectCase = (caseId) => {
    setSelectedCaseId(caseId);
    const c = appState.cases.find((item) => item.id === caseId);
    if (c) {
      const lost = appState.reports.find((r) => r.id === c.lostReportId);
      const found = appState.reports.find((r) => r.id === c.foundReportId);
      if (lost?.itemName) setItemName(lost.itemName);
      if (found?.locationLabel) setPickupLoc(found.locationLabel);
      if (lost?.locationLabel) setDestLoc(lost.locationLabel);
    }
  };

  const handleRequestDelivery = (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    const res = createDeliveryRequest({
      caseId: selectedCaseId || null,
      itemName: itemName.trim() || 'Recovered Item',
      pickupLocation: pickupLoc,
      destinationLocation: destLoc,
      pickupCoords: pickupObj,
      destinationCoords: destObj,
      tokensToApply: requestedTokensNum,
    });
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error });
      return;
    }
    setTokensToApply(0);
    setFeedback({
      type: 'success',
      text: `Simulated delivery request ${res.delivery.id} created! Applied ${res.delivery.tokensApplied} token(s).`,
    });
  };

  return (
    <section className="page-section">
      <div className="container">
        <div style={{ marginBottom: 22 }}>
          <span className="badge badge-cyan" style={{ marginBottom: 10 }}>Delivery &amp; Recovery Service</span>
          <h1 className="section-title">Delivery Estimator &amp; Request Manager</h1>
          <p className="section-subtitle">
            Calculate illustrative distance-based handover delivery estimates and apply Appreciation Tokens
            towards eligible charges.
          </p>
        </div>

        <div className="prototype-notice prototype-notice-amber" style={{ marginBottom: 24 }}>
          <AlertTriangle size={19} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Simulation &amp; Estimation Prototype Only:</strong> No real courier is booked, and no real
            payments are collected. Pricing ($3.50 base + $1.15/km) is illustrative; actual delivery
            arrangements must be confirmed independently between owner and finder.
          </div>
        </div>

        <div className="grid-2" style={{ alignItems: 'start', marginBottom: 28 }}>
          {/* Left: Estimator Form */}
          <form className="glass-card" style={{ padding: 24 }} onSubmit={handleRequestDelivery}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: 16 }}>New Simulated Delivery Request</h3>

            <div style={{ display: 'grid', gap: 14 }}>
              <div>
                <label className="input-label">Link Existing Case (Optional)</label>
                <select
                  className="select-field"
                  value={selectedCaseId}
                  onChange={(e) => handleSelectCase(e.target.value)}
                >
                  <option value="">Custom item delivery...</option>
                  {appState.cases.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id} — {c.claimantName} ({c.status})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="input-label">Item Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                />
              </div>

              <div className="grid-2" style={{ gap: 12 }}>
                <div>
                  <label className="input-label">Approximate Pickup Area</label>
                  <select
                    className="select-field"
                    value={pickupLoc}
                    onChange={(e) => setPickupLoc(e.target.value)}
                  >
                    {KNOWN_LOCATIONS.map((l) => (
                      <option key={l.id} value={l.label}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="input-label">Approximate Destination Area</label>
                  <select
                    className="select-field"
                    value={destLoc}
                    onChange={(e) => setDestLoc(e.target.value)}
                  >
                    {KNOWN_LOCATIONS.map((l) => (
                      <option key={l.id} value={l.label}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="input-label">Apply Appreciation Tokens (Available: {tokenSummary.availableBalance})</label>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setTokensToApply(Math.min(tokenSummary.availableBalance, Math.ceil(liveEstimate.baseEstimateUsd / tokenValue)))}
                  >
                    Apply Max
                  </button>
                </div>
                <input
                  type="number"
                  min="0"
                  className="input-field"
                  value={tokensToApply}
                  onChange={(e) => setTokensToApply(e.target.value)}
                />
              </div>

              {feedback.text && (
                <div className={`prototype-notice ${feedback.type === 'error' ? 'prototype-notice-amber' : ''}`}>
                  <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
                  <span>{feedback.text}</span>
                </div>
              )}

              <button type="submit" className="btn btn-primary">
                <Truck size={16} /> Submit Simulated Delivery Request
              </button>
            </div>
          </form>

          {/* Right: Live Cost Breakdown */}
          <div className="glass-card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: 16 }}>Illustrative Pricing Breakdown</h3>

            <div style={{ display: 'grid', gap: 12, marginBottom: 18 }}>
              <div className="match-item-pane" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span><MapPin size={14} style={{ verticalAlign: 'middle' }} /> Estimated Haversine Distance</span>
                <strong>{liveEstimate.distanceKm} km</strong>
              </div>
              <div className="match-item-pane" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Base Service Estimate</span>
                <strong>{formatCurrency(liveEstimate.baseFee)}</strong>
              </div>
              <div className="match-item-pane" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Distance Charge ({liveEstimate.distanceKm} km × $1.15)</span>
                <strong>{formatCurrency(liveEstimate.baseEstimateUsd - liveEstimate.baseFee)}</strong>
              </div>
              <div className="match-item-pane" style={{ display: 'flex', justifyContent: 'space-between', borderColor: 'rgba(139,92,246,0.35)' }}>
                <span style={{ color: '#c4b5fd' }}><Coins size={14} style={{ verticalAlign: 'middle' }} /> Token Offset ({requestedTokensNum} tokens)</span>
                <strong style={{ color: '#6ee7b7' }}>-{formatCurrency(appliedDiscount)}</strong>
              </div>
            </div>

            <div style={{ padding: 18, borderRadius: 16, background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.35)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '0.82rem', color: '#bae6fd' }}>Remaining Estimated Amount</div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>No real payment collected</div>
              </div>
              <div className="font-display" style={{ fontSize: '2rem', fontWeight: 700, color: '#38bdf8' }}>
                {formatCurrency(remainingEstimate)}
              </div>
            </div>
          </div>
        </div>

        {/* Delivery Request Tracking Table */}
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: '1.15rem', marginBottom: 14 }}>Simulated Delivery Requests</h3>
          {appState.deliveries.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>No delivery requests submitted yet.</p>
          ) : (
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Route</th>
                    <th>Tokens Applied</th>
                    <th>Remaining Est.</th>
                    <th>Status</th>
                    <th>Update Stage</th>
                  </tr>
                </thead>
                <tbody>
                  {appState.deliveries.map((del) => (
                    <tr key={del.id}>
                      <td>
                        <strong>{del.itemName}</strong>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          {formatDateTime(del.createdAt)}
                        </div>
                      </td>
                      <td style={{ fontSize: '0.84rem' }}>
                        {del.pickupLocation} → {del.destinationLocation} ({del.distanceKm} km)
                      </td>
                      <td>{del.tokensApplied} (-{formatCurrency(del.tokenDiscountUsd)})</td>
                      <td><strong>{formatCurrency(del.finalEstimateUsd)}</strong></td>
                      <td><span className="badge badge-cyan">{del.status}</span></td>
                      <td>
                        <select
                          className="select-field"
                          style={{ padding: '6px 10px', fontSize: '0.8rem', minWidth: 155 }}
                          value={del.status}
                          onChange={(e) => updateDeliveryStatus(del.id, e.target.value)}
                        >
                          {DELIVERY_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
