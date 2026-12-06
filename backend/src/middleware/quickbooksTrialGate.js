const crypto = require("node:crypto");
const pool = require("../config/db");

const deny = (res) => res.status(404).json({
  code: "QUICKBOOKS_BETA_UNAVAILABLE",
  error: "QuickBooks beta is unavailable"
});

function validId(value) {
  const text = String(value ?? "");
  const id = Number(text);
  return /^[1-9]\d*$/.test(text) && Number.isSafeInteger(id)
    ? id : null;
}

module.exports = async function quickbooksTrialGate(req, res, next) {
  if (["development", "test"].includes(process.env.NODE_ENV)) {
    return next();
  }

  if (process.env.ENABLE_QUICKBOOKS_BETA !== "true") {
    return deny(res);
  }

  try {
    let companyId;
    const parts = req.path.split("/").filter(Boolean);

    if (req.path === "/callback") {
      const state = req.query?.state;

      if (typeof state !== "string" ||
          !/^[a-f0-9]{64}$/.test(state)) {
        return deny(res);
      }

      const hash = crypto.createHash("sha256")
        .update(state).digest("hex");

      const result = await pool.query(
        `SELECT company_id
         FROM quickbooks_oauth_states
         WHERE state_hash = $1
           AND used_at IS NULL
           AND expires_at > NOW()`,
        [hash]
      );

      companyId = result.rows[0]?.company_id;
    } else if (req.path === "/connect") {
      companyId = req.query?.companyId;
    } else if (req.path === "/disconnect") {
      companyId = req.body?.companyId;
    } else if (
      parts[0] === "review" &&
      parts.length >= 3
    ) {
      companyId = parts[1];
    } else if (
      [
        "status", "customers", "vendors", "invoices",
        "bills", "company-info", "import-customers",
        "import-vendors", "import-invoices", "import-bills"
      ].includes(parts[0]) &&
      parts.length === 2
    ) {
      companyId = parts[1];
    } else {
      return deny(res);
    }

    const id = validId(companyId);
    if (!id) return deny(res);

    const approved = new Set(
      String(process.env.QUICKBOOKS_BETA_COMPANY_IDS || "")
        .split(",")
        .map(value => validId(value.trim()))
        .filter(Boolean)
    );

    if (!approved.has(id)) return deny(res);

    const result = await pool.query(
      `SELECT subscription_status, trial_end_date
       FROM companies WHERE id = $1`,
      [id]
    );

    if (result.rows.length !== 1) return deny(res);

    const company = result.rows[0];
    const status = String(
      company.subscription_status || ""
    ).toUpperCase();

    const entitled =
      ["ACTIVE", "PAID"].includes(status) ||
      (
        status === "TRIAL" &&
        company.trial_end_date &&
        new Date(company.trial_end_date).getTime() > Date.now()
      );

    if (!entitled) return deny(res);

    return next();
  } catch (error) {
    console.error("QuickBooks beta gate failed:", error.message);
    return res.status(503).json({
      error: "QuickBooks beta access unavailable"
    });
  }
};
