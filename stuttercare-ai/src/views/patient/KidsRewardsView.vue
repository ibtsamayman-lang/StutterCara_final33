<!-- <script setup>
import { t } from '../../i18n'
import PageHeader from '../../components/PageHeader.vue'
import { session } from '../../stores/session'
import { badges } from '../../data/mock'

const next = () => badges.find((b) => b.at > session.stars)
</script>

<template>
  <PageHeader :title="t('Rewards')" :subtitle="t('Practice and play to collect stars and badges.')" />
  <section class="panel soft big">
    <strong class="n">{{ session.stars }}</strong><span>{{ t('stars collected') }}</span>
    <p v-if="next()" class="muted">{{ next().at - session.stars }} {{ t('more for "') }}{{ next().name }}"</p>
    <p v-else class="muted">{{ t('You earned every badge. Amazing!') }}</p>
  </section>
  <div class="grid-4">
    <div v-for="b in badges" :key="b.name" :class="['panel b', { locked: session.stars < b.at }]">
      <div class="medal">{{ session.stars >= b.at ? '★' : '☆' }}</div>
      <h3>{{ b.name }}</h3><p class="muted">{{ b.at }} {{ t('stars') }}</p>
    </div>
  </div>
</template>

<style scoped>
.big { margin-bottom: 20px; display: flex; flex-direction: column; align-items: flex-start; }
.n { font: 800 4rem var(--font-display); line-height: 1; color: var(--brand); }
.b { text-align: center; } .b.locked { opacity: .5; }
.medal { width: 70px; height: 70px; margin: 0 auto 10px; border-radius: 50%; background: var(--sun); display: grid; place-items: center; font-size: 2rem; }
.locked .medal { background: var(--line); }
</style> -->

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHeader from '../../components/PageHeader.vue'
import { session } from '../../stores/session'
import { badges } from '../../data/mock'

const { locale } = useI18n({ useScope: 'global' })

const isArabic = computed(() => locale.value === 'ar')

const stars = computed(() => Number(session.stars) || 0)

const nextBadge = computed(() =>
  [...badges]
    .sort((a, b) => a.at - b.at)
    .find((badge) => badge.at > stars.value)
)

const earnedCount = computed(() =>
  badges.filter((badge) => stars.value >= badge.at).length
)

const copy = computed(() => ({
  title: isArabic.value ? 'المكافآت' : 'Rewards',
  subtitle: isArabic.value
    ? 'تدرّب والعب واجمع النجوم والشارات!'
    : 'Practice and play to collect stars and badges.',
  collected: isArabic.value ? 'نجمة تم جمعها' : 'stars collected',
  remaining: isArabic.value
    ? `متبقي ${nextBadge.value?.at - stars.value} نجمة للحصول على`
    : `${nextBadge.value?.at - stars.value} more stars for`,
  earned: isArabic.value
    ? 'لقد حصلت على جميع الشارات! رائع!'
    : 'You earned every badge. Amazing!',
  progress: isArabic.value ? 'الشارات التي حصلت عليها' : 'Badges earned',
  of: isArabic.value ? 'من' : 'of',
  stars: isArabic.value ? 'نجمة' : 'stars',
  locked: isArabic.value ? 'لم يتم فتحها بعد' : 'Not unlocked yet',
  unlocked: isArabic.value ? 'تم الحصول عليها!' : 'Unlocked!',
}))
</script>

<template>
  <div :dir="isArabic ? 'rtl' : 'ltr'">
    <PageHeader :title="copy.title" :subtitle="copy.subtitle" />

    <section class="panel soft big">
      <div class="stars-icon">⭐</div>

      <strong class="n">{{ stars }}</strong>

      <span class="muted">{{ copy.collected }}</span>

      <p v-if="nextBadge" class="next-message">
        {{ copy.remaining }}
        <strong>{{ nextBadge.name }}</strong>
      </p>

      <p v-else class="next-message">
        {{ copy.earned }}
      </p>

      <div class="progress-info">
        <span>{{ copy.progress }}</span>
        <strong>{{ earnedCount }} {{ copy.of }} {{ badges.length }}</strong>
      </div>

      <div class="progress-track">
        <div
          class="progress-fill"
          :style="{
            width: `${badges.length
              ? (earnedCount / badges.length) * 100
              : 0}%`
          }"
        ></div>
      </div>
    </section>

    <div class="grid-4">
      <div
        v-for="b in badges"
        :key="b.name"
        :class="['panel', 'b', { locked: stars < b.at }]"
      >
        <div class="medal">
          {{ stars >= b.at ? '★' : '☆' }}
        </div>

        <h3>{{ b.name }}</h3>

        <p class="muted">{{ b.at }} {{ copy.stars }}</p>

        <span class="badge-status">
          {{ stars >= b.at ? copy.unlocked : copy.locked }}
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.big {
  margin-bottom: 20px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 28px;
}

.stars-icon {
  font-size: 2rem;
  margin-bottom: 8px;
}

.n {
  font: 800 4rem var(--font-display);
  line-height: 1;
  color: var(--brand);
}

.next-message {
  margin-top: 16px;
  color: var(--ink);
}

.progress-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  margin-top: 20px;
  gap: 10px;
}

.progress-track {
  width: 100%;
  height: 10px;
  border-radius: 20px;
  background: var(--line);
  overflow: hidden;
  margin-top: 10px;
}

.progress-fill {
  height: 100%;
  border-radius: 20px;
  background: var(--brand);
  transition: width 0.3s ease;
}

.b {
  text-align: center;
  padding: 20px;
  transition: transform 0.2s ease;
}

.b:hover {
  transform: translateY(-4px);
}

.b.locked {
  opacity: 0.55;
}

.medal {
  width: 70px;
  height: 70px;
  margin: 0 auto 10px;
  border-radius: 50%;
  background: var(--sun);
  display: grid;
  place-items: center;
  font-size: 2rem;
}

.locked .medal {
  background: var(--line);
}

.badge-status {
  display: inline-block;
  margin-top: 8px;
  font-size: 0.8rem;
  color: var(--brand);
  font-weight: 600;
}
</style>
