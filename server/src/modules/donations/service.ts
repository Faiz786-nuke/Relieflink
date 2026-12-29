import { createHash } from 'node:crypto';
import { and, desc, eq, inArray, ne } from 'drizzle-orm';
import type { Account } from '@/domain/account';
import type { Donation, Frequency, PaymentMethod } from '@/domain/donation';
import type { Database } from '../../db/client';
import { campaigns, donations, payments } from '../../db/schema';
import { HttpError } from '../../http/errors';
import { toCents, toDollars } from '../../money';
import { newLedgerRef, newReceiptId } from '../../references';
import type { PaymentGateway } from './payment-gateway';

export interface Checkout {
  donor: Account | null;
  /** Chosen by the browser and the same on every retry. */
  key: string;
  method: PaymentMethod;
  items: { campaignId: string; amount: number; frequency: Frequency; anonymous: boolean }[];
}

const toDonation = (row: typeof donations.$inferSelect, campaignTitle: string): Donation => ({
  id: row.id, campaignId: row.campaignId, campaignTitle, amount: toDollars(row.amountCents), frequency: row.frequency,
  anonymous: row.anonymous, ledgerRef: row.ledgerRef, receiptId: row.receiptId, method: row.method,
  createdAt: row.createdAt.toISOString(), recurring: row.recurring,
});

const withTitles = (db: Database) =>
  db.select({ donation: donations, title: campaigns.title }).from(donations).innerJoin(campaigns, eq(campaigns.id, donations.campaignId));

export async function listDonations(db: Database, userId: string): Promise<Donation[]> {
  const rows = await withTitles(db).where(eq(donations.userId, userId)).orderBy(desc(donations.createdAt), donations.id);
  return rows.map(({ donation, title }) => toDonation(donation, title));
}

async function assertAccepting(db: Database, ids: string[]): Promise<Map<string, string>> {
  const rows = await db.select().from(campaigns).where(inArray(campaigns.id, ids));
  const accepting = rows.filter((row) => row.status === 'fund' || (row.status === 'open' && row.endsAt! > new Date()));
  if (accepting.length < new Set(ids).size) {
    throw new HttpError(409, 'A campaign in your cart is no longer taking donations. Remove it and try again.');
  }
  return new Map(accepting.map((row) => [row.id, row.title]));
}

/**
 * Records a checkout exactly once.
 *
 * Inserting the payment claims the key. A second request with the same key waits on that
 * insert, then finds the finished payment. The charge is the last step before commit, so
 * anything that fails earlier costs nothing, and a declined charge undoes the records.
 */
export async function checkout(db: Database, gateway: PaymentGateway, { donor, key, method, items }: Checkout): Promise<Donation[]> {
  const idempotencyKey = createHash('sha256').update(key).digest('hex');
  const amountCents = items.reduce((sum, item) => sum + toCents(item.amount), 0);
  const userId = donor?.id ?? null;

  return db.transaction(async (tx) => {
    const [payment] = await tx
      .insert(payments)
      .values({ userId, idempotencyKey, provider: gateway.name, amountCents })
      .onConflictDoNothing({ target: payments.idempotencyKey })
      .returning();

    if (!payment) {
      const [earlier] = await tx.select().from(payments).where(eq(payments.idempotencyKey, idempotencyKey));
      if (!earlier || earlier.userId !== userId || earlier.amountCents !== amountCents) {
        throw new HttpError(409, 'This checkout was already used. Start a new donation.');
      }
      const rows = await withTitles(tx).where(eq(donations.paymentId, earlier.id));
      return rows.map(({ donation, title }) => toDonation(donation, title));
    }

    const titles = await assertAccepting(tx, items.map((item) => item.campaignId));
    const rows = await tx
      .insert(donations)
      .values(items.map((item) => ({
        paymentId: payment.id, userId, campaignId: item.campaignId, amountCents: toCents(item.amount), method,
        frequency: item.frequency, anonymous: item.anonymous, recurring: item.frequency !== 'one-time',
        ledgerRef: newLedgerRef(), receiptId: newReceiptId(),
      })))
      .returning();

    const charge = await gateway.charge({ amountCents, method, idempotencyKey });
    await tx.update(payments).set({ providerRef: charge.reference }).where(eq(payments.id, payment.id));
    return rows.map((row) => toDonation(row, titles.get(row.campaignId)!));
  });
}

export async function cancelRecurring(db: Database, userId: string, donationId: string): Promise<void> {
  const cancelled = await db
    .update(donations)
    .set({ recurring: false })
    .where(and(eq(donations.id, donationId), eq(donations.userId, userId), ne(donations.frequency, 'one-time')))
    .returning({ id: donations.id });
  if (cancelled.length === 0) throw new HttpError(404, 'That repeating donation was not found.');
}
