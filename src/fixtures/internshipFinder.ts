import type { Brief, Fixture } from '../domain/schema'

export const initialBrief: Brief = {
  project: 'Internship finder',
  question: 'What should we improve before showing our internship finder to students?',
  hours: 6, budget: 0, priority: 'demo',
}

// Estimates and benefits are authored once per action. Each source keeps its own caveat.
export const example: Fixture = {
  sample: { result: 'Not eligible', reason: null },
  actions: [
    {
      key: 'fallback', title: 'Rehearse a fallback', hours: 2, cost: 0,
      demo: 'High', understanding: 'Low', conflicts: [],
      benefit: 'Practice switching to a saved search if the live demo stalls.',
      objection: 'A smooth recovery still leaves students guessing why they were rejected.',
      nextCheck: 'Try the full demo offline. A reliable existing fallback would reduce the value of rehearsal.',
    },
    {
      key: 'eligibility', title: 'Explain eligibility decisions', hours: 3, cost: 0,
      demo: 'Medium', understanding: 'High', conflicts: [],
      benefit: 'Show the unmet requirement beside each rejected internship.',
      objection: 'Writing accurate explanations could take more than three hours if the rules are unclear.',
      nextCheck: 'Check whether rejection reasons are already available to the interface.',
    },
    {
      key: 'journey', title: 'Prepare a sample student journey', hours: 1, cost: 0,
      demo: 'Medium', understanding: 'Medium', conflicts: [],
      benefit: 'Walk through one fictional student’s search, rejection and next match.',
      objection: 'A single example may hide edge cases that other students encounter.',
      nextCheck: 'Ask a classmate to explain the rejection after the walkthrough.',
    },
    {
      key: 'monitoring', title: 'Buy hosted monitoring', hours: 1, cost: 12,
      demo: 'High', understanding: 'Low', conflicts: [],
      benefit: 'Use a paid alert to spot outages before the demo.',
      objection: 'An alert cannot restore the demo.',
      nextCheck: 'Check whether an existing free tool is sufficient.',
    },
  ],
  submissions: [
    {
      source: 'Product UX',
      summary: 'Give students a useful next step when they see “Not eligible”.',
      proposals: [
        { key: 'eligibility', caveat: 'Show only rules the team can explain accurately.' },
      ],
      claims: [
        { kind: 'Observation', reasonShown: false },
        { kind: 'Inference', text: 'The missing reason may make the result feel arbitrary.' },
      ],
    },
    {
      source: 'Engineering reliability',
      summary: 'Protect the live search path and plan for an outage.',
      proposals: [
        { key: 'fallback', caveat: 'Refresh the saved results before rehearsing.' },
        { key: 'monitoring', caveat: 'Setup consumes part of the remaining time.' },
      ],
      claims: [
        { kind: 'Code claim', text: 'The matcher drops multi-word skills.', citation: 'src/matcher.ts:42' },
        { kind: 'Hypothesis', text: 'Campus Wi-Fi could interrupt a live search.' },
      ],
    },
    {
      source: 'Time-constrained skeptic',
      summary: 'Keep the story small enough to practice from start to finish.',
      proposals: [
        { key: 'journey', caveat: 'Include one rejection as well as a successful match.' },
        { key: 'fallback', caveat: 'Label saved data clearly so nobody mistakes it for a live search.' },
      ],
      claims: [
        { kind: 'Observation', reasonShown: true },
        { kind: 'Opinion', text: 'One clear example is worth more than another feature.' },
      ],
    },
  ],
}
