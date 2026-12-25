<script setup>
import { computed, defineAsyncComponent, ref } from 'vue'
import LessonPreview from './LessonPreview.vue'
import foxHero from './assets/fox-hero.jpg'
import { lessons } from './lessons.js'

const Playground = defineAsyncComponent(() => import('./Playground.vue'))

const activeId = ref(lessons[0].id)
const activeLesson = computed(() => lessons.find(({ id }) => id === activeId.value))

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
      <a class="brand" href="#top" aria-label="Fox Lab, в начало страницы">
        <span class="brand-mark" aria-hidden="true"><i></i></span>
        <span>Fox<span class="brand-accent">Lab</span></span>
      </a>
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

  <main class="container">
    <section class="hero" aria-labelledby="hero-title">
      <img class="hero-image" :src="foxHero" alt="" width="1100" height="733" fetchpriority="high" />
      <div class="hero-content">
        <p class="eyebrow"><span class="accent-dot" aria-hidden="true"></span> Для Арсения Fox</p>
        <h1 id="hero-title">HTML &amp; CSS<span>на практике.</span></h1>
        <p class="hero-description">Меняй разметку, пробуй стили и сразу смотри, что получилось. От первой карточки до адаптивной сетки.</p>
        <div class="hero-actions">
          <a class="primary-button" href="#lab" @click="activeId = lessons[0].id">Начать практику <span aria-hidden="true">↓</span></a>
          <a class="quiet-link" href="#workflow">Как это работает <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </section>

    <section id="lab" class="lab section" aria-labelledby="lab-title" tabindex="-1">
      <div class="section-heading">
        <div>
          <h2 id="lab-title">Лаборатория</h2>
          <p>Выбери тему и проверь, что меняет каждое свойство.</p>
        </div>
      </div>

      <div class="lab-layout">
        <nav class="lesson-list" aria-label="Темы лаборатории">
          <button v-for="lesson in lessons" :key="lesson.id" type="button" class="lesson-button" :aria-pressed="activeId === lesson.id" @click="activeId = lesson.id">
            <span class="lesson-icon" aria-hidden="true">{{ lesson.icon }}</span>
            {{ lesson.name }}
          </button>
          <button type="button" class="lesson-button playground-tab" :aria-pressed="activeId === 'playground'" @click="activeId = 'playground'">
            <span class="lesson-icon" aria-hidden="true">✎</span> Своя песочница
          </button>
        </nav>

        <div v-if="activeLesson" class="lab-content">
          <div class="lesson-heading">
            <h3>{{ activeLesson.name }}</h3>
            <p>{{ activeLesson.description }}</p>
          </div>
          <LessonPreview :key="activeLesson.id" :lesson="activeLesson" />
          <div class="lesson-task">
            <strong>Попробуй сам</strong>
            <p>{{ activeLesson.exercise }}</p>
          </div>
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

    <section id="exercises" class="section exercises" aria-labelledby="exercises-title">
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

    <section id="workflow" class="section workflow" aria-labelledby="workflow-title">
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
      <span>Fox<span class="brand-accent">Lab</span> <span class="footer-separator">/</span> HTML и CSS</span>
      <a href="#top">Наверх <span aria-hidden="true">↑</span></a>
    </div>
  </footer>
</template>
