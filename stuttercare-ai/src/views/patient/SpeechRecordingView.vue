<script setup>
import {
  computed,
  onBeforeUnmount,
  ref,
  nextTick
} from 'vue'

import { useI18n } from 'vue-i18n'
import PageHeader from '../../components/PageHeader.vue'
import { setLanguage } from '../../i18n'
import { session } from '../../stores/session'

const { locale } = useI18n({ useScope: 'global' })

const lang = computed(() =>
  locale.value === 'ar' ? 'ar' : 'en'
)

const ui = computed(() => lang.value === 'ar' ? {
  title: 'أركان - صديق الكلام',
  subtitle: 'نتكلم ونتدرب مع بعض براحتنا',

  arabic: 'العربية',
  english: 'English',

  name: 'أركان',
  role: 'مساعد تدريب الكلام',

  greeting: 'أهلًا يا بطل! أنا أركان. هنلعب ونتدرب على الكلام مع بعض. خد وقتك، وأنا معاكي خطوة بخطوة.',

  promptTitle: 'كلمة التدريب',
  listen: 'اسمع الكلمة',
  talk: 'اتكلم مع أركان',

  listening: 'أركان بيسمعك...',
  analyzing: 'أركان بيحلل محاولتك...',
  thinking: 'أركان بيفكر وبيجهز الرد...',

  next: 'الكلمة التالية',
  restart: 'ابدأ من جديد',

  heard: 'إنت قلت',
  attempts: 'عدد المحاولات',
  successes: 'المحاولات الناجحة',

  practiceReply: 'كلمة التدريب هي',
  newWord: 'الكلمة الجديدة هي',

  word1: 'تفاحة',
  word2: 'سيارة',
  word3: 'شمس',
  word4: 'كرة',
  word5: 'فراشة',

  micUnavailable: 'التعرف على الكلام مش متاح في المتصفح ده. جرب Chrome أو Edge.',
  micDenied: 'المتصفح منع استخدام الميكروفون. راجع إذن الميكروفون.',
  micError: 'حصلت مشكلة أثناء الاستماع. جرب تاني.',
  noSpeech: 'ما وصلنيش كلام واضح. خد وقتك وجرب تاني.',
  speechUnavailable: 'تشغيل الصوت مش متاح في المتصفح الحالي.',
  networkError: 'تعذر الاتصال بخدمة التعرف على الكلام. تأكد من الإنترنت.',

  loginRequired: 'لازم تسجل الدخول الأول عشان تتكلم مع أركان.',
  aiUnavailable: 'خدمة الذكاء الاصطناعي مش متاحة حاليًا.',
  connectionError: 'مش قادر أوصل للسيرفر. تأكد إن Backend شغال.',
  responseError: 'حصلت مشكلة أثناء تجهيز الرد.',
  timeoutError: 'الرد أخد وقت طويل. جرب مرة تانية.',
  error401: 'انتهت جلسة تسجيل الدخول. سجل الدخول مرة تانية.',

  ready: 'أركان جاهز يسمعك',

  encouragement1: 'محاولة جميلة! يلا نجرب تاني.',
  encouragement2: 'شاطر! أنت بتتحسن مع كل محاولة.',
  encouragement3: 'ممتاز! قربنا نوصل.',
  success: 'برافو عليك! نطقت الكلمة بشكل صحيح.',
  completed: 'رائع! نجحت في التدريب على الكلمة دي 3 مرات!',
  retry: 'ولا يهمك! خلينا نسمع الكلمة مرة تانية ونجرب مع بعض.',

  focus: 'تعالى نركز في الكلمة ونقولها بهدوء.',
  slow: 'اسمعني وأنا بقول الكلمة ببطء.',
  repeat: 'دلوقتي دورك. حاول تقول الكلمة.',
  tryAgain: 'جرب مرة كمان، وأنا معاكي.',

  reminder: 'كل محاولة مهمة. مش لازم تتكلم بسرعة أو من غير أي توقف.',
  privacy: 'تدريب وممارسة فقط، وليس تشخيصًا طبيًا أو تقييمًا سريريًا.',

  progress: 'تقدمك في التدريب',
  completedWords: 'كلمات أكملتها',

  startPractice: 'ابدأ التدريب',
  reset: 'إعادة التدريب',

  correct: 'محاولة ناجحة',
  incorrect: 'خلينا نجرب تاني',

  microphone: 'اضغط وتكلم',
  stop: 'إيقاف',

  repeatWord: 'اسمع الكلمة تاني',

  stages: {
    ready: 'جاهز للتدريب',
    listening: 'أسمعك دلوقتي',
    analyzing: 'بحلل المحاولة',
    feedback: 'تعالى نتدرب',
    completed: 'أحسنت!'
  }

} : {
  title: 'Arkan - Speech Buddy',
  subtitle: 'Let’s talk and practice together at your own pace',

  arabic: 'العربية',
  english: 'English',

  name: 'Arkan',
  role: 'Speech Practice Buddy',

  greeting: 'Hi, little champion! I am Arkan. We will practice speaking together. Take your time. I am here with you.',

  promptTitle: 'Practice word',
  listen: 'Hear the word',
  talk: 'Talk to Arkan',

  listening: 'Arkan is listening...',
  analyzing: 'Arkan is analyzing your attempt...',
  thinking: 'Arkan is thinking...',

  next: 'Next word',
  restart: 'Start again',

  heard: 'You said',
  attempts: 'Attempts',
  successes: 'Successful attempts',

  practiceReply: 'Our practice word is',
  newWord: 'Our new word is',

  word1: 'Apple',
  word2: 'Car',
  word3: 'Sun',
  word4: 'Ball',
  word5: 'Butterfly',

  micUnavailable: 'Speech recognition is unavailable. Try Chrome or Edge.',
  micDenied: 'Microphone access was denied. Check your browser permissions.',
  micError: 'There was a problem while listening. Try again.',
  noSpeech: 'I could not hear clear speech. Take your time and try again.',
  speechUnavailable: 'Audio playback is unavailable.',
  networkError: 'Could not connect to speech recognition.',

  loginRequired: 'Please sign in first to talk to Arkan.',
  aiUnavailable: 'The AI service is currently unavailable.',
  connectionError: 'Could not connect to the backend.',
  responseError: 'Something went wrong while preparing the reply.',
  timeoutError: 'The response took too long.',
  error401: 'Your login session has expired. Please sign in again.',

  ready: 'Arkan is ready to listen',

  encouragement1: 'Nice try! Let us try again.',
  encouragement2: 'Great! You are improving.',
  encouragement3: 'Excellent! You are getting closer.',
  success: 'Well done! You pronounced the word correctly.',
  completed: 'Amazing! You completed three successful attempts!',
  retry: 'That is okay! Let us listen again and practice together.',

  focus: 'Let us focus on the word and say it slowly.',
  slow: 'Listen to me saying the word slowly.',
  repeat: 'Now it is your turn. Try saying the word.',
  tryAgain: 'Try one more time. I am here with you.',

  reminder: 'Every attempt matters. You do not need to speak quickly.',
  privacy: 'Practice and support only. This is not a medical diagnosis or clinical assessment.',

  progress: 'Practice progress',
  completedWords: 'Completed words',

  startPractice: 'Start practice',
  reset: 'Restart practice',

  correct: 'Successful attempt',
  incorrect: 'Let us try again',

  microphone: 'Tap and speak',
  stop: 'Stop',

  repeatWord: 'Hear the word again',

  stages: {
    ready: 'Ready to practice',
    listening: 'Listening to you',
    analyzing: 'Analyzing attempt',
    feedback: 'Let us practice',
    completed: 'Well done!'
  }
})

