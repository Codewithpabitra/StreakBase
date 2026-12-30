import { useState } from "react";
import {
  ArrowLeft,
  Settings,
  UserRound,
  Shield,
  LogOut,
  Trash2,
  ChevronRight,
  Loader2,
  X,
  AlertTriangle,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../hooks/use-auth";

const DELETE_CONFIRMATION = "delete-account";

const SettingsPage = () => {
  const {
    user,
    logout,
    deleteAccount,
    isLoading,
    isDeletingAccount,
  } = useAuth();

  const navigate = useNavigate();

  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [confirmationText, setConfirmationText] = useState("");

  const [deleteError, setDeleteError] = useState("");

  const firstName = user?.name?.trim().split(" ")[0] || "User";

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const closeDeleteModal = () => {
    if (isDeletingAccount) return;

    setIsDeleteModalOpen(false);
    setConfirmationText("");
    setDeleteError("");
  };

  const handleDeleteAccount = async () => {
    if (
      confirmationText !== DELETE_CONFIRMATION ||
      isDeletingAccount
    ) {
      return;
    }

    try {
      setDeleteError("");

      await deleteAccount(confirmationText);

      setIsDeleteModalOpen(false);
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Account deletion failed:", error);

      setDeleteError(
        "Account deletion could not be completed. Please try again.",
      );
    }
  };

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

            <span className="text-lg font-bold tracking-tight">
              StreakBase
            </span>
          </Link>

          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 px-3 py-2 text-sm text-zinc-400 transition hover:border-zinc-700 hover:bg-zinc-900 hover:text-zinc-100"
          >
            <ArrowLeft size={15} />
            <span>Dashboard</span>
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:py-10">
        {/* Page heading */}
        <section className="mb-9">
          <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-sky-400">
            <Settings size={14} />
            Workspace
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Settings
          </h1>

          <p className="mt-2 text-sm text-zinc-500">
            Manage your profile and account preferences.
          </p>
        </section>

        <div className="max-w-3xl space-y-9">
          {/* Profile */}
          <section>
            <div className="mb-4 flex items-center gap-2">
              <UserRound size={16} className="text-zinc-500" />
              <h2 className="text-base font-semibold">Profile</h2>
            </div>

            <div className="overflow-hidden rounded-xl border border-zinc-800 bg-[#111113]">
              <div className="flex items-center gap-4 border-b border-zinc-800 px-5 py-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-lg font-semibold text-sky-400">
                  {firstName.charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-zinc-100">
                    {user?.name || "User"}
                  </h3>

                  <p className="mt-1 truncate text-xs text-zinc-500">
                    {user?.email || "Loading email..."}
                  </p>
                </div>
              </div>

              <div className="divide-y divide-zinc-800/80">
                <div className="flex items-center justify-between gap-4 px-5 py-4">
                  <span className="text-sm text-zinc-500">Full name</span>

                  <span className="text-sm font-medium text-zinc-300">
                    {user?.name || "—"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 px-5 py-4">
                  <span className="text-sm text-zinc-500">
                    Email address
                  </span>

                  <span className="max-w-[65%] truncate text-right text-sm font-medium text-zinc-300">
                    {user?.email || "—"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 px-5 py-4">
                  <span className="text-sm text-zinc-500">
                    Email verification
                  </span>

                  <span
                    className={`text-xs font-medium ${
                      user?.isEmailVerified
                        ? "text-sky-400"
                        : "text-zinc-500"
                    }`}
                  >
                    {user?.isEmailVerified
                      ? "Verified"
                      : "Not verified"}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Account */}
          <section>
            <div className="mb-4 flex items-center gap-2">
              <Shield size={16} className="text-zinc-500" />
              <h2 className="text-base font-semibold">Account</h2>
            </div>

            <div className="overflow-hidden rounded-xl border border-zinc-800 bg-[#111113]">
              <button
                type="button"
                onClick={() => setIsLogoutModalOpen(true)}
                disabled={isLoading}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-zinc-900/70 disabled:opacity-60"
              >
                <div className="flex items-center gap-3">
                  <LogOut size={17} className="text-zinc-400" />

                  <div>
                    <p className="text-sm font-medium text-zinc-200">
                      Sign out
                    </p>

                    <p className="mt-1 text-xs text-zinc-500">
                      Sign out of your StreakBase account.
                    </p>
                  </div>
                </div>

                <ChevronRight size={17} className="text-zinc-600" />
              </button>
            </div>
          </section>

          {/* Danger zone */}
          <section>
            <div className="mb-4 flex items-center gap-2">
              <Trash2 size={16} className="text-red-400/80" />
              <h2 className="text-base font-semibold">Danger zone</h2>
            </div>

            <div className="rounded-xl border border-red-900/40 bg-[#111113] px-5 py-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-sm font-medium text-zinc-200">
                    Delete account
                  </h3>

                  <p className="mt-1 max-w-md text-xs leading-5 text-zinc-500">
                    Permanently delete your account and all associated
                    data. This action cannot be undone.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setConfirmationText("");
                    setDeleteError("");
                    setIsDeleteModalOpen(true);
                  }}
                  disabled={isLoading}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-red-900/50 px-3.5 py-2 text-xs font-medium text-red-400 transition hover:border-red-700 hover:bg-red-950/30 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 size={14} />
                  Delete account
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="mt-12 flex max-w-3xl flex-col justify-between gap-2 border-t border-zinc-800/70 py-5 text-xs text-zinc-600 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} StreakBase. Built for consistency.
          </p>

          <p>Progress over perfection.</p>
        </footer>
      </div>

      {/* Sign out confirmation modal */}
      {isLogoutModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !isLoggingOut
            ) {
              setIsLogoutModalOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#111113] p-6 shadow-2xl shadow-black/40"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900">
                <LogOut size={19} className="text-zinc-300" />
              </div>

              <button
                type="button"
                onClick={() => setIsLogoutModalOpen(false)}
                disabled={isLoggingOut}
                aria-label="Close modal"
                className="rounded-lg p-2 text-zinc-500 transition hover:bg-zinc-800 hover:text-zinc-200 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <h2
              id="logout-title"
              className="mt-5 text-lg font-semibold tracking-tight text-zinc-100"
            >
              Sign out of StreakBase?
            </h2>

            <p className="mt-2 text-sm leading-6 text-zinc-500">
              Are you sure you want to sign out? You'll need to log in
              again to access your trackers and progress.
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={() => setIsLogoutModalOpen(false)}
                className="rounded-lg border border-zinc-800 px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-zinc-900 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoggingOut ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Signing out...
                  </>
                ) : (
                  <>
                    <LogOut size={15} />
                    Sign out
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Permanent account deletion modal */}
      {isDeleteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 px-4 py-8 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !isDeletingAccount
            ) {
              closeDeleteModal();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            aria-describedby="delete-description"
            className="my-auto w-full max-w-md rounded-2xl border border-red-900/40 bg-[#111113] p-6 shadow-2xl shadow-black/50"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-900/50 bg-red-950/30">
                <AlertTriangle size={20} className="text-red-400" />
              </div>

              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={isDeletingAccount}
                aria-label="Close deletion confirmation"
                className="rounded-lg p-2 text-zinc-500 transition hover:bg-zinc-800 hover:text-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <h2
              id="delete-title"
              className="mt-5 text-lg font-semibold tracking-tight text-zinc-100"
            >
              Permanently delete your account?
            </h2>

            <div
              id="delete-description"
              className="mt-3 space-y-3 text-sm leading-6 text-zinc-400"
            >
              <p>
                This action is <span className="font-semibold text-red-400">permanent</span>.
                Your account and all associated data will be deleted.
              </p>

              <p className="text-zinc-500">
                This includes:
              </p>

              <ul className="list-inside list-disc space-y-1 text-zinc-400">
                <li>Your profile and account information</li>
                <li>All your trackers</li>
                <li>All daily tasks and completion records</li>
                <li>Contribution history and heatmaps</li>
                <li>Streaks and historical progress</li>
              </ul>

              <p className="font-medium text-red-400">
                You cannot recover this information after deletion.
              </p>
            </div>

            <div className="mt-6">
              <label
                htmlFor="delete-confirmation"
                className="mb-2 block text-xs font-medium text-zinc-300"
              >
                Type{" "}
                <span className="font-mono text-red-400">
                  delete-account
                </span>{" "}
                to confirm.
              </label>

              <input
                id="delete-confirmation"
                type="text"
                value={confirmationText}
                onChange={(event) => {
                  setConfirmationText(event.target.value);
                  setDeleteError("");
                }}
                placeholder="delete-account"
                autoComplete="off"
                spellCheck={false}
                disabled={isDeletingAccount}
                className="w-full rounded-lg border border-zinc-700 bg-[#09090b] px-3.5 py-3 font-mono text-sm text-zinc-100 outline-none transition placeholder:text-zinc-700 focus:border-red-500 focus:ring-1 focus:ring-red-500/30 disabled:opacity-50"
              />

              {deleteError && (
                <p className="mt-2 text-xs text-red-400" role="alert">
                  {deleteError}
                </p>
              )}
            </div>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isDeletingAccount}
                onClick={closeDeleteModal}
                className="rounded-lg border border-zinc-800 px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={
                  confirmationText !== DELETE_CONFIRMATION ||
                  isDeletingAccount
                }
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isDeletingAccount ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Deleting account...
                  </>
                ) : (
                  <>
                    <Trash2 size={15} />
                    Delete permanently
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default SettingsPage;