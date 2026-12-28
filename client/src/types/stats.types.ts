export interface Contribution {
  date: string;
  count: number;
  level: number;
}

export interface ContributionStats {
  year: number;
  totalContributions: number;
  currentStreak: number;
  longestStreak: number;
  contributions: Contribution[];
}

export interface StatsResponse {
  success: boolean;
  data: ContributionStats;
}