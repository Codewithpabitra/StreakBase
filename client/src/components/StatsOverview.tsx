import {
  Flame,
  CheckCircle2,
  Trophy,
  Target,
} from "lucide-react";

import { useStats } from "../hooks/use-stats";

interface StatsOverviewProps {
  trackerId: string;
  year: number;
}

const StatsOverview = ({ trackerId, year }: StatsOverviewProps) => {
  const { stats, isLoading } = useStats(trackerId, year);

  const goalProgress = stats?.goalProgress;

  const items = [
    {
      label: "Completed tasks",
      value: stats?.totalContributions ?? 0,
      icon: CheckCircle2,
      detail: "Total completed tasks",
    },
    {
      label: "Current streak",
      value: `${stats?.currentStreak ?? 0} days`,
      icon: Flame,
      detail: "Consecutive active days",
    },
    {
      label: "Longest streak",
      value: `${stats?.longestStreak ?? 0} days`,
      icon: Trophy,
      detail: "Your personal best",
    },
    {
      label: "Goal progress",
      value: goalProgress
        ? `${goalProgress.percentage}%`
        : "No goal",
      icon: Target,
      detail: goalProgress
        ? `${goalProgress.current} / ${goalProgress.target} ${goalProgress.unit}`
        : "Set a goal to track progress",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map(({ label, value, icon: Icon, detail }) => (
        <div
          key={label}
          className="rounded-xl border border-zinc-800 bg-[#111113] p-5"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-500">{label}</p>
            <Icon size={18} className="text-sky-400" />
          </div>

          <p className="mt-3 text-2xl font-semibold text-zinc-100">
            {isLoading ? "..." : value}
          </p>

          <p className="mt-1 text-xs text-zinc-500">
            {isLoading ? "Loading statistics..." : detail}
          </p>
        </div>
      ))}
    </div>
  );
};

export default StatsOverview;