
import { Check, Circle } from "lucide-react";
import { useActivity } from "../hooks/use-activity";

interface RecentActivityProps {
  trackerId: string;
}

const RecentActivity = ({ trackerId }: RecentActivityProps) => {
  const { entries, isLoading, error } = useActivity(trackerId);

  const recentEntries = [...entries]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 7);

  return (
    <section className="rounded-xl border border-zinc-800 bg-[#111113] p-5">
      <h3 className="font-semibold text-zinc-100">Recent activity</h3>

      <p className="mt-1 text-sm text-zinc-500">
        Your latest progress updates.
      </p>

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
      ) : recentEntries.length === 0 ? (
        <p className="py-8 text-center text-sm text-zinc-500">
          No activity recorded yet.
        </p>
      ) : (
        <div className="mt-5 divide-y divide-zinc-800">
          {recentEntries.map((entry) => (
            <div
              key={entry._id}
              className="flex items-center justify-between py-3"
            >
              <div className="flex items-center gap-3">
                {entry.completed ? (
                  <Check size={17} className="text-sky-400" />
                ) : (
                  <Circle size={17} className="text-zinc-600" />
                )}

                <span className="text-sm text-zinc-300">
                  {new Date(`${entry.date}T00:00:00`).toLocaleDateString(
                    "en-IN",
                    {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    },
                  )}
                </span>
              </div>

              <span
                className={`text-xs ${
                  entry.completed ? "text-sky-400" : "text-zinc-500"
                }`}
              >
                {entry.completed ? "Completed" : "Incomplete"}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default RecentActivity;
