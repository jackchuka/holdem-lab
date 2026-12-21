import { describe, expect, it } from 'vitest'
import {
  NO_PLAYERS,
  addEntry,
  averageStack,
  eliminate,
  remaining,
  removeEntry,
  totalChips,
  undoEliminate,
} from './players'

describe('players', () => {
  const p = { entries: 15, eliminated: 3 }
  it('computes remaining, average and total', () => {
    expect(remaining(p)).toBe(12)
    expect(averageStack(p, 20000)).toBe(25000)
    expect(totalChips(p, 20000)).toBe(300000)
  })
  it('rounds the average and returns null with nobody left', () => {
    expect(averageStack({ entries: 3, eliminated: 0 }, 10000)).toBe(10000)
    expect(averageStack({ entries: 7, eliminated: 4 }, 10000)).toBe(23333)
    expect(averageStack(NO_PLAYERS, 20000)).toBeNull()
    expect(averageStack({ entries: 2, eliminated: 2 }, 20000)).toBeNull()
  })
  it('adds and removes entries within bounds', () => {
    expect(addEntry(NO_PLAYERS)).toEqual({ entries: 1, eliminated: 0 })
    expect(removeEntry({ entries: 3, eliminated: 3 })).toEqual({ entries: 3, eliminated: 3 })
    expect(removeEntry({ entries: 3, eliminated: 1 })).toEqual({ entries: 2, eliminated: 1 })
  })
  it('eliminates and undoes within bounds', () => {
    expect(eliminate({ entries: 2, eliminated: 2 })).toEqual({ entries: 2, eliminated: 2 })
    expect(eliminate({ entries: 2, eliminated: 1 })).toEqual({ entries: 2, eliminated: 2 })
    expect(undoEliminate(NO_PLAYERS)).toEqual(NO_PLAYERS)
    expect(undoEliminate({ entries: 2, eliminated: 1 })).toEqual({ entries: 2, eliminated: 0 })
  })
})
