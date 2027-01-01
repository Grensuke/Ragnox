import type { Claim, Fixture } from './schema'

// Only the sample field can be checked. Never accept a verdict supplied by a submission.
export function assess(claim: Claim, sample: Fixture['sample']) {
  switch (claim.kind) {
    case 'Observation':
      return {
        text: claim.reasonShown ? 'The sample gives a reason.' : 'The sample gives no reason.',
        status: claim.reasonShown === (sample.reason !== null) ? 'Confirmed' : 'Contradicted',
        detail: 'Sample result: ' + sample.result + ' · Reason: ' + (sample.reason ?? 'blank'),
      } as const
    case 'Code claim':
      return {
        text: claim.text, status: 'Unsupported',
        detail: claim.citation + ' is an invented citation. No repository was inspected.',
      } as const
    default:
      return { text: claim.text, status: 'Unverified', detail: 'No independent check.' } as const
  }
}
