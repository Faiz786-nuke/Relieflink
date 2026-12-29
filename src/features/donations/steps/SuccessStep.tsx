import { CheckCircle2 } from 'lucide-react';
import { cartTotal, type Donation } from '@/domain/donation';
import { useSession } from '@/features/auth/SessionProvider';
import { formatCurrency } from '@/shared/lib/format';
import { Button, ButtonLink } from '@/shared/ui/Button';

export function SuccessStep({ donations, onDone }: { donations: Donation[]; onDone: () => void }) {
  const { account } = useSession();
  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3">
        <CheckCircle2 aria-hidden className="mt-1 h-7 w-7 shrink-0 text-ok" />
        <p className="text-lg">
          Thank you for giving <strong>{formatCurrency(cartTotal(donations))}</strong>. This was a simulated payment, so no money has moved.
        </p>
      </div>
      <ul className="divide-y divide-line rounded-control border border-line">
        {donations.map((donation) => (
          <li key={donation.id} className="p-4">
            <p className="flex justify-between gap-4 font-semibold">
              {donation.campaignTitle} <span className="tabular-nums">{formatCurrency(donation.amount)}</span>
            </p>
            <p className="text-sm text-muted">Tracking ID {donation.ledgerRef}</p>
          </li>
        ))}
      </ul>
      <div className="grid gap-3 sm:grid-cols-2">
        {account?.role === 'donor' ? (
          <ButtonLink variant="secondary" to="/dashboard" onClick={onDone}>See it on your dashboard</ButtonLink>
        ) : (
          <ButtonLink variant="secondary" to="/campaigns" onClick={onDone}>View campaigns</ButtonLink>
        )}
        <Button onClick={onDone}>Done</Button>
      </div>
    </div>
  );
}
