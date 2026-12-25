<script setup>
import { computed, defineAsyncComponent, reactive, ref } from 'vue'
import LessonPreview from './LessonPreview.vue'

defineProps({ lesson: { type: Object, required: true } })

const Playground = defineAsyncComponent(() => import('./Playground.vue'))
const sides = [
  { name: 'top', label: 'Сверху' },
  { name: 'right', label: 'Справа' },
  { name: 'bottom', label: 'Снизу' },
  { name: 'left', label: 'Слева' },
]
const property = ref('margin')
const spacing = reactive({ top: 0, right: 16, bottom: 24, left: 0 })
const length = value => value === 0 ? '0' : `${value}px`
const shorthand = computed(() => sides.map(({ name }) => length(spacing[name])).join(' '))
const longhand = computed(() => sides.map(({ name }) => `  ${property.value}-${name}: ${length(spacing[name])};`).join('\n'))

const target = { top: 16, right: 24, padding: 16 }
const requirements = [
  { key: 'top', label: `Внешний отступ сверху — ${target.top}px` },
  { key: 'right', label: `Внешний отступ справа — ${target.right}px` },
  { key: 'padding', label: `Внутренний отступ с каждой стороны — ${target.padding}px` },
]
const starter = {
  html: `<section class="events">
  <h2>Ближайшие события</h2>
  <article class="event-card">
    <span>Суббота · 17:00</span>
    <h3>Прогулка по парку</h3>
    <p>Встречаемся у главного входа.</p>
  </article>
</section>`,
  css: `.event-card {
  background: #e8eed9;
  color: #252b1f;
  border: 1px solid #c6d0b3;
  border-radius: 10px;
  /* Добавь сюда margin и padding */
}

.events { max-width: 348px; }
.events h2 { margin: 0; font-size: 22px; }
.event-card span { font-size: 13px; }
.event-card h3 { margin: 4px 0; }
.event-card p { margin: 0; font-size: 14px; }`,
}

const result = ref({ top: false, right: false, padding: false })
const complete = computed(() => requirements.every(({ key }) => result.value[key]))
const burst = ref(0)
let inspected = false

function checkSpacing(card) {
  const wasComplete = complete.value
  const style = card ? card.ownerDocument.defaultView.getComputedStyle(card) : null
  result.value = {
    top: style?.marginTop === `${target.top}px`,
    right: style?.marginRight === `${target.right}px`,
    padding: sides.every(({ name }) => style?.getPropertyValue(`padding-${name}`) === `${target.padding}px`),
  }
  if (inspected && complete.value && !wasComplete) burst.value++
  inspected = true
}

const glyphs = '+*ox.='
const particles = Array.from({ length: 36 }, (_, index) => ({
  glyph: glyphs[index % glyphs.length],
  offset: (index * 47) % 100,
  drift: (index * 29) % 112 - 56,
  delay: (index % 9) * 32,
}))
</script>

<template>
  <div class="box-model-lesson">
    <section aria-labelledby="box-model-intro">
      <h4 id="box-model-intro">1. Области блочной модели</h4>
      <p>Подвигай ползунки и наведи курсор на схему, чтобы различить отступы и рамку.</p>
      <LessonPreview :lesson="lesson" />
    </section>

    <section aria-labelledby="box-model-sides">
      <h4 id="box-model-sides">2. Стороны и короткая запись</h4>
      <p>Суффикс указывает сторону. Например, <code>margin-top</code> задаёт внешний отступ сверху, а <code>padding-left</code> — внутренний слева. У четырёх значений порядок по часовой стрелке: <strong>верх, право, низ, лево</strong>.</p>
      <div class="workbench">
        <div class="pane-bar side-switch" role="group" aria-label="Свойство для примера">
          <button v-for="option in ['margin', 'padding']" :key="option" type="button" :aria-pressed="property === option" @click="property = option">{{ option }}</button>
        </div>
        <div class="side-example">
          <div class="side-visual">
            <div class="side-outline" :data-property="property">
              <div class="side-card" :style="{ [property]: shorthand }"><div>Содержимое карточки</div></div>
            </div>
          </div>
          <div class="side-code">
            <p class="pane-label">По отдельности</p>
            <pre><code>{{ `.card {\n${longhand}\n}` }}</code></pre>
            <p class="pane-label">Короткая запись</p>
            <pre><code>{{ `.card {\n  ${property}: ${shorthand};\n}` }}</code></pre>
          </div>
        </div>
        <div class="controls-pane side-controls">
          <label v-for="side in sides" :key="side.name" class="control">
            <span class="control-label">{{ side.label }} <span class="control-value">{{ spacing[side.name] }}px</span></span>
            <input v-model.number="spacing[side.name]" type="range" min="0" max="36" :aria-label="`${property}-${side.name}`" />
          </label>
        </div>
      </div>
      <p class="shorthand-note">Одно значение задаёт все стороны, два — вертикаль и горизонталь, три — верх, горизонталь и низ.</p>
    </section>

    <section aria-labelledby="box-model-practice" class="box-practice">
      <h4 id="box-model-practice">3. Исправь карточку событий</h4>
      <p>Карточка примыкает к заголовку, а текст внутри прижат к краям. В CSS добавь к <code>.event-card</code> отступы из списка. Можно записать их коротко или по сторонам.</p>
      <ul class="spacing-checklist" aria-label="Условия задания">
        <li v-for="requirement in requirements" :key="requirement.key" :class="{ 'spacing-done': result[requirement.key] }">
          <span aria-hidden="true">{{ result[requirement.key] ? '✓' : '○' }}</span>
          <span>{{ requirement.label }}</span>
          <span class="check-state">{{ result[requirement.key] ? 'Готово' : 'Нужно добавить' }}</span>
        </li>
      </ul>
      <Playground :starter="starter" storage-key="lab-box-model-practice" preview-title="Результат упражнения с отступами" inspect-selector=".event-card" @preview-inspected="checkSpacing" />
      <p v-if="complete" class="box-complete" role="status">Готово! Карточка отделена от заголовка, и у содержимого появились отступы.</p>
      <div v-if="complete && burst" :key="burst" class="ascii-confetti" aria-hidden="true">
        <span v-for="(particle, index) in particles" :key="index" :style="{ '--offset': `${particle.offset}%`, '--drift': `${particle.drift}px`, '--delay': `${particle.delay}ms` }">{{ particle.glyph }}</span>
      </div>
    </section>
  </div>
