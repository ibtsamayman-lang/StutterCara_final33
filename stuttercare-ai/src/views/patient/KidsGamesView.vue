<!-- <script setup>
import { t } from '../../i18n'
import { computed, onBeforeUnmount, ref } from 'vue'
import PageHeader from '../../components/PageHeader.vue'
import { session, addStars } from '../../stores/session'
import { createListener, recognitionSupported } from '../../utils/speech'
import { speechLang } from '../../i18n'
import { evaluateAttempt } from '../../utils/coachLogic'
import { games } from '../../data/mock'

const active = ref(null)
const i = ref(0)
const finished = ref(false)
const word = computed(() => active.value?.words[i.value])
function play(g) { active.value = g; i.value = 0; finished.value = false }
const listener = createListener(speechLang)
const listening = ref(false)
const msg = ref('')
async function advance() {
  try { await addStars(1) } catch { /* stars sync later */ }
  msg.value = ''
  if (i.value + 1 >= active.value.words.length) finished.value = true
  else i.value++
}
// Listens and only gives the star when the word was really said.
async function said() {
  if (!recognitionSupported) return advance()
  msg.value = ''; listening.value = true
  try {
    const r = await listener.listen()
    const ev = evaluateAttempt(r.alternatives.map((a) => a.text), word.value)
    if (ev.status === 'correct') await advance()
    else if (ev.status === 'silence') msg.value = 'I did not hear anything. Tap the button and try again.'
    else msg.value = `I heard "${ev.heard}". Try "${word.value}" again, slowly and softly.`
  } catch (e) {
    msg.value = e.code === 'not-allowed' ? 'Please allow the microphone to play.' : 'Microphone problem. Try again.'
  } finally { listening.value = false }
}
onBeforeUnmount(() => listener.stop())
</script>

<template>
  <PageHeader :title="t('Voice games')" :subtitle="t(`You have ${session.stars} stars`)" />
  <section v-if="active" class="panel play">
    <button class="back" @click="active = null">{{ t('All games') }}</button>
    <template v-if="!finished">
      <p class="muted">{{ active.title }} · {{ i + 1 }} {{ t('of') }} {{ active.words.length }}</p>
      <h2 class="word">{{ word }}</h2>
      <p class="muted">{{ t('Say it slowly with a soft start.') }}</p>
      <button class="pill sun" :disabled="listening" @click="said">{{ listening ? t('Listening...') : recognitionSupported ? t('Say it!') : t('I said it!') }}</button>
      <p v-if="msg" class="muted" role="status">{{ t(msg) }}</p>
    </template>
    <template v-else>
      <h2>{{ t('Great job!') }}</h2>
      <p class="muted">{{ t('You collected') }} {{ active.words.length }} {{ t('stars.') }}</p>
      <div class="row"><button class="pill" @click="play(active)">{{ t('Play again') }}</button><RouterLink to="/app/rewards" class="pill ghost">{{ t('See rewards') }}</RouterLink></div>
    </template>
  </section>
  <div v-else class="grid-3">
    <button v-for="g in games" :key="g.id" class="panel g" @click="play(g)"><h3>{{ g.title }}</h3><p class="muted">{{ t(g.desc) }}</p><span class="pill small">{{ t('Play') }}</span></button>
  </div>
</template>

<style scoped>
.g { text-align: start; font: inherit; cursor: pointer; display: flex; flex-direction: column; gap: 10px; align-items: flex-start; }
.g:hover { border-color: var(--brand); }
.play { display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 40px 20px; text-align: center; }
.word { font-size: clamp(3rem, 12vw, 6rem); color: var(--brand); }
</style> -->

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHeader from '../../components/PageHeader.vue'
import { setLanguage } from '../../i18n'
import { session } from '../../stores/session'

const { locale } = useI18n({ useScope: 'global' })

const lang = computed(() => locale.value === 'ar' ? 'ar' : 'en')
const isArabic = computed(() => lang.value === 'ar')

/* =====================================
   1. ALL PAGE TRANSLATIONS
===================================== */

