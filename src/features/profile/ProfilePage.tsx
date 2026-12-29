import { useRef, type ChangeEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bell, Camera, CreditCard, Lock, Shield, User, type LucideIcon } from 'lucide-react';
import { clsx } from 'clsx';
import { ROLE_LABEL, type Account } from '@/domain/account';
import { summariseDonations } from '@/domain/donation';
import type { Profile } from '@/domain/profile';
import { RequireAccount } from '@/features/auth/RequireAccount';
import { useSession } from '@/features/auth/SessionProvider';
import { useDonations } from '@/features/donations/queries';
import { useAidPayments, useReliefRequests } from '@/features/relief-requests/queries';
import { formatCurrency, formatNumber } from '@/shared/lib/format';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { Avatar } from '@/shared/ui/Avatar';
import { Card, StatStrip, Tag, type Stat } from '@/shared/ui/layout';
import { QueryState } from '@/shared/ui/QueryState';
import { useToast } from '@/shared/ui/ToastProvider';
import { toAvatar } from './photo';
import { useProfile } from './queries';
import { BillingTab } from './tabs/BillingTab';
import { NotificationsTab } from './tabs/NotificationsTab';
import { PersonalTab } from './tabs/PersonalTab';
import { PrivacyTab } from './tabs/PrivacyTab';
import { SecurityTab } from './tabs/SecurityTab';

const TABS = {
  personal: { label: 'Personal info', icon: User },
  notifications: { label: 'Notifications', icon: Bell },
  privacy: { label: 'Privacy', icon: Lock },
  security: { label: 'Security', icon: Shield },
  billing: { label: 'Billing', icon: CreditCard },
} satisfies Record<string, { label: string; icon: LucideIcon }>;

type Tab = keyof typeof TABS;

function useProfileStats(account: Account): Stat[] {
  const donations = summariseDonations(useDonations().data ?? []);
  const requests = useReliefRequests().data ?? [];
  const aid = useAidPayments().data ?? [];
  const since = { label: 'Member since', value: String(new Date(account.createdAt).getFullYear()) };
  if (account.role === 'recipient') {
    return [
      { label: 'Aid received', value: formatCurrency(aid.reduce((sum, payment) => sum + payment.amount, 0)) },
      { label: 'Support requests', value: String(requests.length) },
      { label: 'Pending', value: String(requests.filter((request) => request.status === 'pending').length) },
      since,
    ];
  }
  return [
    { label: 'Total donated', value: formatCurrency(donations.total) },
    { label: 'Campaigns supported', value: String(donations.campaigns) },
    { label: 'Lives reached', value: formatNumber(donations.livesReached) },
    since,
  ];
}

function PhotoPicker({ account }: { account: Account }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { updateAccount } = useSession();
  const toast = useToast();
  const choose = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      await updateAccount({ photo: await toAvatar(file) });
      toast('Photo updated.');
    } catch (error) {
      toast(error instanceof Error ? error.message : 'The photo was not saved.');
    }
  };
  return (
    <div className="relative w-24 shrink-0">
      <Avatar name={account.name} photo={account.photo} size="lg" />
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(event) => void choose(event)} />
      <button type="button" aria-label="Change photo" onClick={() => inputRef.current?.click()} className="absolute -bottom-1 -right-1 grid h-11 w-11 place-items-center rounded-full border-2 border-surface bg-brand text-brand-on hover:bg-brand-hover">
        <Camera aria-hidden className="h-5 w-5" />
      </button>
    </div>
  );
}

function TabPanel({ tab, account, profile }: { tab: Tab; account: Account; profile: Profile }) {
  switch (tab) {
    case 'personal': return <PersonalTab account={account} details={profile.details} />;
    case 'notifications': return <NotificationsTab notifications={profile.notifications} />;
    case 'privacy': return <PrivacyTab privacy={profile.privacy} />;
    case 'security': return <SecurityTab account={account} twoFactor={profile.twoFactor} />;
    case 'billing': return <BillingTab account={account} cards={profile.cards} />;
  }
}

function ProfileView({ account, profile }: { account: Account; profile: Profile }) {
  const [params, setParams] = useSearchParams();
  const requested = params.get('tab') ?? 'personal';
  const tab = requested in TABS ? (requested as Tab) : 'personal';
  const stats = useProfileStats(account);

  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="page flex flex-col gap-6 py-10 sm:flex-row sm:items-center">
          <PhotoPicker account={account} />
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-4xl">{account.name}</h1>
              <Tag tone="brand">{ROLE_LABEL[account.role]}</Tag>
              {profile.privacy.activityStatus && <Tag tone="ok">Online</Tag>}
            </div>
            <p className="mt-2 max-w-prose text-muted">{profile.details.bio || 'Add a short bio under Personal info.'}</p>
          </div>
        </div>
      </header>
      <div className="page py-8">
        <StatStrip stats={stats} />
        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[14rem_1fr]">
          <nav aria-label="Settings" className="-mx-4 overflow-x-auto px-4 py-1 lg:mx-0 lg:px-0">
            <ul className="flex gap-1 lg:flex-col">
              {(Object.keys(TABS) as Tab[]).map((key) => {
                const { label, icon: Icon } = TABS[key];
                return (
                  <li key={key}>
                    <button
                      type="button"
                      aria-current={key === tab ? 'page' : undefined}
                      onClick={() => setParams(key === 'personal' ? {} : { tab: key }, { replace: true })}
                      className={clsx('flex min-h-11 w-full items-center gap-3 whitespace-nowrap rounded-control px-3 font-semibold', key === tab ? 'bg-brand-soft text-brand' : 'text-muted hover:bg-sunk hover:text-ink')}
                    >
                      <Icon aria-hidden className="h-5 w-5" /> {label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
          <Card className="p-5 sm:p-7"><TabPanel tab={tab} account={account} profile={profile} /></Card>
        </div>
      </div>
    </>
  );
}

export default function ProfilePage() {
  usePageTitle('Profile');
  const profile = useProfile();
  return (
    <RequireAccount>
      {(account) => <QueryState query={profile}>{(data) => <ProfileView key={account.id} account={account} profile={data} />}</QueryState>}
    </RequireAccount>
  );
}
