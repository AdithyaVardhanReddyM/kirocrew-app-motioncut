import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

// Local harness only (`npm run dev`): serves harness/index.html with a fake
// `@kirocrew/app-sdk` so the page can be opened and screenshotted outside Kiro
// Crew. Never part of `dist/`.
const here = (p: string) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  root: here('./harness'),
  plugins: [react()],
  resolve: {
    alias: {
      '@kirocrew/app-sdk': here('./harness/fakeSdk.tsx'),
    },
  },
  server: { port: 5178, strictPort: true },
})
