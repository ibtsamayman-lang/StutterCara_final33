import crypto from "node:crypto";
import express from "express";
import { config } from "../config.js";
import { protect } from "../middleware/auth.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { synthesize, MAX_TTS_CHARS } from "../utils/tts.js";
import { str, num } from "../utils/validate.js";

const router = express.Router();
router.use(protect);

const enabled = () => !!(config.azure.key && config.azure.region);
const cache = new Map(); // small in-memory cache: the coach repeats the same sentences a lot
const CACHE_MAX = 300;

router.get("/status", (_req, res) => res.json({ enabled: enabled() }));

router.post("/", rateLimit({ windowMs: 60_000, max: 60, key: (r) => `tts:${r.user._id}` }), async (req, res) => {
  if (!enabled()) return res.status(503).json({ message: "Server voice is not configured." });
  const text = str(req.body?.text, MAX_TTS_CHARS);
  const lang = req.body?.lang === "en" ? "en" : "ar";
  const rate = num(req.body?.rate, 0.4, 1.2) ?? 0.9;
  if (!text) return res.status(400).json({ message: "Text is required." });

  const id = crypto.createHash("sha1").update(`${lang}|${rate}|${text}`).digest("hex");
  let audio = cache.get(id);
  if (!audio) {
    audio = await synthesize({ key: config.azure.key, region: config.azure.region, text, lang, rate });
    if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value);
    cache.set(id, audio);
  }
  res.set({ "Content-Type": "audio/mpeg", "Cache-Control": "private, max-age=86400" }).send(audio);
});

export default router;
