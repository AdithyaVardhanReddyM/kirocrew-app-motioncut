import { defineConfig } from 'vitest/config'

// Node environment only: the guard tests read source files; no DOM is needed.
export default defineConfig({
  test: { include: ['tests/**/*.test.ts'], environment: 'node' },
})
