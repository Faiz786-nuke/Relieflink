import { useState } from 'react';
import type { Donation, PaymentMethod } from '@/domain/donation';
import { GENERAL_FUND } from '@/domain/donation';
import { Dialog } from '@/shared/ui/Dialog';
import { useDonation, type DonationTarget } from './DonationProvider';
import { useCheckout } from './queries';
import { AmountStep, type Gift } from './steps/AmountStep';
import { CartStep } from './steps/CartStep';
import { PaymentStep } from './steps/PaymentStep';
import { SuccessStep } from './steps/SuccessStep';

type Step = 'amount' | 'cart' | 'payment' | 'success';

const TITLES: Record<Step, string> = {
  amount: 'Make a donation',
  cart: 'Your donation cart',
  payment: 'Payment',
  success: 'Donation complete',
};

interface DonationDialogProps {
  initialStep: 'amount' | 'cart';
  target?: DonationTarget;
  onClose: () => void;
}

export default function DonationDialog({ initialStep, target, onClose }: DonationDialogProps) {
  const { cart, addToCart, removeFromCart, clearCart } = useDonation();
  const checkout = useCheckout();
  const [step, setStep] = useState<Step>(initialStep);
  const [completed, setCompleted] = useState<Donation[]>([]);
  const fund = target ?? GENERAL_FUND;

  const add = (gift: Gift) => {
    addToCart({ campaignId: fund.id, campaignTitle: fund.title, ...gift });
    setStep('cart');
  };

  const pay = async (method: PaymentMethod) => {
    const donations = await checkout.mutateAsync({ items: cart, method });
    setCompleted(donations);
    clearCart();
    setStep('success');
  };

  // Closing part-way through a payment would hide whether it went through.
  const close = () => {
    if (!checkout.isPending) onClose();
  };

  return (
    <Dialog open onClose={close} title={TITLES[step]}>
      {step === 'amount' && <AmountStep target={target} onAdd={add} />}
      {step === 'cart' && (
        <CartStep cart={cart} onRemove={removeFromCart} onAddMore={() => setStep('amount')} onContinue={() => setStep('payment')} />
      )}
      {step === 'payment' && (
        <PaymentStep cart={cart} failure={checkout.error?.message} busy={checkout.isPending} onPay={pay} onBack={() => setStep('cart')} />
      )}
      {step === 'success' && <SuccessStep donations={completed} onDone={onClose} />}
    </Dialog>
  );
}
