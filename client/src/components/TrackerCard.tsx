import { useState } from "react";
import {
  Trash2,
  Power,
  Loader2,
  Pencil,
  Target,
  CalendarDays,
  Trophy,
} from "lucide-react";

import { useTrackers } from "../hooks/use-trackers";
import { useStats } from "../hooks/use-stats";
import { useToast } from "../context/ToastContext";
import type { Tracker, TrackerColor } from "../types/tracker.types";
import EditTracker from "./EditTracker";

interface TrackerCardProps {
  tracker: Tracker;
}

const colorClasses: Record<TrackerColor, string> = {
  blue: "bg-blue-500",
  orange: "bg-orange-500",
  green: "bg-green-500",
  purple: "bg-purple-500",
  pink: "bg-pink-500",
};

const getDeadlineStatus = (deadline: string) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const deadlineDate = new Date(`${deadline.slice(0, 10)}T00:00:00`);
  const remainingDays = Math.ceil(
    (deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (remainingDays < 0) {
    return {
      label: "Overdue",
      className: "border-red-500/20 bg-red-500/10 text-red-400",
    };
  }

  if (remainingDays <= 7) {
    return {
      label: remainingDays === 0 ? "Due today" : "Due soon",
      className: "border-amber-500/20 bg-amber-500/10 text-amber-400",
    };
  }

  return {
    label: "On track",
    className: "border-sky-500/20 bg-sky-500/10 text-sky-400",
  };
};

const TrackerCard = ({ tracker }: TrackerCardProps) => {
  const { updateTracker, deleteTracker } = useTrackers();
  const { showToast } = useToast();

  const { stats, isLoading: isStatsLoading } = useStats(
    tracker.goal ? tracker._id : undefined,
  );

  const [isDeleting, setIsDeleting] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const goalProgress = stats?.goalProgress;

  const deadlineStatus =
    tracker.goal?.deadline && !goalProgress?.isCompleted
      ? getDeadlineStatus(tracker.goal.deadline)
      : null;

  const handleToggle = async () => {
    setIsToggling(true);

    try {
      await updateTracker({
        trackerId: tracker._id,
        input: { isActive: !tracker.isActive },
      });

      showToast(
        tracker.isActive
          ? "Tracker paused successfully."
          : "Tracker activated successfully.",
      );
    } catch {
      showToast("Unable to update tracker.", "error");
    } finally {
      setIsToggling(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Delete "${tracker.name}"? This will permanently delete its activity history.`,
    );

    if (!confirmed) return;

    setIsDeleting(true);

    try {
      await deleteTracker(tracker._id);
      showToast("Tracker deleted successfully.");
    } catch {
      showToast("Unable to delete tracker.", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <article className="group flex h-fit min-h-47.5 self-start flex-col rounded-xl border border-zinc-800/80 bg-[#111113] p-5 transition-all duration-200 hover:border-zinc-700 hover:bg-[#141416]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <div
              className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${colorClasses[tracker.color]} ${
                tracker.isActive
                  ? "shadow-[0_0_10px_currentColor]"
                  : "opacity-40"
              }`}
            />

            <div className="min-w-0">
              <h3 className="truncate font-semibold tracking-tight text-zinc-100">
                {tracker.name}
              </h3>

              <span
                className={`mt-1.5 inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                  tracker.isActive
                    ? "border-sky-500/20 bg-sky-500/10 text-sky-400"
                    : "border-zinc-700/70 bg-zinc-800/50 text-zinc-500"
                }`}
              >
                {tracker.isActive ? "Active" : "Paused"}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsEditOpen(true)}
            title="Edit tracker"
            aria-label={`Edit ${tracker.name}`}
            className="shrink-0 rounded-lg border border-transparent p-2 text-zinc-500 transition hover:border-zinc-700 hover:bg-zinc-800/70 hover:text-zinc-100"
          >
            <Pencil size={15} />
          </button>
        </div>

        <div className="mt-4">
          {tracker.description ? (
            <p className="line-clamp-2 text-sm leading-relaxed text-zinc-500">
              {tracker.description}
            </p>
          ) : (
            <p className="text-sm text-zinc-700">
              No description added.
            </p>
          )}

          {tracker.goal && (
            <div className="mt-4 rounded-lg border border-sky-500/15 bg-sky-500/5 p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Target size={15} className="text-sky-400" />

                  <span className="text-xs font-medium text-sky-400">
                    {tracker.goal.type === "quantity"
                      ? "Quantity goal"
                      : "Duration goal"}
                  </span>
                </div>

                {goalProgress?.isCompleted ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-400">
                    <Trophy size={12} />
                    Completed
                  </span>
                ) : deadlineStatus ? (
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-medium ${deadlineStatus.className}`}
                  >
                    {deadlineStatus.label}
                  </span>
                ) : null}
              </div>

              <div className="mt-2 flex items-end justify-between gap-2">
                <p className="text-sm font-semibold text-zinc-200">
                  {goalProgress
                    ? `${goalProgress.current.toLocaleString()} / ${goalProgress.target.toLocaleString()} ${goalProgress.unit}`
                    : `${tracker.goal.target} ${tracker.goal.unit}`}
                </p>

                {!isStatsLoading && goalProgress && (
                  <span className="text-xs font-semibold tabular-nums text-sky-400">
                    {goalProgress.percentage}%
                  </span>
                )}
              </div>

              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    goalProgress?.isCompleted
                      ? "bg-amber-400"
                      : "bg-sky-400"
                  }`}
                  style={{
                    width: `${goalProgress?.percentage ?? 0}%`,
                  }}
                />
              </div>

              {isStatsLoading ? (
                <p className="mt-2 text-[11px] text-zinc-500">
                  Loading progress...
                </p>
              ) : goalProgress ? (
                <p className="mt-2 text-[11px] text-zinc-500">
                  {goalProgress.isCompleted
                    ? "Target achieved. Great work!"
                    : `${goalProgress.remaining.toLocaleString()} ${goalProgress.unit} remaining`}
                </p>
              ) : null}

              {tracker.goal.deadline && (
                <div className="mt-2 flex items-center gap-1.5 text-xs text-zinc-500">
                  <CalendarDays size={12} />

                  Deadline:{" "}
                  {new Date(
                    `${tracker.goal.deadline.slice(0, 10)}T00:00:00`,
                  ).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-zinc-800/80 pt-4">
          <button
            type="button"
            onClick={handleToggle}
            disabled={isToggling || isDeleting}
            className="inline-flex items-center gap-2 rounded-md text-xs font-medium text-zinc-400 transition hover:text-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isToggling ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Power size={14} />
            )}

            {tracker.isActive ? "Pause tracker" : "Activate tracker"}
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting || isToggling}
            className="inline-flex items-center gap-2 rounded-md text-xs font-medium text-zinc-500 transition hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isDeleting ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Trash2 size={14} />
            )}

            Delete
          </button>
        </div>
      </article>

      <EditTracker
        tracker={tracker}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
      />
    </>
  );
};

export default TrackerCard;