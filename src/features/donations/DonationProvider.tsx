import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CartItem } from '@/domain/donation';
import { createId } from '@/shared/lib/id';
import { browserStore } from '@/shared/lib/storage';

const DonationDialog = lazy(() => import('./DonationDialog'));

export interface DonationTarget {
  id: string;
  title: string;
}

interface DonationValue {
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'id'>) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  /** Opens the donation dialog, for one campaign or for the general fund. */
  openDonation: (target?: DonationTarget) => void;
  openCart: () => void;
}

const DonationContext = createContext<DonationValue | null>(null);

type View = { step: 'amount'; target?: DonationTarget } | { step: 'cart' };

export function DonationProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState(() => browserStore.read<CartItem[]>('cart', []));
  const [view, setView] = useState<View | null>(null);

  useEffect(() => browserStore.write('cart', cart), [cart]);

  const openDonation = useCallback((target?: DonationTarget) => setView({ step: 'amount', target }), []);
  const openCart = useCallback(() => setView({ step: 'cart' }), []);
  const value = useMemo<DonationValue>(
    () => ({
      cart,
      addToCart: (item) => setCart((items) => [...items, { ...item, id: createId() }]),
      removeFromCart: (id) => setCart((items) => items.filter((item) => item.id !== id)),
      clearCart: () => setCart([]),
      openDonation,
      openCart,
    }),
    [cart, openDonation, openCart],
  );

  return (
    <DonationContext.Provider value={value}>
      {children}
      <Suspense fallback={null}>
        {view && (
          <DonationDialog
            initialStep={view.step}
            target={view.step === 'amount' ? view.target : undefined}
            onClose={() => setView(null)}
          />
        )}
      </Suspense>
    </DonationContext.Provider>
  );
}

export function useDonation(): DonationValue {
  const donation = useContext(DonationContext);
  if (!donation) throw new Error('useDonation must be used within DonationProvider');
  return donation;
}
