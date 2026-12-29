import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { DISASTER_TYPES, NEEDS, URGENCIES, type ReliefRequest } from '@/domain/relief-request';
import type { Database } from '../../db/client';
import { aidPayments, reliefRequests } from '../../db/schema';
import { limit, signedIn, type Module } from '../../http/context';
import { aidPayment, email, filled, reliefRequest, text } from '../../http/schemas';
import { toCents, toDollars } from '../../money';
import { newRequestReference } from '../../references';

const DAY = 86_400_000;

const Submission = z.object({
  fullName: filled(120),
  email,
  phone: text(40).refine((value) => value.replace(/\D/g, '').length >= 7, 'Enter a phone number with at least 7 digits.'),
  country: filled(80),
  state: filled(80),
  city: filled(80),
  address: filled(300),
  disasterType: z.enum(DISASTER_TYPES as [string, ...string[]]),
  // A day of slack, because it may already be tomorrow where the person is.
  disasterDate: z.iso.date().refine((value) => Date.parse(value) <= Date.now() + DAY, 'Enter a date that is not in the future.'),
  peopleAffected: z.number().int().min(1).max(100_000_000).nullable(),
  description: filled(5000),
  needs: z.array(z.enum(NEEDS as [string, ...string[]])).min(1).max(NEEDS.length),
  requestedAmount: z.number().min(1).max(100_000_000),
  urgency: z.enum(URGENCIES),
  additionalInfo: text(5000),
  documentCount: z.number().int().min(0).max(100),
});

const toRequest = (row: typeof reliefRequests.$inferSelect): ReliefRequest => ({
  id: row.reference, summary: row.summary, location: row.location, needs: row.needs, requestedAmount: toDollars(row.requestedCents),
  urgency: row.urgency, status: row.status, documentCount: row.documentCount, createdAt: row.createdAt.toISOString(),
});

async function addRequest(db: Database, values: Omit<typeof reliefRequests.$inferInsert, 'reference'>): Promise<ReliefRequest> {
  const [row] = await db.insert(reliefRequests).values({ ...values, reference: newRequestReference() }).returning();
  return toRequest(row!);
}

export const reliefModule: Module = (api, { db }) => {
  const tags = ['relief'];

  api.get('/me/relief-requests', { schema: { tags, summary: 'Your requests, newest first', response: { 200: z.array(reliefRequest) } } }, async (request) => {
    const rows = await db.select().from(reliefRequests).where(eq(reliefRequests.userId, signedIn(request).id)).orderBy(desc(reliefRequests.createdAt));
    return rows.map(toRequest);
  });

  api.post('/relief-requests', {
    config: limit(10),
    schema: { tags, summary: 'Ask for help. Works without an account', body: Submission, response: { 201: reliefRequest } },
  }, async (request, reply) => {
    const { disasterType, city, country, requestedAmount, ...rest } = request.body;
    const created = await addRequest(db, {
      ...rest, userId: request.account?.id, summary: disasterType, location: `${city}, ${country}`, requestedCents: toCents(requestedAmount),
    });
    return reply.code(201).send(created);
  });

  api.post('/me/relief-requests/emergency', {
    config: limit(10),
    schema: { tags, summary: 'Ask for emergency aid in one step', response: { 201: reliefRequest } },
  }, async (request, reply) => {
    const me = signedIn(request, 'recipient');
    const created = await addRequest(db, {
      userId: me.id, fullName: me.name, email: me.email, summary: 'Emergency aid', location: 'On file',
      needs: ['Emergency Shelter', 'Food & Water', 'Medical Care'], requestedCents: 0, urgency: 'critical',
    });
    return reply.code(201).send(created);
  });

  api.get('/me/aid-payments', { schema: { tags, summary: 'Aid you have received', response: { 200: z.array(aidPayment) } } }, async (request) => {
    const rows = await db.select().from(aidPayments).where(eq(aidPayments.userId, signedIn(request).id)).orderBy(desc(aidPayments.createdAt));
    return rows.map((row) => ({ id: row.id, label: row.label, amount: toDollars(row.amountCents), createdAt: row.createdAt.toISOString() }));
  });
};
