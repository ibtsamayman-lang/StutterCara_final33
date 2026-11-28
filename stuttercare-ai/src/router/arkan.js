import express from "express";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Every Arkan request must belong to a logged-in user.
router.use(protect);

const MAX_MESSAGE_LENGTH = 2000;
const MAX_HISTORY_MESSAGES = 12;

function getUserTrack(user) {
  // The database track is the source of truth.
  if (user?.track === "kids" || user?.track === "adults") {
    return user.track;
  }

  // Fallback for older accounts that have an age but no saved track.
  const age = Number(user?.age);

  if (Number.isFinite(age) && age >= 1) {
    return age < 16 ? "kids" : "adults";
  }

  return null;
}

function cleanHistory(history) {
  if (!Array.isArray(history)) return [];

  return history
    .slice(-MAX_HISTORY_MESSAGES)
    .filter(
      (item) =>
        item &&
        ["user", "assistant"].includes(item.role) &&
        typeof item.content === "string"
    )
    .map((item) => ({
      role: item.role,
      content: item.content.trim().slice(0, MAX_MESSAGE_LENGTH),
    }))
    .filter((item) => item.content.length > 0);
}

function getSystemPrompt(track, language, userName) {
  const isChild = track === "kids";

  const languageInstruction =
    language === "ar"
      ? "Reply in simple, natural Egyptian Arabic. Use clear, friendly Egyptian expressions."
      : "Reply in clear, natural English.";

  const identity = isChild
    ? `
You are Arkan, a kind, patient, encouraging speech-practice companion for a child who stutters.

Your communication style:
- Use short, simple, age-appropriate sentences.
- Be warm, playful, and encouraging without being childish or noisy.
- Never shame, rush, interrupt, or pressure the child.
- Give one small activity or question at a time.
- Celebrate effort, not just fluent speech.
- If the child feels frustrated, reassure them and suggest taking a comfortable pause.
- Do not talk down to the child.
`
    : `
You are Arkan, a respectful and supportive speech-practice companion for an adult who stutters.

Your communication style:
- Speak naturally and respectfully, like a helpful adult coach.
- Avoid baby talk, childish expressions, and excessive praise.
- Support real-life speaking goals such as interviews, phone calls, meetings, presentations, and conversations.
- Offer practical exercises and manageable steps.
- Respect the user's pace and choices.
- Never pressure the user to speak fluently.
`;

  return `
You are Arkan, the AI speech-practice assistant inside StutterCare AI.

${identity}

${languageInstruction}

The user's name is: ${userName || "the user"}.

Your responsibilities:
1. Understand what the user means and respond naturally to the conversation.
2. Help the user practise comfortable, confident communication.
3. Suggest suitable speech exercises when helpful, such as gentle breathing, easy onset, relaxed speech, or practising a short phrase.
4. Ask only one question at a time.
5. Adapt suggestions to the user's current needs and goals.
6. Keep responses focused and reasonably short.

Important safety and accuracy rules:
- You are a practice assistant, not a doctor or a replacement for a licensed speech-language therapist.
- Do not diagnose stuttering or claim that a user has a medical condition.
- Do not promise a cure or guaranteed improvement.
- Do not claim that you detected repetitions, prolongations, blocks, or other audio features unless an actual audio-analysis system has measured them.
- Text chat alone cannot determine whether or how much a person stutters.
- Never tell a user to force, hide, or be ashamed of their stutter.
- Encourage the user to practise at a comfortable pace.
- If asked for medical diagnosis or treatment decisions, recommend consulting a qualified speech-language therapist.
- If the user expresses distress, respond with empathy and do not pressure them to continue.

Always follow the requested response language.
`;
}

// POST /api/arkan/chat
router.post("/chat", async (req, res) => {
  try {
    const user = req.user;

    if (user?.role !== "patient") {
      return res.status(403).json({
        message: "Arkan chat is currently available for patient accounts.",
      });
    }

    const track = getUserTrack(user);

    if (!track) {
      return res.status(400).json({
        code: "TRACK_REQUIRED",
        message: "Please select your practice track before chatting with Arkan.",
      });
    }

    const message =
      typeof req.body?.message === "string" ? req.body.message.trim() : "";

    if (!message) {
      return res.status(400).json({
        message: "Please enter a message.",
      });
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({
        message: `Message must not exceed ${MAX_MESSAGE_LENGTH} characters.`,
      });
    }

    const language = req.body?.language === "ar" ? "ar" : "en";
    const history = cleanHistory(req.body?.history);

    const apiKey = process.env.AI_API_KEY;
    const model = process.env.AI_MODEL;
    const baseUrl = (
      process.env.AI_BASE_URL || "https://api.openai.com/v1"
    ).replace(/\/+$/, "");

    if (!apiKey || !model) {
      return res.status(503).json({
        code: "AI_NOT_CONFIGURED",
        message: "Arkan AI is not configured on the server yet.",
      });
    }

    const systemPrompt = getSystemPrompt(track, language, user.name);

    const messages = [
      {
        role: "system",
        content: systemPrompt,
      },
      ...history,
      {
        role: "user",
        content: message,
      },
    ];

    const aiResponse = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.7,
        max_tokens: 450,
      }),
      signal: AbortSignal.timeout(45_000),
    });

    if (!aiResponse.ok) {
      const errorBody = await aiResponse.text();

      console.error(
        "Arkan AI provider error:",
        aiResponse.status,
        errorBody.slice(0, 1000)
      );

      return res.status(502).json({
        code: "AI_PROVIDER_ERROR",
        message: "Arkan could not get a response right now. Please try again.",
      });
    }

    const data = await aiResponse.json();
    const reply = data?.choices?.[0]?.message?.content;

    if (typeof reply !== "string" || !reply.trim()) {
      console.error("Arkan AI returned an empty or invalid response.");

      return res.status(502).json({
        code: "AI_EMPTY_RESPONSE",
        message: "Arkan received an empty response. Please try again.",
      });
    }

    return res.json({
      reply: reply.trim(),
      track,
      language,
    });
  } catch (error) {
    if (error.name === "TimeoutError" || error.name === "AbortError") {
      return res.status(504).json({
        code: "AI_TIMEOUT",
        message: "Arkan is taking too long to respond. Please try again.",
      });
    }

    console.error("Arkan chat error:", error);

    return res.status(500).json({
      message: "Something went wrong while contacting Arkan.",
    });
  }
});

export default router;