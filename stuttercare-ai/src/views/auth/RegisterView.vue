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

    // Registration succeeded. Email verification is required before login.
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
</template>

<style scoped>
.auth-form-card {
  width: 100%;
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
  font-size: 1.85rem;
  font-weight: 800;
  color: #1e1540;
  margin: 0 0 18px;
}

.roles {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 18px;
}

.roles button {
  padding: 10px 6px;
  border: 1px solid #e2d9f7;
  border-radius: 12px;
  background: #fff;
  color: #1e1540;
  font: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.18s ease;
}

.roles button.on {
  background: #9b87e8;
  border-color: #9b87e8;
  color: #fff;
}

.fields {
  margin-bottom: 20px;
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

@media (max-width: 600px) {
  .auth-form-card {
    padding: 22px 18px;
  }

  .roles {
    grid-template-columns: 1fr;
  }
}
</style>