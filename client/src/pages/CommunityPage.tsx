import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Send, UserRound } from "lucide-react";
import PostFeed, { useAction } from "../components/PostFeed";
import { primary } from "../components/UserName";
import { community } from "../services/community.service";
import TypingTextarea from "../components/TypingTextarea";

const nav =
  "inline-flex items-center gap-2 text-sm font-semibold text-zinc-600 transition hover:text-black";

const CommunityPage = () => {
  const [text, setText] = useState("");
  const [scope, setScope] = useState("all");
  const action = useAction();
  const { data, isPending, isError } = useQuery({
    queryKey: ["community", "me"],
    queryFn: () => community<{ joined: boolean }>("get", "/me"),
  });

  return (
    <main className="min-h-screen bg-white text-[#171717]">
      <header className="sticky top-0 z-40 border-b border-zinc-100 bg-white/90 backdrop-blur-xl">
        <nav className="mx-auto flex h-16 max-w-3xl items-center justify-between px-5">
          <Link to="/dashboard" className={nav}>
            <ArrowLeft size={18} /> Dashboard
          </Link>
          <img
            src="/images/logo.png"
            alt="StreakBase"
            className="h-9 w-9 rounded-lg"
          />
          {data?.joined ? (
            <Link to="/community/u/me" className={nav}>
              <UserRound size={18} /> Profile
            </Link>
          ) : (
            <span className="w-16" />
          )}
        </nav>
      </header>

      <section className="border-b border-zinc-100 bg-[#fafafa] px-5 py-12 text-center">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
          Community
        </span>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">
          Grow <span className="text-blue-600">together.</span>
        </h1>
        <p className="mt-3 text-sm text-zinc-500">
          Share your wins, problems, struggles and inspire someone to show up.
        </p>
      </section>

      <div className="mx-auto max-w-2xl space-y-5 px-4 py-8">
        {isPending ? (
          <Loader2 className="mx-auto animate-spin text-blue-600" size={32} />
        ) : isError ? (
          <p className="text-center text-sm text-zinc-500">
            Couldn't load. Please refresh.
          </p>
        ) : !data.joined ? (
          <div className="rounded-3xl border border-zinc-200 p-8 text-center shadow-xl shadow-zinc-900/5">
            <p className="text-sm leading-7 text-zinc-500">
              Joining shows your name, streaks and activity graph to other
              members. Your email, notes and memories stay private.
            </p>
            <button
              disabled={action.isPending}
              onClick={() => action.mutate(["post", "/join"])}
              className={`${primary} mt-5`}
            >
              {action.isPending && (
                <Loader2 size={16} className="animate-spin" />
              )}
              {action.isPending ? "Joining…" : "Join the community"}
            </button>
          </div>
        ) : (
          <>
            <div className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-xl shadow-zinc-900/5">
              <TypingTextarea
                value={text}
                maxLength={1000}
                rows={3}
                onChange={(e) => setText(e.target.value)}
                disabled={action.isPending}
                aria-label="New post"
                className="w-full resize-none rounded-2xl bg-[#fafafa] p-4 text-sm leading-7 outline-none focus:ring-4 focus:ring-blue-100"
              />
              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-zinc-400">
                  {text.length}/1000
                </span>
                <button
                  disabled={!text.trim() || action.isPending}
                  className={primary}
                  onClick={() =>
                    action.mutate(["post", "/posts", { text }], {
                      onSuccess: () => setText(""),
                    })
                  }
                >
                  {action.isPending ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Send size={15} />
                  )}
                  {action.isPending ? "Posting…" : "Post"}
                </button>
              </div>
            </div>

            <div className="flex justify-center gap-2">
              {[
                ["all", "Everyone"],
                ["following", "Following"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setScope(value)}
                  className={`rounded-xl px-5 py-2 text-sm font-semibold transition ${scope === value ? "bg-[#111827] text-white" : "text-zinc-500 hover:text-black"}`}
                >
                  {label}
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
