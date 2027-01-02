import { useState, useRef } from "react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Flag, Loader2, MessageCircle, Send, Trash2 } from "lucide-react";
import { community } from "../services/community.service";
import UserName, { Avatar } from "./UserName";
import { Link } from "react-router-dom";

type Person = { id: string; name: string , avatarUrl?: string | null };
type Comment = { id: string; parentId: string | null; text: string; author: Person; mine: boolean; canDelete: boolean };
type Post = {
  id: string; text: string; createdAt: string; author: Person; mine: boolean;
  reactions: { emoji: string; count: number; mine: boolean }[];
  comments: Comment[];
};

export const useAction = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ([method, url, data]: [string, string, object?]) => community(method, url, data),
    // returning the promise keeps the loader on until fresh data arrives
    onSuccess: () => client.invalidateQueries({ queryKey: ["community"] }),
    onError: (e: any) => alert(e.response?.data?.message ?? "That didn't work. Please try again."),
  });
};

const Spinner = () => <Loader2 size={15} className="animate-spin" />;

const PostCard = ({ post }: { post: Post }) => {
  const reaction = useAction();
  const commenting = useAction();
  const removing = useAction();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<Comment | null>(null);
  const url = `/posts/${post.id}`;

  const inputRef = useRef<HTMLInputElement>(null);

const startReply = (c: Comment) => {
  setReplyTo(c);
  setText(`@${c.author.name} `);
  window.setTimeout(() => inputRef.current?.focus(), 0);
};

const cancelReply = () => {
  setReplyTo(null);
  setText("");
};

const send = () => {
  if (!text.trim() || commenting.isPending) return;
  // replies to replies stay in the same thread
  const parentId = replyTo ? replyTo.parentId ?? replyTo.id : null;
  commenting.mutate(["post", `${url}/comments`, { text, parentId }], {
    onSuccess: cancelReply,
  });
};

// Longest names first, so "@Ann Marie" isn't read as "@Ann"
const people = [post.author, ...post.comments.map((c) => c.author)]
  .sort((a, b) => b.name.length - a.name.length);

const renderText = (value: string) => {
  const person = people.find((p) => value.startsWith(`@${p.name} `));
  if (!person) return value;
  return (
    <>
      <Link to={`/community/u/${person.id}`} className="font-semibold text-blue-600">
        @{person.name}
      </Link>
      {value.slice(person.name.length + 1)}
    </>
  );
};

const comment = (c: Comment) => (
  <div key={c.id} className="rounded-2xl bg-[#fafafa] px-4 py-3">
    <UserName id={c.author.id} name={c.author.name} avatarUrl={c.author.avatarUrl} />
    <p className="wrap-break-word text-sm leading-6 text-zinc-700">{renderText(c.text)}</p>
    <div className="mt-1 flex gap-4 text-xs font-semibold text-zinc-400">
      <button type="button" onClick={() => startReply(c)} className="hover:text-blue-600">
        Reply
      </button>
      {c.canDelete && (
        <button
          type="button"
          disabled={removing.isPending}
          className="hover:text-red-600"
          onClick={() => confirm("Delete comment?") && removing.mutate(["delete", `${url}/comments/${c.id}`])}
        >
          Delete
        </button>
      )}
    </div>
  </div>
);

  return (
    <article className={`rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:shadow-xl hover:shadow-zinc-900/5 ${removing.isPending ? "opacity-50" : ""}`}>
      <div className="flex items-center gap-3">
        <Avatar name={post.author.name} src={post.author.avatarUrl} />
        <div>
          <UserName id={post.author.id} name={post.author.name} avatarUrl={post.author.avatarUrl} />
          <p className="text-xs text-zinc-400">
            {new Date(post.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </p>
        </div>
        <button className="ml-auto rounded-xl p-2 text-zinc-400 hover:bg-red-50 hover:text-red-600"
          aria-label={post.mine ? "Delete post" : "Report post"}
          disabled={removing.isPending}
          onClick={() => confirm(post.mine ? "Delete this post?" : "Report this post?") &&
            removing.mutate(post.mine ? ["delete", url] : ["post", `${url}/report`])}>
          {removing.isPending ? <Spinner /> : post.mine ? <Trash2 size={16} /> : <Flag size={16} />}
        </button>
      </div>

      <p className="my-4 whitespace-pre-wrap wrap-break-word text-sm leading-7 text-zinc-700">{post.text}</p>

      <div className="flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-4 text-xs text-zinc-500">
        {post.reactions.map((r) => (
          <button key={r.emoji} aria-pressed={r.mine} disabled={reaction.isPending}
            onClick={() => reaction.mutate(["put", `${url}/reactions`, { emoji: r.emoji }])}
            className={`flex items-center gap-1 rounded-full border px-2.5 py-1.5 transition hover:-translate-y-0.5 active:scale-90 ${r.mine ? "border-blue-500 bg-blue-50 font-semibold text-blue-700" : "border-zinc-200 bg-white"}`}>
            {reaction.isPending && (reaction.variables?.[2] as { emoji: string })?.emoji === r.emoji
              ? <Spinner /> : r.emoji} {r.count || ""}
          </button>
        ))}
        <button onClick={() => setOpen(!open)} aria-label="Comments"
          className="ml-auto flex items-center gap-1.5 p-1 font-semibold hover:text-blue-600">
          <MessageCircle size={16} /> {post.comments.length}
        </button>
      </div>

      {open && (
        <div className="mt-4 space-y-3">
          {post.comments.filter((c) => !c.parentId).map((c) => (
            <div key={c.id} className="space-y-2">
              {comment(c)}
              <div className="ml-6 space-y-2">
                {post.comments.filter((r) => r.parentId === c.id).map(comment)}
              </div>
            </div>
          ))}
          {replyTo && (
            <button className="text-xs font-semibold text-blue-600" onClick={cancelReply}>
              Replying to {replyTo.author.name} ✕
            </button>
          )}
          <div className="flex gap-2">
            <input value={text} maxLength={300} onChange={(e) => setText(e.target.value)}
            ref={inputRef}
              onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && send()}
              placeholder="Say something kind…"
              className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100" />
            <button onClick={send} disabled={commenting.isPending || !text.trim()} aria-label="Send"
              className="rounded-xl bg-linear-to-b from-blue-400 via-blue-500 to-blue-600 px-3.5 text-white disabled:opacity-50">
              {commenting.isPending ? <Spinner /> : <Send size={15} />}
            </button>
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

  if (feed.isPending) {
    return (
      <div className="space-y-4" aria-label="Loading posts">
        {[1, 2, 3].map((i) => <div key={i} className="h-40 animate-pulse rounded-3xl bg-zinc-100" />)}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((p) => <PostCard key={p.id} post={p} />)}
      {!posts.length && (
        <p className="rounded-3xl border border-dashed border-zinc-200 py-10 text-center text-sm text-zinc-500">
          {feed.isError ? "Couldn't load posts." : "No posts yet. Be the first 🌱"}
        </p>
      )}
      {feed.hasNextPage && (
        <button onClick={() => feed.fetchNextPage()} disabled={feed.isFetchingNextPage}
          className="mx-auto flex items-center gap-2 text-sm font-semibold text-blue-600">
          {feed.isFetchingNextPage && <Spinner />} Load more
        </button>
      )}
    </div>
  );
};

export default PostFeed;