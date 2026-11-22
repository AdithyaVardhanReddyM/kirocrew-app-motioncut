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

export const AGENTS = {
  guided: 'motioncut-director',
  quick: 'motioncut-quick',
  style: 'motioncut-stylist',
} as const

export type StartMode = keyof typeof AGENTS

const createChat = 'createChat' in sdk && typeof sdk.createChat === 'function' ? sdk.createChat : undefined

export function useStartChat() {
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
    // The agent's project_create ties the project to this chat (spec 02 stores
    // chat.slotKey in project.json), so the page sends no project request here.
    openChat({ slotKey })
  }, [openChat])
}

/** Open the project's own chat, or a new director chat when it has none yet. */
export function useOpenProjectChat() {
  const { openChat } = useChatLauncher()
  return useCallback((slotKey: string | undefined, message?: string) => {
    if (slotKey) openChat(message ? { slotKey, message } : { slotKey })
    else openChat(message ? { agent: AGENTS.guided, message, autoSend: false } : { agent: AGENTS.guided })
  }, [openChat])
}

/**
 * The stylist chat for a style draft (spec 06): reuse the draft's chat, or start
 * one, store its key on the draft, and open it with the draft id in the first message.
 */
export function useOpenDraftChat(setChat: (draftId: string, slotKey: string, agent: string) => Promise<unknown>) {
  const { openChat } = useChatLauncher()
  return useCallback(async (draftId: string, slotKey: string | undefined, title: string) => {
    const agent = AGENTS.style
    if (slotKey) {
      openChat({ slotKey })
      return
    }
    const message = `Help me tune the style draft ${draftId}. Look at the measured video and the sample, then suggest changes.`
    const made = createChat ? await createChat({ agent, title }) : undefined
    const key = (made && (made.slotKey ?? made.key)) || undefined
    if (!key) {
      openChat({ agent, message, autoSend: false })
      return
    }
    await setChat(draftId, key, agent)
    openChat({ slotKey: key, message, autoSend: false })
  }, [openChat, setChat])
}
