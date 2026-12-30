import mongoose from "mongoose";
import DailyEntry from "../models/daily-entry.model.js";
import Tracker from "../models/tracker.model.js";

const DAY_IN_MS = 24 * 60 * 60 * 1000;

interface ActivityEntry {
  date: string;
  completed: boolean;
}

interface PeriodStats {
  startDate: string;
  endDate: string;
  eligibleDays: number;
  completedDays: number;
  missedDays: number;
  totalContributions: number;
  consistency: number;
  dailyActivity: {
    date: string;
    count: number;
    completed: boolean;
  }[];
}

const formatDate = (date: Date): string =>
  date.toISOString().slice(0, 10);

const parseDate = (date: string): Date =>
  new Date(`${date}T00:00:00.000Z`);

const addDays = (date: string, days: number): string => {
  const result = parseDate(date);
  result.setUTCDate(result.getUTCDate() + days);
  return formatDate(result);
};

const getDaysBetween = (start: string, end: string): number => {
  const difference = parseDate(end).getTime() - parseDate(start).getTime();
  return Math.floor(difference / DAY_IN_MS) + 1;
};

const getMaxDate = (first: string, second: string): string =>
  first > second ? first : second;

const getMinDate = (first: string, second: string): string =>
  first < second ? first : second;

const getPeriodStats = (
  entries: Map<string, boolean>,
  periodStart: string,
  periodEnd: string,
  trackerStart: string,
  today: string,
): PeriodStats => {
  const startDate = getMaxDate(periodStart, trackerStart);
  const endDate = getMinDate(periodEnd, today);

  if (startDate > endDate) {
    return {
      startDate: periodStart,
      endDate: periodEnd,
      eligibleDays: 0,
      completedDays: 0,
      missedDays: 0,
      totalContributions: 0,
      consistency: 0,
      dailyActivity: [],
    };
  }

  const eligibleDays = getDaysBetween(startDate, endDate);
  const dailyActivity: PeriodStats["dailyActivity"] = [];

  let completedDays = 0;

  for (
    let currentDate = startDate;
    currentDate <= endDate;
    currentDate = addDays(currentDate, 1)
  ) {
    const completed = entries.get(currentDate) === true;

    if (completed) {
      completedDays++;
    }

    dailyActivity.push({
      date: currentDate,
      count: completed ? 1 : 0,
      completed,
    });
  }

  const missedDays = eligibleDays - completedDays;

  return {
    startDate,
    endDate,
    eligibleDays,
    completedDays,
    missedDays,
    totalContributions: completedDays,
    consistency:
      eligibleDays > 0
        ? Math.round((completedDays / eligibleDays) * 100)
        : 0,
    dailyActivity,
  };
};

const getLongestStreak = (completedDates: string[]): number => {
  let longestStreak = 0;
  let currentStreak = 0;
  let previousDate: string | null = null;

  for (const date of completedDates) {
    if (previousDate && addDays(previousDate, 1) === date) {
      currentStreak++;
    } else {
      currentStreak = 1;
    }

    longestStreak = Math.max(longestStreak, currentStreak);
    previousDate = date;
  }

  return longestStreak;
};

const getCurrentStreak = (
  completedDates: Set<string>,
  today: string,
): number => {
  const yesterday = addDays(today, -1);

  if (!completedDates.has(today) && !completedDates.has(yesterday)) {
    return 0;
  }

  let streak = 0;
  let cursor = completedDates.has(today) ? today : yesterday;

  while (completedDates.has(cursor)) {
    streak++;
    cursor = addDays(cursor, -1);
  }

  return streak;
};

const getComparison = (
  current: PeriodStats,
  previous: PeriodStats,
) => ({
  current,
  previous,
  change: {
    totalContributions:
      current.totalContributions - previous.totalContributions,
    completedDays: current.completedDays - previous.completedDays,
    missedDays: current.missedDays - previous.missedDays,
    consistency: current.consistency - previous.consistency,
  },
});

