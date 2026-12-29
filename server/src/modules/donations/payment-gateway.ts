import { randomBytes } from 'node:crypto';
import type { PaymentMethod } from '@/domain/donation';

export interface Charge {
  amountCents: number;
  method: PaymentMethod;
  /** Pass this on to the provider, so a repeated call returns the first charge. */
  idempotencyKey: string;
}

/** The only place that knows about a payment provider. Throw to decline. */
export interface PaymentGateway {
  readonly name: string;
  charge(charge: Charge): Promise<{ reference: string }>;
}

/** Approves everything and moves no money. */
export const simulatedGateway: PaymentGateway = {
  name: 'simulated',
  charge: async () => ({ reference: `sim_${randomBytes(8).toString('hex')}` }),
};
