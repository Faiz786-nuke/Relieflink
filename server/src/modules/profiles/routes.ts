import { and, asc, eq, notInArray } from 'drizzle-orm';
import type { Profile } from '@/domain/profile';
import type { Database } from '../../db/client';
import { profiles, savedCards } from '../../db/schema';
import { signedIn, type Module } from '../../http/context';
import { profile as profileSchema } from '../../http/schemas';

async function readProfile(db: Database, userId: string): Promise<Profile> {
  const [[row], cards] = await Promise.all([
    db.select().from(profiles).where(eq(profiles.userId, userId)),
    db.select({ id: savedCards.id, last4: savedCards.last4, expiry: savedCards.expiry })
      .from(savedCards).where(eq(savedCards.userId, userId)).orderBy(asc(savedCards.createdAt), asc(savedCards.id)),
  ]);
  const { phone, address, dateOfBirth, bio, occupation, organization, emergencyContact } = row!;
  return {
    details: { phone, address, dateOfBirth: dateOfBirth ?? '', bio, occupation, organization, emergencyContact },
    notifications: row!.notifications, privacy: row!.privacy, twoFactor: row!.twoFactor, cards,
  };
}

async function saveProfile(db: Database, userId: string, patch: Partial<Profile>): Promise<void> {
  const { details, notifications, privacy, twoFactor, cards } = patch;
  const columns = {
    ...(details && { ...details, dateOfBirth: details.dateOfBirth || null }),
    ...(notifications && { notifications }),
    ...(privacy && { privacy }),
    ...(twoFactor !== undefined && { twoFactor }),
  };
  await db.transaction(async (tx) => {
    if (Object.keys(columns).length > 0) await tx.update(profiles).set(columns).where(eq(profiles.userId, userId));
    if (!cards) return;
    // The list is sent whole: drop what is missing from it, add what is new.
    const kept = cards.map((card) => card.id);
    await tx.delete(savedCards).where(and(eq(savedCards.userId, userId), kept.length > 0 ? notInArray(savedCards.id, kept) : undefined));
    if (cards.length > 0) await tx.insert(savedCards).values(cards.map((card) => ({ ...card, userId }))).onConflictDoNothing();
  });
}

export const profilesModule: Module = (api, { db }) => {
  const tags = ['profile'];

  api.get('/me/profile', { schema: { tags, summary: 'Your profile', response: { 200: profileSchema } } },
    (request) => readProfile(db, signedIn(request).id));

  api.patch('/me/profile', {
    schema: { tags, summary: 'Save parts of your profile', body: profileSchema.partial(), response: { 200: profileSchema } },
  }, async (request) => {
    const { id } = signedIn(request);
    await saveProfile(db, id, request.body);
    return readProfile(db, id);
  });
};
