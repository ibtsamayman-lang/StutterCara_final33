<script setup>
import { t } from '../../i18n'
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '../../components/AppButton.vue'
import TextField from '../../components/TextField.vue'
import { api } from '../../api'
import { completeAuth, homeFor } from '../../stores/session'

const router = useRouter()
const route = useRoute()

const form = reactive({
  email: '',
  password: ''
})

const errors = ref({})
const formError = ref('')
const busy = ref(false)

async function submit() {
  formError.value = ''
  const cleanEmail = form.email.trim().toLowerCase()
  const e = {}

  if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
    e.email = t('Enter a valid email address.')
  }

  if (!form.password) {
    e.password = t('Enter your password.')
  }

  errors.value = e
  if (Object.keys(e).length || busy.value) return

  busy.value = true
  try {
    const res = await api('/auth/login', {
      method: 'POST',
      auth: false,
      body: {
        email: cleanEmail,
        password: form.password
      }
    })

    await completeAuth(res)

    router.push(
      res.user.role === 'patient' && !res.user.track
        ? '/track'
        : homeFor(res.user)
    )
  } catch (err) {
    if (err?.code === 'EMAIL_NOT_VERIFIED') {
      return router.push({
        path: '/verify',
        query: {
          email: err?.data?.email || cleanEmail,
          ...(err?.data?.resendIn ? { wait: err.data.resendIn } : {})
        }
      })
    }

    formError.value =
      err?.message || 'Could not log in. Please try again.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <form class="screen" novalidate @submit.prevent="submit">
    <button type="button" class="back" @click="router.push('/welcome')">
      ← {{ t('Back') }}
    </button>

    <h1>{{ t('Welcome back') }}</h1>
    <p class="intro">{{ t("Log in to continue today's practice.") }}</p>

    <p v-if="route.query.reset" class="ok" role="status">
      {{ t('Password updated. Please log in.') }}
    </p>

    <div class="fields">
      <TextField
        v-model="form.email"
        :label="t('Email')"
        type="email"
        autocomplete="email"
        :error="errors.email"
        @input="errors.email = ''; formError = ''"
      />

      <TextField
        v-model="form.password"
        :label="t('Password')"
        type="password"
        autocomplete="current-password"
        :error="errors.password"
        @input="errors.password = ''; formError = ''"
      />
    </div>

    <p v-if="formError" class="err" role="alert">
      {{ t(formError) }}
    </p>

    <AppButton type="submit" :disabled="busy">
      {{ busy ? t('Logging in...') : t('Log in') }}
    </AppButton>

    <p class="foot">
      <RouterLink class="link" to="/forgot">
        {{ t('Forgot your password?') }}
      </RouterLink>
    </p>

    <p class="foot">
      {{ t('New here?') }}
      <RouterLink class="link" to="/register">
        {{ t('Create an account') }}
      </RouterLink>
    </p>
  </form>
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
  font-size: 1.85rem;
  font-weight: 800;
  color: #1e1540;
  margin: 6px 0 8px;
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
}

.intro {
  color: #777087;
  font-size: 0.92rem;
  line-height: 1.6;
  margin-bottom: 24px;
}

.fields {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 20px;
}

.err {
  color: #be123c;
  background: #fff1f2;
  border: 1px solid #fecdd3;
  border-radius: 10px;
  padding: 10px 12px;
  margin: 0 0 12px;
  font-size: 0.84rem;
  line-height: 1.5;
}

.ok {
  color: #1c7a53;
  background: #edf9f3;
  border: 1px solid #bce8d2;
  border-radius: 10px;
  padding: 10px 12px;
  margin: 0 0 14px;
  font-size: 0.84rem;
  font-weight: 700;
  line-height: 1.5;
}

.foot {
  color: #5d5580;
  text-align: center;
  font-size: 0.88rem;
  margin-top: 14px;
}

.link {
  color: #765bd0;
  font-weight: 700;
  text-decoration: none;
}

.link:hover {
  text-decoration: underline;
}

.screen :deep(button[type="submit"]) {
  width: 100%;
  min-height: 48px;
  border-radius: 12px;
  font-weight: 800;
}

@media (max-width: 520px) {
  .screen {
    padding: 24px 18px;
    border-radius: 18px;
  }

  h1 {
    font-size: 1.6rem;
  }
}
</style>