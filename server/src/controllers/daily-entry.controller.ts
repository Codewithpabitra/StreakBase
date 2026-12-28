import type { Request, Response } from "express";
import mongoose from "mongoose";
import { ZodError } from "zod";

import { upsertDailyEntrySchema } from "../validators/daily-entry.validator.js";

import {
  upsertDailyEntry,
  getDailyEntries,
} from "../services/daily-entry.service.js";

export const saveDailyEntry = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const userId = req.session.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const { trackerId } = req.params;

    if (
      typeof trackerId !== "string" ||
      !mongoose.isValidObjectId(trackerId)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid tracker ID",
      });
      return;
    }

    const input = upsertDailyEntrySchema.parse(req.body);

    const entry = await upsertDailyEntry(
      userId,
      trackerId,
      input,
    );

    res.status(200).json({
      success: true,
      data: entry,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        message: error.issues[0]?.message ?? "Invalid input",
      });
      return;
    }

    if (
      error instanceof Error &&
      (error.message === "Tracker not found" ||
        error.message === "Active tracker not found")
    ) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Save daily entry error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to save daily entry",
    });
  }
};

export const getEntries = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const userId = req.session.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const trackerId = req.query.trackerId;

    if (
      trackerId !== undefined &&
      (typeof trackerId !== "string" ||
        !mongoose.isValidObjectId(trackerId))
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid tracker ID",
      });
      return;
    }

    const entries = await getDailyEntries(
      userId,
      trackerId as string | undefined,
    );

    res.status(200).json({
      success: true,
      data: entries,
    });
  } catch (error) {
    console.error("Get daily entries error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch daily entries",
    });
  }
};