const copy = computed(() => isArabic.value ? {
  title: 'الألعاب التعليمية',
  subtitle: 'اتعلم واكتشف واتكلم براحتك',
  language: 'لغة الألعاب',
  arabic: 'العربية',
  english: 'English',

  allGames: 'كل الألعاب',
  chooseGame: 'اختار اللعبة اللي تحب تلعبها',

  shared: 'ألعاب المغامرات',
  sharedDesc: 'قصص ومغامرات وتحديات تعليمية',

  creative: 'عالم الإبداع',
  creativeDesc: 'فن وعلوم وطبيعة واكتشاف',

  explore: 'عالم الاستكشاف',
  exploreDesc: 'فضاء وبناء ورياضة ومغامرات',

  words: 'عالم الكلمات',
  wordsDesc: 'تعلم الكلمات والألوان والأفعال',

  play: 'ابدأ اللعب',
  back: 'رجوع',
  next: 'التالي',
  playAgain: 'العب مرة أخرى',

  listen: 'اسمع السؤال',
  listenAgain: 'اسمع مرة تانية',
  speak: 'اتكلم في الميكروفون',
  listening: 'بسمعك دلوقتي...',

  card: 'المرحلة',
  heard: 'التطبيق سمع',
  success: 'أحسنت! شكرًا إنك شاركت محاولتك. كمل براحتك.',
  retry: 'ممكن تسمع السؤال مرة تانية وتجرب براحتك.',
  noSpeech: 'ما وصلناش لصوت واضح. جرب تاني براحتك.',
  micUnavailable: 'التعرف على الكلام مش متاح في المتصفح ده. جرب Chrome أو Edge.',
  micDenied: 'راجع إذن استخدام الميكروفون في إعدادات المتصفح.',
  micError: 'حصلت مشكلة أثناء تشغيل الميكروفون.',
  speechUnavailable: 'تشغيل الصوت مش متاح في المتصفح الحالي.',

  age: 'سن الطفل',
  years: 'سنة',
  ageMissing: 'اختار السن مؤقتًا لأن السن مش موجود في الملف الشخصي.',
  young: 'مستكشف صغير',
  middle: 'مستكشف نشيط',
  teen: 'مستكشف مبدع',

  instruction: 'اسمع السؤال وجرب تجاوب براحتك.',
  reminder: 'مفيش وقت محدد للإجابة ومفيش عقوبة على المحاولة. خد وقتك.',

  finish: 'رائع! خلصت كل مراحل اللعبة.',
  noGames: 'لا توجد مراحل مناسبة لهذا السن في اللعبة.',
  noPrompt: 'اختار لعبة علشان نبدأ.',

  story: 'مغامرة القصص',
  storyDesc: 'احكي قصة وكمل الأحداث',

  discover: 'اسمع واكتشف',
  discoverDesc: 'اسمع السؤال واكتشف الإجابة',

  sequence: 'رتب واحكي',
  sequenceDesc: 'رتب الأحداث واحكي اللي حصل',

  life: 'مواقف الحياة',
  lifeDesc: 'اتعلم تتصرف في المواقف اليومية',

  scientist: 'العالِم الصغير',
  scientistDesc: 'اكتشف العلوم والاختراعات',

  garden: 'الحديقة الجميلة',
  gardenDesc: 'اختار النباتات واتكلم عن الطبيعة',

  animals: 'رحلة الحيوانات',
  animalsDesc: 'اكتشف الحيوانات وأماكن معيشتها',

  space: 'مغامرة الفضاء',
  spaceDesc: 'اكتشف الكواكب والنجوم',

  builder: 'ابني مدينتك',
  builderDesc: 'اكتشف المباني والأماكن',

  sports: 'أبطال الرياضة',
  sportsDesc: 'تعلم عن الرياضة والعمل الجماعي',

  vocabulary: 'بطاقات الكلمات',
  vocabularyDesc: 'شوف الصورة واتعلم الكلمة',

  colors: 'عالم الألوان',
  colorsDesc: 'اكتشف الألوان والأشكال',

  actions: 'عالم الأفعال',
  actionsDesc: 'تعلم الأفعال واستخدمها في جمل',

  food: 'عالم الطعام',
  foodDesc: 'اكتشف الأطعمة الصحية',

  listenHint: 'اسمع السؤال وفكر في الإجابة.',
  storyHint: 'شوف الموقف واحكي إيه اللي ممكن يحصل.',
  sequenceHint: 'احكي الأحداث بالترتيب.',
  lifeHint: 'تخيل نفسك في الموقف واحكي هتتصرف إزاي.',

  recognitionNote: 'التطبيق يعرض الكلام الذي استطاع التعرف عليه، وقد لا يتعرف على كل الكلمات بدقة.',
  audioError: 'تعذر تشغيل الصوت. حاول مرة أخرى.'
} : {
  title: 'Educational Games',
  subtitle: 'Learn, explore, and speak at your own pace',
  language: 'Game language',
  arabic: 'العربية',
  english: 'English',

  allGames: 'All Games',
  chooseGame: 'Choose a game you would like to play',

  shared: 'Adventure Games',
  sharedDesc: 'Stories, adventures, and learning challenges',

  creative: 'Creative World',
  creativeDesc: 'Art, science, nature, and discovery',

  explore: 'Discovery World',
  exploreDesc: 'Space, building, sports, and adventures',

  words: 'Word World',
  wordsDesc: 'Learn words, colors, and actions',

  play: 'Start Playing',
  back: 'Back',
  next: 'Next',
  playAgain: 'Play Again',

  listen: 'Listen to the question',
  listenAgain: 'Listen Again',
  speak: 'Speak into the microphone',
  listening: 'Listening...',

  card: 'Level',
  heard: 'The app heard',
  success: 'Well done! Thank you for sharing your attempt. Keep going at your own pace.',
  retry: 'You can listen to the question again and try whenever you are ready.',
  noSpeech: 'No clear speech was detected. You can try again at your own pace.',
  micUnavailable: 'Speech recognition is unavailable in this browser. Try Chrome or Edge.',
  micDenied: 'Check microphone permission in your browser settings.',
  micError: 'There was a microphone problem.',
  speechUnavailable: 'Audio playback is unavailable in this browser.',

  age: 'Child age',
  years: 'years',
  ageMissing: 'Choose an age temporarily because no age is saved in the profile.',
  young: 'Little Explorer',
  middle: 'Active Explorer',
  teen: 'Creative Explorer',

  instruction: 'Listen to the question and try to answer at your own pace.',
  reminder: 'There is no time limit and no penalty for trying. Take your time.',

  finish: 'Amazing! You finished all the game levels.',
  noGames: 'No suitable levels are available for this age.',
  noPrompt: 'Choose a game to get started.',

  story: 'Story Adventure',
  storyDesc: 'Tell a story and complete its events',

  discover: 'Listen and Discover',
  discoverDesc: 'Listen to questions and discover answers',

  sequence: 'Arrange and Tell',
  sequenceDesc: 'Arrange events and describe what happened',

  life: 'Everyday Situations',
  lifeDesc: 'Learn how to respond to daily situations',

  scientist: 'Little Scientist',
  scientistDesc: 'Discover science and inventions',

  garden: 'Beautiful Garden',
  gardenDesc: 'Choose plants and talk about nature',

  animals: 'Animal Journey',
  animalsDesc: 'Discover animals and their habitats',

  space: 'Space Adventure',
  spaceDesc: 'Discover planets and stars',

  builder: 'Build Your City',
  builderDesc: 'Discover buildings and places',

  sports: 'Sports Heroes',
  sportsDesc: 'Learn about sports and teamwork',

  vocabulary: 'Word Cards',
  vocabularyDesc: 'Look at the picture and learn a word',

  colors: 'Color World',
  colorsDesc: 'Discover colors and shapes',

  actions: 'Action World',
  actionsDesc: 'Learn actions and use them in sentences',

  food: 'Food World',
  foodDesc: 'Discover healthy foods',

  listenHint: 'Listen to the question and think about your answer.',
  storyHint: 'Look at the situation and tell what might happen.',
  sequenceHint: 'Describe the events in order.',
  lifeHint: 'Imagine yourself in this situation and explain what you would do.',

  recognitionNote: 'The app displays the speech it recognizes, but it may not recognize every word accurately.',
  audioError: 'Audio playback failed. Please try again.'
})

