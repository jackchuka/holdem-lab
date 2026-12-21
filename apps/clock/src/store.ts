import type { ClockState } from './clock'
import { NO_PLAYERS, type Players } from './players'
import { validateStructure, type Structure } from './structure'

export type Saved = {
  draft: Structure | null
  clock: ClockState | null
  players: Players
}

const KEY = 'holdem-lab:clock:state'
type Storage = { getItem(k: string): string | null; setItem(k: string, v: string): void }

function browserStorage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

const isCount = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0
const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object'

function parseStructure(raw: unknown): Structure | null {
  const v = validateStructure(raw)
  return v.ok ? v.structure : null
}

function parseClock(raw: unknown): ClockState | null {
  if (!isRecord(raw)) return null
  const structure = parseStructure(raw.structure)
  if (!structure) return null
  const { elapsedMs, anchorAt, revision, running } = raw
  if (!isCount(elapsedMs) || !isCount(anchorAt) || !isCount(revision)) return null
  if (typeof running !== 'boolean') return null
  return { structure, elapsedMs, anchorAt, running, revision }
}

function parsePlayers(raw: unknown): Players {
  if (!isRecord(raw)) return NO_PLAYERS
  const { entries, eliminated } = raw
  if (!isCount(entries) || !isCount(eliminated) || eliminated > entries) return NO_PLAYERS
  return { entries, eliminated }
}

export function loadSaved(storage: Storage | null = browserStorage()): Saved {
  try {
    const raw: unknown = JSON.parse(storage?.getItem(KEY) ?? 'null')
    if (!isRecord(raw)) return emptySaved()
    return {
      draft: parseStructure(raw.draft),
      clock: parseClock(raw.clock),
      players: parsePlayers(raw.players),
    }
  } catch {
    return emptySaved()
  }
}

const emptySaved = (): Saved => ({ draft: null, clock: null, players: NO_PLAYERS })

export function saveSaved(s: Saved, storage: Storage | null = browserStorage()): void {
  try {
    storage?.setItem(KEY, JSON.stringify(s))
  } catch {
    return
  }
}
