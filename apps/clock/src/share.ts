import type { ClockState } from './clock'
import type { Players } from './players'
import { validateStructure } from './structure'

export class ShareError extends Error {}

export const URL_WARN_LENGTH = 1000

const PREFIX = 'v1.'

async function pipe(bytes: Uint8Array<ArrayBuffer>, stream: CompressionStream | DecompressionStream) {
  const out = new Blob([bytes]).stream().pipeThrough(stream)
  return new Uint8Array(await new Response(out).arrayBuffer())
}

const toBase64Url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')

function fromBase64Url(text: string): Uint8Array<ArrayBuffer> {
  if (!/^[A-Za-z0-9_-]*$/.test(text)) throw new ShareError('base64')
  const bin = atob(text.replaceAll('-', '+').replaceAll('_', '/'))
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

export type Shared = { clock: ClockState; players: Players | null }

// Player counts ride along only so another device can take over as organizer; participants ignore them.
export async function encodeShare(s: ClockState, players?: Players): Promise<string> {
  const json = JSON.stringify({ s: s.structure, e: s.elapsedMs, t: s.anchorAt, r: s.running, n: s.revision, p: players })
  const packed = await pipe(new TextEncoder().encode(json), new CompressionStream('deflate-raw'))
  return PREFIX + toBase64Url(packed)
}

const isNonNegInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0

export async function decodeShare(token: string): Promise<ClockState> {
  return (await decodeShared(token)).clock
}

function parsePlayers(v: unknown): Players | null {
  if (typeof v !== 'object' || v === null) return null
  const { entries, eliminated } = v as Record<string, unknown>
  return isNonNegInt(entries) && isNonNegInt(eliminated) && eliminated <= entries ? { entries, eliminated } : null
}

export async function decodeShared(token: string): Promise<Shared> {
  const body = token.startsWith('#') ? token.slice(1) : token
  if (!body.startsWith(PREFIX)) throw new ShareError('prefix')
  try {
    const bytes = await pipe(fromBase64Url(body.slice(PREFIX.length)), new DecompressionStream('deflate-raw'))
    const raw: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
    if (typeof raw !== 'object' || raw === null) throw new ShareError('shape')
    const { s, e, t, r, n, p } = raw as Record<string, unknown>
    const v = validateStructure(s)
    if (!v.ok) throw new ShareError('structure')
    if (!isNonNegInt(e) || !isNonNegInt(t) || !isNonNegInt(n) || typeof r !== 'boolean') {
      throw new ShareError('fields')
    }
    return { clock: { structure: v.structure, elapsedMs: e, anchorAt: t, running: r, revision: n }, players: parsePlayers(p) }
  } catch (err) {
    throw err instanceof ShareError ? err : new ShareError('decode', { cause: err })
  }
}

export const shareUrl = (base: string, token: string) => `${base}#${token}`
