
<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHeader from '../../components/PageHeader.vue'
import { setLanguage } from '../../i18n'
import { session } from '../../stores/session'

const { locale } = useI18n({ useScope: 'global' })
const lang = computed(() => locale.value === 'ar' ? 'ar' : 'en')

const ui = computed(() => lang.value === 'ar' ? {
  title: 'أركان - صديق الكلام',
  subtitle: 'نتكلم ونتدرب مع بعض براحتنا',
  arabic: 'العربية',
  english: 'English',
  name: 'أركان',
  role: 'مساعد تدريب الكلام',
  greeting: 'أهلًا بيك! أنا أركان. نقدر نتكلم ونتدرب سوا. خد وقتك، ومش لازم تتكلم بسرعة.',
  promptTitle: 'كلمة التدريب',
  listen: 'اسمع الكلمة',
  talk: 'اتكلم مع أركان',
  listening: 'أركان بيسمعك...',
  thinking: 'أركان بيفكر وبيجهز الرد...',
  next: 'كلمة جديدة',
  heard: 'إنت قلت',
  practiceReply: 'كلمة التدريب هي',
  word1: 'تفاحة',
  word2: 'سيارة',
  word3: 'شمس',
  word4: 'كرة',
  word5: 'فراشة',
  micUnavailable: 'التعرف على الكلام مش متاح في المتصفح ده. جرّب Chrome أو Edge.',
  micDenied: 'المتصفح منع استخدام الميكروفون. راجع إذن الميكروفون.',
  micError: 'حصلت مشكلة أثناء الاستماع. جرّب تاني.',
  noSpeech: 'ما وصلنيش كلام واضح. خد وقتك وجرب تاني.',
  speechUnavailable: 'تشغيل الصوت مش متاح في المتصفح الحالي.',
  networkError: 'تعذر الاتصال بخدمة التعرف على الكلام. تأكد من الإنترنت.',
  reminder: 'كل محاولة مهمة. مش لازم تتكلم بسرعة أو من غير أي توقف.',
  loginRequired: 'لازم تسجل الدخول الأول عشان تتكلم مع أركان.',
  aiUnavailable: 'خدمة الذكاء الاصطناعي مش متاحة حاليًا. حاول تاني بعد شوية.',
  connectionError: 'مش قادر أوصل للسيرفر. تأكد إن الـ Backend شغال.',
  responseError: 'حصلت مشكلة أثناء تجهيز الرد. حاول تاني.',
  timeoutError: 'الرد أخد وقت طويل. جرب مرة تانية.',
  newWord: 'الكلمة الجديدة هي',
  listeningStatus: 'أركان بيسمعك...',
  ready: 'أركان جاهز يسمعك',
  error401: 'انتهت جلسة تسجيل الدخول. سجل الدخول مرة تانية.',
  privacy: 'تدريب وممارسة، وليس تشخيصًا طبيًا أو تقييمًا سريريًا.'
} : {
  title: 'Arkan - Speech Buddy',
  subtitle: 'Let’s talk and practice together at your own pace',
  arabic: 'العربية',
  english: 'English',
  name: 'Arkan',
  role: 'Speech Practice Buddy',
  greeting: 'Hi! I’m Arkan. We can talk and practice together. Take your time. You do not need to speak quickly.',
  promptTitle: 'Practice word',
  listen: 'Hear the word',
  talk: 'Talk to Arkan',
  listening: 'Arkan is listening...',
  thinking: 'Arkan is thinking...',
  next: 'New word',
  heard: 'You said',
  practiceReply: 'Our practice word is',
  word1: 'Apple',
  word2: 'Car',
  word3: 'Sun',
  word4: 'Ball',
  word5: 'Butterfly',
  micUnavailable: 'Speech recognition is unavailable in this browser. Try Chrome or Edge.',
  micDenied: 'The browser did not allow microphone access. Check microphone permissions.',
  micError: 'There was a problem while listening. Please try again.',
  noSpeech: 'I could not detect clear speech. Take your time and try again.',
  speechUnavailable: 'Audio playback is unavailable in this browser.',
  networkError: 'Could not connect to speech recognition. Check your internet connection.',
  reminder: 'Every attempt matters. You do not need to speak quickly or avoid every pause.',
  loginRequired: 'Please sign in first to talk to Arkan.',
  aiUnavailable: 'The AI service is currently unavailable. Please try again later.',
  connectionError: 'Could not connect to the server. Make sure the backend is running.',
  responseError: 'Something went wrong while preparing the reply. Please try again.',
  timeoutError: 'The response took too long. Please try again.',
  newWord: 'Our new word is',
  listeningStatus: 'Arkan is listening...',
  ready: 'Arkan is ready to listen',
  error401: 'Your login session has expired. Please sign in again.',
  privacy: 'Practice and support only. This is not a medical diagnosis or clinical assessment.'
})

