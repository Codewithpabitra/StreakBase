import { Router, type RequestHandler } from "express";
import multer from "multer";
import { requireAuth } from "../middleware/auth.middleware.js";
import { create, getAll, remove } from "../controllers/memory.controller.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
}).single("photo");

const uploadPhoto: RequestHandler = (req, res, next) =>
  upload(req, res, (error) =>
    error ? res.status(400).json({ message: "Photo must be under 8 MB." }) : next(),
  );

// Blocks cross-site form posts that would ride on the session cookie
const requireAppHeader: RequestHandler = (req, res, next) => {
  if (req.get("X-Requested-With") === "StreakBase") next();
  else res.sendStatus(403);
};

const router = Router();
router.use(requireAuth);
router.get("/", getAll);
router.post("/", requireAppHeader, uploadPhoto, create);
router.delete("/:id", requireAppHeader, remove);

export default router;