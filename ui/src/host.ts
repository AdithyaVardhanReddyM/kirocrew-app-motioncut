/**
 * Starting and opening chats.
 *
 * Specs 02 and 03 want a known chat key per project: `createChat({ slotKey, agent,
 * title })`, then `openChat({ slotKey })`. `createChat` is not in every host's
 * module, and a NAMED import of a missing export breaks the whole bundle at link
 * time, so it is read off a namespace import. Without it the page falls back to
 * `openChat({ agent })`, which starts the chat but returns no key.
 */

import * as sdk from '@kirocrew/app-sdk'
import { useChatLauncher } from '@kirocrew/app-sdk'
import { useCallback } from 'react'
import { projects } from './model/api'

export const AGENTS = {
  guided: 'motioncut-director',
  quick: 'motioncut-quick',
  style: 'motioncut-stylist',
} as const

export type StartMode = keyof typeof AGENTS

const createChat = 'createChat' in sdk && typeof sdk.createChat === 'function' ? sdk.createChat : undefined

export function useStartChat(demo: boolean) {
  const { openChat } = useChatLauncher()
  return useCallback(async (mode: StartMode, title: string) => {
    const agent = AGENTS[mode]
    if (!createChat) {
      openChat({ agent })
      return
    }
    const made = await createChat({ agent, title })
    const slotKey = (made && (made.slotKey ?? made.key)) || undefined
    if (!slotKey) {
      openChat({ agent })
      return
    }
    // shortcut: a refused link still opens the chat; the project shows up once
    // the agent creates it. Upgrade when spec 02's POST /projects lands.
    await projects.link(demo, { mode, slotKey, title }).catch(() => undefined)
    openChat({ slotKey })
  }, [demo, openChat])
}

/** Open the project's own chat, or a new director chat when it has none yet. */
export function useOpenProjectChat() {
  const { openChat } = useChatLauncher()
  return useCallback((slotKey: string | undefined, message?: string) => {
    if (slotKey) openChat(message ? { slotKey, message } : { slotKey })
    else openChat(message ? { agent: AGENTS.guided, message, autoSend: false } : { agent: AGENTS.guided })
  }, [openChat])
}
