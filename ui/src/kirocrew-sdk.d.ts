/**
 * Types for the host module this bundle imports. It is not on npm: the dashboard's
 * import map serves it at runtime, so only the names Motioncut uses are declared,
 * with the shapes in the host's `kirocrew-app-sdk.d.ts`.
 *
 * `createChat` is documented in the App Kit's api-reference but is not in every
 * host's module. A NAMED import of a missing export fails the whole bundle at link
 * time, so it is read off a namespace import in `src/host.ts`, behind a check.
 */

declare module '@kirocrew/app-sdk' {
  export interface AppApi {
    raw(path: string, init?: RequestInit): Promise<Response>
  }

  export interface AppTheme {
    /** Typed 'dark' | 'light' by the host, but really `<html data-theme>`, e.g. `kiro-dark`. Read through `modeOf`. */
    mode: string
    accent: string
    colorTheme: string
  }

  export interface AppInfo {
    name: string
    version: string
    active?: boolean
    session?: { sessionKey: string }
  }

  export interface ChatLaunchOptions {
    agent?: string
    message?: string
    slotKey?: string
    autoSend?: boolean
    memoryMode?: 'persistent' | 'incognito' | 'temporary'
    sessionFolder?: false
  }

  export interface CreateChatOptions {
    slotKey?: string
    agent?: string
    title?: string
  }

  export function useAppApi(): AppApi
  export function useTheme(): AppTheme
  export function useAppInfo(): AppInfo
  export function useChatLauncher(): { openChat: (opts?: ChatLaunchOptions) => void }

  /** Not in every host: read through `src/host.ts` only. */
  export const createChat: ((opts: CreateChatOptions) => Promise<{ slotKey?: string; key?: string } | void>) | undefined
}