/* =====================================
   2. USER AGE - EXISTING SESSION
===================================== */

const savedAge = computed(() => {
  const age = Number(
    session.user?.age ?? session.user?.profile?.age
  )

  return Number.isFinite(age) && age >= 3 && age <= 17
    ? age
    : null
})

const temporaryAge = ref(7)

const childAge = computed(() =>
  savedAge.value ?? temporaryAge.value
)

const ageGroup = computed(() => {
  if (childAge.value <= 6) return 'young'
  if (childAge.value <= 11) return 'middle'
  return 'teen'
})

const ageGroupTitle = computed(() => copy.value[ageGroup.value])

/* =====================================
   3. GAME DATA
   All prompts have Arabic AND English.
===================================== */

const categories = [
  {
    id: 'shared',
    emoji: '🌈',
    title: 'shared',
    desc: 'sharedDesc',

    games: [
      {
        id: 'story',
        emoji: '📖',
        title: 'story',
        desc: 'storyDesc',
        hint: 'storyHint',

        prompts: [
          {
            min: 3, max: 6, emoji: '🐱',
            ar: 'قطة صغيرة تلعب بالكرة. ماذا تفعل القطة؟',
            en: 'A little cat is playing with a ball. What is the cat doing?'
          },
          {
            min: 3, max: 6, emoji: '🐶',
            ar: 'كلب صغير وجد عظمة. ماذا سيفعل؟',
            en: 'A little dog found a bone. What will it do?'
          },
          {
            min: 7, max: 11, emoji: '🌳',
            ar: 'طفل وجد شجرة صغيرة في الحديقة. احكي ماذا يمكن أن يفعل بها.',
            en: 'A child found a small tree in the garden. What could happen next?'
          },
          {
            min: 7, max: 11, emoji: '🎈',
            ar: 'بالونة طارت في السماء. تخيل ماذا حدث بعد ذلك.',
            en: 'A balloon flew into the sky. Imagine what happened next.'
          },
          {
            min: 12, max: 17, emoji: '🚀',
            ar: 'تخيل أنك ذهبت إلى الفضاء واكتشفت كوكبًا جديدًا. صف رحلتك.',
            en: 'Imagine you traveled to space and discovered a new planet. Describe your journey.'
          },
          {
            min: 12, max: 17, emoji: '🌍',
            ar: 'تخيل أنك تستطيع تغيير شيء واحد في العالم. ماذا ستختار ولماذا؟',
            en: 'Imagine you could change one thing in the world. What would you choose and why?'
          }
        ]
      },

      {
        id: 'discover',
        emoji: '🔎',
        title: 'discover',
        desc: 'discoverDesc',
        hint: 'discover',

        prompts: [
          {
            min: 3, max: 6, emoji: '🐄',
            ar: 'ما الحيوان الذي يعطينا اللبن؟',
            en: 'Which animal gives us milk?'
          },
          {
            min: 3, max: 6, emoji: '☀️',
            ar: 'ماذا نرى في السماء أثناء النهار؟',
            en: 'What can we see in the sky during the day?'
          },
          {
            min: 7, max: 11, emoji: '🌱',
            ar: 'ماذا يحتاج النبات لكي ينمو؟',
            en: 'What does a plant need to grow?'
          },
          {
            min: 7, max: 11, emoji: '🌧️',
            ar: 'كيف يتكون المطر؟',
            en: 'How is rain formed?'
          },
          {
            min: 12, max: 17, emoji: '🌍',
            ar: 'لماذا يجب علينا المحافظة على البيئة؟',
            en: 'Why should we protect the environment?'
          },
          {
            min: 12, max: 17, emoji: '💡',
            ar: 'كيف يمكن للعلم أن يساعد في حل مشكلات الحياة اليومية؟',
            en: 'How can science help solve everyday problems?'
          }
        ]
      },

      {
        id: 'sequence',
        emoji: '🧩',
        title: 'sequence',
        desc: 'sequenceDesc',
        hint: 'sequenceHint',

        prompts: [
          {
            min: 3, max: 6, emoji: '🪥',
            ar: 'استيقظت من النوم. ماذا تفعل أولًا؟',
            en: 'You woke up. What do you do first?'
          },
          {
            min: 3, max: 6, emoji: '🍎',
            ar: 'قبل أن تأكل التفاحة، ماذا تفعل؟',
            en: 'What do you do before eating an apple?'
          },
          {
            min: 7, max: 11, emoji: '🍞',
            ar: 'احكي خطوات تحضير وجبة الإفطار من البداية.',
            en: 'Describe the steps of preparing breakfast.'
          },
          {
            min: 7, max: 11, emoji: '🌱',
            ar: 'احكي كيف تزرع بذرة حتى تصبح نباتًا.',
            en: 'Describe how to plant a seed and grow a plant.'
          },
          {
            min: 12, max: 17, emoji: '📚',
            ar: 'احكي كيف تنظم يومك بين الدراسة والراحة والهوايات.',
            en: 'Describe how you organize your day between studying, rest, and hobbies.'
          },
          {
            min: 12, max: 17, emoji: '🎯',
            ar: 'اشرح الخطوات التي تتبعها لتحقيق هدف مهم.',
            en: 'Explain the steps you follow to achieve an important goal.'
          }
        ]
      },

      {
        id: 'life',
        emoji: '🤝',
        title: 'life',
        desc: 'lifeDesc',
        hint: 'lifeHint',

        prompts: [
          {
            min: 3, max: 6, emoji: '🧸',
            ar: 'صديقك يريد اللعب بلعبتك. ماذا تقول له؟',
            en: 'Your friend wants to play with your toy. What would you say?'
          },
          {
            min: 3, max: 6, emoji: '🙏',
            ar: 'شخص ساعدك. ماذا تقول له؟',
            en: 'Someone helped you. What would you say?'
          },
          {
            min: 7, max: 11, emoji: '🏫',
            ar: 'زميلك لا يعرف حل الواجب. كيف يمكنك مساعدته؟',
            en: 'Your classmate cannot solve the homework. How can you help?'
          },
          {
            min: 7, max: 11, emoji: '🎒',
            ar: 'نسيت حقيبتك في المنزل. ماذا يمكنك أن تفعل؟',
            en: 'You forgot your school bag at home. What can you do?'
          },
          {
            min: 12, max: 17, emoji: '💬',
            ar: 'كيف تبدأ محادثة مع شخص جديد في المدرسة؟',
            en: 'How would you start a conversation with someone new at school?'
          },
          {
            min: 12, max: 17, emoji: '🤝',
            ar: 'كيف تتعامل مع اختلاف الرأي بينك وبين صديقك؟',
            en: 'How would you handle a disagreement with a friend?'
          }
        ]
      }
    ]
  },

  {
    id: 'creative',
    emoji: '🎨',
    title: 'creative',
    desc: 'creativeDesc',

    games: [
      {
        id: 'scientist',
        emoji: '🔬',
        title: 'scientist',
        desc: 'scientistDesc',
        hint: 'discover',

        prompts: [
          {
            min: 3, max: 6, emoji: '🌈',
            ar: 'ما الألوان التي تراها في قوس قزح؟',
            en: 'Which colors can you see in a rainbow?'
          },
          {
            min: 3, max: 6, emoji: '🧲',
            ar: 'ماذا يحدث عندما نضع مغناطيسًا بالقرب من الحديد؟',
            en: 'What happens when we put a magnet near iron?'
          },
          {
            min: 7, max: 11, emoji: '🔬',
            ar: 'تخيل أنك عالم. ما الاختراع الذي تريد صنعه؟',
            en: 'Imagine being a scientist. What would you like to invent?'
          },
          {
            min: 7, max: 11, emoji: '💡',
            ar: 'كيف تساعد الكهرباء في حياتنا اليومية؟',
            en: 'How does electricity help us in everyday life?'
          },
          {
            min: 12, max: 17, emoji: '🧬',
            ar: 'اختر مشكلة علمية تريد إيجاد حل لها واشرح فكرتك.',
            en: 'Choose a scientific problem and explain your solution.'
          },
          {
            min: 12, max: 17, emoji: '🤖',
            ar: 'كيف يمكن للذكاء الاصطناعي أن يساعد في التعليم؟',
            en: 'How can artificial intelligence help education?'
          }
        ]
      },

      {
        id: 'garden',
        emoji: '🌷',
        title: 'garden',
        desc: 'gardenDesc',
        hint: 'story',

        prompts: [
          {
            min: 3, max: 6, emoji: '🌻',
            ar: 'اختار زهرة واحكي عن لونها.',
            en: 'Choose a flower and describe its color.'
          },
          {
            min: 3, max: 6, emoji: '🌳',
            ar: 'ماذا يوجد على الشجرة؟',
            en: 'What can you find on a tree?'
          },
          {
            min: 7, max: 11, emoji: '🪴',
            ar: 'تخيل أنك تصمم حديقة. ما النباتات التي ستختارها؟',
            en: 'Imagine designing a garden. Which plants would you choose?'
          },
          {
            min: 7, max: 11, emoji: '🦋',
            ar: 'احكي كيف تساعد الفراشات الأزهار.',
            en: 'Explain how butterflies help flowers.'
          },
          {
            min: 12, max: 17, emoji: '🌿',
            ar: 'اشرح كيف يمكن تصميم حديقة صديقة للبيئة.',
            en: 'Explain how to design an eco-friendly garden.'
          },
          {
            min: 12, max: 17, emoji: '🌳',
            ar: 'لماذا تعتبر الأشجار مهمة للحفاظ على البيئة؟',
            en: 'Why are trees important for protecting the environment?'
          }
        ]
      },

      {
        id: 'animals',
        emoji: '🦋',
        title: 'animals',
        desc: 'animalsDesc',
        hint: 'discover',

        prompts: [
          {
            min: 3, max: 6, emoji: '🐰',
            ar: 'ما اسم هذا الحيوان؟ وماذا يأكل؟',
            en: 'What is this animal called? What does it eat?'
          },
          {
            min: 3, max: 6, emoji: '🐟',
            ar: 'أين تعيش السمكة؟',
            en: 'Where does a fish live?'
          },
          {
            min: 7, max: 11, emoji: '🐬',
            ar: 'احكي عن حيوان يعيش في البحر وكيف يتحرك.',
            en: 'Describe an animal that lives in the sea and how it moves.'
          },
          {
            min: 7, max: 11, emoji: '🦁',
            ar: 'ما الفرق بين الحيوانات الأليفة والحيوانات البرية؟',
            en: 'What is the difference between domestic and wild animals?'
          },
          {
            min: 12, max: 17, emoji: '🐘',
            ar: 'لماذا يجب حماية الحيوانات المهددة بالانقراض؟',
            en: 'Why should endangered animals be protected?'
          },
          {
            min: 12, max: 17, emoji: '🌊',
            ar: 'كيف يؤثر التلوث على الحيوانات البحرية؟',
            en: 'How does pollution affect marine animals?'
          }
        ]
      }
    ]
  },

  {
    id: 'explore',
    emoji: '🚀',
    title: 'explore',
    desc: 'exploreDesc',

    games: [
      {
        id: 'space',
        emoji: '🪐',
        title: 'space',
        desc: 'spaceDesc',
        hint: 'story',

        prompts: [
          {
            min: 3, max: 6, emoji: '🌙',
            ar: 'ماذا نرى في السماء ليلًا؟',
            en: 'What can we see in the sky at night?'
          },
          {
            min: 3, max: 6, emoji: '⭐',
            ar: 'ما شكل النجوم التي نراها في السماء؟',
            en: 'What do the stars in the sky look like?'
          },
          {
            min: 7, max: 11, emoji: '🪐',
            ar: 'لو سافرت إلى المريخ، ماذا تتوقع أن تجد هناك؟',
            en: 'If you traveled to Mars, what would you expect to find?'
          },
          {
            min: 7, max: 11, emoji: '🌍',
            ar: 'ما الذي يجعل كوكب الأرض مناسبًا للحياة؟',
            en: 'What makes planet Earth suitable for life?'
          },
          {
            min: 12, max: 17, emoji: '🌌',
            ar: 'اختر كوكبًا واشرح لماذا تريد استكشافه.',
            en: 'Choose a planet and explain why you want to explore it.'
          },
          {
            min: 12, max: 17, emoji: '🚀',
            ar: 'ما التحديات التي قد تواجه رواد الفضاء في رحلة طويلة؟',
            en: 'What challenges might astronauts face on a long journey?'
          }
        ]
      },

      {
        id: 'builder',
        emoji: '🏗️',
        title: 'builder',
        desc: 'builderDesc',
        hint: 'story',

        prompts: [
          {
            min: 3, max: 6, emoji: '🏠',
            ar: 'ماذا يوجد في البيت؟',
            en: 'What can you find inside a house?'
          },
          {
            min: 3, max: 6, emoji: '🏫',
            ar: 'ماذا نفعل في المدرسة؟',
            en: 'What do we do at school?'
          },
          {
            min: 7, max: 11, emoji: '🏙️',
            ar: 'تخيل أنك تبني مدينة. ما المباني التي تحتاجها؟',
            en: 'Imagine building a city. Which buildings would it need?'
          },
          {
            min: 7, max: 11, emoji: '🌉',
            ar: 'لماذا نبني الجسور؟',
            en: 'Why do we build bridges?'
          },
          {
            min: 12, max: 17, emoji: '🌆',
            ar: 'صمم مدينة ذكية واشرح كيف ستساعد السكان.',
            en: 'Design a smart city and explain how it helps people.'
          },
          {
            min: 12, max: 17, emoji: '🏢',
            ar: 'كيف يمكن تصميم مبانٍ توفر الطاقة؟',
            en: 'How can buildings be designed to save energy?'
          }
        ]
      },

      {
        id: 'sports',
        emoji: '⚽',
        title: 'sports',
        desc: 'sportsDesc',
        hint: 'discover',

        prompts: [
          {
            min: 3, max: 6, emoji: '⚽',
            ar: 'ما اسم هذه اللعبة؟',
            en: 'What is this sport called?'
          },
          {
            min: 3, max: 6, emoji: '🏃',
            ar: 'ماذا نفعل عندما نجري؟',
            en: 'What do we do when we run?'
          },
          {
            min: 7, max: 11, emoji: '🥅',
            ar: 'ماذا يفعل اللاعب لكي يسجل هدفًا؟',
            en: 'What does a player do to score a goal?'
          },
          {
            min: 7, max: 11, emoji: '🏀',
            ar: 'ما القواعد التي يجب اتباعها في لعبة كرة السلة؟',
            en: 'What rules should we follow when playing basketball?'
          },
          {
            min: 12, max: 17, emoji: '🏆',
            ar: 'لماذا يعتبر التعاون مهمًا في الفريق الرياضي؟',
            en: 'Why is teamwork important in sports?'
          },
          {
            min: 12, max: 17, emoji: '💪',
            ar: 'كيف تساعد الرياضة في الحفاظ على الصحة؟',
            en: 'How does sports help us maintain good health?'
          }
        ]
      }
    ]
  },

  {
    id: 'words',
    emoji: '🃏',
    title: 'words',
    desc: 'wordsDesc',

    games: [
      {
        id: 'vocabulary',
        emoji: '📚',
        title: 'vocabulary',
        desc: 'vocabularyDesc',
        hint: 'listen',

        prompts: [
          {
            min: 3, max: 6, emoji: '🍎',
            ar: 'تفاحة',
            en: 'Apple'
          },
          {
            min: 3, max: 6, emoji: '🐟',
            ar: 'سمكة',
            en: 'Fish'
          },
          {
            min: 3, max: 6, emoji: '☀️',
            ar: 'شمس',
            en: 'Sun'
          },
          {
            min: 7, max: 11, emoji: '🦋',
            ar: 'فراشة',
            en: 'Butterfly'
          },
          {
            min: 7, max: 11, emoji: '🌳',
            ar: 'شجرة',
            en: 'Tree'
          },
          {
            min: 7, max: 11, emoji: '🏫',
            ar: 'مدرسة',
            en: 'School'
          },
          {
            min: 12, max: 17, emoji: '🌍',
            ar: 'البيئة',
            en: 'Environment'
          },
          {
            min: 12, max: 17, emoji: '💡',
            ar: 'الابتكار',
            en: 'Innovation'
          },
          {
            min: 12, max: 17, emoji: '🤝',
            ar: 'التعاون',
            en: 'Cooperation'
          }
        ]
      },

      {
        id: 'colors',
        emoji: '🎨',
        title: 'colors',
        desc: 'colorsDesc',
        hint: 'discover',

        prompts: [
          {
            min: 3, max: 6, emoji: '🔴',
            ar: 'أحمر',
            en: 'Red'
          },
          {
            min: 3, max: 6, emoji: '🔵',
            ar: 'أزرق',
            en: 'Blue'
          },
          {
            min: 3, max: 6, emoji: '🟡',
            ar: 'أصفر',
            en: 'Yellow'
          },
          {
            min: 7, max: 11, emoji: '🟣',
            ar: 'بنفسجي',
            en: 'Purple'
          },
          {
            min: 7, max: 11, emoji: '🟢',
            ar: 'أخضر',
            en: 'Green'
          },
          {
            min: 7, max: 11, emoji: '🟠',
            ar: 'برتقالي',
            en: 'Orange'
          },
          {
            min: 12, max: 17, emoji: '🌈',
            ar: 'التدرجات اللونية',
            en: 'Color gradients'
          },
          {
            min: 12, max: 17, emoji: '🎨',
            ar: 'الألوان المتناسقة',
            en: 'Color combinations'
          }
        ]
      },

      {
        id: 'actions',
        emoji: '🏃',
        title: 'actions',
        desc: 'actionsDesc',
        hint: 'story',

        prompts: [
          {
            min: 3, max: 6, emoji: '🏃',
            ar: 'يجري',
            en: 'Running'
          },
          {
            min: 3, max: 6, emoji: '😴',
            ar: 'ينام',
            en: 'Sleeping'
          },
          {
            min: 7, max: 11, emoji: '📖',
            ar: 'يقرأ كتابًا',
            en: 'Reading a book'
          },
          {
            min: 7, max: 11, emoji: '✍️',
            ar: 'يكتب قصة',
            en: 'Writing a story'
          },
          {
            min: 12, max: 17, emoji: '🎯',
            ar: 'يخطط لتحقيق هدف',
            en: 'Planning a goal'
          },
          {
            min: 12, max: 17, emoji: '🤝',
            ar: 'يتعاون مع الآخرين',
            en: 'Cooperating with others'
          }
        ]
      },

      {
        id: 'food',
        emoji: '🍎',
        title: 'food',
        desc: 'foodDesc',
        hint: 'discover',

        prompts: [
          {
            min: 3, max: 6, emoji: '🍌',
            ar: 'موز',
            en: 'Banana'
          },
          {
            min: 3, max: 6, emoji: '🥛',
            ar: 'لبن',
            en: 'Milk'
          },
          {
            min: 7, max: 11, emoji: '🥕',
            ar: 'جزر',
            en: 'Carrot'
          },
          {
            min: 7, max: 11, emoji: '🥗',
            ar: 'سلطة',
            en: 'Salad'
          },
          {
            min: 12, max: 17, emoji: '🥦',
            ar: 'التغذية المتوازنة',
            en: 'Balanced nutrition'
          },
          {
            min: 12, max: 17, emoji: '🍽️',
            ar: 'العادات الغذائية الصحية',
            en: 'Healthy eating habits'
          }
        ]
      }
    ]
  }
]

