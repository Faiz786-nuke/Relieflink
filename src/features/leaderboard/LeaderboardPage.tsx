import { useState } from 'react';
import { clsx } from 'clsx';
import { PERIOD_LABEL, PERIODS, rankLeaders, type Leader, type Period, type RankedLeader } from '@/domain/leaderboard';
import { formatCurrency, plural } from '@/shared/lib/format';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { Avatar } from '@/shared/ui/Avatar';
import { SelectField } from '@/shared/ui/Field';
import { Card, PageHeader, StatStrip, Tag } from '@/shared/ui/layout';
import { QueryState } from '@/shared/ui/QueryState';
import { useLeaders } from './queries';

/** Source order is rank order; on wide screens first place moves to the middle. */
const PODIUM = ['sm:order-2 sm:pb-12', 'sm:order-1 sm:mt-8', 'sm:order-3 sm:mt-14'];

function Podium({ leaders }: { leaders: RankedLeader[] }) {
  return (
    <ol className="grid gap-4 sm:grid-cols-3 sm:gap-0">
      {leaders.map((leader, index) => (
        <li
          key={leader.id}
          className={clsx(
            'flex items-center gap-4 rounded-card border border-line bg-surface p-5 sm:flex-col sm:rounded-b-none sm:border-b-0 sm:text-center',
            index === 0 && 'sm:border-t-4 sm:border-t-brand',
            PODIUM[index],
          )}
        >
          <span className="font-display text-4xl font-bold text-brand sm:text-5xl"><span className="sr-only">Rank </span>{leader.rank}</span>
          <Avatar name={leader.name} anonymous={leader.anonymous} />
          <div>
            <h3 className="text-xl">{leader.name}</h3>
            <p className="text-2xl font-semibold">{formatCurrency(leader.donated)}</p>
            <p className="mb-2 text-sm text-muted">{plural(leader.campaigns, 'campaign')}</p>
            <Tag tone="brand">{leader.title}</Tag>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Rankings({ leaders }: { leaders: Leader[] }) {
  const [period, setPeriod] = useState<Period>('all-time');
  const ranked = rankLeaders(leaders, period);
  const total = ranked.reduce((sum, leader) => sum + leader.donated, 0);
  const rest = ranked.slice(3);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-3xl">Top donors</h2>
        <SelectField className="w-full sm:w-52" label="Period" value={period} onChange={(event) => setPeriod(event.target.value as Period)}>
          {PERIODS.map((item) => <option key={item} value={item}>{PERIOD_LABEL[item]}</option>)}
        </SelectField>
      </div>
      <StatStrip
        className="mb-8"
        stats={[
          { label: 'Total donated', value: formatCurrency(total) },
          { label: 'Active donors', value: String(ranked.length) },
          { label: 'Average per donor', value: formatCurrency(total / ranked.length) },
          { label: 'Campaigns supported', value: String(ranked.reduce((sum, leader) => sum + leader.campaigns, 0)) },
        ]}
      />
      <Podium leaders={ranked.slice(0, 3)} />
      <Card className="mt-4 sm:mt-0 sm:rounded-t-none">
        <ol start={4} className="divide-y divide-line">
          {rest.map((leader) => (
            <li key={leader.id} className="grid grid-cols-[2rem_auto_1fr_auto] items-center gap-3 px-4 py-3 sm:gap-5 sm:px-6">
              <span className="text-lg font-semibold tabular-nums text-muted"><span className="sr-only">Rank </span>{leader.rank}</span>
              <Avatar name={leader.name} anonymous={leader.anonymous} />
              <div className="sm:flex sm:items-center sm:gap-3">
                <h3 className="font-sans text-base font-semibold tracking-normal">{leader.name}</h3>
                <p className="text-sm text-muted">{leader.title}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold tabular-nums">{formatCurrency(leader.donated)}</p>
                <p className="text-sm text-muted">{plural(leader.campaigns, 'campaign')}</p>
              </div>
            </li>
          ))}
        </ol>
      </Card>
    </>
  );
}

export default function LeaderboardPage() {
  usePageTitle('Leaderboard');
  const leaders = useLeaders();
  return (
    <>
      <PageHeader title="Donor leaderboard" intro="The donors making a real difference in relief efforts worldwide. Anyone can give anonymously and still be counted." />
      <div className="page py-10"><QueryState query={leaders}>{(data) => <Rankings leaders={data} />}</QueryState></div>
    </>
  );
}
