import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // GitHub Pages serves the site from the repository's name.
  base: '/Lunalgo/',
  plugins: [react()],
  // Compiling samples slows down whatever runs beside it.
  test: { include: ['tests/**/*.test.ts'], testTimeout: 30_000 },
})
