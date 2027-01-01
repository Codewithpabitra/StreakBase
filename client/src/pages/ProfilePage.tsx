import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import PostFeed, { useAction } from "../components/PostFeed";
import { community } from "../services/community.service";

type Profile = {
  id: string; name: string; isMe: boolean; isFollowing: boolean; joinedAt: string;
  followers: number; following: number; currentStreak: number; longestStreak: number; activeDays: number;
  graph: { date: string; count: number }[];
  trackers: { id: string; name: string; isPublic: boolean }[];
};
const shades = ["bg-zinc-800", "bg-emerald-900", "bg-emerald-700", "bg-emerald-500", "bg-emerald-300"];

const ProfilePage = () => {
  const { id = "me" } = useParams();
  const action = useAction();
  const { data: p, isError } = useQuery({
    queryKey: ["community", "user", id],
    queryFn: () => community<Profile>("get", `/users/${id}`),
    retry: false,
  });

  return (
    <main className="min-h-screen bg-[#09090b] px-4 py-8 text-zinc-100">
      <div className="mx-auto max-w-2xl space-y-5">
        <Link to="/community" className="text-sm text-sky-400">← Community</Link>
        {!p ? <p>{isError ? "Profile unavailable. Have you joined the community?" : "Loading…"}</p> : (
          <>
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-sky-500 text-xl font-bold text-zinc-950">
                {p.name[0].toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="truncate text-xl font-bold">{p.name}</h1>
                <p className="text-xs text-zinc-500">
                  {p.followers} followers · {p.following} following · joined {new Date(p.joinedAt).toLocaleDateString()}
                </p>
              </div>
              {!p.isMe && (
                <button disabled={action.isPending}
                  onClick={() => action.mutate([p.isFollowing ? "delete" : "put", `/users/${p.id}/follow`])}
                  className="rounded-lg border border-sky-500 px-4 py-1.5 text-sm text-sky-400">
                  {p.isFollowing ? "Unfollow" : "Follow"}
                </button>
              )}
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              {[["🔥 Current", p.currentStreak], ["🏆 Longest", p.longestStreak], ["📅 Active days", p.activeDays]].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-zinc-800 p-3">
                  <p className="text-2xl font-bold">{value}</p>
                  <p className="text-xs text-zinc-500">{label}</p>
                </div>
              ))}
            </div>
            <div className="overflow-x-auto rounded-xl border border-zinc-800 p-4">
              <div className="grid w-max grid-flow-col grid-rows-7 gap-1">
                {p.graph.map((d) => (
                  <div key={d.date} title={`${d.date}: ${d.count}`} className={`h-3 w-3 rounded-xs ${shades[Math.min(d.count, 4)]}`} />
                ))}
              </div>
            </div>
            {p.trackers.length > 0 && (
              <div className="space-y-2">
                <h2 className="font-semibold">{p.isMe ? "Choose trackers to show" : "Working on"}</h2>
                {p.trackers.map((t) => (
                  <label key={t.id} className="flex items-center gap-2 text-sm text-zinc-300">
                    {p.isMe && (
                      <input type="checkbox" checked={t.isPublic}
                        onChange={(e) => action.mutate(["put", `/trackers/${t.id}/sharing`, { isPublic: e.target.checked }])} />
                    )}
                    {t.name}
                  </label>
                ))}
              </div>
            )}
            <PostFeed params={{ author: p.id }} />
          </>
        )}
      </div>
    </main>
  );
};

export default ProfilePage;