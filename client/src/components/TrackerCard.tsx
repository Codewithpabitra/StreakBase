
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
  const {
    updateTracker,
    deleteTracker,
  } = useTrackers();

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
      <div className="group rounded-xl border border-zinc-800 bg-[#111113] p-5 transition hover:border-zinc-700">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`h-3 w-3 shrink-0 rounded-full ${colorClasses[tracker.color]}`}
            />

            <div className="min-w-0">
              <h3 className="truncate font-semibold text-zinc-100">
                {tracker.name}
              </h3>

              <span
                className={`mt-1 inline-block text-xs ${
                  tracker.isActive
                    ? "text-sky-400"
                    : "text-zinc-500"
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
            className="rounded-lg p-2 text-zinc-500 transition hover:bg-zinc-800 hover:text-white"
          >
            <Pencil size={16} />
          </button>
        </div>

        {tracker.description && (
          <p className="mt-4 line-clamp-2 text-sm text-zinc-500">
            {tracker.description}
          </p>
        )}

        <div className="mt-5 flex items-center justify-between border-t border-zinc-800 pt-4">
          <button
            type="button"
            onClick={handleToggle}
            disabled={isToggling || isDeleting}
            className="inline-flex items-center gap-2 text-xs text-zinc-400 transition hover:text-sky-400 disabled:opacity-50"
          >
            {isToggling ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Power size={15} />
            )}
            {tracker.isActive ? "Pause" : "Activate"}
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting || isToggling}
            className="inline-flex items-center gap-2 text-xs text-zinc-500 transition hover:text-red-400 disabled:opacity-50"
          >
            {isDeleting ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Trash2 size={15} />
            )}
            Delete
          </button>
        </div>
      </div>

      <EditTracker
        tracker={tracker}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
      />
    </>
  );
};

export default TrackerCard;
