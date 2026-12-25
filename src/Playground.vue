<script setup>
import { computed, ref, watch } from 'vue'

const starter = {
  html: `<article class="card">\n  <h1>Привет, Арсений!</h1>\n  <p>Здесь можно собрать свою карточку.</p>\n</article>`,
  css: `.card {\n  padding: 24px;\n  border: 1px solid #ff9657;\n  border-radius: 16px;\n  background: #241b16;\n  color: #fff5e9;\n}\n\n.card h1 {\n  color: #ff9657;\n}`,
}

const storageKey = 'fox-lab-playground'
let savedDraft

try {
  savedDraft = JSON.parse(localStorage.getItem(storageKey))
} catch {
  // Если браузер закрыл доступ к хранилищу, редакторы всё равно работают.
}

const html = ref(typeof savedDraft?.html === 'string' ? savedDraft.html : starter.html)
const css = ref(typeof savedDraft?.css === 'string' ? savedDraft.css : starter.css)

watch([html, css], ([nextHtml, nextCss]) => {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ html: nextHtml, css: nextCss }))
  } catch {
    // Черновик остаётся в памяти страницы.
  }
})

const preview = computed(() => {
  const safeCss = css.value.replace(/<\/style/gi, '<\\/style')
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none'">
  <style>
    body { margin: 16px; color: #f3efea; font: 16px/1.5 system-ui, sans-serif; }
    ${safeCss}
  </style>
</head>
<body>${html.value}</body>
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
      <label class="editor">
        <span class="pane-bar pane-label">CSS</span>
        <textarea v-model="css" rows="11" spellcheck="false" autocomplete="off" autocapitalize="off" />
      </label>
      <label class="editor">
        <span class="pane-bar pane-label">HTML</span>
        <textarea v-model="html" rows="6" spellcheck="false" autocomplete="off" autocapitalize="off" />
      </label>
    </div>
    <div class="playground-preview">
      <div class="pane-bar">
        <span class="pane-label"><span class="live-dot" aria-hidden="true"></span> Предпросмотр</span>
        <button class="text-button" type="button" @click="reset">Вернуть пример</button>
      </div>
      <iframe title="Результат песочницы" sandbox="" :srcdoc="preview"></iframe>
    </div>
  </div>
</template>
