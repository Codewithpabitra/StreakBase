import mongoose from "mongoose";

import DailyTask from "../models/daily-task.model.js";
import Tracker from "../models/tracker.model.js";

import type {
  CreateDailyTaskInput,
  UpdateDailyTaskInput,
} from "../validators/daily-task.validator.js";

export const createDailyTask = async (
  userId: string,
  trackerId: string,
  input: CreateDailyTaskInput,
) => {
  const tracker = await Tracker.findOne({
    _id: trackerId,
    userId,
    isActive: true,
  });

  if (!tracker) {
    throw new Error("Active tracker not found");
  }

  return DailyTask.create({
    userId: new mongoose.Types.ObjectId(userId),
    trackerId: new mongoose.Types.ObjectId(trackerId),
    date: input.date,
    title: input.title,
    completed: false,
    completedAt: null,
  });
};

export const getDailyTasks = async (
  userId: string,
  trackerId: string,
  date?: string,
) => {
  const filter: {
    userId: mongoose.Types.ObjectId;
    trackerId: mongoose.Types.ObjectId;
    date?: string;
  } = {
    userId: new mongoose.Types.ObjectId(userId),
    trackerId: new mongoose.Types.ObjectId(trackerId),
  };

  if (date) {
    filter.date = date;
  }

  return DailyTask.find(filter).sort({
    date: -1,
    createdAt: 1,
  });
};

export const updateDailyTask = async (
  userId: string,
  taskId: string,
  input: UpdateDailyTaskInput,
) => {
  return DailyTask.findOneAndUpdate(
    {
      _id: taskId,
      userId: new mongoose.Types.ObjectId(userId),
    },
    {
      $set: input,
    },
    {
      new: true,
      runValidators: true,
    },
  );
};

export const toggleDailyTask = async (
  userId: string,
  taskId: string,
) => {
  const task = await DailyTask.findOne({
    _id: taskId,
    userId: new mongoose.Types.ObjectId(userId),
  });

  if (!task) {
    return null;
  }

  task.completed = !task.completed;
  task.completedAt = task.completed ? new Date() : null;

  await task.save();

  return task;
};

export const deleteDailyTask = async (
  userId: string,
  taskId: string,
) => {
  return DailyTask.findOneAndDelete({
    _id: taskId,
    userId: new mongoose.Types.ObjectId(userId),
  });
};