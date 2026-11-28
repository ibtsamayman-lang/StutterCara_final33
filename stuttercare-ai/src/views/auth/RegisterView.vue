<script setup>
import { reactive, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { lang, t } from '../../i18n'
import AppButton from '../../components/AppButton.vue'
import TextField from '../../components/TextField.vue'

const router = useRouter()

// Backend API URL
const API_BASE = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '')

// Account roles: Arabic and English
const roles = computed(() => {
  const isArabic = lang.value === 'ar'

  return [
    {
      id: 'patient',
      label: isArabic ? 'أنا مريض' : 'I am a patient'
    },
    {
      id: 'parent',
      label: isArabic ? 'أنا ولي أمر' : 'I am a parent'
    },
    {
      id: 'therapist',
      label: isArabic ? 'أنا أخصائي تخاطب' : 'I am a therapist'
    }
  ]
})

const form = reactive({
  name: '',
  age: '',
  email: '',
  password: '',
  confirm: '',
  role: 'patient',
  consent: false
})

const errors = ref({})
const loading = ref(false)
const serverError = ref('')

// Password strength requirements
const passwordRules = computed(() => [
  {
    label: 'At least 8 characters',
    valid: form.password.length >= 8
  },
  {
    label: 'One uppercase letter (A-Z)',
    valid: /[A-Z]/.test(form.password)
  },
  {
    label: 'One lowercase letter (a-z)',
    valid: /[a-z]/.test(form.password)
  },
  {
    label: 'One number (0-9)',
    valid: /[0-9]/.test(form.password)
  },
  {
    label: 'One special character (@, #, !, etc.)',
    valid: /[^A-Za-z0-9\s]/.test(form.password)
  }
])

const isPasswordStrong = computed(() =>
  passwordRules.value.every(rule => rule.valid)
)

function validate() {
  const e = {}

  if (form.name.trim().length < 2) {
    e.name = t('Enter your full name.')
  }

  if (form.role === 'patient') {
    const age = Number(form.age)

    if (
      form.age === '' ||
      !Number.isInteger(age) ||
      age < 3 ||
      age > 100
    ) {
      e.age = 'Enter an age between 3 and 100.'
    }
  }

  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
    e.email = t('Enter a valid email address.')
  }

  if (!isPasswordStrong.value) {
    e.password = 'Please meet all password requirements below.'
  }

  if (form.confirm !== form.password) {
    e.confirm = t('Passwords do not match.')
  }

  if (!form.consent) {
    e.consent = 'You must agree to the Privacy Policy and Terms to continue.'
  }

  errors.value = e

  return Object.keys(e).length === 0
}

