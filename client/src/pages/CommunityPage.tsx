import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import PostFeed, { useAction } from "../components/PostFeed";
import { community } from "../services/community.service";

const CommunityPage = () => {
  const [text, setText] = useState("");
  const [scope, setScope] = useState("all");
  const action = useAction();
  const { data, isPending, isError } = useQuery({
    queryKey: ["community", "me"],
    queryFn: () => community<{ joined: boolean }>("get", "/me"),
  });

  return (
    <main className="min-h-screen bg-[#09090b] px-4 py-8 text-zinc-100">
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="flex justify-between text-sm text-sky-400">
          <Link to="/dashboard">← Dashboard</Link>
          {data?.joined && <Link to="/community/u/me">My profile</Link>}
        </div>
        <h1 className="text-2xl font-bold">Community 🤝</h1>
        {isPending ? <p>Loading…</p> : isError ? <p>Couldn't load. Please refresh.</p> : !data.joined ? (
          <div className="rounded-2xl border border-zinc-800 p-6 text-center">
            <p className="text-sm text-zinc-400">
              Joining shows your name, streaks and activity graph to other members. Your email, notes and memories stay private.
            </p>
            <button onClick={() => action.mutate(["post", "/join"])} className="mt-4 rounded-lg bg-sky-500 px-5 py-2 text-sm font-semibold text-zinc-950">
              Join the community
            </button>
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-zinc-800 bg-[#111113] p-4">
              <textarea value={text} maxLength={1000} rows={3} onChange={(e) => setText(e.target.value)}
                placeholder="Share a win, a struggle or a thought ✨"
                className="w-full resize-none bg-transparent text-sm text-zinc-100 outline-none" />
              <button disabled={!text.trim() || action.isPending}
                onClick={() => action.mutate(["post", "/posts", { text }], { onSuccess: () => setText("") })}
                className="ml-auto block rounded-lg bg-sky-500 px-4 py-1.5 text-sm font-semibold text-zinc-950 disabled:opacity-50">
                Post
              </button>
            </div>
            <div className="flex gap-2 text-sm">
              {["all", "following"].map((s) => (
                <button key={s} onClick={() => setScope(s)}
                  className={`rounded-full px-4 py-1.5 capitalize ${scope === s ? "bg-zinc-800" : "text-zinc-500"}`}>
                  {s}
                </button>
              ))}
            </div>
            <PostFeed params={{ scope }} />
          </>
        )}
      </div>
    </main>
  );
};

export default CommunityPage;