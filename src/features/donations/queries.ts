import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CartItem, PaymentMethod } from '@/domain/donation';
import { useRepositories } from '@/services/RepositoriesProvider';
import { useSession } from '@/features/auth/SessionProvider';

const donationsKey = (ownerId: string) => ['donations', ownerId];

export function useDonations() {
  const { donations } = useRepositories();
  const { ownerId } = useSession();
  return useQuery({ queryKey: donationsKey(ownerId), queryFn: () => donations.listFor(ownerId) });
}

export function useCheckout() {
  const { donations } = useRepositories();
  const { ownerId } = useSession();
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ items, method }: { items: CartItem[]; method: PaymentMethod }) =>
      donations.checkout(ownerId, items, method),
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: donationsKey(ownerId) }),
        client.invalidateQueries({ queryKey: ['campaigns'] }),
      ]),
  });
}

export function useCancelRecurring() {
  const { donations } = useRepositories();
  const { ownerId } = useSession();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (donationId: string) => donations.cancelRecurring(ownerId, donationId),
    onSuccess: () => client.invalidateQueries({ queryKey: donationsKey(ownerId) }),
  });
}
