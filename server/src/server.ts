import express from "express";
import cors from "cors";

import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";
import { sessionMiddleware } from "./config/session.js";
import authRoutes from "./routes/auth.routes.js";
import trackerRoutes from "./routes/tracker.routes.js";
import dailyEntryRoutes from "./routes/daily-entry.routes.js";
import statsRoutes from "./routes/stats.routes.js";
import dailyTaskRoutes from "./routes/daily-task.routes.js";
import memoryRoutes from "./routes/memory.routes.js";
import communityRoutes from "./routes/community.routes.js";

import passport from "./config/passport.js";


const app = express();

app.set("trust proxy", 1);
// Middleware
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  }),
);

app.use(express.json());
app.use(sessionMiddleware);
app.use(passport.initialize());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/trackers", trackerRoutes);
app.use("/api/entries", dailyEntryRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/tasks", dailyTaskRoutes);
app.use("/api/memories", memoryRoutes);
app.use("/api/community", communityRoutes);


// Health check
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "StreakBase API is running!",
  });
});

// Start application
const startServer = async (): Promise<void> => {
  try {
    await connectDB();

    app.listen(env.PORT, () => {
      console.log(`StreakBase server running on port ${env.PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

void startServer();