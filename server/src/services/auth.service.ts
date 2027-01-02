import User from "../models/user.model.js";
import Tracker from "../models/tracker.model.js";
import DailyEntry from "../models/daily-entry.model.js";
import DailyTask from "../models/daily-task.model.js";
import { Post, Follow } from "../models/community.model.js";
import { Memory } from "../models/memory.model.js";
import { removeMemory } from "./memory.service.js";

import { hashPassword, comparePassword } from "../utils/password.js";

import type {
  RegisterInput,
  LoginInput,
} from "../validators/auth.validator.js";

import type { Profile } from "passport-google-oauth20";

interface AuthUser {
  id: string;
  name: string;
  email: string;
  isEmailVerified: boolean;
}

export const registerUser = async (
  input: RegisterInput,
): Promise<AuthUser> => {
  const existingUser = await User.findOne({
    email: input.email,
  });

  if (existingUser) {
    throw new Error("An account with this email already exists");
  }

  const passwordHash = await hashPassword(input.password);

  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
  });

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    isEmailVerified: user.isEmailVerified,
  };
};

export const loginUser = async (
  input: LoginInput,
): Promise<AuthUser> => {
  const user = await User.findOne({
    email: input.email,
  }).select("+passwordHash");

  if (!user || !user.passwordHash) {
    throw new Error("Invalid email or password");
  }

  const isPasswordValid = await comparePassword(
    input.password,
    user.passwordHash,
  );

  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    isEmailVerified: user.isEmailVerified,
  };
};

export const authenticateGoogleUser = async (
  profile: Profile,
): Promise<AuthUser> => {
  const email = profile.emails?.[0]?.value?.toLowerCase();

  const googleData = profile._json as {
    email_verified?: boolean;
  };

  if (!email || googleData.email_verified !== true) {
    throw new Error("Google email is missing or not verified");
  }

  let user = await User.findOne({ googleId: profile.id });

  if (user) {
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      isEmailVerified: user.isEmailVerified,
    };
  }

  user = await User.findOne({ email }).select("+passwordHash");

  if (user) {
    if (user.googleId && user.googleId !== profile.id) {
      throw new Error("This email is linked to another Google account");
    }

    user.googleId = profile.id;
    user.isEmailVerified = true;

    await user.save();

    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      isEmailVerified: user.isEmailVerified,
    };
  }

  const name =
    profile.displayName || email.split("@")[0] || "StreakBase User";

  user = await User.create({
    name,
    email,
    googleId: profile.id,
    isEmailVerified: true,
  });

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    isEmailVerified: user.isEmailVerified,
  };
};

// Permanently delete a user's account and associated data.
export const deleteUserAccount = async (
  userId: string,
): Promise<boolean> => {
  const user = await User.findById(userId);

  if (!user) {
    return false;
  }

  const memories = await Memory.find({ user: userId }).select("_id");
  for (const m of memories) await removeMemory(userId, String(m._id));

  const commented = await Post.find({ "comments.author": userId }).select("comments");
  const commentIds = commented.flatMap((p) =>
    p.comments.filter((c) => String(c.author) === userId).map((c) => c._id),
  );

  await Post.deleteMany({ author: userId });
  await Post.updateMany({}, {
    $pull: {
      reactions: { user: userId },
      comments: { $or: [{ author: userId }, { parentId: { $in: commentIds } }] },
      reports: userId,
    },
  });
  await Follow.deleteMany({ $or: [{ follower: userId }, { following: userId }] });

  // Delete historical data before deleting the user.
  await Tracker.deleteMany({ userId });
  await DailyEntry.deleteMany({ userId });
  await DailyTask.deleteMany({ userId });

  await User.findByIdAndDelete(userId);

  return true;
};