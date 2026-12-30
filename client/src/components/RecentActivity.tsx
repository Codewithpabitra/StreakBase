import { Check, Circle, Target } from "lucide-react";

import { useActivity } from "../hooks/use-activity";
import { useStats } from "../hooks/use-stats";

interface RecentActivityProps {
  trackerId: string;
}

const RecentActivity = ({ trackerId }: RecentActivityProps) => {
  const { tasks, isLoading, error } = useActivity(trackerId);
  const { stats } = useStats(trackerId);

  const recentTasks = [...tasks]
    .sort((a, b) => {
      const dateComparison = b.date.localeCompare(a.date);

      if (dateComparison !== 0) return dateComparison;

      return b.createdAt.localeCompare(a.createdAt);
    })
    .slice(0, 7);

  const completedCount = recentTasks.filter(
    (task) => task.completed,
  ).length;

  const pendingCount = recentTasks.length - completedCount;

  const goalProgress = stats?.goalProgress;

  return (
    <section className="rounded-xl border border-zinc-800 bg-[#111113] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-zinc-100">
            Recent activity
          </h3>

          <p className="mt-1 text-sm text-zinc-500">
            Your latest 7 task updates.
          </p>
        </div>

        {goalProgress && (
          <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2">
            <Target size={15} className="text-sky-400" />

            <span className="text-xs text-zinc-400">
              Goal:
            </span>

            <span className="text-xs font-semibold text-zinc-200">
              {goalProgress.percentage}%
            </span>
          </div>
        )}
      </div>

      {!isLoading && !error && recentTasks.length > 0 && (
        <div className="mt-4 flex gap-4 text-sm">
          <span className="text-sky-400">
            {completedCount} completed
          </span>

          <span className="text-zinc-400">
            {pendingCount} pending
          </span>
        </div>
      )}

      {isLoading ? (
        <div className="mt-5 space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-12 animate-pulse rounded-lg bg-zinc-800/60"
            />
          ))}
        </div>
      ) : error ? (
        <p className="py-8 text-center text-sm text-red-400">
          Unable to load recent activity. Please try again.
        </p>
      ) : recentTasks.length === 0 ? (
        <p className="py-8 text-center text-sm text-zinc-500">
          No tasks recorded yet.
        </p>
      ) : (
        <div className="mt-3 divide-y divide-zinc-800">
          {recentTasks.map((task) => (
            <div
              key={task._id}
              className="flex items-center justify-between gap-3 py-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                {task.completed ? (
                  <Check
                    size={17}
                    className="shrink-0 text-sky-400"
                  />
                ) : (
                  <Circle
                    size={17}
                    className="shrink-0 text-zinc-600"
                  />
                )}

                <div className="min-w-0">
                  <p
                    className={`truncate text-sm ${
                      task.completed
                        ? "text-zinc-400"
                        : "text-zinc-200"
                    }`}
                  >
                    {task.title}
                  </p>

                  <p className="mt-1 text-xs text-zinc-500">
                    {new Date(
                      `${task.date}T00:00:00`,
                    ).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>

              <span
                className={`shrink-0 text-xs ${
                  task.completed
                    ? "text-sky-400"
                    : "text-zinc-500"
                }`}
              >
                {task.completed ? "Completed" : "Pending"}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default RecentActivity;