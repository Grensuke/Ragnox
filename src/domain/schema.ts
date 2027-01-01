import { z } from 'zod'

const text = z.string().trim().min(1)
const benefit = z.enum(['Low', 'Medium', 'High'])
export const priorities = { demo: 'Demo readiness', understanding: 'Student understanding' }
export const briefSchema = z.strictObject({
  project: text, question: text,
  hours: z.int().nonnegative(), budget: z.literal(0),
  priority: z.enum(['demo', 'understanding']),
})

const claimSchema = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('Observation'), reasonShown: z.boolean() }),
  z.strictObject({ kind: z.literal('Code claim'), text, citation: text }),
  z.strictObject({ kind: z.enum(['Inference', 'Hypothesis', 'Opinion']), text }),
])

const submissionSchema = z.strictObject({
  source: text, summary: text,
  proposals: z.array(z.strictObject({ key: text, caveat: text })).min(1),
  claims: z.array(claimSchema).min(1),
})

const actionSchema = z.strictObject({
  key: text, title: text, hours: z.int().positive(), cost: z.int().nonnegative(),
  demo: benefit, understanding: benefit,
  benefit: text, objection: text, nextCheck: text,
  conflicts: z.array(text),
})

export const fixtureSchema = z.strictObject({
  sample: z.strictObject({ result: text, reason: text.nullable() }),
  actions: z.array(actionSchema).min(1),
  submissions: z.array(submissionSchema).length(3),
}).refine(({ actions, submissions }) => {
  const keys = new Set(actions.map(a => a.key))
  const proposed = new Set(submissions.flatMap(s => s.proposals.map(p => p.key)))
  return keys.size === actions.length && proposed.size === keys.size
    && new Set(submissions.map(s => s.source)).size === submissions.length
    && actions.every(a => proposed.has(a.key)
      && a.conflicts.every(key => key !== a.key && keys.has(key)))
    && submissions.every(s => new Set(s.proposals.map(p => p.key)).size === s.proposals.length)
}, 'Check duplicate sources, duplicate keys and missing action references.')

export type Brief = z.infer<typeof briefSchema>
export type Priority = Brief['priority']
export type Claim = z.infer<typeof claimSchema>
export type Action = z.infer<typeof actionSchema>
export type Fixture = z.infer<typeof fixtureSchema>
