"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function setup() {
  const routes = new Map();
  const emails = [];
  const inserts = [];
  const logged = [];
  let limiterOptions;

  const router = {
    post(url, ...handlers) { routes.set(url, handlers); },
  };
  const fakeRequire = (name) => {
    if (name === "express") return { Router: () => router };
    if (name === "express-rate-limit") return (options) => {
      limiterOptions = options;
      return function testLimiter(req, res, next) { next(); };
    };
    if (name === "resend") return {
      Resend: class {
        emails = { send: async (payload) => {
          emails.push(payload);
          return { data: { id: "test-id" }, error: null };
        }};
      },
    };
    if (name === "../config/db") return {
      query: async (sql, args) => {
        inserts.push({ sql, args });
        return { rowCount: 1 };
      },
    };
    if (name === "../middleware/authMiddleware") return () => {};
    if (name === "../utils/demoRequestValidation") {
      return require("../src/utils/demoRequestValidation");
    }
    throw new Error("Unexpected module import: " + name);
  };

  const source = fs.readFileSync(path.join(__dirname, "../src/routes/demoRoutes.js"), "utf8");
  const module = { exports: {} };
  vm.runInNewContext(source, {
    require: fakeRequire,
    module,
    process: { env: { RESEND_API_KEY: "test-key" } },
    console: { error: (...args) => logged.push(args), log: (...args) => logged.push(args) },
  }, { filename: "demoRoutes.js" });

  async function request(body) {
    let code = 200;
    let payload;
    const response = {
      status(status) { code = status; return this; },
      json(value) { payload = value; return this; },
    };
    const handlers = routes.get("/demo-request");
    assert.equal(handlers.length, 2, "Limiter must precede controller");
    await handlers[1]({ body }, response);
    return { code, payload };
  }
  return { routes, emails, inserts, logged, request, getLimiter: () => limiterOptions };
}

test("demo-request uses an explicit restrictive IP rate limiter", () => {
  const app = setup();
  assert.deepEqual([...app.routes.keys()].sort(), ["/demo-request", "/seed"]);
  assert.equal(app.getLimiter().max, 5);
  assert.equal(app.getLimiter().windowMs, 15 * 60 * 1000);
  assert.equal(app.getLimiter().standardHeaders, true);
});

test("invalid public requests are rejected before DB or email side effects", async () => {
  const app = setup();
  const result = await app.request({ fullName: ["bad"], companyName: "Example", email: "x@y.com" });
  assert.equal(result.code, 400);
  assert.equal(result.payload.success, false);
  assert.equal(app.inserts.length, 0);
  assert.equal(app.emails.length, 0);
});

test("valid demo request preserves lead workflow but escapes email HTML", async () => {
  const app = setup();
  const result = await app.request({
    fullName: "<img src=x>",
    companyName: "Smith & Co",
    email: "EXAMPLE@EXAMPLE.COM",
    message: "Hello <script>alert(1)</script>\nThanks",
  });
  assert.equal(result.code, 200);
  assert.equal(result.payload.success, true);
  assert.equal(app.inserts.length, 1);
  assert.equal(app.inserts[0].args[0], "<img src=x>");
  assert.equal(app.emails.length, 2);
  assert.match(app.emails[0].html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(app.emails[0].html, /Smith &amp; Co/);
  assert.doesNotMatch(app.emails[0].html, /<script>/);
  assert.equal(app.emails[1].to, "example@example.com");
  assert.match(app.emails[1].html, /&lt;img src=x&gt;/);
  assert.equal(app.logged.length, 0, "No PII logged on success");
});
