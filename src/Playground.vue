<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import CodeEditor from './CodeEditor.vue'
import { themeChangeEvent } from './theme.js'

const props = defineProps({
  starter: Object,
  storageKey: { type: String, default: 'fox-lab-playground' },
  previewTitle: { type: String, default: 'Результат песочницы' },
  inspectSelector: String,
})
const emit = defineEmits(['preview-inspected'])

const starter = props.starter ?? {
  html: `<article class="card">\n  <h1>Привет, Арсений!</h1>\n  <p>Здесь можно собрать свою карточку.</p>\n</article>`,
  css: `.card {\n  padding: 24px;\n  border: 1px solid #ff9657;\n  border-radius: 16px;\n  background: #241b16;\n  color: #fff5e9;\n}\n\n.card h1 {\n  color: #ff9657;\n}`,
}

const { storageKey } = props

function readDraft() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    return {
      html: typeof saved?.html === 'string' ? saved.html : starter.html,
      css: typeof saved?.css === 'string' ? saved.css : starter.css,
    }
  } catch {
    // Если браузер закрыл доступ к хранилищу, редакторы всё равно работают.
  }
}

const savedDraft = readDraft() ?? starter
const html = ref(savedDraft.html)
const css = ref(savedDraft.css)
const theme = ref(document.documentElement.dataset.theme)
const previewFrame = ref(null)
let previewObserver

function restoreDraft() {
  const saved = readDraft()
  if (saved) {
    html.value = saved.html
    css.value = saved.css
  }
}

function restoreOnStorageChange(event) {
  if (event.storageArea === localStorage && (event.key === storageKey || event.key === null)) {
    restoreDraft()
  }
}

function updateTheme(event) {
  theme.value = event.detail
}

function inspectPreview() {
  if (!props.inspectSelector) return
  const previewDocument = previewFrame.value?.contentDocument
  if (previewDocument?.URL === 'about:srcdoc') {
    emit('preview-inspected', previewDocument.querySelector(props.inspectSelector))
  }
}

onMounted(() => {
  window.addEventListener('pageshow', restoreDraft)
  window.addEventListener('storage', restoreOnStorageChange)
  window.addEventListener(themeChangeEvent, updateTheme)
  if (props.inspectSelector) {
    previewObserver = new ResizeObserver(inspectPreview)
    previewObserver.observe(previewFrame.value)
  }
})

onUnmounted(() => {
  window.removeEventListener('pageshow', restoreDraft)
  window.removeEventListener('storage', restoreOnStorageChange)
  window.removeEventListener(themeChangeEvent, updateTheme)
  previewObserver?.disconnect()
})

watch([html, css], ([nextHtml, nextCss]) => {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ html: nextHtml, css: nextCss }))
  } catch {
    // Черновик остаётся в памяти страницы.
  }
})

const preview = computed(() => {
  const safeCss = css.value.replace(/<\/style/gi, '<\\/style')
  const light = theme.value === 'light'
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none'">
  <style>
    body { margin: 16px; background: ${light ? '#fafafa' : '#141414'}; color: ${light ? '#1b1b1b' : '#f4f4f4'}; font: 16px/1.5 system-ui, sans-serif; }
    ${safeCss}
  </style>
</head>
<body>${props.inspectSelector ? starter.html : html.value}</body>
</html>`
})

function reset() {
  html.value = starter.html
  css.value = starter.css
}
</script>

<template>
  <div class="playground">
    <div class="editors">
      <CodeEditor v-model="css" language="css" />
      <section v-if="inspectSelector" class="editor editor--html" aria-label="HTML примера">
        <div class="pane-bar"><span class="pane-label">HTML примера</span></div>
        <pre class="practice-markup"><code>{{ starter.html }}</code></pre>
      </section>
      <CodeEditor v-else v-model="html" language="html" />
    </div>
    <div class="playground-preview">
      <div class="pane-bar">
        <span class="pane-label"><span class="live-dot" aria-hidden="true"></span> Предпросмотр</span>
        <button class="text-button" type="button" @click="reset">Вернуть пример</button>
      </div>
      <!-- В проверяемом упражнении HTML задан уроком, а скрипты по-прежнему заблокированы. -->
      <iframe ref="previewFrame" :title="previewTitle" :sandbox="inspectSelector ? 'allow-same-origin' : ''" :srcdoc="preview" @load="inspectPreview"></iframe>
    </div>
  </div>
</template>

<style scoped>
.practice-markup { margin: 0; min-height: 0; padding: 12px; overflow: auto; color: var(--muted); font: 13px/1.55 var(--mono); }
</style>
