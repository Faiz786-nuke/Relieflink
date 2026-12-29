import type { Account } from '@/domain/account';
import type { Engagement } from '@/domain/badge';
import type { Donation } from '@/domain/donation';
import type { ImpactReport } from '@/domain/impact';
import type { Leader, Period } from '@/domain/leaderboard';
import { DEFAULT_PROFILE, type Profile } from '@/domain/profile';
import type { AidPayment, ReliefRequest } from '@/domain/relief-request';

const DAY = 86_400_000;
const daysAgo = (days: number) => new Date(Date.now() - days * DAY).toISOString();

type SeedDonation = [id: string, campaignId: string, title: string, amount: number, createdAt: string, frequency?: Donation['frequency']];

/** Adds up to the prototype's $1,250 across 8 campaigns. */
export function sampleDonations(): Donation[] {
  const rows: SeedDonation[] = [
    ['s1', '1', 'Hurricane Relief: Florida Coast', 100, daysAgo(2)],
    ['s2', 'closed-earthquake', 'Earthquake Response', 250, daysAgo(7)],
    ['s3', 'general', 'General Relief Fund', 50, daysAgo(14), 'monthly'],
    ['s4', '4', 'Flood Relief: Bangladesh', 75, daysAgo(21)],
    ['s5', '5', 'Tornado Recovery: Midwest', 80, daysAgo(210)],
    ['s6', '6', 'Drought Emergency Relief', 70, daysAgo(245)],
    ['s7', '7', 'Cyclone Aftermath: Philippines', 50, daysAgo(290)],
    ['s8', '4', 'Flood Relief: Bangladesh', 150, '2024-04-05T09:00:00Z'],
    ['s9', '3', 'Wildfire Emergency Support', 75, '2024-03-10T09:00:00Z'],
    ['s10', 'closed-earthquake', 'Earthquake Response', 100, '2024-02-20T09:00:00Z'],
    ['s11', '1', 'Hurricane Relief: Florida Coast', 250, '2024-01-15T09:00:00Z'],
  ];
  return rows.map(([id, campaignId, campaignTitle, amount, createdAt, frequency = 'one-time'], index) => ({
    id,
    campaignId,
    campaignTitle,
    amount,
    frequency,
    anonymous: false,
    method: 'card',
    createdAt,
    recurring: frequency !== 'one-time',
    receiptId: `TR-${createdAt.slice(0, 4)}-${String(rows.length - index).padStart(3, '0')}`,
    ledgerRef: `0x${(0x5a1e0000 + index * 7919).toString(16)}c0de`,
  }));
}

export const SAMPLE_ENGAGEMENT: Engagement = { teamsJoined: 1, shares: 4, recruits: 1, referralDollars: 240, firstResponses: 1 };

export function sampleRequests(): ReliefRequest[] {
  const base = { location: 'Sylhet, Bangladesh', documentCount: 3 };
  return [
    { ...base, id: 'RQ-SAMPLE-3', summary: 'Flood', needs: ['Utilities Restoration', 'Clothing'], requestedAmount: 600, urgency: 'medium', status: 'pending', createdAt: daysAgo(4) },
    { ...base, id: 'RQ-SAMPLE-2', summary: 'Flood', needs: ['Medical Care', 'Food & Water'], requestedAmount: 950, urgency: 'high', status: 'approved', createdAt: daysAgo(18) },
    { ...base, id: 'RQ-SAMPLE-1', summary: 'Flood', needs: ['Emergency Shelter', 'Temporary Housing'], requestedAmount: 1890, urgency: 'critical', status: 'completed', createdAt: daysAgo(70) },
  ];
}

/** Adds up to the prototype's $2,840. */
export function sampleAid(): AidPayment[] {
  return [
    { id: 'a1', label: 'Emergency housing support', amount: 500, createdAt: daysAgo(3) },
    { id: 'a2', label: 'Medical assistance', amount: 750, createdAt: daysAgo(7) },
    { id: 'a3', label: 'Food vouchers', amount: 200, createdAt: daysAgo(14) },
    { id: 'a4', label: 'Temporary shelter allocation', amount: 390, createdAt: daysAgo(21) },
    { id: 'a5', label: 'Livelihood restart grant', amount: 1000, createdAt: daysAgo(62) },
  ];
}

