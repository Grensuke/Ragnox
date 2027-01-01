import { expect, it } from 'vitest'
import { example, initialBrief } from '../fixtures/internshipFinder'
import { rerun, decide } from './history'
import { selectionError } from './selection'

const first = rerun([], initialBrief, example)
const result = first[0]!.result

it('allows a lower-ranked pick, all three actions at exactly 6h and explicit rejection', () => {
  const picked = decide(first, 1, ['journey'])
  expect(picked[0]?.choice).toEqual({ kind: 'picked', keys: ['journey'] })
  const full = decide(picked, 1, ['fallback', 'eligibility', 'journey'])
  expect(full[0]?.choice.keys).toHaveLength(3)
  expect(decide(full, 1, 'reject')[0]?.choice.kind).toBe('rejected')
  expect(decide(full, 1, [])[0]?.choice.kind).toBe('open')
  expect(first[0]?.choice.kind).toBe('open')
})

it('rejects unknown runs, excluded, unknown, duplicate and incompatible picks', () => {
  expect(() => decide(first, 2, ['journey'])).toThrow()
  for (const keys of [['monitoring'], ['unknown'], ['fallback', 'fallback']]) {
    expect(() => decide(first, 1, keys)).toThrow()
  }
  const actions = example.actions.map(a => a.key === 'journey' ? { ...a, conflicts: ['fallback'] } : a)
  const run = rerun([], initialBrief, { ...example, actions })[0]!
  expect(selectionError(run.result, ['fallback', 'journey'])).toContain('conflicts')
  expect(selectionError(run.result, ['journey', 'fallback'])).toContain('conflicts')
})

it('checks the combined limit even when both actions fit individually', () => {
  const short = rerun([], { ...initialBrief, hours: 4 }, example)
  expect(() => decide(short, 1, ['fallback', 'eligibility'])).toThrow(/5h.*4h/)
  expect(selectionError(result, ['fallback', 'eligibility'])).toBeUndefined()
})

it('preserves deeply frozen results and isolated choices after reruns and source edits', () => {
  const fixture = structuredClone(example)
  const brief = { ...initialBrief }
  const before = decide(rerun([], brief, fixture), 1, ['eligibility'])
  const keys = ['journey']
  brief.hours = 1
  fixture.actions[0]!.title = 'Edited title'
  const after = decide(rerun(before, brief, fixture), 2, keys)
  keys.pop()
  expect(after[0]).toBe(before[0])
  expect(after[0]?.result).toEqual(result)
  expect(after[0]?.choice.keys).toEqual(['eligibility'])
  expect(after[1]?.choice.keys).toEqual(['journey'])
  expect(after[1]?.result.brief.hours).toBe(1)
  expect(Object.isFrozen(after[0]?.result.ranked[0]?.sources[0])).toBe(true)
  expect(Object.isFrozen(after[0]?.result.originals[0]?.claims)).toBe(true)
  expect(Object.isFrozen(after[1]?.choice.keys)).toBe(true)
})
