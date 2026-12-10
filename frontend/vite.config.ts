import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const proxy = { '/api': 'http://127.0.0.1:8080' }

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    proxy,
    fs: {
      allow: ['..'],
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('vue') || id.includes('pinia')) return 'vendor-vue'
            return 'vendor'
          }
          if (id.includes('/src/data/syntaxTopics')) return 'data-syntax'
          if (id.includes('/src/data/projectFiles')) return 'data-sources'
          if (
            id.includes('/src/data/curriculum') ||
            id.includes('/src/data/engineeringTopics') ||
            id.includes('/src/data/stackComparisons') ||
            id.includes('/src/data/cheatsheetData') ||
            id.includes('/src/data/playgroundPresets')
          ) {
            return 'data-learning'
          }
          return undefined
        },
      },
    },
  },
  preview: { proxy },
})
