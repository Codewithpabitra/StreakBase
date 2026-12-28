import mongoose from "mongoose";

import Tracker from "../models/tracker.model.js";
import DailyEntry from "../models/daily-entry.model.js";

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

  await DailyEntry.deleteMany({
    userId: new mongoose.Types.ObjectId(userId),
    trackerId: tracker._id,
  });

  return tracker;
};