const words = computed(() => [
  ui.value.word1,
  ui.value.word2,
  ui.value.word3,
  ui.value.word4,
  ui.value.word5
])

const wordIndex = ref(0)
const currentWord = computed(() => words.value[wordIndex.value])

const messages = ref([])
const listening = ref(false)
const speaking = ref(false)
const thinking = ref(false)
const statusMessage = ref('')
const transcript = ref('')
const busy = computed(() => listening.value || thinking.value)

let recognition = null
let nextMessageId = 1
let requestController = null
let isUnmounted = false

// Set VITE_API_URL in the frontend .env if your backend uses another address.
const configuredApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const apiBase = configuredApiUrl.replace(/\/+$/, '').endsWith('/api')
  ? configuredApiUrl.replace(/\/+$/, '')
  : `${configuredApiUrl.replace(/\/+$/, '')}/api`

function extractToken(value, depth = 0) {
  if (!value || depth > 4) return ''

  if (typeof value === 'string') {
    const trimmed = value.trim()

    if (
      trimmed.split('.').length === 3 &&
      trimmed.length > 30
    ) {
      return trimmed
    }

    try {
      return extractToken(JSON.parse(trimmed), depth + 1)
    } catch {
      return ''
    }
  }

  if (typeof value !== 'object') return ''

  const directToken =
    value.token ||
    value.accessToken ||
    value.access_token ||
    value.jwt

  if (typeof directToken === 'string' && directToken.trim()) {
    return directToken.trim()
  }

  for (const key of ['session', 'auth', 'user', 'data', 'result']) {
    if (value[key]) {
      const found = extractToken(value[key], depth + 1)
      if (found) return found
    }
  }

  return ''
}

function getAuthToken() {
  const fromSession = extractToken(session)
  if (fromSession) return fromSession

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (!key) continue

      if (/token|auth|session/i.test(key)) {
        const value = localStorage.getItem(key)
        const found = extractToken(value)
        if (found) return found
      }
    }
  } catch {
    // Local storage may be unavailable in some browser contexts.
  }

  return ''
}

function addMessage(role, text) {
  messages.value.push({
    id: nextMessageId++,
    role,
    text
  })

  // Keep the visible conversation from growing without limit.
  if (messages.value.length > 50) {
    messages.value = messages.value.slice(-50)
  }
}

function cancelSpeech() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }

  speaking.value = false
}

function stopListening() {
  if (recognition) {
    const old = recognition
    recognition = null

    old.onresult = null
    old.onerror = null
    old.onend = null

    try {
      old.abort()
    } catch {
      // Recognition may already have stopped.
    }
  }

  listening.value = false
}

function cancelPendingRequest() {
  if (requestController) {
    requestController.abort()
    requestController = null
  }

  thinking.value = false
}

/*
 * Text-to-speech.
 * The response language follows the selected interface language.
 */
function speak(text, onFinished) {
  if (
    !('speechSynthesis' in window) ||
    typeof window.SpeechSynthesisUtterance === 'undefined'
  ) {
    statusMessage.value = ui.value.speechUnavailable
    return
  }

  const synth = window.speechSynthesis
  synth.cancel()

  const isArabic = lang.value === 'ar'
  const utterance = new window.SpeechSynthesisUtterance(text)
  const voices = synth.getVoices()

  const arabicVoices = voices.filter(voice =>
    /^ar([_-]|$)/i.test(voice.lang)
  )

  const matchingArabicVoice =
    arabicVoices.find(voice => /^ar[-_]EG/i.test(voice.lang)) ||
    arabicVoices.find(voice => /egypt|egyptian/i.test(voice.name)) ||
    arabicVoices[0]

  const matchingEnglishVoice =
    voices.find(voice => /^en[-_]US/i.test(voice.lang)) ||
    voices.find(voice => /^en([_-]|$)/i.test(voice.lang))

  const selectedVoice = isArabic
    ? matchingArabicVoice
    : matchingEnglishVoice

  utterance.lang = selectedVoice?.lang || (isArabic ? 'ar-EG' : 'en-US')

  if (selectedVoice) {
    utterance.voice = selectedVoice
  }

  utterance.rate = 0.95
  utterance.pitch = 1

  utterance.onstart = () => {
    speaking.value = true
  }

  utterance.onend = () => {
    speaking.value = false
    if (onFinished) onFinished()
  }

  utterance.onerror = () => {
    speaking.value = false
  }

  synth.speak(utterance)
}

