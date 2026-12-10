const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const dotenv = require("dotenv");
const path = require("path");

const authRoutes = require("./routes/authRoutes");
const companyRoutes = require("./routes/companyRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const vatFilingRoutes = require("./routes/vatFilingRoutes");
const documentRoutes = require("./routes/documentRoutes");
const reportRoutes = require("./routes/reportRoutes");
const settingsRoutes = require("./routes/settingsRoutes");
const importTemplateRoutes = require("./routes/importTemplateRoutes");
const importBatchRoutes = require("./routes/importBatchRoutes");
const importRoutes = require("./routes/importRoutes");
const auditRoutes = require("./routes/auditRoutes");

const demoRoutes = require("./routes/demoRoutes");
const leadRoutes = require("./routes/leadRoutes");
const activityRoutes = require("./routes/activityRoutes");
const vatRoutes = require("./routes/vatRoutes");

console.log("activityRoutes imported");

dotenv.config();
const quickbooksEnabled = process.env.ENABLE_QUICKBOOKS === "true";

const app = express();
app.set('trust proxy', 1);



app.use(helmet());

const allowedOrigins = [
  process.env.CORS_ORIGIN,
  "http://localhost:8081",
  "http://localhost:8082",
  "http://localhost:8083",
  "http://localhost:8084",
  "http://localhost:8085",
  "http://localhost:8086",
  "http://localhost:8087",
  "http://localhost:8088",
  "http://localhost:8089",
  "http://localhost:8090",
  "https://vatpro.maltechdigital.com",
  "https://www.maltechdigital.com",
  "https://maltechdigital.com",
  "https://vat.maltechenterprises.com",
  "https://vat-pro-frontend.onrender.com",
  "https://maltech-vat-pro-landing.onrender.com",
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {

      if (process.env.NODE_ENV !== "production") {
        return callback(null, true);
      }

      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.error(`Blocked by CORS: ${origin}`);
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json());
app.use("/api/demo", demoRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/admin", require("./routes/trialAdminRoutes"));

app.use("/api/activities", activityRoutes);

app.get("/", (req, res) => {
  res.send("VAT Pro Backend Running");
});

app.use((req, res, next) => {
  if (process.env.NODE_ENV !== "production") {
    console.log("REQUEST:", req.method, req.originalUrl);
  }
  next();
});

app.use("/api/auth", authRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/vat-filings", vatFilingRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/import-templates", importTemplateRoutes);
app.use("/api/import-batches", importBatchRoutes);
app.use("/api/imports", importRoutes);
app.use("/api/audit", auditRoutes);
app.use("/api/support-chat", require("./routes/supportChatRoutes"));

if (quickbooksEnabled) {
  app.use("/api/quickbooks", require("./routes/quickbooksRoutes"));
} else {
  app.use("/api/quickbooks", (req, res) =>
    res.status(503).json({
      code: "QUICKBOOKS_DISABLED",
      error: "QuickBooks integration is unavailable during beta."
    })
  );
}

app.use(
  "/api/vat",
  vatRoutes
);

console.log(quickbooksEnabled ? "QuickBooks enabled" : "QuickBooks disabled for beta");

// Handle file upload validation errors
app.use((err, req, res, next) => {
  const multer = require("multer");

  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      error: "File upload validation failed.",
      code: err.code,
    });
  }

  const uploadValidationMessages = [
    "Unsupported document type.",
    "Document file type does not match",
    "Only CSV and Excel files are allowed",
    "Invalid file MIME type",
    "Only PDF files are allowed.",
  ];

  if (
    err?.message &&
    uploadValidationMessages.some((message) =>
      err.message.startsWith(message)
    )
  ) {
    return res.status(400).json({
      error: err.message,
    });
  }

  console.error("Unhandled server error:", err);

  return res.status(500).json({
    error: "Internal server error.",
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);

});