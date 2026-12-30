import { Router } from "express";
import passport from "passport";

import {
  register,
  login,
  logout,
  getCurrentUser,
  googleCallback,
  deleteAccount,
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

export default router;