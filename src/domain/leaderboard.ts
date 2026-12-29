export const PERIODS = ['all-time', 'this-year', 'this-month', 'this-week'] as const;
export type Period = (typeof PERIODS)[number];

export const PERIOD_LABEL: Record<Period, string> = {
  'all-time': 'All time',
  'this-year': 'This year',
  'this-month': 'This month',
  'this-week': 'This week',
};

export interface Leader {
  id: string;
  name: string;
  title: string;
  anonymous?: boolean;
  campaigns: number;
  donated: Record<Period, number>;
}

export interface RankedLeader {
  id: string;
  name: string;
  title: string;
  anonymous: boolean;
  rank: number;
  donated: number;
  campaigns: number;
}

/** Ranks by the chosen period and leaves out anyone who gave nothing in it. */
export function rankLeaders(leaders: Leader[], period: Period): RankedLeader[] {
  return leaders
    .filter((leader) => leader.donated[period] > 0)
    .sort((a, b) => b.donated[period] - a.donated[period])
    .map((leader, index) => ({
      id: leader.id,
      name: leader.anonymous ? 'Anonymous donor' : leader.name,
      title: leader.title,
      anonymous: Boolean(leader.anonymous),
      rank: index + 1,
      donated: leader.donated[period],
      campaigns: Math.max(
        1,
        Math.round(leader.campaigns * (leader.donated[period] / leader.donated['all-time'])),
      ),
    }));
}

/**
 * Where a donor stands. Exact against the published ten; below that the demo has no
 * data, so it interpolates (a $1,250 donor lands at 42).
 */
export function estimateRank(total: number, leaders: Leader[]): number | null {
  if (total <= 0) return null;
  const totals = leaders.map((leader) => leader.donated['all-time']);
  const floor = Math.min(...totals);
  if (total >= floor) return totals.filter((amount) => amount > total).length + 1;
  return totals.length + Math.max(1, Math.round(((floor - total) / (floor - 1250)) * 32));
}
