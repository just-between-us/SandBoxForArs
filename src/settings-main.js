import { initTheme, setTheme } from './theme.js'
import './styles.css'

const themeForm = document.querySelector('#theme-settings')

initTheme((theme) => {
  themeForm.elements.theme.value = theme
})

themeForm.addEventListener('change', () => setTheme(themeForm.elements.theme.value))
themeForm.querySelector('fieldset').disabled = false
