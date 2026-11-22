import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

// Local harness only (`npm run dev`): serves harness/index.html with a fake
// `@kirocrew/app-sdk` so the page can be opened and screenshotted outside Kiro
// Crew. Never part of `dist/`.
const here = (p: string) => fileURLToPath(new URL(p, import.meta.url))

// The editor's preview is real: project files come from the Desk Notes starter,
// and the player from an installed engine (MC_ENGINE, default the spike's).
const STARTER = here('../styles/desk-notes/starter')
const STYLE = here('../styles/desk-notes')
const SAMPLE = here('../samples/hello')
const ENGINE = process.env.MC_ENGINE ?? here('../../../motioncut-spike/engine')
const PLAYER: Record<string, string> = {
  'hyperframes-player.js': '@hyperframes/player/dist/hyperframes-player.global.js',
  'hyperframe.runtime.iife.js': '@hyperframes/core/dist/hyperframe.runtime.iife.js',
}
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4' }

// The same shim the app's file route adds (backend/editor_routes.py TIMELINES_SHIM).
const withTimelines = (html: string) => html.replace(/<head([^>]*)>/i, '<head$1><script>window.__timelines = window.__timelines || {};</script>')

function inside(root: string, rel: string): string | null {
  const p = normalize(join(root, decodeURIComponent(rel)))
  return p.startsWith(root + sep) && existsSync(p) && statSync(p).isFile() ? p : null
}

function projectFiles(): Plugin {
  return {
    name: 'motioncut-harness-files',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = (req.url ?? '').split('?')[0]
        let file: string | null = null
        const f = /^\/api\/apps\/motioncut\/projects\/[^/]+\/files\/(.+)$/.exec(url)
        if (f) file = inside(STARTER, f[1]) ?? inside(STYLE, f[1]) ?? inside(SAMPLE, f[1])
        const p = /^\/api\/apps\/motioncut\/player\/([\w.-]+)$/.exec(url)
        if (p && PLAYER[p[1]]) file = inside(join(ENGINE, 'node_modules'), PLAYER[p[1]])
        if (!f && !p) return next()
        if (!file) { res.statusCode = 404; res.end('not found'); return }
        res.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream')
        res.setHeader('Cache-Control', 'no-store')
        if (f && f[1] === 'index.html') { res.end(withTimelines(readFileSync(file, 'utf8'))); return }
        createReadStream(file).pipe(res)
      })
    },
  }
}

export default defineConfig({
  root: here('./harness'),
  plugins: [react(), projectFiles()],
  resolve: {
    alias: {
      '@kirocrew/app-sdk': here('./harness/fakeSdk.tsx'),
    },
  },
  server: { port: 5178, strictPort: true, fs: { allow: [here('..')] } },
})