// ============================================
// WORDS
// ============================================

const words = computed(() => [
  ui.value.word1,
  ui.value.word2,
  ui.value.word3,
  ui.value.word4,
  ui.value.word5
])

const wordIndex = ref(0)

const currentWord = computed(() =>
  words.value[wordIndex.value]
)

// ============================================
// PRACTICE STATE
// ============================================

const REQUIRED_SUCCESSES = 3

const practice = ref({
  attempts: 0,
  successfulAttempts: 0,
  completedWords: 0,
  isCompleted: false
})

const stage = ref('ready')

const messages = ref([])

const listening = ref(false)
const speaking = ref(false)
const thinking = ref(false)

const transcript = ref('')
const statusMessage = ref('')

const busy = computed(() =>
  listening.value || thinking.value
)

const progress = computed(() =>
  Math.min(
    100,
    (practice.value.successfulAttempts /
      REQUIRED_SUCCESSES) * 100
  )
)

const stageText = computed(() => {
  return ui.value.stages[stage.value]
})

// ============================================
// AUDIO RECORDING
// ============================================

let mediaRecorder = null
let audioChunks = []
let audioStream = null
let recordingTimeout = null
let shouldUploadRecording = false

let nextMessageId = 1

let requestController = null
let isUnmounted = false

// ============================================
// API CONFIGURATION
// ============================================

