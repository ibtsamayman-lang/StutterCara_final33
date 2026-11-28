<script setup>
import { computed, onMounted, onBeforeUnmount, ref, watchEffect } from 'vue'
import { useRouter } from 'vue-router'
import { lang, setLanguage } from '../../i18n'
import WaveMark from '../../components/WaveMark.vue'

const router = useRouter()

const phase = ref('splash')
const isArabic = computed(() => lang.value === 'ar')

watchEffect(() => {
  document.documentElement.lang = isArabic.value ? 'ar' : 'en'
  document.documentElement.dir = isArabic.value ? 'rtl' : 'ltr'
})

let timer

const text = computed(() =>
  isArabic.value
    ? {
        tagline: 'مساحة آمنة لصوتك',
        headline: 'كل صوت له حكاية.',
        highlight: 'وحكايتك تستحق أن تُسمع.',
        description:
          'ابدأ رحلتك مع StutterCare AI، وتدرّب على الكلام براحتك، خطوة صغيرة كل يوم.',
        welcome: 'أهلًا بيك',
        question: 'نبدأ رحلتك؟',
        choose: 'اختار الخطوة المناسبة ليك.',
        login: 'تسجيل الدخول',
        create: 'إنشاء حساب جديد',
        note: 'خد وقتك، صوتك مهم.',
        footer: 'كل خطوة تستحق التقدير.'
      }
    : {
        tagline: 'A SAFE SPACE FOR YOUR VOICE',
        headline: 'Every voice has a story.',
        highlight: 'Yours deserves to be heard.',
        description:
          'Begin your journey with StutterCare AI. Practice at your own pace, one small step at a time.',
        welcome: 'WELCOME',
        question: 'Ready to begin?',
        choose: 'Choose how you would like to continue.',
        login: 'Log in',
        create: 'Create an account',
        note: 'Take your time. Your voice matters.',
        footer: 'Every step deserves to be celebrated.'
      }
)

function switchLang(nextLang) {
  setLanguage(nextLang)
}

onMounted(() => {
  timer = setTimeout(() => {
    phase.value = 'welcome'
  }, 2600)
})

onBeforeUnmount(() => {
  clearTimeout(timer)
})

function openLogin() {
  router.push('/login')
}

function openRegister() {
  router.push('/register')
}
</script>

<template>
  <main class="entry-page" :dir="isArabic ? 'rtl' : 'ltr'">
    <div class="ambient ambient-one"></div>
    <div class="ambient ambient-two"></div>

    <!-- Language Switcher (Arabic / English) -->
    <div class="lang-switcher" role="group" aria-label="Language switcher">
      <button
        type="button"
        class="lang-btn"
        :class="{ active: isArabic }"
        @click="switchLang('ar')"
      >
        عربي
      </button>
      <button
        type="button"
        class="lang-btn"
        :class="{ active: !isArabic }"
        @click="switchLang('en')"
      >
        EN
      </button>
    </div>

    <Transition name="screen" mode="out-in">
      <!-- First screen: animated logo -->
      <section v-if="phase === 'splash'" key="splash" class="splash-screen">
        <div class="orbit orbit-one"></div>
        <div class="orbit orbit-two"></div>

        <div class="splash-logo">
          <span class="spark spark-one">✦</span>
          <span class="spark spark-two">✧</span>
          <span class="spark spark-three">✦</span>

          <div class="logo-glow"></div>

          <div class="logo-frame">
            <WaveMark :size="125" fluent />
          </div>
        </div>

        <div class="splash-brand">
          <h1>StutterCare <span>AI</span></h1>
          <p>{{ text.note }}</p>
        </div>

        <div class="loading-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </section>

      <!-- Second screen: welcome + login choices -->
      <section v-else key="welcome" class="welcome-screen">
        <header class="top-brand">
          <span class="mini-logo">
            <WaveMark :size="29" fluent />
          </span>

          <span class="brand-name">
            StutterCare <b>AI</b>
          </span>
        </header>

        <div class="main-layout">
          <!-- Brand side -->
          <section class="brand-side">
            <div class="brand-visual">
              <div class="visual-ring ring-one"></div>
              <div class="visual-ring ring-two"></div>

              <span class="visual-spark visual-spark-one">✦</span>
              <span class="visual-spark visual-spark-two">✧</span>

              <div class="visual-logo">
                <WaveMark :size="105" fluent />
              </div>

              <span class="heart-badge">♡</span>
            </div>

            <span class="eyebrow">
              <span class="eyebrow-line"></span>
              {{ text.tagline }}
              <span class="eyebrow-line"></span>
            </span>

            <h1>
              {{ text.headline }}
              <span>{{ text.highlight }}</span>
            </h1>

            <p class="brand-description">
              {{ text.description }}
            </p>

            <div class="bottom-decoration">
              <span>✧</span>
              <span class="decoration-line"></span>
              <span>♡</span>
            </div>
          </section>

          <!-- Login choices -->
          <section class="choice-side">
            <div class="choice-card">
              <div class="choice-logo">
                <WaveMark :size="43" fluent />
              </div>

              <span class="choice-eyebrow">{{ text.welcome }}</span>

              <h2>{{ text.question }}</h2>

              <p class="choice-description">{{ text.choose }}</p>

              <div class="buttons">
                <button
                  type="button"
                  class="login-button"
                  @click="openLogin"
                >
                  <span>{{ text.login }}</span>
                  <span class="button-arrow">
                    {{ isArabic ? '←' : '→' }}
                  </span>
                </button>

                <button
                  type="button"
                  class="register-button"
                  @click="openRegister"
                >
                  <span>{{ text.create }}</span>
                  <span class="plus-icon">＋</span>
                </button>
              </div>

              <div class="separator">
                <span></span>
                <span>♡</span>
                <span></span>
              </div>

              <p class="encouragement">
                <span>✦</span>
                {{ text.note }}
              </p>
            </div>

            <p class="choice-footer">{{ text.footer }}</p>
          </section>
        </div>

        <footer class="page-footer">
          STUTTERCARE <span>AI</span>
        </footer>
      </section>
    </Transition>
  </main>
