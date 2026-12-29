import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { NO_ENGAGEMENT } from '@/domain/badge';
import { engagement, impactReports, leaders, supportMessages } from '../../db/schema';
import { limit, signedIn, type Module } from '../../http/context';
import { HttpError } from '../../http/errors';
import { email, engagement as engagementSchema, filled, impactReport, leader, nothing } from '../../http/schemas';
import { toDollars } from '../../money';

export const communityModule: Module = (api, { db }) => {
  const tags = ['community'];

  api.get('/leaders', { schema: { tags, summary: 'Published leaderboard', response: { 200: z.array(leader) } } }, async () => {
    const rows = await db.select().from(leaders).orderBy(desc(leaders.allTimeCents));
    return rows.map((row) => ({
      id: row.id, name: row.anonymous ? 'Anonymous donor' : row.name, title: row.title, anonymous: row.anonymous, campaigns: row.campaigns,
      donated: {
        'all-time': toDollars(row.allTimeCents), 'this-year': toDollars(row.yearCents),
        'this-month': toDollars(row.monthCents), 'this-week': toDollars(row.weekCents),
      },
    }));
  });

  api.get('/me/engagement', { schema: { tags, summary: 'What you have done besides donating', response: { 200: engagementSchema } } }, async (request) => {
    const [row] = await db.select().from(engagement).where(eq(engagement.userId, signedIn(request).id));
    return row ?? NO_ENGAGEMENT;
  });

  api.get('/impact', { schema: { tags, summary: 'Latest impact report', response: { 200: impactReport } } }, async () => {
    const [latest] = await db.select().from(impactReports).orderBy(desc(impactReports.publishedAt), desc(impactReports.id)).limit(1);
    if (!latest) throw new HttpError(404, 'No impact report has been published yet.');
    return latest.report;
  });

  api.post('/support-messages', {
    config: limit(5),
    schema: { tags, summary: 'Send a message to support', body: z.object({ name: filled(120), email, message: filled(5000) }), response: { 204: nothing } },
  }, async (request, reply) => {
    await db.insert(supportMessages).values({ ...request.body, userId: request.account?.id });
    return reply.code(204).send(null);
  });
};
