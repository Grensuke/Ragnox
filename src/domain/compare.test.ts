import { expect, it } from 'vitest'
import { example, initialBrief } from '../fixtures/internshipFinder'
import { compare } from './compare'
import type { Fixture } from './schema'

const run = (hours = 6, fixture: Fixture = example) => compare({ ...initialBrief, hours }, fixture)

it('reports the first time increase that changes the lead, not just the eligible set', () => {
  const students = compare({ ...initialBrief, hours: 1, priority: 'understanding' }, example)
  expect(students.change).toContain('3h')
  expect(students.change).toContain('Explain eligibility decisions')
  expect(run(1).change).toContain('2h')
  expect(run(1).change).toContain('Rehearse a fallback')
})

it('keeps a fabricated citation unsupported even when every source repeats it', () => {
  const repeated = example.submissions.flatMap(s => s.claims).find(c => c.kind === 'Code claim')!
  const submissions = example.submissions.map(s => ({ ...s, claims: [repeated] }))
  const { originals } = run(6, { ...example, submissions })
  expect(originals.flatMap(s => s.checks.map(c => c.status)))
    .toEqual(['Unsupported', 'Unsupported', 'Unsupported'])
})

it('orders by benefit after hard limits and explains the alternative', () => {
  const demo = run()
  expect(demo.ranked.map(a => a.key)).toEqual(['fallback', 'eligibility', 'journey'])
  expect(demo.change).toContain('Explain eligibility')
  expect(demo.reason).toContain('High')
  const students = compare({ ...initialBrief, priority: 'understanding' }, example)
  expect(students.ranked.map(a => a.key)).toEqual(['eligibility', 'journey', 'fallback'])
  expect(compare({ ...initialBrief, hours: 2, priority: 'understanding' }, example).ranked[0]?.key)
    .toBe('journey')
  expect(run(2).ranked[0]?.key).toBe('fallback')
  expect(run(1).ranked).toHaveLength(1)
  expect(run(0).ranked).toEqual([])
  expect(run(0).excluded.find(a => a.key === 'monitoring')?.reasons).toHaveLength(2)
  expect(run(200).excluded[0]?.reasons[0]).toContain('$12')
})

it('retains both fallback caveats and the minority action exactly once', () => {
  const { ranked } = run()
  expect(ranked.filter(a => a.key === 'fallback')).toHaveLength(1)
  expect(new Set(ranked[0]?.sources.map(s => s.caveat)).size).toBe(2)
  expect(ranked.find(a => a.key === 'journey')?.sources).toHaveLength(1)
})

it('ignores identity, display text and order, including proposal order', () => {
  const changed = {
    ...example,
    actions: example.actions.map(a => ({ ...a, key: '_' + a.key, title: 'X' })).reverse(),
    submissions: example.submissions.map(s => ({
      ...s, source: '_' + s.source,
      proposals: s.proposals.map(p => ({ ...p, key: '_' + p.key })).reverse(),
    })).reverse(),
  }
  expect(run(6, changed).ranked.map(a => [a.key, a.rank]))
    .toEqual(run().ranked.map(a => ['_' + a.key, a.rank]))
})

it('uses effort last and shares ranks when all attributes match', () => {
  const actions = example.actions.map(a => ({ ...a, demo: 'High' as const, understanding: 'Low' as const }))
  expect(run(6, { ...example, actions }).ranked[0]?.key).toBe('journey')
  const tied = run(6, { ...example, actions: actions.map(a => ({ ...a, hours: 2 })) })
  expect(tied.ranked.map(a => a.rank)).toEqual([1, 1, 1])
  expect(tied.reason).toContain('tie')
})

it.each([-1, 0.1, NaN, Infinity, '6', null])('rejects invalid time %s', hours => {
  expect(() => compare({ ...initialBrief, hours }, example)).toThrow()
})
