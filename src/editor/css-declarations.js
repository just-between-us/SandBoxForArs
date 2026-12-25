import { cssLanguage } from '@codemirror/lang-css'
import { syntaxTree } from '@codemirror/language'

const declarationsParser = cssLanguage.parser.configure({ top: 'Styles' })
const defaultColor = '#808080'
let colorContext

export function readDeclaration(node, text, offset = 0) {
  const property = node.getChild('PropertyName')
  const colon = node.getChild(':')
  if (!property || !colon) return null

  const name = text(property.from + offset, property.to + offset)
  let start = colon.to + offset
  let last = node.getChild('Important')?.prevSibling ?? node.lastChild
  for (let comment = colon.nextSibling; comment?.name === 'Comment'; comment = comment.nextSibling) {
    start = comment.to + offset
  }
  while (last?.name === 'Comment') last = last.prevSibling
  const end = Math.max(start, (last?.to ?? colon.to) + offset)
  const raw = text(start, end)
  const from = start + raw.length - raw.trimStart().length
  const to = Math.max(from, start + raw.trimEnd().length)

  return { name, value: raw.trim(), from, to, needsSpace: from === start }
}

function hexColor(value) {
  if (!CSS.supports('color', value)) return defaultColor
  colorContext ??= document.createElement('canvas').getContext('2d')
  if (!colorContext) return defaultColor

  colorContext.fillStyle = defaultColor
  colorContext.fillStyle = value
  const color = colorContext.fillStyle
  if (/^#[\da-f]{6}$/i.test(color)) return color

  const rgba = /^rgba\((\d+),\s*(\d+),\s*(\d+),/.exec(color)
  return rgba ? '#' + rgba.slice(1).map(channel => Number(channel).toString(16).padStart(2, '0')).join('') : defaultColor
}

export function colorAtCursor(state) {
  const { head } = state.selection.main
  const { from, to, text } = state.doc.lineAt(head)
  const tree = syntaxTree(state)
  const read = (start, end) => state.sliceDoc(start, end)
  let nearest
  let nearestDistance = Infinity

  function consider(node, offset = 0) {
    const target = readDeclaration(node, read, offset)
    if (!target || !CSS.supports(target.name, defaultColor)) return
    const singleColor = /(?:^|-)color$|^(?:fill|stroke)$/i.test(target.name)
    if (!singleColor && target.value && !CSS.supports('color', target.value)) return

    const distance = Math.max(node.from + offset - head, head - node.to - offset, 0)
    if (distance < nearestDistance) {
      nearest = target
      nearestDistance = distance
    }
  }

  tree.iterate({
    from,
    to,
    enter({ name, node }) {
      if (name === 'Declaration' && node.from >= from && node.from < to) consider(node)
    },
  })

  // Подсказываем цвет и для отдельной строки, пока правило ещё не обёрнуто в селектор.
  if (!nearest && /^\s*[a-z][\w-]*\s*:/i.test(text)) {
    const current = tree.resolveInner(from + text.search(/\S/), 1)
    if (!/Comment|StringLiteral/.test(current.name)) {
      const declaration = declarationsParser.parse(text).topNode.getChild('Declaration')
      if (declaration) consider(declaration, from)
    }
  }

  if (!nearest) return null
  if (!nearest.value && nearest.needsSpace) {
    const gap = /^[ \t]+/.exec(read(nearest.from, state.doc.lineAt(nearest.from).to))?.[0]
    if (gap) {
      nearest.from += gap.length
      nearest.to = nearest.from
      nearest.needsSpace = false
    }
  }
  return { ...nearest, color: hexColor(nearest.value) }
}
