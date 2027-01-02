import type { Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import User from "../models/user.model.js";
import Tracker from "../models/tracker.model.js";
import DailyTask from "../models/daily-task.model.js";
import { EMOJIS, Follow, Post } from "../models/community.model.js";
import { addDays, getCurrentStreak, getLongestStreak, getTodayInIndia } from "../services/stats.service.js";

const me = (req: Request) => req.session.userId!;
export const fail = (status: number, message: string) => Object.assign(new Error(message), { status });

const clean = (value: unknown, max: number) => {
  const text = typeof value === "string" ? value.trim() : "";
  if (!text || text.length > max) throw fail(400, `Write between 1 and ${max} characters.`);
  return text;
};

const toPost = (p: any, userId: string) => {
  const person = (u: any) => ({
  id: String(u._id),
  name: u.name as string,
  avatarUrl: (u.avatarUrl ?? null) as string | null,
});
  return {
    id: String(p._id),
    text: p.text,
    createdAt: p.createdAt,
    author: person(p.author),
    mine: String(p.author._id) === userId,
    reactions: EMOJIS.map((emoji) => {
      const list = p.reactions.filter((r: any) => r.emoji === emoji);
      return { emoji, count: list.length, mine: list.some((r: any) => String(r.user) === userId) };
    }),
    comments: p.comments
      .filter((c: any) => c.author)
      .map((c: any) => ({
        id: String(c._id),
        parentId: c.parentId ? String(c.parentId) : null,
        text: c.text,
        author: person(c.author),
        mine: String(c.author._id) === userId,
        canDelete: String(c.author._id) === userId || String(p.author._id) === userId,
      })),
  };
};

export const getMe = async (req: Request, res: Response) => {
  const joined = await User.exists({ _id: me(req), communityJoinedAt: { $ne: null } });
  res.json({ id: me(req), joined: !!joined });
};

export const join = async (req: Request, res: Response) => {
  await User.updateOne({ _id: me(req), communityJoinedAt: null }, { communityJoinedAt: new Date() });
  res.sendStatus(204);
};

export const listPosts = async (req: Request, res: Response) => {
  const { scope, author, before } = req.query;
  const filter: any = { "reports.4": { $exists: false } }; // hidden after 5 reports
  if (scope === "following") {
    const follows = await Follow.find({ follower: me(req) }).lean();
    filter.author = { $in: follows.map((f) => f.following) };
  }
  if (typeof author === "string" && isValidObjectId(author)) filter.author = author;
  if (typeof before === "string" && !Number.isNaN(Date.parse(before))) {
    filter.createdAt = { $lt: new Date(before) };
  }
  const posts = await Post.find(filter)
    .sort({ createdAt: -1 })
    .limit(20)
    .populate("author comments.author", "name avatarUrl") // public fields only
    .lean();
  res.json({
    posts: posts.filter((p) => p.author).map((p) => toPost(p, me(req))),
    next: posts.length === 20 ? (posts[19] as any).createdAt : null,
  });
};

export const createPost = async (req: Request, res: Response) => {
  await Post.create({ author: me(req), text: clean(req.body?.text, 1000) });
  res.sendStatus(201);
};

export const deletePost = async (req: Request, res: Response) => {
  await Post.deleteOne({ _id: req.params.id, author: me(req) });
  res.sendStatus(204);
};

export const react = async (req: Request, res: Response) => {
  const emoji = req.body?.emoji;
  if (!EMOJIS.includes(emoji)) throw fail(400, "Unknown reaction.");
  const _id = req.params.id;
  const reaction = { user: me(req), emoji };
  const removed = await Post.updateOne(
    { _id, reactions: { $elemMatch: reaction } },
    { $pull: { reactions: reaction } },
  );
  if (!removed.modifiedCount) await Post.updateOne({ _id }, { $addToSet: { reactions: reaction } });
  res.sendStatus(204);
};

export const addComment = async (req: Request, res: Response) => {
  const text = clean(req.body?.text, 300);
  const parentId = req.body?.parentId || null;
  if (parentId) {
    const ok = isValidObjectId(parentId) &&
      (await Post.exists({ _id: req.params.id, comments: { $elemMatch: { _id: parentId, parentId: null } } }));
    if (!ok) throw fail(400, "That comment is no longer available.");
  }
  const result = await Post.updateOne(
    { _id: req.params.id, "comments.199": { $exists: false } },
    { $push: { comments: { author: me(req), text, parentId } } },
  );
  if (!result.modifiedCount) throw fail(400, "Couldn't add the comment.");
  res.sendStatus(201);
};

export const deleteComment = async (req: Request, res: Response) => {
  const { id, commentId } = req.params;
  const post = await Post.findById(id).select("author comments");
  const comment = post?.comments.find((c) => String(c._id) === commentId);

  const allowed =
    comment && (String(comment.author) === me(req) || String(post!.author) === me(req));
  if (!allowed) throw fail(404, "Comment not found.");

  await Post.updateOne(
    { _id: id },
    { $pull: { comments: { $or: [{ _id: commentId }, { parentId: commentId }] } } },
  );
  res.sendStatus(204);
};

export const report = async (req: Request, res: Response) => {
  await Post.updateOne({ _id: req.params.id, author: { $ne: me(req) } }, { $addToSet: { reports: me(req) } });
  res.sendStatus(204);
};

export const getProfile = async (req: Request, res: Response) => {
  const id = req.params.id === "me" ? me(req) : String(req.params.id);
  if (!isValidObjectId(id)) throw fail(404, "Profile not found.");

  const user = await User.findOne({ _id: id, communityJoinedAt: { $ne: null } })
  .select("name avatarUrl communityJoinedAt");

  if (!user) throw fail(404, "Profile not found.");

  const isMe = id === me(req);
  const today = getTodayInIndia();
  const [tasks, trackers, followers, following, followed] = await Promise.all([
    DailyTask.find({ userId: id, completed: true, date: { $lte: today } }).select("date -_id").lean<{ date: string }[]>(),
    Tracker.find({ userId: id, ...(isMe ? {} : { isPublic: true }) }).select("name color isPublic").lean(),
    Follow.countDocuments({ following: id }),
    Follow.countDocuments({ follower: id }),
    Follow.exists({ follower: me(req), following: id }),
  ]);

  const counts: Record<string, number> = {};
  for (const t of tasks) counts[t.date] = (counts[t.date] ?? 0) + 1;
  const dates = Object.keys(counts).sort();

  res.json({
    id, isMe, followers, following,
    name: user.name,
    avatarUrl: user.avatarUrl ?? null,
    joinedAt: user.communityJoinedAt,
    isFollowing: !!followed,
    currentStreak: getCurrentStreak(new Set(dates), today),
    longestStreak: getLongestStreak(dates),
    activeDays: dates.length,
    graph: Array.from({ length: 126 }, (_, i) => {
      const date = addDays(today, i - 125);
      return { date, count: counts[date] ?? 0 };
    }),
    trackers: trackers.map((t) => ({ id: String(t._id), name: t.name, isPublic: !!t.isPublic })),
  });
};

export const follow = async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const ok = id !== me(req) && isValidObjectId(id) &&
    (await User.exists({ _id: id, communityJoinedAt: { $ne: null } }));
  if (!ok) throw fail(400, "Can't follow this user.");
  const pair = { follower: me(req), following: id };
  await Follow.updateOne(pair, pair, { upsert: true });
  res.sendStatus(204);
};

export const unfollow = async (req: Request, res: Response) => {
  await Follow.deleteOne({ follower: me(req), following: req.params.id });
  res.sendStatus(204);
};

export const shareTracker = async (req: Request, res: Response) => {
  await Tracker.updateOne({ _id: req.params.id, userId: me(req) }, { isPublic: req.body?.isPublic === true });
  res.sendStatus(204);
};