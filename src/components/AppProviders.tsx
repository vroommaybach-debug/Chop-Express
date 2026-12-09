'use client';

import React from 'react';
import ErrorBoundary from './ErrorBoundary';
import { StorefrontProvider } from '@/src/context/StorefrontContext';

export default function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <StorefrontProvider>{children}</StorefrontProvider>
    </ErrorBoundary>
  );
}
