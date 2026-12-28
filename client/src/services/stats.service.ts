import api from "../lib/api";
import type { ContributionStats, StatsResponse } from "../types/stats.types";

export const getContributionStats = async (
  trackerId: string,
  year: number,
): Promise<ContributionStats> => {
  const { data } = await api.get<StatsResponse>(`/stats/${trackerId}`, {
    params: { year },
  });

  return data.data;
};