import type { FastifyBaseLogger, FastifyInstance, FastifyRequest, RawReplyDefaultExpression, RawRequestDefaultExpression, RawServerDefault } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { Account, Role } from '@/domain/account';
import type { Config } from '../config';
import type { Database } from '../db/client';
import type { PaymentGateway } from '../modules/donations/payment-gateway';
import { HttpError } from './errors';

/** What the modules need. Passed in, so tests can swap any part. */
export interface Services {
  config: Config;
  db: Database;
  payments: PaymentGateway;
}

export type Api = FastifyInstance<
  RawServerDefault, RawRequestDefaultExpression, RawReplyDefaultExpression, FastifyBaseLogger, ZodTypeProvider
>;

export type Module = (api: Api, services: Services) => void;

declare module 'fastify' {
  interface FastifyRequest {
    /** The signed-in account, taken from the session cookie and nothing else. */
    account: Account | null;
  }
}

export function signedIn(request: FastifyRequest, role?: Role): Account {
  if (!request.account) throw new HttpError(401, 'Sign in to continue.');
  if (role && request.account.role !== role) throw new HttpError(403, `Only ${role} accounts can do this.`);
  return request.account;
}

/** Tighter than the general limit, for routes worth attacking or flooding. */
export const limit = (max: number) => ({ rateLimit: { max, timeWindow: '1 minute' } });
