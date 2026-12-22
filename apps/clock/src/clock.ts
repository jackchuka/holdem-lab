import type { Item, Level, Structure } from './structure'

export type ClockState = {
  structure: Structure
  elapsedMs: number
  anchorAt: number
  running: boolean
  revision: number
}

export type Position = {
  index: number
  item: Item
  levelNumber: number | null
  remainingMs: number
  next: { level: Level; levelNumber: number } | null
  untilBreakMs: number | null
  final: boolean
}

export const PREV_RESTART_MS = 3000

const MINUTE_MS = 60_000

const durationOf = (item: Item) => item.minutes * MINUTE_MS

function startOf(structure: Structure, index: number): number {
  let t = 0
  for (let i = 0; i < index; i++) t += durationOf(structure.levels[i])
  return t
}

export function newClock(structure: Structure): ClockState {
  return { structure, elapsedMs: 0, anchorAt: 0, running: false, revision: 1 }
}

export function elapsedAt(s: ClockState, now: number): number {
  return s.running ? s.elapsedMs + Math.max(0, now - s.anchorAt) : s.elapsedMs
}

export function positionAt(structure: Structure, elapsedMs: number): Position {
  const items = structure.levels
  const last = items.length - 1
  let index = last
  let start = startOf(structure, last)
  let acc = 0
  for (let i = 0; i <= last; i++) {
    const end = acc + durationOf(items[i])
    if (elapsedMs < end) {
      index = i
      start = acc
      break
    }
    acc = end
  }
  const item = items[index]
  const end = start + durationOf(item)
  const final = elapsedMs >= end && index === last

  let levelNumber: number | null = null
  let count = 0
  for (let i = 0; i <= index; i++) if (items[i].type === 'level') count++
  if (item.type === 'level') levelNumber = count

  let next: Position['next'] = null
  for (let i = index + 1; i < items.length; i++) {
    const it = items[i]
    if (it.type === 'level') {
      next = { level: it, levelNumber: count + 1 }
      break
    }
  }

  let untilBreakMs: number | null = null
  if (item.type === 'level') {
    let at = end
    for (let i = index + 1; i < items.length; i++) {
      if (items[i].type === 'break') {
        untilBreakMs = at - elapsedMs
        break
      }
      at += durationOf(items[i])
    }
  }

  return {
    index,
    item,
    levelNumber,
    remainingMs: Math.max(0, end - elapsedMs),
    next,
    untilBreakMs,
    final,
  }
}

function rebase(s: ClockState, now: number, patch: Partial<ClockState> = {}): ClockState {
  return {
    ...s,
    elapsedMs: elapsedAt(s, now),
    anchorAt: now,
    revision: s.revision + 1,
    ...patch,
  }
}

export function pause(s: ClockState, now: number): ClockState {
  if (!s.running) return s
  return rebase(s, now, { running: false })
}

export function resume(s: ClockState, now: number): ClockState {
  if (s.running) return s
  return rebase(s, now, { running: true })
}

// A scheduled start is a running clock whose anchor is still in the future: elapsedAt
// counts nothing before the anchor, so every device starts on its own at that moment.
export function startsAt(s: ClockState, now: number): number | null {
  return s.running && s.elapsedMs === 0 && s.anchorAt > now ? s.anchorAt : null
}

export function schedule(s: ClockState, now: number, at: number): ClockState {
  if (elapsedAt(s, now) > 0) return s
  return rebase(s, now, { elapsedMs: 0, anchorAt: at, running: true })
}

export function startNow(s: ClockState, now: number): ClockState {
  return startsAt(s, now) === null ? s : rebase(s, now, { elapsedMs: 0, running: true })
}

// Pausing shifts every later start, so a paused clock projects from now as if resumed this instant.
export function itemStarts(s: ClockState, now: number): number[] {
  let at = (s.running ? s.anchorAt : now) - s.elapsedMs
  return s.structure.levels.map((item) => {
    const start = at
    at += durationOf(item)
    return start
  })
}

export function nextTime(hhmm: string, now: number): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm)
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return null
  const d = new Date(now)
  d.setHours(Number(m[1]), Number(m[2]), 0, 0)
  if (d.getTime() <= now) d.setDate(d.getDate() + 1)
  return d.getTime()
}

export function jump(s: ClockState, now: number, dir: -1 | 1): ClockState {
  const elapsed = elapsedAt(s, now)
  const { index } = positionAt(s.structure, elapsed)
  const last = s.structure.levels.length - 1
  if (dir === 1) {
    if (index === last) return s
    return rebase(s, now, { elapsedMs: startOf(s.structure, index + 1) })
  }
  const start = startOf(s.structure, index)
  const target =
    index === 0 || elapsed - start >= PREV_RESTART_MS ? start : startOf(s.structure, index - 1)
  return rebase(s, now, { elapsedMs: target })
}

export function extendBreak(s: ClockState, now: number, minutes: 1 | 5): ClockState {
  const { index, item } = positionAt(s.structure, elapsedAt(s, now))
  if (item.type !== 'break') return s
  const levels = s.structure.levels.map((it, i) =>
    i === index ? { ...it, minutes: it.minutes + minutes } : it,
  )
  return rebase(s, now, { structure: { ...s.structure, levels } })
}

export function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const sec = total % 60
  const ss = String(sec).padStart(2, '0')
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${ss}`
  return `${m}:${ss}`
}
