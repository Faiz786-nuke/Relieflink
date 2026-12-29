import type { ReactNode } from 'react';
import type { UseQueryResult } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { Button } from './Button';

export function Loading({ label = 'Loading' }: { label?: string }) {
  return (
    <div role="status" className="flex min-h-64 items-center justify-center gap-3 text-muted">
      <Loader2 aria-hidden className="h-5 w-5 animate-spin" />
      {label}
    </div>
  );
}

/** Renders children once the query has data, with the same loading and failure states everywhere. */
export function QueryState<T>({ query, children }: { query: UseQueryResult<T>; children: (data: T) => ReactNode }) {
  if (query.data !== undefined) return <>{children(query.data)}</>;
  if (query.isError) {
    return (
      <div role="alert" className="flex min-h-64 flex-col items-center justify-center gap-4 text-center">
        <p>This didn't load. Check your connection, then try again.</p>
        <Button variant="secondary" onClick={() => void query.refetch()}>Try again</Button>
      </div>
    );
  }
  return <Loading />;
}
