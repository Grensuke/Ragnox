# Ragnox

Ragnox is a decision arena for students building software. Compare approaches, inspect disagreement and choose which ideas to use, combine or reject.

**A1 · Local prototype** — One fictional project with three hand-written submissions. Change the hours or priority to see how the comparison responds. Everything runs in the browser. Reloading clears the history and your choices. There is no live AI, repository inspection or analysis of arbitrary descriptions.

## Run locally

Tested on Windows with Node.js 24.8.0 and npm 11.6.0. From the repository root, install the locked dependencies and open the local address printed by Vite.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run dev -- --host 127.0.0.1
```

For a strict TypeScript check, deterministic domain tests and a production build, run these commands. The last command serves the build locally.

```sh
npm run typecheck
npm test
npm run build
npm run preview -- --host 127.0.0.1
```

With Chrome installed, run `npm run test:browser` for the separate browser regression test. It builds the page, starts a temporary local preview and checks keyboard focus, conflicts, undo and history at 320 × 568. It runs axe after interaction. Set `BROWSER_CHANNEL` to `msedge` to use an installed Microsoft Edge instead.

## One project, two priorities

> We have six hours before we demo our internship finder and no budget for new services. What should we improve first?

1. Start with **Demo readiness**. The two-hour fallback leads. Open its sources to see two different caveats about the same action.
2. Add the lower-ranked eligibility explanation and the fallback. Together they use five hours. Picks are saved automatically for that run. **Reject all** clears the picks and **Undo rejection** restores them.
3. Select **Student understanding** and press **Compare again**. The three-hour explanation now leads. At two hours, the one-hour student journey leads instead. At zero hours, nothing qualifies.
4. Enter a time limit in whole hours starting at zero. Reject all actions or choose a different combination. Open **History** to inspect the original ranking and choices.

## How to challenge the result

The [example](src/fixtures/internshipFinder.ts) defines each action once. The [comparison](src/domain/compare.ts) groups references by key and keeps every source's caveat. It excludes anything beyond the time or $0 budget, including the $12 monitoring suggestion.

For the remaining actions, compare the chosen benefit first, the other benefit second, then prefer less effort. Equal attributes share a rank. For example, the fallback has High demo benefit and Low understanding benefit. Eligibility has Medium and High respectively. Switching the priority reverses their order. Repeating a suggestion gives it no advantage.

These benefits and time estimates are judgments. The [evidence check](src/domain/evidence.ts) can confirm only whether one fictional result contains a rejection reason. Open the engineering submission for an invented file citation and the skeptic's submission for a contradicted observation. Neither verifies a defect.

The [history module](src/domain/history.ts) freezes each comparison and stores choices separately by run. Choosing an action records a preference. Its effectiveness remains untested.

## Broader vision

| Question | What matters |
| --- | --- |
| What should we call this project? | Compare names against the intended audience and style. Report availability checks separately. |
| Which feature should we build? | Group repeated suggestions, keep useful minority ideas and show which actions fit together. |
| Which architecture fits our constraints? | Compare cost, complexity, measured limits and the effort to change course. |
| Why did this break? | Trace competing explanations to code at a specific revision and test the hypotheses. |
| Which fix should we use? | Run the same checks against the baseline and each candidate before comparing speed. |

## First experiment

This prototype tests whether a user can understand and override a recommendation. It cannot establish whether independent investigations improve decisions.

Once live investigations are available, the main experiment will be whether several perspectives improve decisions enough to justify the wait and cost compared with a strong single answer.

## License

No license has been selected.