</template>

<style scoped>
.entry-page {
  --ink: #443052;
  --muted: #968aa3;
  --purple: #9b87e8;
  --deep-purple: #66508e;
  --pink: #e9a3c9;

  position: relative;
  isolation: isolate;
  min-height: 100vh;
  min-height: 100dvh;
  overflow: hidden;
  color: var(--ink);
  background: linear-gradient(130deg, #fcf8ff, #fff7fc 55%, #fff0f7);
}

.entry-page * {
  box-sizing: border-box;
}

.lang-switcher {
  position: fixed;
  top: 18px;
  inset-inline-end: clamp(16px, 4vw, 48px);
  z-index: 40;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border: 1px solid #eadcf7;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 8px 22px rgba(90, 65, 126, 0.09);
  backdrop-filter: blur(10px);
}

.lang-btn {
  border: 0;
  border-radius: 999px;
  padding: 6px 12px;
  background: transparent;
  color: #604b80;
  font-family: inherit;
  font-size: 11px;
  font-weight: 850;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
}

.lang-btn.active {
  background: linear-gradient(105deg, #9480dc, #af98e8);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(132, 105, 196, 0.22);
}

.ambient {
  position: absolute;
  z-index: -1;
  width: 350px;
  height: 350px;
  border-radius: 50%;
  filter: blur(80px);
  pointer-events: none;
}

.ambient-one {
  top: -210px;
  left: -100px;
  background: #e3d5ff;
  opacity: .72;
}

.ambient-two {
  right: -130px;
  bottom: -210px;
  background: #ffd8eb;
  opacity: .7;
}

.splash-screen {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 25px;
  min-height: 100vh;
  min-height: 100dvh;
  overflow: hidden;
}

.orbit {
  position: absolute;
  top: 50%;
  left: 50%;
  border: 1px solid #dfd0f1;
  border-radius: 50%;
  transform: translate(-50%, -50%) scale(.65);
  opacity: 0;
  animation: reveal-orbit .9s ease forwards;
}

.orbit-one {
  width: 310px;
  height: 310px;
}

.orbit-two {
  width: 400px;
  height: 400px;
  border-style: dashed;
  border-color: #edc4df;
  animation-delay: .15s;
}

.splash-logo {
  position: relative;
  display: grid;
  place-items: center;
  width: 220px;
  height: 220px;
  animation: logo-enter .95s cubic-bezier(.16, 1, .3, 1) both;
}

.logo-glow {
  position: absolute;
  width: 155px;
  height: 155px;
  border-radius: 47px;
  background: linear-gradient(145deg, #e5d8ff, #ffdeef);
  filter: blur(8px);
  animation: glow-appear .9s ease both;
}

.logo-frame {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 165px;
  height: 165px;
  border: 5px solid white;
  border-radius: 46px 46px 46px 22px;
  background: linear-gradient(145deg, #fff, #f8f1ff);
  box-shadow: 0 20px 55px rgba(111, 79, 159, .17);
  transform: rotate(-4deg);
  animation: logo-float 1.9s ease-in-out .9s infinite;
}

.spark {
  position: absolute;
  z-index: 2;
  color: #bf9ce8;
  font-size: 29px;
  animation: sparkle .9s ease both;
}

.spark-one {
  top: 12px;
  left: 26px;
}

.spark-two {
  top: 38px;
  right: 12px;
  color: #e6a0c6;
  animation-delay: .2s;
}

.spark-three {
  right: 30px;
  bottom: 14px;
  color: #d7b4ef;
  animation-delay: .35s;
}

.splash-brand {
  text-align: center;
  animation: text-enter .65s ease .25s both;
}

.splash-brand h1 {
  margin: 0;
  color: #4a3568;
  font-size: clamp(27px, 6vw, 37px);
  font-weight: 850;
  letter-spacing: -1px;
}

.splash-brand h1 span {
  color: var(--purple);
}

.splash-brand p {
  margin: 10px 0 0;
  color: #9888aa;
  font-size: 12px;
}

.loading-dots {
  display: flex;
  align-items: center;
  gap: 7px;
  animation: text-enter .5s ease .45s both;
}

.loading-dots span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #b89be3;
  animation: dot-pulse 1s ease-in-out infinite;
}

.loading-dots span:nth-child(2) {
  background: #d69bc8;
  animation-delay: .15s;
}

.loading-dots span:nth-child(3) {
  background: #edb3d1;
  animation-delay: .3s;
}

.welcome-screen {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  min-height: 100dvh;
  padding: 22px clamp(20px, 5vw, 66px) 15px;
  animation: page-enter .7s ease both;
}

.top-brand {
  display: flex;
  align-items: center;
  gap: 11px;
  width: fit-content;
  min-height: 48px;
  color: #604b80;
  animation: text-enter .65s ease both;
}

.mini-logo {
  display: grid;
  place-items: center;
  width: 43px;
  height: 43px;
  border: 1px solid #eee2f7;
  border-radius: 15px;
  background: rgba(255,255,255,.85);
  box-shadow: 0 5px 15px rgba(90,65,126,.07);
}

.brand-name {
  font-size: 16px;
  font-weight: 850;
  letter-spacing: -.5px;
}

.brand-name b,
.page-footer span {
  color: var(--purple);
}

.main-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(320px, .92fr);
  align-items: center;
  gap: clamp(25px, 5vw, 80px);
  width: 100%;
  max-width: 1120px;
  flex: 1;
  margin: 0 auto;
  padding: 20px 0;
}

.brand-side {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  animation: side-enter .8s ease .1s both;
}

.brand-visual {
  position: relative;
  display: grid;
  place-items: center;
  width: 215px;
  height: 215px;
  margin: 0 auto 20px;
  align-self: center;
}

.visual-ring {
  position: absolute;
  border: 1px solid #decff1;
  border-radius: 50%;
}

.ring-one {
  width: 180px;
  height: 180px;
}

.ring-two {
  width: 215px;
  height: 215px;
  border-style: dashed;
  border-color: #efc5df;
  animation: rotate-orbit 28s linear infinite;
}

.visual-logo {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 144px;
  height: 144px;
  border: 5px solid #fff;
  border-radius: 42px 42px 42px 19px;
  background: linear-gradient(145deg, #fff, #f7efff);
  box-shadow: 0 20px 42px rgba(115,84,157,.16);
  transform: rotate(-4deg);
  animation: logo-float 3.4s ease-in-out infinite;
}

.visual-spark {
  position: absolute;
  z-index: 2;
  color: #c49be5;
  font-size: 28px;
  animation: sparkle 2.7s ease-in-out infinite;
}

.visual-spark-one {
  top: 15px;
  inset-inline-start: 11px;
}

.visual-spark-two {
  top: 35px;
  inset-inline-end: 5px;
  color: #df9fc6;
  animation-delay: .7s;
}

.heart-badge {
  position: absolute;
  z-index: 3;
  bottom: 19px;
  inset-inline-start: 6px;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 3px solid #fff;
  border-radius: 13px;
  background: #ffebf5;
  color: #d58ab8;
  font-size: 22px;
  box-shadow: 0 6px 15px rgba(99,67,132,.1);
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: #a38cbe;
  font-size: 9px;
  font-weight: 850;
  letter-spacing: 1.4px;
}

.eyebrow-line {
  width: 20px;
  height: 1px;
  background: #d9c6ec;
}

.brand-side h1 {
  max-width: 480px;
  margin: 14px 0;
  color: #47325f;
  font-size: clamp(29px, 3.8vw, 43px);
  font-weight: 850;
  line-height: 1.37;
  letter-spacing: -1px;
}

.brand-side h1 span {
  display: block;
  background: linear-gradient(95deg, #9a83dc, #d392bd);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.brand-description {
  max-width: 420px;
  margin: 0;
  color: #92869f;
  font-size: 12px;
  line-height: 2;
}

.bottom-decoration {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 23px;
  color: #d7a4cf;
}

.decoration-line {
  width: 60px;
  height: 1px;
  background: linear-gradient(90deg, #e5cbe9, transparent);
}

.choice-side {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 430px;
  margin-inline: auto;
  animation: card-enter .8s ease .2s both;
}

.choice-card {
  width: 100%;
  padding: clamp(24px, 3vw, 37px);
  border: 1px solid rgba(255,255,255,.95);
  border-radius: 29px;
  background: rgba(255,255,255,.83);
  box-shadow:
    0 20px 65px rgba(91,64,126,.09),
    inset 0 0 0 1px rgba(234,221,246,.55);
  backdrop-filter: blur(12px);
}

.choice-logo {
  display: grid;
  place-items: center;
  width: 68px;
  height: 68px;
  margin-bottom: 23px;
  border: 1px solid #eee2f9;
  border-radius: 22px;
  background: linear-gradient(145deg, #f6efff, #fff0f7);
}

.choice-eyebrow {
  color: #b09acb;
  font-size: 9px;
  font-weight: 850;
  letter-spacing: 1.5px;
}

.choice-card h2 {
  margin: 9px 0;
  color: #49365f;
  font-size: 26px;
  font-weight: 850;
  letter-spacing: -.6px;
}

.choice-description {
  margin: 0;
  color: #9689a3;
  font-size: 12px;
  line-height: 1.9;
}

.buttons {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 27px;
}

.login-button,
.register-button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  min-height: 53px;
  padding: 13px 16px;
  border-radius: 15px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 850;
  cursor: pointer;
  transition: transform .2s ease, box-shadow .2s ease, background .2s ease;
}

.login-button {
  border: 1px solid #a28be0;
  background: linear-gradient(105deg, #9480dc, #af98e8);
  color: #fff;
  box-shadow: 0 8px 18px rgba(132,105,196,.2);
}

.login-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 23px rgba(132,105,196,.25);
}

.button-arrow {
  display: grid;
  place-items: center;
  width: 27px;
  height: 27px;
  border-radius: 9px;
  background: rgba(255,255,255,.2);
  font-size: 16px;
}

.register-button {
  border: 1px solid #eadff4;
  background: #fff;
  color: #77618f;
}

.register-button:hover {
  transform: translateY(-2px);
  background: #fdf8ff;
}

.plus-icon {
  display: grid;
  place-items: center;
  width: 27px;
  height: 27px;
  border-radius: 9px;
  background: #f5edff;
  color: #9a83d3;
  font-size: 18px;
}

.separator {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 13px;
  margin: 24px 0 17px;
  color: #e0a2c8;
  font-size: 17px;
}

.separator span:first-child,
.separator span:last-child {
  flex: 1;
  height: 1px;
  background: #f0e6f5;
}

.encouragement {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  flex-wrap: wrap;
  margin: 0;
  color: #a095ad;
  font-size: 10px;
  line-height: 1.8;
  text-align: center;
}

.encouragement span {
  color: #d7a1cb;
}

.choice-footer {
  margin: 16px 0 0;
  color: #a095b0;
  font-size: 10px;
  line-height: 1.8;
  text-align: center;
}

.page-footer {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 6px;
  padding-top: 12px;
  color: #b0a3bd;
  font-size: 9px;
  font-weight: 850;
  letter-spacing: 1.3px;
}

.screen-enter-active,
.screen-leave-active {
  transition: opacity .4s ease, transform .4s ease;
}

.screen-enter-from {
  opacity: 0;
  transform: translateY(12px);
}

.screen-leave-to {
  opacity: 0;
  transform: scale(.98);
}

@keyframes logo-enter {
  from {
    opacity: 0;
    transform: translateY(45px) scale(.65) rotate(-10deg);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1) rotate(-4deg);
  }
}

@keyframes glow-appear {
  from { opacity: 0; transform: scale(.4); }
  to { opacity: .9; transform: scale(1.1); }
}

@keyframes reveal-orbit {
  to {
    opacity: .8;
    transform: translate(-50%, -50%) scale(1);
  }
}

@keyframes logo-float {
  0%, 100% { translate: 0 0; }
  50% { translate: 0 -5px; }
}

@keyframes text-enter {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes sparkle {
  from { opacity: 0; scale: 0; }
  to { opacity: 1; scale: 1; }
}

@keyframes rotate-orbit {
  to { transform: rotate(360deg); }
}

@keyframes page-enter {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes side-enter {
  from { opacity: 0; transform: translateX(-15px); }
  to { opacity: 1; transform: translateX(0); }
}

@keyframes card-enter {
  from { opacity: 0; transform: translateY(15px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 850px) {
  .welcome-screen {
    padding-inline: 24px;
  }

  .main-layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
    max-width: 520px;
    padding-block: 25px;
  }

  .brand-side {
    align-items: center;
    text-align: center;
  }

  .brand-visual {
    transform: scale(.82);
    margin-top: -12px;
    margin-bottom: 0;
  }

  .brand-side h1 {
    font-size: clamp(28px, 6vw, 38px);
  }

  .brand-description {
    margin-inline: auto;
  }

  .bottom-decoration {
    display: none;
  }

  .choice-side {
    max-width: 440px;
  }

  .choice-card {
    padding: 25px;
  }

  .choice-logo {
    width: 55px;
    height: 55px;
    margin-bottom: 15px;
  }

  .choice-card h2 {
    font-size: 23px;
  }
}

@media (max-width: 480px) {
  .orbit-one { width: 270px; height: 270px; }
  .orbit-two { width: 340px; height: 340px; }

  .welcome-screen {
    padding: 14px 17px 13px;
  }

  .top-brand {
    min-height: 40px;
  }

  .mini-logo {
    width: 37px;
    height: 37px;
    border-radius: 12px;
  }

  .brand-name {
    font-size: 14px;
  }

  .main-layout {
    gap: 15px;
    padding-block: 8px;
  }

  .brand-visual {
    transform: scale(.68);
    margin-top: -25px;
    margin-bottom: -23px;
  }

  .brand-side h1 {
    margin: 8px 0 10px;
    font-size: 27px;
  }

  .brand-description {
    font-size: 11px;
  }

  .choice-card {
    padding: 20px;
    border-radius: 23px;
  }

  .choice-logo {
    width: 46px;
    height: 46px;
    margin-bottom: 11px;
    border-radius: 15px;
  }

  .choice-card h2 {
    font-size: 21px;
  }

  .choice-description {
    font-size: 11px;
  }

  .buttons {
    gap: 10px;
    margin-top: 18px;
  }

  .login-button,
  .register-button {
    min-height: 47px;
    padding: 10px 13px;
  }

  .separator {
    margin: 13px 0 10px;
  }

  .encouragement,
  .choice-footer {
    font-size: 9px;
  }
}

@media (max-height: 720px) and (min-width: 851px) {
  .welcome-screen {
    padding-top: 12px;
    padding-bottom: 10px;
  }

  .brand-visual {
    transform: scale(.8);
    margin-top: -15px;
    margin-bottom: -8px;
  }

  .brand-side h1 {
    margin: 8px 0;
    font-size: 34px;
  }

  .main-layout {
    gap: 30px;
    padding-block: 9px;
  }

  .choice-card {
    padding: 22px;
  }

  .choice-logo {
    width: 50px;
    height: 50px;
    margin-bottom: 12px;
  }

  .buttons {
    margin-top: 17px;
  }

  .separator {
    margin: 14px 0 10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }
}
</style>