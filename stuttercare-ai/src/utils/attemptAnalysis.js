// Finds stuttering-like events inside ONE short attempt (a word or phrase), even when the word
// itself was said correctly. Uses the loudness/spectrum of the audio and the recognizer's text.
// These are estimates (the browser's transcript often hides repetitions), not a diagnosis.
import { words } from './text.js'
import { countRepetitions, countProlongations } from './analyzeSpeech.js'

function runsOf(arr) {
  const out = []
  let s = 0
  for (let i = 1; i <= arr.length; i++) if (i === arr.length || arr[i] !== arr[s]) { out.push({ v: arr[s], s, e: i }); s = i }
  return out
}

// Voiced segments (in ms) after removing 1-frame gaps and tiny blips. null if there is no speech.
export function segmentsOf(levels, stepMs = 50) {
  if (!levels || levels.length < 6) return null
  const sorted = [...levels].sort((a, b) => a - b)
  const floor = sorted[Math.floor(sorted.length * 0.1)]
  const peak = sorted[Math.floor(sorted.length * 0.95)]
  if (peak < 0.02) return null
  const thr = Math.min(Math.max(0.012, floor * 2.5, peak * 0.15), peak * 0.35)
  const m = levels.map((l) => l > thr)
  for (const r of runsOf(m)) if (!r.v && r.s > 0 && r.e < m.length && r.e - r.s <= 1) for (let i = r.s; i < r.e; i++) m[i] = true
  for (const r of runsOf(m)) if (r.v && r.e - r.s < 2) for (let i = r.s; i < r.e; i++) m[i] = false
  const segs = runsOf(m).filter((r) => r.v).map((r) => ({ s: r.s * stepMs, e: r.e * stepMs, len: (r.e - r.s) * stepMs }))
  return segs.length ? { voiced: m, segs } : null
}

export function analyzeAttemptAudio({ levels, centroids = null, stepMs = 50, target = '' }) {
  const seg = segmentsOf(levels, stepMs)
  if (!seg) return { usable: false, repetition: 0, block: 0, prolongation: 0 }
  const { segs, voiced } = seg
  // Repeat detection is only trusted for short words: long words have natural gaps between syllables.
  const short = String(target).replace(/\s+/g, '').length <= 5
  let repetition = 0, block = 0, prevRep = false
  for (let i = 1; i < segs.length; i++) {
    const gap = segs[i].s - segs[i - 1].e
    const isRep = short && gap >= 100 && gap < 500 && segs[i - 1].len <= 400
    if (gap >= 500) block++
    if (isRep && !prevRep) repetition++
    prevRep = isRep
  }
  const prolongation = countProlongations(levels, centroids, voiced, Math.round(700 / stepMs))
  return { usable: true, repetition, block, prolongation }
}

export function analyzeAttempt({ levels = null, centroids = null, stepMs = 50, alternatives = [], target = '' }) {
  const audio = analyzeAttemptAudio({ levels, centroids, stepMs, target })
  const lists = alternatives.map((a) => (typeof a === 'string' ? a : a?.text)).filter(Boolean).map(words)
  const textRep = lists.length ? Math.max(...lists.map(countRepetitions)) : 0
  const events = { repetition: Math.max(audio.repetition, textRep), block: audio.block, prolongation: audio.prolongation }
  const total = events.repetition + events.block + events.prolongation
  return { events, total, smooth: total === 0, confidence: audio.usable ? 'medium' : 'low' }
}

// Spoken description of what was noticed, e.g. "a repeated sound and a stretched sound".
const NAMES = {
  en: { repetition: 'a repeated sound', prolongation: 'a stretched sound', block: 'a stuck moment', and: ' and ' },
  ar: { repetition: 'صوت متكرر', prolongation: 'صوت ممطوط', block: 'لحظة علوق', and: ' و' }
}
export function describeEvents(events, lang = 'en') {
  const n = NAMES[lang === 'ar' ? 'ar' : 'en']
  const list = ['repetition', 'prolongation', 'block'].filter((k) => events[k] > 0).map((k) => n[k])
  return list.join(n.and)
}