import { createApp } from 'vue'
import App from './App.vue'
import { initTheme } from './theme.js'
import './styles.css'
import './examples.css'

initTheme()
createApp(App).mount('#app')
