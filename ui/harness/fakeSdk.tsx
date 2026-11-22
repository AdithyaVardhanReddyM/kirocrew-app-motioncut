/**
 * A stand-in for the host's `@kirocrew/app-sdk`, for the local harness only.
 * Theme comes from `?t=dark`; chat launches are logged, not opened.
 */

import { useSyncExternalStore } from 'react'

export interface AppApi { raw(path: string, init?: RequestInit): Promise<Response> }

let mode: 'light' | 'dark' = new URLSearchParams(location.search).get('t') === 'dark' ? 'dark' : 'light'
const subs = new Set<() => void>()
export function setHarnessTheme(next: 'light' | 'dark'): void {
  mode = next
  subs.forEach((f) => f())
}

const theme = { light: { mode: 'light', accent: '#8E48FF', colorTheme: 'default' }, dark: { mode: 'dark', accent: '#9F63FF', colorTheme: 'default' } } as const

export function useTheme() {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => theme[mode])
}

const api: AppApi = {
  async raw(path) {
    throw Object.assign(new Error('harness'), { status: 404, body: `no route ${path}` })
  },
}
export function useAppApi(): AppApi { return api }
const panelTab = new URLSearchParams(location.search).get('s') === 'panel'
export function useAppInfo() {
  return { name: 'motioncut', version: '0.0.1', active: true, ...(panelTab ? { session: { sessionKey: 'chat-harness-1' } } : {}) }
}
export function useChatLauncher() {
  return { openChat: (opts?: unknown) => console.info('[harness] openChat', opts) }
}
