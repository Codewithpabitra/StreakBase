import { useState } from "react";
import { Link } from "react-router-dom";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { community } from "../services/community.service";

type Person = { id: string; name: string };
type Comment = { id: string; parentId: string | null; text: string; author: Person; mine: boolean };
type Post = {
  id: string; text: string; createdAt: string; author: Person; mine: boolean;
  reactions: { emoji: string; count: number; mine: boolean }[];
  comments: Comment[];
};

export const useAction = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ([method, url, data]: [string, string, object?]) => community(method, url, data),
    onSuccess: () => client.invalidateQueries({ queryKey: ["community"] }),
    onError: () => alert("That didn't work. Please try again."),
  });
};

const PostCard = ({ post }: { post: Post }) => {
  const action = useAction();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<Comment | null>(null);
  const url = `/posts/${post.id}`;

  const send = () => {
    if (!text.trim() || action.isPending) return;
    action.mutate(["post", `${url}/comments`, { text, parentId: replyTo?.id }], {
      onSuccess: () => { setText(""); setReplyTo(null); },
    });
  };

  const comment = (c: Comment) => (
    <div key={c.id} className="text-sm">
      <Link to={`/community/u/${c.author.id}`} className="font-semibold text-sky-400">{c.author.name}</Link>{" "}
      <span className="wrap-break-word text-zinc-300">{c.text}</span>
      <div className="flex gap-3 text-xs text-zinc-500">
        {!c.parentId && <button onClick={() => setReplyTo(c)}>Reply</button>}
        {c.mine && <button onClick={() => confirm("Delete comment?") && action.mutate(["delete", `${url}/comments/${c.id}`])}>Delete</button>}
      </div>
    </div>
  );

  return (
    <article className="rounded-2xl border border-zinc-800 bg-[#111113] p-5">
      <div className="flex justify-between text-sm">
        <Link to={`/community/u/${post.author.id}`} className="font-semibold text-zinc-100">{post.author.name}</Link>
        <span className="text-xs text-zinc-500">{new Date(post.createdAt).toLocaleDateString()}</span>
      </div>
      <p className="my-3 whitespace-pre-wrap wrap-break-word text-sm leading-6 text-zinc-300">{post.text}</p>
      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
        {post.reactions.map((r) => (
          <button key={r.emoji} aria-pressed={r.mine}
            onClick={() => action.mutate(["put", `${url}/reactions`, { emoji: r.emoji }])}
            className={`rounded-full border px-2.5 py-1 transition active:scale-90 ${r.mine ? "border-sky-500 bg-sky-500/15" : "border-zinc-800"}`}>
            {r.emoji} {r.count || ""}
          </button>
        ))}
        <button onClick={() => setOpen(!open)}>💬 {post.comments.length}</button>
        <button className="ml-auto" onClick={() =>
          confirm(post.mine ? "Delete this post?" : "Report this post?") &&
          action.mutate(post.mine ? ["delete", url] : ["post", `${url}/report`])}>
          {post.mine ? "Delete" : "Report"}
        </button>
      </div>
      {open && (
        <div className="mt-4 space-y-3 border-t border-zinc-800 pt-4">
          {post.comments.filter((c) => !c.parentId).map((c) => (
            <div key={c.id} className="space-y-2">
              {comment(c)}
              <div className="ml-5 space-y-2">{post.comments.filter((r) => r.parentId === c.id).map(comment)}</div>
            </div>
          ))}
          {replyTo && <button className="text-xs text-sky-400" onClick={() => setReplyTo(null)}>Replying to {replyTo.author.name} ✕</button>}
          <div className="flex gap-2">
            <input value={text} maxLength={300} onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && send()}
              placeholder="Say something kind…"
              className="min-w-0 flex-1 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100" />
            <button onClick={send} className="text-sm font-semibold text-sky-400">Send</button>
          </div>
        </div>
      )}
    </article>
  );
};

const PostFeed = ({ params }: { params: Record<string, string> }) => {
  const feed = useInfiniteQuery({
    queryKey: ["community", "posts", params],
    queryFn: ({ pageParam }) =>
      community<{ posts: Post[]; next: string | null }>("get", "/posts", undefined, { ...params, before: pageParam || undefined }),
    initialPageParam: "",
    getNextPageParam: (last) => last.next ?? undefined,
  });
  const posts = feed.data?.pages.flatMap((p) => p.posts) ?? [];

  return (
    <div className="space-y-4">
      {posts.map((p) => <PostCard key={p.id} post={p} />)}
      {!posts.length && (
        <p className="py-8 text-center text-sm text-zinc-500">
          {feed.isPending ? "Loading…" : feed.isError ? "Couldn't load posts." : "No posts yet 🌱"}
        </p>
      )}
      {feed.hasNextPage && <button onClick={() => feed.fetchNextPage()} className="w-full text-sm text-sky-400">Load more</button>}
    </div>
  );
};

export default PostFeed;