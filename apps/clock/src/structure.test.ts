import { describe, expect, it } from 'vitest'
import {
  DEFAULT_STRUCTURE,
  SAMPLE_STRUCTURE,
  extractJson,
  formatStructure,
  parseStructure,
  validateStructure,
  type StructureIssue,
} from './structure'

const L = (bb: number, extra: Record<string, unknown> = {}) => ({
  type: 'level',
  minutes: 15,
  sb: bb / 2,
  bb,
  ...extra,
})
const BREAK = { type: 'break', minutes: 10 }
const base = (levels: unknown[] = [L(200)], extra: Record<string, unknown> = {}) => ({
  name: 'Game',
  startingStack: 20000,
  levels,
  ...extra,
})

function issuesOf(raw: unknown): StructureIssue[] {
  const r = validateStructure(raw)
  if (r.ok) throw new Error('expected failure')
  return r.issues
}

const specJson = {
  name: '年末ホームゲーム',
  startingStack: 20000,
  levels: [
    { type: 'level', minutes: 15, sb: 100, bb: 200, ante: 200 },
    { type: 'level', minutes: 15, sb: 200, bb: 400, ante: 400 },
    { type: 'break', minutes: 10 },
    { type: 'level', minutes: 20, sb: 300, bb: 600, ante: 600 },
  ],
}

describe('validateStructure', () => {
  it('accepts the spec example', () => {
    const r = validateStructure(specJson)
    expect(r).toEqual({ ok: true, structure: specJson })
    expect(SAMPLE_STRUCTURE).toEqual(specJson)
  })

  it('keeps no ante key when omitted', () => {
    const r = validateStructure(base())
    expect(r.ok && 'ante' in (r.structure.levels[0] as object)).toBe(false)
  })

  it('drops unknown keys', () => {
    const r = validateStructure(base([L(200, { note: 'x' }), BREAK], { color: 'red' }))
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.structure).toEqual({
        name: 'Game',
        startingStack: 20000,
        levels: [{ type: 'level', minutes: 15, sb: 100, bb: 200 }, BREAK],
      })
    }
  })

  it('rejects non-objects', () => {
    for (const raw of [null, 1, 'x', [], undefined]) {
      expect(issuesOf(raw)).toEqual([{ index: null, field: '', code: 'notObject' }])
    }
  })

  it.each([
    ['empty name', ''],
    ['41-char name', 'a'.repeat(41)],
    ['non-string name', 5],
  ])('flags %s', (_, name) => {
    expect(issuesOf(base([L(200)], { name }))).toEqual([
      { index: null, field: 'name', code: 'name' },
    ])
  })

  it('accepts a 40-char name', () => {
    expect(validateStructure(base([L(200)], { name: 'a'.repeat(40) })).ok).toBe(true)
  })

  it.each([0, 1.5, -1, '20000'])('flags startingStack %s', (startingStack) => {
    expect(issuesOf(base([L(200)], { startingStack }))).toEqual([
      { index: null, field: 'startingStack', code: 'startingStack' },
    ])
  })

  it('flags levels count', () => {
    const expected = [{ index: null, field: 'levels', code: 'levelsCount' }]
    expect(issuesOf(base([]))).toEqual(expected)
    expect(issuesOf(base(Array.from({ length: 61 }, () => L(200))))).toEqual(expected)
    expect(issuesOf(base('nope' as unknown as unknown[]))).toEqual(expected)
    expect(validateStructure(base(Array.from({ length: 60 }, () => L(200)))).ok).toBe(true)
  })

  it('requires at least one level', () => {
    expect(issuesOf(base([BREAK]))).toEqual([{ index: null, field: 'levels', code: 'noLevel' }])
  })

  it('flags unknown type', () => {
    expect(issuesOf(base([L(200), { type: 'foo', minutes: 5 }]))).toEqual([
      { index: 1, field: 'type', code: 'type' },
    ])
  })

  it.each([0, 181, 1.5, '15'])('flags level minutes %s', (minutes) => {
    expect(issuesOf(base([L(200, { minutes })]))).toEqual([
      { index: 0, field: 'minutes', code: 'minutes' },
    ])
  })

  it('flags break minutes out of 1..120', () => {
    const at = (minutes: number) => issuesOf(base([L(200), { type: 'break', minutes }]))
    expect(at(121)).toEqual([{ index: 1, field: 'minutes', code: 'minutes' }])
    expect(at(0)).toEqual([{ index: 1, field: 'minutes', code: 'minutes' }])
    expect(validateStructure(base([L(200), { type: 'break', minutes: 120 }])).ok).toBe(true)
    expect(validateStructure(base([L(200), { type: 'break', minutes: 180 }])).ok).toBe(false)
  })

  it('flags sb', () => {
    expect(issuesOf(base([L(200, { sb: 0 })]))).toEqual([{ index: 0, field: 'sb', code: 'sb' }])
  })

  it('flags bb', () => {
    expect(issuesOf(base([L(200, { bb: 0, sb: 0 })]))).toEqual([
      { index: 0, field: 'sb', code: 'sb' },
      { index: 0, field: 'bb', code: 'bb' },
    ])
  })

  it('flags sb over bb', () => {
    expect(issuesOf(base([{ type: 'level', minutes: 15, sb: 300, bb: 200 }]))).toEqual([
      { index: 0, field: 'sb', code: 'sbOverBb' },
    ])
  })

  it('flags a bb decrease at the item with the smaller bb, across breaks', () => {
    const levels = [L(200), L(400), BREAK, L(600), L(400)]
    expect(issuesOf(base(levels))).toEqual([{ index: 4, field: 'bb', code: 'bbDecrease' }])
    const across = [L(400), BREAK, L(200)]
    expect(issuesOf(base(across))).toEqual([{ index: 2, field: 'bb', code: 'bbDecrease' }])
  })

  it('allows an equal bb', () => {
    expect(validateStructure(base([L(200), L(200)])).ok).toBe(true)
  })

  it('flags negative or fractional ante, allows 0', () => {
    expect(issuesOf(base([L(200, { ante: -1 })]))).toEqual([
      { index: 0, field: 'ante', code: 'ante' },
    ])
    expect(issuesOf(base([L(200, { ante: 1.5 })]))).toEqual([
      { index: 0, field: 'ante', code: 'ante' },
    ])
    expect(validateStructure(base([L(200, { ante: 0 })])).ok).toBe(true)
  })

  it('reports every issue at once', () => {
    const issues = issuesOf(base([L(200, { minutes: 0 }), L(400, { ante: -1 })]))
    expect(issues).toHaveLength(2)
  })

  it('flags non-object items', () => {
    expect(issuesOf(base([L(200), 5]))).toEqual([{ index: 1, field: 'type', code: 'type' }])
  })
})

