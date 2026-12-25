'use client'

import { useSyncExternalStore } from 'react'
import { colorsOf, MAX_COLORS, type Color, type Studio } from '@/lib/studio'

const KEY = 'daylight-room:colors'
const none: string[] = []
const listeners = new Set<() => void>()
// 저장을 막은 창에서도 예약까지 이어지게 이 창에만 기억해 둔다.
let ids: string[] | null = null

function read(): string[] {
  if (ids) return ids
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    ids = Array.isArray(kept) ? kept.filter((id) => typeof id === 'string') : none
  } catch {
    ids = none
  }
  return ids
}
function write(next: string[]) {
  ids = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // 저장이 막혀 있으면 이 창에서만 기억한다.
  }
  for (const listener of listeners) listener()
}
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** 예약에 담은 색. 화면을 옮겨도 남고 이 브라우저 밖으로는 예약할 때만 나간다. */
export function useTray(studio: Studio) {
  const colors = colorsOf(studio, useSyncExternalStore(subscribe, read, () => none))
  const has = ({ id }: Color) => colors.some((color) => color.id === id)
  return {
    colors,
    full: colors.length >= MAX_COLORS,
    has,
    toggle(color: Color) {
      const others = colors.filter(({ id }) => id !== color.id).map(({ id }) => id)
      if (has(color)) write(others)
      else if (others.length < MAX_COLORS) write([...others, color.id])
    },
    clear: () => write(none),
  }
}
export type Tray = ReturnType<typeof useTray>
