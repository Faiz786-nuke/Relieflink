export const FREQUENCIES = ['one-time', 'monthly', 'quarterly', 'yearly'] as const;
export type Frequency = (typeof FREQUENCIES)[number];
export type PaymentMethod = 'card' | 'crypto';

export const FREQUENCY_LABEL: Record<Frequency, string> = {
  'one-time': 'One-time',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  yearly: 'Yearly',
};

export const PRESET_AMOUNTS = [25, 50, 100, 250, 500, 1000];
export const MAX_DONATION = 100_000;

export const GENERAL_FUND = { id: 'general', title: 'General Relief Fund' } as const;

export interface CartItem {
  id: string;
  campaignId: string;
  campaignTitle: string;
  amount: number;
  frequency: Frequency;
  anonymous: boolean;
}

export interface Donation extends CartItem {
  /** Simulated ledger reference shown to the donor for tracking. */
  ledgerRef: string;
  receiptId: string;
  method: PaymentMethod;
  createdAt: string;
  /** False once a repeating donation is cancelled. Always false for one-time. */
  recurring: boolean;
}

export const cartTotal = (items: Pick<CartItem, 'amount'>[]): number =>
  items.reduce((sum, item) => sum + item.amount, 0);

export function validateAmount(amount: number): string | undefined {
  if (!Number.isFinite(amount) || amount < 1) return 'Enter an amount of at least $1.';
  if (!Number.isInteger(amount)) return 'Enter a whole dollar amount.';
  if (amount > MAX_DONATION) return `Enter an amount up to $${MAX_DONATION.toLocaleString('en-US')}.`;
  return undefined;
}

export interface DonorSummary {
  total: number;
  campaigns: number;
  livesReached: number;
  last30Days: number;
}

/** Sample ratio: the demo assumes about $9.84 reaches one person. */
const DOLLARS_PER_PERSON = 9.84;
const DAY = 86_400_000;

export function summariseDonations(donations: Donation[], now = Date.now()): DonorSummary {
  const total = cartTotal(donations);
  return {
    total,
    campaigns: new Set(donations.map((donation) => donation.campaignId)).size,
    livesReached: Math.round(total / DOLLARS_PER_PERSON),
    last30Days: cartTotal(donations.filter((d) => now - Date.parse(d.createdAt) <= 30 * DAY)),
  };
}
