/// <reference types="vitest/config" />
import { defineConfig, normalizePath } from 'vite'
import react from '@vitejs/plugin-react'

// Vite supplies the configuration file directory when loading this config.
declare const __dirname: string

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': normalizePath(`${__dirname}/src`),
    },
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
})
