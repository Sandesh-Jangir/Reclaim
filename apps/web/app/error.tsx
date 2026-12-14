'use client';

import { EmptyState } from '@/components/EmptyState';

/** Route-level error boundary (app/error.tsx). */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <EmptyState
      title="Something went wrong"
      description={error.message || 'An unexpected error occurred.'}
      action={
        <button type="button" onClick={reset} className="btn btn-primary btn-sm">
          Try again
        </button>
      }
    />
  );
}
