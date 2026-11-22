/**
 * The page bundle (`dist/index.mjs`). AppHost lazy-imports it and renders the
 * default export. The host's permission-scoped client becomes the transport for
 * every Motioncut call; it is set during render, before any child's first fetch.
 */

import { useAppApi } from '@kirocrew/app-sdk'
import App from './App'
import { setTransport } from './model/api'

export default function MotioncutPage() {
  setTransport(useAppApi())
  // shortcut: Settings → Voice and music is spec 04's screen; the row's link is a no-op until then.
  return <App />
}
