import { useQuery } from '@tanstack/react-query';
import { useRepositories } from '@/services/RepositoriesProvider';

export function useImpactReport() {
  const { insights } = useRepositories();
  return useQuery({ queryKey: ['impact'], queryFn: insights.report });
}
