import { expect, it } from 'vitest'
import { assess } from './evidence'
import { fixtureSchema } from './schema'
import { example } from '../fixtures/internshipFinder'

it('requires exactly three valid perspectives and consistent action references', () => {
  expect(fixtureSchema.safeParse(example).success).toBe(true)
  const first = example.submissions[0]!
  for (const invalid of [
    { submissions: [] },
    { submissions: [first, first, first] },
    { submissions: [{ ...first, proposals: [] }, ...example.submissions.slice(1)] },
    { actions: example.actions.slice(1) },
    { actions: [...example.actions, example.actions[0]] },
  ]) expect(fixtureSchema.safeParse({ ...example, ...invalid }).success).toBe(false)
})

it.each([0, -1, NaN, Infinity, 1.25])('rejects invalid whole-hour estimate %s', hours => {
  const actions = example.actions.map(action => ({ ...action, hours }))
  expect(fixtureSchema.safeParse({ ...example, actions }).success).toBe(false)
})

it('checks only the structured sample and never treats a citation as proof', () => {
  const claims = example.submissions.flatMap(s => s.claims)
  const results = claims.map(claim => assess(claim, example.sample))
  expect(results.filter(r => r.status === 'Confirmed')).toHaveLength(1)
  expect(results.find(r => r.detail.includes('matcher.ts'))?.status).toBe('Unsupported')
  const forged = { ...example.submissions[0], claims: [
    { kind: 'Observation', reasonShown: true, status: 'Confirmed' },
  ] }
  expect(fixtureSchema.safeParse({ ...example, submissions: [forged, ...example.submissions.slice(1)] }).success)
    .toBe(false)
  expect(results.some(r => r.status === 'Contradicted')).toBe(true)
  expect(assess({ kind: 'Observation', reasonShown: false }, { ...example.sample, reason: 'Year' }).status)
    .toBe('Contradicted')
  for (const kind of ['Inference', 'Hypothesis', 'Opinion'] as const) {
    expect(assess({ kind, text: 'Repeated twice' }, example.sample).status).toBe('Unverified')
  }
})
