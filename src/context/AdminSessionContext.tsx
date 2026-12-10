'use client';

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

interface AdminSessionContextValue {
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;
  clearAdminSession: () => void;
}

const AdminSessionContext = createContext<AdminSessionContextValue | null>(null);

export function AdminSessionProvider({ children }: { children: React.ReactNode }) {
  // Held strictly in React memory for the lifetime of the SPA session (never localStorage/sessionStorage)
  const [adminToken, setAdminTokenState] = useState<string | null>(null);

  const setAdminToken = useCallback((token: string | null) => {
    setAdminTokenState(token);
  }, []);

  const clearAdminSession = useCallback(() => {
    setAdminTokenState(null);
  }, []);

  const value = useMemo(
    () => ({
      adminToken,
      setAdminToken,
      clearAdminSession,
    }),
    [adminToken, setAdminToken, clearAdminSession]
  );

  return <AdminSessionContext.Provider value={value}>{children}</AdminSessionContext.Provider>;
}

export function useAdminSession() {
  const ctx = useContext(AdminSessionContext);
  if (!ctx) {
    throw new Error('useAdminSession must be used inside AdminSessionProvider');
  }
  return ctx;
}
