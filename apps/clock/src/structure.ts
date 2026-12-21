export type Level = { type: 'level'; minutes: number; sb: number; bb: number; ante?: number }
export type Break = { type: 'break'; minutes: number }
export type Item = Level | Break
export type Structure = { name: string; startingStack: number; levels: Item[] }

export type IssueCode =
  | 'notObject'
  | 'name'
  | 'startingStack'
  | 'levelsCount'
  | 'noLevel'
  | 'type'
  | 'minutes'
  | 'sb'
  | 'bb'
  | 'sbOverBb'
  | 'bbDecrease'
  | 'ante'

export type StructureIssue = { index: number | null; field: string; code: IssueCode }
export type Validation = { ok: true; structure: Structure } | { ok: false; issues: StructureIssue[] }
export type ParseResult = Validation | { ok: false; syntaxError: string }

const MAX_NAME = 40
const MAX_ITEMS = 60
const MAX_LEVEL_MINUTES = 180
const MAX_BREAK_MINUTES = 120

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v)
const isPosInt = (v: unknown): v is number => isInt(v) && v > 0
const inRange = (v: unknown, max: number): v is number => isInt(v) && v >= 1 && v <= max

export function extractJson(text: string): string {
  const fenced = /```[^\n`]*\n([\s\S]*?)```/.exec(text)
  if (fenced) return fenced[1].trim()
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start !== -1 && end > start) return text.slice(start, end + 1)
  return text.trim()
}

export function validateStructure(raw: unknown): Validation {
  if (!isRecord(raw)) return { ok: false, issues: [{ index: null, field: '', code: 'notObject' }] }

  const issues: StructureIssue[] = []
  const top = (field: string, code: IssueCode) => issues.push({ index: null, field, code })

  const { name, startingStack, levels } = raw
  if (typeof name !== 'string' || name.length < 1 || name.length > MAX_NAME) top('name', 'name')
  if (!isPosInt(startingStack)) top('startingStack', 'startingStack')

  const items: Item[] = []
  if (!Array.isArray(levels) || levels.length < 1 || levels.length > MAX_ITEMS) {
    top('levels', 'levelsCount')
  } else {
    let prevBb = 0
    levels.forEach((item: unknown, index) => {
      const at = (field: string, code: IssueCode) => issues.push({ index, field, code })
      const type = isRecord(item) ? item.type : undefined
      if (!isRecord(item) || (type !== 'level' && type !== 'break')) {
        at('type', 'type')
        return
      }
      if (type === 'break') {
        if (!inRange(item.minutes, MAX_BREAK_MINUTES)) at('minutes', 'minutes')
        else items.push({ type: 'break', minutes: item.minutes })
        return
      }

      const { minutes, sb, bb, ante } = item
      let valid = true
      const fail = (field: string, code: IssueCode) => {
        valid = false
        at(field, code)
      }
      if (!inRange(minutes, MAX_LEVEL_MINUTES)) fail('minutes', 'minutes')
      if (!isPosInt(sb)) fail('sb', 'sb')
      if (!isPosInt(bb)) fail('bb', 'bb')
      else {
        if (isPosInt(sb) && sb > bb) fail('sb', 'sbOverBb')
        if (bb < prevBb) fail('bb', 'bbDecrease')
        prevBb = bb
      }
      if (ante !== undefined && !(isInt(ante) && ante >= 0)) fail('ante', 'ante')
      if (valid) {
        const level: Level = { type: 'level', minutes: minutes as number, sb: sb as number, bb: bb as number }
        if (ante !== undefined) level.ante = ante as number
        items.push(level)
      }
    })
    if (!levels.some((i) => isRecord(i) && i.type === 'level')) top('levels', 'noLevel')
  }

  if (issues.length > 0) return { ok: false, issues }
  return {
    ok: true,
    structure: { name: name as string, startingStack: startingStack as number, levels: items },
  }
}

export function parseStructure(text: string): ParseResult {
  let raw: unknown
  try {
    raw = JSON.parse(extractJson(text))
  } catch (e) {
    return { ok: false, syntaxError: (e as Error).message }
  }
  return validateStructure(raw)
}

export function formatStructure(s: Structure): string {
  return JSON.stringify(s, null, 2)
}

export const SAMPLE_STRUCTURE: Structure = {
  name: '年末ホームゲーム',
  startingStack: 20000,
  levels: [
    { type: 'level', minutes: 15, sb: 100, bb: 200, ante: 200 },
    { type: 'level', minutes: 15, sb: 200, bb: 400, ante: 400 },
    { type: 'break', minutes: 10 },
    { type: 'level', minutes: 20, sb: 300, bb: 600, ante: 600 },
  ],
}

const BREAK_10: Break = { type: 'break', minutes: 10 }
const lv = (bb: number): Level => ({ type: 'level', minutes: 20, sb: bb / 2, bb, ante: bb })

export const DEFAULT_STRUCTURE: Structure = {
  name: 'ホームゲーム',
  startingStack: 20000,
  levels: [
    ...[200, 400, 600, 800].map(lv),
    BREAK_10,
    ...[1000, 1200, 1600, 2000].map(lv),
    BREAK_10,
    ...[3000, 4000, 6000, 8000].map(lv),
    BREAK_10,
    ...[10000, 12000, 16000, 20000].map(lv),
  ],
}
