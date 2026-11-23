import { useTheme } from '@kirocrew/app-sdk'
import css from './app.css?inline'
import { modeOf, tokenCss, type Mode } from './tokens'

const STYLE_ID = 'motioncut-css'

/** Put the app's own CSS in the document once (both bundles share the id). */
export function ensureStyles(): void {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return
  const el = document.createElement('style')
  el.id = STYLE_ID
  el.textContent = tokenCss() + css
  document.head.appendChild(el)
}

/** The host's light or dark mode; the root writes it as `data-theme`. */
export function useMcTheme(): Mode {
  // useTheme() re-renders on every <html> attribute change, so data-mode stays current too.
  const theme = useTheme()
  const dataMode = typeof document !== 'undefined' ? document.documentElement.dataset.mode : undefined
  return modeOf(dataMode || theme?.mode)
}
