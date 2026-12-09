'use client';

import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import BrandLogo from './BrandLogo';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export default class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(error.message) as {
        error?: string;
        operationType?: string;
        path?: string;
      };
      if (parsed && parsed.error) {
        readable = `${parsed.error}${parsed.path ? ` (${parsed.operationType || 'op'} on ${parsed.path})` : ''}`;
      }
    } catch {
      // Keep plain error message
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error) {
    console.error('Chop Express UI ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-12 max-w-xl rounded-2xl border border-[#F58220]/40 bg-white p-8 text-[#191817]">
          <BrandLogo size="sm" surface="light" className="mb-4" />
          <div className="flex items-center gap-2 text-xs font-semibold text-[#C24D00]">
            <AlertTriangle className="h-4 w-4" />
            <span>Something Interrupted This View</span>
          </div>
          <h2 className="mt-2 font-display text-2xl font-semibold">
            We could not complete this request.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#57514B]">
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, message: '' });
              window.location.reload();
            }}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#F58220] px-4 py-2.5 text-xs font-bold text-[#191817] transition-colors hover:bg-[#E07010]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reload View
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
