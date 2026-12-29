import { z } from 'zod';
import type { Account } from '@/domain/account';
import type { Engagement } from '@/domain/badge';
import { HAZARDS, type Campaign } from '@/domain/campaign';
import { FREQUENCIES, type Donation } from '@/domain/donation';
import type { ImpactReport } from '@/domain/impact';
import type { Leader } from '@/domain/leaderboard';
import type { Profile } from '@/domain/profile';
import { isEmail, URGENCIES, type AidPayment, type ReliefRequest } from '@/domain/relief-request';

/**
 * Shapes shared by routes. Response schemas are also a filter: a field that is not listed
 * never leaves the server. `satisfies` keeps each one in step with the web app's types.
 */
export const text = (max: number) => z.string().trim().max(max);
export const filled = (max: number) => text(max).min(1);
export const email = text(254).refine(isEmail, 'Enter an email address, like name@example.org.');
export const role = z.enum(['donor', 'recipient']);
export const nothing = z.null().describe('No content');

export const account = z.object({
  id: z.string(), name: z.string(), email: z.string(), role, photo: z.string().optional(),
  createdAt: z.string(), sample: z.boolean(),
}) satisfies z.ZodType<Account>;

export const campaign = z.object({
  id: z.string(), title: z.string(), description: z.string(), location: z.string(), country: z.string(),
  target: z.number(), raised: z.number(), donors: z.number(), daysLeft: z.number(),
  hazard: z.enum(HAZARDS), verified: z.boolean(),
}) satisfies z.ZodType<Campaign>;

export const paymentMethod = z.enum(['card', 'crypto']);

export const donation = z.object({
  id: z.string(), campaignId: z.string(), campaignTitle: z.string(), amount: z.number(), frequency: z.enum(FREQUENCIES),
  anonymous: z.boolean(), ledgerRef: z.string(), receiptId: z.string(), method: paymentMethod,
  createdAt: z.string(), recurring: z.boolean(),
}) satisfies z.ZodType<Donation>;

export const reliefRequest = z.object({
  id: z.string(), summary: z.string(), location: z.string(), needs: z.array(z.string()), requestedAmount: z.number(),
  urgency: z.enum(URGENCIES), status: z.enum(['pending', 'approved', 'completed']), documentCount: z.number(),
  createdAt: z.string(),
}) satisfies z.ZodType<ReliefRequest>;

export const aidPayment = z.object({
  id: z.string(), label: z.string(), amount: z.number(), createdAt: z.string(),
}) satisfies z.ZodType<AidPayment>;

const visibility = z.enum(['public', 'friends', 'private']);

export const profile = z.object({
  details: z.object({
    phone: text(40), address: text(300), dateOfBirth: z.union([z.literal(''), z.iso.date()]), bio: text(2000),
    occupation: text(120), organization: text(120), emergencyContact: text(200),
  }),
  notifications: z.object({
    emailUpdates: z.boolean(), smsAlerts: z.boolean(), campaignUpdates: z.boolean(),
    donationReceipts: z.boolean(), emergencyAlerts: z.boolean(), weeklyReports: z.boolean(),
  }),
  privacy: z.object({
    profileVisibility: visibility, donationHistory: visibility, contactInfo: visibility, activityStatus: z.boolean(),
  }),
  twoFactor: z.boolean(),
  cards: z.array(z.object({
    id: filled(64), last4: z.string().regex(/^\d{4}$/), expiry: z.string().regex(/^\d{2}\/\d{2}$/),
  })).max(20),
}) satisfies z.ZodType<Profile>;

export const engagement = z.object({
  teamsJoined: z.number(), shares: z.number(), recruits: z.number(), referralDollars: z.number(), firstResponses: z.number(),
}) satisfies z.ZodType<Engagement>;

export const leader = z.object({
  id: z.string(), name: z.string(), title: z.string(), anonymous: z.boolean().optional(), campaigns: z.number(),
  donated: z.object({ 'all-time': z.number(), 'this-year': z.number(), 'this-month': z.number(), 'this-week': z.number() }),
}) satisfies z.ZodType<Leader>;

export const impactReport = z.object({
  stats: z.object({ livesReached: z.number(), countries: z.number(), activeCampaigns: z.number(), successRate: z.number() }),
  fund: z.object({ raised: z.number(), goal: z.number(), donors: z.number() }),
  monthly: z.array(z.object({ month: z.string(), donations: z.number(), lives: z.number() })),
  byHazard: z.array(z.object({ name: z.string(), share: z.number() })),
  byRegion: z.array(z.object({ region: z.string(), campaigns: z.number(), funding: z.number() })),
  stories: z.array(z.object({
    title: z.string(), location: z.string(), outcome: z.string(), description: z.string(),
    hazard: z.enum(['hurricane', 'flood', 'wildfire']),
  })),
}) satisfies z.ZodType<ImpactReport>;
