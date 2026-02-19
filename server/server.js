const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");

// Load env first
dotenv.config();

// 🔥 IMPORT DB (THIS IS THE FIX)
require("./config/db");

const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const messageRoutes = require("./routes/messageRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/images", express.static(path.join(__dirname, "../client/public/images")));

// Routes
const categoryRoutes = require("./routes/categoryRoutes");
const adRoutes = require("./routes/adRoutes");

app.use("/api", userRoutes);
app.use("/api", authRoutes);
app.use("/api/adds", adRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/notifications", notificationRoutes);

// ✅ Health Check Endpoint (For Debugging)
app.get("/api/health", (req, res) => {
  console.log("Health Check Request Received from:", req.ip);
  res.json({
    status: "ok",
    message: "Server is reachable",
    timestamp: new Date().toISOString(),
    ip: req.ip
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("🔥 GLOBAL_ERROR:", err.stack);
  res.status(500).json({ message: "Internal Server Error", error: err.message });
});

// Root
app.get("/", (req, res) => {
  res.send("🚀 DesiConnect API Running...");
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, "0.0.0.0", () =>
  console.log(`✅ Server running on port ${PORT}`)
);
