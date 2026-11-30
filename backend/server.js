const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const doubtRoutes = require("./routes/doubtRoutes");
const testRoutes = require("./routes/testRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get("/", (req, res) => {
  res.json({ message: "DoubtDesk AI API is working" });
});

app.use("/api/auth", authRoutes);
app.use("/api/doubts", doubtRoutes);
app.use("/api/tests", testRoutes);

// Database connection
const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  const mongoURI = process.env.MONGO_URI;

  if (!mongoURI) {
    throw new Error("MONGO_URI missing in environment variables");
  }

  await mongoose.connect(mongoURI);
  console.log("MongoDB Connected");
};

// Local development
const PORT = process.env.PORT || 5000;

if (require.main === module) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    })
    .catch((error) => {
      console.error("Server error:", error.message);
    });
}

module.exports = { app, connectDB };