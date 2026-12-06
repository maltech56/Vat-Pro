const express = require("express");
const rateLimit = require("express-rate-limit");
const { Resend } = require("resend");
const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const {
  normalizeDemoRequest,
  escapeHtml,
  escapeMultilineHtml,
} = require("../utils/demoRequestValidation");

const router = express.Router();
const resend = new Resend(process.env.RESEND_API_KEY);

// IP-based protection for the unauthenticated demo request endpoint.
// The application already uses trust proxy = 1 for its Render proxy.
const demoRequestLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many demo requests. Please try again later.",
  },
});

router.post("/seed", authMiddleware, (req, res) => {
  return res.status(403).json({
    code: "DEMO_SEED_DISABLED",
    error: "Demo data creation is unavailable during beta.",
  });
});

router.post("/demo-request", demoRequestLimiter, async (req, res) => {
  let request;
  try {
    request = normalizeDemoRequest(req.body);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Please check the demo request fields and try again.",
    });
  }

  const { fullName, companyName, email, phone, message } = request;

  try {
    await pool.query(
      `INSERT INTO demo_requests
       (full_name, company_name, email, phone, message)
       VALUES ($1, $2, $3, $4, $5)`,
      [fullName, companyName, email, phone, message]
    );

    // Escape untrusted text in both outgoing HTML emails.
    await resend.emails.send({
      from: "Maltech VAT Pro <noreply@maltechenterprises.com>",
      to: "malcolm@maltechenterprises.com",
      subject: "New Demo Request",
      html: `
        <h2>New Demo Request</h2>
        <p><strong>Full Name:</strong> ${escapeHtml(fullName)}</p>
        <p><strong>Company:</strong> ${escapeHtml(companyName)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
        <p><strong>Message:</strong></p>
        <p>${escapeMultilineHtml(message)}</p>
      `,
    });

    await resend.emails.send({
      from: "Maltech VAT Pro <noreply@maltechenterprises.com>",
      to: email,
      subject: "Thank You for Contacting Maltech VAT Pro",
      html: `
        <h2>Thank You</h2>
        <p>Hi ${escapeHtml(fullName)},</p>
        <p>Thank you for requesting a demo of Maltech VAT Pro.</p>
        <p>Our team will contact you shortly.</p>
        <p>Regards,<br />Maltech VAT Pro</p>
      `,
    });

    return res.status(200).json({
      success: true,
      message: "Demo request submitted successfully",
    });
  } catch (error) {
    // Never log request body, names, email addresses, or message content.
    console.error("Demo request processing failed", {
      type: error?.name || "UnknownError",
      code: error?.code || "UNSPECIFIED",
    });
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

module.exports = router;
