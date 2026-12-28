import express from "express";
import cors from "cors";

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check route
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "StreakBase API is running!",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`StreakBase server running on port ${PORT}`);
});