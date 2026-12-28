import mongoose from "mongoose";

import DailyEntry from "../models/daily-entry.model.js";
import Tracker from "../models/tracker.model.js";

export const getContributionStats = async (
  userId: string,
  trackerId: string,
  year: number,
) => {
  const trackerExists = await Tracker.exists({
    _id: trackerId,
    userId,
  });

  if (!trackerExists) {
    throw new Error("Tracker not found");
  }

  const entries = await DailyEntry.find({
    userId: new mongoose.Types.ObjectId(userId),
    trackerId: new mongoose.Types.ObjectId(trackerId),
    date: {
      $gte: `${year}-01-01`,
      $lte: `${year}-12-31`,
    },
    completed: true,
  }).sort({ date: 1 });

  const contributions = entries.map((entry) => ({
    date: entry.date,
    count: 1,
    level: 4,
  }));

  const dates = new Set(entries.map((entry) => entry.date));

  let longestStreak = 0;
  let streak = 0;
  let previousDate: Date | null = null;

  for (const entry of entries) {
    const currentDate = new Date(`${entry.date}T00:00:00Z`);

    if (
      previousDate &&
      currentDate.getTime() - previousDate.getTime() === 86400000
    ) {
      streak++;
    } else {
      streak = 1;
    }

    longestStreak = Math.max(longestStreak, streak);
    previousDate = currentDate;
  }

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000)
    .toISOString()
    .slice(0, 10);

  let currentStreak = 0;

  if (dates.has(today) || dates.has(yesterday)) {
    currentStreak = streak;
  }

  return {
    year,
    totalContributions: entries.length,
    currentStreak,
    longestStreak,
    contributions,
  };
};