# Factorial explorer · development record

## Entry points
- Maintained route: https://ronandownes.github.io/apps/lc_statistics_probability/counting/factorials/ (Leaving Cert → Counting 6.1).
- Book partner: [Probability 51 · Factorials](https://ronandownes.github.io/maths-book-pretext/lc-ol-counting-factorials.html). [Counting outcomes](https://ronandownes.github.io/learning-outcomes/?subject=lc-ordinary#statistics-and-probability).
- Tests: `node tests/check_factorials.mjs`; `python3 tests/check_factorials.py` with Playwright and Chromium (set `CHROMIUM_PATH` or `FACTORIALS_URL` where needed).

## Learning and design decisions
- Starting with distinct books on a shelf, pupils can explain each decreasing factor, distinguish 7! from the first four factors, and justify why the plotted graph is discrete. Use 0! = 1 (one empty arrangement), not zero.
- Plot points for integers only, never connect them. Default window is 0–9, with windows up to 15 and a named logarithmic alternative, without changing any exact values. A slider, increment buttons and exact table duplicate the pointer action. A text readout states the selected point and its expansion.
- Blue is working; green is a named cue or confirmation; red only corrects a response; grey and black are structural. Reading registers change wording, never mathematical conditions or task state.
- Mental run: build 2! through 9! using the previous product. Correct entries reveal the recurrence; 840 at 7! gets a specific missing-factors hint. This practice is separate from the book’s static reading.
- Keep the paired lesson and student route. The separate Arrange or select? app is unchanged.

## Next small change
- Classroom trial: ask pupils why 0! and 1! have the same height and why a line is not drawn between them. Listen for integer input vs. same output.

## Check and release log
| Date/version | Change and rationale | Evidence and gates not run | Route/status/rollback |
| --- | --- | --- | --- |
| 2026-12-18 / 1 | Publish dedicated discrete explorer; graph, exact table, comparison, prediction and two checks | Node model checks all 16 exact values, bounds, 7! and 840, both scales and duplicate 0!/1! height. Python browser regression supplied; live verification recorded separately. | New route and catalogue entry in a focused commit; revert the commit to roll back. |
| 2026-12-18 / live verification | Checked both explorer and mental run on the stable route | Desktop Chrome: default 10 points through 9!, no joining paths, resized windows, linear/log, language and selection, 0!, full and partial products, keyboard table; exact mental run 2!–9!, 840 retry and reset. No app console errors. Browser regression includes narrow and touch cases; no phone/touch tested in this run. | Live app source `5cd749f81a2cf9ace17d88b1b8f1886034b1fcec`. |

## Quick Mental Drill reuse
- Mount the shared `assets/mental-drill.js` and `assets/mental-drill.css` on a uniquely identified container. Call `WellConnectedDrill.mount(container, questions, {sizes:[6,9,12], initial:6})`. A question needs a stable `id`, literal `prompt`, integer `answer`, a gentle `hint` and a worked `explain`. Optional `wide:true` requests two columns; optional `accept(text)` and `inputMode` support a later non-integer task.
- All entries remain in memory when the number of questions changes; the drill is untimed, does not send anything, and has an explicit clear action. No answers or hints show before an attempt. Enter checks one cell; Check answers checks only visible attempts.
- Factorial set: fluency through 6!, then 0!, reverse questions, comparisons and factors that cancel, not rote recitation of larger values. The previous graph and mental sequence remain separate. Test with `node tests/check_mental_drill.mjs` and the existing factorial browser regression.
- Verified live at the existing route (source `7a83b091bfe6511a654923a00a1d86f986e1087f`): downloaded deployed HTML, CSS and JavaScript; ran an isolated DOM walkthrough for all counts, layout state, labels, blank handling, per-cell/batch checking, retention and reset. Actual browser and phone layout were not exercised in this pass; the browser regression is prepared.
