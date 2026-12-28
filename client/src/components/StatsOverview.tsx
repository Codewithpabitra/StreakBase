
import { Flame, CalendarCheck, Trophy } from "lucide-react";
import { useStats } from "../hooks/use-stats";

interface StatsOverviewProps {
  trackerId: string;
  year: number;
}

const StatsOverview = ({ trackerId, year }: StatsOverviewProps) => {
  const { stats, isLoading } = useStats(trackerId, year);

  const items = [
    {
      label: "Total contributions",
      value: stats?.totalContributions ?? 0,
      icon: CalendarCheck,
    },
    {
      label: "Current streak",
      value: `${stats?.currentStreak ?? 0} days`,
      icon: Flame,
    },
    {
      label: "Longest streak",
      value: `${stats?.longestStreak ?? 0} days`,
      icon: Trophy,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {items.map(({ label, value, icon: Icon }) => (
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
        </div>
      ))}
    </div>
  );
};

export default StatsOverview;