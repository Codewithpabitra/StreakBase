import mongoose from "mongoose";
import DailyEntry from "../models/daily-entry.model.js";
import Tracker from "../models/tracker.model.js";

const DAY_IN_MS = 24 * 60 * 60 * 1000;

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

  const userObjectId = new mongoose.Types.ObjectId(userId);
  const trackerObjectId = new mongoose.Types.ObjectId(trackerId);

  const entries = await DailyEntry.find({
    userId: userObjectId,
    trackerId: trackerObjectId,
    date: {
      $gte: `${year - 1}-12-31`,
      $lte: `${year + 1}-01-01`,
    },
    completed: true,
  }).sort({ date: 1 });

  const yearEntries = entries.filter(
    (entry) => entry.date.startsWith(`${year}-`),
  );

  const contributions = yearEntries.map((entry) => ({
    date: entry.date,
    count: 1,
    level: 4,
  }));

  const allDates = new Set(entries.map((entry) => entry.date));

  let longestStreak = 0;
  let streak = 0;
  let previousDate: number | null = null;

  for (const entry of entries) {
    const currentDate = new Date(
      `${entry.date}T00:00:00Z`,
    ).getTime();

    if (
      previousDate !== null &&
      currentDate - previousDate === DAY_IN_MS
    ) {
      streak++;
    } else {
      streak = 1;
    }

    longestStreak = Math.max(longestStreak, streak);
    previousDate = currentDate;
  }

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - DAY_IN_MS)
    .toISOString()
    .slice(0, 10);

  let currentStreak = 0;

  if (allDates.has(today) || allDates.has(yesterday)) {
    const startingDate = allDates.has(today) ? today : yesterday;
    let cursor = new Date(`${startingDate}T00:00:00Z`).getTime();

    while (allDates.has(new Date(cursor).toISOString().slice(0, 10))) {
      currentStreak++;
      cursor -= DAY_IN_MS;
    }
  }

  return {
    year,
    totalContributions: yearEntries.length,
    currentStreak,
    longestStreak,
    contributions,
  };
};