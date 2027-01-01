import type { Result } from './compare'

export function selectionError(result: Result, keys: readonly string[]): string | undefined {
  const picked = result.ranked.filter(a => keys.includes(a.key))
  if (picked.length !== keys.length) return 'Choose each eligible action at most once.'
  for (const action of picked) {
    const conflict = picked.find(other => action.conflicts.includes(other.key))
    if (conflict) return action.title + ' conflicts with ' + conflict.title + '.'
  }
  const total = picked.reduce((sum, a) => sum + a.hours, 0)
  if (total > result.brief.hours) {
    return 'These actions need ' + total + 'h. Only ' + result.brief.hours + 'h available. Remove a pick first.'
  }
  // The fixed $0 budget excludes every paid action before this point.
}