const configuredApiUrl =
  import.meta.env.VITE_API_URL ||
  'http://localhost:5000/api'

const apiBase = configuredApiUrl
  .replace(/\/+$/, '')
  .endsWith('/api')
  ? configuredApiUrl.replace(/\/+$/, '')
  : `${configuredApiUrl.replace(/\/+$/, '')}/api`

// ============================================
// AUTHENTICATION
// ============================================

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
      return extractToken(
        JSON.parse(trimmed),
        depth + 1
      )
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

  if (
    typeof directToken === 'string' &&
    directToken.trim()
  ) {
    return directToken.trim()
  }

  for (const key of [
    'session',
    'auth',
    'user',
    'data',
    'result'
  ]) {
    if (value[key]) {
      const found = extractToken(
        value[key],
        depth + 1
      )

      if (found) return found
    }
  }

  return ''
}

function getAuthToken() {
  const fromSession = extractToken(session)

  if (fromSession) return fromSession

  try {
    for (
      let i = 0;
      i < localStorage.length;
      i++
    ) {
      const key = localStorage.key(i)

      if (!key) continue

      if (/token|auth|session/i.test(key)) {
        const value = localStorage.getItem(key)

        const found = extractToken(value)

        if (found) return found
      }
    }
  } catch {
    // Storage unavailable.
  }

  return ''
}

// ============================================
// CHAT
// ============================================

function addMessage(role, text) {
  messages.value.push({
    id: nextMessageId++,
    role,
    text
  })

  if (messages.value.length > 50) {
    messages.value = messages.value.slice(-50)
  }

  scrollChatToBottom()
}

async function scrollChatToBottom() {
  await nextTick()

  const chat = document.querySelector('.chat-window')

  if (chat) {
    chat.scrollTop = chat.scrollHeight
  }
}

function getChatHistory() {
  return messages.value
    .slice(-12)
    .map(message => ({
      role:
        message.role === 'coach'
          ? 'assistant'
          : 'user',

      content: message.text
    }))
    .filter(message => message.content.trim())
}

// ============================================
// TEXT NORMALIZATION
// ============================================

function normalizeWord(word) {
  return String(word)
    .trim()
    .toLowerCase()
    .replace(/[.,!?،؛؟"'`]/g, '')
    .replace(/\s+/g, '')
    .replace(/[ًٌٍَُِّْـ]/g, '')
    .replace(/[أإآ]/g, 'ا')
}

// ============================================
// SPEECH SYNTHESIS
// ============================================

function cancelSpeech() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }

  speaking.value = false
}

