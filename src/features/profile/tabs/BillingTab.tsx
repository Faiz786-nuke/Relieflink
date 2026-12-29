import { useState } from 'react';
import { CreditCard, Download } from 'lucide-react';
import type { Account } from '@/domain/account';
import { formatCardNumber, formatExpiry, lastFour, TEST_CARD, validateCard } from '@/domain/card';
import type { SavedCard } from '@/domain/profile';
import { useDonations } from '@/features/donations/queries';
import { downloadReceipt } from '@/features/receipts/receipt-files';
import { useForm } from '@/shared/hooks/useForm';
import { formatCurrency, formatDate } from '@/shared/lib/format';
import { createId } from '@/shared/lib/id';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';
import { TextField } from '@/shared/ui/Field';
import { QueryState } from '@/shared/ui/QueryState';
import { useToast } from '@/shared/ui/ToastProvider';
import { useSaveProfile } from '../queries';

function AddCardDialog({ onClose, onAdd }: { onClose: () => void; onAdd: (card: SavedCard) => void }) {
  const form = useForm({ number: '', expiry: '', cvv: '' }, validateCard);
  const submit = form.handleSubmit(({ number, expiry }) => onAdd({ id: createId(), last4: lastFour(number), expiry }));
  return (
    <Dialog open onClose={onClose} title="Add payment method">
      <p className="text-muted">Don't enter a real card. Only the last four digits and expiry are kept.</p>
      <form ref={form.formRef} noValidate onSubmit={submit} className="mt-4 space-y-4">
        <Button variant="quiet" size="sm" className="-ml-3" onClick={() => form.reset(TEST_CARD)}>Fill in a test card</Button>
        <TextField label="Card number" inputMode="numeric" autoComplete="off" {...form.bind('number')} onChange={(event) => form.set('number', formatCardNumber(event.target.value))} />
        <div className="grid grid-cols-2 gap-4">
          <TextField label="Expiry (MM/YY)" inputMode="numeric" autoComplete="off" {...form.bind('expiry')} onChange={(event) => form.set('expiry', formatExpiry(event.target.value))} />
          <TextField label="Security code" inputMode="numeric" autoComplete="off" maxLength={4} {...form.bind('cvv')} />
        </div>
        <Button type="submit" className="w-full">Add payment method</Button>
      </form>
    </Dialog>
  );
}

export function BillingTab({ account, cards }: { account: Account; cards: SavedCard[] }) {
  const save = useSaveProfile();
  const donations = useDonations();
  const toast = useToast();
  const [adding, setAdding] = useState(false);

  const add = (card: SavedCard) => {
    setAdding(false);
    save.mutate({ cards: [...cards, card] }, { onSuccess: () => toast('Payment method added.') });
  };
  const remove = (card: SavedCard) =>
    save.mutate({ cards: cards.filter((item) => item.id !== card.id) }, { onSuccess: () => toast(`Card ending ${card.last4} removed.`) });

  return (
    <>
      <h2 className="text-2xl">Billing</h2>
      <h3 className="mb-2 mt-5 text-xl">Payment methods</h3>
      {cards.length === 0 && <p className="mb-3 text-muted">No cards saved.</p>}
      <ul className="mb-4 divide-y divide-line">
        {cards.map((card) => (
          <li key={card.id} className="flex items-center gap-4 py-3">
            <CreditCard aria-hidden className="h-6 w-6 text-muted" />
            <div className="flex-1"><p className="font-semibold">Card ending {card.last4}</p><p className="text-sm text-muted">Expires {card.expiry}</p></div>
            <Button variant="secondary" size="sm" className="min-h-11" aria-label={`Remove card ending ${card.last4}`} onClick={() => remove(card)}>Remove</Button>
          </li>
        ))}
      </ul>
      <Button variant="secondary" onClick={() => setAdding(true)}>Add payment method</Button>
      {adding && <AddCardDialog onClose={() => setAdding(false)} onAdd={add} />}

      <h3 className="mb-2 mt-10 text-xl">Donation history</h3>
      <QueryState query={donations}>
        {(data) =>
          data.length === 0 ? <p className="text-muted">No donations yet.</p> : (
            <ul className="divide-y divide-line">
              {data.map((donation) => (
                <li key={donation.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
                  <div className="min-w-0 flex-1 basis-48"><p className="font-semibold">{donation.campaignTitle}</p><p className="text-sm text-muted">{formatDate(donation.createdAt)}</p></div>
                  <p className="font-semibold tabular-nums">{formatCurrency(donation.amount)}</p>
                  <Button variant="quiet" size="sm" className="min-h-11" aria-label={`Download receipt ${donation.receiptId}`} onClick={() => { downloadReceipt(account.name, donation); toast(`Receipt ${donation.receiptId} downloaded.`); }}>
                    <Download aria-hidden className="h-4 w-4" /> Receipt
                  </Button>
                </li>
              ))}
            </ul>
          )
        }
      </QueryState>
    </>
  );
}