describe('extractJson', () => {
  const json = '{"a":1}'

  it('extracts from a fenced block', () => {
    expect(extractJson(`以下です。\n\`\`\`json\n${json}\n\`\`\`\nどうぞ`)).toBe(json)
  })

  it('falls back to first { through last }', () => {
    expect(extractJson(`はい ${json} どうぞ`)).toBe(json)
  })

  it('prefers the fenced block over braces in prose', () => {
    expect(extractJson(`\`\`\`json\n${json}\n\`\`\`\n注意：{bb} は BB です`)).toBe(json)
  })

  it('returns trimmed text when there is nothing to extract', () => {
    expect(extractJson('  hello  ')).toBe('hello')
  })
})

describe('parseStructure', () => {
  it('reports JSON syntax errors', () => {
    const r = parseStructure('{ nope')
    expect(r.ok).toBe(false)
    let expected = ''
    try {
      JSON.parse('{ nope')
    } catch (e) {
      expected = (e as Error).message
    }
    expect(r).toEqual({ ok: false, syntaxError: expected })
  })

  it('returns validation issues', () => {
    const r = parseStructure(JSON.stringify(base([])))
    expect(r).toEqual({
      ok: false,
      issues: [{ index: null, field: 'levels', code: 'levelsCount' }],
    })
  })

  it('round-trips with formatStructure', () => {
    const text = formatStructure(SAMPLE_STRUCTURE)
    expect(text).toBe(JSON.stringify(SAMPLE_STRUCTURE, null, 2))
    expect(parseStructure(text)).toEqual({ ok: true, structure: SAMPLE_STRUCTURE })
  })
})

describe('DEFAULT_STRUCTURE', () => {
  it('is valid: 16 levels, 3 breaks, 350 minutes', () => {
    const r = validateStructure(DEFAULT_STRUCTURE)
    expect(r.ok).toBe(true)
    const items = DEFAULT_STRUCTURE.levels
    expect(items.filter((i) => i.type === 'level')).toHaveLength(16)
    expect(items.filter((i) => i.type === 'break')).toHaveLength(3)
    expect(items.reduce((s, i) => s + i.minutes, 0)).toBe(350)
    expect(DEFAULT_STRUCTURE.name).toBe('ホームゲーム')
    expect(DEFAULT_STRUCTURE.startingStack).toBe(20000)
    for (const i of items) {
      if (i.type === 'level') {
        expect(i.sb * 2).toBe(i.bb)
        expect(i.ante).toBe(i.bb)
        expect(i.minutes).toBe(20)
      }
    }
  })
})
