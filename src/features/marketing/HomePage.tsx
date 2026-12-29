import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { filterCampaigns } from '@/domain/campaign';
import { CampaignCard } from '@/features/campaigns/CampaignCard';
import { useCampaigns } from '@/features/campaigns/queries';
import { useDonation } from '@/features/donations/DonationProvider';
import { useImpactReport } from '@/features/impact/queries';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { StatStrip } from '@/shared/ui/layout';
import { QueryState } from '@/shared/ui/QueryState';
import { GrantTank } from './GrantTank';

const STATS = [
  { label: 'Total donations', value: '$2.4M' },
  { label: 'Active campaigns', value: '127' },
  { label: 'Lives reached', value: '45K+' },
  { label: 'Success rate', value: '98%' },
];

const FEATURES = [
  { title: 'Blockchain security', text: 'Every donation gets a ledger reference, so there is one record that cannot quietly change.' },
  { title: 'Real-time tracking', text: 'Your dashboard shows each donation the moment it is made, with its receipt and tracking ID.' },
  { title: 'Global impact', text: 'Give to one campaign, or to the general fund, which goes where need is greatest.' },
  { title: 'Verified recipients', text: 'People asking for help provide identity and damage evidence before funds are released.' },
];

export default function HomePage() {
  usePageTitle('Disaster relief you can follow');
  const report = useImpactReport();
  const campaigns = useCampaigns();
  const { openDonation } = useDonation();

  return (
    <>
      <section className="on-tarp overflow-hidden bg-tarp text-tarp-on">
        <div className="page grid gap-12 pt-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:pt-16">
          <div className="lg:pb-20 lg:pt-10">
            <h1 className="text-5xl font-bold leading-[1.02] sm:text-6xl lg:text-7xl">Connecting hearts to heal communities</h1>
            <p className="mt-6 max-w-xl text-lg text-tarp-muted sm:text-xl">
              When disaster strikes, every second counts. ReliefLink gets donations to the people who need them, and shows you where the money went.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button variant="donate" size="lg" onClick={() => openDonation()}>Start helping today</Button>
              <ButtonLink variant="on-tarp" size="lg" to="/campaigns">View campaigns</ButtonLink>
            </div>
            <p className="mt-8 text-tarp-muted">
              Affected by a disaster?{' '}
              <Link to="/request-humanity" className="font-semibold text-tarp-on underline underline-offset-4">Request help</Link>
            </p>
          </div>
          <div className="min-h-80 self-end sm:min-h-[26rem]">{report.data && <GrantTank fund={report.data.fund} />}</div>
        </div>
      </section>

      <div className="page space-y-16 py-12 sm:space-y-20 sm:py-16">
        <StatStrip stats={STATS} />

        <section aria-labelledby="ending">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <h2 id="ending" className="text-3xl sm:text-4xl">Ending soonest</h2>
            <Link to="/campaigns" className="link inline-flex items-center gap-1.5">All campaigns <ArrowRight aria-hidden className="h-4 w-4" /></Link>
          </div>
          <QueryState query={campaigns}>
            {(data) => (
              <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filterCampaigns(data, { search: '', hazard: 'all', sort: 'ending' }).slice(0, 3).map((campaign) => (
                  <li key={campaign.id} className="grid"><CampaignCard campaign={campaign} /></li>
                ))}
              </ul>
            )}
          </QueryState>
        </section>

        <section aria-labelledby="why" className="grid gap-8 lg:grid-cols-[1fr_2fr]">
          <h2 id="why" className="text-3xl sm:text-4xl">Why choose ReliefLink?</h2>
          <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {FEATURES.map((feature) => (
              <div key={feature.title}>
                <dt className="font-display text-xl font-semibold">{feature.title}</dt>
                <dd className="mt-1.5 text-muted">{feature.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="flex flex-col gap-6 rounded-card bg-brand-soft p-6 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-3xl sm:text-4xl">Ready to make a difference?</h2>
            <p className="mt-2 max-w-prose">Join donors around the world bringing hope and healing to communities hit by disaster.</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Button variant="donate" onClick={() => openDonation()}>Donate now</Button>
            <ButtonLink variant="secondary" to="/impact">See our impact</ButtonLink>
          </div>
        </section>
      </div>
    </>
  );
}
