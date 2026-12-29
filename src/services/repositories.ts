import type { Account, Role } from '@/domain/account';
import type { Engagement } from '@/domain/badge';
import type { Campaign } from '@/domain/campaign';
import type { CartItem, Donation, PaymentMethod } from '@/domain/donation';
import type { ImpactReport } from '@/domain/impact';
import type { Leader } from '@/domain/leaderboard';
import type { Profile } from '@/domain/profile';
import type { AidPayment, ReliefRequest, RequestDraft } from '@/domain/relief-request';
import type { ContactMessage } from '@/domain/support';

export interface Credentials {
  email: string;
  password: string;
  role: Role;
}

export interface Registration extends Credentials {
  name: string;
}

export type AccountPatch = Partial<Pick<Account, 'name' | 'email' | 'photo'>>;

/**
 * The contract between the screens and the data. `api/` meets it with the server in /server,
 * and `browser/` meets it with browser storage. Screens can't tell which one they have,
 * except through `storage`.
 */
export interface Repositories {
  /** Where people's data ends up, so screens can tell them. */
  storage: 'browser' | 'server';
  accounts: {
    current(): Promise<Account | null>;
    signIn(credentials: Credentials): Promise<Account>;
    register(registration: Registration): Promise<Account>;
    /** Opens an account that already has made-up history to look around in. */
    openSample(role: Role): Promise<Account>;
    signOut(): Promise<void>;
    update(patch: AccountPatch): Promise<Account>;
    changePassword(current: string, next: string): Promise<void>;
    /** Deletes the account and its personal data, and signs out. */
    remove(password: string): Promise<void>;
  };
  campaigns: {
    list(): Promise<Campaign[]>;
  };
  donations: {
    listFor(ownerId: string): Promise<Donation[]>;
    checkout(ownerId: string, items: CartItem[], method: PaymentMethod): Promise<Donation[]>;
    cancelRecurring(ownerId: string, donationId: string): Promise<void>;
  };
  relief: {
    listRequests(ownerId: string): Promise<ReliefRequest[]>;
    submit(ownerId: string, draft: RequestDraft): Promise<ReliefRequest>;
    requestEmergencyAid(ownerId: string): Promise<ReliefRequest>;
    listAid(ownerId: string): Promise<AidPayment[]>;
  };
  profiles: {
    get(ownerId: string): Promise<Profile>;
    save(ownerId: string, patch: Partial<Profile>): Promise<Profile>;
  };
  community: {
    leaders(): Promise<Leader[]>;
    engagement(ownerId: string): Promise<Engagement>;
  };
  insights: {
    report(): Promise<ImpactReport>;
  };
  support: {
    sendMessage(message: ContactMessage): Promise<void>;
  };
}
