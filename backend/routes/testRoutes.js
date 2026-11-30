const express = require("express");
const router = express.Router();

const { protect, authorize } = require("../middleware/authMiddleware");

// Student route
router.get("/student", protect, (req, res) => {
  res.json({
    message: "Student route accessed successfully",
    user: req.user
  });
});

// Teacher route
router.get("/teacher", protect, authorize("teacher"), (req, res) => {
  res.json({
    message: "Teacher route accessed successfully",
    user: req.user
  });
});

// Admin route
router.get("/admin", protect, authorize("admin"), (req, res) => {
  res.json({
    message: "Admin route accessed successfully",
    user: req.user
  });
});

module.exports = router;