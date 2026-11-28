<script setup>
import { t } from '../../i18n'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { chooseTrack } from '../../stores/session'

const router = useRouter()
const tracks = [
  { id: 'kids', title: 'Kids', text: 'Voice games, stars and rewards.', tone: 'sun' },
  { id: 'adults', title: 'Adults', text: 'Real-life practice: interviews, calls, ordering food.', tone: 'brand' }
]
const error = ref('')
const saving = ref(false)

async function pick(id) {
  if (saving.value) return
  error.value = ''
  saving.value = true
  try {
    await chooseTrack(id)
    router.push('/profile')
  } catch (e) {
    error.value = e?.message || 'Could not save your track. Please try again.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="screen">
    <h1>{{ t('Choose your track') }}</h1>
    <p class="intro">{{ t('You can change this later with your therapist.') }}</p>
    <p v-if="error" class="err" role="alert">{{ t(error) }}</p>
    <div class="cards-2">
      <button
        v-for="tk in tracks"
        :key="tk.id"
        type="button"
        :disabled="saving"
        :class="['card', tk.tone]"
        @click="pick(tk.id)"
      >
        <h2>{{ t(tk.title) }}</h2>
        <p>{{ t(tk.text) }}</p>
      </button>
    </div>
  </section>
</template>

<style scoped>
.screen {
  width: 100%;
  max-width: 560px;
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

.intro {
  color: #777087;
  font-size: 0.92rem;
  line-height: 1.6;
  margin: 8px 0 28px;
}

.err {
  color: #be123c;
  background: #fff1f2;
  border: 1px solid #fecdd3;
  border-radius: 10px;
  padding: 10px 12px;
  margin-bottom: 16px;
  font-size: 0.85rem;
  line-height: 1.5;
}

.cards-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.card {
  position: relative;
  text-align: start;
  border: 2px solid transparent;
  border-radius: 20px;
  padding: 28px 24px;
  min-height: 190px;
  cursor: pointer;
  font-family: var(--font-body);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 10px;
  box-sizing: border-box;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease, opacity 0.2s ease;
}

.card:hover:not(:disabled) {
  transform: translateY(-5px);
  box-shadow: 0 12px 24px rgba(80, 60, 140, 0.13);
}

.card:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.card:focus-visible {
  outline: 3px solid rgba(155, 135, 232, 0.35);
  outline-offset: 4px;
}

.card h2 {
  font-size: 1.9rem;
  font-weight: 800;
  margin: 0;
  line-height: 1.2;
}

.card p {
  font-size: 0.9rem;
  line-height: 1.6;
  margin: 0;
}

/* Kids track */
.sun {
  background: linear-gradient(145deg, #fff8df, #f4edff);
  color: #34264f;
  border-color: #f2e4b7;
  border-top-left-radius: 55px;
}

.sun:hover:not(:disabled) {
  border-color: #e8cf82;
}

/* Adults track */
.brand {
  background: linear-gradient(145deg, #a995ed, #8069d3);
  color: #ffffff;
  border-color: #9b87e8;
  border-bottom-right-radius: 55px;
}

.brand:hover:not(:disabled) {
  border-color: #765bd0;
}

@media (max-width: 520px) {
  .screen {
    padding: 24px 18px;
    border-radius: 18px;
  }

  h1 {
    font-size: 1.75rem;
  }

  .cards-2 {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .card {
    min-height: 155px;
    padding: 24px 20px;
  }

  .card h2 {
    font-size: 1.7rem;
  }
}
</style>