# Linear Equations · development record

## Entry points

- [Maintained source](index.html) and [stable student entry](https://ronandownes.github.io/apps/algebra/equation-gestures/).
- [V3 source](versions/v3/index.html) and [V3 Concept Builder preview](https://ronandownes.github.io/apps/algebra/equation-gestures/versions/v3/?activity=concept). This is a separate preview link, not a replacement for the stable route.
- The [shared App Agent guide](../../docs/APP_AGENT.md) applies. Confirm current companion book and outcome links from the maintained app and canonical index before changing them.

## Design decisions · 17 December 2026

**Discussed, not built:** briefly show three representations of one equation, then let the pupil focus on Number Line, Balance or Equation. Keep the same question, applied operation and undo when changing view. Say the same mathematical operation in each. Use grouped, labelled quantities on the balance, not a row of unit counters. Ask two things: “What exactly undoes adding 4?” and “Where do we subtract 4 to keep equality?”

**Current code context:** V3 already includes grouped balance blocks. Its number-line points illustrate a balance change, not a fixed-unit drag/tap task. Inspect current source again before working on either version.

## First proposed preview, if requested

Start with `x + 4 = 12`. In the Number Line view, the point at 12 marks the shared value if the equation holds, not an initial value of `x`. Choose a tick on a fixed unit scale by dragging the point, tapping a tick or using the keyboard. Apply the same move to both sides. Show the action and why it preserves equality.

- **Subtract 4:** the marker goes from 12 to 8. In Balance, remove one +4 block from each side (the right starts as +4 and +8). In Equation, show `x + 4 − 4 = 12 − 4`, then `x = 8`. Verify with `8 + 4 = 12`.
- **Subtract 3:** a legal step gives `x + 1 = 9`. Explain that equality is preserved but `x` is not isolated. Allow another subtraction of 1 or undo and retry; do not snap to 8 or mark the operation invalid.
- Check every input method, switching views before and after the operation, commentary for direction versus amount, undo, and one fresh inverse-operation check. Do not alter the stable URL or promote this design automatically.

## Check and release log

| Date | Change | Evidence and limits | Status |
| --- | --- | --- | --- |
| 2026-12-18 | Recorded the three-view proposal and baseline | Documentation only; the proposed interaction has not been built or browser-tested | Proposed; no app release |
