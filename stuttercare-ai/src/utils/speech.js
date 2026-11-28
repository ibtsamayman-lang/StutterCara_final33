import { api, apiBlob } from '../api'

// Browser speech helpers: recognition (listen) and synthesis (speak).
// Note: in Chrome/Edge the recognition audio is processed by the browser vendor's service.
const Rec = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null
export const recognitionSupported = !!Rec

const err = (code) => Object.assign(new Error(code), { code })

// One-shot listener: resolves with the recognizer's best guesses for a single utterance.
const L = (lang) => (typeof lang === 'function' ? lang() : lang)

export function createListener(lang = 'en-US') {
  let rec = null
  const listen = () => new Promise((resolve, reject) => {
    if (!Rec) return reject(err('unsupported'))
    let got = false
    rec = new Rec()
    rec.lang = L(lang)
    rec.interimResults = false
    rec.continuous = false
    rec.maxAlternatives = 5
    rec.onresult = (e) => {
      got = true
      const r = e.results[0]
      const alternatives = []
      for (let i = 0; i < r.length; i++) alternatives.push({ text: r[i].transcript, confidence: r[i].confidence })
      resolve({ alternatives })
    }
    rec.onerror = (e) => { if (!got) reject(err(e.error)) }
    rec.onend = () => { if (!got) resolve({ alternatives: [] }) }
    try { rec.start() } catch (e) { reject(err(e.name || 'start-failed')) }
  })
  const stop = () => { try { rec?.abort() } catch { /* ignore */ } }
  return { listen, stop }
}

// Continuous transcript while a recording runs (restarts itself when the browser stops it).
export function createTranscriber(lang = 'en-US') {
  let rec = null, active = false, text = ''
  const boot = () => {
    rec = new Rec()
    rec.lang = L(lang); rec.continuous = true; rec.interimResults = false
    rec.onresult = (e) => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) text += ' ' + e.results[i][0].transcript }
    rec.onerror = () => {}
    rec.onend = () => { if (active) { try { boot() } catch { /* ignore */ } } }
    try { rec.start() } catch { /* ignore */ }
  }
  const start = () => { if (!Rec) return false; active = true; text = ''; boot(); return true }
  const stop = () => new Promise((resolve) => {
    active = false
    const done = () => resolve(text.trim())
    if (!rec) return done()
    rec.onend = done
    try { rec.stop() } catch { return done() }
    setTimeout(done, 1500)
  })
  return { start, stop }
}

let currentAudio = null
export const stopSpeaking = () => {
  try { window.speechSynthesis?.cancel() } catch { /* ignore */ }
  try { currentAudio?.pause() } catch { /* ignore */ }
  currentAudio = null
}

// Chrome fills the voice list a moment after the page loads, so wait for it.
export function loadVoices(timeout = 1500) {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return resolve([])
    const now = window.speechSynthesis.getVoices()
    if (now.length) return resolve(now)
    let done = false
    const finish = () => {
      if (done) return
      done = true
      window.speechSynthesis.removeEventListener?.('voiceschanged', finish)
      resolve(window.speechSynthesis.getVoices())
    }
    window.speechSynthesis.addEventListener?.('voiceschanged', finish)
    setTimeout(finish, timeout)
  })
}

const norm = (l) => String(l).toLowerCase().replace('_', '-')
// Best voice for a language (exact locale and natural-sounding names first). null if the device has none.
export function pickVoice(voices, lang) {
  const base = norm(lang).slice(0, 2)
  const same = voices.filter((v) => norm(v.lang).startsWith(base))
  if (!same.length) return null
  const score = (v) => (norm(v.lang) === norm(lang) ? 2 : 0) + (/natural|neural|online|google|hoda|salma|laila|zira|aria/i.test(v.name) ? 1 : 0)
  return [...same].sort((a, b) => score(b) - score(a))[0]
}

// Optional server voice (Azure) that gives every device a natural Arabic voice.
let serverVoice = null
async function serverEnabled() {
  if (serverVoice === null) { try { serverVoice = !!(await api('/tts/status')).enabled } catch { serverVoice = false } }
  return serverVoice
}
async function playServer(text, lang, rate) {
  const blob = await apiBlob('/tts', { text, lang: lang.slice(0, 2), rate })
  const url = URL.createObjectURL(blob)
  try {
    await new Promise((resolve) => {
      const a = new Audio(url)
      currentAudio = a
      a.onended = resolve; a.onerror = resolve
      a.play().catch(resolve)
    })
  } finally { URL.revokeObjectURL(url) }
}

// { ok, via: 'server' | 'browser' | null } - can this device speak this language?
export async function checkVoice(lang) {
  const l = L(lang)
  if (!l.startsWith('ar')) return { ok: true, via: 'browser' }
  if (await serverEnabled()) return { ok: true, via: 'server' }
  const voice = pickVoice(await loadVoices(), l)
  return voice ? { ok: true, via: 'browser', voice: voice.name } : { ok: false, via: null }
}

// Speaks text. Always resolves (so the lesson never hangs). Returns false if no voice was available.
export async function speak(text, { rate = 0.9, lang = 'en-US' } = {}) {
  lang = L(lang)
  const clean = String(text).replace(/"/g, '')
  const arabic = lang.startsWith('ar')
  if (arabic && await serverEnabled()) {
    try { stopSpeaking(); await playServer(clean, lang, rate); return true } catch { /* fall back to the browser voice */ }
  }
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false
  const voice = pickVoice(await loadVoices(), lang)
  if (arabic && !voice) return false // this device has no Arabic voice
  stopSpeaking()
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(clean)
    u.lang = voice?.lang || lang
    u.rate = rate
    if (voice) u.voice = voice
    let finished = false
    const end = (ok) => { if (!finished) { finished = true; resolve(ok) } }
    u.onend = () => end(true)
    u.onerror = () => end(false)
    setTimeout(() => end(true), Math.max(2500, (clean.length * 130) / rate)) // Chrome sometimes never fires onend
    window.speechSynthesis.speak(u)
  })
}
