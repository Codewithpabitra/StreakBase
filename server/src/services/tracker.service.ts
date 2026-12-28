import mongoose from "mongoose";

import Tracker from "../models/tracker.model.js";

import type {
  CreateTrackerInput,
  UpdateTrackerInput,
} from "../validators/tracker.validator.js";

// Create a new tracker
export const createTracker = async (
  userId: string,
  input: CreateTrackerInput,
) => {
  const tracker = await Tracker.create({
    userId: new mongoose.Types.ObjectId(userId),
    name: input.name,
    description: input.description,
    color: input.color,
  });

  return tracker;
};

// Get all trackers belonging to a user
export const getUserTrackers = async (userId: string) => {
  const trackers = await Tracker.find({
    userId,
  }).sort({ createdAt: -1 });

  return trackers;
};

// Update an existing tracker
export const updateTracker = async (
  userId: string,
  trackerId: string,
  input: UpdateTrackerInput,
) => {
  const tracker = await Tracker.findOneAndUpdate(
    {
      _id: trackerId,
      userId,
    },
    {
      $set: input,
    },
    {
      new: true,
      runValidators: true,
    },
  );

  return tracker;
};

// Delete a tracker
export const deleteTracker = async (
  userId: string,
  trackerId: string,
) => {
  const tracker = await Tracker.findOneAndDelete({
    _id: trackerId,
    userId,
  });

  return tracker;
};