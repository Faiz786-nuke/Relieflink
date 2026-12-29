import { ShoppingCart, Trash2 } from 'lucide-react';
import { cartTotal, FREQUENCY_LABEL, type CartItem } from '@/domain/donation';
import { formatCurrency } from '@/shared/lib/format';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/layout';

interface CartStepProps {
  cart: CartItem[];
  onRemove: (id: string) => void;
  onAddMore: () => void;
  onContinue: () => void;
}

export function CartTotal({ cart }: { cart: CartItem[] }) {
  return (
    <p className="flex items-baseline justify-between border-t border-line pt-4">
      <span className="font-semibold">Total</span>
      <span className="text-2xl font-semibold">{formatCurrency(cartTotal(cart))}</span>
    </p>
  );
}

export function CartStep({ cart, onRemove, onAddMore, onContinue }: CartStepProps) {
  if (cart.length === 0) {
    return (
      <EmptyState icon={ShoppingCart} title="Your cart is empty" action={<Button variant="donate" onClick={onAddMore}>Choose an amount</Button>}>
        Add a donation and it will wait here until you're ready to pay.
      </EmptyState>
    );
  }
  return (
    <div className="space-y-5">
      <ul className="divide-y divide-line">
        {cart.map((item) => (
          <li key={item.id} className="flex items-center gap-3 py-3 first:pt-0">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{item.campaignTitle}</p>
              <p className="text-sm text-muted">{FREQUENCY_LABEL[item.frequency]}, {item.anonymous ? 'anonymous' : 'public'}</p>
            </div>
            <p className="font-semibold tabular-nums">{formatCurrency(item.amount)}</p>
            <button
              type="button"
              aria-label={`Remove ${formatCurrency(item.amount)} to ${item.campaignTitle}`}
              onClick={() => onRemove(item.id)}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-control text-muted hover:bg-danger-soft hover:text-danger"
            >
              <Trash2 aria-hidden className="h-5 w-5" />
            </button>
          </li>
        ))}
      </ul>
      <CartTotal cart={cart} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Button variant="secondary" onClick={onAddMore}>Add another donation</Button>
        <Button variant="donate" onClick={onContinue}>Continue to payment</Button>
      </div>
    </div>
  );
}