/* =====================================
   4. PAGE AND GAME STATE
===================================== */

const page = ref('categories')
const activeCategory = ref(null)
const activeGame = ref(null)

const promptIndex = ref(0)
const transcript = ref('')
const feedback = ref('')
const listening = ref(false)
const finished = ref(false)

let recognition = null

const categoryList = computed(() =>
  categories.map(category => ({
    ...category,
    titleText: copy.value[category.title],
    descText: copy.value[category.desc]
  }))
)

const activeCategoryData = computed(() =>
  categories.find(item => item.id === activeCategory.value) ?? null
)

const gamesList = computed(() =>
  (activeCategoryData.value?.games ?? []).map(game => ({
    ...game,
    titleText: copy.value[game.title],
    descText: copy.value[game.desc]
  }))
)

const currentGame = computed(() =>
  gamesList.value.find(game => game.id === activeGame.value) ?? null
)

/* Filter the game content according to the child's age */

const promptList = computed(() => {
  if (!currentGame.value) return []

  return currentGame.value.prompts.filter(prompt =>
    childAge.value >= prompt.min &&
    childAge.value <= prompt.max
  )
})

const currentPrompt = computed(() =>
  promptList.value[promptIndex.value] ?? null
)

/* Automatically change the displayed content with the language */

const promptText = computed(() => {
  if (!currentPrompt.value) return ''

  return isArabic.value
    ? currentPrompt.value.ar
    : currentPrompt.value.en
})

