import { useQuery } from '@tanstack/react-query';
import { useRepositories } from '@/services/RepositoriesProvider';

export function useCampaigns() {
  const { campaigns } = useRepositories();
  return useQuery({ queryKey: ['campaigns'], queryFn: campaigns.list });
}
