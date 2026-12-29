import { useState } from 'react';
import { AlertTriangle, ClipboardList, PackageOpen } from 'lucide-react';
import type { Account } from '@/domain/account';
import type { AidPayment, ReliefRequest, RequestStatus } from '@/domain/relief-request';
import { useAidPayments, useEmergencyAid, useReliefRequests } from '@/features/relief-requests/queries';
import { SupportResourcesDialog } from '@/features/support/SupportResourcesDialog';
import { formatCurrency } from '@/shared/lib/format';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';
import { FieldError } from '@/shared/ui/Field';
import { EmptyState, Notice, StatStrip, Tag } from '@/shared/ui/layout';
import { Loading } from '@/shared/ui/QueryState';
import { useToast } from '@/shared/ui/ToastProvider';
import { ActivityList } from './ActivityList';

/** The demo has no caseworker to update this, so the sample account carries the prototype's figure. */
const SAMPLE_RECOVERY = 78;

const STATUS: Record<RequestStatus, { label: string; tone: 'warn' | 'brand' | 'ok' }> = {
  pending: { label: 'Pending', tone: 'warn' },
  approved: { label: 'Approved', tone: 'brand' },
  completed: { label: 'Completed', tone: 'ok' },
};

function EmergencyDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const emergency = useEmergencyAid();
  const toast = useToast();
  const send = () =>
    emergency.mutate(undefined, {
      onSuccess: () => {
        onClose();
        toast('Emergency aid request added to your dashboard.');
      },
    });
  return (
    <Dialog open={open} onClose={onClose} title="Request emergency aid">
      <Notice tone="danger" icon={AlertTriangle} title="Nobody receives this request">
        This is a demo. If you are in danger, call your local emergency number now.
      </Notice>
      <p className="mt-4">This adds a critical request for shelter, food, water and medical care to your dashboard, using the location on file.</p>
      <div role="alert"><FieldError>{emergency.isError ? 'The request was not added. Try again.' : undefined}</FieldError></div>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="secondary" onClick={onClose}>Not now</Button>
        <Button variant="donate" busy={emergency.isPending} onClick={send}>Request emergency aid</Button>
      </div>
    </Dialog>
  );
}

function Overview({ account, requests, aid }: { account: Account; requests: ReliefRequest[]; aid: AidPayment[] }) {
  const pending = requests.filter((request) => request.status === 'pending').length;
  return (
    <StatStrip
      stats={[
        { label: 'Aid received', value: formatCurrency(aid.reduce((sum, payment) => sum + payment.amount, 0)) },
        { label: 'Support requests', value: String(requests.length), note: `${pending} pending` },
        { label: 'Verification', value: account.sample ? 'Verified' : 'Not started', note: account.sample ? undefined : 'Begins with your first request' },
        { label: 'Recovery progress', value: account.sample ? `${SAMPLE_RECOVERY}%` : 'Not started' },
      ]}
    />
  );
}

export function RecipientDashboard({ account }: { account: Account }) {
  const requests = useReliefRequests();
  const aid = useAidPayments();
  const [dialog, setDialog] = useState<'emergency' | 'resources' | null>(null);
  if (!requests.data || !aid.data) return <Loading />;

  return (
    <>
      <Overview account={account} requests={requests.data} aid={aid.data} />
      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-10">
          <section>
            <h2 className="mb-4 text-2xl">Your requests</h2>
            {requests.data.length > 0 ? (
              <ActivityList
                items={requests.data.map((request) => ({
                  id: request.id,
                  title: `${request.summary}: ${request.needs.join(', ')}`,
                  detail: request.id,
                  createdAt: request.createdAt,
                  amount: request.requestedAmount,
                  status: <Tag tone={STATUS[request.status].tone}>{STATUS[request.status].label}</Tag>,
                }))}
              />
            ) : (
              <EmptyState icon={ClipboardList} title="No requests yet" action={<ButtonLink to="/request-humanity">Request help</ButtonLink>}>
                Tell us what happened and what you need, and follow it from here.
              </EmptyState>
            )}
          </section>
          <section>
            <h2 className="mb-4 text-2xl">Recent activity</h2>
            {aid.data.length > 0 ? (
              <ActivityList items={aid.data.map((payment) => ({ ...payment, title: payment.label, status: <Tag tone="ok">Received</Tag> }))} />
            ) : (
              <EmptyState icon={PackageOpen} title="No aid received yet">Payments and supplies appear here as they are sent to you.</EmptyState>
            )}
          </section>
        </div>
        <section>
          <h2 className="mb-4 text-2xl">Quick actions</h2>
          <div className="grid gap-3">
            <Button variant="donate" onClick={() => setDialog('emergency')}>Request emergency aid</Button>
            <ButtonLink variant="secondary" to="/request-humanity">Start a full request</ButtonLink>
            <ButtonLink variant="secondary" to="/profile">Update profile</ButtonLink>
            <Button variant="secondary" onClick={() => setDialog('resources')}>View support resources</Button>
          </div>
        </section>
      </div>
      <EmergencyDialog open={dialog === 'emergency'} onClose={() => setDialog(null)} />
      <SupportResourcesDialog open={dialog === 'resources'} onClose={() => setDialog(null)} />
    </>
  );
}
