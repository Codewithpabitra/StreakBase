import { useEffect, useState, useSyncExternalStore } from "react";
import { notifyManager, onlineManager, useIsFetching, useIsMutating, useQueryClient } from "@tanstack/react-query";

const NetworkStatus = () => {
  const client = useQueryClient();
  const busy = useIsFetching() + useIsMutating() > 0;
  const [slow, setSlow] = useState(false);

  const online = useSyncExternalStore(
    (cb) => onlineManager.subscribe(cb),
    () => onlineManager.isOnline(),
  );

  // A request failed without any reply from the server
  const failed = useSyncExternalStore(
    (cb) => client.getQueryCache().subscribe(notifyManager.batchCalls(cb)),
    () => client.getQueryCache().findAll({ type: "active" }).some((q) => {
      const e = q.state.error as (Error & { code?: string }) | null;
      return q.state.status === "error" && (e?.code === "ERR_NETWORK" || e instanceof TypeError);
    }),
  );

  useEffect(() => {
    if (!busy) return;
    const timer = window.setTimeout(() => setSlow(true), 6000);
    return () => {
      window.clearTimeout(timer);
      setSlow(false);
    };
  }, [busy]);

  const message = !online
    ? "You're offline. Check your connection."
    : failed
      ? "Couldn't reach StreakBase."
      : slow
        ? "This is taking longer than usual. Your network may be slow…"
        : "";

  if (!message) return null;

  return (
    <div role="status" className="fixed left-1/2 top-3 z-200 flex w-[92%] max-w-md -translate-x-1/2 items-center gap-3 rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-800 shadow-xl">
      <span>{online && !failed ? "🐢" : "📡"}</span>
      <p className="flex-1">{message}</p>
      {(!online || failed) && (
        <button
          onClick={() => online ? void client.refetchQueries({ type: "active" }) : window.location.reload()}
          className="font-semibold text-blue-600"
        >
          Retry
        </button>
      )}
    </div>
  );
};

export default NetworkStatus;