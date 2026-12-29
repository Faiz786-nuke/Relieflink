import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { GUEST_ID, type Account, type Role } from '@/domain/account';
import type { AccountPatch, Credentials, Registration } from '@/services/repositories';
import { useRepositories } from '@/services/RepositoriesProvider';

interface Session {
  account: Account | null;
  /** The account id, or a shared id for people who have not signed in. */
  ownerId: string;
  isLoading: boolean;
  signIn: (credentials: Credentials) => Promise<void>;
  register: (registration: Registration) => Promise<void>;
  openSample: (role: Role) => Promise<void>;
  signOut: () => Promise<void>;
  removeAccount: (password: string) => Promise<void>;
  updateAccount: (patch: AccountPatch) => Promise<void>;
}

const SessionContext = createContext<Session | null>(null);
export const SESSION_KEY = ['session'];

export function SessionProvider({ children }: { children: ReactNode }) {
  const { accounts } = useRepositories();
  const client = useQueryClient();
  const { data: account = null, isPending } = useQuery({ queryKey: SESSION_KEY, queryFn: accounts.current });

  const value = useMemo<Session>(() => {
    const store = (next: Account | null) => {
      client.setQueryData(SESSION_KEY, next);
    };
    return {
      account,
      ownerId: account?.id ?? GUEST_ID,
      isLoading: isPending,
      signIn: async (credentials) => store(await accounts.signIn(credentials)),
      register: async (registration) => store(await accounts.register(registration)),
      openSample: async (role) => store(await accounts.openSample(role)),
      signOut: async () => {
        await accounts.signOut();
        store(null);
      },
      removeAccount: async (password) => {
        await accounts.remove(password);
        store(null);
      },
      updateAccount: async (patch) => store(await accounts.update(patch)),
    };
  }, [account, isPending, accounts, client]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error('useSession must be used within SessionProvider');
  return session;
}
