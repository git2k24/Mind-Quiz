const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Import Routes (server.js is at project root)
const authRoutes = require("./backend/routes/authRoutes");
const quizRoutes = require("./backend/routes/quizRoutes");
const resultRoutes = require("./backend/routes/resultRoutes");

// Health check
app.get("/", (req, res) => {
  res.send("Quiz App Backend Running ✅");
});

// Mount routes
app.use("/api/auth", authRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/results", resultRoutes);

// Connect MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected ✅"))
  .catch((err) => {
    console.error("MongoDB connection error ❌", err.message);
    process.exit(1);
  });

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
