import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
  isQuotaError: boolean;
  isPermissionError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = {
      hasError: false,
      message: '',
      isQuotaError: false,
      isPermissionError: false,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    const raw = error?.message || 'An unexpected error occurred.';
    let parsedMessage = raw;
    try {
      const parsed = JSON.parse(raw) as { error?: string; operationType?: string; path?: string };
      if (parsed.error) {
        parsedMessage = `${parsed.error}${parsed.path ? ` (${parsed.operationType} on ${parsed.path})` : ''}`;
      }
    } catch {
      // Plain error message
    }
    const lower = parsedMessage.toLowerCase();
    return {
      hasError: true,
      message: parsedMessage,
      isQuotaError: lower.includes('quota exceeded'),
      isPermissionError: lower.includes('permission') || lower.includes('insufficient'),
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center px-6 py-16">
        <div className="max-w-lg w-full bg-white border border-[#DCE3EC] p-8">
          <div className="flex items-center gap-3 text-[#10243A] mb-4">
            <AlertTriangle className="w-5 h-5 text-[#B48F45] shrink-0" />
            <h1 className="text-xl font-bold tracking-tight">
              {this.state.isQuotaError
                ? 'Database quota reached'
                : this.state.isPermissionError
                  ? 'Access restricted'
                  : 'Something went wrong'}
            </h1>
          </div>
          <p className="text-sm text-[#3B4E64] leading-relaxed mb-4">
            {this.state.isQuotaError
              ? 'The daily free-tier Firestore usage limit has been reached. Quotas reset daily at midnight Pacific time.'
              : this.state.isPermissionError
                ? 'Your current session does not have permission to access the requested record. Please sign in with an authorized account.'
                : 'We encountered an unexpected error while rendering this view.'}
          </p>
          <p className="text-xs font-mono-data text-[#5C6F85] bg-[#F5F7FA] border border-[#DCE3EC] p-3 mb-6 break-words">
            {this.state.message}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '', isQuotaError: false, isPermissionError: false });
                window.location.reload();
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#10243A] text-white hover:bg-[#183250] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reload page
            </button>
            <Link
              to="/"
              onClick={() =>
                this.setState({ hasError: false, message: '', isQuotaError: false, isPermissionError: false })
              }
              className="inline-flex items-center px-4 py-2.5 text-sm font-medium border border-[#DCE3EC] text-[#10243A] hover:bg-[#F5F7FA] transition-colors whitespace-nowrap shrink-0"
            >
              Return home
            </Link>
          </div>
        </div>
      </div>
    );
  }
}
