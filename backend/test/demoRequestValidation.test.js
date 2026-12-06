"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {
  normalizeDemoRequest,
  escapeHtml,
  escapeMultilineHtml,
} = require("../src/utils/demoRequestValidation");

const valid = {
  fullName: "  Test User  ",
  companyName: "  Sample Business  ",
  email: "  TEST@example.com  ",
  phone: "  242-555-0100  ",
  message: "  Please contact me.  ",
};

test("normalizes an ordinary demo request without altering stored text", () => {
  assert.deepEqual(normalizeDemoRequest(valid), {
    fullName: "Test User",
    companyName: "Sample Business",
    email: "test@example.com",
    phone: "242-555-0100",
    message: "Please contact me.",
  });
});

test("allows omitted optional fields", () => {
  const value = normalizeDemoRequest({
    fullName: "Test User", companyName: "Sample Business", email: "test@example.com",
  });
  assert.equal(value.phone, null);
  assert.equal(value.message, null);
});

test("rejects missing required fields and non-string values", () => {
  assert.throws(() => normalizeDemoRequest({ ...valid, fullName: "" }));
  assert.throws(() => normalizeDemoRequest({ ...valid, companyName: [] }));
  assert.throws(() => normalizeDemoRequest({ ...valid, message: { payload: true } }));
});

test("rejects malformed or overlong addresses and fields", () => {
  assert.throws(() => normalizeDemoRequest({ ...valid, email: "not-an-email" }));
  assert.throws(() => normalizeDemoRequest({ ...valid, email: "x@example.com\r\nBCC:evil@example.com" }));
  assert.throws(() => normalizeDemoRequest({ ...valid, fullName: "x".repeat(121) }));
  assert.throws(() => normalizeDemoRequest({ ...valid, message: "x".repeat(2001) }));
});

test("escapes HTML metacharacters before inserting content into emails", () => {
  assert.equal(
    escapeHtml(`<img src="x" onerror='alert(1)'>&`),
    "&lt;img src=&quot;x&quot; onerror=&#39;alert(1)&#39;&gt;&amp;"
  );
  assert.equal(escapeMultilineHtml("A < B\nSecond line"), "A &lt; B<br />Second line");
  assert.equal(escapeHtml(null), "");
});
