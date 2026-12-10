import { KNOWN_LOCATIONS } from '../data/categories';
import { calculateHaversineKm } from '../utils/distance';
import { generateId } from '../utils/formatters';
import { loadState, saveState } from './storageService';
import { getTokenSummary, redeemTokens } from './tokenService';

/**
 * Simulated Delivery Estimation & Request Management Service.
 * Illustrative pricing only — no real courier is booked or payments collected.
 */

export function calculateDeliveryEstimate({ pickupCoords, destinationCoords, fallbackDistanceKm = 1.2 }) {
  let distanceKm = fallbackDistanceKm;
  if (
    pickupCoords?.lat &&
    pickupCoords?.lng &&
    destinationCoords?.lat &&
    destinationCoords?.lng
  ) {
    const computed = calculateHaversineKm(
      pickupCoords.lat,
      pickupCoords.lng,
      destinationCoords.lat,
      destinationCoords.lng
    );
    if (computed !== null) distanceKm = Math.max(0.2, computed);
  }

  const baseFee = 3.5;
  const perKmRate = 1.15;
  const totalEstimate = Number((baseFee + distanceKm * perKmRate).toFixed(2));
  return {
    distanceKm: Number(distanceKm.toFixed(2)),
    baseFee,
    perKmRate,
    baseEstimateUsd: totalEstimate,
  };
}

export function createDeliveryRequest({
  caseId,
  itemName,
  pickupLocation,
  destinationLocation,
  pickupCoords,
  destinationCoords,
  tokensToApply = 0,
}) {
  const state = loadState();
  const tokenValue = state.rewardRules?.tokenUsdValue || 0.12;
  const summary = getTokenSummary(state.tokenLedger);
  const requestedTokens = Math.max(0, Math.floor(Number(tokensToApply) || 0));

  if (requestedTokens > summary.availableBalance) {
    return {
      ok: false,
      error: `Insufficient tokens. You have ${summary.availableBalance} available.`,
    };
  }

  const resolvedPickup =
    pickupCoords || KNOWN_LOCATIONS.find((l) => l.label === pickupLocation) || null;
  const resolvedDest =
    destinationCoords || KNOWN_LOCATIONS.find((l) => l.label === destinationLocation) || null;

  const estimate = calculateDeliveryEstimate({
    pickupCoords: resolvedPickup,
    destinationCoords: resolvedDest,
  });

  // Cap discount so final cost never drops below $0.00
  const maxTokensNeeded = Math.ceil(estimate.baseEstimateUsd / tokenValue);
  const appliedTokens = Math.min(requestedTokens, maxTokensNeeded);
  const rawDiscount = Number((appliedTokens * tokenValue).toFixed(2));
  const tokenDiscountUsd = Math.min(estimate.baseEstimateUsd, rawDiscount);
  const finalEstimateUsd = Number(Math.max(0, estimate.baseEstimateUsd - tokenDiscountUsd).toFixed(2));

  const deliveryId = generateId('del');

  if (appliedTokens > 0) {
    const redeemRes = redeemTokens({
      amount: appliedTokens,
      reason: `Applied towards simulated delivery estimate for "${itemName}"`,
      referenceId: deliveryId,
    });
    if (!redeemRes.ok) {
      return { ok: false, error: redeemRes.error };
    }
  }

  const freshState = loadState();
  const nowIso = new Date().toISOString();
  const deliveryObj = {
    id: deliveryId,
    isDemo: false,
    caseId: caseId || null,
    itemName: itemName || 'Recovered Belonging',
    pickupLocation,
    destinationLocation,
    distanceKm: estimate.distanceKm,
    baseEstimateUsd: estimate.baseEstimateUsd,
    tokensApplied: appliedTokens,
    tokenDiscountUsd,
    finalEstimateUsd,
    status: 'Delivery Requested',
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const nextState = {
    ...freshState,
    deliveries: [deliveryObj, ...freshState.deliveries],
  };
  saveState(nextState);
  return { ok: true, delivery: deliveryObj, state: nextState };
}

export function updateDeliveryStatus(deliveryId, nextStatus) {
  const state = loadState();
  const nextDeliveries = state.deliveries.map((d) =>
    d.id === deliveryId
      ? { ...d, status: nextStatus, updatedAt: new Date().toISOString() }
      : d
  );
  const nextState = { ...state, deliveries: nextDeliveries };
  saveState(nextState);
  return nextState;
}
