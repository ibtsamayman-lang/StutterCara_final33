<script setup>
import { t } from '../../i18n'
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '../../api'
import { completeAuth } from '../../stores/session'

const route = useRoute()
const router = useRouter()
const email = String(route.query.email || '')
const digits = ref(Array(6).fill(''))
const boxes = ref([])
const error = ref('')
const info = ref('')
const busy = ref(false)
const wait = ref(Math.max(0, Number(route.query.wait) || 60))
let timer

const masked = computed(() => email.replace(/^(.).*(@.*)$/, '$1***$2'))
const code = computed(() => digits.value.join(''))

onMounted(() => {
  if (!email) return router.replace('/register')
  timer = setInterval(() => { if (wait.value > 0) wait.value-- }, 1000)
  boxes.value[0]?.focus()
})
onBeforeUnmount(() => clearInterval(timer))

function fill(text) {
  const d = text.replace(/\D/g, '').slice(0, 6).split('')
  digits.value = Array.from({ length: 6 }, (_, i) => d[i] ?? '')
  const next = Math.min(d.length, 5)
  nextTick(() => boxes.value[next]?.focus())
  if (d.length === 6) submit()
}

function onInput(i, e) {
  const v = e.target.value.replace(/\D/g, '')
  if (v.length > 1) return fill(v)
  digits.value[i] = v
  if (v && i < 5) boxes.value[i + 1]?.focus()
  if (code.value.length === 6) submit()
}

function onKey(i, e) {
  if (e.key === 'Backspace' && !digits.value[i] && i > 0) boxes.value[i - 1]?.focus()
  if (e.key === 'ArrowLeft' && i > 0) boxes.value[i - 1]?.focus()
  if (e.key === 'ArrowRight' && i < 5) boxes.value[i + 1]?.focus()
}

const onPaste = (e) => {
  e.preventDefault()
  fill(e.clipboardData.getData('text'))
}

async function submit() {
  if (busy.value || code.value.length !== 6) return
  busy.value = true
  error.value = ''
  info.value = ''
  try {
    const res = await api('/auth/verify-email', {
      method: 'POST',
      auth: false,
      body: { email, otp: code.value }
    })
    await completeAuth(res)
    router.replace(res.user.role === 'patient' ? '/track' : '/profile')
  } catch (e) {
    error.value = e?.message || 'Verification failed. Please try again.'
    digits.value = Array(6).fill('')
    nextTick(() => boxes.value[0]?.focus())
  } finally {
    busy.value = false
  }
}

async function resend() {
  if (wait.value > 0) return
  error.value = ''
  info.value = ''
  try {
    const res = await api('/auth/resend-otp', {
      method: 'POST',
      auth: false,
      body: { email }
    })
    wait.value = res.resendIn
    info.value = 'A new code is on its way. Check your inbox and spam folder.'
  } catch (e) {
    error.value = e?.message || 'Could not resend code.'
  }
}
</script>

<template>
  <section class="screen">
    <button type="button" class="back" @click="router.push('/register')">
      ← {{ t('Back') }}
    </button>
    <h1>{{ t('Check your email') }}</h1>
    <p class="intro">
      {{ t('We sent a 6-digit code to') }} <strong>{{ masked }}</strong>{{ t('. It expires in 10 minutes.') }}
    </p>
    <div class="otp" role="group" :aria-label="t('6-digit verification code')" @paste="onPaste">
      <input
        v-for="(d, i) in digits"
        :key="i"
        :ref="(el) => (boxes[i] = el)"
        :value="d"
        :class="{ filled: d }"
        inputmode="numeric"
        pattern="[0-9]*"
        maxlength="6"
        :autocomplete="i === 0 ? 'one-time-code' : 'off'"
        :aria-label="`${t('Digit')} ${i + 1}`"
        :disabled="busy"
        @input="onInput(i, $event)"
        @keydown="onKey(i, $event)"
        @focus="$event.target.select()"
      />
    </div>
    <p v-if="error" class="err" role="alert">{{ t(error) }}</p>
    <p v-if="info" class="ok" role="status">{{ t(info) }}</p>
    <button class="pill" :disabled="busy || code.length !== 6" @click="submit">
      {{ busy ? t('Checking...') : t('Verify and continue') }}
    </button>
    <p class="foot">
      {{ t('Did not get it?') }}
      <button v-if="wait <= 0" type="button" class="linkbtn" @click="resend">
        {{ t('Send a new code') }}
      </button>
      <span v-else>{{ t('Resend in') }} {{ wait }}{{ t('s') }}</span>
    </p>
  </section>
