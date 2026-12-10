'use client';

import React from 'react';
import ErrorBoundary from './ErrorBoundary';
import { StorefrontProvider } from '@/src/context/StorefrontContext';
import { AdminSessionProvider } from '@/src/context/AdminSessionContext';

export default function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <AdminSessionProvider>
        <StorefrontProvider>{children}</StorefrontProvider>
      </AdminSessionProvider>
    </ErrorBoundary>
  );
}
