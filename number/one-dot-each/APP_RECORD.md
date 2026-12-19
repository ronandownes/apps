# One dot each · development record

## Entry points

- Student URL: https://ronandownes.github.io/apps/number/one-dot-each/
- First Year book: https://ronandownes.github.io/maths-book-pretext/jc-looking-at-numbers.html#looking-one-dot-each
- Junior Cycle U.4, representing a situation physically and diagrammatically; a preparation activity, not full coverage. The app catalogue groups this with counting and representation.
- Test: `node number/one-dot-each/test.mjs`

## Learning and design decisions

- A pupil pairs each puppy with exactly one dot, with no extras on either side; draws four or six dots; then moves six dots to make a square of four and a pair of two without changing the total. Prior: saying the counting words and recognising a dot as a mark for one thing.
- Distinct original puppy pictures make the correspondence meaningful. Any unused dot is valid. Matching stamps and accessible pair labels show the correspondence without using arrows. Reusing an already paired dot gives feedback and leaves the original matching intact.
- Use spoken or written number words but no numerals, formal sets terminology or function notation. Plain and Compact wording share all mathematical state. Use tap, click or keyboard rather than requiring drag.
- Paper equivalent: draw one dot by each puppy, then draw the same collection in a different arrangement and explain whether the count changed. No individual data is saved or transmitted.

## Check and release log

| Date | Change | Evidence and gates | Route |
| --- | --- | --- | --- |
| 2026-12-19 | Initial activity and catalogue listing. | Node interaction regression covers arbitrary pairs, rejected reuse, state through wording changes, drawing both targets, rearranging and resetting. | Stable URL above. Roll back by reverting the release commit. |
