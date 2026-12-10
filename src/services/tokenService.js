import { generateId } from '../utils/formatters';
import { loadState, saveState } from './storageService';

/**
 * Simulated RE:FOUND Appreciation Token Ledger Service.
 * Rules enforced:
 * - Tokens awarded at most once per completed recovery (duplicate prevention).
 * - Never allows negative balance.
 * - Validates sufficient balance before redemption.
 */

export function getTokenSummary(tokenLedger = [], userName = null) {
  const relevant = userName
    ? tokenLedger.filter((tx) => !tx.recipient || tx.recipient === userName)
    : tokenLedger;

  let totalEarned = 0;
  let totalRedeemed = 0;

  for (const tx of relevant) {
    if (tx.type === 'earn') totalEarned += Number(tx.amount) || 0;
    if (tx.type === 'redeem') totalRedeemed += Number(tx.amount) || 0;
  }

  const availableBalance = Math.max(0, totalEarned - totalRedeemed);
  return {
    availableBalance,
    totalEarned,
    totalRedeemed,
    transactions: [...relevant].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    ),
  };
}

export function awardTokens({ amount, reason, referenceId, txKind = 'return', recipient }) {
  const numericAmount = Number(amount);
  if (!numericAmount || numericAmount <= 0) {
    return { ok: false, error: 'Reward amount must be greater than zero.' };
  }

  const state = loadState();
  // Prevent duplicate awards for the same referenceId + txKind
  const duplicate = state.tokenLedger.find(
    (tx) =>
      tx.type === 'earn' &&
      tx.referenceId === referenceId &&
      (tx.txKind || 'return') === txKind
  );
  if (duplicate) {
    return {
      ok: false,
      error: `Duplicate reward blocked: tokens already awarded for ${referenceId} (${txKind}).`,
    };
  }

  const tx = {
    id: generateId('tx'),
    isDemo: false,
    type: 'earn',
    txKind,
    amount: numericAmount,
    reason,
    referenceId,
    recipient: recipient || state.user.name,
    timestamp: new Date().toISOString(),
  };

  const nextState = {
    ...state,
    tokenLedger: [tx, ...state.tokenLedger],
  };
  saveState(nextState);
  return { ok: true, transaction: tx, state: nextState };
}

export function redeemTokens({ amount, reason, referenceId, recipient }) {
  const numericAmount = Math.floor(Number(amount));
  if (!numericAmount || numericAmount <= 0) {
    return { ok: false, error: 'Redemption amount must be a positive whole number.' };
  }

  const state = loadState();
  const summary = getTokenSummary(state.tokenLedger);
  if (numericAmount > summary.availableBalance) {
    return {
      ok: false,
      error: `Insufficient appreciation tokens. Available: ${summary.availableBalance}, requested: ${numericAmount}.`,
    };
  }

  const tx = {
    id: generateId('tx'),
    isDemo: false,
    type: 'redeem',
    txKind: 'delivery-discount',
    amount: numericAmount,
    reason,
    referenceId,
    recipient: recipient || state.user.name,
    timestamp: new Date().toISOString(),
  };

  const nextState = {
    ...state,
    tokenLedger: [tx, ...state.tokenLedger],
  };
  saveState(nextState);
  return { ok: true, transaction: tx, state: nextState };
}
