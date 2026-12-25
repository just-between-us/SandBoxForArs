<script setup>
import { computed, defineAsyncComponent, nextTick, onUnmounted, ref } from 'vue'
import AsciiBackground from './AsciiBackground.vue'
import BoxModelLesson from './BoxModelLesson.vue'
import HtmlSelectorsLesson from './HtmlSelectorsLesson.vue'
import LessonPreview from './LessonPreview.vue'
import { lessons } from './lessons.js'

const Playground = defineAsyncComponent(() => import('./Playground.vue'))

const activeId = ref(lessons[0].id)
const activeLesson = computed(() => lessons.find(({ id }) => id === activeId.value))
const topicMenuKey = 'lab-compact-topic-menu'
const compactTopics = ref(false)
const topicList = ref(null)
const topicMenuAction = computed(() => compactTopics.value ? 'Развернуть темы' : 'Свернуть темы')
let topicListAnimation

try {
  compactTopics.value = localStorage.getItem(topicMenuKey) === 'true'
} catch {
  // В браузере без хранилища меню открывается в обычном виде.
}

async function toggleTopicMenu() {
  const list = topicList.value
  const animateHeight = list && window.matchMedia('(max-width: 700px) and (prefers-reduced-motion: no-preference)').matches
  const previousHeight = animateHeight ? list.getBoundingClientRect().height : 0
  topicListAnimation?.cancel()
  compactTopics.value = !compactTopics.value
  try {
    localStorage.setItem(topicMenuKey, String(compactTopics.value))
  } catch {
    // Переключатель работает и без сохранения настройки.
  }

  if (!animateHeight) return
  await nextTick()
  const height = list.getBoundingClientRect().height
  if (height !== previousHeight) {
    topicListAnimation = list.animate([
      { height: `${previousHeight}px`, overflow: 'clip' },
      { height: `${height}px`, overflow: 'clip' },
    ], { duration: 260, easing: 'cubic-bezier(.2, .75, .25, 1)' })
  }
}

onUnmounted(() => topicListAnimation?.cancel())

const projects = [
  { icon: '</>', name: 'Карточка профиля', task: 'Сверстай карточку с именем, описанием и ссылкой. Вынеси цвет акцента в CSS-переменную.' },
  { icon: '▦', name: 'Адаптивная галерея', task: 'Собери шесть карточек в Grid. Через @media сделай одну колонку на узком экране и две или три на широком.' },
  { icon: '⌨', name: 'Форма записи', task: 'Добавь поля имени и email, подпиши каждое через label и сделай фокус заметным при работе с клавиатурой.' },
]
</script>

