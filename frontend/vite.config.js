import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/sui-loot-box-system/',
  define: {
    global: 'globalThis',
  },
})
