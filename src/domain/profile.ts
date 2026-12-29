export interface PersonalDetails {
  phone: string;
  address: string;
  dateOfBirth: string;
  bio: string;
  occupation: string;
  organization: string;
  emergencyContact: string;
}

export const NOTIFICATIONS = {
  emailUpdates: ['Email updates', 'News and progress by email'],
  smsAlerts: ['SMS alerts', 'Text messages for urgent matters'],
  campaignUpdates: ['Campaign updates', 'Progress on campaigns you support'],
  donationReceipts: ['Donation receipts', 'A receipt after each donation'],
  emergencyAlerts: ['Emergency alerts', 'Critical emergency notices'],
  weeklyReports: ['Weekly reports', 'A weekly summary of your impact'],
} as const;

export type NotificationKey = keyof typeof NOTIFICATIONS;

export const VISIBILITIES = { public: 'Public', friends: 'Friends only', private: 'Private' } as const;
export type Visibility = keyof typeof VISIBILITIES;

export interface PrivacySettings {
  profileVisibility: Visibility;
  donationHistory: Visibility;
  contactInfo: Visibility;
  activityStatus: boolean;
}

/** Only what is needed to recognise a card. The number itself is never kept. */
export interface SavedCard {
  id: string;
  last4: string;
  expiry: string;
}

export interface Profile {
  details: PersonalDetails;
  notifications: Record<NotificationKey, boolean>;
  privacy: PrivacySettings;
  twoFactor: boolean;
  cards: SavedCard[];
}

/** Where every new account starts. */
export const DEFAULT_PROFILE: Profile = {
  details: { phone: '', address: '', dateOfBirth: '', bio: '', occupation: '', organization: '', emergencyContact: '' },
  notifications: {
    emailUpdates: true, smsAlerts: false, campaignUpdates: true,
    donationReceipts: true, emergencyAlerts: true, weeklyReports: false,
  },
  privacy: { profileVisibility: 'public', donationHistory: 'private', contactInfo: 'friends', activityStatus: true },
  twoFactor: false,
  cards: [],
};

export const MIN_PASSWORD = 8;

export interface PasswordChange {
  current: string;
  next: string;
  confirm: string;
}

export function validatePasswordChange(form: PasswordChange): Partial<PasswordChange> {
  const errors: Partial<PasswordChange> = {};
  if (!form.current) errors.current = 'Enter your current password.';
  if (form.next.length < MIN_PASSWORD) errors.next = `Use at least ${MIN_PASSWORD} characters.`;
  else if (form.next === form.current) errors.next = 'Choose a password different from your current one.';
  if (form.confirm !== form.next) errors.confirm = 'The passwords do not match.';
  return errors;
}
