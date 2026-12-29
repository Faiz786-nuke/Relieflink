import { cartTotal, type Donation } from './donation';

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

/** Things a donor does outside of donating. */
export interface Engagement {
  teamsJoined: number;
  shares: number;
  recruits: number;
  referralDollars: number;
  firstResponses: number;
}

export const NO_ENGAGEMENT: Engagement = { teamsJoined: 0, shares: 0, recruits: 0, referralDollars: 0, firstResponses: 0 };

export interface DonorRecord extends Engagement {
  donated: number;
  donations: number;
  campaigns: number;
  countries: number;
}

export interface BadgeRule {
  id: string;
  name: string;
  description: string;
  rarity: Rarity;
  measure: keyof DonorRecord;
  goal: number;
}

export interface BadgeStatus extends BadgeRule {
  earned: boolean;
  current: number;
}

export interface BadgeGroup<T> {
  title: string;
  badges: T[];
}

export const BADGE_GROUPS: BadgeGroup<BadgeRule>[] = [
  {
    title: 'Donation milestones',
    badges: [
      { id: 'first-steps', name: 'First Steps', description: 'Make your first donation', rarity: 'common', measure: 'donations', goal: 1 },
      { id: 'generous-heart', name: 'Generous Heart', description: 'Donate $100 in total', rarity: 'common', measure: 'donated', goal: 100 },
      { id: 'major-contributor', name: 'Major Contributor', description: 'Donate $500 in total', rarity: 'rare', measure: 'donated', goal: 500 },
      { id: 'philanthropist', name: 'Philanthropist', description: 'Donate $1,000 in total', rarity: 'epic', measure: 'donated', goal: 1000 },
      { id: 'guardian-angel', name: 'Guardian Angel', description: 'Donate $5,000 in total', rarity: 'legendary', measure: 'donated', goal: 5000 },
    ],
  },
  {
    title: 'Campaign support',
    badges: [
      { id: 'campaign-supporter', name: 'Campaign Supporter', description: 'Support 5 campaigns', rarity: 'common', measure: 'campaigns', goal: 5 },
      { id: 'multi-cause', name: 'Multi-Cause Champion', description: 'Support 10 campaigns', rarity: 'rare', measure: 'campaigns', goal: 10 },
      { id: 'response-hero', name: 'Disaster Response Hero', description: 'Be first to donate to 3 emergency campaigns', rarity: 'epic', measure: 'firstResponses', goal: 3 },
      { id: 'global-impact', name: 'Global Impact Leader', description: 'Support campaigns in 5 countries', rarity: 'legendary', measure: 'countries', goal: 5 },
    ],
  },
  {
    title: 'Community',
    badges: [
      { id: 'team-player', name: 'Team Player', description: 'Join a fundraising team', rarity: 'common', measure: 'teamsJoined', goal: 1 },
      { id: 'social-advocate', name: 'Social Advocate', description: 'Share 10 campaigns', rarity: 'rare', measure: 'shares', goal: 10 },
      { id: 'community-builder', name: 'Community Builder', description: 'Bring in 5 new donors', rarity: 'epic', measure: 'recruits', goal: 5 },
      { id: 'influence-master', name: 'Influence Master', description: 'Have your referrals donate $1,000', rarity: 'legendary', measure: 'referralDollars', goal: 1000 },
    ],
  },
];

export function donorRecord(
  donations: Donation[],
  countryOf: Record<string, string>,
  engagement: Engagement,
): DonorRecord {
  const campaigns = new Set(donations.map((donation) => donation.campaignId));
  const countries = new Set([...campaigns].map((id) => countryOf[id]).filter(Boolean));
  return {
    ...engagement,
    donated: cartTotal(donations),
    donations: donations.length,
    campaigns: campaigns.size,
    countries: countries.size,
  };
}

export function awardBadges(record: DonorRecord): BadgeGroup<BadgeStatus>[] {
  return BADGE_GROUPS.map((group) => ({
    title: group.title,
    badges: group.badges.map((rule) => ({
      ...rule,
      current: record[rule.measure],
      earned: record[rule.measure] >= rule.goal,
    })),
  }));
}
