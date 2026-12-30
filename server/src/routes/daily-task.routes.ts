import { Router } from "express";

import { requireAuth } from "../middleware/auth.middleware.js";

import {
  createTask,
  getTasks,
  updateTask,
  toggleTask,
  deleteTask,
} from "../controllers/daily-task.controller.js";

const router = Router();

router.use(requireAuth);

router.post("/:trackerId", createTask);
router.get("/:trackerId", getTasks);

router.patch("/:taskId/toggle", toggleTask);
router.patch("/:taskId", updateTask);

router.delete("/:taskId", deleteTask);

export default router;