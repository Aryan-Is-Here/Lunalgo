import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // GitHub Pages serves the site from the repository's name.
  base: '/Lunalgo/',
  plugins: [react()],
  // Compiling samples and drawing every step are heavy. Leave room for other programs, and time if they need it.
  test: { include: ['tests/**/*.test.ts'], testTimeout: 90_000, maxWorkers: '50%', maxConcurrency: 3 },
})
