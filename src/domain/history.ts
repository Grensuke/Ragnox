import { compare, type Result } from './compare'
import { selectionError } from './selection'

type Selection = { kind: 'open' | 'picked', keys: readonly string[] }
type Choice = Selection | { kind: 'rejected', keys: readonly string[], previous: Selection }
export type DecisionInput = readonly string[] | 'reject' | 'undo'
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

export function decide(history: History, id: number, input: DecisionInput): History {
  const run = history.find(item => item.id === id)
  if (!run) throw new Error('Unknown comparison.')
  let choice: Choice
  if (input === 'reject') {
    if (run.choice.kind === 'rejected') return history
    choice = { kind: 'rejected', keys: [], previous: run.choice }
  } else if (input === 'undo') {
    if (run.choice.kind !== 'rejected') return history
    choice = run.choice.previous
  } else {
    const issue = selectionError(run.result, input)
    if (issue) throw new Error(issue)
    choice = { kind: input.length ? 'picked' : 'open', keys: [...input] }
  }
  return freeze(history.map(item => item === run ? { ...item, choice } : item))
}
