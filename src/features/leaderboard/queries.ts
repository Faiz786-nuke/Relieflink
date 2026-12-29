import { useQuery } from '@tanstack/react-query';
import { useRepositories } from '@/services/RepositoriesProvider';

export function useLeaders() {
  const { community } = useRepositories();
  return useQuery({ queryKey: ['leaders'], queryFn: community.leaders });
}
