import { Router } from "express";

import { requireAuth } from "../middleware/auth.middleware.js";
import { getStats } from "../controllers/stats.controller.js";

const router = Router();

router.use(requireAuth);

router.get("/:trackerId", getStats);

export default router;