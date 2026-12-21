export type Players = { entries: number; eliminated: number }

export const NO_PLAYERS: Players = { entries: 0, eliminated: 0 }

export const remaining = (p: Players) => p.entries - p.eliminated

export function averageStack(p: Players, startingStack: number): number | null {
  const left = remaining(p)
  return left > 0 ? Math.round(totalChips(p, startingStack) / left) : null
}

export const totalChips = (p: Players, startingStack: number) => startingStack * p.entries

export const addEntry = (p: Players): Players => ({ ...p, entries: p.entries + 1 })

export const removeEntry = (p: Players): Players =>
  p.entries > p.eliminated ? { ...p, entries: p.entries - 1 } : p

export const eliminate = (p: Players): Players =>
  remaining(p) > 0 ? { ...p, eliminated: p.eliminated + 1 } : p

export const undoEliminate = (p: Players): Players =>
  p.eliminated > 0 ? { ...p, eliminated: p.eliminated - 1 } : p
