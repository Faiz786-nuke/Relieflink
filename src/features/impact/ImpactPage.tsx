import { MapPin } from 'lucide-react';
import type { ImpactReport } from '@/domain/impact';
import { HazardArt } from '@/features/campaigns/HazardArt';
import { useDonation } from '@/features/donations/DonationProvider';
import { formatCompactCurrency, formatCurrency, formatNumber } from '@/shared/lib/format';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { BarChart, ColumnChart } from '@/shared/ui/charts';
import { Card, PageHeader, StatStrip } from '@/shared/ui/layout';
import { QueryState } from '@/shared/ui/QueryState';
import { useImpactReport } from './queries';

function Report({ report }: { report: ImpactReport }) {
  const months = <K extends 'donations' | 'lives'>(key: K) => report.monthly.map((row) => ({ label: row.month, value: row[key] }));
  const regions = <K extends 'funding' | 'campaigns'>(key: K) => report.byRegion.map((row) => ({ label: row.region, value: row[key] }));
  return (
    <>
      <StatStrip
        stats={[
          { label: 'Lives reached', value: formatNumber(report.stats.livesReached) },
          { label: 'Countries', value: String(report.stats.countries) },
          { label: 'Active campaigns', value: String(report.stats.activeCampaigns) },
          { label: 'Success rate', value: `${report.stats.successRate}%` },
        ]}
      />
      <h2 className="mb-4 mt-12 text-3xl">Where the money goes</h2>
      <div className="grid gap-6 lg:grid-cols-2">
        <ColumnChart title="Donations by month" measure="US dollars donated" dimension="Month" data={months('donations')} ticks={[0, 100_000, 200_000, 300_000, 400_000]} format={formatCurrency} formatTick={formatCompactCurrency} />
        <ColumnChart title="Lives reached by month" measure="People reached" dimension="Month" data={months('lives')} ticks={[0, 2000, 4000, 6000, 8000]} format={formatNumber} formatTick={formatNumber} />
        <BarChart title="Funding by region" measure="US dollars allocated" dimension="Region" data={regions('funding')} format={formatCompactCurrency} />
        <BarChart title="Campaigns by region" measure="Campaigns run" dimension="Region" data={regions('campaigns')} format={formatNumber} />
        <div className="lg:col-span-2">
          <BarChart title="Disaster types supported" measure="Share of campaigns" dimension="Disaster type" data={report.byHazard.map((row) => ({ label: row.name, value: row.share }))} format={(value) => `${value}%`} />
        </div>
      </div>
      <h2 className="mb-4 mt-12 text-3xl">Recent success stories</h2>
      <ul className="grid gap-6 md:grid-cols-3">
        {report.stories.map((story) => (
          <li key={story.title} className="grid">
            <Card className="overflow-hidden">
              <HazardArt hazard={story.hazard} />
              <div className="p-5">
                <h3 className="text-xl">{story.title}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><MapPin aria-hidden className="h-4 w-4" /> {story.location}</p>
                <p className="mt-3 font-semibold text-ok">{story.outcome}</p>
                <p className="mt-1 text-muted">{story.description}</p>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function ImpactPage() {
  usePageTitle('Impact');
  const report = useImpactReport();
  const { openDonation } = useDonation();
  return (
    <>
      <PageHeader
        title="Global impact"
        intro="What donations have added up to, by month, by place and by type of disaster. Figures are sample data."
        actions={<><Button variant="donate" onClick={() => openDonation()}>Donate</Button><ButtonLink variant="secondary" to="/campaigns">View campaigns</ButtonLink></>}
      />
      <div className="page py-10"><QueryState query={report}>{(data) => <Report report={data} />}</QueryState></div>
    </>
  );
}
