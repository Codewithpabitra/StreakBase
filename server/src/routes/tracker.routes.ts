import { Router } from "express";

import { requireAuth } from "../middleware/auth.middleware.js";

import {
  createTracker,
  getTrackers,
  updateTracker,
  deleteTracker,
} from "../controllers/tracker.controller.js";

const router = Router();

// All tracker routes require authentication.
router.use(requireAuth);

router.post("/", createTracker);
router.get("/", getTrackers);
router.patch("/:trackerId", updateTracker);
router.delete("/:trackerId", deleteTracker);

export default router;