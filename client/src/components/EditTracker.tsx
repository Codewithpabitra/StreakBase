
import { useEffect, useState } from "react";
import { Loader2, X } from "lucide-react";
import { useTrackers } from "../hooks/use-trackers";
import { useToast } from "../context/ToastContext";
import type { Tracker, TrackerColor } from "../types/tracker.types";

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
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setName(tracker.name);
    setDescription(tracker.description ?? "");
    setColor(tracker.color);
    setError("");
  }, [tracker]);

  if (!isOpen) return null;

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Tracker name is required.");
      return;
    }

    setIsSaving(true);

    try {
      await updateTracker({
        trackerId: tracker._id,
        input: {
          name: name.trim(),
          description: description.trim(),
          color,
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
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#111113] p-6 shadow-2xl">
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
          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Tracker name
            </label>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={40}
              required
              placeholder="e.g. DSA Practice"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-white outline-none focus:border-sky-500"
            />
          </div>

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

          {error && (
            <p className="text-sm text-red-400">{error}</p>
          )}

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