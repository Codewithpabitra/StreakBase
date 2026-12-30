import mongoose from "mongoose";

import Tracker from "../models/tracker.model.js";
import DailyEntry from "../models/daily-entry.model.js";
import DailyTask from "../models/daily-task.model.js";

import type {
  CreateTrackerInput,
  UpdateTrackerInput,
} from "../validators/tracker.validator.js";

export const getUserTrackers = async (userId: string) => {
  return Tracker.find({ userId }).sort({ createdAt: -1 });
};

export const createTracker = async (
  userId: string,
  input: CreateTrackerInput,
) => {
  return Tracker.create({
    ...input,
    userId: new mongoose.Types.ObjectId(userId),
  });
};

export const updateTracker = async (
  userId: string,
  trackerId: string,
  input: UpdateTrackerInput,
) => {
  return Tracker.findOneAndUpdate(
    { _id: trackerId, userId },
    { $set: input },
    { new: true, runValidators: true },
  );
};

export const deleteTracker = async (
  userId: string,
  trackerId: string,
) => {
  const tracker = await Tracker.findOneAndDelete({
    _id: trackerId,
    userId,
  });

  if (!tracker) {
    return null;
  }

  const userObjectId = new mongoose.Types.ObjectId(userId);

  await Promise.all([
    DailyEntry.deleteMany({
      userId: userObjectId,
      trackerId: tracker._id,
    }),

    DailyTask.deleteMany({
      userId: userObjectId,
      trackerId: tracker._id,
    }),
  ]);

  return tracker;
};