import { useState } from "react";
import {
  Check,
  Loader2,
  Plus,
  Pencil,
  Trash2,
  X,
  Target,
} from "lucide-react";

import { useActivity } from "../hooks/use-activity";
import { useStats } from "../hooks/use-stats";
import { useToast } from "../context/ToastContext";

interface DailyActivityPanelProps {
  trackerId: string;
}

const getToday = () => {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

const DailyActivityPanel = ({
  trackerId,
}: DailyActivityPanelProps) => {
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [newTask, setNewTask] = useState("");
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  const {
    tasks,
    isLoading,
    error,
    createTask,
    updateTask,
    toggleTask,
    deleteTask,
    isCreating,
  } = useActivity(trackerId, selectedDate);

  const { stats } = useStats(trackerId);
  const { showToast } = useToast();

  const completedCount = tasks.filter((task) => task.completed).length;

  const progress =
    tasks.length > 0
      ? Math.round((completedCount / tasks.length) * 100)
      : 0;

  const goalProgress = stats?.goalProgress;

  const isFutureDate = selectedDate > getToday();

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();

    const title = newTask.trim();

    if (!title || isFutureDate) return;

    try {
      await createTask({
        date: selectedDate,
        title,
      });

      setNewTask("");
      showToast("Task added successfully!");
    } catch {
      showToast("Unable to add task.", "error");
    }
  };

  const handleToggle = async (taskId: string) => {
    try {
      await toggleTask(taskId);
    } catch {
      showToast("Unable to update task.", "error");
    }
  };

  const handleDelete = async (taskId: string) => {
    try {
      await deleteTask(taskId);
      showToast("Task deleted successfully.");
    } catch {
      showToast("Unable to delete task.", "error");
    }
  };

  const handleEdit = async (taskId: string) => {
    const title = editingTitle.trim();

    if (!title) return;

    try {
      await updateTask({
        taskId,
        input: { title },
      });

      setEditingTaskId(null);
      setEditingTitle("");
      showToast("Task updated successfully.");
    } catch {
      showToast("Unable to update task.", "error");
    }
  };

  return (
    <section className="rounded-xl border border-zinc-800 bg-[#111113] p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-zinc-100">
            Daily activity
          </h3>

          <p className="mt-1 text-sm text-zinc-500">
            Break your goal into daily tasks.
          </p>
        </div>

        <input
          type="date"
          value={selectedDate}
          max={getToday()}
          onChange={(event) => {
            setSelectedDate(event.target.value);
            setEditingTaskId(null);
          }}
          className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 outline-none focus:border-sky-500"
        />
      </div>

      {goalProgress && (
        <div className="mt-5 rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
          <div className="mb-2 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <Target size={14} className="text-sky-400" />
              Overall goal progress
            </div>

            <span className="text-xs font-semibold text-sky-400">
              {goalProgress.percentage}%
            </span>
          </div>

          <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-sky-500 transition-all"
              style={{
                width: `${goalProgress.percentage}%`,
              }}
            />
          </div>

          <p className="mt-2 text-xs text-zinc-500">
            {goalProgress.current} / {goalProgress.target}{" "}
            {goalProgress.unit}
            {goalProgress.isCompleted && (
              <span className="ml-2 text-sky-400">
                Goal completed!
              </span>
            )}
          </p>
        </div>
      )}

      <form onSubmit={handleCreate} className="mt-5 flex gap-2">
        <input
          type="text"
          value={newTask}
          onChange={(event) => setNewTask(event.target.value)}
          placeholder={
            isFutureDate
              ? "Future tasks are unavailable"
              : "Add a task for this day..."
          }
          maxLength={150}
          disabled={isFutureDate}
          className="min-w-0 flex-1 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-200 outline-none placeholder:text-zinc-600 focus:border-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
        />

        <button
          type="submit"
          disabled={!newTask.trim() || isCreating || isFutureDate}
          className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-zinc-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isCreating ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Plus size={16} />
          )}

          <span className="hidden sm:inline">Add task</span>
        </button>
      </form>

      {tasks.length > 0 && (
        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="text-zinc-400">
              {completedCount} of {tasks.length} completed
            </span>

            <span className="font-medium text-sky-400">
              {progress}%
            </span>
          </div>

          <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-sky-500 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {error ? (
        <p className="mt-5 text-sm text-red-400">
          Unable to load tasks. Please refresh the page.
        </p>
      ) : isLoading ? (
        <div className="flex justify-center py-10">
          <Loader2 size={20} className="animate-spin text-zinc-500" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="mt-5 rounded-lg border border-dashed border-zinc-800 py-9 text-center">
          <p className="text-sm text-zinc-400">
            No tasks for this day.
          </p>

          <p className="mt-1 text-xs text-zinc-600">
            Add your first task to get started.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-2">
          {tasks.map((task) => (
            <div
              key={task._id}
              className="group flex items-center gap-3 rounded-lg border border-zinc-800/80 bg-zinc-900/50 p-3"
            >
              <button
                type="button"
                onClick={() => handleToggle(task._id)}
                aria-label={
                  task.completed ? "Mark incomplete" : "Mark complete"
                }
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                  task.completed
                    ? "border-sky-500 bg-sky-500 text-zinc-950"
                    : "border-zinc-600 text-transparent hover:border-sky-500"
                }`}
              >
                <Check size={13} strokeWidth={3} />
              </button>

              {editingTaskId === task._id ? (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    handleEdit(task._id);
                  }}
                  className="flex min-w-0 flex-1 gap-2"
                >
                  <input
                    autoFocus
                    value={editingTitle}
                    onChange={(event) =>
                      setEditingTitle(event.target.value)
                    }
                    maxLength={150}
                    className="min-w-0 flex-1 rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-sm text-zinc-200 outline-none focus:border-sky-500"
                  />

                  <button
                    type="submit"
                    disabled={!editingTitle.trim()}
                    className="text-sky-400 hover:text-sky-300 disabled:opacity-50"
                    aria-label="Save task"
                  >
                    <Check size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingTaskId(null);
                      setEditingTitle("");
                    }}
                    className="text-zinc-500 hover:text-white"
                    aria-label="Cancel editing"
                  >
                    <X size={17} />
                  </button>
                </form>
              ) : (
                <>
                  <span
                    className={`min-w-0 flex-1 text-sm ${
                      task.completed
                        ? "text-zinc-500 line-through"
                        : "text-zinc-200"
                    }`}
                  >
                    {task.title}
                  </span>

                  <div className="flex items-center gap-2 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTaskId(task._id);
                        setEditingTitle(task.title);
                      }}
                      className="text-zinc-500 transition hover:text-sky-400"
                      aria-label="Edit task"
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(task._id)}
                      className="text-zinc-500 transition hover:text-red-400"
                      aria-label="Delete task"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default DailyActivityPanel;