<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { springValue } from 'motion'
import { themeChangeEvent } from './theme.js'

const surface = ref(null)
const glyphs = '.:-=+*#%@'
let dispose

function sampleRing() {
  const ringSteps = 180
  const tubeSteps = 80
  const points = []

  for (let around = 0; around < ringSteps; around++) {
    const angle = around * 2 * Math.PI / ringSteps
    const cosAngle = Math.cos(angle)
    const sinAngle = Math.sin(angle)

    for (let across = 0; across < tubeSteps; across++) {
      const tube = across * 2 * Math.PI / tubeSteps
      const cosTube = Math.cos(tube)
      const sinTube = Math.sin(tube)
      const radius = 1.12 + .48 * cosTube

      points.push({
        x: radius * cosAngle,
        y: radius * sinAngle,
        z: .48 * sinTube,
        nx: cosTube * cosAngle,
        ny: cosTube * sinAngle,
        nz: sinTube,
      })
    }
  }

  return points
}

onMounted(() => {
  const canvas = surface.value
  const context = canvas.getContext('2d')
  if (!context) return

  const hero = canvas.parentElement
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const spring = { stiffness: 115, damping: 18, mass: .7 }
  const horizontal = springValue(0, spring)
  const vertical = springValue(0, spring)
  const points = sampleRing()
  let viewport
  let ink
  let frameId = 0

  function draw() {
    frameId = 0
    if (!viewport) return

    const { width, height, columns, rows, cellWidth, cellHeight, depth, characters } = viewport
    const narrow = width <= 700
    const centerX = narrow ? width * .72 : width / 2 + Math.min(width * .22, 320)
    const centerY = height * .51
    const scale = Math.min(height * .29, width * (narrow ? .27 : .21))
    const tiltX = .72 - vertical.get() * .37
    const tiltY = -.34 + horizontal.get() * .55
    const cosX = Math.cos(tiltX)
    const sinX = Math.sin(tiltX)
    const cosY = Math.cos(tiltY)
    const sinY = Math.sin(tiltY)

    depth.fill(-Infinity)
    characters.fill(0)

    // Проецируем поверхность на сетку и оставляем ближайший символ в каждой ячейке.
    for (const { x, y, z, nx, ny, nz } of points) {
      const turnedZ = y * sinX + z * cosX
      const px = x * cosY + turnedZ * sinY
      const py = y * cosX - z * sinX
      const pz = turnedZ * cosY - x * sinY
      const perspective = scale * 5 / (5 - pz)
      const column = Math.floor((centerX + px * perspective) / cellWidth)
      const row = Math.floor((centerY + py * perspective) / cellHeight)
      if (column < 0 || column >= columns || row < 0 || row >= rows) continue

      const cell = row * columns + column
      if (pz <= depth[cell]) continue
      depth[cell] = pz

      const normalZ = ny * sinX + nz * cosX
      const light = (nx * cosY + normalZ * sinY) * -.4
        + (ny * cosX - nz * sinX) * -.55
        + (normalZ * cosY - nx * sinY) * .7
      const brightness = Math.max(0, Math.min(1, .25 + light * .75))
      characters[cell] = 1 + Math.round(brightness * (glyphs.length - 1))
    }

    context.clearRect(0, 0, width, height)
    context.fillStyle = ink
    for (let cell = 0; cell < characters.length; cell++) {
      const level = characters[cell]
      if (!level) continue
      context.globalAlpha = .16 + .76 * level / glyphs.length
      context.fillText(glyphs[level - 1], (cell % columns + .5) * cellWidth, (Math.floor(cell / columns) + .5) * cellHeight)
    }
  }

  function scheduleDraw() {
    if (!frameId) frameId = requestAnimationFrame(draw)
  }

  function updateInk() {
    ink = getComputedStyle(canvas).color
    scheduleDraw()
  }

  function resize() {
    const { width, height } = hero.getBoundingClientRect()
    if (!width || !height) return
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
    const fontSize = width <= 700 ? 10 : 12
    const cellWidth = fontSize * .71
    const cellHeight = fontSize * 1.11
    const columns = Math.ceil(width / cellWidth)
    const rows = Math.ceil(height / cellHeight)

    canvas.width = Math.round(width * pixelRatio)
    canvas.height = Math.round(height * pixelRatio)
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    context.font = `${fontSize}px ${getComputedStyle(canvas).getPropertyValue('--mono').trim()}`
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    viewport = { width, height, columns, rows, cellWidth, cellHeight, depth: new Float32Array(columns * rows), characters: new Uint8Array(columns * rows) }
    updateInk()
  }

  function followPointer(event) {
    if (reduceMotion.matches || event.pointerType === 'touch') return
    const box = hero.getBoundingClientRect()
    horizontal.set(2 * (event.clientX - box.left) / box.width - 1)
    vertical.set(2 * (event.clientY - box.top) / box.height - 1)
  }

  function settle() {
    if (reduceMotion.matches) {
      horizontal.jump(0)
      vertical.jump(0)
    } else {
      horizontal.set(0)
      vertical.set(0)
    }
  }

  const observer = new ResizeObserver(resize)
  const stopX = horizontal.on('change', scheduleDraw)
  const stopY = vertical.on('change', scheduleDraw)
  observer.observe(hero)
  hero.addEventListener('pointermove', followPointer, { passive: true })
  hero.addEventListener('pointerleave', settle)
  reduceMotion.addEventListener('change', settle)
  window.addEventListener(themeChangeEvent, updateInk)
  resize()

  dispose = () => {
    observer.disconnect()
    hero.removeEventListener('pointermove', followPointer)
    hero.removeEventListener('pointerleave', settle)
    reduceMotion.removeEventListener('change', settle)
    window.removeEventListener(themeChangeEvent, updateInk)
    stopX()
    stopY()
    horizontal.destroy()
    vertical.destroy()
    cancelAnimationFrame(frameId)
  }
})

onUnmounted(() => dispose?.())
</script>

<template>
  <canvas ref="surface" class="hero-ascii" aria-hidden="true"></canvas>
</template>
