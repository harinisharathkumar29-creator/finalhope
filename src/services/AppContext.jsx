import { createContext, useContext, useEffect, useState } from 'react';
import {
  clearAllData,
  loadState,
  resetToDemoData,
  subscribeToState,
} from './storageService';
import { getTokenSummary } from './tokenService';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [appState, setAppState] = useState(() => loadState());

  useEffect(() => {
    const unsub = subscribeToState((next) => setAppState(next));
    return unsub;
  }, []);

  const tokenSummary = getTokenSummary(appState.tokenLedger);

  const value = {
    appState,
    tokenSummary,
    refreshState: () => setAppState(loadState()),
    resetDemo: () => setAppState(resetToDemoData()),
    clearAll: () => setAppState(clearAllData()),
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppState must be used inside AppProvider');
  }
  return ctx;
}
