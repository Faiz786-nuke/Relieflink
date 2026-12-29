export type Role = 'donor' | 'recipient';

export interface Account {
  id: string;
  name: string;
  email: string;
  role: Role;
  /** Data URL of an uploaded photo. Initials are shown when absent. */
  photo?: string;
  createdAt: string;
  /** Signing in with an unregistered email opens a demo account with sample history. */
  sample: boolean;
}

export const ROLE_LABEL: Record<Role, string> = {
  donor: 'Donor',
  recipient: 'Aid recipient',
};

export const GUEST_ID = 'guest';

/** "jane.doe@example.org" -> "Jane Doe" */
export function nameFromEmail(email: string): string {
  const local = email.split('@')[0] ?? '';
  const words = local.split(/[._\-+\d]+/).filter(Boolean);
  if (words.length === 0) return 'Friend';
  return words.map((word) => word[0]!.toUpperCase() + word.slice(1)).join(' ');
}
