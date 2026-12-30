import { useState } from "react";
import {
  Trash2,
  Power,
  Loader2,
  Pencil,
} from "lucide-react";

import { useTrackers } from "../hooks/use-trackers";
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

const TrackerCard = ({ tracker }: TrackerCardProps) => {
  const { updateTracker, deleteTracker } = useTrackers();
  const { showToast } = useToast();

  const [isDeleting, setIsDeleting] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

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
      <article className="group flex min-h-47.5 flex-col rounded-xl border border-zinc-800/80 bg-[#111113] p-5 transition-all duration-200 hover:border-zinc-700 hover:bg-[#141416]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <div
              className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${colorClasses[tracker.color]} ${
                tracker.isActive ? "shadow-[0_0_10px_currentColor]" : "opacity-40"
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

        <div className="mt-4 flex-1">
          {tracker.description ? (
            <p className="line-clamp-2 text-sm leading-relaxed text-zinc-500">
              {tracker.description}
            </p>
          ) : (
            <p className="text-sm text-zinc-700">No description added.</p>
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