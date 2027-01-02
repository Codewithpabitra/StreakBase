import { useState } from "react";
import {
  Plus,
  Settings,
  CalendarDays,
  Sparkles,
  ChartLine,
  Images,
  Users,
  Camera,
} from "lucide-react";

import { Link } from "react-router-dom";

import { useAuth } from "../hooks/use-auth";
import { useTrackers } from "../hooks/use-trackers";

import CreateTracker from "../components/CreateTracker";
import TrackerCard from "../components/TrackerCard";
import TrackerWorkspace from "../components/TrackerWorkspace";
import { Avatar } from "../components/UserName";

const DashboardPage = () => {
  const { user } = useAuth();
  const { trackers, isLoading } = useTrackers();

  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const activeTrackers = trackers.filter((tracker) => tracker.isActive);

  const firstName = user?.name?.trim().split(" ")[0] || "there";

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-100">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#09090b]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <img
              className="h-8 w-8 rounded-lg"
              src="/images/logo.png"
              alt="StreakBase logo"
            />
            <span className="text-lg font-bold tracking-tight">StreakBase</span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/memories"
              aria-label="Memories"
              title="Memories"
              className="rounded-lg border border-zinc-800 p-2.5 text-zinc-400 transition hover:border-zinc-700 hover:bg-zinc-900 hover:text-pink-400"
            >
              <Images size={17} />
            </Link>
            <Link
              to="/community"
              aria-label="Community"
              title="Community"
              className="rounded-lg border border-zinc-800 p-2.5 text-zinc-400 hover:text-emerald-400"
            >
              <Users size={17} />
            </Link>

            <Link
              to="/insights"
              aria-label="Insights"
              title="Insights"
              className="rounded-lg border border-zinc-800 p-2.5 text-zinc-400 transition hover:border-zinc-700 hover:bg-zinc-900 hover:text-sky-400"
            >
              <ChartLine size={17} />
            </Link>
            <Link
              to="/settings"
              aria-label="Settings"
              title="Settings"
              className="rounded-lg border border-zinc-800 p-2.5 text-zinc-400 transition hover:border-zinc-700 hover:bg-zinc-900 hover:text-zinc-100"
            >
              <Settings size={17} />
            </Link>

            <div className="hidden h-8 w-px bg-zinc-800 sm:block" />

            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-zinc-200">
                {user?.name || "User"}
              </p>
              <p className="text-xs text-zinc-500">Your workspace</p>
            </div>

            <Link
              to="/settings"
              aria-label="Change profile photo"
              title="Change profile photo"
              className="relative shrink-0"
            >
              <Avatar
                name={firstName}
                src={user?.avatarUrl}
                className="h-9 w-9 text-sm"
              />
              <span className="absolute -bottom-1 -right-1 rounded-full border-2 border-[#09090b] bg-sky-500 p-0.5 text-white">
                <Camera size={10} />
              </span>
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-10 px-5 py-8 sm:py-10">
        {/* Welcome section */}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-sky-400">
              <Sparkles size={14} />
              Your progress
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
              Welcome back, {firstName}.
            </h1>

            <p className="mt-2 text-sm text-zinc-500">
              Every step is counted. Consistent progress.
            </p>

            <div className="mt-4 flex items-center gap-2 text-xs text-zinc-500">
              <CalendarDays size={14} />
              {today}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex w-fit items-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-sky-400"
          >
            <Plus size={17} />
            New tracker
          </button>
        </section>

        {/* Trackers */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">
                Your trackers
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Keep the things that matter moving.
              </p>
            </div>

            <span className="text-xs text-zinc-500">
              {activeTrackers.length} active
            </span>
          </div>

          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-44 animate-pulse rounded-xl border border-zinc-800 bg-[#111113]"
                />
              ))}
            </div>
          ) : trackers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-800 bg-[#111113]/50 px-6 py-12 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900">
                <Plus size={20} className="text-zinc-400" />
              </div>

              <h3 className="mt-4 font-semibold text-zinc-200">
                Start your first tracker
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm text-zinc-500">
                Create a tracker for coding, reading, fitness, or anything you
                want to stay consistent with.
              </p>

              <button
                type="button"
                onClick={() => setIsCreateOpen(true)}
                className="mt-5 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-sky-400"
              >
                Create your first tracker
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {trackers.map((tracker) => (
                <TrackerCard key={tracker._id} tracker={tracker} />
              ))}
            </div>
          )}
        </section>

        {/* Activity workspace */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              Your activity
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Visualize your effort and build consistency over time.
            </p>
          </div>

          {isLoading ? (
            <div className="h-64 animate-pulse rounded-xl border border-zinc-800 bg-[#111113]" />
          ) : (
            <TrackerWorkspace trackers={activeTrackers} />
          )}
        </section>

        {/* Footer */}
        <footer className="flex flex-col justify-between gap-2 border-t border-zinc-800/70 py-5 text-xs text-zinc-600 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} StreakBase. Built for consistency.</p>
          <p>Progress over perfection.</p>
        </footer>
      </div>

      <CreateTracker
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
      />
    </main>
  );
};

export default DashboardPage;
