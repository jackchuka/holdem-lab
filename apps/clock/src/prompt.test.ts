import { describe, expect, it } from 'vitest'
import { aiPrompt } from './prompt'
import { parseStructure } from './structure'

const locales = ['ja', 'en'] as const

describe('aiPrompt', () => {
  for (const locale of locales) {
    describe(locale, () => {
      const text = aiPrompt(locale)

      it('embeds an example that parses', () => {
        expect(text.match(/```/g)).toHaveLength(2)
        expect(parseStructure(text).ok).toBe(true)
      })

      it('states keys and limits', () => {
        for (const s of ['minutes', 'sb', 'bb', 'ante', 'break', '180', '120', '60', '40']) {
          expect(text).toContain(s)
        }
      })
    })
  }

  it('has the Japanese fill-in fields', () => {
    const text = aiPrompt('ja')
    for (const s of ['開始スタック', '参加人数', '終わらせたい時間', 'レベルの長さ', '休憩']) {
      expect(text).toContain(s)
    }
  })

  it('has the English fill-in fields', () => {
    const text = aiPrompt('en')
    for (const s of ['Starting stack:', 'Players:', 'Finish within:', 'Level length:', 'Breaks:']) {
      expect(text).toContain(s)
    }
  })
})
