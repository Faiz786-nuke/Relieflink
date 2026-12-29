import { MapPin, ShieldCheck } from 'lucide-react';
import { percentFunded, type Campaign } from '@/domain/campaign';
import { formatCurrency, plural } from '@/shared/lib/format';
import { Button } from '@/shared/ui/Button';
import { Gauge } from '@/shared/ui/Gauge';
import { Card, Tag } from '@/shared/ui/layout';
import { useDonation } from '@/features/donations/DonationProvider';
import { HazardArt } from './HazardArt';

const ENDING_SOON = 14;

export function CampaignCard({ campaign }: { campaign: Campaign }) {
  const { openDonation } = useDonation();
  const percent = percentFunded(campaign);
  return (
    <Card className="flex flex-col overflow-hidden">
      <HazardArt hazard={campaign.hazard} />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap gap-2">
          {campaign.verified && <Tag tone="ok" icon={ShieldCheck}>Verified</Tag>}
          <Tag tone={campaign.daysLeft <= ENDING_SOON ? 'warn' : 'neutral'}>{plural(campaign.daysLeft, 'day')} left</Tag>
        </div>
        <h3 className="mt-3 text-2xl leading-tight">{campaign.title}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
          <MapPin aria-hidden className="h-4 w-4" /> {campaign.location}
        </p>
        <p className="mt-3 text-muted">{campaign.description}</p>
        <div className="mt-auto pt-5">
          <Gauge percent={percent} label={`${campaign.title} funded`} />
          <div className="mt-2 flex items-baseline justify-between gap-3">
            <p><strong className="text-lg">{formatCurrency(campaign.raised)}</strong> <span className="text-sm text-muted">of {formatCurrency(campaign.target)}</span></p>
            <p className="text-sm font-semibold">{percent}%</p>
          </div>
          <p className="text-sm text-muted">{plural(campaign.donors, 'donor')}</p>
          <Button variant="donate" className="mt-4 w-full" aria-label={`Donate to ${campaign.title}`} onClick={() => openDonation({ id: campaign.id, title: campaign.title })}>
            Donate
          </Button>
        </div>
      </div>
    </Card>
  );
}