function changeLanguage(language) {
  stopListening()
  cancelPendingRequest()
  cancelSpeech()

  setLanguage(language)

  messages.value = []
  transcript.value = ''
  statusMessage.value = ''

  addMessage('coach', ui.value.greeting)
  speak(ui.value.greeting)
}

function hearWord() {
  cancelSpeech()

  const phrase = `${ui.value.practiceReply} ${currentWord.value}`
  addMessage('coach', phrase)
  speak(phrase)
}

function nextWord() {
  stopListening()
  cancelPendingRequest()
  cancelSpeech()

  wordIndex.value = (wordIndex.value + 1) % words.value.length
  transcript.value = ''
  statusMessage.value = ''

  const message = `${ui.value.newWord} ${currentWord.value}. ${
    lang.value === 'ar' ? 'خد وقتك.' : 'Take your time.'
  }`

  addMessage('coach', message)
  speak(message)
}

/*
 * Convert the visible conversation into the backend chat history format.
 * The backend expects only "user" and "assistant" roles.
 */
function getChatHistory() {
  return messages.value
    .slice(-12)
    .map(message => ({
      role: message.role === 'coach' ? 'assistant' : 'user',
      content: message.text
    }))
    .filter(message => message.content.trim())
}

/*
 * Send the recognized speech to the real AI endpoint.
 * The backend obtains the patient's track from the authenticated account.
 */