async function submit() {
  serverError.value = ''

  if (loading.value || !validate()) return

  loading.value = true

  try {
    const payload = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      role: form.role,
      consent: true
    }

    if (form.role === 'patient') {
      payload.age = Number(form.age)
    }

    const response = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    })

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
      throw new Error(
        data.message ||
        data.error ||
        'Registration failed. Please check your information and try again.'
      )
    }

    router.push({
      name: 'verify-email',
      query: {
        email: data.email || payload.email
      }
    })
  } catch (error) {
    console.error('Registration error:', error)

    serverError.value =
      error.message ||
      'Could not connect to the server. Please make sure the backend is running.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="auth-split-page">
    <!-- Left Sidebar -->
    <div class="auth-sidebar">
      <div class="brand-header">
        <span class="brand-title">StutterCare AI</span>
      </div>

      <div class="visual-hero-art">
        <div class="orbit-circle"></div>

        <div class="sparkle star-1">✦</div>
        <div class="sparkle star-2">✧</div>
        <div class="sparkle star-3">✦</div>

        <div class="audio-card-box">
          <div class="wave-bars">
            <span class="p"></span>
            <span class="y"></span>
            <span class="p"></span>
            <span class="y"></span>
            <span class="p"></span>
            <span class="y"></span>
            <span class="p"></span>
            <span class="y"></span>
            <span class="p"></span>
            <span class="y"></span>
            <span class="p"></span>
          </div>
        </div>

        <div class="mini-heart-badge">
          <span>❤</span>
        </div>
      </div>

      <div class="sidebar-content">
        <h2>
          Start your journey toward fluent speech and greater confidence
        </h2>
        <p>A safe space for your voice and progress.</p>
      </div>

      <div class="sidebar-footer">
        <span class="footer-tag">AI Speech Engine</span>
      </div>
    </div>

    <!-- Registration Form -->
    <div class="auth-form-container">
      <div class="auth-form-card">
        <button
          type="button"
          class="back-btn"
          @click="router.back()"
        >
          ← {{ t('Back') }}
        </button>

        <h1>{{ t('Create your account') }}</h1>

        <form novalidate @submit.prevent="submit">
          <!-- Account Roles -->
          <div
            class="roles"
            role="radiogroup"
            :aria-label="t('Account type')"
          >
            <button
              v-for="r in roles"
              :key="r.id"
              type="button"
              role="radio"
              :aria-checked="form.role === r.id"
              :class="{ on: form.role === r.id }"
              @click="form.role = r.id"
            >
              {{ r.label }}
            </button>
          </div>

          <div class="stack fields">
            <TextField
              v-model="form.name"
              :label="t('Full name')"
              :error="errors.name"
            />

            <TextField
              v-if="form.role === 'patient'"
              v-model="form.age"
              label="Age"
              type="number"
              :error="errors.age"
            />

            <TextField
              v-model="form.email"
              :label="t('Email')"
              type="email"
              :error="errors.email"
            />

            <!-- Password -->
            <TextField
              v-model="form.password"
              :label="t('Password')"
              type="password"
              :error="errors.password"
            />

            <!-- Password Requirements -->
            <div class="password-help" aria-live="polite">
              <p class="password-help-title">
                Password must include:
              </p>

              <ul class="password-rules">
                <li
                  v-for="(rule, index) in passwordRules"
                  :key="index"
                  :class="{ met: rule.valid }"
                >
                  <span class="rule-icon">
                    {{ rule.valid ? '✓' : '○' }}
                  </span>

                  {{ rule.label }}
                </li>
              </ul>

              <p
                v-if="isPasswordStrong"
                class="password-success"
              >
                Strong password! All requirements are met.
              </p>
            </div>

            <!-- Confirm Password -->
            <TextField
              v-model="form.confirm"
              :label="t('Confirm password')"
              type="password"
              :error="errors.confirm"
            />
          </div>

          <!-- Privacy Consent -->
          <div class="consent-section">
            <label class="consent-label">
              <input
                v-model="form.consent"
                type="checkbox"
              />

              <span>
                I agree to the Privacy Policy and Terms of Service.
              </span>
            </label>

            <p v-if="errors.consent" class="consent-error">
              {{ errors.consent }}
            </p>
          </div>

          <!-- Backend Error -->
          <div
            v-if="serverError"
            class="server-error"
            role="alert"
          >
            {{ serverError }}
          </div>

          <AppButton
            type="submit"
            class="submit-btn"
            :disabled="loading"
          >
            {{ loading ? 'Creating account...' : t('Create account') }}
          </AppButton>

          <p class="muted foot">
            {{ t('Have an account?') }}

            <RouterLink class="link" to="/login">
              {{ t('Log in') }}
            </RouterLink>
          </p>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-split-page {
  display: flex;
  min-height: 100vh;
  min-height: 100dvh;
  width: 100%;
  background-color: #ffffff;
}

.auth-split-page *,
.auth-split-page *::before,
.auth-split-page *::after {
  box-sizing: border-box;
}

.auth-sidebar {
  flex: 1 1 0;
  min-width: 0;
  background: linear-gradient(135deg, #f7f3ff 0%, #ecdffc 100%);
  padding: 40px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border-inline-end: 1px solid #e2d9f7;
  position: relative;
  overflow: hidden;
}

.brand-title {
  font-weight: 800;
  font-size: 1.25rem;
  color: #1e1540;
  letter-spacing: -0.02em;
}

.visual-hero-art {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 220px;
  margin: 20px 0;
  flex-shrink: 0;
}

.orbit-circle {
  position: absolute;
  width: 190px;
  height: 190px;
  border: 1.5px dashed rgba(155, 135, 232, 0.4);
  border-radius: 50%;
  animation: spinSlow 20s linear infinite;
}

@keyframes spinSlow {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.sparkle {
  position: absolute;
  color: #9b87e8;
  font-size: 1.2rem;
}

.star-1 {
  top: 10px;
  left: 30px;
  font-size: 1.5rem;
}

.star-2 {
  top: 30px;
  right: 40px;
  color: #b892ff;
}

.star-3 {
  bottom: 20px;
  right: 70px;
}

.audio-card-box {
  width: 130px;
  height: 130px;
  background: #ffffff;
  border-radius: 28px;
  box-shadow: 0 12px 30px rgba(155, 135, 232, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 2;
  border: 1px solid rgba(226, 217, 247, 0.6);
}

.wave-bars {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 45px;
}

.wave-bars span {
  display: block;
  width: 4px;
  border-radius: 4px;
}

.wave-bars span.p {
  background: #9b87e8;
  height: 60%;
}

.wave-bars span.y {
  background: #ffe680;
  height: 80%;
}

.wave-bars span.p:nth-child(3) { height: 95%; }
.wave-bars span.y:nth-child(4) { height: 70%; }
.wave-bars span.p:nth-child(5) { height: 40%; }
.wave-bars span.y:nth-child(6) { height: 85%; }
.wave-bars span.p:nth-child(7) { height: 100%; }
.wave-bars span.y:nth-child(8) { height: 65%; }

.mini-heart-badge {
  position: absolute;
  bottom: 15px;
  left: 60px;
  width: 36px;
  height: 36px;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 6px 16px rgba(155, 135, 232, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #d6455d;
  font-size: 0.9rem;
  z-index: 3;
}

.sidebar-content h2 {
  font-size: clamp(1.7rem, 2.3vw, 2.2rem);
  color: #1e1540;
  margin: 0 0 10px;
  line-height: 1.2;
  font-weight: 800;
}

.sidebar-content p {
  color: #5d5580;
  font-size: 1rem;
  line-height: 1.5;
  margin: 0;
}

.footer-tag {
  display: inline-block;
  padding: 6px 14px;
  background: rgba(155, 135, 232, 0.15);
  color: #2a1a5e;
  border-radius: 99px;
  font-weight: 700;
  font-size: 0.82rem;
}

/* Form */
.auth-form-container {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 30px 20px;
  background-color: var(--lav-soft, #f3edff);
  overflow-y: auto;
}

.auth-form-card {
  width: 100%;
  max-width: 460px;
  min-width: 0;
  background: #ffffff;
  padding: 32px;
  border-radius: 24px;
  box-shadow: 0 10px 30px rgba(155, 135, 232, 0.12);
  border: 1px solid #e2d9f7;
}

.back-btn {
  background: none;
  border: 0;
  font: inherit;
  font-weight: 700;
  color: #9b87e8;
  padding: 0;
  margin-bottom: 12px;
  cursor: pointer;
  display: inline-block;
}

h1 {
  font-size: clamp(1.55rem, 2.5vw, 1.85rem);
  font-weight: 800;
  color: #1e1540;
  margin: 0 0 18px;
  line-height: 1.25;
}

.roles {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(105px, 1fr));
  gap: 8px;
  margin-bottom: 18px;
  width: 100%;
}

.roles button {
  min-width: 0;
  padding: 10px 8px;
  border: 1px solid #e2d9f7;
  border-radius: 12px;
  background: #fff;
  color: #1e1540;
  font: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1.25;
  cursor: pointer;
  transition: all 0.18s ease;
  overflow-wrap: anywhere;
}

.roles button.on {
  background: #9b87e8;
  border-color: #9b87e8;
  color: #fff;
}

.fields {
  margin-bottom: 20px;
  width: 100%;
  min-width: 0;
}

/* Password requirements styling */
.password-help {
  background: #fbfaff;
  border: 1px solid #e2d9f7;
  border-radius: 12px;
  padding: 12px 14px;
  margin-top: -10px;
  margin-bottom: 16px;
}

.password-help-title {
  font-size: 0.85rem;
  font-weight: 800;
  color: #1e1540;
  margin: 0 0 10px;
}

.password-rules {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 7px;
}

.password-rules li {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #777087;
  font-size: 0.8rem;
  line-height: 1.35;
  transition: color 0.2s ease;
}

.password-rules li.met {
  color: #21865b;
}

.rule-icon {
  width: 17px;
  height: 17px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  flex-shrink: 0;
}

.password-success {
  color: #21865b;
  font-size: 0.8rem;
  font-weight: 700;
  margin: 10px 0 0;
}

.consent-section {
  margin: 0 0 16px;
}

.consent-label {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  color: #5d5580;
  font-size: 0.82rem;
  line-height: 1.5;
  cursor: pointer;
}

.consent-label span {
  min-width: 0;
}

.consent-label input {
  width: 16px;
  height: 16px;
  margin-top: 2px;
  accent-color: #9b87e8;
  flex-shrink: 0;
  cursor: pointer;
}

.consent-error {
  color: #d6455d;
  font-size: 0.78rem;
  margin: 6px 0 0;
}

.server-error {
  background: #fff1f2;
  border: 1px solid #fecdd3;
  color: #be123c;
  border-radius: 10px;
  padding: 11px 13px;
  font-size: 0.85rem;
  line-height: 1.5;
  margin-bottom: 12px;
}

.submit-btn {
  width: 100%;
  margin-top: 6px;
}

.foot {
  text-align: center;
  margin-top: 16px;
  font-size: 0.85rem;
}

@media (max-width: 900px) {
  .auth-sidebar {
    display: none;
  }

  .auth-split-page {
    background-color: var(--lav-soft, #f3edff);
  }
}

@media (max-width: 520px) {
  .auth-form-container {
    padding: 20px 14px;
  }

  .auth-form-card {
    padding: 22px 18px;
    border-radius: 20px;
  }
}
</style>