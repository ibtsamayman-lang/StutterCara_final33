<script setup>
import { t } from '../../i18n'
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppButton from '../../components/AppButton.vue'
import TextField from '../../components/TextField.vue'
import { session, saveProfile, homeFor } from '../../stores/session'

const router = useRouter()
const role = computed(() => session.user?.role ?? 'patient')

// Fields per account type (Patient / Parent / Therapist).
const schema = {
  patient: [
    { key: 'age', label: 'Your age', type: 'number' },
    { key: 'since', label: 'Age when stuttering started (optional)', type: 'number', optional: true }
  ],
  parent: [
    { key: 'childName', label: "Child's name" },
    { key: 'childAge', label: "Child's age", type: 'number' }
  ],
  therapist: [
    { key: 'license', label: 'License number' },
    { key: 'clinic', label: 'Clinic or hospital' }
  ]
}

const fields = computed(() => schema[role.value])
const form = reactive({})
const errors = ref({})
const formError = ref('')
const busy = ref(false)

async function submit() {
  const e = {}
  for (const f of fields.value) {
    if (!f.optional && !String(form[f.key] ?? '').trim()) {
      e[f.key] = t('This field is required.')
    }
  }
  errors.value = e
  if (Object.keys(e).length || busy.value) return

  busy.value = true
  formError.value = ''
  try {
    await saveProfile({ ...form })
    router.push(homeFor(session.user))
  } catch (err) {
    formError.value = err?.message || 'Could not save profile details. Please try again.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <form class="screen" novalidate @submit.prevent="submit">
    <button type="button" class="back" @click="router.back()">
      ← {{ t('Back') }}
    </button>

    <h1>{{ t('Almost there') }}</h1>
    <p class="intro">{{ t('A few details so we can set up the right practice for you.') }}</p>

    <div class="fields">
      <TextField
        v-for="f in fields"
        :key="f.key"
        v-model="form[f.key]"
        :label="t(f.label)"
        :type="f.type"
        :error="errors[f.key]"
        @input="errors[f.key] = ''; formError = ''"
      />
    </div>

    <p v-if="formError" class="err" role="alert">
      {{ t(formError) }}
    </p>

    <AppButton type="submit" :disabled="busy">
      {{ busy ? t('Saving...') : t('Save and continue') }}
    </AppButton>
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

h1 {
  font-size: 2rem;
  font-weight: 800;
  color: #1e1540;
  margin: 6px 0 10px;
  line-height: 1.25;
}

.intro {
  color: #777087;
  font-size: 0.92rem;
  line-height: 1.6;
  margin: 8px 0 24px;
}

.fields {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 22px;
}

.err {
  color: #be123c;
  background: #fff1f2;
  border: 1px solid #fecdd3;
  border-radius: 10px;
  padding: 10px 12px;
  margin: 0 0 14px;
  font-size: 0.84rem;
  line-height: 1.5;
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
    font-size: 1.75rem;
  }
}
</style>