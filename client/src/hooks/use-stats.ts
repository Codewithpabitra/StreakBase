import { useQuery } from "@tanstack/react-query";
import { getContributionStats } from "../services/stats.service";

export const useStats = (trackerId?: string, year = new Date().getFullYear()) => {
  const statsQuery = useQuery({
    queryKey: ["stats", trackerId, year],
    queryFn: () => getContributionStats(trackerId!, year),
    enabled: !!trackerId,
  });

  return {
    stats: statsQuery.data,
    isLoading: statsQuery.isLoading,
    error: statsQuery.error,
  };
};