const currentHint = computed(() => {
  if (!currentGame.value) return copy.value.instruction

  const hints = {
    story: copy.value.storyHint,
    discover: copy.value.listenHint,
    sequence: copy.value.sequenceHint,
    life: copy.value.lifeHint,
    listen: copy.value.listenHint
  }

  return hints[currentGame.value.hint] ?? copy.value.instruction
})

const progress = computed(() => {
  if (!promptList.value.length) return 0

  return ((promptIndex.value + 1) / promptList.value.length) * 100
})

/* =====================================
   5. LANGUAGE SWITCHING
===================================== */

function changeLanguage(language) {
  stopListening()
  stopAudio()

  setLanguage(language)

  transcript.value = ''
  feedback.value = ''
}

/* =====================================
   6. AUDIO PLAYBACK
===================================== */

function stopAudio() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
}

function speakPrompt() {
  if (!currentPrompt.value || finished.value) return

  if (!('speechSynthesis' in window)) {
    feedback.value = copy.value.speechUnavailable
    return
  }

  stopAudio()

  const utterance = new SpeechSynthesisUtterance(promptText.value)

  utterance.lang = isArabic.value ? 'ar-EG' : 'en-US'

  // A comfortable speaking speed for children
  utterance.rate = childAge.value <= 6 ? 0.75 : 0.85
  utterance.pitch = 1

  const voices = window.speechSynthesis.getVoices()

  const selectedVoice = voices.find(voice =>
    voice.lang.toLowerCase().startsWith(
      isArabic.value ? 'ar' : 'en'
    )
  )

  if (selectedVoice) {
    utterance.voice = selectedVoice
  }

  utterance.onerror = () => {
    feedback.value = copy.value.audioError
  }

  window.speechSynthesis.speak(utterance)
}