export const getContributionStats = async (
  userId: string,
  trackerId: string,
  year: number,
) => {
  const tracker = await Tracker.findOne({
    _id: trackerId,
    userId,
  }).select("createdAt");

  if (!tracker) {
    throw new Error("Tracker not found");
  }

  const userObjectId = new mongoose.Types.ObjectId(userId);
  const trackerObjectId = new mongoose.Types.ObjectId(trackerId);

  const today = formatDate(new Date());
  const trackerStart = formatDate(tracker.createdAt);

  // Fetch all recorded entries for accurate streak calculations.
  const entries = await DailyEntry.find({
    userId: userObjectId,
    trackerId: trackerObjectId,
    date: {
      $gte: trackerStart,
      $lte: today,
    },
  })
    .select("date completed")
    .sort({ date: 1 })
    .lean<ActivityEntry[]>();

  const entryMap = new Map<string, boolean>(
    entries.map((entry) => [entry.date, entry.completed]),
  );

  const completedDates = entries
    .filter((entry) => entry.completed)
    .map((entry) => entry.date);

  const completedDateSet = new Set(completedDates);

  // Existing yearly contribution heatmap.
  const yearEntries = entries.filter(
    (entry) => entry.completed && entry.date.startsWith(`${year}-`),
  );

  const contributions = yearEntries.map((entry) => ({
    date: entry.date,
    count: 1,
    level: 4,
  }));

  // Weekly overview: Monday through today.
  const todayDate = parseDate(today);
  const weekday = todayDate.getUTCDay();
  const daysSinceMonday = (weekday + 6) % 7;

  const weekStart = addDays(today, -daysSinceMonday);

  const weekly = getPeriodStats(
    entryMap,
    weekStart,
    addDays(weekStart, 6),
    trackerStart,
    today,
  );

  // Previous week: same number of elapsed days.
  const previousWeekStart = addDays(weekStart, -7);
  const previousWeekEnd = addDays(
    previousWeekStart,
    Math.max(daysSinceMonday, 0),
  );

  const previousWeekly = getPeriodStats(
    entryMap,
    previousWeekStart,
    previousWeekEnd,
    trackerStart,
    today,
  );

  // Monthly overview: first day of this month through today.
  const currentMonthStart = `${today.slice(0, 7)}-01`;

  const monthly = getPeriodStats(
    entryMap,
    currentMonthStart,
    addDays(
      addDays(currentMonthStart, 32).slice(0, 7) + "-01",
      -1,
    ),
    trackerStart,
    today,
  );

  // Previous month: compare equivalent month-to-date periods.
  const previousMonthLastDay = addDays(currentMonthStart, -1);
  const previousMonthStart = `${previousMonthLastDay.slice(0, 7)}-01`;

  const previousMonthDay = Math.min(
    todayDate.getUTCDate(),
    parseDate(previousMonthLastDay).getUTCDate(),
  );

  const previousMonthEnd = `${previousMonthStart.slice(0, 7)}-${String(
    previousMonthDay,
  ).padStart(2, "0")}`;

  const previousMonthly = getPeriodStats(
    entryMap,
    previousMonthStart,
    previousMonthEnd,
    trackerStart,
    today,
  );

  // Twelve-month trend for the selected year.
  const monthlyTrend = Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;
    const monthStart = `${year}-${String(month).padStart(2, "0")}-01`;

    const nextMonthStart =
      month === 12
        ? `${year + 1}-01-01`
        : `${year}-${String(month + 1).padStart(2, "0")}-01`;

    const monthEnd = addDays(nextMonthStart, -1);

    const stats = getPeriodStats(
      entryMap,
      monthStart,
      monthEnd,
      trackerStart,
      today,
    );

    return {
      month,
      label: parseDate(monthStart).toLocaleDateString("en-US", {
        month: "short",
        timeZone: "UTC",
      }),
      ...stats,
    };
  });

  return {
    year,
    totalContributions: yearEntries.length,
    currentStreak: getCurrentStreak(completedDateSet, today),
    longestStreak: getLongestStreak(completedDates),
    contributions,

    weekly,
    monthly,
    monthlyTrend,

    comparison: {
      weekly: getComparison(weekly, previousWeekly),
      monthly: getComparison(monthly, previousMonthly),
    },
  };
};