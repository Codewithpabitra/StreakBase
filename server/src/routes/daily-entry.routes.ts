import { Router } from "express";

import { requireAuth } from "../middleware/auth.middleware.js";
import {
  saveDailyEntry,
  getEntries,
} from "../controllers/daily-entry.controller.js";

const router = Router();

router.use(requireAuth);

router.get("/", getEntries);
router.put("/:trackerId", saveDailyEntry);

export default router;