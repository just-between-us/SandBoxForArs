import { CompletionContext } from '@codemirror/autocomplete'
import { syntaxTree } from '@codemirror/language'
import { Decoration, ViewPlugin, WidgetType, keymap } from '@codemirror/view'

function findSuggestion(state, source, language) {
  const { head, empty } = state.selection.main
  if (!empty) return null

  const tail = state.sliceDoc(head, state.doc.lineAt(head).to)
  if (/^[\w-]/.test(tail)) return null
  const result = source(new CompletionContext(state, head, false))
  if (!result?.options.length || (result.to ?? head) !== head || result.from === head) return null

  const prefix = state.sliceDoc(result.from, head).toLowerCase()
  let best
  for (const option of result.options) {
    if (!option.label.toLowerCase().startsWith(prefix)) continue
    if (language === 'css' && option.type === 'property' && !CSS.supports(option.label, 'initial')) continue
    let text = typeof option.apply === 'string' ? option.apply : option.label
    if (language === 'css' && option.type === 'property' && /^\s*:/.test(tail)) text = option.label
    if (!text.toLowerCase().startsWith(prefix) || text.length <= prefix.length) continue

    const boost = option.boost ?? 0
    if (!best || boost > best.boost || (boost === best.boost && text.length < best.length)) {
      best = { text: text.slice(prefix.length), length: text.length, boost }
    }
  }
  return best?.text ?? null
}

class SuggestionWidget extends WidgetType {
  constructor(text, accept) {
    super()
    this.text = text
    this.accept = accept
  }

  eq(other) {
    return this.text === other.text
  }

  toDOM(view) {
    const wrapper = document.createElement('span')
    wrapper.className = 'code-suggestion'
    const text = document.createElement('span')
    text.textContent = this.text
    text.setAttribute('aria-hidden', 'true')
    const button = document.createElement('button')
    button.className = 'code-suggestion-key'
    button.type = 'button'
    button.tabIndex = -1
    button.textContent = 'Tab'
    button.setAttribute('aria-label', `Принять подсказку «${this.text.trim()}»`)
    button.addEventListener('pointerdown', event => event.preventDefault())
    button.addEventListener('click', () => this.accept(view))
    wrapper.append(text, button)
    return wrapper
  }
}

export function inlineCompletion(source, language) {
  function accept(view) {
    const text = view.plugin(plugin)?.suggestion
    if (!text) return false
    const from = view.state.selection.main.head
    view.dispatch({
      changes: { from, insert: text },
      selection: { anchor: from + text.length },
      userEvent: 'input.complete',
    })
    view.focus()
    return true
  }

  const plugin = ViewPlugin.fromClass(class {
    constructor(view) {
      this.refresh(view)
    }

    update(update) {
      if (update.docChanged || update.selectionSet || update.focusChanged || syntaxTree(update.state) !== syntaxTree(update.startState)) {
        this.refresh(update.view)
      }
    }

    refresh(view) {
      this.suggestion = view.hasFocus && !view.composing ? findSuggestion(view.state, source, language) : null
      this.decorations = this.suggestion
        ? Decoration.set([Decoration.widget({ widget: new SuggestionWidget(this.suggestion, accept), side: 1 }).range(view.state.selection.main.head)])
        : Decoration.none
    }
  }, { decorations: value => value.decorations })

  return [plugin, keymap.of([{ key: 'Tab', run: accept }])]
}
