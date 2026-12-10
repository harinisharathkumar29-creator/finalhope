import { createInitialDemoState } from '../data/demoData';
import { generateId } from '../utils/formatters';
import { validateReportPayload } from '../utils/validators';

const STORAGE_KEY = 'refound_prototype_v1';
const STATE_EVENT = 'refound:state-updated';

function safeParse(raw) {
  try {
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = safeParse(raw);
    if (
      parsed &&
      Array.isArray(parsed.reports) &&
      Array.isArray(parsed.cases) &&
      Array.isArray(parsed.tokenLedger) &&
      Array.isArray(parsed.deliveries)
    ) {
      return parsed;
    }
  } catch {
    // Fall back to fresh demo state if storage is inaccessible
  }
  const initial = createInitialDemoState();
  saveState(initial);
  return initial;
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent(STATE_EVENT, { detail: state }));
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err?.name === 'QuotaExceededError'
        ? 'Browser localStorage quota reached. Try removing large uploaded photos or resetting demo data.'
        : 'Unable to save to localStorage.',
    };
  }
}

export function subscribeToState(callback) {
  const handler = () => callback(loadState());
  window.addEventListener(STATE_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(STATE_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

export function resetToDemoData() {
  const fresh = createInitialDemoState();
  saveState(fresh);
  return fresh;
}

export function clearAllData() {
  const current = loadState();
  const emptyState = {
    version: 1,
    user: current.user,
    rewardRules: current.rewardRules,
    reports: [],
    cases: [],
    tokenLedger: [],
    deliveries: [],
  };
  saveState(emptyState);
  return emptyState;
}

export function addReport(reportInput) {
  const validation = validateReportPayload(reportInput);
  if (!validation.valid) {
    return { ok: false, errors: validation.errors };
  }

  const state = loadState();
  const nowIso = new Date().toISOString();
  const newReport = {
    id: generateId(reportInput.type === 'lost' ? 'lost' : 'found'),
    isDemo: false,
    reporterId: reportInput.reporterId || state.user.id,
    reporterName: reportInput.reporterName || state.user.name,
    type: reportInput.type,
    itemName: reportInput.itemName.trim(),
    category: reportInput.category,
    colour: reportInput.colour || 'Unknown',
    description: reportInput.description || '',
    distinctiveFeatures: reportInput.distinctiveFeatures || '',
    privateVerificationClue: reportInput.privateVerificationClue || '',
    locationLabel: reportInput.locationLabel.trim(),
    locationZone: reportInput.locationZone || 'Custom Area',
    coordinates: reportInput.coordinates || null,
    eventDate: reportInput.eventDate || nowIso.split('T')[0],
    safeAndAvailable: reportInput.type === 'found' ? Boolean(reportInput.safeAndAvailable ?? true) : undefined,
    status: 'Reported',
    imageDataUrl: reportInput.imageDataUrl || null,
    imageAnalysis: reportInput.imageAnalysis || null,
    createdAt: nowIso,
  };

  const nextState = {
    ...state,
    reports: [newReport, ...state.reports],
  };
  const saved = saveState(nextState);
  if (!saved.ok) return { ok: false, errors: [saved.error] };
  return { ok: true, report: newReport, state: nextState };
}

export function updateReportStatus(reportId, status) {
  const state = loadState();
  const nextReports = state.reports.map((r) =>
    r.id === reportId ? { ...r, status } : r
  );
  const nextState = { ...state, reports: nextReports };
  saveState(nextState);
  return nextState;
}

export function upsertCase(caseObj) {
  const state = loadState();
  const idx = state.cases.findIndex((c) => c.id === caseObj.id);
  const nextCases =
    idx >= 0
      ? state.cases.map((c) => (c.id === caseObj.id ? caseObj : c))
      : [caseObj, ...state.cases];

  // Keep linked reports' status synchronized
  const nextReports = state.reports.map((r) => {
    if (r.id === caseObj.lostReportId || r.id === caseObj.foundReportId) {
      return { ...r, status: caseObj.status };
    }
    return r;
  });

  const nextState = { ...state, cases: nextCases, reports: nextReports };
  saveState(nextState);
  return nextState;
}

export function updateUserProfile(updates) {
  const state = loadState();
  const nextState = {
    ...state,
    user: { ...state.user, ...updates },
  };
  saveState(nextState);
  return nextState;
}

export function updateRewardRules(rules) {
  const state = loadState();
  const nextState = {
    ...state,
    rewardRules: { ...state.rewardRules, ...rules },
  };
  saveState(nextState);
  return nextState;
}
