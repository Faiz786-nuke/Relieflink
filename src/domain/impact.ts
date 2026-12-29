export interface ImpactReport {
  stats: { livesReached: number; countries: number; activeCampaigns: number; successRate: number };
  fund: { raised: number; goal: number; donors: number };
  monthly: { month: string; donations: number; lives: number }[];
  byHazard: { name: string; share: number }[];
  byRegion: { region: string; campaigns: number; funding: number }[];
  stories: SuccessStory[];
}

export interface SuccessStory {
  title: string;
  location: string;
  outcome: string;
  description: string;
  hazard: 'hurricane' | 'flood' | 'wildfire';
}
