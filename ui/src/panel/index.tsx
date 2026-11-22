/**
 * The chat side-panel tab bundle (`dist/panel.mjs`). Spec 07 fills it with this
 * chat's preview, scene list, notes and Render; until then it shows the empty
 * state, on the same parts and theme as the page.
 */

import { useAppApi } from '@kirocrew/app-sdk'
import { setTransport } from '../model/api'
import { EmptyState } from '../parts'
import { ensureStyles, useMcTheme } from '../theme/useMcTheme'

export default function MotioncutPanel() {
  setTransport(useAppApi())
  ensureStyles()
  const mode = useMcTheme()
  return (
    <div className="mc panel-tab" data-theme={mode}>
      <EmptyState title="No video in this chat yet" text="Start one from Motioncut. Its preview and scenes show up here." />
    </div>
  )
}
