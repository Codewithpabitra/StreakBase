import { useEffect, useState } from "react";
import { Activity } from "lucide-react";
import type { Tracker } from "../types/tracker.types";
import TrackerActivity from "./TrackerActivity";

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

  if (!trackers.length) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-700 p-10 text-center">
        <Activity className="mx-auto text-zinc-500" size={28} />
        <h3 className="mt-4 font-medium text-zinc-200">No active trackers</h3>
        <p className="mt-2 text-sm text-zinc-500">
          Create or activate a tracker to start tracking progress.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {trackers.map((tracker) => (
          <button
            key={tracker._id}
            onClick={() => setSelectedTrackerId(tracker._id)}
            className={`rounded-lg border px-4 py-2 text-sm transition ${
              selectedTrackerId === tracker._id
                ? "border-sky-500 bg-sky-500/10 text-sky-400"
                : "border-zinc-800 text-zinc-400 hover:border-zinc-600"
            }`}
          >
            {tracker.name}
          </button>
        ))}
      </div>

      {selectedTracker && (
        <>
          <div>
            <h2 className="text-xl font-semibold text-zinc-100">
              {selectedTracker.name}
            </h2>
            {selectedTracker.description && (
              <p className="mt-1 text-sm text-zinc-500">
                {selectedTracker.description}
              </p>
            )}
          </div>

          <TrackerActivity trackerId={selectedTracker._id} />
        </>
      )}
    </div>
  );
};

export default TrackerWorkspace;