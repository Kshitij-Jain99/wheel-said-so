import React, { type ReactNode } from 'react';

type ErrorBoundaryProps = {
  children: ReactNode;
  fallback?: ReactNode;
};

type ErrorBoundaryState = {
  hasError: boolean;
  error: Error | null;
};

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('Wheel Said So caught a runtime error:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  handleResetStorage = () => {
    if (window.confirm('Reset all saved preferences and wheels to default?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex min-h-screen w-full items-center justify-center bg-slate-900 p-6 text-white font-sans">
          <div className="max-w-md rounded-2xl border border-rose-500/40 bg-zinc-900/90 p-8 text-center shadow-2xl backdrop-blur-xl">
            <span className="text-5xl" role="img" aria-label="Crash explosion">
              💥
            </span>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Oops! Something went wrong
            </h1>
            <p className="mt-2 text-sm text-zinc-300 leading-relaxed">
              We encountered an unexpected error while rendering your wheel. Don't worry, your data is safe!
            </p>
            {this.state.error && (
              <div className="mt-4 rounded-lg bg-black/50 p-3 text-left font-mono text-xs text-rose-300 overflow-x-auto max-h-32">
                {this.state.error.message}
              </div>
            )}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={this.handleRetry}
                className="rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-bold text-zinc-950 shadow-lg hover:bg-teal-400 active:scale-95 transition-all"
              >
                🔄 Try Again
              </button>
              <button
                type="button"
                onClick={this.handleResetStorage}
                className="rounded-xl border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/20 active:scale-95 transition-all"
              >
                🗑️ Reset App State
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
