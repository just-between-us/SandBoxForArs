import { createApp } from 'vue'
import Playground from './Playground.vue'
import { initTheme } from './theme.js'
import './styles.css'

initTheme()
createApp(Playground).mount('#playground')
