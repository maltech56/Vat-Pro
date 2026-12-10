"use strict";

const express = require("express");
const rateLimit = require("express-rate-limit");
const authMiddleware = require("../middleware/authMiddleware");
const { validateQuestion, askHelp } = require("../services/supportChatService");

const router = express.Router();
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `help-user-${req.user.id}`,
  message: { error: "Too many help questions. Please try again later." }
});

router.use(authMiddleware);
router.use((req, res, next) => {
  if (process.env.ENABLE_HELP_ASSISTANT !== "true") {
    return res.status(503).json({
      code: "HELP_ASSISTANT_DISABLED",
      error: "The help assistant is not available yet."
    });
  }
  if (!req.user || !Number.isSafeInteger(Number(req.user.id))) {
    return res.status(401).json({ error: "An authenticated user is required." });
  }
  next();
});

router.post("/ask", limiter, async (req, res) => {
  const question = validateQuestion(req.body?.question);
  if (!question) {
    return res.status(400).json({ error: "Question must contain 1-600 characters." });
  }
  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({ error: "Help assistant is not configured." });
  }

  try {
    const answer = await askHelp(question);
    return res.json({ answer });
  } catch (error) {
    // Never log submitted questions, AI prompts, tokens, or upstream response bodies.
    console.error("Help assistant request failed:", error.name || "Error");
    return res.status(502).json({ error: "Help assistant is temporarily unavailable." });
  }
});

module.exports = router;
