import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// GitHub Pages serves the site from the repository's name, spelled the same way.
// The publishing workflow says what that is, so renaming the repository is enough.
const name = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? 'lunalgo'

export default defineConfig({
  base: `/${name}/`,
  // Read by scripts/pages.mjs, which then removes it.
  build: { manifest: 'manifest.json' },
  plugins: [react()],
  // Compiling samples and drawing every step are heavy. Leave room for other programs, and time if they need it.
  test: { include: ['tests/**/*.test.ts'], testTimeout: 90_000, maxWorkers: '50%', maxConcurrency: 3 },
})
