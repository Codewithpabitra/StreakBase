import mongoose from "mongoose";

import DailyTask from "../models/daily-task.model.js";
import Tracker from "../models/tracker.model.js";

interface TaskEntry {
  date: string;
  completed: boolean;
}

interface DailySummary {
  date: string;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  level: number;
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
    totalTasks: number;
    completedTasks: number;
    completionRate: number;
    level: number;
  }[];
}

const formatDate = (date: Date): string =>
  date.toISOString().slice(0, 10);

// Get today's date using the India timezone.
export const getTodayInIndia = (): string => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
};

const parseDate = (date: string): Date =>
  new Date(`${date}T00:00:00.000Z`);

export const addDays = (date: string, days: number): string => {
  const result = parseDate(date);
  result.setUTCDate(result.getUTCDate() + days);
  return formatDate(result);
};

const getMinDate = (first: string, second: string): string =>
  first < second ? first : second;

const getContributionLevel = (completionRate: number): number => {
  if (completionRate === 0) return 0;
  if (completionRate <= 25) return 1;
  if (completionRate <= 50) return 2;
  if (completionRate <= 75) return 3;
  return 4;
};

const getPeriodStats = (
  dailyMap: Map<string, DailySummary>,
  periodStart: string,
  periodEnd: string,
  today: string,
): PeriodStats => {
  const startDate = periodStart;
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

  const dailyActivity: PeriodStats["dailyActivity"] = [];

  let eligibleDays = 0;
  let completedDays = 0;
  let missedDays = 0;
  let completedTasks = 0;

  for (
    let currentDate = startDate;
    currentDate <= endDate;
    currentDate = addDays(currentDate, 1)
  ) {
    const summary = dailyMap.get(currentDate);

    if (!summary) continue;

    eligibleDays++;
    completedTasks += summary.completedTasks;

    if (summary.completedTasks > 0) completedDays++;
    if (summary.completedTasks === 0) missedDays++;

    dailyActivity.push({
      date: summary.date,
      count: summary.completedTasks,
      completed: summary.completedTasks > 0,
      totalTasks: summary.totalTasks,
      completedTasks: summary.completedTasks,
      completionRate: summary.completionRate,
      level: summary.level,
    });
  }

  const consistency =
    eligibleDays > 0
      ? Math.round(
          dailyActivity.reduce(
            (sum, day) => sum + day.completionRate,
            0,
          ) / eligibleDays,
        )
      : 0;

  return {
    startDate,
    endDate,
    eligibleDays,
    completedDays,
    missedDays,
    totalContributions: completedTasks,
    consistency,
    dailyActivity,
  };
};

