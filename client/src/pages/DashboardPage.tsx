import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Plus, Activity } from "lucide-react";

import { useAuth } from "../hooks/use-auth";
import { useTrackers } from "../hooks/use-trackers";
import { useToast } from "../context/ToastContext";

import CreateTracker from "../components/CreateTracker";
import TrackerCard from "../components/TrackerCard";
import TrackerWorkspace from "../components/TrackerWorkspace";

const DashboardPage = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { trackers, isLoading } = useTrackers();
  const { showToast } = useToast();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const activeTrackers = trackers.filter(
    (tracker) => tracker.isActive,
  );

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logout();
      navigate("/login", { replace: true });
    } catch {
      showToast("Unable to log out. Please try again.", "error");
      setIsLoggingOut(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-100">
      <header className="border-b border-zinc-800">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-2">
            <img className="h-8 w-8 rounded-lg" src="/images/logo.png" />
            <span className="text-lg font-bold tracking-tight">
              StreakBase
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-zinc-400 sm:block">
              {user?.name}
            </span>

            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="flex items-center gap-2 rounded-lg border border-zinc-800 px-3 py-2 text-sm text-zinc-400 hover:text-white disabled:opacity-50"
            >
              <LogOut size={16} />
              {isLoggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-8 px-5 py-10">
        <section className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-sky-400">YOUR PROGRESS</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              Welcome back, {user?.name?.split(" ")[0] ?? "there"}.
            </h1>
            <p className="mt-2 text-sm text-zinc-500">
              Small steps. Consistent progress.
            </p>
          </div>

          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-sky-400"
          >
            <Plus size={18} />
            New tracker
          </button>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Your trackers</h2>
            <span className="text-sm text-zinc-500">
              {activeTrackers.length} active
            </span>
          </div>

          {isLoading ? (
            <div className="h-32 animate-pulse rounded-xl bg-zinc-900" />
          ) : trackers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-700 p-8 text-center">
              <p className="text-zinc-300">No trackers created yet.</p>
              <p className="mt-2 text-sm text-zinc-500">
                Create your first tracker to get started.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {trackers.map((tracker) => (
                <TrackerCard key={tracker._id} tracker={tracker} />
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Activity workspace</h2>

          {isLoading ? (
            <div className="h-64 animate-pulse rounded-xl bg-zinc-900" />
          ) : (
            <TrackerWorkspace trackers={activeTrackers} />
          )}
        </section>
      </div>

      <CreateTracker
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
      />
    </main>
  );
};

export default DashboardPage;