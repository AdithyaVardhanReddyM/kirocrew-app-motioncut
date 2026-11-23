/**
 * The chat side-panel tab bundle (`dist/panel.mjs`): this chat's video (spec 07),
 * on the same parts and theme as the page.
 */

import { useAppApi, useAppInfo, useChatLauncher } from '@kirocrew/app-sdk'
import { setTransport } from '../model/api'
import { ensureStyles, useMcTheme } from '../theme/useMcTheme'
import { VideoTab } from './VideoTab'

export default function MotioncutPanel() {
  setTransport(useAppApi())
  ensureStyles()
  const mode = useMcTheme()
  const info = useAppInfo()
  const { openChat } = useChatLauncher()
  const key = info.session?.sessionKey
  // No session means a routed page, not a panel tab: the tab body stays hidden.
  if (!key) return null
  return (
    <div className="mc panel-tab" data-theme={mode}>
      <VideoTab sessionKey={key} active={info.active}
        onStart={() => openChat({ slotKey: key, message: 'Make a short explainer video about ', autoSend: false })}
        onSend={(message) => openChat({ slotKey: key, message })} />
    </div>
  )
}
