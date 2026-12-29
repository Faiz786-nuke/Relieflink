import { useState } from 'react';
import { HandHeart } from 'lucide-react';
import type { Account } from '@/domain/account';
import { FREQUENCY_LABEL, summariseDonations, type Donation } from '@/domain/donation';
import { estimateRank } from '@/domain/leaderboard';
import { useDonation } from '@/features/donations/DonationProvider';
import { useCancelRecurring, useDonations } from '@/features/donations/queries';
import { useLeaders } from '@/features/leaderboard/queries';
import { ReceiptsDialog } from '@/features/receipts/ReceiptsDialog';
import { formatCurrency, formatNumber } from '@/shared/lib/format';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';
import { Card, EmptyState, StatStrip, Tag } from '@/shared/ui/layout';
import { QueryState } from '@/shared/ui/QueryState';
import { useToast } from '@/shared/ui/ToastProvider';
import { ActivityList } from './ActivityList';

const RECENT = 5;

function RecurringDonations({ donations }: { donations: Donation[] }) {
  const cancel = useCancelRecurring();
  const toast = useToast();
  const [confirming, setConfirming] = useState<Donation | null>(null);
  if (donations.length === 0) return null;

  const stop = (donation: Donation) => {
    cancel.mutate(donation.id, { onSuccess: () => toast(`${FREQUENCY_LABEL[donation.frequency]} donation to ${donation.campaignTitle} cancelled.`) });
    setConfirming(null);
  };
  return (
    <section>
      <h2 className="mb-4 text-2xl">Repeating donations</h2>
      <Card>
        <ul className="divide-y divide-line">
          {donations.map((donation) => (
            <li key={donation.id} className="flex items-center justify-between gap-3 p-4">
              <div>
                <p className="font-semibold">{donation.campaignTitle}</p>
                <p className="text-sm text-muted">{formatCurrency(donation.amount)} {FREQUENCY_LABEL[donation.frequency].toLowerCase()}</p>
              </div>
              <Button variant="secondary" size="sm" className="min-h-11" aria-label={`Cancel ${donation.campaignTitle}`} onClick={() => setConfirming(donation)}>Cancel</Button>
            </li>
          ))}
        </ul>
      </Card>
      <Dialog open={confirming !== null} onClose={() => setConfirming(null)} title="Cancel this donation?">
        {confirming && (
          <>
            <p>Your {FREQUENCY_LABEL[confirming.frequency].toLowerCase()} {formatCurrency(confirming.amount)} to {confirming.campaignTitle} will stop. Donations already made are not affected.</p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <Button variant="secondary" onClick={() => setConfirming(null)}>Keep donating</Button>
              <Button onClick={() => stop(confirming)}>Cancel donation</Button>
            </div>
          </>
        )}
      </Dialog>
    </section>
  );
}

export function DonorDashboard({ account }: { account: Account }) {
  const donations = useDonations();
  const leaders = useLeaders();
  const { openDonation } = useDonation();
  const [receiptsOpen, setReceiptsOpen] = useState(false);

  return (
    <QueryState query={donations}>
      {(data) => {
        const summary = summariseDonations(data);
        const rank = estimateRank(summary.total, leaders.data ?? []);
        return (
          <>
            <StatStrip
              stats={[
                { label: 'Total donated', value: formatCurrency(summary.total), note: `${formatCurrency(summary.last30Days)} in the last 30 days` },
                { label: 'Campaigns supported', value: String(summary.campaigns) },
                { label: 'Lives reached', value: formatNumber(summary.livesReached), note: 'Estimated' },
                { label: 'Leaderboard rank', value: rank && leaders.data ? `#${rank}` : 'Not yet' },
              ]}
            />
            <div className="mt-10 grid items-start gap-10 lg:grid-cols-[2fr_1fr]">
              <section>
                <h2 className="mb-4 text-2xl">Recent activity</h2>
                {data.length > 0 ? (
                  <ActivityList
                    items={data.slice(0, RECENT).map((donation) => ({
                      id: donation.id,
                      title: donation.campaignTitle,
                      detail: `tracking ID ${donation.ledgerRef}`,
                      createdAt: donation.createdAt,
                      amount: donation.amount,
                      status: <Tag tone="ok">Completed</Tag>,
                    }))}
                  />
                ) : (
                  <EmptyState icon={HandHeart} title="No donations yet" action={<Button variant="donate" onClick={() => openDonation()}>Make your first donation</Button>}>
                    Once you give, you'll follow every donation from here.
                  </EmptyState>
                )}
              </section>
              <div className="space-y-10">
                <section>
                  <h2 className="mb-4 text-2xl">Quick actions</h2>
                  <div className="grid gap-3">
                    <Button variant="donate" onClick={() => openDonation()}>Make a new donation</Button>
                    <ButtonLink variant="secondary" to="/campaigns">View active campaigns</ButtonLink>
                    <Button variant="secondary" onClick={() => setReceiptsOpen(true)}>Tax receipts</Button>
                  </div>
                </section>
                <RecurringDonations donations={data.filter((donation) => donation.recurring)} />
              </div>
            </div>
            <ReceiptsDialog open={receiptsOpen} onClose={() => setReceiptsOpen(false)} account={account} />
          </>
        );
      }}
    </QueryState>
  );
}
