import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  worker: {
    format: 'es',
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          fabric: ['fabric'],
          vendor: ['react', 'react-dom', 'react-router-dom', 'zustand'],
          ui: ['@radix-ui/react-slot', '@radix-ui/react-tabs', '@radix-ui/react-slider', '@radix-ui/react-select', '@radix-ui/react-progress'],
        },
      },
    },
  },
})
