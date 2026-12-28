
import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { useActivity } from "../hooks/use-activity";
import { useToast } from "../context/ToastContext";

interface DailyActivityPanelProps {
  trackerId: string;
}

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const DailyActivityPanel = ({ trackerId }: DailyActivityPanelProps) => {
  const [selectedDate, setSelectedDate] = useState(getToday());

  const {
    entries,
    isLoading,
    error,
    saveEntry,
    isSaving,
  } = useActivity(trackerId);

  const { showToast } = useToast();

  const existingEntry = entries.find(
    (entry) => entry.date === selectedDate,
  );

  const isCompleted = existingEntry?.completed ?? false;

  const handleToggle = async () => {
    try {
      await saveEntry({
        date: selectedDate,
        completed: !isCompleted,
      });

      showToast(
        !isCompleted
          ? "Activity marked as completed!"
          : "Activity marked as incomplete.",
      );
    } catch {
      showToast("Unable to update activity.", "error");
    }
  };

  return (
    <section className="rounded-xl border border-zinc-800 bg-[#111113] p-5">
      <h3 className="font-semibold text-zinc-100">Daily activity</h3>

      <p className="mt-1 text-sm text-zinc-500">
        Track your progress for a selected day.
      </p>

      {error ? (
        <p className="mt-5 text-sm text-red-400">
          Unable to load activity. Please refresh the page.
        </p>
      ) : (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <input
            type="date"
            value={selectedDate}
            max={getToday()}
            onChange={(event) => setSelectedDate(event.target.value)}
            disabled={isLoading}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 outline-none focus:border-sky-500 disabled:opacity-50"
          />

          <button
            type="button"
            onClick={handleToggle}
            disabled={isLoading || isSaving || !selectedDate}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
              isCompleted
                ? "bg-sky-500/10 text-sky-400 hover:bg-sky-500/20"
                : "bg-sky-500 text-zinc-950 hover:bg-sky-400"
            }`}
          >
            {isSaving ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Check size={16} />
            )}

            {isCompleted ? "Completed" : "Mark as completed"}
          </button>
        </div>
      )}
    </section>
  );
};

export default DailyActivityPanel;