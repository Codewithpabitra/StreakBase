import type { Request, Response } from "express";
import { ZodError } from "zod";

import { getContributionStats } from "../services/stats.service.js";
import {
  statsParamsSchema,
  statsQuerySchema,
} from "../validators/stats.validator.js";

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

    const { trackerId } = statsParamsSchema.parse(req.params);
    const { year } = statsQuerySchema.parse(req.query);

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
    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.issues,
      });
      return;
    }

    if (error instanceof Error && error.message === "Tracker not found") {
      res.status(404).json({
        success: false,
        message: "Tracker not found",
      });
      return;
    }

    console.error("Get stats error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch contribution statistics",
    });
  }
};