<template>
  <a class="skip-link" href="#lab">Перейти к практике</a>

  <header id="top" class="site-header">
    <div class="container header-inner">
      <a class="brand" href="#top" aria-label="Lab, в начало страницы">Lab</a>
      <nav class="site-nav" aria-label="Разделы страницы">
        <a href="#lab" @click="activeId = activeLesson?.id ?? lessons[0].id">Уроки</a>
        <a href="#exercises">Задания</a>
      </nav>
      <div class="header-actions">
        <a class="header-action" href="./playground.html">Песочница <span aria-hidden="true">↗</span></a>
        <a class="header-action settings-link" href="./settings.html" aria-label="Настройки"><span aria-hidden="true">⚙</span><span class="settings-link-label">Настройки</span></a>
      </div>
    </div>
  </header>

  <main>
    <section class="hero" aria-labelledby="hero-title">
      <AsciiBackground />
      <div class="container">
        <p class="eyebrow"><span class="accent-dot" aria-hidden="true"></span> Для Арсения Fox</p>
        <h1 id="hero-title">HTML &amp; CSS<span>на практике.</span></h1>
        <p class="hero-description">Меняй разметку, пробуй стили и сразу смотри, что получилось. От первой карточки до адаптивной сетки.</p>
        <div class="hero-actions">
          <a class="primary-button" href="#lab" @click="activeId = lessons[0].id">Начать практику <span aria-hidden="true">↓</span></a>
          <a class="quiet-link" href="#workflow">Как это работает <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </section>

    <section id="lab" class="container lab section" aria-labelledby="lab-title" tabindex="-1">
      <div class="section-heading">
        <div>
          <h2 id="lab-title">Лаборатория</h2>
          <p>Выбери тему и проверь, что меняет каждое свойство.</p>
        </div>
      </div>

      <div class="lab-layout" :class="{ 'lab-layout--compact': compactTopics }">
        <div class="lesson-menu">
          <nav id="lesson-topics" ref="topicList" class="lesson-list" aria-label="Темы лаборатории">
            <button v-for="lesson in lessons" :key="lesson.id" type="button" class="lesson-button" :aria-label="lesson.name" :title="compactTopics ? lesson.name : null" :aria-pressed="activeId === lesson.id" @click="activeId = lesson.id">
              <span class="lesson-icon" aria-hidden="true">{{ lesson.icon }}</span>
              <span class="lesson-name">{{ lesson.name }}</span>
            </button>
            <button type="button" class="lesson-button playground-tab" aria-label="Своя песочница" :title="compactTopics ? 'Своя песочница' : null" :aria-pressed="activeId === 'playground'" @click="activeId = 'playground'">
              <span class="lesson-icon" aria-hidden="true">✎</span>
              <span class="lesson-name">Своя песочница</span>
            </button>
          </nav>
          <button class="lesson-menu-toggle" type="button" aria-controls="lesson-topics" :aria-expanded="!compactTopics" :aria-label="topicMenuAction" :title="topicMenuAction" @click="toggleTopicMenu">
            <span class="lesson-menu-arrow" aria-hidden="true">{{ compactTopics ? '»' : '«' }}</span>
            <span class="lesson-menu-toggle-label">{{ topicMenuAction }}</span>
          </button>
        </div>

        <div v-if="activeLesson" class="lab-content">
          <div class="lesson-heading">
            <h3>{{ activeLesson.name }}</h3>
            <p>{{ activeLesson.description }}</p>
          </div>
          <HtmlSelectorsLesson v-if="activeLesson.id === 'html'" />
          <BoxModelLesson v-else-if="activeLesson.id === 'box'" :lesson="activeLesson" />
          <template v-else>
            <LessonPreview :key="activeLesson.id" :lesson="activeLesson" />
            <div class="lesson-task">
              <strong>Попробуй сам</strong>
              <p>{{ activeLesson.exercise }}</p>
            </div>
          </template>
        </div>

        <div v-else class="lab-content">
          <div class="lesson-heading lesson-heading--playground">
            <div>
              <h3>Своя песочница</h3>
              <p>Результат обновляется по мере ввода, а черновик сохраняется в этом браузере.</p>
            </div>
            <a class="quiet-link" href="./playground.html">Открыть отдельно <span aria-hidden="true">↗</span></a>
          </div>
          <Playground />
        </div>
      </div>
    </section>

    <section id="exercises" class="container section exercises" aria-labelledby="exercises-title">
      <div class="section-heading">
        <div>
          <h2 id="exercises-title">Задания для практики</h2>
          <p>Собери что-нибудь своё в песочнице или прямо в файлах проекта.</p>
        </div>
        <a class="quiet-link" href="#lab" @click="activeId = 'playground'">Открыть песочницу <span aria-hidden="true">↗</span></a>
      </div>
      <div class="exercise-grid">
        <article v-for="project in projects" :key="project.name" class="exercise-card">
          <span class="lesson-icon" aria-hidden="true">{{ project.icon }}</span>
          <h3>{{ project.name }}</h3>
          <p>{{ project.task }}</p>
        </article>
      </div>
    </section>

    <section id="workflow" class="container section workflow" aria-labelledby="workflow-title">
      <div>
        <h2 id="workflow-title">Практика в VS Code</h2>
        <p>Открой браузер рядом с редактором. Vite обновляет открытое приложение, когда ты сохраняешь разметку или стили.</p>
      </div>
      <ol>
        <li>Запусти <code>npm run dev</code> и открой адрес из строки <code>Local</code>.</li>
        <li>Поменяй заголовок карточки в <code>src/PracticeCard.vue</code> или её стили в <code>src/examples.css</code>.</li>
        <li>Сохрани файл через <kbd>Ctrl</kbd> + <kbd>S</kbd> или включи <strong>File → Auto Save</strong>. Посмотри результат в уроке «HTML и селекторы».</li>
      </ol>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <span>Lab <span class="footer-separator">/</span> HTML и CSS</span>
      <a href="#top">Наверх <span aria-hidden="true">↑</span></a>
    </div>
  </footer>
</template>