/* =====================================
   7. MICROPHONE AND SPEECH RECOGNITION
===================================== */

function startListening() {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition

  if (!SpeechRecognition) {
    feedback.value = copy.value.micUnavailable
    return
  }

  stopListening()
  stopAudio()

  transcript.value = ''
  feedback.value = ''

  try {
    const instance = new SpeechRecognition()

    recognition = instance

    // Recognition language follows the selected game language
    instance.lang = isArabic.value ? 'ar-EG' : 'en-US'

    instance.continuous = false
    instance.interimResults = false
    instance.maxAlternatives = 1

    instance.onstart = () => {
      listening.value = true
    }

    instance.onresult = event => {
      const result =
        event.results?.[0]?.[0]?.transcript ?? ''

      transcript.value = result

      // Do not grade fluency or penalize speech differences.
      feedback.value = result
        ? copy.value.success
        : copy.value.retry
    }

    instance.onerror = event => {
      if (event.error === 'not-allowed' ||
          event.error === 'service-not-allowed') {
        feedback.value = copy.value.micDenied
      } else if (event.error === 'no-speech') {
        feedback.value = copy.value.noSpeech
      } else if (event.error !== 'aborted') {
        feedback.value = copy.value.micError
      }
    }

    instance.onend = () => {
      listening.value = false

      if (recognition === instance) {
        recognition = null
      }
    }

    instance.start()

  } catch (error) {
    console.error('Microphone error:', error)

    listening.value = false
    recognition = null
    feedback.value = copy.value.micError
  }
}

