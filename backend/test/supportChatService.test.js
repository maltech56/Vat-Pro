"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { validateQuestion, askHelp } = require("../src/services/supportChatService");

test("question validation rejects empty, non-string, and oversized questions", () => {
  assert.equal(validateQuestion(null), null);
  assert.equal(validateQuestion("  "), null);
  assert.equal(validateQuestion("x".repeat(601)), null);
  assert.equal(validateQuestion("  How do I upload a receipt?  "), "How do I upload a receipt?");
});

test("missing API key fails closed without network access", async () => {
  await assert.rejects(
    askHelp("How do I record a sale?", { apiKey: "", fetchImpl: () => { throw Error("called"); } }),
    /OPENAI_API_KEY not configured/
  );
});

test("request uses server-side key, reference notes, and store false", async () => {
  let captured;
  const answer = await askHelp("How do I upload a receipt?", {
    apiKey: "local-test-key",
    model: "test-model",
    fetchImpl: async (url, init) => {
      captured = { url, init, body: JSON.parse(init.body) };
      return {
        ok: true,
        json: async () => ({ output: [{ type: "message", content: [{ type: "output_text", text: "Open Documents, then Upload." }] }] })
      };
    }
  });
  assert.equal(answer, "Open Documents, then Upload.");
  assert.equal(captured.url, "https://api.openai.com/v1/responses");
  assert.equal(captured.init.headers.Authorization, "Bearer local-test-key");
  assert.equal(captured.body.model, "test-model");
  assert.equal(captured.body.store, false);
  assert.match(captured.body.instructions, /Filing.*DIR/i);
  assert.equal(captured.body.input[0].content, "How do I upload a receipt?");
});

test("upstream failures fail closed with no answer", async () => {
  await assert.rejects(
    askHelp("Test?", { apiKey: "local-test-key", fetchImpl: async () => ({ ok: false }) }),
    /non-success status/
  );
});
