export const HAZARDS = [
  'hurricane', 'earthquake', 'wildfire', 'flood', 'tornado', 'drought', 'cyclone', 'volcano',
  'landslide', 'blizzard', 'tsunami', 'hailstorm', 'icestorm', 'mudslide', 'avalanche',
] as const;

export type Hazard = (typeof HAZARDS)[number];

export const HAZARD_LABEL: Record<Hazard, string> = {
  hurricane: 'Hurricanes',
  earthquake: 'Earthquakes',
  wildfire: 'Wildfires',
  flood: 'Floods',
  tornado: 'Tornadoes',
  drought: 'Droughts',
  cyclone: 'Cyclones',
  volcano: 'Volcanic eruptions',
  landslide: 'Landslides',
  blizzard: 'Blizzards',
  tsunami: 'Tsunamis',
  hailstorm: 'Hailstorms',
  icestorm: 'Ice storms',
  mudslide: 'Mudslides',
  avalanche: 'Avalanches',
};

export interface Campaign {
  id: string;
  title: string;
  description: string;
  location: string;
  country: string;
  target: number;
  raised: number;
  donors: number;
  daysLeft: number;
  hazard: Hazard;
  verified: boolean;
}

export type CampaignSort = 'ending' | 'funded' | 'gap';

export interface CampaignFilter {
  search: string;
  hazard: Hazard | 'all';
  sort: CampaignSort;
}

export function percentFunded({ raised, target }: Pick<Campaign, 'raised' | 'target'>): number {
  if (target <= 0) return 0;
  return Math.min(100, Math.round((raised / target) * 100));
}

export function filterCampaigns(campaigns: Campaign[], filter: CampaignFilter): Campaign[] {
  const term = filter.search.trim().toLowerCase();
  const matches = campaigns.filter(
    (campaign) =>
      (filter.hazard === 'all' || campaign.hazard === filter.hazard) &&
      (term === '' ||
        campaign.title.toLowerCase().includes(term) ||
        campaign.location.toLowerCase().includes(term)),
  );

  const shortfall = (campaign: Campaign) => campaign.target - campaign.raised;
  const order: Record<CampaignSort, (a: Campaign, b: Campaign) => number> = {
    ending: (a, b) => a.daysLeft - b.daysLeft,
    funded: (a, b) => percentFunded(b) - percentFunded(a),
    'gap': (a, b) => shortfall(b) - shortfall(a),
  };
  return matches.sort(order[filter.sort]);
}

export function isHazard(value: string | null): value is Hazard {
  return HAZARDS.includes(value as Hazard);
}
