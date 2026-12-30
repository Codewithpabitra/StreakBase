import { useState } from "react";
import { X, Target, ChevronDown, ChevronUp } from "lucide-react";

import { useTrackers } from "../hooks/use-trackers";
import { useToast } from "../context/ToastContext";

import type {
  TrackerColor,
  GoalType,
} from "../types/tracker.types";

interface CreateTrackerProps {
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

const CreateTracker = ({ isOpen, onClose }: CreateTrackerProps) => {
  const { createTracker, isCreating } = useTrackers();
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState<TrackerColor>("blue");

  const [goalEnabled, setGoalEnabled] = useState(false);
  const [goalType, setGoalType] = useState<GoalType>("quantity");
  const [goalTarget, setGoalTarget] = useState("100");
  const [goalUnit, setGoalUnit] = useState("problems");
  const [deadline, setDeadline] = useState("");

  const [error, setError] = useState("");

  if (!isOpen) return null;

  const resetForm = () => {
    setName("");
    setDescription("");
    setColor("blue");

    setGoalEnabled(false);
    setGoalType("quantity");
    setGoalTarget("100");
    setGoalUnit("problems");
    setDeadline("");

    setError("");
  };

  const handleClose = () => {
    if (isCreating) return;

    resetForm();
    onClose();
  };

  const handleGoalTypeChange = (type: GoalType) => {
    setGoalType(type);

    if (type === "duration") {
      setGoalUnit("days");
    } else {
      setGoalUnit("problems");
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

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

    try {
      await createTracker({
        name: name.trim(),
        description: description.trim(),
        color,

        ...(goalEnabled && {
          goal: {
            type: goalType,
            target: Number(goalTarget),
            unit: goalUnit.trim(),
            startDate: getToday(),
            ...(deadline && { deadline }),
          },
        }),
      });

      resetForm();

      showToast("Tracker created successfully.");
      onClose();
    } catch {
      setError("Unable to create tracker. Please try again.");
      showToast("Unable to create tracker.", "error");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-md space-y-5 overflow-y-auto rounded-2xl border border-zinc-800 bg-[#111113] p-6"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Create tracker</h2>

          <button
            type="button"
            onClick={handleClose}
            disabled={isCreating}
            className="text-zinc-400 transition hover:text-white disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tracker name */}
        <div>
          <label className="mb-2 block text-sm text-zinc-400">
            Tracker name
          </label>

          <input
            required
            maxLength={50}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. GATE Preparation"
            className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm outline-none focus:border-sky-500"
          />
        </div>

        {/* Description */}
        <div>
          <label className="mb-2 block text-sm text-zinc-400">
            Description
          </label>

          <textarea
            maxLength={200}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="What are you tracking?"
            rows={3}
            className="w-full resize-none rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm outline-none focus:border-sky-500"
          />
        </div>

        {/* Color */}
        <div>
          <label className="mb-3 block text-sm text-zinc-400">
            Choose color
          </label>

          <div className="flex gap-3">
            {colors.map((item) => (
              <button
                key={item}
                type="button"
                title={item}
                onClick={() => setColor(item)}
                className={`h-7 w-7 rounded-full ${colorClasses[item]} ${
                  color === item
                    ? "ring-2 ring-white ring-offset-2 ring-offset-[#111113]"
                    : ""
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
                  Set a goal
                </p>
                <p className="text-xs text-zinc-500">
                  Give this tracker a measurable target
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
                    onClick={() => handleGoalTypeChange("quantity")}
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
                    onClick={() => handleGoalTypeChange("duration")}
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
                  placeholder="e.g. 100"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm outline-none focus:border-sky-500"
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
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm outline-none focus:border-sky-500 disabled:cursor-not-allowed disabled:opacity-60"
                />

                {goalType === "duration" && (
                  <p className="mt-1 text-xs text-zinc-500">
                    Duration goals are measured in days.
                  </p>
                )}
              </div>

              {/* Deadline */}
              <div>
                <label className="mb-2 block text-sm text-zinc-400">
                  Deadline
                  <span className="ml-1 text-zinc-600">(optional)</span>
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

              {/* Preview */}
              <div className="rounded-lg border border-zinc-800 bg-[#09090b] p-3">
                <p className="mb-1 text-xs text-zinc-500">
                  Goal preview
                </p>

                <p className="text-sm font-medium text-zinc-200">
                  {goalTarget || "0"} {goalUnit || "units"}{" "}
                  {goalType === "quantity" ? "to complete" : "of consistency"}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <p className="text-sm text-red-400">{error}</p>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isCreating || !name.trim()}
          className="w-full rounded-lg bg-sky-500 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-sky-400 disabled:opacity-50"
        >
          {isCreating ? "Creating..." : "Create tracker"}
        </button>
      </form>
    </div>
  );
};

export default CreateTracker;