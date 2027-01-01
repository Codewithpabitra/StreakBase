import { Router, type ErrorRequestHandler, type RequestHandler } from "express";
import {rateLimit} from "express-rate-limit";
import { isValidObjectId } from "mongoose";
import { requireAuth } from "../middleware/auth.middleware.js";
import User from "../models/user.model.js";
import * as c from "../controllers/community.controller.js";

const router = Router();

const guard: RequestHandler = (req, res, next) => {
  if (req.method === "GET" || req.get("X-Requested-With") === "StreakBase") next();
  else res.sendStatus(403);
};
const limiter = rateLimit({
  windowMs: 60_000,
  limit: 30,
  skip: (req) => req.method === "GET",
  keyGenerator: (req) => req.session.userId!,
  message: { message: "Slow down a little and try again soon." },
});
const joinedOnly: RequestHandler = async (req, _res, next) => {
  const ok = await User.exists({ _id: req.session.userId, communityJoinedAt: { $ne: null } });
  next(ok ? undefined : c.fail(403, "Join the community first."));
};

router.use(requireAuth, guard, limiter);
router.param("id", (_req, _res, next, id) =>
  next(id === "me" || isValidObjectId(id) ? undefined : c.fail(404, "Not found.")));
router.param("commentId", (_req, _res, next, id) =>
  next(isValidObjectId(id) ? undefined : c.fail(404, "Not found.")));

router.get("/me", c.getMe);
router.post("/join", c.join);
router.use(joinedOnly);
router.get("/posts", c.listPosts);
router.post("/posts", c.createPost);
router.delete("/posts/:id", c.deletePost);
router.put("/posts/:id/reactions", c.react);
router.post("/posts/:id/comments", c.addComment);
router.delete("/posts/:id/comments/:commentId", c.deleteComment);
router.post("/posts/:id/report", c.report);
router.get("/users/:id", c.getProfile);
router.put("/users/:id/follow", c.follow);
router.delete("/users/:id/follow", c.unfollow);
router.put("/trackers/:id/sharing", c.shareTracker);

const onError: ErrorRequestHandler = (error, _req, res, _next) => {
  if (!error.status) console.error(error);
  res.status(error.status ?? 500).json({ message: error.status ? error.message : "Something went wrong." });
};
router.use(onError);

export default router;