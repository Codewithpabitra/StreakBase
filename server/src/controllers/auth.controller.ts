import type { Request, Response } from "express";
import { ZodError } from "zod";
import type { Profile } from "passport-google-oauth20";

import {
  registerSchema,
  loginSchema,
} from "../validators/auth.validator.js";

import {
  registerUser,
  loginUser,
  authenticateGoogleUser,
  deleteUserAccount,
} from "../services/auth.service.js";
import { saveAvatar, removeAvatar } from "../services/avatar.service.js";

import { env } from "../config/env.js";
import User from "../models/user.model.js";

const regenerateSession = async (req: Request): Promise<void> => {
  await new Promise<void>((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
};

const saveSession = async (req: Request): Promise<void> => {
  await new Promise<void>((resolve, reject) => {
    req.session.save((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
};

// Register
export const register = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const validatedData = registerSchema.parse(req.body);
    const user = await registerUser(validatedData);

    await regenerateSession(req);

    req.session.userId = user.id;

    await saveSession(req);

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: { user },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
      return;
    }

    if (
      error instanceof Error &&
      error.message === "An account with this email already exists"
    ) {
      res.status(409).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Registration error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Login
export const login = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const validatedData = loginSchema.parse(req.body);
    const user = await loginUser(validatedData);

    await regenerateSession(req);

    req.session.userId = user.id;

    await saveSession(req);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: { user },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
      return;
    }

    if (
      error instanceof Error &&
      error.message === "Invalid email or password"
    ) {
      res.status(401).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Logout
export const logout = async (
  req: Request,
  res: Response,
): Promise<void> => {
  req.session.destroy((error) => {
    if (error) {
      console.error("Logout error:", error);

      res.status(500).json({
        success: false,
        message: "Could not log out",
      });
      return;
    }

    res.clearCookie("streakbase.sid", {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: env.NODE_ENV === "production" ? "none" : "lax",
    });

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  });
};

// Delete account permanently
export const deleteAccount = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { confirmationText } = req.body;

    if (confirmationText !== "delete-account") {
      res.status(400).json({
        success: false,
        message: 'Please type "delete-account" to confirm account deletion',
      });
      return;
    }

    const userId = req.session.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const deleted = await deleteUserAccount(userId);

    if (!deleted) {
      res.status(404).json({
        success: false,
        message: "User account not found",
      });
      return;
    }

    req.session.destroy((error) => {
      if (error) {
        console.error("Session destruction error after account deletion:", error);

        res.status(500).json({
          success: false,
          message: "Account deleted, but session cleanup failed",
        });
        return;
      }

      res.clearCookie("streakbase.sid", {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: env.NODE_ENV === "production" ? "none" : "lax",
      });

      res.status(200).json({
        success: true,
        message: "Account and associated data deleted successfully",
      });
    });
  } catch (error) {
    console.error("Account deletion error:", error);

    res.status(500).json({
      success: false,
      message: "Could not delete account",
    });
  }
};

// Get current authenticated user
export const getCurrentUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const user = await User.findById(req.session.userId);

    if (!user) {
      res.status(401).json({
        success: false,
        message: "User not found or session expired",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          isEmailVerified: user.isEmailVerified,
          avatarUrl: user.avatarUrl || null,
        },
      },
    });
  } catch (error) {
    console.error("Get current user error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Google OAuth callback
export const googleCallback = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const profile = req.user as Profile | undefined;

    if (!profile) {
      res.redirect(`${env.CLIENT_URL}/login?error=google_auth_failed`);
      return;
    }

    const user = await authenticateGoogleUser(profile);

    await regenerateSession(req);

    req.session.userId = user.id;

    await saveSession(req);

    res.redirect(`${env.CLIENT_URL}/dashboard?auth=google_success`);
  } catch (error) {
    console.error("Google authentication error:", error);

    res.redirect(`${env.CLIENT_URL}/login?error=google_auth_failed`);
  }
};

export const updateAvatar = async (req: Request, res: Response): Promise<void> => {
  if (!req.file) {
    res.status(400).json({ message: "Choose a photo." });
    return;
  }
  await saveAvatar(req.session.userId!, req.file.buffer);
  await getCurrentUser(req, res);
};

export const deleteAvatar = async (req: Request, res: Response): Promise<void> => {
  await removeAvatar(req.session.userId!);
  await getCurrentUser(req, res);
};