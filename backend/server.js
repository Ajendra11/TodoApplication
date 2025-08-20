const express = require("express");
const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");

// Routes
const todoRoute = require("./routes/todoRoute");
// const uploadRoute = require("./routes/uploadRoute");

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware for parsing JSON & URL-encoded data
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// Serve static files (CSS, JS, images)
// app.use("/static", express.static(path.join(__dirname, "../frontend")));
app.use(express.static(path.join(__dirname, "../frontend")));

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URL, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ Connected to todo database"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// ------------------ Frontend Routes ------------------
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/html/pages.html"));
});

app.get("/pages", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/html/pages.html"));
});

// ------------------ API Routes ------------------
app.use("/api/todos", todoRoute);

// ------------------ Server ------------------
app.listen(port, () => {
  console.log(`🚀 Server running at: http://localhost:${port}`);
});
