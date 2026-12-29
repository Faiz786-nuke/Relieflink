import { useState } from 'react';
import { AlertTriangle, CheckCircle2, CreditCard, Wallet } from 'lucide-react';
import { formatCardNumber, formatExpiry, TEST_CARD, validateCard } from '@/domain/card';
import { cartTotal, type CartItem, type PaymentMethod } from '@/domain/donation';
import { formatCurrency } from '@/shared/lib/format';
import { useForm } from '@/shared/hooks/useForm';
import { Button } from '@/shared/ui/Button';
import { ChoiceGroup, FieldError, TextField } from '@/shared/ui/Field';
import { Notice } from '@/shared/ui/layout';
import { CartTotal } from './CartStep';

interface PaymentStepProps {
  cart: CartItem[];
  busy: boolean;
  /** Why the last try did not work. */
  failure?: string;
  onPay: (method: PaymentMethod) => Promise<void>;
  onBack: () => void;
}

const METHODS = [
  { value: 'card' as const, label: <><CreditCard aria-hidden className="h-5 w-5" /> Card</> },
  { value: 'crypto' as const, label: <><Wallet aria-hidden className="h-5 w-5" /> Crypto wallet</> },
];

export function PaymentStep({ cart, busy, failure, onPay, onBack }: PaymentStepProps) {
  const [method, setMethod] = useState<PaymentMethod>('card');
  const [connected, setConnected] = useState(false);
  const [walletError, setWalletError] = useState<string>();
  const form = useForm({ number: '', expiry: '', cvv: '' }, validateCard);

  const pay = () => {
    if (busy) return;
    if (method === 'card' && !form.check()) return;
    if (method === 'crypto' && !connected) {
      setWalletError('Connect a wallet to continue.');
      return;
    }
    // The failure is shown through `failure`.
    onPay(method).catch(() => undefined);
  };

  return (
    <form ref={form.formRef} noValidate onSubmit={(event) => { event.preventDefault(); pay(); }} className="space-y-5">
      <Notice icon={AlertTriangle} title="Don't enter a real card">
        This is a demo. No payment is taken and card details are never saved or sent.
      </Notice>

      <ChoiceGroup legend="Pay with" options={METHODS} value={method} onChange={setMethod} columns="grid-cols-2" />

      {method === 'card' ? (
        <div className="space-y-4">
          <Button variant="quiet" size="sm" className="-ml-3" onClick={() => form.reset(TEST_CARD)}>Fill in a test card</Button>
          <TextField label="Card number" inputMode="numeric" autoComplete="off" {...form.bind('number')} onChange={(event) => form.set('number', formatCardNumber(event.target.value))} />
          <div className="grid grid-cols-2 gap-4">
            <TextField label="Expiry (MM/YY)" inputMode="numeric" autoComplete="off" {...form.bind('expiry')} onChange={(event) => form.set('expiry', formatExpiry(event.target.value))} />
            <TextField label="Security code" inputMode="numeric" autoComplete="off" maxLength={4} {...form.bind('cvv')} />
          </div>
        </div>
      ) : (
        <div className="rounded-control bg-canvas p-4">
          {connected ? (
            <p role="status" className="flex items-center gap-2 font-semibold text-ok">
              <CheckCircle2 aria-hidden className="h-5 w-5" /> Demo wallet connected
            </p>
          ) : (
            <>
              <p className="mb-3 text-muted">Connect a simulated wallet to pay. Your real wallet is not contacted.</p>
              <Button variant="secondary" onClick={() => { setConnected(true); setWalletError(undefined); }}>Connect demo wallet</Button>
            </>
          )}
          <div role="alert"><FieldError>{walletError}</FieldError></div>
        </div>
      )}

      <CartTotal cart={cart} />
      <div role="alert"><FieldError>{failure ? `The donation did not go through. ${failure} You won't pay twice by trying again.` : undefined}</FieldError></div>
      <div className="grid gap-3 sm:grid-cols-[auto_1fr]">
        <Button variant="secondary" onClick={onBack} disabled={busy}>Back to cart</Button>
        <Button type="submit" variant="donate" busy={busy}>{busy ? 'Processing' : `Donate ${formatCurrency(cartTotal(cart))}`}</Button>
      </div>
    </form>
  );
}
