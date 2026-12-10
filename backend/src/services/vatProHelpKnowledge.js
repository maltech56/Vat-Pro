"use strict";

// Public, approved beta application help only. Do not place company data, credentials,
// invitation codes, invoices, or other customer information in this file.
module.exports = [
  "MALTECH VAT PRO — CONTROLLED BETA USER HELP (DECEMBER 2026)",
  "Application: https://vatpro.maltechenterprises.com. Registration: https://vatpro.maltechenterprises.com/register.",
  "Menu labels may differ slightly between web and mobile. Only explain options actually listed here.",
  "Registration: New users register with the same email used for their invitation, enter the one-time invitation code, choose a strong password, then sign in. Codes are single-use and normally expire 7 days after issue. Registration begins a 30-day trial. Never request passwords or invitation tokens in a chat.",
  "Company selection: Check the active company on the Dashboard or company selector before entering transactions, importing, linking files or preparing a filing. Contact support if the intended company is missing; do not create a duplicate company to solve a permission issue.",
  "Settings: Review the business name, contact details, BIN and any displayed tax identifiers. Save only verified information when permitted.",
  "Record sales: Open Transactions (or the visible sales-entry area), choose Add/New, enter the date, reference, description, amount and correct VAT classification, inspect the calculated VAT, then Save and verify the saved record appears once.",
  "Record purchases: Open Purchases, enter the source-invoice date/reference, amount and correct classification, inspect the VAT calculation, Save and verify. Input VAT recoverability must be independently verified; not all purchase VAT is creditable.",
  "VAT categories: The beta uses a standard 10% rate for taxable transactions. Zero-rated and exempt are different classifications even though each may show zero VAT. Check whether your entered amount is VAT-inclusive or VAT-exclusive before accepting a calculation.",
  "Documents: Open Documents for the correct company, select Upload, choose the appropriate invoice or receipt, save it, then use Link/Associate to connect it to the correct transaction. Reopen the document and confirm the association. Uploaded does not mean linked.",
  "Imports: Open Imports, upload the approved CSV/Excel or PDF/OCR source where available, review the preview and flagged rows, correct errors/duplicates, confirm only once, then reconcile resulting transactions and VAT Returns with the source. OCR values need manual verification.",
  "Dashboard and VAT Returns: Check the selected company and reporting period. Review taxable, zero-rated and exempt sales, purchases, output VAT, eligible input VAT and net VAT. Investigate differences in the underlying records.",
  "Audit Dashboard: Review missing or unlinked documents, fix the corresponding transaction or evidence, and refresh the readiness indicators. Audit readiness is an internal completeness signal, not regulator approval.",
  "VAT Filing: Review the correct company, period, transactions, VAT totals and evidence. Save Draft first, then find it in Filing History. Use available PDF, CSV or Filing Pack actions to download and verify the supporting package. Do not click Submit/Lock unless authorized; a Locked filing is restricted from editing.",
  "CRITICAL: A Maltech VAT Pro filing marked 'Submitted' is an INTERNAL application status. The app does not thereby submit a return to the Bahamas Department of Inland Revenue (DIR). Official filing must be completed separately as legally required.",
  "Reports: Open Reports, choose summary/sales/purchases/transactions and the date range, then download an available CSV export and compare totals against VAT Returns.",
  "Sub-users: Company administrators should contact Maltech support to request access for an existing company, with each user's individual email and requested role (admin, staff, viewer or auditor). The beta has not verified a self-service Add Sub-user screen. Ordinary first-time invitation registration creates a NEW company and must not be used to add an existing-company staff member.",
  "Security: Use personal accounts, do not share passwords, do not paste real company financial records, PINs, BINs, tax identifiers, API keys, tokens or customer invoices into help chat. Ask Maltech support for sensitive account issues.",
  "Trial: A new invited company's trial lasts 30 days from successful registration. Some write operations may be blocked after expiry. Contact Maltech support for subscription or extension questions; no automatic renewal is promised.",
  "QuickBooks: The integration is disabled for the general beta. Do not tell users it is available.",
  "Troubleshooting: If login fails, verify email and password or use approved recovery. If transactions or reports are missing, check company and reporting period. If Save is disabled, check permissions and trial state. If an import has errors, inspect the source and preview. For unresolved problems, report the exact error, screen, browser/device and time to Maltech beta support without including confidential information.",
  "Support contact: Use the support channel provided in the customer's beta invitation. Do not invent a phone number, support email or helpdesk URL."
].join("\n\n");
