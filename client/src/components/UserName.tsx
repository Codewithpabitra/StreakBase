import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { community } from "../services/community.service";
import { useAction } from "./PostFeed";
import { Bone } from "./Skeleton";

type Preview = {
  isMe: boolean;
  isFollowing: boolean;
  followers: number;
  currentStreak: number;
  activeDays: number;
  graph: { date: string; count: number }[];
};

const shades = [
  "bg-zinc-200/70",
  "bg-emerald-200",
  "bg-emerald-300",
  "bg-emerald-400",
  "bg-emerald-600",
];

export const primary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-b from-blue-400 via-blue-500 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50";

export const Avatar = ({
  name,
  src,
  className = "h-11 w-11 text-lg",
}: {
  name: string;
  src?: string | null;
  className?: string;
}) =>
  src ? (
    <img
      src={src}
      alt={name}
      className={`${className} shrink-0 rounded-2xl object-cover`}
    />
  ) : (
    <span
      className={`${className} flex shrink-0 items-center justify-center rounded-2xl bg-[#f0f5ff] font-bold text-blue-600`}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );

const UserName = ({ id, name, avatarUrl }: { id: string; name: string; avatarUrl?: string | null }) => {
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const action = useAction();
  const { data, isError } = useQuery({
    queryKey: ["community", "user", id],
    queryFn: () => community<Preview>("get", `/users/${id}`),
    enabled: open,
  });

  const show = (value: boolean) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(value), value ? 350 : 200);
  };

  return (
    <span
      className="relative inline-block"
      onPointerEnter={(e) => e.pointerType === "mouse" && show(true)}
      onPointerLeave={() => show(false)}
    >
      <Link
        to={`/community/u/${id}`}
        className="text-sm font-bold tracking-tight text-blue-600 hover:underline"
      >
        {name}
      </Link>

      {open && (
        <span className="absolute left-0 top-full z-30 block w-60 pt-2">
          <span className="block rounded-3xl border border-zinc-200 bg-white p-4 shadow-xl shadow-zinc-900/10">
            <span className="flex items-center gap-3">
              <Avatar name={name} src={avatarUrl} />
              <span className="truncate font-bold text-zinc-900">{name}</span>
            </span>

            {!data ? (
              isError ? (
                <span className="mt-3 block text-center text-xs text-zinc-500">
                  Couldn't load this profile.
                </span>
              ) : (
                <span
                  className="block"
                  role="status"
                  aria-label="Loading profile"
                >
                  <span className="mt-3 flex justify-between">
                    <Bone className="h-3 w-16" />
                    <Bone className="h-3 w-16" />
                    <Bone className="h-3 w-8" />
                  </span>
                  <span className="mt-3 block rounded-2xl bg-zinc-50 p-2.5">
                    <span className="mx-auto grid w-max grid-flow-col grid-rows-7 gap-1">
                      {Array.from({ length: 84 }, (_, i) => (
                        <Bone key={i} className="h-3 w-3 rounded-sm" />
                      ))}
                    </span>
                    <Bone className="mx-auto mt-2 h-3 w-20" />
                  </span>
                  <Bone className="mt-3 h-10 w-full" />
                </span>
              )
            ) : (
              <>
                <span className="mt-3 flex justify-between text-xs text-zinc-500">
                  <span>🔥 {data.currentStreak} streak</span>
                  <span>📅 {data.activeDays} days</span>
                  <span>👥 {data.followers}</span>
                </span>

                <span className="mt-3 block rounded-2xl bg-[#f0f9f3] p-2.5">
                  <span className="mx-auto grid w-max grid-flow-col grid-rows-7 gap-1">
                    {data.graph.slice(-84).map((d) => (
                      <span
                        key={d.date}
                        title={`${d.date}: ${d.count} tasks`}
                        className={`block h-3 w-3 rounded-sm transition hover:scale-115 ${shades[Math.min(d.count, 4)]}`}
                      />
                    ))}
                  </span>
                  <span className="mt-2 block text-center text-[11px] font-semibold text-emerald-700">
                    Last 12 weeks
                  </span>
                </span>

                {!data.isMe && (
                  <button
                    disabled={action.isPending}
                    className={`${primary} mt-3 w-full`}
                    onClick={() =>
                      action.mutate([
                        data.isFollowing ? "delete" : "put",
                        `/users/${id}/follow`,
                      ])
                    }
                  >
                    {action.isPending ? (
                      <Loader2 className="animate-spin" size={18} />
                    ) : data.isFollowing ? (
                      "Unfollow"
                    ) : (
                      "Follow"
                    )}
                  </button>
                )}
              </>
            )}
          </span>
        </span>
      )}
    </span>
  );
};

export default UserName;
