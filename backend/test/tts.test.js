import test from "node:test";
import assert from "node:assert/strict";
import { buildSsml, ratePercent, synthesize } from "../utils/tts.js";

test("rate mapping stays in a safe range", () => {
  assert.equal(ratePercent(1), "+0%");
  assert.equal(ratePercent(0.7), "-30%");
  assert.equal(ratePercent(0.1), "-50%");
  assert.equal(ratePercent(5), "+10%");
  assert.equal(ratePercent(NaN), "-10%");
});

test("SSML uses the Egyptian Arabic voice and escapes the text", () => {
  const x = buildSsml("أحسنت <b> & \"مرحبا\"", "ar", 0.8);
  assert.match(x, /ar-EG-SalmaNeural/);
  assert.match(x, /xml:lang="ar-EG"/);
  assert.match(x, /rate="-20%"/);
  assert.ok(!x.includes("<b>") && x.includes("&lt;b&gt;") && x.includes("&amp;"));
});

test("synthesize sends the right request and returns audio bytes", async () => {
  let call;
  const fetchImpl = async (url, opts) => { call = { url, opts }; return { ok: true, arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer }; };
  const audio = await synthesize({ key: "k", region: "westeurope", text: "مرحبا", lang: "ar", rate: 0.9, fetchImpl });
  assert.equal(call.url, "https://westeurope.tts.speech.microsoft.com/cognitiveservices/v1");
  assert.equal(call.opts.headers["Ocp-Apim-Subscription-Key"], "k");
  assert.equal(call.opts.headers["Content-Type"], "application/ssml+xml");
  assert.deepEqual([...audio], [1, 2, 3]);
});

test("synthesize reports provider errors", async () => {
  const fetchImpl = async () => ({ ok: false, status: 401, text: async () => "denied" });
  await assert.rejects(() => synthesize({ key: "bad", region: "x", text: "a", lang: "en", fetchImpl }), /Azure TTS responded 401/);
});
