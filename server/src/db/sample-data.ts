import { randomBytes } from 'node:crypto';
import { and, count, eq, lt, sql } from 'drizzle-orm';
import type { Account, Role } from '@/domain/account';
import { CAMPAIGNS } from '@/sample/campaigns';
import { IMPACT, LEADERS, SAMPLE_ENGAGEMENT, SAMPLE_PROFILE, sampleAid, sampleDonations, sampleRequests } from '@/sample/seed';
import { toAccount } from '../modules/auth/sessions';
import { toCents } from '../money';
import { newLedgerRef, newReceiptId, newRequestReference } from '../references';
import type { Database } from './client';
import {
  aidPayments, campaigns, donations, engagement, impactReports, leaders, profiles, reliefRequests, savedCards, users,
} from './schema';

const DAY = 86_400_000;
const SAMPLE_ACCOUNT_DAYS = 7;

/** Safe to run at every start: it adds what is missing and leaves the rest alone. */
export async function loadSampleData(db: Database): Promise<void> {
  await db.transaction(async (tx) => {
    await tx
      .insert(campaigns)
      .values([
        { id: 'general', title: 'General Relief Fund', status: 'fund' as const },
        { id: 'closed-earthquake', title: 'Earthquake Response', status: 'closed' as const },
        ...CAMPAIGNS.map(({ target, raised, donors, daysLeft, ...campaign }) => ({
          ...campaign,
          targetCents: toCents(target),
          openingRaisedCents: toCents(raised),
          openingDonors: donors,
          endsAt: new Date(Date.now() + daysLeft * DAY),
        })),
      ])
      .onConflictDoNothing();
    await tx
      .insert(leaders)
      .values(LEADERS.map(({ donated, ...leader }) => ({
        ...leader,
        allTimeCents: toCents(donated['all-time']), yearCents: toCents(donated['this-year']),
        monthCents: toCents(donated['this-month']), weekCents: toCents(donated['this-week']),
      })))
      .onConflictDoNothing();
    const [reports] = await tx.select({ total: count() }).from(impactReports);
    if (reports!.total === 0) await tx.insert(impactReports).values({ report: IMPACT });
  });
}

/** Sample campaigns start over when they run out, so the demo never empties. */
export async function renewSampleCampaigns(db: Database): Promise<void> {
  for (const { id, daysLeft } of CAMPAIGNS) {
    await db.update(campaigns).set({ endsAt: new Date(Date.now() + daysLeft * DAY) }).where(and(eq(campaigns.id, id), lt(campaigns.endsAt, sql`now()`)));
  }
}

export async function removeOldSampleAccounts(db: Database): Promise<void> {
  const old = and(eq(users.sample, true), lt(users.createdAt, new Date(Date.now() - SAMPLE_ACCOUNT_DAYS * DAY)));
  await db.transaction(async (tx) => {
    await tx.delete(donations).where(and(eq(donations.sample, true), sql`${donations.userId} in ${tx.select({ id: users.id }).from(users).where(old)}`));
    await tx.delete(users).where(old);
  });
}

/** Each visitor gets their own, so nobody sees what somebody else did with it. */
export async function createSampleAccount(db: Database, role: Role): Promise<Account> {
  return db.transaction(async (tx) => {
    const [user] = await tx
      .insert(users)
      .values({ role, name: 'Jane Doe', email: `jane.doe+${randomBytes(6).toString('hex')}@example.org`, sample: true })
      .returning();
    const userId = user!.id;
    const { details, notifications, privacy, twoFactor, cards } = SAMPLE_PROFILE;
    await tx.insert(profiles).values({ userId, ...details, notifications, privacy, twoFactor });
    await tx.insert(savedCards).values(cards.map((card) => ({ ...card, userId })));

    if (role === 'donor') {
      await tx.insert(engagement).values({ userId, ...SAMPLE_ENGAGEMENT });
      await tx.insert(donations).values(sampleDonations().map((donation) => {
        const createdAt = new Date(donation.createdAt);
        return {
          userId, sample: true, campaignId: donation.campaignId, amountCents: toCents(donation.amount), frequency: donation.frequency,
          method: donation.method, anonymous: donation.anonymous, recurring: donation.recurring, createdAt,
          receiptId: newReceiptId(createdAt), ledgerRef: newLedgerRef(),
        };
      }));
    } else {
      await tx.insert(reliefRequests).values(sampleRequests().map(({ id: _id, requestedAmount, createdAt, ...request }) => ({
        ...request, userId, reference: newRequestReference(), fullName: user!.name, email: user!.email,
        requestedCents: toCents(requestedAmount), createdAt: new Date(createdAt),
      })));
      await tx.insert(aidPayments).values(sampleAid().map(({ label, amount, createdAt }) => ({
        userId, label, amountCents: toCents(amount), createdAt: new Date(createdAt),
      })));
    }
    return toAccount(user!);
  });
}
