import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  build: {
    rolldownOptions: {
      input: [
        resolve(import.meta.dirname, 'index.html'),
        resolve(import.meta.dirname, 'playground.html'),
        resolve(import.meta.dirname, 'settings.html'),
      ],
      output: {
        codeSplitting: {
          groups: [{ name: 'editor-parsers', test: /node_modules[\\/]@lezer[\\/]/ }],
        },
      },
    },
  },
})
