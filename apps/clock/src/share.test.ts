// @vitest-environment node
import { describe, expect, it } from 'vitest'
import type { ClockState } from './clock'
import { URL_WARN_LENGTH, ShareError, decodeShare, decodeShared, encodeShare, shareUrl } from './share'
import { SAMPLE_STRUCTURE, type Item } from './structure'

const state = (running: boolean): ClockState => ({
  structure: SAMPLE_STRUCTURE,
  elapsedMs: 123_456,
  anchorAt: 1_700_000_000_000,
  running,
  revision: 7,
})

const b64url = (bytes: Uint8Array) => Buffer.from(bytes).toString('base64url')

describe('share token', () => {
  it('round-trips a running and a paused state', async () => {
    for (const running of [true, false]) {
      const s = state(running)
      expect(await decodeShare(await encodeShare(s))).toEqual(s)
    }
  })

  it('carries the player counts for a takeover', async () => {
    const s = state(true)
    const players = { entries: 15, eliminated: 3 }
    expect(await decodeShared(await encodeShare(s, players))).toEqual({ clock: s, players })
    expect(await decodeShared(await encodeShare(s))).toEqual({ clock: s, players: null })
  })

  it('drops invalid player counts but keeps the clock', async () => {
    const s = state(true)
    const shared = await decodeShared(await encodeShare(s, { entries: 1, eliminated: 2 }))
    expect(shared).toEqual({ clock: s, players: null })
  })

  it('accepts a leading #', async () => {
    const s = state(false)
    expect(await decodeShare('#' + (await encodeShare(s)))).toEqual(s)
  })

  it('rejects a wrong version prefix', async () => {
    const token = await encodeShare(state(false))
    await expect(decodeShare('v2.' + token.slice(3))).rejects.toBeInstanceOf(ShareError)
  })

  it('rejects bad base64', async () => {
    await expect(decodeShare('v1.!!!')).rejects.toBeInstanceOf(ShareError)
  })

  it('rejects uncompressed base64url', async () => {
    const raw = b64url(new TextEncoder().encode(JSON.stringify({ s: SAMPLE_STRUCTURE })))
    await expect(decodeShare('v1.' + raw)).rejects.toBeInstanceOf(ShareError)
  })

  it('rejects an invalid structure and bad field types', async () => {
    const good = state(false)
    const bad = [
      { s: { name: '', startingStack: 1, levels: [] }, e: 0, t: 0, r: false, n: 0 },
      { s: good.structure, e: -1, t: 0, r: false, n: 0 },
      { s: good.structure, e: 0, t: 1.5, r: false, n: 0 },
      { s: good.structure, e: 0, t: 0, r: 'no', n: 0 },
      { s: good.structure, e: 0, t: 0, r: false, n: '1' },
    ]
    for (const payload of bad) {
      const cs = new Blob([JSON.stringify(payload)]).stream().pipeThrough(new CompressionStream('deflate-raw'))
      const bytes = new Uint8Array(await new Response(cs).arrayBuffer())
      await expect(decodeShare('v1.' + b64url(bytes))).rejects.toBeInstanceOf(ShareError)
    }
  })

  it('keeps a 30-item structure under the URL warning length', async () => {
    const levels: Item[] = []
    let bb = 200
    for (let i = 1; i <= 30; i++) {
      if (i % 4 === 0) {
        levels.push({ type: 'break', minutes: 10 })
      } else {
        levels.push({ type: 'level', minutes: 20, sb: bb / 2, bb, ante: bb })
        bb = Math.round((bb * 1.3) / 100) * 100
      }
    }
    const s: ClockState = {
      structure: { name: '年末ホームゲーム', startingStack: 20000, levels },
      elapsedMs: 3_600_000,
      anchorAt: 1_700_000_000_000,
      running: true,
      revision: 3,
    }
    const url = shareUrl('https://holdem-lab.com/clock/', await encodeShare(s))
    expect(url.length).toBeLessThan(URL_WARN_LENGTH)
  })
})
