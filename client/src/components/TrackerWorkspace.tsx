import { useEffect, useState } from "react";
import { Activity, Target, CalendarDays, Trophy } from "lucide-react";

import type { Tracker } from "../types/tracker.types";
import TrackerActivity from "./TrackerActivity";
import { useStats } from "../hooks/use-stats";

interface TrackerWorkspaceProps {
  trackers: Tracker[];
}

const TrackerWorkspace = ({ trackers }: TrackerWorkspaceProps) => {
  const [selectedTrackerId, setSelectedTrackerId] = useState("");

  useEffect(() => {
    if (!trackers.some((tracker) => tracker._id === selectedTrackerId)) {
      setSelectedTrackerId(trackers[0]?._id ?? "");
    }
  }, [trackers, selectedTrackerId]);

  const selectedTracker = trackers.find(
    (tracker) => tracker._id === selectedTrackerId,
  );

  const { stats, isLoading } = useStats(selectedTracker?._id);

  if (!trackers.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-[#111113]/50 px-6 py-14 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900">
          <Activity size={22} className="text-zinc-500" />
        </div>

        <h3 className="mt-4 font-semibold text-zinc-200">
          No active trackers
        </h3>

        <p className="mt-2 max-w-sm text-sm leading-relaxed text-zinc-500">
          Activate an existing tracker or create a new one to start building
          your consistency.
        </p>
      </div>
    );
  }

  const goalProgress = stats?.goalProgress;

  return (
    <section className="overflow-hidden rounded-xl border border-zinc-800/80 bg-[#111113]">
      <div className="border-b border-zinc-800/80 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Activity size={16} className="text-sky-400" />
              <h3 className="font-semibold tracking-tight text-zinc-100">
                Activity overview
              </h3>
            </div>

            <p className="mt-1 text-xs text-zinc-500">
              Your daily progress, one day at a time.
            </p>
          </div>

          <span className="rounded-md border border-zinc-800 bg-zinc-900/70 px-2.5 py-1 text-xs text-zinc-500">
            {trackers.length} {trackers.length === 1 ? "tracker" : "trackers"}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {trackers.map((tracker) => {
            const isSelected = selectedTrackerId === tracker._id;

            return (
              <button
                key={tracker._id}
                type="button"
                onClick={() => setSelectedTrackerId(tracker._id)}
                aria-pressed={isSelected}
                className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
                  isSelected
                    ? "border-sky-500/40 bg-sky-500/10 text-sky-400"
                    : "border-zinc-800 bg-transparent text-zinc-500 hover:border-zinc-700 hover:bg-zinc-900 hover:text-zinc-300"
                }`}
              >
                {tracker.name}
              </button>
            );
          })}
        </div>
      </div>

      {selectedTracker && (
        <div className="p-4 sm:p-5">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h4 className="truncate text-lg font-semibold tracking-tight text-zinc-100">
                {selectedTracker.name}
              </h4>

              <p className="mt-1 text-sm text-zinc-500">
                {selectedTracker.description ||
                  "Your consistency journey for this tracker."}
              </p>
            </div>

            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-sky-500/20 bg-sky-500/5 px-2.5 py-1 text-xs text-sky-400">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
              Active
            </span>
          </div>

          {selectedTracker.goal && (
            <div className="mb-5 rounded-xl border border-zinc-800/80 bg-[#0d0d0f] p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-sky-500/20 bg-sky-500/10">
                    <Target size={17} className="text-sky-400" />
                  </div>

                  <div>
                    <h5 className="text-sm font-semibold text-zinc-100">
                      Goal progress
                    </h5>

                    <p className="mt-0.5 text-xs text-zinc-500">
                      {selectedTracker.goal.type === "quantity"
                        ? "Quantity target"
                        : "Duration target"}
                    </p>
                  </div>
                </div>

                {!isLoading && goalProgress?.isCompleted && (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-400">
                    <Trophy size={13} />
                    Goal completed
                  </span>
                )}
              </div>

              {isLoading ? (
                <div className="mt-5 h-16 animate-pulse rounded-lg bg-zinc-900" />
              ) : goalProgress ? (
                <>
                  <div className="mt-5 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-2xl font-bold tracking-tight text-zinc-100">
                        {goalProgress.current.toLocaleString()}
                        <span className="ml-1.5 text-sm font-medium text-zinc-500">
                          / {goalProgress.target.toLocaleString()}{" "}
                          {goalProgress.unit}
                        </span>
                      </p>

                      <p className="mt-1 text-xs text-zinc-500">
                        {goalProgress.isCompleted
                          ? "You've reached your target!"
                          : `${goalProgress.remaining.toLocaleString()} ${goalProgress.unit} remaining`}
                      </p>
                    </div>

                    <span className="text-xl font-bold tabular-nums text-sky-400">
                      {goalProgress.percentage}%
                    </span>
                  </div>

                  <div
                    className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-800"
                    role="progressbar"
                    aria-label="Goal progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={goalProgress.percentage}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        goalProgress.isCompleted
                          ? "bg-amber-400"
                          : "bg-sky-400"
                      }`}
                      style={{
                        width: `${goalProgress.percentage}%`,
                      }}
                    />
                  </div>

                  {goalProgress.deadline && (
                    <div className="mt-4 flex items-center gap-2 text-xs text-zinc-500">
                      <CalendarDays size={14} />

                      <span>
                        Deadline:{" "}
                        {new Date(
                          `${goalProgress.deadline}T00:00:00`,
                        ).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  )}
                </>
              ) : (
                <p className="mt-4 text-sm text-zinc-500">
                  Goal progress is currently unavailable.
                </p>
              )}
            </div>
          )}

          <div className="rounded-lg border border-zinc-800/70 bg-[#0d0d0f] p-3 sm:p-4">
            <TrackerActivity trackerId={selectedTracker._id} />
          </div>
        </div>
      )}
    </section>
  );
};

export default TrackerWorkspace;