# Confidence intervals · Atomic practice preview

## Entry point
- Preview only: https://ronandownes.github.io/apps/lc_statistics_probability/inference/atomic-preview/
- Existing maintained inference route: https://ronandownes.github.io/apps/lc_statistics_probability/inference/
- Shared computation: ../engine.mjs; do not duplicate interval arithmetic.
- Canonical index: https://ronandownes.github.io/lchlmaths/?level=both ; map uses Well Connected 6.x index codes (official syllabus section 1.x).
- Curriculum mapping, partial: notation and sample/population 6.41; sampling variability and interpretation 6.71–6.73; margin shortcut 6.77 as comparison only; HL normal-approximate intervals 6.79–6.710. These are curriculum-index codes, not micro-skill IDs or a claim of full coverage.
- Test: node lc_statistics_probability/inference/atomic-preview/test.mjs

## Design
- Introduce and contrast symbols (N/n, p/p̂, μ/x̄, σ/s, σ²/s², k), with short definitions; the existing engine uses k for the count. Keep p separate from p-value.
- In the visual, central 95% of an approximate normal sampling distribution and its standardised z scale line up with the interval endpoints and the proportion scale. Do not depict p as a random quantity or claim 95% of individual observations fall in a confidence interval. The OL maximum-margin method is distinguished explicitly, not visualised as if identical.
- The model changes n and observed proportion; 8 micro-skill sets, each 10 original questions, shuffled without replacement within a set, feedback and retry, three supported wording variants on the same task model, first-attempt count, keyboard buttons and printable text. No external question copies, no student data.
- Preserve the original live route. No catalogue promotion or full syllabus map yet.

## Next small change
- Pilot with students, verify live desktop/mobile keyboard and screen-reader access, and add paper equivalent sheets. Add visual-to-symbol and symbol-to-visual tasks, confidence changes and sampling simulations; audit SEC tasks against a complete canonical competency map before promotion. Add book section mapping once canonical location is settled.
- Acceptance: n=500, k=150, p̂=.3; normal approximation yields approximately .2598 to .3402; increasing n to 1000 at same proportion narrows it. Incorrect count or operation produces an explanation and allows retry. Changing language support retains current question and progress.

## Release log
| Date | Change | Evidence and gates not run | Route |
| --- | --- | --- | --- |
| 2026-12-18 | Prototype notation, bell curve and atomic sets | Math and generated task checks pass; local browser binary unavailable, live/mobile render and student checks pending | Named preview, not promoted |
