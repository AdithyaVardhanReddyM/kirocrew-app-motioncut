import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Two bundles the host lazy-imports: `dist/index.mjs` (the page, `ui.entry`) and
// `dist/panel.mjs` (the chat side-panel tab, `contributes.panelTabs[].entry`).
// Every host module is EXTERNAL: the dashboard's import map resolves these bare
// specifiers to its own instances, so React is never bundled twice.
export const HOST_MODULES = [
  'react',
  'react-dom',
  'react/jsx-runtime',
  '@kirocrew/app-sdk',
  '@kirocrew/app-sdk/ui',
]

// Each bundle is built on its own (`--mode panel` for the second), so each is one
// self-contained file with no shared chunk the host would have to fetch.
const ENTRIES: Record<string, string> = { index: 'src/index.tsx', panel: 'src/panel/index.tsx' }

export default defineConfig(({ mode }) => {
  const name = mode === 'panel' ? 'panel' : 'index'
  return {
  plugins: [react()],
  build: {
    lib: {
      entry: ENTRIES[name],
      formats: ['es' as const],
      fileName: () => `${name}.mjs`,
    },
    outDir: 'dist',
    emptyOutDir: name === 'index',
    // The CSS and the one font are imported `?inline` and injected at mount, so
    // the page ships its own styles and never relies on the host's Tailwind.
    assetsInlineLimit: 64 * 1024,
    // Committed (installs are a plain clone), so it stays readable for review.
    // CI rebuilds it and fails on a diff.
    minify: false,
    sourcemap: false,
    rollupOptions: {
      external: HOST_MODULES,
    },
  },
  }
})