function stopListening() {
  if (recognition) {
    const oldRecognition = recognition

    recognition = null

    oldRecognition.onresult = null
    oldRecognition.onerror = null
    oldRecognition.onend = null

    try {
      oldRecognition.abort()
    } catch {
      // Recognition may already be stopped.
    }
  }

  listening.value = false
}

/* =====================================
   8. GAME NAVIGATION
===================================== */

function clearGameState() {
  stopListening()
  stopAudio()

  transcript.value = ''
  feedback.value = ''
  promptIndex.value = 0
  finished.value = false
}

function openCategory(categoryId) {
  clearGameState()

  activeCategory.value = categoryId
  activeGame.value = null

  page.value = 'games'
}

function openGame(gameId) {
  clearGameState()

  activeGame.value = gameId

  page.value = 'play'
}

function goBack() {
  clearGameState()

  if (page.value === 'play') {
    page.value = 'games'
    activeGame.value = null
    return
  }

  if (page.value === 'games') {
    page.value = 'categories'
    activeCategory.value = null
  }
}

function nextPrompt() {
  stopListening()
  stopAudio()

  transcript.value = ''
  feedback.value = ''

  if (promptIndex.value < promptList.value.length - 1) {
    promptIndex.value++
  } else {
    finished.value = true
    feedback.value = copy.value.finish
  }
}

function restartGame() {
  clearGameState()
}

onBeforeUnmount(() => {
  stopListening()
  stopAudio()
})
</script>

<template>
  <div class="games-page" :dir="isArabic ? 'rtl' : 'ltr'">

    <PageHeader
      :title="copy.title"
      :subtitle="copy.subtitle"
    />

    <!-- LANGUAGE SELECTOR -->

    <div class="language-choice">
      <span>{{ copy.language }}</span>

      <button
        type="button"
        :class="{ selected: isArabic }"
        :aria-pressed="isArabic"
        @click="changeLanguage('ar')"
      >
        {{ copy.arabic }}
      </button>

      <button
        type="button"
        :class="{ selected: !isArabic }"
        :aria-pressed="!isArabic"
        @click="changeLanguage('en')"
      >
        {{ copy.english }}
      </button>
    </div>

    <!-- AGE INFORMATION -->

    <div class="age-info">
      <div>
        <strong>{{ ageGroupTitle }}</strong>
        <p>{{ copy.older }}</p>
      </div>

      <div v-if="!savedAge" class="age-picker">
        <label for="temporary-age">{{ copy.age }}</label>

        <select
          id="temporary-age"
          v-model.number="temporaryAge"
        >
          <option
            v-for="age in 15"
            :key="age + 2"
            :value="age + 2"
          >
            {{ age + 2 }} {{ copy.years }}
          </option>
        </select>
      </div>

      <span v-else class="age-number">
        {{ childAge }} {{ copy.years }}
      </span>
    </div>

    <!-- MAIN CATEGORIES -->

    <section
      v-if="page === 'categories'"
      class="section-area"
    >
      <h2 class="section-title">
        {{ copy.allGames }}
      </h2>

      <div class="category-grid">

        <button
          v-for="category in categoryList"
          :key="category.id"
          type="button"
          class="panel category-card"
          @click="openCategory(category.id)"
        >
          <span class="category-emoji">
            {{ category.emoji }}
          </span>

          <h3>{{ category.titleText }}</h3>

          <p class="muted">
            {{ category.descText }}
          </p>

          <span class="pill small">
            {{ copy.play }}
          </span>
        </button>

      </div>
    </section>

    <!-- GAMES INSIDE EACH CATEGORY -->

    <section
      v-else-if="page === 'games'"
      class="section-area"
    >

      <button
        type="button"
        class="back"
        @click="goBack"
      >
        ← {{ copy.allGames }}
      </button>

      <h2 class="section-title">
        {{ copy[activeCategoryData?.title] }}
      </h2>

      <p class="muted">
        {{ copy.chooseGame }}
      </p>

      <div class="games-grid">

        <button
          v-for="game in gamesList"
          :key="game.id"
          type="button"
          class="panel game-card"
          @click="openGame(game.id)"
        >
          <span class="game-emoji">
            {{ game.emoji }}
          </span>

          <h3>{{ game.titleText }}</h3>

          <p class="muted">
            {{ game.descText }}
          </p>

          <span class="pill small">
            {{ copy.play }}
          </span>
        </button>

      </div>
    </section>

    <!-- GAME PLAYING SCREEN -->

    <section
      v-else-if="page === 'play'"
      class="panel play-area"
    >

      <button
        type="button"
        class="back"
        @click="goBack"
      >
        ← {{ copy.back }}
      </button>

      <div
        v-if="currentGame && promptList.length"
        class="game-content"
      >

        <div class="game-heading">

          <span class="game-emoji">
            {{ currentGame.emoji }}
          </span>

          <h2>{{ currentGame.titleText }}</h2>

          <span class="level-tag">
            {{ ageGroupTitle }}
          </span>

        </div>

        <!-- PROGRESS -->

        <div class="progress-info">
          {{ copy.card }}
          {{ finished ? promptList.length : promptIndex + 1 }}
          /
          {{ promptList.length }}
        </div>

        <div class="progress-track">
          <div
            class="progress-fill"
            :style="{ width: `${finished ? 100 : progress}%` }"
          />
        </div>

        <!-- CURRENT QUESTION -->

        <template v-if="!finished">

          <p class="instruction">
            {{ currentHint }}
          </p>

          <div class="prompt-card">

            <span class="prompt-emoji">
              {{ currentPrompt?.emoji }}
            </span>

            <h2 class="prompt-text">
              {{ promptText }}
            </h2>

          </div>

          <!-- AUDIO AND MICROPHONE -->

          <div class="game-actions">

            <button
              type="button"
              class="pill ghost"
              @click="speakPrompt"
            >
              🔊 {{ copy.listen }}
            </button>

            <button
              type="button"
              class="pill sun"
              :disabled="listening"
              @click="startListening"
            >
              🎙️
              {{ listening ? copy.listening : copy.speak }}
            </button>

          </div>

          <!-- RECOGNIZED SPEECH -->

          <div
            v-if="transcript"
            class="transcript"
            aria-live="polite"
          >
            <strong>{{ copy.heard }}:</strong>
            {{ transcript }}
          </div>

          <!-- FEEDBACK -->

          <p
            v-if="feedback"
            class="feedback"
            aria-live="polite"
          >
            {{ feedback }}
          </p>

          <p class="reminder">
            {{ copy.reminder }}
          </p>

          <p class="recognition-note">
            {{ copy.recognitionNote }}
          </p>

          <!-- NAVIGATION -->

          <div class="navigation-actions">

            <button
              type="button"
              class="pill ghost"
              @click="speakPrompt"
            >
              🔁 {{ copy.listenAgain }}
            </button>

            <button
              type="button"
              class="pill next-button"
              @click="nextPrompt"
            >
              {{ copy.next }} →
            </button>

          </div>

        </template>

        <!-- FINISHED GAME -->

        <div v-else class="finish-screen">

          <span class="finish-emoji">🌟</span>

          <h2>{{ copy.finish }}</h2>

          <button
            type="button"
            class="pill next-button"
            @click="restartGame"
          >
            {{ copy.playAgain }}
          </button>

          <button
            type="button"
            class="pill ghost"
            @click="goBack"
          >
            {{ copy.back }}
          </button>

        </div>

      </div>

      <div v-else class="empty-state">

        <span class="game-emoji">🌟</span>

        <p>{{ copy.noGames }}</p>

        <button
          type="button"
          class="pill"
          @click="goBack"
        >
          {{ copy.back }}
        </button>

      </div>

    </section>

  </div>