function speak(text, onFinished) {
  if (
    !('speechSynthesis' in window) ||
    typeof window.SpeechSynthesisUtterance ===
      'undefined'
  ) {
    statusMessage.value =
      ui.value.speechUnavailable

    return
  }

  const synth = window.speechSynthesis

  synth.cancel()

  const isArabic = lang.value === 'ar'

  const utterance =
    new window.SpeechSynthesisUtterance(text)

  const voices = synth.getVoices()

  const arabicVoices = voices.filter(voice =>
    /^ar([_-]|$)/i.test(voice.lang)
  )

  const selectedArabic =
    arabicVoices.find(voice =>
      /^ar[-_]EG/i.test(voice.lang)
    ) ||
    arabicVoices[0]

  const selectedEnglish =
    voices.find(voice =>
      /^en[-_]US/i.test(voice.lang)
    ) ||
    voices.find(voice =>
      /^en([_-]|$)/i.test(voice.lang)
    )

  const selectedVoice = isArabic
    ? selectedArabic
    : selectedEnglish

  utterance.lang =
    selectedVoice?.lang ||
    (isArabic ? 'ar-EG' : 'en-US')

  if (selectedVoice) {
    utterance.voice = selectedVoice
  }

  utterance.rate = 0.85
  utterance.pitch = 1

  utterance.onstart = () => {
    speaking.value = true
  }

  utterance.onend = () => {
    speaking.value = false

    if (onFinished) {
      onFinished()
    }
  }

  utterance.onerror = () => {
    speaking.value = false
  }

  synth.speak(utterance)
}

// ============================================
// PRACTICE FEEDBACK
// ============================================

function getEncouragement() {
  const count = practice.value.successfulAttempts

  if (count === 1) {
    return ui.value.encouragement1
  }

  if (count === 2) {
    return ui.value.encouragement2
  }

  return ui.value.encouragement3
}

function evaluateAttempt(heardText) {
  practice.value.attempts++

  const expected = normalizeWord(currentWord.value)
  const actual = normalizeWord(heardText)

  if (expected === actual) {
    practice.value.successfulAttempts++

    if (
      practice.value.successfulAttempts >=
      REQUIRED_SUCCESSES
    ) {
      practice.value.isCompleted = true

      practice.value.completedWords++

      stage.value = 'completed'

      return 'completed'
    }

    stage.value = 'feedback'

    return 'correct'
  }

  // Incorrect recognition resets the success streak.
  practice.value.successfulAttempts = 0

  stage.value = 'feedback'

  return 'retry'
}

// ============================================
// AI CHAT
// ============================================

function cancelPendingRequest() {
  if (requestController) {
    requestController.abort()
    requestController = null
  }

  thinking.value = false
}

