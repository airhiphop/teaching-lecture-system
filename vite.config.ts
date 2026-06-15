import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    host: '0.0.0.0',
    port: 7777,
    strictPort: true,
    proxy: {
      '/api': 'http://localhost:5555',
    },
  },
  preview: {
    host: '0.0.0.0',
    port: 7777,
  },
})
