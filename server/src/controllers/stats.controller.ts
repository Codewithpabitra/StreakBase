import type { Request, Response } from "express";
import mongoose from "mongoose";

import { getContributionStats } from "../services/stats.service.js";

export const getStats = async (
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
    const yearQuery = req.query.year;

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

    const year =
      yearQuery === undefined
        ? new Date().getFullYear()
        : Number(yearQuery);

    if (
      !Number.isInteger(year) ||
      year < 2000 ||
      year > 2100
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid year",
      });
      return;
    }

    const stats = await getContributionStats(
      userId,
      trackerId,
      year,
    );

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Tracker not found") {
      res.status(404).json({
        success: false,
        message: "Tracker not found",
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Failed to fetch contribution statistics",
    });
  }
};