async function sendToArkan(userText, evaluation) {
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

  const history = getChatHistory()

  if (
    history.length &&
    history[history.length - 1].role === 'user'
  ) {
    history.pop()
  }

  const evaluationContext = {
    targetWord: currentWord.value,

    heardWord: userText,

    evaluation,

    attempts: practice.value.attempts,

    successfulAttempts:
      practice.value.successfulAttempts,

    requiredSuccesses: REQUIRED_SUCCESSES,

    language: lang.value
  }

  try {
    const timeoutId = window.setTimeout(() => {
      controller.abort()
    }, 45000)

    let response

    try {
      response = await fetch(
        `${apiBase}/arkan/chat`,
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',

            Authorization: `Bearer ${token}`
          },

          body: JSON.stringify({
            message: userText,

            language: lang.value,

            history,

            practiceContext: evaluationContext
          }),

          signal: controller.signal
        }
      )
    } finally {
      window.clearTimeout(timeoutId)
    }

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
      if (
        response.status === 401 ||
        response.status === 403
      ) {
        throw new Error('AUTH_ERROR')
      }

      if (response.status === 503) {
        throw new Error('AI_UNAVAILABLE')
      }

      throw new Error('REQUEST_ERROR')
    }

    const reply = String(data.reply || '').trim()

    if (!reply) {
      throw new Error('EMPTY_REPLY')
    }

    if (isUnmounted || controller.signal.aborted) {
      return
    }

    addMessage('coach', reply)

    statusMessage.value = ''

    speak(reply)

  } catch (error) {
    if (isUnmounted) return

    if (error.name === 'AbortError') {
      statusMessage.value = ui.value.timeoutError
    } else {
      let message = ui.value.responseError

      if (error.message === 'AUTH_ERROR') {
        message = ui.value.error401
      } else if (
        error.message === 'AI_UNAVAILABLE'
      ) {
        message = ui.value.aiUnavailable
      } else if (error instanceof TypeError) {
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

// ============================================
// HANDLE CHILD ATTEMPT
// ============================================

async function handleAttempt(heardText) {
  transcript.value = heardText

  addMessage('child', heardText)

  stage.value = 'analyzing'

  const result = evaluateAttempt(heardText)

  let feedback = ''

  if (result === 'completed') {
    feedback = ui.value.completed

  } else if (result === 'correct') {
    feedback = getEncouragement()

  } else {
    feedback = ui.value.retry
  }

  addMessage('coach', feedback)

  speak(feedback)

  // Send attempt and practice context to AI.
  await sendToArkan(heardText, result)
}

// ============================================
// MICROPHONE - REAL AUDIO RECORDING
// ============================================

function stopListening() {
  shouldUploadRecording = false

  if (recordingTimeout) {
    clearTimeout(recordingTimeout)
    recordingTimeout = null
  }

  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    try {
      mediaRecorder.stop()
    } catch (error) {
      console.warn('Could not stop recorder:', error)
    }
  }

  if (audioStream) {
    audioStream.getTracks().forEach(track => track.stop())
    audioStream = null
  }

  if (!mediaRecorder || mediaRecorder.state === 'inactive') {
    mediaRecorder = null
    audioChunks = []
  }

  listening.value = false
}

async function uploadAudio(blob) {
  const token = getAuthToken()

  if (!token) {
    statusMessage.value = ui.value.loginRequired
    addMessage('coach', ui.value.loginRequired)
    stage.value = 'ready'
    return
  }

  if (!blob || blob.size === 0) {
    statusMessage.value = ui.value.noSpeech
    stage.value = 'ready'
    return
  }

  const controller = new AbortController()
  requestController = controller
  thinking.value = true
  stage.value = 'analyzing'
  statusMessage.value = ui.value.analyzing

  const formData = new FormData()
  const mime = (blob.type || '').toLowerCase()
  const extension = mime.includes('mp4') ? 'mp4'
    : mime.includes('ogg') ? 'ogg'
    : mime.includes('wav') ? 'wav'
    : 'webm'

  formData.append('audio', blob, `recording.${extension}`)
  formData.append('language', lang.value)

  try {
    const timeoutId = window.setTimeout(() => controller.abort(), 65000)
    let response

    try {
      response = await fetch(`${apiBase}/arkan/analyze-speech`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData,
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
      throw new Error(data.message || 'UPLOAD_ERROR')
    }

    const recognizedText = String(data.transcript || '').trim()

    if (!recognizedText) {
      statusMessage.value = ui.value.noSpeech
      stage.value = 'ready'
      return
    }

    transcript.value = recognizedText
    statusMessage.value = ''

    // Continue through the existing word-practice and Arkan chat flow.
    await handleAttempt(recognizedText)

  } catch (error) {
    if (isUnmounted) return

    if (error.name === 'AbortError') {
      statusMessage.value = ui.value.timeoutError
    } else if (error.message === 'AUTH_ERROR') {
      statusMessage.value = ui.value.error401
    } else if (error.message === 'AI_UNAVAILABLE') {
      statusMessage.value = ui.value.aiUnavailable
    } else if (error instanceof TypeError) {
      statusMessage.value = ui.value.connectionError
    } else {
      statusMessage.value = ui.value.responseError
      console.error('Audio upload failed:', error)
    }

    stage.value = 'ready'

  } finally {
    if (requestController === controller) {
      requestController = null
      thinking.value = false
    }
  }
}

async function talkToArkan() {
  // The same button acts as Stop while a recording is active.
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    shouldUploadRecording = true

    if (recordingTimeout) {
      clearTimeout(recordingTimeout)
      recordingTimeout = null
    }

    mediaRecorder.stop()
    listening.value = false
    stage.value = 'analyzing'
    statusMessage.value = ui.value.analyzing
    return
  }

  if (thinking.value) return

  if (practice.value.isCompleted) {
    statusMessage.value = ui.value.completed
    return
  }

  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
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
    audioStream = await navigator.mediaDevices.getUserMedia({ audio: true })
    audioChunks = []

    const supportedTypes = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
      'audio/ogg;codecs=opus'
    ]

    const mimeType = supportedTypes.find(type => MediaRecorder.isTypeSupported(type)) || ''

    mediaRecorder = mimeType
      ? new MediaRecorder(audioStream, { mimeType })
      : new MediaRecorder(audioStream)

    const recorder = mediaRecorder

    recorder.ondataavailable = event => {
      if (event.data && event.data.size > 0) {
        audioChunks.push(event.data)
      }
    }

    recorder.onstart = () => {
      listening.value = true
      stage.value = 'listening'
      statusMessage.value = ui.value.listening
    }

    recorder.onerror = event => {
      console.error('MediaRecorder error:', event.error)
      shouldUploadRecording = false
      statusMessage.value = ui.value.micError
      stage.value = 'ready'
      listening.value = false
    }

    recorder.onstop = async () => {
      const uploadAfterStop = shouldUploadRecording
      shouldUploadRecording = false

      const audioBlob = new Blob(audioChunks, {
        type: recorder.mimeType || mimeType || 'audio/webm'
      })

      audioChunks = []

      if (audioStream) {
        audioStream.getTracks().forEach(track => track.stop())
        audioStream = null
      }

      if (mediaRecorder === recorder) {
        mediaRecorder = null
      }

      listening.value = false

      if (isUnmounted) return

      if (uploadAfterStop) {
        await uploadAudio(audioBlob)
      } else {
        stage.value = 'ready'
      }
    }

    shouldUploadRecording = false
    recorder.start()

    // Stop automatically after 30 seconds and upload the recording.
    recordingTimeout = window.setTimeout(() => {
      if (mediaRecorder === recorder && recorder.state === 'recording') {
        shouldUploadRecording = true
        recorder.stop()
        listening.value = false
        stage.value = 'analyzing'
        statusMessage.value = ui.value.analyzing
      }
      recordingTimeout = null
    }, 30000)

  } catch (error) {
    console.error('Microphone error:', error)
    stopListening()
    stage.value = 'ready'

    if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
      statusMessage.value = ui.value.micDenied
    } else {
      statusMessage.value = ui.value.micError
    }
  }
}