</template>

<style scoped>
.box-model-lesson { display: grid; gap: 24px; }
.box-model-lesson > section + section { border-top: 1px solid var(--line); padding-top: 20px; }
.box-model-lesson h4 { margin: 0 0 8px; font-size: 18px; letter-spacing: -.02em; }
.box-model-lesson h4 + p, .shorthand-note { color: var(--muted); font-size: 14px; line-height: 1.55; }
.box-model-lesson h4 + p { margin-bottom: 12px; }
.box-model-lesson p :is(strong, code) { color: var(--text); }
.side-switch { justify-content: start; }
.side-switch button { padding: 4px 9px; border: 1px solid var(--line); border-radius: 6px; background: var(--panel); color: var(--text); font: 13px var(--mono); }
.side-switch button[aria-pressed="true"] { border-color: var(--accent-line); background: var(--accent-soft); color: var(--accent-text); }
.side-example { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
.side-visual { display: grid; align-items: center; min-width: 0; padding: 14px; }
.side-outline { display: flow-root; border: 1px dashed var(--line-strong); border-radius: 8px; background: var(--panel); }
.side-outline[data-property="margin"] { background: #574238; }
.side-card { border: 1px solid var(--line-strong); border-radius: 6px; background: #645638; }
.side-card > div { padding: 9px; border-radius: 5px; background: var(--surface); color: var(--text); font-size: 13px; }
.side-code { min-width: 0; padding: 12px; border-left: 1px solid var(--line); }
.side-code pre { margin: 5px 0 11px; padding: 7px; overflow-x: auto; border-radius: 5px; background: var(--surface); color: var(--accent-text); font: 12px/1.5 var(--mono); }
.side-code pre:last-child { margin-bottom: 0; }
.side-controls { gap: 10px 16px; }
.side-controls .control { flex-basis: 85px; }
.shorthand-note { margin-top: 9px; }
.box-practice { position: relative; isolation: isolate; }
.spacing-checklist { display: grid; gap: 6px; padding: 0; margin: 0 0 12px; list-style: none; }
.spacing-checklist li { display: grid; grid-template-columns: 16px 1fr auto; align-items: baseline; gap: 6px; padding: 7px 9px; border: 1px solid var(--line); border-radius: 6px; color: var(--muted); font-size: 13px; }
.spacing-checklist .spacing-done { color: var(--text); border-color: var(--accent-line); background: var(--accent-soft); }
.check-state { font-size: 11px; text-align: end; }
.box-complete { margin-top: 10px; padding: 9px 12px; border: 1px solid var(--accent-line); border-radius: 8px; background: var(--accent-soft); color: var(--accent-text); font-size: 14px; }
.ascii-confetti { position: absolute; inset: 0; z-index: 2; overflow: hidden; pointer-events: none; }
.ascii-confetti span { position: absolute; top: 12%; left: var(--offset); color: var(--accent); font: 750 18px var(--mono); animation: ascii-fall 1.35s ease-out var(--delay) both; }
.ascii-confetti span:nth-child(3n) { color: var(--status-dot); }

@keyframes ascii-fall {
  from { opacity: 0; transform: translateY(-35px) rotate(-25deg); }
  15% { opacity: 1; }
  to { opacity: 0; transform: translate(var(--drift), min(72vh, 520px)) rotate(150deg); }
}

@media (max-width: 700px) {
  .side-example { grid-template-columns: minmax(0, 1fr); }
  .side-code { border-top: 1px solid var(--line); border-left: 0; }
}

@media (max-width: 460px) {
  .check-state { grid-column: 2; text-align: start; }
}

@media (prefers-reduced-motion: reduce) {
  .ascii-confetti { display: none; }
}
</style>
