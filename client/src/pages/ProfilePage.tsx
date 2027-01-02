import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CalendarDays, Flame, Loader2, Trophy } from "lucide-react";
import PostFeed, { useAction } from "../components/PostFeed";
import { Avatar, primary } from "../components/UserName";
import { community } from "../services/community.service";

type Profile = {
  id: string;
  name: string;
  avatarUrl?: string | null;
  isMe: boolean;
  isFollowing: boolean;
  joinedAt: string;
  followers: number;
  following: number;
  currentStreak: number;
  longestStreak: number;
  activeDays: number;
  graph: { date: string; count: number }[];
  trackers: { id: string; name: string; isPublic: boolean }[];
};

const shades = [
  "bg-zinc-100",
  "bg-blue-200",
  "bg-blue-300",
  "bg-blue-500",
  "bg-blue-700",
];
const card = "rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm";

const ProfilePage = () => {
  const { id = "me" } = useParams();
  const following = useAction();
  const sharing = useAction();
  const { data: p, isError } = useQuery({
    queryKey: ["community", "user", id],
    queryFn: () => community<Profile>("get", `/users/${id}`),
    retry: false,
  });

  return (
    <main className="min-h-screen bg-white text-[#171717]">
      <header className="sticky top-0 z-40 border-b border-zinc-100 bg-white/90 backdrop-blur-xl">
        <nav className="mx-auto flex h-16 max-w-3xl items-center justify-between px-5">
          <Link
            to="/community"
            className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-600 hover:text-black"
          >
            <ArrowLeft size={18} /> Community
          </Link>
          <img
            src="/images/logo.png"
            alt="StreakBase"
            className="h-9 w-9 rounded-lg"
          />
        </nav>
      </header>

      <div className="mx-auto max-w-2xl space-y-5 px-4 py-8">
        {!p ? (
          isError ? (
            <p className="text-center text-sm text-zinc-500">
              Profile unavailable. Have you joined the community?
            </p>
          ) : (
            <div className="space-y-4" aria-label="Loading profile">
              {["h-44", "h-28", "h-40"].map((h) => (
                <div
                  key={h}
                  className={`${h} animate-pulse rounded-3xl bg-zinc-100`}
                />
              ))}
            </div>
          )
        ) : (
          <>
            <section className="overflow-hidden rounded-3xl border border-zinc-200 shadow-xl shadow-zinc-900/5">
              <div className="h-24 bg-[url('/images/hero-window.jpeg')] bg-cover bg-center" />
              <div className="px-6 pb-6 text-center">
                <div className="relative mx-auto -mt-10 w-fit rounded-3xl border-4 border-white bg-white">
                  <Avatar
                    name={p.name}
                    src={p.avatarUrl}
                    className="h-20 w-20 text-3xl"
                  />
                </div>
                <h1 className="mt-3 wrap-break-word text-2xl font-bold tracking-tight">
                  {p.name}
                </h1>
                <p className="text-xs text-zinc-400">
                  Joined{" "}
                  {new Date(p.joinedAt).toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  })}
                </p>
                <p className="mt-3 text-sm text-zinc-500">
                  <b className="text-zinc-900">{p.followers}</b> followers ·{" "}
                  <b className="text-zinc-900">{p.following}</b> following
                </p>
                {!p.isMe && (
                  <button
                    disabled={following.isPending}
                    onClick={() =>
                      following.mutate([
                        p.isFollowing ? "delete" : "put",
                        `/users/${p.id}/follow`,
                      ])
                    }
                    className={`${primary} mt-4 min-w-32`}
                  >
                    {following.isPending ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : p.isFollowing ? (
                      "Unfollow"
                    ) : (
                      "Follow"
                    )}
                  </button>
                )}
              </div>
            </section>

            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                {
                  label: "Current streak",
                  value: p.currentStreak,
                  Icon: Flame,
                  color: "bg-[#fff5ed] text-orange-600",
                },
                {
                  label: "Longest streak",
                  value: p.longestStreak,
                  Icon: Trophy,
                  color: "bg-[#f7f2ff] text-violet-600",
                },
                {
                  label: "Active days",
                  value: p.activeDays,
                  Icon: CalendarDays,
                  color: "bg-[#f0f9f3] text-emerald-600",
                },
              ].map(({ label, value, Icon, color }) => (
                <div
                  key={label}
                  className="rounded-3xl border border-zinc-200 p-4 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-zinc-900/5"
                >
                  <span
                    className={`mx-auto flex h-10 w-10 items-center justify-center rounded-2xl ${color}`}
                  >
                    <Icon size={20} />
                  </span>
                  <p className="mt-2 text-3xl font-bold">{value}</p>
                  <p className="text-xs text-zinc-500">{label}</p>
                </div>
              ))}
            </div>

            <section className={card}>
              <h2 className="font-bold">The journey</h2>
              <p className="mb-4 text-xs text-zinc-500">
                Last 18 weeks of showing up
              </p>
              <div className="overflow-x-auto">
                <div className="mx-auto grid w-max grid-flow-col grid-rows-7 gap-1">
                  {p.graph.map((d) => (
                    <div
                      key={d.date}
                      title={`${d.date}: ${d.count} tasks`}
                      className={`h-3.5 w-3.5 rounded-sm 
                        transition
                        hover:scale-115 ${shades[Math.min(d.count, 4)]}`}
                    />
                  ))}
                </div>
              </div>
            </section>

            {p.trackers.length > 0 && (
              <section className={card}>
                <h2 className="font-bold">
                  {p.isMe ? "Choose trackers to show" : "Working on"}
                </h2>
                {p.isMe && (
                  <p className="text-xs text-zinc-500">
                    Only checked trackers are visible to others.
                  </p>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  {p.trackers.map((t) => (
                    <label
                      key={t.id}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm ${p.isMe ? "cursor-pointer" : ""} ${t.isPublic ? "border-blue-200 bg-blue-50 text-blue-700" : "border-zinc-200 text-zinc-600"}`}
                    >
                      {p.isMe && (
                        <input
                          type="checkbox"
                          checked={t.isPublic}
                          disabled={sharing.isPending}
                          className="accent-blue-600"
                          onChange={(e) =>
                            sharing.mutate([
                              "put",
                              `/trackers/${t.id}/sharing`,
                              { isPublic: e.target.checked },
                            ])
                          }
                        />
                      )}
                      {t.name}
                      {sharing.isPending &&
                        sharing.variables?.[1].includes(t.id) && (
                          <Loader2 size={14} className="animate-spin" />
                        )}
                    </label>
                  ))}
                </div>
              </section>
            )}

            <h2 className="pt-3 text-lg font-bold">
              {p.isMe ? "Your posts" : "Posts"}
            </h2>
            <PostFeed params={{ author: p.id }} />
          </>
        )}
      </div>
    </main>
  );
};

export default ProfilePage;