// ============================================
// WORD MANAGEMENT
// ============================================

function hearWord() {
  cancelSpeech()

  const phrase =
    `${ui.value.practiceReply} ${currentWord.value}`

  addMessage('coach', phrase)

  speak(phrase)
}

function nextWord() {
  if (!practice.value.isCompleted) {
    return
  }

  stopListening()

  cancelPendingRequest()

  cancelSpeech()

  wordIndex.value =
    (wordIndex.value + 1) % words.value.length

  practice.value.attempts = 0

  practice.value.successfulAttempts = 0

  practice.value.isCompleted = false

  transcript.value = ''

  statusMessage.value = ''

  stage.value = 'ready'

  const message =
    `${ui.value.newWord} ${currentWord.value}`

  addMessage('coach', message)

  speak(message)
}

function restartPractice() {
  stopListening()

  cancelPendingRequest()

  cancelSpeech()

  wordIndex.value = 0

  practice.value.attempts = 0

  practice.value.successfulAttempts = 0

  practice.value.completedWords = 0

  practice.value.isCompleted = false

  transcript.value = ''

  statusMessage.value = ''

  stage.value = 'ready'

  messages.value = []

  addMessage('coach', ui.value.greeting)

  speak(ui.value.greeting)
}

// ============================================
// LANGUAGE
// ============================================

