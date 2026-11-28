import test from "node:test";
import assert from "node:assert/strict";

process.env.JWT_SECRET = "test-secret-test-secret-test-secret-123";
process.env.MONGO_URI = "mongodb://localhost/test";
process.env.PREMIUM_ENABLED = "false";
const { isPremium } = await import("../middleware/auth.js");

test("PREMIUM_ENABLED=false unlocks everything for free accounts", () => {
  assert.equal(isPremium({ plan: "free" }), true);
  assert.equal(isPremium({ plan: "premium", premiumUntil: new Date(0) }), true);
});
