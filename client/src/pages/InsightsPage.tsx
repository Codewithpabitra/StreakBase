import { useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  Flame,
  Target,
  TrendingUp,
} from "lucide-react";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Link } from "react-router-dom";

import { useAuth } from "../hooks/use-auth";
import { useTrackers } from "../hooks/use-trackers";
import { useStats } from "../hooks/use-stats";

import type { ReactNode } from "react";

const chartTooltipStyle = {
  backgroundColor: "#18181b",
  border: "1px solid #3f3f46",
  borderRadius: "10px",
  color: "#e4e4e7",
  fontSize: "12px",
};

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

const formatChange = (value: number, suffix = "") => {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value}${suffix}`;
};

interface StatCardProps {
  label: string;
  value: string | number;
  description: string;
  icon: ReactNode;
}

const StatCard = ({
  label,
  value,
  description,
  icon,
}: StatCardProps) => (
  <div className="rounded-xl border border-zinc-800 bg-[#111113] p-5 transition hover:border-zinc-700">
    <div className="flex items-center justify-between">
      <p className="text-sm text-zinc-500">{label}</p>
      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-sky-400">
        {icon}
      </div>
    </div>

    <p className="mt-4 text-2xl font-bold tracking-tight text-zinc-100">
      {value}
    </p>

    <p className="mt-1 text-xs text-zinc-500">{description}</p>
  </div>
);

interface ComparisonCardProps {
  title: string;
  current: number;
  previous: number;
  change: number;
  suffix?: string;
  unit?: string;
}

const ComparisonCard = ({
  title,
  current,
  previous,
  change,
  suffix = "",
  unit = "",
}: ComparisonCardProps) => {
  const isPositive = change >= 0;

  return (
    <div className="rounded-xl border border-zinc-800 bg-[#111113] p-5">
      <p className="text-sm font-medium text-zinc-300">{title}</p>

      <div className="mt-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-2xl font-bold text-zinc-100">
            {current}
            {unit}
          </p>
          <p className="mt-1 text-xs text-zinc-500">Current period</p>
        </div>

        <div
          className={`mb-1 flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ${
            isPositive
              ? "bg-sky-500/10 text-sky-400"
              : "bg-rose-500/10 text-rose-400"
          }`}
        >
          {isPositive ? (
            <ArrowUpRight size={13} />
          ) : (
            <ArrowDownRight size={13} />
          )}
          {formatChange(change, suffix)}
        </div>
      </div>

      <div className="mt-4 border-t border-zinc-800 pt-3">
        <p className="text-xs text-zinc-500">
          Previous period:{" "}
          <span className="font-medium text-zinc-300">
            {previous}
            {unit}
          </span>
        </p>
      </div>
    </div>
  );
};

const InsightsPage = () => {
  const { user } = useAuth();
  const { trackers, isLoading: isTrackersLoading } = useTrackers();

  const [selectedTrackerId, setSelectedTrackerId] = useState("");

  const selectedId = selectedTrackerId || trackers[0]?._id;

  const {
    stats,
    isLoading: isStatsLoading,
    error,
  } = useStats(selectedId);

  const firstName = user?.name?.trim().split(" ")[0] || "there";

  const isLoading = isTrackersLoading || (!!selectedId && isStatsLoading);

  const weeklyChartData =
    stats?.weekly.dailyActivity.map((day) => ({
      day: new Date(`${day.date}T00:00:00`).toLocaleDateString(
        "en-US",
        { weekday: "short" },
      ),
      date: formatDate(day.date),
      completionRate: day.completionRate,
      completedTasks: day.completedTasks,
      totalTasks: day.totalTasks,
    })) ?? [];

  const monthlyChartData =
    stats?.monthlyTrend.map((month) => ({
      month: month.label,
      completedTasks: month.totalContributions,
    })) ?? [];

  const monthlyCompletedTasks =
    stats?.monthly.dailyActivity.reduce(
      (total, day) => total + day.completedTasks,
      0,
    ) ?? 0;

  const monthlyPendingTasks =
    stats?.monthly.dailyActivity.reduce(
      (total, day) => total + (day.totalTasks - day.completedTasks),
      0,
    ) ?? 0;

  const completionData = [
    { name: "Completed", value: monthlyCompletedTasks },
    { name: "Pending", value: monthlyPendingTasks },
  ];

  const hasCompletionData =
    monthlyCompletedTasks + monthlyPendingTasks > 0;

  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-100">
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#09090b]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <img
              className="h-8 w-8 rounded-lg"
              src="/images/logo.png"
              alt="StreakBase logo"
            />
            <span className="text-lg font-bold tracking-tight">
              StreakBase
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 px-3 py-2 text-sm text-zinc-400 transition hover:border-zinc-700 hover:bg-zinc-900 hover:text-zinc-100"
            >
              <ArrowLeft size={15} />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>

            <div className="hidden h-8 w-px bg-zinc-800 sm:block" />

            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-zinc-200">
                {user?.name || "User"}
              </p>
              <p className="text-xs text-zinc-500">Your workspace</p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-sm font-semibold text-sky-400">
              {firstName.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-9 px-5 py-8 sm:py-10">
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-sky-400">
              <TrendingUp size={14} />
              Analytics
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
              Your insights, {firstName}.
            </h1>

            <p className="mt-2 text-sm text-zinc-500">
              Understand your habits. Measure your consistency. Keep improving.
            </p>
          </div>

          <div className="w-full sm:w-64">
            <label
              htmlFor="insights-tracker"
              className="mb-2 block text-xs font-medium text-zinc-500"
            >
              Select tracker
            </label>

            <select
              id="insights-tracker"
              value={selectedId || ""}
              onChange={(event) =>
                setSelectedTrackerId(event.target.value)
              }
              disabled={isTrackersLoading || trackers.length === 0}
              className="w-full rounded-lg border border-zinc-800 bg-[#111113] px-3 py-2.5 text-sm text-zinc-200 outline-none transition focus:border-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {trackers.length === 0 && (
                <option value="">No trackers available</option>
              )}

              {trackers.map((tracker) => (
                <option key={tracker._id} value={tracker._id}>
                  {tracker.name}
                </option>
              ))}
            </select>
          </div>
        </section>

        {isLoading ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-36 animate-pulse rounded-xl border border-zinc-800 bg-[#111113]"
                />
              ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              {[1, 2].map((item) => (
                <div
                  key={item}
                  className="h-80 animate-pulse rounded-xl border border-zinc-800 bg-[#111113]"
                />
              ))}
            </div>
          </div>
        ) : trackers.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-800 bg-[#111113]/50 px-6 py-14 text-center">
            <Activity className="mx-auto text-zinc-500" size={25} />

            <h2 className="mt-4 font-semibold text-zinc-200">
              No trackers yet
            </h2>

            <p className="mt-2 text-sm text-zinc-500">
              Create a tracker and start recording your daily progress to see
              your insights here.
            </p>

            <Link
              to="/dashboard"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-sky-400"
            >
              Go to dashboard
              <ArrowUpRight size={15} />
            </Link>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 px-5 py-8 text-center">
            <p className="font-medium text-rose-400">
              Unable to load your insights.
            </p>
            <p className="mt-2 text-sm text-zinc-500">
              Please refresh the page and try again.
            </p>
          </div>
        ) : stats ? (
          <>
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">
                  At a glance
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Your overall performance for this tracker.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  label="Completed tasks"
                  value={stats.totalContributions}
                  description="Tasks completed overall"
                  icon={<Activity size={17} />}
                />

                <StatCard
                  label="Current streak"
                  value={`${stats.currentStreak} days`}
                  description="Your ongoing consistency"
                  icon={<Flame size={17} />}
                />

                <StatCard
                  label="Longest streak"
                  value={`${stats.longestStreak} days`}
                  description="Your personal best"
                  icon={<Target size={17} />}
                />

                <StatCard
                  label="Monthly consistency"
                  value={`${stats.monthly.consistency}%`}
                  description={`${stats.monthly.completedDays} fully completed days`}
                  icon={<TrendingUp size={17} />}
                />
              </div>
            </section>

            <section className="rounded-xl border border-zinc-800 bg-[#111113] p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold tracking-tight">
                    Weekly task completion
                  </h2>
                  <p className="mt-1 text-sm text-zinc-500">
                    Percentage of tasks completed each day.
                  </p>
                </div>

                <div className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-400">
                  {stats.weekly.totalContributions} tasks completed
                </div>
              </div>

              <div className="mt-6 h-64 w-full">
                {weeklyChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={weeklyChartData}
                      margin={{ top: 10, right: 5, left: -15, bottom: 0 }}
                    >
                      <CartesianGrid
                        stroke="#27272a"
                        strokeDasharray="3 3"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="day"
                        tick={{ fill: "#71717a", fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 100]}
                        ticks={[0, 25, 50, 75, 100]}
                        tickFormatter={(value) => `${value}%`}
                        tick={{ fill: "#71717a", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={chartTooltipStyle}
                        formatter={(value, _, item) => [
                          `${value}% (${item.payload.completedTasks}/${item.payload.totalTasks} tasks)`,
                          "Completion",
                        ]}
                        labelFormatter={(_, payload) =>
                          payload?.[0]?.payload?.date ?? ""
                        }
                      />
                      <Bar
                        dataKey="completionRate"
                        name="Completion"
                        fill="#0ea5e9"
                        radius={[5, 5, 0, 0]}
                        maxBarSize={42}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-zinc-500">
                    No weekly activity available yet.
                  </div>
                )}
              </div>
            </section>

            <section className="grid gap-4 lg:grid-cols-[1.65fr_1fr]">
              <div className="rounded-xl border border-zinc-800 bg-[#111113] p-5 sm:p-6">
                <div>
                  <h2 className="text-lg font-semibold tracking-tight">
                    Monthly task trend
                  </h2>
                  <p className="mt-1 text-sm text-zinc-500">
                    Completed tasks throughout {stats.year}.
                  </p>
                </div>

                <div className="mt-6 h-64">
                  {monthlyChartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={monthlyChartData}
                        margin={{
                          top: 10,
                          right: 5,
                          left: -20,
                          bottom: 0,
                        }}
                      >
                        <defs>
                          <linearGradient
                            id="contributionGradient"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#0ea5e9"
                              stopOpacity={0.3}
                            />
                            <stop
                              offset="95%"
                              stopColor="#0ea5e9"
                              stopOpacity={0}
                            />
                          </linearGradient>
                        </defs>

                        <CartesianGrid
                          stroke="#27272a"
                          strokeDasharray="3 3"
                          vertical={false}
                        />

                        <XAxis
                          dataKey="month"
                          tick={{ fill: "#71717a", fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <YAxis
                          allowDecimals={false}
                          tick={{ fill: "#71717a", fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <Tooltip
                          contentStyle={chartTooltipStyle}
                          formatter={(value) => [
                            value,
                            "Completed tasks",
                          ]}
                        />

                        <Area
                          type="monotone"
                          dataKey="completedTasks"
                          stroke="#0ea5e9"
                          strokeWidth={2.5}
                          fill="url(#contributionGradient)"
                          activeDot={{
                            r: 5,
                            stroke: "#0ea5e9",
                            strokeWidth: 2,
                            fill: "#09090b",
                          }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-zinc-500">
                      No monthly trend available yet.
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-[#111113] p-5 sm:p-6">
                <div>
                  <h2 className="text-lg font-semibold tracking-tight">
                    Monthly breakdown
                  </h2>
                  <p className="mt-1 text-sm text-zinc-500">
                    Completed versus pending tasks.
                  </p>
                </div>

                <div className="relative mt-4 h-48">
                  {hasCompletionData ? (
                    <>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={completionData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={58}
                            outerRadius={82}
                            paddingAngle={4}
                            stroke="none"
                          >
                            <Cell fill="#0ea5e9" />
                            <Cell fill="#3f3f46" />
                          </Pie>
                          <Tooltip contentStyle={chartTooltipStyle} />
                        </PieChart>
                      </ResponsiveContainer>

                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        <p className="text-2xl font-bold text-zinc-100">
                          {Math.round(
                            (monthlyCompletedTasks /
                              (monthlyCompletedTasks + monthlyPendingTasks)) *
                              100,
                          )}
                          %
                        </p>
                        <p className="text-xs text-zinc-500">
                          Task completion
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-zinc-500">
                      No monthly activity yet.
                    </div>
                  )}
                </div>

                <div className="mt-3 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-zinc-400">
                      <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                      Completed
                    </div>
                    <span className="font-medium text-zinc-200">
                      {monthlyCompletedTasks}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-zinc-400">
                      <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                      Pending
                    </div>
                    <span className="font-medium text-zinc-200">
                      {monthlyPendingTasks}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">
                  Period comparison
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Compare your task completion and consistency across periods.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <ComparisonCard
                  title="Weekly completed tasks"
                  current={stats.comparison.weekly.current.totalContributions}
                  previous={
                    stats.comparison.weekly.previous.totalContributions
                  }
                  change={
                    stats.comparison.weekly.change.totalContributions
                  }
                />

                <ComparisonCard
                  title="Weekly consistency"
                  current={stats.comparison.weekly.current.consistency}
                  previous={
                    stats.comparison.weekly.previous.consistency
                  }
                  change={stats.comparison.weekly.change.consistency}
                  suffix=" pp"
                  unit="%"
                />

                <ComparisonCard
                  title="Monthly completed tasks"
                  current={stats.comparison.monthly.current.totalContributions}
                  previous={
                    stats.comparison.monthly.previous.totalContributions
                  }
                  change={
                    stats.comparison.monthly.change.totalContributions
                  }
                />

                <ComparisonCard
                  title="Monthly consistency"
                  current={stats.comparison.monthly.current.consistency}
                  previous={
                    stats.comparison.monthly.previous.consistency
                  }
                  change={stats.comparison.monthly.change.consistency}
                  suffix=" pp"
                  unit="%"
                />
              </div>
            </section>
          </>
        ) : null}

        <footer className="flex flex-col justify-between gap-2 border-t border-zinc-800/70 py-5 text-xs text-zinc-600 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} StreakBase. Built for consistency.
          </p>
          <p>Progress over perfection.</p>
        </footer>
      </div>
    </main>
  );
};

export default InsightsPage;