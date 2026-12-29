import { and, asc, eq, gt, sql } from 'drizzle-orm';
import { z } from 'zod';
import type { Campaign } from '@/domain/campaign';
import type { Database } from '../../db/client';
import { campaigns, donations } from '../../db/schema';
import type { Module } from '../../http/context';
import { campaign } from '../../http/schemas';
import { toDollars } from '../../money';

const DAY = 86_400_000;

async function listCampaigns(db: Database, now = new Date()): Promise<Campaign[]> {
  const given = db
    .select({
      campaignId: donations.campaignId,
      cents: sql<number>`sum(${donations.amountCents})`.mapWith(Number).as('cents'),
      // Someone without an account counts as one donor each time.
      donors: sql<number>`count(distinct coalesce(${donations.userId}, ${donations.id}))`.mapWith(Number).as('donors'),
    })
    .from(donations)
    .where(eq(donations.sample, false))
    .groupBy(donations.campaignId)
    .as('given');

  const rows = await db
    .select({ campaign: campaigns, cents: given.cents, donors: given.donors })
    .from(campaigns)
    .leftJoin(given, eq(given.campaignId, campaigns.id))
    .where(and(eq(campaigns.status, 'open'), gt(campaigns.endsAt, now)))
    .orderBy(asc(campaigns.endsAt), asc(campaigns.id));

  return rows.map(({ campaign: row, cents, donors }) => ({
    id: row.id, title: row.title, description: row.description, location: row.location, country: row.country,
    target: toDollars(row.targetCents),
    raised: toDollars(row.openingRaisedCents + (cents ?? 0)),
    donors: row.openingDonors + (donors ?? 0),
    // The database requires both of these on an open campaign.
    daysLeft: Math.ceil((row.endsAt!.getTime() - now.getTime()) / DAY),
    hazard: row.hazard!,
    verified: row.verified,
  }));
}

export const campaignsModule: Module = (api, { db }) => {
  api.get('/campaigns', { schema: { tags: ['campaigns'], summary: 'Open campaigns with live totals', response: { 200: z.array(campaign) } } },
    () => listCampaigns(db));
};