/** Every value here is invented. Keep real contact details out of the repository. */
export const SAMPLE_PROFILE: Profile = {
  ...DEFAULT_PROFILE,
  details: {
    phone: '+1 555 010 0142',
    address: '100 Example Street, Springfield',
    dateOfBirth: '1990-01-01',
    bio: 'Passionate about helping disaster victims and making a positive impact in the world.',
    occupation: 'Software Engineer',
    organization: 'Tech for Good Inc.',
    emergencyContact: 'Sam Example, +1 555 010 0143',
  },
  cards: [{ id: 'sample-card', last4: '4242', expiry: '12/34' }],
};

export const initialProfile = (account: Account | null): Profile => (account?.sample ? SAMPLE_PROFILE : DEFAULT_PROFILE);

type SeedLeader = [name: string, title: string, campaigns: number, allTime: number, year: number, month: number, week: number];

const LEADER_ROWS: SeedLeader[] = [
  ['Sarah Johnson', 'Platinum Angel', 45, 15750, 6200, 900, 150],
  ['Michael Chen', 'Gold Guardian', 40, 12400, 7100, 1250, 300],
  ['Emily', 'Silver Savior', 31, 11200, 3900, 400, 0],
  ['Anonymous donor', 'Hope Bringer', 15, 9800, 5200, 2100, 500],
  ['David Thompson', 'Compassion Hero', 22, 8900, 4100, 650, 200],
  ['Lisa Wang', 'Relief Champion', 19, 7650, 2800, 1100, 0],
  ['James Miller', 'Community Builder', 16, 6890, 3600, 300, 75],
  ['Maria Garcia', 'Kindness Advocate', 25, 6200, 2950, 820, 250],
  ['Robert Lee', 'Hope Supporter', 12, 5500, 1800, 0, 0],
  ['Anna Wilson', 'Caring Heart', 14, 4950, 2600, 540, 120],
];

export const LEADERS: Leader[] = LEADER_ROWS.map(([name, title, campaigns, allTime, year, month, week], index) => ({
  id: String(index + 1),
  name,
  title,
  campaigns,
  anonymous: name === 'Anonymous donor',
  donated: { 'all-time': allTime, 'this-year': year, 'this-month': month, 'this-week': week } satisfies Record<Period, number>,
}));

export const IMPACT: ImpactReport = {
  stats: { livesReached: 45_237, countries: 32, activeCampaigns: 127, successRate: 98 },
  fund: { raised: 2_431_250, goal: 3_000_000, donors: 12_847 },
  monthly: [
    { month: 'Jan', donations: 125_000, lives: 3200 },
    { month: 'Feb', donations: 180_000, lives: 4100 },
    { month: 'Mar', donations: 220_000, lives: 5300 },
    { month: 'Apr', donations: 195_000, lives: 4800 },
    { month: 'May', donations: 265_000, lives: 6200 },
    { month: 'Jun', donations: 310_000, lives: 7100 },
  ],
  byHazard: [
    { name: 'Hurricanes', share: 35 },
    { name: 'Earthquakes', share: 28 },
    { name: 'Floods', share: 20 },
    { name: 'Wildfires', share: 12 },
    { name: 'Droughts', share: 5 },
  ],
  byRegion: [
    { region: 'North America', campaigns: 45, funding: 850_000 },
    { region: 'Asia Pacific', campaigns: 38, funding: 720_000 },
    { region: 'Europe', campaigns: 22, funding: 480_000 },
    { region: 'South America', campaigns: 15, funding: 320_000 },
    { region: 'Africa', campaigns: 12, funding: 280_000 },
    { region: 'Middle East', campaigns: 8, funding: 150_000 },
  ],
  stories: [
    {
      title: 'Hurricane Maria recovery',
      location: 'Puerto Rico',
      outcome: '2,500 families housed',
      description: 'Complete infrastructure rebuilding including schools, hospitals, and community centers.',
      hazard: 'hurricane',
    },
    {
      title: 'Monsoon flood relief',
      location: 'Sylhet, Bangladesh',
      outcome: '$45,600 raised so far',
      description: 'Food packages, clean water, and medical supplies for affected rural communities.',
      hazard: 'flood',
    },
    {
      title: 'Wildfire recovery',
      location: 'California',
      outcome: '800 homes rebuilt',
      description: 'Community-wide rebuilding effort with sustainable and fire-resistant construction.',
      hazard: 'wildfire',
    },
  ],
};
