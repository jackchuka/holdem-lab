import { describe, expect, it } from 'vitest'
import {
  PREV_RESTART_MS,
  elapsedAt,
  extendBreak,
  formatClock,
  itemStarts,
  jump,
  newClock,
  nextTime,
  pause,
  positionAt,
  resume,
  schedule,
  startNow,
  startsAt,
} from './clock'
import { SAMPLE_STRUCTURE } from './structure'

const MIN = 60_000
const S = SAMPLE_STRUCTURE

describe('positionAt', () => {
  it('starts at level 1', () => {
    const p = positionAt(S, 0)
    expect(p.index).toBe(0)
    expect(p.levelNumber).toBe(1)
    expect(p.remainingMs).toBe(15 * MIN)
    expect(p.next).toEqual({ level: S.levels[1], levelNumber: 2 })
    expect(p.untilBreakMs).toBe(30 * MIN)
    expect(p.final).toBe(false)
  })

  it('enters the next item exactly at the boundary', () => {
    const p = positionAt(S, 15 * MIN)
    expect(p.index).toBe(1)
    expect(p.levelNumber).toBe(2)
    expect(p.remainingMs).toBe(15 * MIN)
  })

  it('reports a break with the post-break level as next', () => {
    const p = positionAt(S, 31 * MIN)
    expect(p.index).toBe(2)
    expect(p.levelNumber).toBeNull()
    expect(p.remainingMs).toBe(9 * MIN)
    expect(p.next).toEqual({ level: S.levels[3], levelNumber: 3 })
    expect(p.untilBreakMs).toBeNull()
  })

  it('is final once the total is used up', () => {
    for (const e of [60 * MIN, 999 * MIN]) {
      const p = positionAt(S, e)
      expect(p.index).toBe(3)
      expect(p.remainingMs).toBe(0)
      expect(p.final).toBe(true)
      expect(p.next).toBeNull()
    }
    expect(positionAt(S, 60 * MIN - 1).final).toBe(false)
  })
})

describe('elapsedAt', () => {
  const base = { ...newClock(S), elapsedMs: 1000, anchorAt: 10_000 }
  it('adds time while running', () => {
    expect(elapsedAt({ ...base, running: true }, 15_000)).toBe(6000)
  })
  it('does not change while paused', () => {
    expect(elapsedAt(base, 15_000)).toBe(1000)
  })
  it('never goes back before the anchor when the device clock is behind', () => {
    expect(elapsedAt({ ...base, running: true }, 5000)).toBe(1000)
  })
})

describe('actions', () => {
  it('newClock starts stopped at 0', () => {
    const s = newClock(S)
    expect(s).toMatchObject({ structure: S, elapsedMs: 0, running: false, revision: 1 })
  })

  it('excludes paused time from elapsed', () => {
    let s = resume(newClock(S), 1000)
    s = pause(s, 6000)
    expect(s.elapsedMs).toBe(5000)
    s = resume(s, 100_000)
    expect(elapsedAt(s, 103_000)).toBe(8000)
  })

  it('returns s for redundant pause/resume', () => {
    const stopped = newClock(S)
    expect(pause(stopped, 5)).toBe(stopped)
    const running = resume(stopped, 5)
    expect(resume(running, 9)).toBe(running)
  })

  it('bumps revision and re-anchors on every change', () => {
    let s = newClock(S)
    s = resume(s, 1000)
    expect(s).toMatchObject({ revision: 2, anchorAt: 1000, running: true })
    s = jump(s, 2000, 1)
    s = jump(s, 3000, 1)
    expect(s.revision).toBe(4)
    s = extendBreak(s, 4000, 5)
    expect(s.revision).toBe(5)
    s = pause(s, 5000)
    expect(s.revision).toBe(6)
  })

  describe('jump', () => {
    it('+1 goes to the start of the next item and stays paused', () => {
      const s = { ...newClock(S), elapsedMs: 5 * MIN }
      const j = jump(s, 50, 1)
      expect(j.elapsedMs).toBe(15 * MIN)
      expect(j.running).toBe(false)
      expect(j.anchorAt).toBe(50)
    })
    it('+1 on the last item returns s', () => {
      const s = { ...newClock(S), elapsedMs: 50 * MIN }
      expect(jump(s, 0, 1)).toBe(s)
    })
    it('-1 restarts the item when past the threshold', () => {
      const s = { ...newClock(S), elapsedMs: 15 * MIN + PREV_RESTART_MS }
      expect(jump(s, 0, -1).elapsedMs).toBe(15 * MIN)
    })
    it('-1 goes to the previous item when near the start', () => {
      const s = { ...newClock(S), elapsedMs: 15 * MIN + PREV_RESTART_MS - 1 }
      expect(jump(s, 0, -1).elapsedMs).toBe(0)
    })
    it('-1 near the start of a later item goes to the previous item start', () => {
      const s = { ...newClock(S), elapsedMs: 30 * MIN + 1000 }
      expect(jump(s, 0, -1).elapsedMs).toBe(15 * MIN)
    })
    it('-1 on the first item always goes to 0', () => {
      const s = { ...newClock(S), elapsedMs: 10 * MIN }
      expect(jump(s, 0, -1).elapsedMs).toBe(0)
      expect(jump({ ...s, elapsedMs: 1000 }, 0, -1).elapsedMs).toBe(0)
    })
    it('uses the running elapsed', () => {
      const s = resume({ ...newClock(S), elapsedMs: 14 * MIN }, 0)
      const j = jump(s, 2 * MIN, 1)
      expect(j.elapsedMs).toBe(30 * MIN)
      expect(j.running).toBe(true)
    })
  })

  describe('extendBreak', () => {
    it('extends only the current break, on a copy', () => {
      const s = { ...newClock(S), elapsedMs: 31 * MIN }
      const e = extendBreak(s, 7, 5)
      expect(e.structure.levels[2]).toEqual({ type: 'break', minutes: 15 })
      expect(e.structure.levels[0]).toEqual(S.levels[0])
      expect(S.levels[2]).toEqual({ type: 'break', minutes: 10 })
      expect(s.structure.levels[2]).toEqual({ type: 'break', minutes: 10 })
      expect(e.elapsedMs).toBe(31 * MIN)
      expect(e.revision).toBe(2)
      expect(positionAt(e.structure, e.elapsedMs).remainingMs).toBe(14 * MIN)
    })
    it('returns s outside a break', () => {
      const s = newClock(S)
      expect(extendBreak(s, 0, 1)).toBe(s)
    })
  })

})

