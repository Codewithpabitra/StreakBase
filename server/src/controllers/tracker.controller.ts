import type { Request, Response } from "express";
import mongoose from "mongoose";
import { ZodError } from "zod";

import {
    createTrackerSchema,
    updateTrackerSchema,
} from "../validators/tracker.validator.js";

import {
    createTracker as createTrackerService,
    getUserTrackers,
    updateTracker as updateTrackerService,
    deleteTracker as deleteTrackerService,
} from "../services/tracker.service.js";

// Create tracker
export const createTracker = async (
    req: Request,
    res: Response,
): Promise<void> => {
    try {
        const validatedData = createTrackerSchema.parse(req.body);

        const tracker = await createTrackerService(
            req.session.userId!,
            validatedData,
        );

        res.status(201).json({
            success: true,
            message: "Tracker created successfully",
            data: { tracker },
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

        console.error("Create tracker error:", error);

        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// Get all user trackers
export const getTrackers = async (
    req: Request,
    res: Response,
): Promise<void> => {
    try {
        const trackers = await getUserTrackers(req.session.userId!);

        res.status(200).json({
            success: true,
            data: { trackers },
        });
    } catch (error) {
        console.error("Get trackers error:", error);

        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// Update tracker
export const updateTracker = async (
    req: Request,
    res: Response,
): Promise<void> => {
    try {
        const { trackerId } = req.params;

        if (typeof trackerId !== "string" ||
            !mongoose.isValidObjectId(trackerId)) {
            res.status(400).json({
                success: false,
                message: "Invalid tracker ID",
            });
            return;
        }

        const validatedData = updateTrackerSchema.parse(req.body);

        const tracker = await updateTrackerService(
            req.session.userId!,
            trackerId,
            validatedData,
        );

        if (!tracker) {
            res.status(404).json({
                success: false,
                message: "Tracker not found",
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Tracker updated successfully",
            data: { tracker },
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

        console.error("Update tracker error:", error);

        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// Delete tracker
export const deleteTracker = async (
    req: Request,
    res: Response,
): Promise<void> => {
    try {
        const { trackerId } = req.params;

        if (typeof trackerId !== "string" ||
            !mongoose.isValidObjectId(trackerId)) {
            res.status(400).json({
                success: false,
                message: "Invalid tracker ID",
            });
            return;
        }

        const tracker = await deleteTrackerService(
            req.session.userId!,
            trackerId,
        );

        if (!tracker) {
            res.status(404).json({
                success: false,
                message: "Tracker not found",
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Tracker deleted successfully",
        });
    } catch (error) {
        console.error("Delete tracker error:", error);

        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};