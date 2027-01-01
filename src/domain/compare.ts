import { assess } from './evidence'
import { briefSchema, fixtureSchema, priorities, type Action, type Priority } from './schema'

const levels = { Low: 0, Medium: 1, High: 2 }
const other = (p: Priority): Priority => p === 'demo' ? 'understanding' : 'demo'
type Merit = Pick<Action, Priority | 'hours'>

// The first differing criterion decides. Zero means a genuine tie.
function difference(a: Merit, b: Merit, priority: Priority) {
  for (const key of [priority, other(priority)]) {
    const delta = levels[b[key]] - levels[a[key]]
    if (delta) return { delta, reason: priorities[key] + ' is ' + a[key] + ' vs ' + b[key] }
  }
  return { delta: a.hours - b.hours, reason: 'Effort is ' + a.hours + 'h vs ' + b.hours + 'h' }
}

function order<T extends Merit>(actions: T[], priority: Priority) {
  const sorted = [...actions].sort((a, b) => difference(a, b, priority).delta)
  let rank = 1
  return sorted.map((a, index) => {
    const previous = sorted[index - 1]
    if (previous && difference(previous, a, priority).delta) rank = index + 1
    return { ...a, rank }
  })
}

export function compare(input: unknown, data: unknown) {
  const brief = briefSchema.parse(input)
  const { sample, submissions, actions } = fixtureSchema.parse(data)
  const originals = submissions.map(s => ({
    ...s, checks: s.claims.map(c => ({ kind: c.kind, ...assess(c, sample) })),
  }))
  const groups = actions.map(action => {
    const sources = submissions.flatMap(s => s.proposals
      .filter(p => p.key === action.key)
      .map(p => ({ source: s.source, caveat: p.caveat })))
    const reasons: string[] = []
    if (action.cost > brief.budget) reasons.push('Costs $' + action.cost + ' with a $0 budget.')
    if (action.hours > brief.hours) reasons.push('Needs ' + action.hours + 'h with ' + brief.hours + 'h available.')
    return { ...action, sources, reasons }
  })
  const excluded = groups.filter(a => a.reasons.length)
  const eligible = groups.filter(a => !a.reasons.length)
  const ranked = order(eligible, brief.priority)
  const [first, second] = ranked
  let reason = 'No action fits the current limits.'
  if (first && !second) reason = 'Only one action fits the current limits.'
  if (first && second) {
    reason = second.rank === 1
      ? 'The leaders tie on both benefits and effort.'
      : difference(first, second, brief.priority).reason + ' for “' + second.title + '”.'
  }

  const alternative = other(brief.priority)
  const switched = order(eligible, alternative).filter(a => a.rank === 1)
  const leaders = ranked.filter(a => a.rank === 1)
  const changesLead = switched.length !== leaders.length
    || switched.some(a => !leaders.some(b => b.key === a.key))
  const titles = (items: Action[]) => items.map(a => '“' + a.title + '”').join(' and ')
  let change = 'Switching priorities keeps the same lead. A revised estimate could change the order.'
  if (changesLead) {
    change = 'Prioritize ' + priorities[alternative].toLowerCase() + ' to put ' + titles(switched) + ' first.'
  } else {
    // A newly affordable action may still rank below the current leader.
    const challengers = excluded.filter(a => a.cost <= brief.budget
      && (!first || difference(a, first, brief.priority).delta < 0))
    if (challengers.length) {
      const hours = Math.min(...challengers.map(a => a.hours))
      const next = order(challengers.filter(a => a.hours === hours), brief.priority)
      change = 'Allow ' + hours + 'h to put ' + titles(next.filter(a => a.rank === 1)) + ' first.'
    }
  }

  const criteria = [priorities[brief.priority], priorities[alternative], 'Lower effort']
  return { brief, sample, originals, criteria, ranked, excluded, reason, change }
}

export type Result = ReturnType<typeof compare>