describe('formatClock', () => {
  it('formats', () => {
    expect(formatClock(754_000)).toBe('12:34')
    expect(formatClock(753_001)).toBe('12:34')
    expect(formatClock(0)).toBe('0:00')
    expect(formatClock(3_723_000)).toBe('1:02:03')
  })
})

describe('scheduled start', () => {
  const NOW = new Date('2026-12-22T20:30:00').getTime()
  const AT = new Date('2026-12-22T21:00:00').getTime()

  it('waits until the start time, then counts down from it', () => {
    const s = schedule(newClock(S), NOW, AT)
    expect(s.revision).toBe(2)
    expect(startsAt(s, NOW)).toBe(AT)
    expect(elapsedAt(s, NOW)).toBe(0)
    expect(elapsedAt(s, AT + 5 * MIN)).toBe(5 * MIN)
    expect(startsAt(s, AT)).toBeNull()
  })

  it('is not a scheduled start once the clock has run', () => {
    expect(startsAt(resume(newClock(S), NOW), NOW)).toBeNull()
    expect(startsAt({ ...newClock(S), elapsedMs: MIN }, NOW)).toBeNull()
  })

  it('only schedules a clock that has not started', () => {
    const running = resume(newClock(S), NOW - MIN)
    expect(schedule(running, NOW, AT)).toBe(running)
  })

  it('starts right away on request', () => {
    const s = startNow(schedule(newClock(S), NOW, AT), NOW)
    expect(startsAt(s, NOW)).toBeNull()
    expect(elapsedAt(s, NOW + MIN)).toBe(MIN)
  })

  it('cancels back to not started when paused', () => {
    const s = pause(schedule(newClock(S), NOW, AT), NOW)
    expect(s).toMatchObject({ running: false, elapsedMs: 0 })
    expect(startsAt(s, NOW)).toBeNull()
  })

  it('reads a clock time as the next time it comes around', () => {
    expect(nextTime('21:00', NOW)).toBe(AT)
    expect(nextTime('20:00', NOW)).toBe(new Date('2026-12-23T20:00:00').getTime())
    expect(nextTime('20:30', NOW)).toBe(new Date('2026-12-23T20:30:00').getTime())
    expect(nextTime('25:00', NOW)).toBeNull()
    expect(nextTime('', NOW)).toBeNull()
  })
})

describe('itemStarts', () => {
  const T = 1_000_000
  it('counts from a scheduled start', () => {
    const s = schedule(newClock(S), T, T + 10 * MIN)
    expect(itemStarts(s, T)).toEqual([T + 10 * MIN, T + 25 * MIN, T + 40 * MIN, T + 50 * MIN])
  })
  it('stays fixed while running', () => {
    const s = resume(newClock(S), T)
    expect(itemStarts(s, T + 20 * MIN)).toEqual(itemStarts(s, T))
  })
  it('shifts later starts by the paused time', () => {
    const s = pause(resume(newClock(S), T), T + 5 * MIN)
    expect(itemStarts(s, T + 8 * MIN)[1]).toBe(T + 18 * MIN)
  })
})
