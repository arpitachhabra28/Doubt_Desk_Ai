const express = require("express");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { protect } = require("../middleware/authMiddleware");
const Doubt = require("../models/Doubt");

const router = express.Router();

// Solve doubt and save it to MongoDB
router.post("/",  async (req, res) => {
  console.log("DOUBT ROUTE HIT");
  try {
    console.log("Doubt request recieved");
    const { subject, question } = req.body;

    if (!subject || !question) {
      return res.status(400).json({
        message: "Subject and question are required",
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        message: "Gemini API key is missing",
      });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash",
    });

    const prompt = `
You are DoubtDesk AI, a helpful study assistant.

Answer the student's question in simple and easy English.
Explain step by step when needed.
Keep the answer clear and relevant.
Use examples if helpful.

Subject: ${subject}
Question: ${question}
`;
    console.log("Gemini request started");

    const result = await model.generateContent(prompt);
    console.log("Gemini response recieved");

    const aiAnswer = result.response.text();

    // Get logged-in user's ID
    const userId = req.user.id || req.user._id || req.user.userId;

    if (!userId) {
      return res.status(401).json({
        message: "User ID not found",
      });
    }

    // Save doubt in MongoDB
    const savedDoubt = await Doubt.create({
      userId,
      subject,
      question,
      aiAnswer,
    });

    return res.status(200).json({
      message: "Doubt solved and saved successfully",
      subject,
      question,
      aiAnswer,
      doubtId: savedDoubt._id,
    });
  } catch (error) {
  console.error("Doubt solving error:", error);

  const isQuotaError =
    error.status === 429 ||
    error.message?.includes("429") ||
    error.message?.includes("Too Many Requests");

  return res.status(isQuotaError ? 429 : 500).json({
    message: isQuotaError
      ? "AI usage limit reached. Please try again later."
      : "Failed to solve doubt",
  });
}
  
});

// Get logged-in user's doubt history
router.get("/history", protect, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id || req.user.userId;

    const doubts = await Doubt.find({studentId: userId }).sort({
      createdAt: -1,
    });
    const formattedDoubts = doubts.map((doubt) => ({
  ...doubt.toObject(),
  answer: doubt.aiAnswer,
}));


    return res.status(200).json(formattedDoubts);
  } catch (error) {
    console.error("Doubt history error:", error);

    return res.status(500).json({
      message: "Failed to fetch doubt history",
      error: error.message,
    });
  }
});

module.exports = router;