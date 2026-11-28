// Measures loudness and spectral centroid of the microphone every stepMs while something else
// (the speech recognizer) is listening. Returns null if the microphone cannot be opened.
export async function startLevels(stepMs = 50, { record = false } = {}) {
  let stream
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }) } catch { return null }
  const ctx = new (window.AudioContext || window.webkitAudioContext)()
  const analyser = ctx.createAnalyser()
  analyser.fftSize = 1024
  ctx.createMediaStreamSource(stream).connect(analyser)
  const time = new Uint8Array(analyser.fftSize)
  const freq = new Uint8Array(analyser.frequencyBinCount)
  const levels = [], centroids = []
  let recorder = null
  const chunks = []
  if (record && window.MediaRecorder) {
    try { recorder = new MediaRecorder(stream); recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data) }; recorder.start() } catch { recorder = null }
  }
  const timer = setInterval(() => {
    analyser.getByteTimeDomainData(time)
    let sum = 0
    for (const v of time) { const x = (v - 128) / 128; sum += x * x }
    levels.push(Math.sqrt(sum / time.length))
    analyser.getByteFrequencyData(freq)
    let num = 0, den = 0
    for (let k = 1; k < freq.length; k++) { num += k * freq[k]; den += freq[k] }
    centroids.push(den > 0 ? num / den : 0)
  }, stepMs)
  return {
    async stop() {
      clearInterval(timer)
      let blob = null
      if (recorder && recorder.state !== 'inactive') {
        blob = await new Promise((resolve) => {
          recorder.onstop = () => resolve(chunks.length ? new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }) : null)
          try { recorder.stop() } catch { resolve(null) }
        })
      }
      stream.getTracks().forEach((t) => t.stop())
      ctx.close().catch(() => {})
      return { levels, centroids, stepMs, blob }
    }
  }
}