</template>

<style scoped>
.screen {
  width: 100%;
  max-width: 460px;
  margin: 0 auto;
  padding: 32px;
  background: #ffffff;
  border: 1px solid #e2d9f7;
  border-radius: 24px;
  box-shadow: 0 10px 30px rgba(155, 135, 232, 0.12);
  color: #1e1540;
  box-sizing: border-box;
}

h1 {
  font-size: 2rem;
  font-weight: 800;
  color: #1e1540;
  margin: 6px 0 10px;
  line-height: 1.25;
}

.back {
  background: transparent;
  border: 0;
  padding: 0;
  margin-bottom: 14px;
  color: #9b87e8;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  transition: color 0.2s ease;
}

.back:hover {
  color: #765bd0;
}

.intro {
  color: #777087;
  font-size: 0.92rem;
  line-height: 1.7;
  margin-bottom: 28px;
}

.intro strong {
  color: #765bd0;
  font-weight: 800;
  overflow-wrap: anywhere;
}

.otp {
  display: flex;
  gap: 9px;
  justify-content: center;
  margin-bottom: 22px;
}

.otp input {
  width: 100%;
  max-width: 54px;
  aspect-ratio: 1 / 1.2;
  box-sizing: border-box;
  text-align: center;
  font: 700 1.6rem var(--font-display);
  border: 2px solid #e2d9f7;
  border-radius: 13px;
  background: #faf9ff;
  color: #1e1540;
  padding: 0;
  transition: border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
}

.otp input:focus {
  border-color: #9b87e8;
  background: #ffffff;
  outline: none;
  box-shadow: 0 0 0 3px rgba(155, 135, 232, 0.15);
}

.otp input.filled {
  border-color: #9b87e8;
  background: #f3efff;
  color: #765bd0;
}

.otp input:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.err {
  color: #be123c;
  background: #fff1f2;
  border: 1px solid #fecdd3;
  border-radius: 10px;
  padding: 10px 12px;
  text-align: center;
  margin: 0 0 14px;
  font-size: 0.84rem;
  line-height: 1.5;
}

.ok {
  color: #21865b;
  background: #effaf4;
  border: 1px solid #c6eed7;
  border-radius: 10px;
  padding: 11px 13px;
  text-align: center;
  margin: 0 0 16px;
  font-size: 0.85rem;
  line-height: 1.5;
}

.pill {
  width: 100%;
  min-height: 48px;
  border-radius: 12px;
  font-weight: 800;
}

.pill:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.foot {
  color: #5d5580;
  text-align: center;
  font-size: 0.88rem;
  margin-top: 18px;
  line-height: 1.6;
}

.linkbtn {
  background: none;
  border: 0;
  color: #765bd0;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  padding: 0;
  transition: color 0.2s ease;
}

.linkbtn:hover {
  color: #9b87e8;
  text-decoration: underline;
}

@media (max-width: 520px) {
  .screen {
    padding: 24px 18px;
    border-radius: 18px;
  }

  h1 {
    font-size: 1.75rem;
  }

  .otp {
    gap: 6px;
  }

  .otp input {
    max-width: 48px;
    font-size: 1.4rem;
  }
}
</style>