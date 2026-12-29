import { ROLE_LABEL } from '@/domain/account';
import { RequireAccount } from '@/features/auth/RequireAccount';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { PageHeader, Tag } from '@/shared/ui/layout';
import { DonorDashboard } from './DonorDashboard';
import { RecipientDashboard } from './RecipientDashboard';

export default function DashboardPage() {
  usePageTitle('Dashboard');
  return (
    <RequireAccount>
      {(account) => (
        <>
          <PageHeader
            title={`Welcome back, ${account.name}`}
            intro={account.role === 'donor' ? 'Thank you for making a difference.' : 'Your support network is here for you.'}
            actions={<Tag tone="brand">{ROLE_LABEL[account.role]}</Tag>}
          />
          <div className="page py-8 sm:py-10">
            {account.role === 'donor' ? <DonorDashboard account={account} /> : <RecipientDashboard account={account} />}
          </div>
        </>
      )}
    </RequireAccount>
  );
}
