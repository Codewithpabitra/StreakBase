import { useEffect, useState } from "react";
import {
  Loader2,
  X,
  Target,
  ChevronDown,
  ChevronUp,
  Trash2,
} from "lucide-react";

import { useTrackers } from "../hooks/use-trackers";
import { useToast } from "../context/ToastContext";

import type {
  Tracker,
  TrackerColor,
  GoalType,
} from "../types/tracker.types";

interface EditTrackerProps {
  tracker: Tracker;
  isOpen: boolean;
  onClose: () => void;
}

const colors: TrackerColor[] = [
  "blue",
  "orange",
  "green",
  "purple",
  "pink",
];

const colorClasses: Record<TrackerColor, string> = {
  blue: "bg-blue-500",
  orange: "bg-orange-500",
  green: "bg-green-500",
  purple: "bg-purple-500",
  pink: "bg-pink-500",
};

const getToday = () => {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

const EditTracker = ({
  tracker,
  isOpen,
  onClose,
}: EditTrackerProps) => {
  const { updateTracker } = useTrackers();
  const { showToast } = useToast();

  const [name, setName] = useState(tracker.name);
  const [description, setDescription] = useState(
    tracker.description ?? "",
  );
  const [color, setColor] = useState<TrackerColor>(tracker.color);

  const [goalEnabled, setGoalEnabled] = useState(
    Boolean(tracker.goal),
  );

  const [goalType, setGoalType] = useState<GoalType>(
    tracker.goal?.type ?? "quantity",
  );

  const [goalTarget, setGoalTarget] = useState(
    String(tracker.goal?.target ?? 100),
  );

  const [goalUnit, setGoalUnit] = useState(
    tracker.goal?.unit ?? "problems",
  );

  const [deadline, setDeadline] = useState(
    tracker.goal?.deadline?.slice(0, 10) ?? "",
  );

  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setName(tracker.name);
    setDescription(tracker.description ?? "");
    setColor(tracker.color);

    setGoalEnabled(Boolean(tracker.goal));
    setGoalType(tracker.goal?.type ?? "quantity");
    setGoalTarget(String(tracker.goal?.target ?? 100));
    setGoalUnit(tracker.goal?.unit ?? "problems");
    setDeadline(tracker.goal?.deadline?.slice(0, 10) ?? "");

    setError("");
  }, [tracker]);

  if (!isOpen) return null;

  const handleGoalTypeChange = (type: GoalType) => {
    setGoalType(type);
    setGoalUnit(type === "duration" ? "days" : "problems");
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Tracker name is required.");
      return;
    }

    if (goalEnabled) {
      const target = Number(goalTarget);

      if (!Number.isInteger(target) || target < 1) {
        setError("Goal target must be a positive whole number.");
        return;
      }

      if (!goalUnit.trim()) {
        setError("Please enter a goal unit.");
        return;
      }
    }

    setIsSaving(true);

    try {
      await updateTracker({
        trackerId: tracker._id,
        input: {
          name: name.trim(),
          description: description.trim(),
          color,

          goal: goalEnabled
            ? {
                type: goalType,
                target: Number(goalTarget),
                unit: goalUnit.trim(),
                startDate:
                  tracker.goal?.startDate ?? getToday(),
                ...(deadline && { deadline }),
              }
            : null,
        },
      });

      showToast("Tracker updated successfully.");
      onClose();
    } catch {
      setError("Unable to update tracker. Please try again.");
      showToast("Unable to update tracker.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-zinc-800 bg-[#111113] p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-zinc-100">
              Edit tracker
            </h2>

            <p className="mt-1 text-sm text-zinc-500">
              Update your tracker details.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="rounded-lg p-2 text-zinc-500 transition hover:bg-zinc-800 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Tracker name */}
          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Tracker name
            </label>

            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={50}
              required
              placeholder="e.g. DSA Practice"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-white outline-none focus:border-sky-500"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Description
            </label>

            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={200}
              rows={3}
              placeholder="What are you tracking?"
              className="w-full resize-none rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-white outline-none focus:border-sky-500"
            />
          </div>

          {/* Color */}
          <div>
            <label className="mb-3 block text-sm text-zinc-300">
              Tracker color
            </label>

            <div className="flex gap-3">
              {colors.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setColor(item)}
                  aria-label={`Select ${item}`}
                  aria-pressed={color === item}
                  className={`h-8 w-8 rounded-full ${colorClasses[item]} transition ${
                    color === item
                      ? "ring-2 ring-white ring-offset-2 ring-offset-[#111113]"
                      : "opacity-60 hover:opacity-100"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Goal setup */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50">
            <button
              type="button"
              onClick={() => setGoalEnabled((previous) => !previous)}
              className="flex w-full items-center justify-between p-4 text-left"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-sky-500/10 p-2 text-sky-400">
                  <Target size={19} />
                </div>

                <div>
                  <p className="text-sm font-medium text-zinc-100">
                    Goal settings
                  </p>

                  <p className="text-xs text-zinc-500">
                    {goalEnabled
                      ? "Goal is enabled"
                      : "No goal configured"}
                  </p>
                </div>
              </div>

              {goalEnabled ? (
                <ChevronUp size={18} className="text-zinc-400" />
              ) : (
                <ChevronDown size={18} className="text-zinc-400" />
              )}
            </button>

            {goalEnabled && (
              <div className="space-y-4 border-t border-zinc-800 p-4">
                {/* Goal type */}
                <div>
                  <label className="mb-2 block text-sm text-zinc-400">
                    Goal type
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleGoalTypeChange("quantity")
                      }
                      className={`rounded-lg border px-3 py-2.5 text-sm transition ${
                        goalType === "quantity"
                          ? "border-sky-500 bg-sky-500/10 text-sky-400"
                          : "border-zinc-700 text-zinc-400 hover:border-zinc-500"
                      }`}
                    >
                      Quantity
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleGoalTypeChange("duration")
                      }
                      className={`rounded-lg border px-3 py-2.5 text-sm transition ${
                        goalType === "duration"
                          ? "border-sky-500 bg-sky-500/10 text-sky-400"
                          : "border-zinc-700 text-zinc-400 hover:border-zinc-500"
                      }`}
                    >
                      Duration
                    </button>
                  </div>
                </div>

                {/* Target */}
                <div>
                  <label className="mb-2 block text-sm text-zinc-400">
                    Target
                  </label>

                  <input
                    type="number"
                    required
                    min={1}
                    step={1}
                    value={goalTarget}
                    onChange={(event) =>
                      setGoalTarget(event.target.value)
                    }
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-white outline-none focus:border-sky-500"
                  />
                </div>

                {/* Unit */}
                <div>
                  <label className="mb-2 block text-sm text-zinc-400">
                    Unit
                  </label>

                  <input
                    required
                    disabled={goalType === "duration"}
                    maxLength={30}
                    value={goalUnit}
                    onChange={(event) =>
                      setGoalUnit(event.target.value)
                    }
                    placeholder="e.g. problems, books"
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-white outline-none focus:border-sky-500 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>

                {/* Deadline */}
                <div>
                  <label className="mb-2 block text-sm text-zinc-400">
                    Deadline
                    <span className="ml-1 text-zinc-600">
                      (optional)
                    </span>
                  </label>

                  <input
                    type="date"
                    min={getToday()}
                    value={deadline}
                    onChange={(event) =>
                      setDeadline(event.target.value)
                    }
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-300 outline-none focus:border-sky-500"
                  />
                </div>

                {/* Remove goal */}
                <button
                  type="button"
                  onClick={() => {
                    setGoalEnabled(false);
                    setDeadline("");
                  }}
                  className="inline-flex items-center gap-2 text-xs font-medium text-red-400 transition hover:text-red-300"
                >
                  <Trash2 size={14} />
                  Remove goal
                </button>
              </div>
            )}
          </div>

          {error && (
            <p className="text-sm text-red-400">{error}</p>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-lg border border-zinc-700 px-4 py-2.5 text-sm text-zinc-300 transition hover:bg-zinc-800 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving || !name.trim()}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving && (
                <Loader2 size={15} className="animate-spin" />
              )}

              Save changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditTracker;