<script setup>
import { defineAsyncComponent, onMounted, onUnmounted, ref } from 'vue'
import PracticeCard from './PracticeCard.vue'

const Playground = defineAsyncComponent(() => import('./Playground.vue'))
const selector = '.demo-article h3'
const accent = '#ff9657'
const starter = {
  html: `<article class="demo-article">
  <h3>Лисья тропа</h3>
  <p>Маршрут через сосновый лес.</p>
  <span id="details">3 км</span>
  <a href="#details">Подробнее</a>
</article>`,
  css: `${selector} {
  color: ${accent};
}

.demo-article {
  padding: 16px;
  border-radius: 12px;
  background: #252525;
  color: #f4f4f4;
}

a {
  display: block;
  margin-top: 8px;
  color: inherit;
}`,
}

const phases = [
  'Браузер читает CSS-правило.',
  'Селектор находит заголовок h3 внутри карточки с классом demo-article.',
  'Свойство color меняет цвет найденного заголовка.',
]
const phase = ref(0)
const demo = ref(null)
let observer
let timers = []

function clearTimers() {
  timers.forEach(clearTimeout)
  timers = []
}

function replay() {
  observer?.disconnect()
  clearTimers()
  phase.value = 0
  timers = [
    setTimeout(() => { phase.value = 1 }, 1100),
    setTimeout(() => { phase.value = 2 }, 2700),
  ]
}

onMounted(() => {
  const visibleShare = .35
  observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio >= visibleShare) replay()
  }, { threshold: visibleShare })
  observer.observe(demo.value)
})

onUnmounted(() => {
  observer?.disconnect()
  clearTimers()
})
</script>

<template>
  <div class="selector-lesson">
    <section aria-labelledby="selector-theory">
      <h4 id="selector-theory">1. Как работают селекторы</h4>
      <p>Селектор стоит перед фигурными скобками. Браузер ищет в HTML элементы, которые ему подходят, и применяет к ним свойства из скобок.</p>
      <dl class="selector-types">
        <div><dt><code>h3</code></dt><dd>Селектор тега выбирает все заголовки <code>&lt;h3&gt;</code>.</dd></div>
        <div><dt><code>.demo-article</code></dt><dd>Точка обозначает класс. Правило подойдёт элементам, у которых в <code>class</code> есть <code>demo-article</code>.</dd></div>
        <div><dt><code>#details</code></dt><dd>Решётка обозначает идентификатор. Селектор ищет элемент с <code>id="details"</code>.</dd></div>
        <div><dt><code>.demo-article h3</code></dt><dd>Пробел означает вложенность. Правило выбирает <code>h3</code> на любой глубине внутри элемента с классом <code>demo-article</code>.</dd></div>
      </dl>
    </section>

    <section aria-labelledby="selector-animation">
      <h4 id="selector-animation">2. От кода к карточке</h4>
      <div ref="demo" class="workbench selector-demo" :data-phase="phase">
        <div class="pane-bar">
          <span class="pane-label">Как применяется правило</span>
          <button class="text-button" type="button" @click="replay">Повторить анимацию</button>
        </div>
        <div class="selector-demo-grid">
          <div class="selector-demo-code">
            <span class="pane-label">HTML</span>
            <pre><code><span>{{ '<article class="demo-article">' }}</span><span :class="{ 'selector-match': phase >= 1 }">{{ '  <h3>Лисья тропа</h3>' }}</span><span>{{ '</article>' }}</span></code></pre>
            <span class="pane-label">CSS</span>
            <pre><code><span :class="{ 'selector-match': phase === 1 }">{{ selector }} {</span><span :class="{ 'selector-match': phase === 2 }">  color: {{ accent }};</span><span>}</span></code></pre>
          </div>
          <div class="example-stage selector-demo-visual"><PracticeCard /></div>
        </div>
        <p class="selector-demo-status" role="status">{{ phases[phase] }}</p>
      </div>
    </section>

    <section aria-labelledby="selector-practice">
      <h4 id="selector-practice">3. Попробуй сам</h4>
      <p>В первой строке CSS замени <code>.demo-article h3</code> на <code>.demo-article a</code>. Цвет заголовка вернётся к исходному, а оранжевой станет ссылка «Подробнее». Затем попробуй <code>.demo-article span</code>, чтобы окрасить «3 км».</p>
      <Playground :starter="starter" storage-key="fox-lab-selector-practice" preview-title="Результат упражнения с селекторами" />
    </section>
  </div>
</template>

<style scoped>
.selector-lesson { display: grid; gap: 24px; }
.selector-lesson > section + section { border-top: 1px solid var(--line); padding-top: 20px; }
.selector-lesson h4 { margin: 0 0 8px; font-size: 18px; letter-spacing: -.02em; }
.selector-lesson p, .selector-types { color: var(--muted); font-size: 14px; line-height: 1.55; }
.selector-lesson :is(p, dd) code { color: var(--text); }
.selector-types { margin: 10px 0 0; }
.selector-types > div { display: grid; grid-template-columns: minmax(145px, auto) 1fr; gap: 8px 16px; padding: 7px 0; }
.selector-types dt { color: var(--accent); }
.selector-types dd { margin: 0; }
.selector-demo-grid { display: grid; grid-template-columns: minmax(0, .95fr) minmax(0, 1.05fr); }
.selector-demo-code { min-width: 0; padding: 14px; border-right: 1px solid var(--line); }
.selector-demo-code pre { margin: 5px 0 12px; padding: 7px 5px; border-radius: 6px; background: var(--bg); color: var(--text); white-space: pre-wrap; overflow-wrap: anywhere; font: 12px/1.5 var(--mono); }
.selector-demo-code pre:last-child { margin-bottom: 0; }
.selector-demo-code code > span { display: block; border-radius: 3px; padding-inline: 4px; }
.selector-match { background: var(--accent-soft); color: var(--accent-text); box-shadow: inset 2px 0 var(--accent); }
.selector-demo-visual { --demo-accent: #f4f4f4; }
.selector-demo[data-phase="1"] :deep(.demo-article h3) { outline: 1px dashed #ff9657; outline-offset: 4px; }
.selector-demo[data-phase="2"] .selector-demo-visual { --demo-accent: #ff9657; }
.selector-demo :deep(.demo-article h3) { transition: color .35s ease; }
.selector-demo-status { display: grid; align-items: center; min-height: 54px; padding: 8px 13px; border-top: 1px solid var(--line); background: var(--bar); }
.selector-lesson :deep(.playground) { margin-top: 14px; }

@media (max-width: 700px) {
  .selector-demo-grid { grid-template-columns: minmax(0, 1fr); }
  .selector-demo-code { border-right: 0; border-bottom: 1px solid var(--line); }
}

@media (max-width: 460px) {
  .selector-types > div { grid-template-columns: minmax(0, 1fr); gap: 2px; }
}

@media (prefers-reduced-motion: reduce) {
  .selector-demo :deep(.demo-article h3) { transition: none; }
}
</style>
