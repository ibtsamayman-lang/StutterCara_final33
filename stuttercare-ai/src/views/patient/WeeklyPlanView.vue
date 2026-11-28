<script setup>
import { t } from '../../i18n'
import PageHeader from '../../components/PageHeader.vue'
import { session, isDone } from '../../stores/session'
import { DAYS, exercises, todayName } from '../../data/mock'

const title = (id) => exercises.find((e) => e.id === id)?.title ?? id
</script>

<template>
  <PageHeader
    :title="t('Weekly plan')"
    :subtitle="t('Set with your therapist. Today is highlighted.')"
  />

  <div class="week">
    <section
      v-for="d in DAYS"
      :key="d"
      :class="['panel day', { today: d === todayName() }]"
    >
      <h3>{{ t(d) }}</h3>

      <p v-if="!session.plan[d]?.length" class="muted">
        {{ t('Rest day') }}
      </p>

      <RouterLink
        v-for="id in session.plan[d]"
        :key="id"
        :to="`/app/exercises/${id}`"
        class="chip"
      >
        <span>{{ title(id) }}</span>
        <span v-if="d === todayName() && isDone(id)">✓</span>
      </RouterLink>
    </section>
  </div>
</template>

<style scoped>
.week {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px;
  margin-top: 26px;
  align-items: stretch;
}

.day {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 13px;
  min-height: 180px;
  padding: 22px 20px;
  background: #ffffff;
  border: 1px solid #eee8fb;
  border-radius: 20px;
  box-shadow: 0 5px 18px rgba(65, 43, 115, 0.045);
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.day:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 25px rgba(65, 43, 115, 0.09);
}

.day h3 {
  margin: 0 0 5px;
  color: #382568;
  font-size: 1.12rem;
  font-weight: 800;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0ebfa;
}

.day.today {
  background: linear-gradient(145deg, #f5f0ff 0%, #ffffff 85%);
  border: 2px solid #9b87e8;
  box-shadow: 0 8px 24px rgba(155, 135, 232, 0.14);
}

.day.today h3 {
  color: #755bc9;
  border-bottom-color: #e5dcfb;
}

.day p.muted {
  margin: 5px 0;
  padding: 12px;
  text-align: center;
  color: #9990aa;
  background: #faf8fd;
  border: 1px dashed #e8e0f4;
  border-radius: 12px;
  font-size: 0.9rem;
}

.chip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  box-sizing: border-box;
  padding: 12px 14px;
  background: #faf8ff;
  border: 1px solid #eee8fb;
  border-radius: 12px;
  color: #514078;
  font-weight: 700;
  font-size: 0.9rem;
  text-decoration: none;
  transition: all 0.2s ease;
}

.chip:hover {
  background: #f0eaff;
  border-color: #b7a6f0;
  color: #684fc0;
  transform: translateX(3px);
}

.chip span:last-child:not(:first-child) {
  color: #ffffff;
  background: #8c75dc;
  border-radius: 50%;
  width: 23px;
  height: 23px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  flex-shrink: 0;
}

@media (max-width: 600px) {
  .week {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .day {
    min-height: 140px;
    padding: 19px 16px;
  }
}
</style>