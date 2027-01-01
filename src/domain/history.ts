import { compare, type Result } from './compare'
import { selectionError } from './selection'

type Choice = { kind: 'open' | 'rejected' | 'picked', keys: readonly string[] }
export type Run = { readonly id: number, readonly result: Result, readonly choice: Choice }
export type History = readonly Run[]

// Only freeze owned values. Zod clones inputs and choices copy their keys.
function freeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) freeze(child)
    Object.freeze(value)
  }
  return value
}

export function rerun(history: History, input: unknown, data: unknown): History {
  const result = compare(input, data)
  const run: Run = { id: history.length + 1, result, choice: { kind: 'open', keys: [] } }
  return freeze([...history, run])
}

export function decide(history: History, id: number, input: readonly string[] | 'reject'): History {
  const run = history.find(item => item.id === id)
  if (!run) throw new Error('Unknown comparison.')
  const keys = input === 'reject' ? [] : [...input]
  const issue = selectionError(run.result, keys)
  if (issue) throw new Error(issue)
  const choice: Choice = {
    kind: input === 'reject' ? 'rejected' : keys.length ? 'picked' : 'open', keys,
  }
  return freeze(history.map(item => item === run ? { ...item, choice } : item))
}
