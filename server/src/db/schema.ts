import { sql, type SQL } from 'drizzle-orm';
import {
  bigint, boolean, check, date, index, integer, jsonb, pgTable, primaryKey, text, timestamp, uniqueIndex, uuid,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';
import type { Role } from '@/domain/account';
import type { Hazard } from '@/domain/campaign';
import type { Frequency, PaymentMethod } from '@/domain/donation';
import type { ImpactReport } from '@/domain/impact';
import type { Profile } from '@/domain/profile';
import type { RequestStatus, Urgency } from '@/domain/relief-request';

const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();
/** Money is whole cents. */
const cents = (name: string) => bigint(name, { mode: 'number' });
const oneOf = (column: AnyPgColumn, values: readonly string[]): SQL =>
  sql`${column} in (${sql.raw(values.map((value) => `'${value}'`).join(', '))})`;

export const users = pgTable(
  'users',
  {
    id: uuid().primaryKey().defaultRandom(),
    role: text().$type<Role>().notNull(),
    email: text().notNull(),
    name: text().notNull(),
    photo: text(),
    /** Sample accounts have none, so nobody can sign in to them with a password. */
    passwordHash: text('password_hash'),
    sample: boolean().notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [
    // One person can be a donor and a recipient, so an email is unique within a role.
    uniqueIndex('users_role_email_key').on(t.role, sql`lower(${t.email})`),
    check('users_role_check', oneOf(t.role, ['donor', 'recipient'])),
    check('users_password_check', sql`${t.sample} or ${t.passwordHash} is not null`),
  ],
);

const ownedBy = () => uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' });

export const sessions = pgTable(
  'sessions',
  {
    /** SHA-256 of the cookie, so a copy of this table can't be used to sign in. */
    tokenHash: text('token_hash').primaryKey(),
    userId: ownedBy(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index('sessions_user_idx').on(t.userId), index('sessions_expiry_idx').on(t.expiresAt)],
);

export const profiles = pgTable('profiles', {
  userId: ownedBy().primaryKey(),
  phone: text().notNull().default(''),
  address: text().notNull().default(''),
  dateOfBirth: date('date_of_birth'),
  bio: text().notNull().default(''),
  occupation: text().notNull().default(''),
  organization: text().notNull().default(''),
  emergencyContact: text('emergency_contact').notNull().default(''),
  notifications: jsonb().$type<Profile['notifications']>().notNull(),
  privacy: jsonb().$type<Profile['privacy']>().notNull(),
  twoFactor: boolean('two_factor').notNull().default(false),
});

/** Enough to recognise a card. There is deliberately no column for its number. */
export const savedCards = pgTable(
  'saved_cards',
  { userId: ownedBy(), id: text().notNull(), last4: text().notNull(), expiry: text().notNull(), createdAt: createdAt() },
  (t) => [primaryKey({ columns: [t.userId, t.id] }), check('saved_cards_last4_check', sql`${t.last4} ~ '^[0-9]{4}$'`)],
);

export const engagement = pgTable('engagement', {
  userId: ownedBy().primaryKey(),
  teamsJoined: integer('teams_joined').notNull().default(0),
  shares: integer().notNull().default(0),
  recruits: integer().notNull().default(0),
  referralDollars: integer('referral_dollars').notNull().default(0),
  firstResponses: integer('first_responses').notNull().default(0),
});

export const campaigns = pgTable(
  'campaigns',
  {
    id: text().primaryKey(),
    title: text().notNull(),
    description: text().notNull().default(''),
    location: text().notNull().default(''),
    country: text().notNull().default(''),
    hazard: text().$type<Hazard>(),
    targetCents: cents('target_cents').notNull().default(0),
    /** Raised before this system kept records. Donations are added on top. */
    openingRaisedCents: cents('opening_raised_cents').notNull().default(0),
    openingDonors: integer('opening_donors').notNull().default(0),
    endsAt: timestamp('ends_at', { withTimezone: true }),
    verified: boolean().notNull().default(false),
    /** A fund takes donations at any time and is not listed as a campaign. */
    status: text().$type<'open' | 'closed' | 'fund'>().notNull().default('open'),
    createdAt: createdAt(),
  },
  (t) => [
    check('campaigns_status_check', oneOf(t.status, ['open', 'closed', 'fund'])),
    check('campaigns_open_check', sql`${t.status} <> 'open' or (${t.hazard} is not null and ${t.endsAt} is not null)`),
    check('campaigns_money_check', sql`${t.targetCents} >= 0 and ${t.openingRaisedCents} >= 0`),
  ],
);

export const payments = pgTable(
  'payments',
  {
    id: uuid().primaryKey().defaultRandom(),
    /** Cleared when the account is deleted. The amount stays for the accounts. */
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    /** One checkout, one row. A repeated request finds this instead of paying again. */
    idempotencyKey: text('idempotency_key').notNull().unique(),
    provider: text().notNull(),
    providerRef: text('provider_ref'),
    amountCents: cents('amount_cents').notNull(),
    createdAt: createdAt(),
  },
  (t) => [index('payments_user_idx').on(t.userId), check('payments_amount_check', sql`${t.amountCents} > 0`)],
);

export const donations = pgTable(
  'donations',
  {
    id: uuid().primaryKey().defaultRandom(),
    paymentId: uuid('payment_id').references(() => payments.id),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    campaignId: text('campaign_id').notNull().references(() => campaigns.id),
    amountCents: cents('amount_cents').notNull(),
    frequency: text().$type<Frequency>().notNull(),
    method: text().$type<PaymentMethod>().notNull(),
    anonymous: boolean().notNull().default(false),
    /** False once a repeating donation is cancelled. Always false for one-time. */
    recurring: boolean().notNull().default(false),
    ledgerRef: text('ledger_ref').notNull().unique(),
    receiptId: text('receipt_id').notNull().unique(),
    /** Made-up history on a sample account. Left out of campaign totals. */
    sample: boolean().notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [
    index('donations_user_idx').on(t.userId, t.createdAt.desc()),
    index('donations_campaign_idx').on(t.campaignId),
    index('donations_payment_idx').on(t.paymentId),
    check('donations_amount_check', sql`${t.amountCents} > 0`),
    check('donations_frequency_check', oneOf(t.frequency, ['one-time', 'monthly', 'quarterly', 'yearly'])),
    check('donations_method_check', oneOf(t.method, ['card', 'crypto'])),
    check('donations_recurring_check', sql`not ${t.recurring} or ${t.frequency} <> 'one-time'`),
    check('donations_payment_check', sql`${t.sample} or ${t.paymentId} is not null`),
  ],
);

/** ID numbers and documents are deliberately absent. See docs/adr/0002. */
export const reliefRequests = pgTable(
  'relief_requests',
  {
    id: uuid().primaryKey().defaultRandom(),
    reference: text().notNull().unique(),
    /** Empty when someone asks for help without an account. */
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
    summary: text().notNull(),
    location: text().notNull(),
    fullName: text('full_name').notNull(),
    email: text().notNull(),
    phone: text(),
    address: text(),
    state: text(),
    disasterDate: date('disaster_date'),
    peopleAffected: integer('people_affected'),
    description: text().notNull().default(''),
    additionalInfo: text('additional_info').notNull().default(''),
    needs: text().array().notNull(),
    requestedCents: cents('requested_cents').notNull(),
    urgency: text().$type<Urgency>().notNull(),
    status: text().$type<RequestStatus>().notNull().default('pending'),
    documentCount: integer('document_count').notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [
    index('relief_requests_user_idx').on(t.userId, t.createdAt.desc()),
    index('relief_requests_queue_idx').on(t.status, t.createdAt),
    check('relief_requests_urgency_check', oneOf(t.urgency, ['critical', 'high', 'medium', 'low'])),
    check('relief_requests_status_check', oneOf(t.status, ['pending', 'approved', 'completed'])),
    check('relief_requests_amount_check', sql`${t.requestedCents} >= 0`),
  ],
);

export const aidPayments = pgTable(
  'aid_payments',
  { id: uuid().primaryKey().defaultRandom(), userId: ownedBy(), label: text().notNull(), amountCents: cents('amount_cents').notNull(), createdAt: createdAt() },
  (t) => [index('aid_payments_user_idx').on(t.userId, t.createdAt.desc()), check('aid_payments_amount_check', sql`${t.amountCents} > 0`)],
);

export const leaders = pgTable('leaders', {
  id: text().primaryKey(),
  name: text().notNull(),
  title: text().notNull(),
  anonymous: boolean().notNull().default(false),
  campaigns: integer().notNull(),
  allTimeCents: cents('all_time_cents').notNull(),
  yearCents: cents('year_cents').notNull(),
  monthCents: cents('month_cents').notNull(),
  weekCents: cents('week_cents').notNull(),
});

/** A published report is a document: kept whole, and replaced by publishing another. */
export const impactReports = pgTable('impact_reports', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  report: jsonb().$type<ImpactReport>().notNull(),
  publishedAt: timestamp('published_at', { withTimezone: true }).notNull().defaultNow(),
});

export const supportMessages = pgTable('support_messages', {
  id: uuid().primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  name: text().notNull(),
  email: text().notNull(),
  message: text().notNull(),
  createdAt: createdAt(),
});
