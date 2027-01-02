import { Router } from "express";
import passport from "passport";
import multer from "multer";
import type { RequestHandler } from "express";

import {
  register,
  login,
  logout,
  getCurrentUser,
  googleCallback,
  deleteAccount,
  updateAvatar,
  deleteAvatar
} from "../controllers/auth.controller.js";

import { env } from "../config/env.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);

router.post("/logout", requireAuth, logout);
router.post("/delete-account", requireAuth, deleteAccount);

router.get("/me", requireAuth, getCurrentUser);

// Google OAuth
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
  }),
);

router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: `${env.CLIENT_URL}/login?error=google_auth_failed`,
  }),
  googleCallback,
);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
}).single("photo");

const uploadPhoto: RequestHandler = (req, res, next) =>
  upload(req, res, (error) =>
    error ? res.status(400).json({ message: "Photo must be under 5 MB." }) : next(),
  );

const appOnly: RequestHandler = (req, res, next) => {
  if (req.get("X-Requested-With") === "StreakBase") next();
  else res.sendStatus(403);
};

router.put("/avatar", requireAuth, appOnly, uploadPhoto, updateAvatar);
router.delete("/avatar", requireAuth, appOnly, deleteAvatar);

export default router;