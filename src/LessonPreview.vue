<script setup>
import { computed, reactive, ref } from 'vue'

const props = defineProps({
  lesson: { type: Object, required: true },
})

// Компонент создаётся заново при смене темы, поэтому значения берутся из её настроек.
const defaults = Object.fromEntries(props.lesson.controls.map(({ name, value }) => [name, value]))
const values = reactive({ ...defaults })
const formMessage = ref('')
const boxHints = props.lesson.id === 'box' ? {
  padding: 'Внутренний отступ',
  border: 'Рамка',
  margin: 'Внешний отступ',
} : {}
const boxElement = ref(null)
const diagramPart = ref('')
const hoveredControl = ref('')
const focusedControl = ref('')
const controlPart = computed(() => hoveredControl.value || focusedControl.value)
const activeBoxPart = computed(() => diagramPart.value || controlPart.value)
const exampleStyles = computed(() => Object.fromEntries(
  props.lesson.controls.map(({ name, unit = '' }) => [`--demo-${name}`, `${values[name]}${unit}`]),
))

function reset() {
  Object.assign(values, defaults)
  formMessage.value = ''
}

function inspectBox(event) {
  if (event.pointerType === 'touch') return
  const { target, currentTarget, clientX, clientY } = event

  if (target === currentTarget) {
    diagramPart.value = 'margin'
  } else if (target === boxElement.value) {
    const { top, right, bottom, left } = target.getBoundingClientRect()
    // Рамка и padding принадлежат одному элементу. Рамку находим по расстоянию до края.
    const edgeDistance = Math.min(clientY - top, right - clientX, bottom - clientY, clientX - left)
    diagramPart.value = edgeDistance < values.border ? 'border' : 'padding'
  } else {
    diagramPart.value = ''
  }
}
</script>

<template>
  <div class="workbench">
    <div class="preview-pane">
      <div class="pane-bar">
        <span class="pane-label"><span class="live-dot" aria-hidden="true"></span> Предпросмотр</span>
        <button class="text-button" type="button" @click="reset">Сбросить настройки</button>
      </div>

      <div class="example-stage" :class="{ 'example-stage--box': lesson.id === 'box' }" :style="exampleStyles">
        <div v-if="lesson.id === 'box'" class="demo-box-diagram" :data-active-part="activeBoxPart" @pointermove="inspectBox" @pointerleave="diagramPart = ''">
          <div ref="boxElement" class="demo-box">
            <div class="demo-box__content">Content</div>
          </div>
          <span v-if="diagramPart" class="box-tooltip box-tooltip--diagram" role="tooltip">{{ boxHints[diagramPart] }}</span>
        </div>

        <div v-else-if="lesson.id === 'flex'" class="demo-flex">
          <!-- Добавь ещё один элемент и сравни варианты justify-content. -->
          <div>A</div>
          <div>B</div>
          <div>C</div>
        </div>

        <div v-else-if="lesson.id === 'grid'" class="demo-grid">
          <div>01</div>
          <div>02</div>
          <div>03</div>
          <div>04</div>
          <div>05</div>
          <div>06</div>
        </div>

        <div v-else-if="lesson.id === 'responsive'" class="demo-responsive">
          <div class="demo-responsive__grid">
            <div>Старт</div>
            <div>Лес</div>
            <div>Финиш</div>
          </div>
        </div>

        <form v-else-if="lesson.id === 'forms'" class="demo-form" @submit.prevent="formMessage = 'Поле прошло проверку.'" @input="formMessage = ''">
          <label for="trail-email">Твой email</label>
          <input id="trail-email" type="email" placeholder="fox@example.com" autocomplete="email" required />
          <button type="submit">Проверить</button>
          <p class="demo-form__message" role="status">{{ formMessage }}</p>
        </form>

        <button v-else-if="lesson.id === 'effects'" type="button" class="demo-motion">Проверь эффект <span aria-hidden="true">↗</span></button>
      </div>

      <div v-if="lesson.id === 'box'" class="box-legend" aria-label="Цвета блочной модели">
        <span><i class="legend-margin"></i> Margin</span>
        <span><i class="legend-border"></i> Border</span>
        <span><i class="legend-padding"></i> Padding</span>
        <span><i class="legend-content"></i> Content</span>
      </div>
    </div>

    <div class="controls-pane">
      <label
        v-for="control in lesson.controls"
        :key="control.name"
        class="control"
        :class="{ 'control--box': boxHints[control.name] }"
        @pointerenter="hoveredControl = boxHints[control.name] ? control.name : ''"
        @pointerleave="hoveredControl = ''"
      >
        <span class="control-label">
          {{ control.label }}
          <span v-if="!control.options" class="control-value">{{ values[control.name] }}{{ control.unit }}</span>
        </span>
        <select v-if="control.options" v-model="values[control.name]">
          <option v-for="option in control.options" :key="option.value ?? option" :value="option.value ?? option">
            {{ option.label ?? option }}
          </option>
        </select>
        <input
          v-else
          v-model.number="values[control.name]"
          type="range"
          :min="control.min"
          :max="control.max"
          :step="control.step ?? 1"
          :aria-label="boxHints[control.name] ? control.label : undefined"
          :aria-describedby="boxHints[control.name] ? `box-tip-${control.name}` : undefined"
          @focus="focusedControl = boxHints[control.name] ? control.name : ''"
          @blur="focusedControl = ''"
          @keydown.esc="focusedControl = ''; hoveredControl = ''"
        />
        <span
          v-if="boxHints[control.name]"
          v-show="!diagramPart && controlPart === control.name"
          :id="`box-tip-${control.name}`"
          class="box-tooltip box-tooltip--control"
          role="tooltip"
        >{{ boxHints[control.name] }}</span>
      </label>
    </div>
  </div>

  <details class="code-details">
    <summary>Посмотреть код примера</summary>
    <pre><code>{{ lesson.code(values) }}</code></pre>
  </details>
</template>
