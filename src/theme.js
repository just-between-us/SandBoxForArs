const themeKey = 'fox-lab-theme'
const themeColors = { dark: '#111111', light: '#f7f7f7', fox: '#101110' }
export const themeChangeEvent = 'fox-lab-theme-change'

function readTheme() {
  try {
    const saved = localStorage.getItem(themeKey)
    if (Object.hasOwn(themeColors, saved)) return saved
  } catch {
    // Настройку можно применить даже без доступа к хранилищу.
  }
  return 'dark'
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColors[theme])
  window.dispatchEvent(new CustomEvent(themeChangeEvent, { detail: theme }))
}

export function setTheme(theme) {
  if (!Object.hasOwn(themeColors, theme)) return
  applyTheme(theme)
  try {
    localStorage.setItem(themeKey, theme)
  } catch {
    // Тема остаётся активной на текущей странице.
  }
}

export function initTheme(onChange) {
  function restore() {
    const theme = readTheme()
    applyTheme(theme)
    onChange?.(theme)
  }

  restore()
  window.addEventListener('storage', (event) => {
    if (event.storageArea === localStorage && (event.key === themeKey || event.key === null)) restore()
  })
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) restore()
  })
}
