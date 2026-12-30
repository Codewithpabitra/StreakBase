export interface Contribution {
  date: string;
  count: number;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  level: number;
}

export interface DailyActivity {
  date: string;
  count: number;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  completed: boolean;
}

export interface PeriodStats {
  startDate: string;
  endDate: string;
  eligibleDays: number;
  completedDays: number;
  missedDays: number;
  totalContributions: number;
  consistency: number;
  dailyActivity: DailyActivity[];
}

export interface MonthlyTrend extends PeriodStats {
  month: number;
  label: string;
}

export interface PeriodComparison {
  current: PeriodStats;
  previous: PeriodStats;
  change: {
    totalContributions: number;
    completedDays: number;
    missedDays: number;
    consistency: number;
  };
}

export interface StatsComparison {
  weekly: PeriodComparison;
  monthly: PeriodComparison;
}

export interface GoalProgress {
  type: "quantity" | "duration";
  target: number;
  unit: string;
  startDate: string;
  deadline?: string;
  current: number;
  percentage: number;
  remaining: number;
  isCompleted: boolean;
}

export interface ContributionStats {
  year: number;
  totalContributions: number;
  currentStreak: number;
  longestStreak: number;
  contributions: Contribution[];
  weekly: PeriodStats;
  monthly: PeriodStats;
  monthlyTrend: MonthlyTrend[];
  comparison: StatsComparison;
  goalProgress: GoalProgress | null;
}

export interface StatsResponse {
  success: boolean;
  data: ContributionStats;
}