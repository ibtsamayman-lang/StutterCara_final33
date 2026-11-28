<script setup>
import { t } from '../i18n'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import LangToggle from '../components/LangToggle.vue'
import { session, signOut, unread } from '../stores/session'

const router = useRouter()

const navAll = computed(() => {
  const role = session.user?.role
  const bell = { to: '/app/notifications', label: 'Notifications', badge: true }
  const settings = { to: '/app/settings', label: 'Settings' }

  if (role === 'admin') {
    return [{ to: '/app/admin', label: 'Admin dashboard' }, settings]
  }

  if (role === 'parent') {
    return [
      { to: '/app/parent', label: 'Dashboard' },
      { to: '/app/child', label: 'Child progress' },
      { to: '/app/learn', label: 'Learn' },
      { to: '/app/premium', label: 'Premium' },
      bell,
      settings
    ]
  }

  if (role === 'therapist') {
    return [
      { to: '/app/therapist', label: 'My patients' },
      { to: '/app/plans', label: 'Training plans' },
      { to: '/app/learn', label: 'Learn' },
      { to: '/app/premium', label: 'Premium' },
      bell,
      settings
    ]
  }

  const items = [
    { to: '/app/home', label: 'Home' },
    { to: '/app/exercises', label: 'Daily exercises' },
    { to: '/app/coach', label: 'AI Speech Coach' },
    { to: '/app/mirror', label: 'Mirror practice' },
    { to: '/app/learn', label: 'Learn' },
    { to: '/app/plan', label: 'Weekly plan' },
    { to: '/app/progress', label: 'Progress' },
    { to: '/app/reports', label: 'Reports' },
    { to: '/app/feedback', label: 'Therapist feedback' },
    { to: '/app/premium', label: 'Premium' },
    bell,
    settings
  ]

  items.splice(
    5,
    0,
    ...(session.track === 'kids'
      ? [
          { to: '/app/games', label: 'Games' },
          { to: '/app/rewards', label: 'Rewards' }
        ]
      : [
          { to: '/app/simulations', label: 'Simulations' },
          { to: '/app/insights', label: 'My insights' }
        ])
  )

  return items
})

// Hide the Premium page from the menu when the whole app is free.
const nav = computed(() =>
  navAll.value.filter(
    (i) => !(i.to === '/app/premium' && session.user?.premiumEnabled === false)
  )
)

async function logout() {
  await signOut()
  router.push('/welcome')
}
</script>

<template>
  <div class="shell">
    <aside class="side">
      <div class="brandrow">
        <RouterLink to="/welcome" class="logo">{{ t('StutterCare AI') }}</RouterLink>
        <LangToggle />
      </div>

      <nav :aria-label="t('Main')">
        <RouterLink v-for="n in nav" :key="n.to" :to="n.to" class="item">
          {{ t(n.label) }}
          <span v-if="n.badge && unread" class="dot">{{ unread }}</span>
        </RouterLink>
      </nav>

      <div class="me">
        <strong>{{ session.user?.name }}</strong>
        <span class="muted">
          {{ t(session.user?.role) }}
          <template v-if="session.track"> · {{ t(session.track) }}</template>
        </span>
        <button type="button" class="pill ghost small" @click="logout">
          {{ t('Log out') }}
        </button>
      </div>
    </aside>

    <main class="content">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.shell {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  background: #fbf9ff;
}

.side {
  background: #ffffff;
  border-bottom: 1px solid #e8defb;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.logo {
  font: 800 1.25rem var(--font-display);
  text-decoration: none;
  color: #24134f;
}

nav {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding-bottom: 4px;
}

.item {
  white-space: nowrap;
  padding: 9px 14px;
  border-radius: 14px;
  text-decoration: none;
  font-weight: 700;
  display: flex;
  gap: 8px;
  align-items: center;
  color: #24134f;
  transition: background 0.2s ease, color 0.2s ease;
}

.item:hover {
  background: #f3edff;
}

/* Active menu item: light purple */
.item.router-link-active:not([href="/app/coach"]) {
  background: #9b87e8;
  color: #ffffff;
}

/* AI Speech Coach stays like the other normal links */
.item.router-link-active[href="/app/coach"] {
  background: transparent;
  color: #24134f;
  border: 1px solid transparent;
}

.dot {
  background: #ffe69a;
  color: #24134f;
  border-radius: 99px;
  font-size: 0.75rem;
  padding: 1px 8px;
}

.me {
  display: none;
}

.brandrow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.content {
  flex: 1;
  padding: 28px 18px 60px;
  width: min(1000px, 100%);
  margin-inline: auto;
}

@media (min-width: 960px) {
  .shell {
    flex-direction: row;
  }

  .side {
    width: 270px;
    flex-shrink: 0;
    border-bottom: 0;
    border-inline-end: 1px solid #e8defb;
    padding: 28px 18px;
    position: sticky;
    top: 0;
    height: 100dvh;
    box-sizing: border-box;
  }

  nav {
    flex-direction: column;
    overflow: visible;
    margin-top: 18px;
  }

  .item {
    border-radius: 14px;
    justify-content: space-between;
  }

  .me {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: auto;
    align-items: flex-start;
  }

  .content {
    padding: 44px 40px 80px;
  }
}
</style>