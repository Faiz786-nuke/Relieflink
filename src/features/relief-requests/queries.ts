import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { RequestDraft } from '@/domain/relief-request';
import { useSession } from '@/features/auth/SessionProvider';
import { useRepositories } from '@/services/RepositoriesProvider';

const requestsKey = (ownerId: string) => ['relief-requests', ownerId];

export function useReliefRequests() {
  const { relief } = useRepositories();
  const { ownerId } = useSession();
  return useQuery({ queryKey: requestsKey(ownerId), queryFn: () => relief.listRequests(ownerId) });
}

export function useAidPayments() {
  const { relief } = useRepositories();
  const { ownerId } = useSession();
  return useQuery({ queryKey: ['aid', ownerId], queryFn: () => relief.listAid(ownerId) });
}

export function useSubmitRequest() {
  const { relief } = useRepositories();
  const { ownerId } = useSession();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (draft: RequestDraft) => relief.submit(ownerId, draft),
    onSuccess: () => client.invalidateQueries({ queryKey: requestsKey(ownerId) }),
  });
}

export function useEmergencyAid() {
  const { relief } = useRepositories();
  const { ownerId } = useSession();
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => relief.requestEmergencyAid(ownerId),
    onSuccess: () => client.invalidateQueries({ queryKey: requestsKey(ownerId) }),
  });
}
