import { describe, expect, it } from 'vitest'
import { elapsedAt, newClock, resume } from './clock'
import { NO_PLAYERS } from './players'
import { loadSaved, saveSaved } from './store'
import { SAMPLE_STRUCTURE } from './structure'

const KEY = 'holdem-lab:clock:state'
const memory = (initial?: string) => {
  const map = new Map<string, string>()
  if (initial !== undefined) map.set(KEY, initial)
  return {
    map,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
  }
}
const EMPTY = { draft: null, clock: null, players: NO_PLAYERS }

describe('store', () => {
  it('returns empty state when nothing is saved or no storage', () => {
    expect(loadSaved(memory())).toEqual(EMPTY)
    expect(loadSaved(null)).toEqual(EMPTY)
  })

  it('round-trips', () => {
    const st = memory()
    const clock = newClock(SAMPLE_STRUCTURE)
    const saved = {
      draft: SAMPLE_STRUCTURE,
      clock,
      players: { entries: 5, eliminated: 1 },
    }
    saveSaved(saved, st)
    expect(loadSaved(st)).toEqual(saved)
  })

  it('discards broken JSON', () => {
    expect(loadSaved(memory('{nope'))).toEqual(EMPTY)
  })

  it('drops only the invalid items', () => {
    const good = newClock(SAMPLE_STRUCTURE)
    const raw = JSON.stringify({
      draft: { name: '', startingStack: -1, levels: [] },
      clock: good,
      players: { entries: 4, eliminated: 1 },
    })
    const loaded = loadSaved(memory(raw))
    expect(loaded.draft).toBeNull()
    expect(loaded.clock).toEqual(good)
    expect(loaded.players).toEqual({ entries: 4, eliminated: 1 })

    const raw2 = JSON.stringify({
      draft: SAMPLE_STRUCTURE,
      clock: { ...good, structure: { name: 'x', startingStack: 0, levels: [] } },
      players: { entries: 1, eliminated: 2 },
    })
    const l2 = loadSaved(memory(raw2))
    expect(l2.draft).toEqual(SAMPLE_STRUCTURE)
    expect(l2.clock).toBeNull()
    expect(l2.players).toEqual(NO_PLAYERS)
  })

  it('rejects clocks with bad numeric fields', () => {
    const good = newClock(SAMPLE_STRUCTURE)
    for (const bad of [
      { ...good, elapsedMs: -1 },
      { ...good, anchorAt: 1.5 },
      { ...good, revision: 'a' },
      { ...good, running: 'yes' },
    ]) {
      expect(loadSaved(memory(JSON.stringify({ clock: bad }))).clock).toBeNull()
    }
  })

  it('does not throw when storage throws', () => {
    const boom = {
      getItem: () => {
        throw new Error('x')
      },
      setItem: () => {
        throw new Error('x')
      },
    }
    expect(loadSaved(boom)).toEqual(EMPTY)
    expect(() => saveSaved(EMPTY, boom)).not.toThrow()
  })

  it('restores a running clock and keeps counting', () => {
    const st = memory()
    const running = resume(newClock(SAMPLE_STRUCTURE), 1_000_000)
    saveSaved({ ...EMPTY, clock: running }, st)
    const loaded = loadSaved(st)
    expect(loaded.clock).not.toBeNull()
    const at = running.anchorAt + 90_000
    expect(elapsedAt(loaded.clock!, at)).toBe(elapsedAt(running, at))
    expect(elapsedAt(loaded.clock!, at)).toBe(running.elapsedMs + 90_000)
  })
})
