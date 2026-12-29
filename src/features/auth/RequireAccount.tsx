import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import type { Account } from '@/domain/account';
import { Loading } from '@/shared/ui/QueryState';
import { useSession } from './SessionProvider';

/** Sends signed-out visitors to sign in, then back to the page they asked for. */
export function RequireAccount({ children }: { children: (account: Account) => ReactNode }) {
  const { account, isLoading } = useSession();
  const location = useLocation();
  if (isLoading) return <Loading />;
  if (!account) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return <>{children(account)}</>;
}
