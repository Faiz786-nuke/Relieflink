import { nameFromEmail, type Account, type Role } from '@/domain/account';
import { NO_ENGAGEMENT } from '@/domain/badge';
import type { Donation } from '@/domain/donation';
import type { Profile } from '@/domain/profile';
import type { ReliefRequest, RequestDraft } from '@/domain/relief-request';
import { CAMPAIGNS } from '@/sample/campaigns';
import {
  IMPACT, initialProfile, LEADERS, SAMPLE_ENGAGEMENT, sampleAid, sampleDonations, sampleRequests,
} from '@/sample/seed';
import { createId, createLedgerRef } from '@/shared/lib/id';
import type { JsonStore } from '@/shared/lib/storage';
import type { Repositories } from '../repositories';

type ByOwner<T> = Record<string, T>;

const accountId = (role: Role, email: string) => `${role}:${email.trim().toLowerCase()}`;

/**
 * Demo implementation on browser storage. Any password is accepted and none is stored.
 * `latency` stands in for the network so loading states are visible.
 */
export function createBrowserRepositories(store: JsonStore, latency = 600): Repositories {
  const wait = (factor = 1) => new Promise<void>((resolve) => setTimeout(resolve, latency * factor));

  const accounts = () => store.read<ByOwner<Account>>('accounts', {});
  const findAccount = (id: string): Account | null => accounts()[id] ?? null;
  const saveAccount = (account: Account) => store.write('accounts', { ...accounts(), [account.id]: account });
  const currentAccount = () => findAccount(store.read<string>('session', ''));

  const ownRows = <T>(key: string, ownerId: string) => store.read<ByOwner<T[]>>(key, {})[ownerId] ?? [];
  const addRows = <T>(key: string, ownerId: string, rows: T[]) => {
    const all = store.read<ByOwner<T[]>>(key, {});
    store.write(key, { ...all, [ownerId]: [...rows, ...(all[ownerId] ?? [])] });
  };

  const isSample = (ownerId: string, role: Role) => {
    const account = findAccount(ownerId);
    return Boolean(account?.sample && account.role === role);
  };

  const donationsFor = (ownerId: string): Donation[] => {
    const cancelled = new Set(store.read<string[]>('cancelled', []));
    const seeded = isSample(ownerId, 'donor') ? sampleDonations() : [];
    return [...ownRows<Donation>('donations', ownerId), ...seeded].map((donation) =>
      cancelled.has(`${ownerId}/${donation.id}`) ? { ...donation, recurring: false } : donation,
    );
  };

  const addRequest = (ownerId: string, request: Omit<ReliefRequest, 'id' | 'status' | 'createdAt'>) => {
    const created: ReliefRequest = {
      ...request,
      id: `RQ-${createId().slice(0, 8).toUpperCase()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    addRows('requests', ownerId, [created]);
    return created;
  };

  const open = async (role: Role, email: string): Promise<Account> => {
    await wait();
    const id = accountId(role, email);
    const account = findAccount(id) ?? {
      id,
      role,
      email: email.trim(),
      name: nameFromEmail(email),
      createdAt: '2025-01-15T09:00:00Z',
      sample: true,
    };
    saveAccount(account);
    store.write('session', id);
    return account;
  };

  return {
    storage: 'browser',

    accounts: {
      async current() {
        return currentAccount();
      },
      signIn: ({ email, role }) => open(role, email),
      openSample: (role) => open(role, 'jane.doe@example.org'),
      async register({ name, email, role }) {
        await wait();
        const id = accountId(role, email);
        if (findAccount(id)) throw new Error('An account with this email already exists. Sign in instead.');
        const account: Account = {
          id, role, email: email.trim(), name: name.trim(), createdAt: new Date().toISOString(), sample: false,
        };
        saveAccount(account);
        store.write('session', id);
        return account;
      },
      async signOut() {
        store.remove('session');
      },
      async update(patch) {
        const account = currentAccount();
        if (!account) throw new Error('Sign in to change your account.');
        const updated = { ...account, ...patch };
        saveAccount(updated);
        return updated;
      },
      async changePassword() {
        // Any password works here, so there is none to change.
      },
      async remove() {
        const account = currentAccount();
        if (!account) return;
        for (const key of ['accounts', 'donations', 'requests', 'profiles']) {
          const { [account.id]: _removed, ...others } = store.read<ByOwner<unknown>>(key, {});
          store.write(key, others);
        }
        store.remove('session');
      },
    },

    campaigns: {
      async list() {
        const given = Object.values(store.read<ByOwner<Donation[]>>('donations', {})).flat();
        return CAMPAIGNS.map((campaign) => {
          const own = given.filter((donation) => donation.campaignId === campaign.id);
          return {
            ...campaign,
            raised: campaign.raised + own.reduce((sum, donation) => sum + donation.amount, 0),
            donors: campaign.donors + own.length,
          };
        });
      },
    },

    donations: {
      async listFor(ownerId) {
        return donationsFor(ownerId);
      },
      async checkout(ownerId, items, method) {
        await wait(2);
        const now = new Date();
        const donations = items.map(
          (item): Donation => ({
            ...item,
            method,
            createdAt: now.toISOString(),
            ledgerRef: createLedgerRef(),
            receiptId: `TR-${now.getFullYear()}-${createId().slice(0, 6).toUpperCase()}`,
            recurring: item.frequency !== 'one-time',
          }),
        );
        addRows('donations', ownerId, donations);
        return donations;
      },
      async cancelRecurring(ownerId, donationId) {
        store.write('cancelled', [...store.read<string[]>('cancelled', []), `${ownerId}/${donationId}`]);
      },
    },

    relief: {
      async listRequests(ownerId) {
        return [...ownRows<ReliefRequest>('requests', ownerId), ...(isSample(ownerId, 'recipient') ? sampleRequests() : [])];
      },
      async submit(ownerId, draft: RequestDraft) {
        await wait();
        return addRequest(ownerId, {
          summary: draft.disasterType,
          location: `${draft.city}, ${draft.country}`,
          needs: draft.needs,
          requestedAmount: Number(draft.requestedAmount),
          urgency: draft.urgency || 'medium',
          documentCount: draft.idProof.length + draft.damagePhotos.length + draft.officialReports.length,
        });
      },
      async requestEmergencyAid(ownerId) {
        await wait();
        return addRequest(ownerId, {
          summary: 'Emergency aid', location: 'On file', needs: ['Emergency Shelter', 'Food & Water', 'Medical Care'],
          requestedAmount: 0, urgency: 'critical', documentCount: 0,
        });
      },
      async listAid(ownerId) {
        return isSample(ownerId, 'recipient') ? sampleAid() : [];
      },
    },

    profiles: {
      async get(ownerId) {
        return store.read<ByOwner<Profile>>('profiles', {})[ownerId] ?? initialProfile(findAccount(ownerId));
      },
      async save(ownerId, patch) {
        const all = store.read<ByOwner<Profile>>('profiles', {});
        const profile = { ...(all[ownerId] ?? initialProfile(findAccount(ownerId))), ...patch };
        store.write('profiles', { ...all, [ownerId]: profile });
        return profile;
      },
    },

    community: {
      async leaders() {
        return LEADERS;
      },
      async engagement(ownerId) {
        return isSample(ownerId, 'donor') ? SAMPLE_ENGAGEMENT : NO_ENGAGEMENT;
      },
    },

    insights: {
      async report() {
        return IMPACT;
      },
    },

    support: {
      async sendMessage() {
        // Nothing to deliver to in the demo, and no reason to keep what people wrote.
        await wait();
      },
    },
  };
}
