<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { history, historyKeymap, defaultKeymap } from '@codemirror/commands'
import { css, cssCompletionSource } from '@codemirror/lang-css'
import { html, htmlCompletionSource } from '@codemirror/lang-html'
import { HighlightStyle, bracketMatching, indentOnInput, syntaxHighlighting, syntaxTree } from '@codemirror/language'
import { diagnosticCount, lintGutter, linter, openLintPanel } from '@codemirror/lint'
import { EditorState, Transaction } from '@codemirror/state'
import { EditorView, drawSelection, highlightActiveLine, keymap, lineNumbers } from '@codemirror/view'
import { tags } from '@lezer/highlight'
import { colorAtCursor } from './editor/css-declarations.js'
import { findDiagnostics } from './editor/diagnostics.js'
import { inlineCompletion } from './editor/completion.js'
import './editor.css'

const props = defineProps({ language: { type: String, required: true } })
const model = defineModel({ type: String, required: true })
const surface = ref(null)
const errorCount = ref(0)
const colorTarget = ref(null)
const isCss = props.language === 'css'
const languageLabel = isCss ? 'CSS' : 'HTML'
let view

const syntaxColors = HighlightStyle.define([
  { tag: [tags.tagName, tags.keyword, tags.definitionKeyword, tags.className], class: 'syntax-strong' },
  { tag: [tags.propertyName, tags.attributeName, tags.variableName], class: 'syntax-name' },
  { tag: [tags.string, tags.number, tags.color, tags.literal], class: 'syntax-value' },
  { tag: [tags.comment, tags.punctuation], class: 'syntax-muted' },
  { tag: tags.comment, class: 'syntax-comment' },
])

function updateEditor(update) {
  if (update.docChanged) {
    const text = update.state.doc.toString()
    if (text !== model.value) model.value = text
  }
  errorCount.value = diagnosticCount(update.state)
  if (isCss && (update.docChanged || update.selectionSet || syntaxTree(update.state) !== syntaxTree(update.startState))) {
    colorTarget.value = colorAtCursor(update.state)
  }
}

onMounted(() => {
  const language = isCss ? css() : html()
  const completion = isCss ? cssCompletionSource : htmlCompletionSource
  view = new EditorView({
    parent: surface.value,
    state: EditorState.create({
      doc: model.value,
      extensions: [
        language,
        history(),
        lineNumbers(),
        drawSelection(),
        indentOnInput(),
        bracketMatching(),
        highlightActiveLine(),
        EditorView.lineWrapping,
        syntaxHighlighting(syntaxColors),
        inlineCompletion(completion, props.language),
        linter(({ state }) => findDiagnostics(state, props.language), { delay: 300 }),
        lintGutter(),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        EditorState.phrases.of({ Diagnostics: 'Ошибки', 'No diagnostics': 'Ошибок нет', close: 'Закрыть' }),
        EditorView.contentAttributes.of({ 'aria-label': languageLabel, 'aria-multiline': 'true', spellcheck: 'false', autocapitalize: 'off' }),
        EditorView.updateListener.of(updateEditor),
      ],
    }),
  })
  if (isCss) colorTarget.value = colorAtCursor(view.state)
})

onUnmounted(() => view?.destroy())

watch(model, (text) => {
  if (!view || view.state.doc.toString() === text) return
  const { anchor, head } = view.state.selection.main
  view.dispatch({
    changes: { from: 0, to: view.state.doc.length, insert: text },
    selection: { anchor: Math.min(anchor, text.length), head: Math.min(head, text.length) },
    annotations: Transaction.addToHistory.of(false),
  })
})

function applyColor(event) {
  if (!view || !colorTarget.value) return
  const { from, to, needsSpace } = colorTarget.value
  const insert = `${needsSpace ? ' ' : ''}${event.target.value}`
  view.dispatch({ changes: { from, to, insert }, selection: { anchor: from + insert.length }, userEvent: 'input.color' })
}

function showErrors() {
  if (view) openLintPanel(view)
}
</script>

<template>
  <section class="editor" :class="`editor--${language}`" :aria-label="`Редактор ${languageLabel}`">
    <div class="pane-bar editor-bar">
      <span class="pane-label">{{ languageLabel }}</span>
      <div class="editor-tools">
        <button v-if="errorCount" type="button" class="text-button editor-errors" @click="showErrors">
          Ошибки · {{ errorCount }}
        </button>
        <label v-if="colorTarget" class="color-tool">
          <span class="color-tool-swatch" :style="{ background: colorTarget.color }" aria-hidden="true"></span>
          <span>Выбрать цвет</span>
          <input type="color" :value="colorTarget.color" aria-label="Выбрать цвет в CSS" @input="applyColor" />
        </label>
      </div>
    </div>
    <div ref="surface" class="editor-surface"></div>
  </section>
</template>