export const getLongestStreak = (activeDates: string[]): number => {
  let longestStreak = 0;
  let currentStreak = 0;
  let previousDate: string | null = null;

  for (const date of activeDates) {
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

export const getCurrentStreak = (
  activeDates: Set<string>,
  today: string,
): number => {
  const yesterday = addDays(today, -1);

  if (!activeDates.has(today) && !activeDates.has(yesterday)) {
    return 0;
  }

  let streak = 0;
  let cursor = activeDates.has(today) ? today : yesterday;

  while (activeDates.has(cursor)) {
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
  }).select("_id goal");

  if (!tracker) {
    throw new Error("Tracker not found");
  }

  const userObjectId = new mongoose.Types.ObjectId(userId);
  const trackerObjectId = new mongoose.Types.ObjectId(trackerId);

  // Use India-local date instead of UTC date.
  const today = getTodayInIndia();

  const tasks = await DailyTask.find({
    userId: userObjectId,
    trackerId: trackerObjectId,
    date: {
      $lte: today,
    },
  })
    .select("date completed")
    .sort({ date: 1 })
    .lean<TaskEntry[]>();

  const groupedTasks = new Map<
    string,
    { totalTasks: number; completedTasks: number }
  >();

  for (const task of tasks) {
    const existing = groupedTasks.get(task.date) ?? {
      totalTasks: 0,
      completedTasks: 0,
    };

    existing.totalTasks++;

    if (task.completed) existing.completedTasks++;

    groupedTasks.set(task.date, existing);
  }

  const dailyMap = new Map<string, DailySummary>();

  for (const [date, data] of groupedTasks) {
    const completionRate = Math.round(
      (data.completedTasks / data.totalTasks) * 100,
    );

    dailyMap.set(date, {
      date,
      totalTasks: data.totalTasks,
      completedTasks: data.completedTasks,
      completionRate,
      level: getContributionLevel(completionRate),
      completed: data.completedTasks > 0,
    });
  }

  // Calculate goal progress across all years.
  let goalProgress = null;

  if (tracker.goal) {
    const goalStartDate = formatDate(
      new Date(tracker.goal.startDate),
    );

    const goalDays = [...dailyMap.values()].filter(
      (day) => day.date >= goalStartDate && day.date <= today,
    );

    const completedTasks = goalDays.reduce(
      (sum, day) => sum + day.completedTasks,
      0,
    );

    const completedDays = goalDays.filter(
      (day) => day.completedTasks > 0,
    ).length;

    const current =
      tracker.goal.type === "quantity"
        ? completedTasks
        : completedDays;

    const percentage = Math.min(
      100,
      Math.round((current / tracker.goal.target) * 100),
    );

    goalProgress = {
      type: tracker.goal.type,
      target: tracker.goal.target,
      unit: tracker.goal.unit,
      startDate: goalStartDate,
      deadline: tracker.goal.deadline
        ? formatDate(new Date(tracker.goal.deadline))
        : undefined,
      current,
      percentage,
      remaining: Math.max(0, tracker.goal.target - current),
      isCompleted: current >= tracker.goal.target,
    };
  }

  const activeDates = [...dailyMap.values()]
    .filter((day) => day.completedTasks > 0)
    .map((day) => day.date)
    .sort();

  const activeDateSet = new Set(activeDates);

  const yearEntries = [...dailyMap.values()].filter(
    (day) => day.date.startsWith(`${year}-`),
  );

  const contributions = yearEntries.map((day) => ({
    date: day.date,
    count: day.completedTasks,
    level: day.level,
    totalTasks: day.totalTasks,
    completedTasks: day.completedTasks,
    completionRate: day.completionRate,
  }));

  const totalContributions = yearEntries.reduce(
    (sum, day) => sum + day.completedTasks,
    0,
  );

  const todayDate = parseDate(today);
  const weekday = todayDate.getUTCDay();
  const daysSinceMonday = (weekday + 6) % 7;

  const weekStart = addDays(today, -daysSinceMonday);

  const weekly = getPeriodStats(
    dailyMap,
    weekStart,
    addDays(weekStart, 6),
    today,
  );

  const previousWeekStart = addDays(weekStart, -7);
  const previousWeekEnd = addDays(
    previousWeekStart,
    daysSinceMonday,
  );

  const previousWeekly = getPeriodStats(
    dailyMap,
    previousWeekStart,
    previousWeekEnd,
    today,
  );

  const currentMonthStart = `${today.slice(0, 7)}-01`;

  const nextMonthStart = addDays(
    addDays(currentMonthStart, 32).slice(0, 7) + "-01",
    0,
  );

  const monthly = getPeriodStats(
    dailyMap,
    currentMonthStart,
    addDays(nextMonthStart, -1),
    today,
  );

  const previousMonthLastDay = addDays(currentMonthStart, -1);
  const previousMonthStart = `${previousMonthLastDay.slice(0, 7)}-01`;

  const previousMonthDay = Math.min(
    todayDate.getUTCDate(),
    parseDate(previousMonthLastDay).getUTCDate(),
  );

  const previousMonthEnd =
    `${previousMonthStart.slice(0, 7)}-${String(previousMonthDay).padStart(2, "0")}`;

  const previousMonthly = getPeriodStats(
    dailyMap,
    previousMonthStart,
    previousMonthEnd,
    today,
  );

  const monthlyTrend = Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;

    const monthStart =
      `${year}-${String(month).padStart(2, "0")}-01`;

    const nextMonthStart =
      month === 12
        ? `${year + 1}-01-01`
        : `${year}-${String(month + 1).padStart(2, "0")}-01`;

    const monthEnd = addDays(nextMonthStart, -1);

    const stats = getPeriodStats(
      dailyMap,
      monthStart,
      monthEnd,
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
    totalContributions,
    currentStreak: getCurrentStreak(activeDateSet, today),
    longestStreak: getLongestStreak(activeDates),
    contributions,
    weekly,
    monthly,
    monthlyTrend,
    goalProgress,
    comparison: {
      weekly: getComparison(weekly, previousWeekly),
      monthly: getComparison(monthly, previousMonthly),
    },
  };
};