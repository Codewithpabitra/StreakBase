import mongoose from "mongoose";

import DailyEntry from "../models/daily-entry.model.js";
import Tracker from "../models/tracker.model.js";
import type { UpsertDailyEntryInput } from "../validators/daily-entry.validator.js";

export const upsertDailyEntry = async (
  userId: string,
  trackerId: string,
  input: UpsertDailyEntryInput,
) => {
  const trackerExists = await Tracker.exists({
    _id: trackerId,
    userId,
  });

  if (!trackerExists) {
    throw new Error("Tracker not found");
  }

  return DailyEntry.findOneAndUpdate(
    {
      userId: new mongoose.Types.ObjectId(userId),
      trackerId: new mongoose.Types.ObjectId(trackerId),
      date: input.date,
    },
    {
      $set: {
        completed: input.completed,
        note: input.note,
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  );
};

export const getDailyEntries = async (
  userId: string,
  trackerId?: string,
) => {
  const filter: {
    userId: mongoose.Types.ObjectId;
    trackerId?: mongoose.Types.ObjectId;
  } = {
    userId: new mongoose.Types.ObjectId(userId),
  };

  if (trackerId) {
    filter.trackerId = new mongoose.Types.ObjectId(trackerId);
  }

  return DailyEntry.find(filter).sort({ date: -1 });
};