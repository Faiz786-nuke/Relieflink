import { createHash, randomBytes } from 'node:crypto';
import type { CookieSerializeOptions } from '@fastify/cookie';
import { and, eq, gt, ne } from 'drizzle-orm';
import type { FastifyReply } from 'fastify';
import type { Account } from '@/domain/account';
import type { Config } from '../../config';
import type { Database } from '../../db/client';
import { sessions, users } from '../../db/schema';

export const SESSION_COOKIE = 'relieflink_session';
const LIFETIME_SECONDS = 30 * 24 * 60 * 60;

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

const cookieOptions = (config: Config): CookieSerializeOptions => ({
  path: '/', httpOnly: true, sameSite: 'lax', secure: config.secureCookies,
});

export const toAccount = (row: typeof users.$inferSelect): Account => ({
  id: row.id, name: row.name, email: row.email, role: row.role, photo: row.photo ?? undefined,
  createdAt: row.createdAt.toISOString(), sample: row.sample,
});

export async function startSession(db: Database, config: Config, reply: FastifyReply, userId: string): Promise<void> {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + LIFETIME_SECONDS * 1000);
  await db.insert(sessions).values({ tokenHash: hashToken(token), userId, expiresAt });
  reply.setCookie(SESSION_COOKIE, token, { ...cookieOptions(config), maxAge: LIFETIME_SECONDS });
}

export async function accountForToken(db: Database, token: string): Promise<Account | null> {
  const [row] = await db
    .select({ user: users })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, new Date())));
  return row ? toAccount(row.user) : null;
}

export async function endSession(db: Database, config: Config, reply: FastifyReply, token?: string): Promise<void> {
  if (token) await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
  reply.clearCookie(SESSION_COOKIE, cookieOptions(config));
}

/** Signs out every other device, after a password change. */
export async function endOtherSessions(db: Database, userId: string, currentToken: string): Promise<void> {
  await db.delete(sessions).where(and(eq(sessions.userId, userId), ne(sessions.tokenHash, hashToken(currentToken))));
}
