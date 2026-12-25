import { ensureSyntaxTree, syntaxTree } from '@codemirror/language'
import { readDeclaration } from './css-declarations.js'

const optionalEndTags = new Set('html head body li dt dd p rt rp optgroup option colgroup thead tbody tfoot tr td th'.split(' '))
const descriptorRules = new Set('@font-face @font-palette-values @counter-style @property @color-profile @page @view-transition'.split(' '))

export function findDiagnostics(state, language) {
  const read = (from, to) => state.sliceDoc(from, to)
  const diagnostics = []
  const reported = new Set()
  const tree = ensureSyntaxTree(state, state.doc.length, 25) ?? syntaxTree(state)
  const parsedToEnd = tree.length === state.doc.length

  function report(from, to, message) {
    if (from === to && from > 0) {
      const nearby = read(Math.max(0, from - 64), from)
      to -= nearby.length - nearby.trimEnd().length
      from = Math.max(0, to - 1)
    }
    const key = `${from}:${to}`
    if (reported.has(key)) return
    reported.add(key)
    diagnostics.push({ from, to, severity: 'error', message })
  }

  function checkHtml(node) {
    if (node.name === 'MismatchedCloseTag' || node.name === 'IncompleteCloseTag') {
      report(node.from, node.to, 'Закрывающий тег не совпадает с открытым или не завершён.')
    }
    if (node.name !== 'Element') return

    const open = node.getChild('OpenTag')
    const tag = open?.getChild('TagName')
    if (!tag || !open.getChild('EndTag') || node.getChild('CloseTag')) return
    if (!parsedToEnd && node.to === tree.length) return
    const name = read(tag.from, tag.to)
    if (!optionalEndTags.has(name.toLowerCase())) {
      report(tag.from, tag.to, `Добавь закрывающий тег </${name}>.`)
    }
  }

  function checkCss(node) {
    if (node.name !== 'Declaration') return
    const declaration = readDeclaration(node, read)
    if (!declaration) return
    const { name, value, from, to } = declaration
    if (name.startsWith('--')) return
    const property = node.getChild('PropertyName')
    if (!value) {
      report(property.from, node.to, `Укажи значение свойства ${name}.`)
      return
    }
    for (let parent = node.parent; parent; parent = parent.parent) {
      if (parent.name !== 'AtRule') continue
      const keyword = parent.getChild('AtKeyword')
      if (keyword && descriptorRules.has(read(keyword.from, keyword.to).toLowerCase())) return
    }
    if (!CSS.supports(name, 'initial')) {
      report(property.from, property.to, `Браузер не распознаёт CSS-свойство «${name}».`)
    } else if (!CSS.supports(name, value)) {
      report(from, to, `Значение «${value}» не подходит для ${name}.`)
    }
  }

  tree.iterate({
    enter({ type, node, from, to }) {
      if (type.isError) {
        const context = node.parent
        if (language === 'css' && context?.name === 'CallLiteral' && CSS.supports('background-image', read(context.from, context.to))) return
        report(from, to, language === 'css'
          ? 'Проверь двоеточие, точку с запятой или скобки рядом с этим местом.'
          : 'Проверь скобки тега, кавычки атрибутов и закрывающие теги.')
      } else if (language === 'css') {
        checkCss(node)
      } else {
        checkHtml(node)
      }
    },
  })

  return diagnostics
}