</template>

<style scoped>
.games-page {
  width: 100%;
}

/* LANGUAGE */

.language-choice {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
  margin: 18px 0 22px;
  color: var(--ink);
  font-size: 0.9rem;
}

.language-choice button {
  border: 1px solid var(--line);
  border-radius: 999px;
  padding: 8px 15px;
  background: white;
  color: var(--ink);
  cursor: pointer;
  font: inherit;
}

.language-choice button.selected {
  background: var(--brand);
  color: white;
  border-color: var(--brand);
}

/* AGE */

.age-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 26px;
  padding: 16px 20px;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: var(--lav-soft);
  color: var(--ink);
}

.age-info p {
  margin-top: 5px;
  font-size: 0.88rem;
}

.age-number {
  font-weight: 700;
  color: var(--brand-deep);
}

.age-picker {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.age-picker select {
  padding: 8px 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: white;
  color: var(--ink);
  font: inherit;
}

/* CATEGORIES */

.section-area {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.section-title {
  font-size: 1.55rem;
  color: var(--ink);
}

.category-grid,
.games-grid {
  display: grid;
  grid-template-columns: repeat(
    auto-fit,
    minmax(220px, 1fr)
  );
  gap: 18px;
}

.category-card,
.game-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
  min-height: 225px;
  padding: 24px;
  text-align: start;
  color: var(--ink);
  background: white;
  font: inherit;
  cursor: pointer;
  transition: transform 0.2s, border-color 0.2s;
}

.category-card:hover,
.game-card:hover {
  transform: translateY(-3px);
  border-color: var(--brand);
}

.category-emoji {
  font-size: 3.2rem;
}

.game-emoji {
  font-size: 2.7rem;
}

.category-card h3,
.game-card h3 {
  font-size: 1.25rem;
}

.category-card p,
.game-card p {
  line-height: 1.6;
}

.category-card .pill,
.game-card .pill {
  margin-top: auto;
}

/* PLAY AREA */

.play-area {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 26px 20px;
  text-align: center;
}

.play-area > .back {
  align-self: flex-start;
}

.game-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  width: 100%;
}

.game-heading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.game-heading h2 {
  color: var(--ink);
  font-size: 1.5rem;
}

.level-tag {
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--lav-soft);
  color: var(--brand-deep);
  font-size: 0.9rem;
}

/* PROGRESS */

.progress-info {
  font-size: 0.9rem;
  color: var(--ink);
}

.progress-track {
  width: min(100%, 520px);
  height: 9px;
  border-radius: 999px;
  overflow: hidden;
  background: var(--line);
}

.progress-fill {
  height: 100%;
  border-radius: inherit;
  background: var(--brand);
  transition: width 0.25s;
}

/* PROMPT */

.instruction {
  max-width: 600px;
  line-height: 1.7;
  color: var(--ink);
}

.prompt-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
  width: min(100%, 560px);
  min-height: 250px;
  padding: 25px;
  border: 2px solid var(--line);
  border-radius: 24px;
  background: var(--lav-soft);
}

.prompt-emoji {
  font-size: clamp(4rem, 12vw, 6rem);
}

.prompt-text {
  font-size: clamp(1.5rem, 5vw, 2.5rem);
  line-height: 1.5;
  overflow-wrap: anywhere;
  color: var(--brand-deep);
}

/* ACTIONS */

.game-actions,
.navigation-actions {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* TRANSCRIPT AND FEEDBACK */

.transcript,
.feedback {
  width: min(100%, 600px);
  padding: 14px 16px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: white;
  color: var(--ink);
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.feedback {
  background: var(--lav-soft);
}

.reminder,
.recognition-note {
  width: min(100%, 600px);
  font-size: 0.9rem;
  line-height: 1.6;
  color: #5d5580;
}

/* FINISH */

.finish-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  padding: 30px 10px;
  color: var(--ink);
}

.finish-emoji {
  font-size: 5rem;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  padding: 35px 10px;
  color: var(--ink);
}

/* MOBILE */

@media (max-width: 520px) {
  .category-grid,
  .games-grid {
    grid-template-columns: 1fr;
  }

  .game-actions,
  .game-actions button,
  .navigation-actions,
  .navigation-actions button {
    width: 100%;
  }

  .prompt-card {
    min-height: 210px;
    padding: 18px;
  }
}
</style>
