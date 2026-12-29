import { useState, type ReactNode } from 'react';
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SESSION_KEY, SessionProvider } from '@/features/auth/SessionProvider';
import { ApiError } from '@/services/api/client';
import type { Repositories } from '@/services/repositories';
import { RepositoriesProvider } from '@/services/RepositoriesProvider';
import { ThemeProvider } from '@/shared/ui/ThemeProvider';
import { ToastProvider } from '@/shared/ui/ToastProvider';

function createClient(): QueryClient {
  // The session ended somewhere else, or ran out. Showing signed-out screens sends people to sign in.
  const onError = (error: Error) => {
    if (error instanceof ApiError && error.status === 401) client.setQueryData(SESSION_KEY, null);
  };
  const client: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        // Asking again only helps when the server or the connection failed.
        retry: (failures, error) => failures < 1 && !(error instanceof ApiError && error.status >= 400 && error.status < 500),
      },
    },
  });
  return client;
}

export function Providers({ repositories, children }: { repositories: Repositories; children: ReactNode }) {
  const [client] = useState(createClient);
  return (
    <RepositoriesProvider value={repositories}>
      <QueryClientProvider client={client}>
        <ThemeProvider>
          <ToastProvider>
            <SessionProvider>{children}</SessionProvider>
          </ToastProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </RepositoriesProvider>
  );
}
