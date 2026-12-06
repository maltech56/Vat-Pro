const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const crypto = require("node:crypto");

const source = fs.readFileSync(
  path.join(__dirname, "../src/middleware/quickbooksTrialGate.js"),
  "utf8"
);

function setup(options = {}) {
  const queries = [];
  const env = {
    NODE_ENV: "production",
    ENABLE_QUICKBOOKS_BETA: "true",
    QUICKBOOKS_BETA_COMPANY_IDS: "7",
    ...options.env
  };

  const pool = {
    query: async (sql, values) => {
      queries.push({ sql, values });
      if (options.dbError) throw new Error("Database unavailable");
      if (sql.includes("quickbooks_oauth_states")) {
        return { rows: options.states || [] };
      }
      return {
        rows: options.companies || [{
          subscription_status: "TRIAL",
          trial_end_date: new Date(Date.now() + 86400000)
        }]
      };
    }
  };

  const mod = { exports: {} };
  const factory = vm.runInNewContext(
    `(function(require, module, process, console) {
      ${source}
    })`
  );

  factory(
    name => name === "../config/db" ? pool : crypto,
    mod,
    { env },
    { error() {} }
  );

  async function invoke(req) {
    let nextCalled = false;
    const res = {
      statusCode: 200,
      status(code) { this.statusCode = code; return this; },
      json(data) { this.body = data; return this; }
    };

    await mod.exports(req, res, () => {
      nextCalled = true;
    });

    return { status: res.statusCode, nextCalled };
  }

  return { invoke, queries };
}

test("disabled production feature rejects access", async () => {
  const app = setup({
    env: { ENABLE_QUICKBOOKS_BETA: "false" }
  });
  const r = await app.invoke({
    path: "/connect", query: { companyId: "7" }
  });
  assert.equal(r.status, 404);
  assert.equal(app.queries.length, 0);
});

test("unapproved company is rejected", async () => {
  const app = setup({
    env: { QUICKBOOKS_BETA_COMPANY_IDS: "8" }
  });
  const r = await app.invoke({
    path: "/connect", query: { companyId: "7" }
  });
  assert.equal(r.status, 404);
});

test("approved active trial is allowed", async () => {
  const app = setup();
  const r = await app.invoke({
    path: "/connect", query: { companyId: "7" }
  });
  assert.equal(r.nextCalled, true);
});

test("expired trial is rejected", async () => {
  const app = setup({
    companies: [{
      subscription_status: "TRIAL",
      trial_end_date: new Date(Date.now() - 86400000)
    }]
  });
  const r = await app.invoke({
    path: "/connect", query: { companyId: "7" }
  });
  assert.equal(r.status, 404);
});

test("approved paid subscription is allowed", async () => {
  const app = setup({
    companies: [{ subscription_status: "ACTIVE" }]
  });
  const r = await app.invoke({
    path: "/connect", query: { companyId: "7" }
  });
  assert.equal(r.nextCalled, true);
});

test("OAuth callback rejects invalid state", async () => {
  const app = setup();
  const r = await app.invoke({
    path: "/callback", query: { state: "invalid" }
  });
  assert.equal(r.status, 404);
});

test("OAuth callback allows valid approved state", async () => {
  const app = setup({ states: [{ company_id: 7 }] });
  const r = await app.invoke({
    path: "/callback",
    query: { state: "a".repeat(64) }
  });
  assert.equal(r.nextCalled, true);
  assert.match(app.queries[0].sql, /used_at IS NULL/);
  assert.match(app.queries[0].sql, /expires_at > NOW/);
});

test("database failure blocks access", async () => {
  const app = setup({ dbError: true });
  const r = await app.invoke({
    path: "/connect", query: { companyId: "7" }
  });
  assert.equal(r.status, 503);
});