async function sendToArkan(userText) {
  const token = getAuthToken()

  if (!token) {
    const message = ui.value.loginRequired
    addMessage('coach', message)
    statusMessage.value = message
    return
  }

  cancelPendingRequest()

  const controller = new AbortController()
  requestController = controller
  thinking.value = true
  statusMessage.value = ui.value.thinking

  const history = getChatHistory()

  // The current user message is already in the visible conversation.
  // Do not send it twice: the backend receives it separately as "message".
  if (history.length && history[history.length - 1].role === 'user') {
    history.pop()
  }

  try {
    const timeoutId = window.setTimeout(() => {
      controller.abort()
    }, 45000)

    let response

    try {
      response = await fetch(`${apiBase}/arkan/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          message: userText,
          language: lang.value,
          history
        }),
        signal: controller.signal
      })
    } finally {
      window.clearTimeout(timeoutId)
    }

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw new Error('AUTH_ERROR')
      }

      if (response.status === 503) {
        throw new Error('AI_UNAVAILABLE')
      }

      throw new Error(data.message || data.error || 'REQUEST_ERROR')
    }

    const reply = String(data.reply || '').trim()

    if (!reply) {
      throw new Error('EMPTY_REPLY')
    }

    if (isUnmounted || controller.signal.aborted) return

    addMessage('coach', reply)
    statusMessage.value = ''
    speak(reply)
  } catch (error) {
    if (isUnmounted) return

    if (error.name === 'AbortError') {
      if (controller.signal.aborted) {
        statusMessage.value = ui.value.timeoutError
      }
    } else {
      let message = ui.value.responseError

      if (error.message === 'AUTH_ERROR') {
        message = ui.value.error401
      } else if (error.message === 'AI_UNAVAILABLE') {
        message = ui.value.aiUnavailable
      } else if (
        error instanceof TypeError ||
        error.message === 'Failed to fetch'
      ) {
        message = ui.value.connectionError
      }

      statusMessage.value = message
      addMessage('coach', message)
    }
  } finally {
    if (requestController === controller) {
      requestController = null
      thinking.value = false
    }
  }
}

function talkToArkan() {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition

  if (!SpeechRecognition) {
    statusMessage.value = ui.value.micUnavailable
    addMessage('coach', ui.value.micUnavailable)
    return
  }

  stopListening()
  cancelPendingRequest()
  cancelSpeech()

  transcript.value = ''
  statusMessage.value = ''

  try {
    const instance = new SpeechRecognition()
    recognition = instance

    instance.lang = lang.value === 'ar' ? 'ar-EG' : 'en-US'
    instance.continuous = false
    instance.interimResults = false
    instance.maxAlternatives = 1

    instance.onstart = () => {
      listening.value = true
      statusMessage.value = ui.value.listening
    }

    instance.onresult = event => {
      const heardText =
        event.results?.[0]?.[0]?.transcript?.trim() || ''

      transcript.value = heardText
      listening.value = false
      statusMessage.value = ''

      if (!heardText) {
        statusMessage.value = ui.value.noSpeech
        return
      }

      addMessage('child', heardText)
      sendToArkan(heardText)
    }

    instance.onerror = event => {
      listening.value = false

      const errorCode = event.error || 'unknown'

      const errors = {
        'not-allowed': ui.value.micDenied,
        'service-not-allowed': ui.value.micDenied,
        'audio-capture': ui.value.micError,
        'network': ui.value.networkError,
        'no-speech': ui.value.noSpeech
      }

      statusMessage.value = errors[errorCode] || ui.value.micError
    }

    instance.onend = () => {
      listening.value = false
      recognition = null
    }

    instance.start()
  } catch {
    listening.value = false
    recognition = null
    statusMessage.value = ui.value.micError
  }
}

addMessage('coach', ui.value.greeting)

onBeforeUnmount(() => {
  isUnmounted = true
  stopListening()
  cancelPendingRequest()
  cancelSpeech()
})
</script>

<template>
  <div class="coach-page" :dir="lang === 'ar' ? 'rtl' : 'ltr'">
    <PageHeader :title="ui.title" :subtitle="ui.subtitle" />

    <div class="language-bar">
      <button
        type="button"
        :class="{ active: lang === 'ar' }"
        @click="changeLanguage('ar')"
      >
        {{ ui.arabic }}
      </button>

      <button
        type="button"
        :class="{ active: lang === 'en' }"
        @click="changeLanguage('en')"
      >
        {{ ui.english }}
      </button>
    </div>

    <div class="coach-layout">
      <aside class="panel coach-profile">
        <div class="avatar" :class="{ speaking, listening, thinking }">
          <svg viewBox="0 0 220 230" role="img" :aria-label="ui.name">
            <circle cx="110" cy="110" r="100" fill="#F3EDFF" />

            <path
              d="M55 190 L55 130 Q55 117 70 117 L150 117 Q165 117 165 132 L165 190"
              fill="#CDB4FE"
            />
            <path
              d="M70 185 L63 220 M150 185 L157 220"
              stroke="#5B3FD6"
              stroke-width="8"
              stroke-linecap="round"
            />

            <path
              d="M58 198 Q58 157 83 151 L137 151 Q162 157 162 198 Z"
              fill="#FFFFFF"
              stroke="#CDB4FE"
              stroke-width="3"
            />
            <path d="M83 153 L110 185 L137 153" fill="#9B87E8" />

            <rect x="96" y="116" width="28" height="33" rx="10" fill="#EAB896" />
            <circle cx="72" cy="91" r="12" fill="#EAB896" />
            <circle cx="148" cy="91" r="12" fill="#EAB896" />

            <path
              d="M72 85 Q62 35 109 34 Q154 34 148 85 L139 68 L137 53 Q109 65 82 54 L78 78 Z"
              fill="#39264D"
            />
            <ellipse cx="110" cy="91" rx="37" ry="45" fill="#F3C7A7" />
            <path
              d="M74 76 Q79 49 108 48 Q134 47 146 71 Q125 62 105 64 Q88 65 74 76 Z"
              fill="#39264D"
            />

            <ellipse cx="96" cy="91" rx="3.5" ry="4.5" fill="#39264D" />
            <ellipse cx="124" cy="91" rx="3.5" ry="4.5" fill="#39264D" />

            <path
              d="M97 108 Q110 120 123 108"
              fill="none"
              stroke="#9B4C5D"
              stroke-width="3"
              stroke-linecap="round"
            />

            <path
              d="M83 153 L70 185 M137 153 L150 185"
              stroke="#9B87E8"
              stroke-width="12"
              stroke-linecap="round"
            />
          </svg>
        </div>

        <h2>{{ ui.name }}</h2>
        <p class="coach-role">{{ ui.role }}</p>

        <span class="coach-status">
          <span class="status-dot"></span>
          {{
            listening
              ? ui.listening
              : thinking
                ? ui.thinking
                : speaking
                  ? ui.name
                  : ui.ready
          }}
        </span>

        <p class="coach-description">{{ ui.reminder }}</p>
      </aside>

      <section class="panel conversation">
        <div class="prompt-card">
          <div>
            <p class="prompt-label">{{ ui.promptTitle }}</p>
            <h2>{{ currentWord }}</h2>
          </div>

          <button type="button" class="pill ghost" @click="hearWord">
            🔊 {{ ui.listen }}
          </button>
        </div>

        <div class="chat-window" aria-live="polite">
          <div
            v-for="message in messages"
            :key="message.id"
            class="chat-message"
            :class="message.role"
          >
            <span class="message-avatar">
              {{ message.role === 'coach' ? '🧑🏻‍🏫' : '🧒' }}
            </span>

            <div class="message-bubble">
              {{ message.text }}
            </div>
          </div>

          <div v-if="thinking" class="chat-message coach">
            <span class="message-avatar">🧑🏻‍🏫</span>
            <div class="message-bubble typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>

        <p v-if="transcript" class="heard-text">
          <strong>{{ ui.heard }}:</strong>
          {{ transcript }}
        </p>

        <p v-if="statusMessage" class="status-message" role="status">
          {{ statusMessage }}
        </p>

        <div class="conversation-actions">
          <button
            type="button"
            class="pill sun"
            :disabled="busy"
            @click="talkToArkan"
          >
            🎙️
            {{
              listening
                ? ui.listening
                : thinking
                  ? ui.thinking
                  : ui.talk
            }}
          </button>

          <button
            type="button"
            class="pill ghost"
            :disabled="busy"
            @click="nextWord"
          >
            {{ ui.next }} →
          </button>
        </div>

        <p class="privacy-note">{{ ui.privacy }}</p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.coach-page {
  width: 100%;
}

.language-bar {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-bottom: 20px;
}

.language-bar button {
  border: 1px solid var(--line);
  border-radius: 999px;
  background: white;
  padding: 8px 14px;
  color: var(--ink);
  cursor: pointer;
  font: inherit;
}

.language-bar button.active {
  border-color: var(--brand);
  background: var(--brand);
  color: white;
}

.coach-layout {
  display: grid;
  grid-template-columns: minmax(220px, 280px) minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.coach-profile {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 24px 18px;
  text-align: center;
}

.avatar {
  width: min(100%, 220px);
  transition: transform 0.25s ease;
}

.avatar.speaking {
  animation: friendly-talk 0.6s ease-in-out infinite alternate;
}

.avatar.listening {
  animation: listening-pulse 1.2s ease-in-out infinite;
}

.avatar.thinking {
  animation: thinking-pulse 1.5s ease-in-out infinite;
}

@keyframes friendly-talk {
  from { transform: translateY(0); }
  to { transform: translateY(-3px); }
}

@keyframes listening-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.025); }
}

@keyframes thinking-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.75; }
}

.coach-profile h2 {
  font-size: 1.6rem;
  color: var(--brand-deep);
}

.coach-role {
  font-weight: 700;
}

.coach-status {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border-radius: 999px;
  background: var(--lav-soft);
  color: var(--brand-deep);
  padding: 8px 12px;
  font-size: 0.85rem;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #49A981;
}

.coach-description {
  font-size: 0.9rem;
  color: #5d5580;
  line-height: 1.6;
}

.conversation {
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-width: 0;
  padding: 20px;
}

.prompt-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding: 18px;
  border-radius: 20px;
  border: 1px solid var(--line);
  background: var(--lav-soft);
}

.prompt-label {
  font-size: 0.9rem;
  color: #5d5580;
}

.prompt-card h2 {
  margin-top: 6px;
  color: var(--brand-deep);
  font-size: clamp(1.8rem, 4vw, 2.5rem);
}

.chat-window {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 260px;
  max-height: 420px;
  overflow-y: auto;
  padding: 8px 2px;
}

.chat-message {
  display: flex;
  align-items: flex-end;
  gap: 9px;
  max-width: 90%;
}

.chat-message.child {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.chat-message.coach {
  align-self: flex-start;
}

.message-avatar {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--lav-soft);
  font-size: 1.2rem;
}

.message-bubble {
  border-radius: 18px;
  padding: 12px 15px;
  line-height: 1.6;
  overflow-wrap: anywhere;
  background: var(--lav-soft);
  color: var(--ink);
}

.chat-message.child .message-bubble {
  background: #FBE5F0;
}

.typing-indicator {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 60px;
  min-height: 40px;
}

.typing-indicator span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--brand);
  animation: typing 1s infinite ease-in-out;
}

.typing-indicator span:nth-child(2) {
  animation-delay: 0.15s;
}

.typing-indicator span:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes typing {
  0%, 60%, 100% {
    transform: translateY(0);
    opacity: 0.5;
  }

  30% {
    transform: translateY(-5px);
    opacity: 1;
  }
}

.conversation-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
}

.conversation-actions button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.status-message,
.heard-text {
  padding: 12px 14px;
  border-radius: 12px;
  background: #FFF8E8;
  color: var(--ink);
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.privacy-note {
  color: #5d5580;
  font-size: 0.85rem;
  line-height: 1.6;
  text-align: center;
}

@media (max-width: 760px) {
  .coach-layout {
    grid-template-columns: 1fr;
  }

  .coach-profile {
    padding: 18px;
  }

  .avatar {
    width: 150px;
  }

  .chat-window {
    min-height: 200px;
  }

  .conversation-actions {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
