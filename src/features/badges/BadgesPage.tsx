import { useQuery } from '@tanstack/react-query';
import {
  Award, Check, Crown, Footprints, Globe, HandHeart, HeartHandshake, Megaphone, Shield, Star, Target, Trophy, UserPlus, Users, Zap, type LucideIcon,
} from 'lucide-react';
import { clsx } from 'clsx';
import { awardBadges, donorRecord, type BadgeStatus, type Rarity } from '@/domain/badge';
import { useSession } from '@/features/auth/SessionProvider';
import { useCampaigns } from '@/features/campaigns/queries';
import { useDonation } from '@/features/donations/DonationProvider';
import { useDonations } from '@/features/donations/queries';
import { useRepositories } from '@/services/RepositoriesProvider';
import { formatNumber } from '@/shared/lib/format';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { Gauge } from '@/shared/ui/Gauge';
import { Card, PageHeader } from '@/shared/ui/layout';
import { Loading } from '@/shared/ui/QueryState';

const ICONS: Record<string, LucideIcon> = {
  'first-steps': Footprints, 'generous-heart': HandHeart, 'major-contributor': Award, philanthropist: Crown, 'guardian-angel': Shield,
  'campaign-supporter': Target, 'multi-cause': HeartHandshake, 'response-hero': Zap, 'global-impact': Globe,
  'team-player': Users, 'social-advocate': Megaphone, 'community-builder': UserPlus, 'influence-master': Trophy,
};

const RARITY_LABEL: Record<Rarity, string> = { common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary' };
const RARITY_STARS: Record<Rarity, number> = { common: 1, rare: 2, epic: 3, legendary: 4 };

function RarityMark({ rarity }: { rarity: Rarity }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted">
      <span aria-hidden className="flex">
        {Array.from({ length: RARITY_STARS[rarity] }, (_, index) => <Star key={index} className="h-3.5 w-3.5 fill-current" />)}
      </span>
      {RARITY_LABEL[rarity]}
    </span>
  );
}

function BadgeCard({ badge }: { badge: BadgeStatus }) {
  const Icon = ICONS[badge.id] ?? Award;
  const money = badge.measure === 'donated' || badge.measure === 'referralDollars' ? '$' : '';
  return (
    <Card className={clsx('flex h-full flex-col p-5', !badge.earned && 'border-dashed bg-canvas')}>
      <div className="flex items-start justify-between">
        <span className={clsx('grid h-12 w-12 place-items-center rounded-control', badge.earned ? 'bg-brand text-brand-on' : 'bg-sunk text-muted')}>
          <Icon aria-hidden className="h-6 w-6" />
        </span>
        <RarityMark rarity={badge.rarity} />
      </div>
      <h3 className="mt-4 text-xl">{badge.name}</h3>
      <p className="mt-0.5 text-muted">{badge.description}</p>
      <div className="mt-auto pt-4">
        {badge.earned ? (
          <p className="flex items-center gap-1.5 text-sm font-semibold text-ok"><Check aria-hidden className="h-4 w-4" /> Earned</p>
        ) : (
          <>
            <Gauge percent={(badge.current / badge.goal) * 100} label={`${badge.name} progress`} />
            <p className="mt-1.5 text-sm text-muted">{money}{formatNumber(badge.current)} of {money}{formatNumber(badge.goal)}</p>
          </>
        )}
      </div>
    </Card>
  );
}

function useBadges() {
  const { community } = useRepositories();
  const { ownerId } = useSession();
  const engagement = useQuery({ queryKey: ['engagement', ownerId], queryFn: () => community.engagement(ownerId) });
  const donations = useDonations();
  const campaigns = useCampaigns();
  if (!engagement.data || !donations.data || !campaigns.data) return undefined;
  const countryOf = Object.fromEntries(campaigns.data.map((campaign) => [campaign.id, campaign.country]));
  return awardBadges(donorRecord(donations.data, countryOf, engagement.data));
}

export default function BadgesPage() {
  usePageTitle('Badges');
  const groups = useBadges();
  const { account } = useSession();
  const { openDonation } = useDonation();
  const all = groups?.flatMap((group) => group.badges) ?? [];
  const earned = all.filter((badge) => badge.earned).length;
  const percent = all.length ? Math.round((earned / all.length) * 100) : 0;

  return (
    <>
      <PageHeader
        title="Achievement badges"
        intro="Badges mark what you've given, the campaigns you've backed, and the people you've brought along."
        actions={<><Button variant="donate" onClick={() => openDonation()}>Donate</Button><ButtonLink variant="secondary" to="/campaigns">View campaigns</ButtonLink></>}
      />
      <div className="page py-10">
        {groups ? (
          <>
            <Card className="p-5 sm:p-6">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-xl font-semibold">{earned} of {all.length} badges earned</p>
                <p className="text-muted">{percent}% complete</p>
              </div>
              <Gauge percent={percent} label="Badges earned" />
              {!account && <p className="mt-4 text-muted"><ButtonLink to="/login" state={{ from: '/badges' }} variant="quiet" size="sm" className="-ml-3">Sign in</ButtonLink> to keep badges on your account.</p>}
            </Card>
            {groups.map((group) => (
              <section key={group.title} className="mt-12">
                <h2 className="mb-4 text-3xl">{group.title}</h2>
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {group.badges.map((badge) => <li key={badge.id}><BadgeCard badge={badge} /></li>)}
                </ul>
              </section>
            ))}
          </>
        ) : <Loading />}
      </div>
    </>
  );
}
