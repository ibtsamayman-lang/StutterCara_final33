// Helpers for server-side text-to-speech (Azure Speech REST API). Pure functions, easy to test.
export const VOICES = { ar: { name: "ar-EG-SalmaNeural", locale: "ar-EG" }, en: { name: "en-US-AriaNeural", locale: "en-US" } };
export const MAX_TTS_CHARS = 220;

const escapeXml = (s) => String(s).replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" }[c]));

// Browser-style rate (1 = normal, 0.7 = slower) -> SSML percentage, limited to a safe range.
export const ratePercent = (rate) => {
  const r = Number.isFinite(rate) ? rate : 0.9;
  const pct = Math.max(-50, Math.min(10, Math.round((r - 1) * 100)));
  return `${pct >= 0 ? "+" : ""}${pct}%`;
};

export function buildSsml(text, lang = "ar", rate = 0.9) {
  const v = VOICES[lang] ?? VOICES.ar;
  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${v.locale}"><voice name="${v.name}"><prosody rate="${ratePercent(rate)}">${escapeXml(text)}</prosody></voice></speak>`;
}

export async function synthesize({ key, region, text, lang, rate, fetchImpl = fetch }) {
  const res = await fetchImpl(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": key,
      "Content-Type": "application/ssml+xml",
      "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
      "User-Agent": "stuttercare-ai",
    },
    body: buildSsml(text, lang, rate),
  });
  if (!res.ok) throw new Error(`Azure TTS responded ${res.status}: ${(await res.text()).slice(0, 160)}`);
  return Buffer.from(await res.arrayBuffer());
}
