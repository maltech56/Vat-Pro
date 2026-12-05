"use strict";

// Validate before database insertion or sending mail. Preserve plain text in
// PostgreSQL; HTML escaping is performed only at the email rendering boundary.
function normalizeDemoRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new TypeError("Invalid demo request");
  }

  function field(name, maxLength, required = false, multiline = false) {
    const value = body[name];
    if (value == null || value === "") {
      if (required) throw new TypeError("Missing required field");
      return null;
    }
    if (typeof value !== "string") throw new TypeError("Invalid field type");
    const trimmed = value.trim();
    if (!trimmed || trimmed.length > maxLength) {
      throw new RangeError("Invalid field length");
    }
    const forbiddenControls = multiline
      ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/
      : /[\u0000-\u001F\u007F]/;
    if (forbiddenControls.test(trimmed)) {
      throw new TypeError("Invalid control characters");
    }
    return trimmed;
  }

  const fullName = field("fullName", 120, true);
  const companyName = field("companyName", 160, true);
  const email = field("email", 254, true).toLowerCase();
  const phone = field("phone", 40);
  const message = field("message", 2000, false, true);

  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) {
    throw new TypeError("Invalid email address");
  }

  return { fullName, companyName, email, phone, message };
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function escapeMultilineHtml(value) {
  return escapeHtml(value).replace(/\r?\n/g, "<br />");
}

module.exports = {
  normalizeDemoRequest,
  escapeHtml,
  escapeMultilineHtml,
};
