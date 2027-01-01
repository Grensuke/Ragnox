import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { rerun } from '../domain/history'
import { example, initialBrief } from '../fixtures/internshipFinder'
import { Comparison } from './Comparison'

it('announces both joint leaders for a partial tie in either input order', () => {
  const actions = example.actions.map(action => action.key === 'eligibility'
    ? { ...action, hours: 2, demo: 'High' as const, understanding: 'Low' as const }
    : action)
  for (const order of [actions, [...actions].reverse()]) {
    const run = rerun([], initialBrief, { ...example, actions: order })[0]!
    expect(run.result.ranked.map(a => a.rank)).toEqual([1, 1, 3])
    const html = renderToStaticMarkup(<Comparison run={run} readOnly toggle={() => {}} issue={undefined} />)
    const heading = html.match(/<h2[^>]*>.*?<\/h2>/)?.[0]
    expect(heading).toContain('2 joint leaders')
    expect(heading).toContain('Rehearse a fallback')
    expect(heading).toContain('Explain eligibility decisions')
    expect(heading).not.toContain('Prepare a sample student journey')
  }
})
