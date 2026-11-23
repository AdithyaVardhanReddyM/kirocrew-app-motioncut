import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

// Local harness only (`npm run dev`): serves harness/index.html with a fake
// `@kirocrew/app-sdk` so the page can be opened and screenshotted outside Kiro
// Crew. Never part of `dist/`.
const here = (p: string) => fileURLToPath(new URL(p, import.meta.url))

// The editor's preview is real: project files come from harness/project (a copy of
// an earlier built-in starter, kept so harness/project.json stays its timeline),
// and the player from an installed engine (MC_ENGINE, default the spike's).
const STARTER = here('./harness/project')
const SAMPLE = here('../samples/hello')
// Style drafts (ids "draft-…") preview the Paper Trail starter; their reference stills are frames of its sample.
const DRAFT = here('../styles/paper-trail/starter')
const DRAFT_STYLE = here('../styles/paper-trail')
const STILLS = here('./harness/stills')
// Built-in styles' gallery loops and posters (backend/style_routes.py serves the same files).
const STYLES = here('../styles')
const FONTS = here('../fonts')
// The app copies a style's font into the project's assets/fonts/ (styles_user.write_tokens).
const font = (rel: string) => { const m = /^assets\/fonts\/(([\w-]+)\.woff2)$/.exec(rel); return m ? inside(FONTS, `${m[2]}/${m[1]}`) : null }
const ENGINE = process.env.MC_ENGINE ?? here('../../motioncut-spike/engine')
const PLAYER: Record<string, string> = {
  'hyperframes-player.js': '@hyperframes/player/dist/hyperframes-player.global.js',
  'hyperframe.runtime.iife.js': '@hyperframes/core/dist/hyperframe.runtime.iife.js',
}
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.jpg': 'image/jpeg' }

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
        const f = /^\/api\/apps\/motioncut\/projects\/([^/]+)\/files\/(.+)$/.exec(url)?.slice(1)
        if (f && f[0].startsWith('draft-')) file = inside(DRAFT, f[1]) ?? inside(DRAFT_STYLE, f[1]) ?? font(f[1]) ?? inside(SAMPLE, f[1])
        else if (f) file = inside(STARTER, f[1]) ?? font(f[1]) ?? inside(SAMPLE, f[1]) ?? inside(STARTER, f[1].replace(/^assets\//, ''))
        const st = /^\/api\/apps\/motioncut\/styles\/learn\/[^/]+\/stills\/([\w.-]+)$/.exec(url)
        if (st) file = inside(STILLS, st[1])
        const sg = /^\/api\/apps\/motioncut\/styles\/([a-z0-9-]+)\/(sample\.mp4|thumb\.png)$/.exec(url)
        if (sg) file = inside(STYLES, `${sg[1]}/${sg[2]}`)
        // Render downloads (backend/editor_routes.py download_render): the fake renders have no files,
        // so every one answers a style's sample MP4, named the way the app names it.
        const dl = /^\/api\/apps\/motioncut\/projects\/([a-z0-9-]+)\/renders\/(\d{1,6})\/download$/.exec(url)
        if (dl) {
          file = inside(STYLES, 'moodboard/sample.mp4')
          if (file) res.setHeader('Content-Disposition', `attachment; filename="${dl[1]}-render-${dl[2].padStart(3, '0')}.mp4"`)
        }
        const p = /^\/api\/apps\/motioncut\/player\/([\w.-]+)$/.exec(url)
        if (p && PLAYER[p[1]]) file = inside(join(ENGINE, 'node_modules'), PLAYER[p[1]])
        if (!f && !p && !st && !sg && !dl) return next()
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
