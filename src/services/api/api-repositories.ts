import { GUEST_ID, type Account } from '@/domain/account';
import { NO_ENGAGEMENT, type Engagement } from '@/domain/badge';
import type { Campaign } from '@/domain/campaign';
import type { Donation } from '@/domain/donation';
import type { ImpactReport } from '@/domain/impact';
import type { Leader } from '@/domain/leaderboard';
import type { Profile } from '@/domain/profile';
import type { AidPayment, ReliefRequest } from '@/domain/relief-request';
import type { Repositories } from '../repositories';
import { createApiCall, type ApiCall } from './client';

/**
 * Talks to the server in /server. The server knows who is signed in from the session
 * cookie, so owner ids are only used here to spare guests a request that would fail.
 */
export function createApiRepositories(call: ApiCall = createApiCall()): Repositories {
  const post = <T>(path: string, body?: unknown, headers?: Record<string, string>) => call<T>(path, { method: 'POST', body, headers });
  const isGuest = (ownerId: string) => ownerId === GUEST_ID;

  return {
    storage: 'server',

    accounts: {
      current: async () => (await call<{ account: Account | null }>('/session')).account,
      signIn: (credentials) => post('/auth/login', credentials),
      register: (registration) => post('/auth/register', registration),
      openSample: (role) => post('/auth/sample', { role }),
      signOut: () => post('/auth/logout'),
      update: (patch) => call('/me', { method: 'PATCH', body: patch }),
      changePassword: (current, next) => call('/me/password', { method: 'PUT', body: { current, next } }),
      remove: (password) => post('/me/delete', { password }),
    },

    campaigns: { list: () => call<Campaign[]>('/campaigns') },

    donations: {
      listFor: async (ownerId) => (isGuest(ownerId) ? [] : call<Donation[]>('/me/donations')),
      checkout: (_ownerId, items, method) =>
        post(
          '/donations',
          { method, items: items.map(({ campaignId, amount, frequency, anonymous }) => ({ campaignId, amount, frequency, anonymous })) },
          // Cart ids are random and survive a reload, so retrying the same cart sends the same key.
          { 'idempotency-key': items.map((item) => item.id).sort().join('.') },
        ),
      cancelRecurring: (_ownerId, donationId) => post(`/me/donations/${donationId}/cancel`),
    },

    relief: {
      listRequests: async (ownerId) => (isGuest(ownerId) ? [] : call<ReliefRequest[]>('/me/relief-requests')),
      submit: (_ownerId, draft) => {
        // The ID number and the files stay in the browser. Only how many files there were is sent.
        const { nationalId: _nationalId, idProof, damagePhotos, officialReports, requestedAmount, peopleAffected, ...rest } = draft;
        return post('/relief-requests', {
          ...rest,
          requestedAmount: Number(requestedAmount),
          peopleAffected: peopleAffected === '' ? null : Number(peopleAffected),
          documentCount: idProof.length + damagePhotos.length + officialReports.length,
        });
      },
      requestEmergencyAid: () => post('/me/relief-requests/emergency'),
      listAid: async (ownerId) => (isGuest(ownerId) ? [] : call<AidPayment[]>('/me/aid-payments')),
    },

    profiles: {
      get: () => call<Profile>('/me/profile'),
      save: (_ownerId, patch) => call('/me/profile', { method: 'PATCH', body: patch }),
    },

    community: {
      leaders: () => call<Leader[]>('/leaders'),
      engagement: async (ownerId) => (isGuest(ownerId) ? NO_ENGAGEMENT : call<Engagement>('/me/engagement')),
    },

    insights: { report: () => call<ImpactReport>('/impact') },
    support: { sendMessage: (message) => post('/support-messages', message) },
  };
}
