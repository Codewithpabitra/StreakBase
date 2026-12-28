import { useState } from "react";
import { X } from "lucide-react";
import { useTrackers } from "../hooks/use-trackers";
import { useToast } from "../context/ToastContext";
import type { TrackerColor } from "../types/tracker.types";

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

const CreateTracker = ({ isOpen, onClose }: CreateTrackerProps) => {
  const { createTracker, isCreating } = useTrackers();
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState<TrackerColor>("blue");
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    try {
      await createTracker({
        name: name.trim(),
        description: description.trim(),
        color,
      });

      setName("");
      setDescription("");
      setColor("blue");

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
        className="w-full max-w-md space-y-5 rounded-2xl border border-zinc-800 bg-[#111113] p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Create tracker</h2>

          <button type="button" onClick={onClose}>
            <X size={20} className="text-zinc-400" />
          </button>
        </div>

        <div>
          <label className="mb-2 block text-sm text-zinc-400">
            Tracker name
          </label>

          <input
            required
            maxLength={40}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. GATE Preparation"
            className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm outline-none focus:border-sky-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-zinc-400">
            Description
          </label>

          <textarea
            maxLength={150}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="What are you tracking?"
            rows={3}
            className="w-full resize-none rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm outline-none focus:border-sky-500"
          />
        </div>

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

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={isCreating || !name.trim()}
          className="w-full rounded-lg bg-sky-500 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-sky-400 disabled:opacity-50"
        >
          {isCreating ? "Creating..." : "Create tracker"}
        </button>
      </form>
    </div>
  );
};

export default CreateTracker;