function changeLanguage(language) {
  stopListening()

  cancelPendingRequest()

  cancelSpeech()

  setLanguage(language)

  messages.value = []

  transcript.value = ''

  statusMessage.value = ''

  stage.value = 'ready'

  addMessage('coach', ui.value.greeting)

  speak(ui.value.greeting)
}

// ============================================
// INITIALIZATION
// ============================================

addMessage('coach', ui.value.greeting)

onBeforeUnmount(() => {
  isUnmounted = true

  stopListening()

  cancelPendingRequest()

  cancelSpeech()
})
</script>

<template>
  <div
    class="coach-page"
    :dir="lang === 'ar' ? 'rtl' : 'ltr'"
  >

    <PageHeader
      :title="ui.title"
      :subtitle="ui.subtitle"
    />

    <!-- LANGUAGE -->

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

      <!-- ARKAN PROFILE -->

      <aside class="panel coach-profile">

        <div
          class="avatar"
          :class="{
            speaking,
            listening,
            thinking
          }"
        >

          <svg
            viewBox="0 0 220 230"
            role="img"
            :aria-label="ui.name"
          >

            <circle
              cx="110"
              cy="110"
              r="100"
              fill="#F3EDFF"
            />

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

            <path
              d="M83 153 L110 185 L137 153"
              fill="#9B87E8"
            />

            <rect
              x="96"
              y="116"
              width="28"
              height="33"
              rx="10"
              fill="#EAB896"
            />

            <circle
              cx="72"
              cy="91"
              r="12"
              fill="#EAB896"
            />

            <circle
              cx="148"
              cy="91"
              r="12"
              fill="#EAB896"
            />

            <path
              d="M72 85 Q62 35 109 34 Q154 34 148 85 L139 68 L137 53 Q109 65 82 54 L78 78 Z"
              fill="#39264D"
            />

            <ellipse
              cx="110"
              cy="91"
              rx="37"
              ry="45"
              fill="#F3C7A7"
            />

            <path
              d="M74 76 Q79 49 108 48 Q134 47 146 71 Q125 62 105 64 Q88 65 74 76 Z"
              fill="#39264D"
            />

            <ellipse
              cx="96"
              cy="91"
              rx="3.5"
              ry="4.5"
              fill="#39264D"
            />

            <ellipse
              cx="124"
              cy="91"
              rx="3.5"
              ry="4.5"
              fill="#39264D"
            />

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

        <p class="coach-role">
          {{ ui.role }}
        </p>

        <span class="coach-status">

          <span class="status-dot"></span>

          {{ stageText }}

        </span>

        <p class="coach-description">
          {{ ui.reminder }}
        </p>

        <div class="profile-progress">

          <h3>{{ ui.completedWords }}</h3>

          <strong>
            {{ practice.completedWords }}
          </strong>

        </div>

        <button
          type="button"
          class="pill ghost restart-button"
          @click="restartPractice"
        >
          {{ ui.restart }}
        </button>

      </aside>

      <!-- CONVERSATION -->

      <section class="panel conversation">

        <!-- WORD CARD -->

        <div class="prompt-card">

          <div>

            <p class="prompt-label">
              {{ ui.promptTitle }}
            </p>

            <h2>
              {{ currentWord }}
            </h2>

          </div>

          <button
            type="button"
            class="pill ghost"
            @click="hearWord"
          >
            🔊 {{ ui.listen }}
          </button>

        </div>

        <!-- PROGRESS -->

        <div class="practice-progress">

          <div class="progress-heading">

            <strong>
              {{ ui.progress }}
            </strong>

            <span>
              {{ practice.successfulAttempts }}
              / {{ REQUIRED_SUCCESSES }}
            </span>

          </div>

          <div class="progress-track">

            <div
              class="progress-fill"
              :style="{ width: `${progress}%` }"
            ></div>

          </div>

          <div class="attempt-stats">

            <span>
              {{ ui.attempts }}:
              {{ practice.attempts }}
            </span>

            <span>
              {{ ui.successes }}:
              {{ practice.successfulAttempts }}
            </span>

          </div>

        </div>

        <!-- CHAT -->

        <div
          class="chat-window"
          aria-live="polite"
        >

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

          <div
            v-if="thinking"
            class="chat-message coach"
          >

            <span class="message-avatar">
              🧑🏻‍🏫
            </span>

            <div class="message-bubble typing-indicator">

              <span></span>
              <span></span>
              <span></span>

            </div>

          </div>

        </div>

        <!-- TRANSCRIPT -->

        <p
          v-if="transcript"
          class="heard-text"
        >

          <strong>
            {{ ui.heard }}:
          </strong>

          {{ transcript }}

        </p>

        <!-- STATUS -->

        <p
          v-if="statusMessage"
          class="status-message"
          role="status"
        >
          {{ statusMessage }}
        </p>

        <!-- ACTIONS -->

        <div class="conversation-actions">

          <button
            type="button"
            class="pill sun"
            :disabled="thinking || practice.isCompleted"
            @click="talkToArkan"
          >

            🎙️

            {{
              listening
                ? ui.stop
                : thinking
                  ? ui.thinking
                  : ui.talk
            }}

          </button>

          <button
            type="button"
            class="pill ghost"
            @click="hearWord"
          >

            🔊 {{ ui.repeatWord }}

          </button>

        </div>

        <!-- COMPLETION -->

        <div
          v-if="practice.isCompleted"
          class="completion-card"
        >

          <div class="completion-icon">
            ⭐
          </div>

          <h3>
            {{ ui.completed }}
          </h3>

          <button
            type="button"
            class="pill sun"
            @click="nextWord"
          >
            {{ ui.next }} →
          </button>

        </div>

        <p class="privacy-note">
          {{ ui.privacy }}
        </p>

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
  grid-template-columns:
    minmax(220px, 280px)
    minmax(0, 1fr);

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

