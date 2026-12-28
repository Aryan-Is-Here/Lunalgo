import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // GitHub Pages serves the site from the repository's name.
  base: '/Lunalgo/',
  plugins: [react()],
  test: { include: ['tests/**/*.test.ts'] },
})
