import type { Request, Response } from "express";
import mongoose from "mongoose";
import { ZodError } from "zod";

import {
  createDailyTaskSchema,
  updateDailyTaskSchema,
} from "../validators/daily-task.validator.js";

import {
  createDailyTask,
  getDailyTasks,
  updateDailyTask,
  toggleDailyTask,
  deleteDailyTask,
} from "../services/daily-task.service.js";

// Create task
export const createTask = async (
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

    const input = createDailyTaskSchema.parse(req.body);

    const task = await createDailyTask(
      userId,
      trackerId,
      input,
    );

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task,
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
      error.message === "Active tracker not found"
    ) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Create task error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create task",
    });
  }
};

// Get tasks for a tracker
export const getTasks = async (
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

    const date = req.query.date;

    if (date !== undefined && typeof date !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid date",
      });
      return;
    }

    const tasks = await getDailyTasks(
      userId,
      trackerId,
      date as string | undefined,
    );

    res.status(200).json({
      success: true,
      data: tasks,
    });
  } catch (error) {
    console.error("Get tasks error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch tasks",
    });
  }
};

// Update task
export const updateTask = async (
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

    const { taskId } = req.params;

    if (
      typeof taskId !== "string" ||
      !mongoose.isValidObjectId(taskId)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
      return;
    }

    const input = updateDailyTaskSchema.parse(req.body);

    const task = await updateDailyTask(
      userId,
      taskId,
      input,
    );

    if (!task) {
      res.status(404).json({
        success: false,
        message: "Task not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: task,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        message: error.issues[0]?.message ?? "Invalid input",
      });
      return;
    }

    console.error("Update task error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update task",
    });
  }
};

// Toggle task completion
export const toggleTask = async (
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

    const { taskId } = req.params;

    if (
      typeof taskId !== "string" ||
      !mongoose.isValidObjectId(taskId)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
      return;
    }

    const task = await toggleDailyTask(userId, taskId);

    if (!task) {
      res.status(404).json({
        success: false,
        message: "Task not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Task completion updated",
      data: task,
    });
  } catch (error) {
    console.error("Toggle task error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update task completion",
    });
  }
};

// Delete task
export const deleteTask = async (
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

    const { taskId } = req.params;

    if (
      typeof taskId !== "string" ||
      !mongoose.isValidObjectId(taskId)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
      return;
    }

    const task = await deleteDailyTask(userId, taskId);

    if (!task) {
      res.status(404).json({
        success: false,
        message: "Task not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.error("Delete task error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete task",
    });
  }
};