.profile-progress {
  width: 100%;
  padding: 14px;
  border-radius: 15px;
  background: var(--lav-soft);
}

.profile-progress h3 {
  font-size: 0.9rem;
  margin-bottom: 8px;
}

.profile-progress strong {
  color: var(--brand-deep);
  font-size: 1.8rem;
}

.restart-button {
  width: 100%;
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

.practice-progress {
  padding: 15px;
  border: 1px solid var(--line);
  border-radius: 16px;
}

.progress-heading,
.attempt-stats {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.progress-heading {
  margin-bottom: 12px;
  font-size: 0.9rem;
}

.progress-track {
  width: 100%;
  height: 10px;
  border-radius: 20px;
  overflow: hidden;
  background: #EEE9F8;
}

.progress-fill {
  height: 100%;
  border-radius: inherit;
  background: var(--brand);
  transition: width 0.4s ease;
}

.attempt-stats {
  margin-top: 10px;
  color: #77718C;
  font-size: 0.8rem;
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

.completion-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 22px;
  border-radius: 20px;
  background: #F0FBEF;
  text-align: center;
}

.completion-icon {
  font-size: 2.5rem;
}

.completion-card h3 {
  color: #39875D;
  line-height: 1.6;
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

  .conversation-actions button {
    width: 100%;
  }
}

</style>
