import { and, eq, sql } from 'drizzle-orm';
import type { Account, Role } from '@/domain/account';
import { DEFAULT_PROFILE } from '@/domain/profile';
import { isUniqueViolation, type Database } from '../../db/client';
import { donations, profiles, users } from '../../db/schema';
import { HttpError } from '../../http/errors';
import { hashPassword, verifyPassword } from './passwords';
import { toAccount } from './sessions';

const EMAIL_TAKEN = 'An account with this email already exists. Sign in instead.';

const orConflict = (error: unknown): never => {
  throw isUniqueViolation(error) ? new HttpError(409, EMAIL_TAKEN) : error;
};

export async function register(
  db: Database,
  { password, ...person }: { name: string; email: string; password: string; role: Role },
): Promise<Account> {
  const passwordHash = await hashPassword(password);
  return db
    .transaction(async (tx) => {
      const [user] = await tx.insert(users).values({ ...person, passwordHash }).returning();
      const { notifications, privacy } = DEFAULT_PROFILE;
      await tx.insert(profiles).values({ userId: user!.id, notifications, privacy });
      return toAccount(user!);
    })
    .catch(orConflict);
}

export async function signIn(
  db: Database,
  { email, password, role }: { email: string; password: string; role: Role },
): Promise<Account> {
  const [user] = await db.select().from(users).where(and(eq(users.role, role), eq(sql`lower(${users.email})`, email.toLowerCase())));
  if (!(await verifyPassword(password, user?.passwordHash))) {
    throw new HttpError(401, `That email and password don't match ${role === 'donor' ? 'a donor' : 'an aid recipient'} account.`);
  }
  return toAccount(user!);
}

export async function updateAccount(
  db: Database,
  userId: string,
  patch: { name?: string; email?: string; photo?: string },
): Promise<Account> {
  if (Object.keys(patch).length === 0) throw new HttpError(400, 'There is nothing to change.');
  const [user] = await db.update(users).set(patch).where(eq(users.id, userId)).returning().catch(orConflict);
  return toAccount(user!);
}

async function confirmPassword(db: Database, userId: string, password: string): Promise<void> {
  const [user] = await db.select({ hash: users.passwordHash }).from(users).where(eq(users.id, userId));
  // Not a 401: the session is fine, so the web app must not sign the person out.
  if (!(await verifyPassword(password, user?.hash))) throw new HttpError(403, 'Your current password is not right.');
}

export async function changePassword(db: Database, account: Account, current: string, next: string): Promise<void> {
  if (account.sample) throw new HttpError(403, 'A sample account has no password. Create an account to set one.');
  await confirmPassword(db, account.id, current);
  await db.update(users).set({ passwordHash: await hashPassword(next) }).where(eq(users.id, account.id));
}

/** Personal data goes with the account. Donation amounts stay, with no name attached. */
export async function deleteAccount(db: Database, account: Account, password: string): Promise<void> {
  if (!account.sample) await confirmPassword(db, account.id, password);
  await db.transaction(async (tx) => {
    await tx.delete(donations).where(and(eq(donations.userId, account.id), eq(donations.sample, true)));
    await tx.delete(users).where(eq(users.id, account.id));
  });
}
