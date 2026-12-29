import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { CartItem } from '@/domain/donation';
import { campaigns, donations, payments } from '../src/db/schema';
import type { PaymentGateway } from '../src/modules/donations/payment-gateway';
import { newPerson, startTestApp, visitor, type TestApp } from './harness';

let test: TestApp;
let charges: string[] = [];
let decline = false;
const gateway: PaymentGateway = {
  name: 'test',
  async charge({ idempotencyKey }) {
    await new Promise((resolve) => setTimeout(resolve, 20));
    if (decline) throw new Error('declined');
    charges.push(idempotencyKey);
    return { reference: `ref-${charges.length}` };
  },
};
beforeAll(async () => { test = await startTestApp({ payments: gateway }); });
afterAll(() => test.close());
beforeEach(() => { charges = []; decline = false; });

let carts = 0;
const cart = (...items: Partial<CartItem>[]): CartItem[] =>
  items.map((item) => ({
    id: `cart-item-${String(++carts).padStart(8, '0')}`, campaignId: '1', campaignTitle: 'x', amount: 100, frequency: 'one-time', anonymous: false, ...item,
  }));
const donor = async () => {
  const { api } = visitor(test);
  return { api, id: (await api.accounts.register(newPerson())).id };
};
const totals = async () => (await visitor(test).api.campaigns.list()).find((campaign) => campaign.id === '1')!;

describe('checkout', () => {
  it('records each item and adds it to the campaign', async () => {
    const { api, id } = await donor();
    const before = await totals();
    const done = await api.donations.checkout(id, cart({ amount: 100 }, { campaignId: 'general', amount: 40, frequency: 'monthly', anonymous: true }), 'crypto');
    expect(done).toMatchObject([
      { campaignTitle: 'Hurricane Relief: Florida Coast', amount: 100, recurring: false, method: 'crypto' },
      { campaignTitle: 'General Relief Fund', amount: 40, recurring: true, anonymous: true },
    ]);
    expect(done[0]!.receiptId).toMatch(/^TR-\d{4}-[0-9A-F]{10}$/);
    expect(await api.donations.listFor(id)).toHaveLength(2);
    expect(await totals()).toMatchObject({ raised: before.raised + 100, donors: before.donors + 1 });
    expect(charges).toHaveLength(1);
  });

  it('charges once when the same cart is sent many times at once', async () => {
    const { api, id } = await donor();
    const before = await totals();
    const items = cart({ amount: 70 }, { amount: 30 });
    const results = await Promise.all(Array.from({ length: 8 }, () => api.donations.checkout(id, items, 'card')));
    const receipts = results.map((rows) => rows.map((row) => row.receiptId).sort().join());
    expect(new Set(receipts).size).toBe(1);
    expect(charges).toHaveLength(1);
    expect((await totals()).raised).toBe(before.raised + 100);
  });

  it('records nothing when the payment is declined, and works on the next try', async () => {
    const { api, id } = await donor();
    const items = cart({ amount: 55 });
    decline = true;
    await expect(api.donations.checkout(id, items, 'card')).rejects.toMatchObject({ status: 500 });
    expect(await api.donations.listFor(id)).toEqual([]);
    decline = false;
    expect(await api.donations.checkout(id, items, 'card')).toHaveLength(1);
  });

  it("never hands one person's checkout to another", async () => {
    const [one, two] = [await donor(), await donor()];
    const items = cart({});
    await one.api.donations.checkout(one.id, items, 'card');
    await expect(two.api.donations.checkout(two.id, items, 'card')).rejects.toMatchObject({ status: 409 });
    await expect(visitor(test).api.donations.checkout('guest', items, 'card')).rejects.toMatchObject({ status: 409 });
  });

  it('works without an account', async () => {
    const { api } = visitor(test);
    const [given] = await api.donations.checkout('guest', cart({}), 'card');
    const [row] = await test.db.select().from(donations).where(eq(donations.id, given!.id));
    expect(row!.userId).toBeNull();
  });

  it.each([
    ['nothing', 0], ['a negative amount', -5], ['part of a dollar', 10.5], ['too much', 100_001],
  ])('refuses %s', async (_name, amount) => {
    const { api, id } = await donor();
    await expect(api.donations.checkout(id, cart({ amount }), 'card')).rejects.toMatchObject({ status: 400 });
    expect(charges).toEqual([]);
  });

  it('refuses campaigns that are closed, over or unknown, and charges nothing', async () => {
    const { api, id } = await donor();
    await test.db.update(campaigns).set({ endsAt: new Date(Date.now() - 1000) }).where(eq(campaigns.id, '3'));
    const before = (await test.db.select().from(payments)).length;
    for (const campaignId of ['closed-earthquake', '3', 'made-up']) {
      await expect(api.donations.checkout(id, cart({}, { campaignId }), 'card')).rejects.toMatchObject({ status: 409 });
    }
    expect((await api.campaigns.list()).map((campaign) => campaign.id)).not.toContain('3');
    expect(await test.db.select().from(payments)).toHaveLength(before);
    expect(charges).toEqual([]);
  });

  it('leaves sample history out of the totals', async () => {
    const before = await totals();
    await visitor(test).api.accounts.openSample('donor');
    expect(await totals()).toEqual(before);
  });
});

describe('repeating donations', () => {
  it('can be cancelled by their owner only', async () => {
    const [one, two] = [await donor(), await donor()];
    const [monthly, once] = await one.api.donations.checkout(one.id, cart({ frequency: 'monthly' }, {}), 'card');
    await expect(two.api.donations.cancelRecurring(two.id, monthly!.id)).rejects.toMatchObject({ status: 404 });
    await expect(one.api.donations.cancelRecurring(one.id, once!.id)).rejects.toMatchObject({ status: 404 });
    await one.api.donations.cancelRecurring(one.id, monthly!.id);
    expect((await one.api.donations.listFor(one.id)).every((donation) => !donation.recurring)).toBe(true);
  });
});
