import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Profile } from '@/domain/profile';
import { useSession } from '@/features/auth/SessionProvider';
import { useRepositories } from '@/services/RepositoriesProvider';

const profileKey = (ownerId: string) => ['profile', ownerId];

export function useProfile() {
  const { profiles } = useRepositories();
  const { ownerId } = useSession();
  return useQuery({ queryKey: profileKey(ownerId), queryFn: () => profiles.get(ownerId) });
}

export function useSaveProfile() {
  const { profiles } = useRepositories();
  const { ownerId } = useSession();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (patch: Partial<Profile>) => profiles.save(ownerId, patch),
    onSuccess: (profile) => client.setQueryData(profileKey(ownerId), profile),
  });
}
