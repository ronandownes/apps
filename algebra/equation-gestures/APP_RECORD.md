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

## The pocket problem · 1 January 2027

[What comes next?](versions/pocket-v1/) is a separate preview for the addition case in [First equations](https://ronandownes.github.io/maths-book-pretext/algebra-first-equations.html), Junior Cycle [AF.4](https://ronandownes.github.io/jcmaths/specification/#AF.4). The classroom route and V3 are unchanged.

Pupils model an unknown starting count after adding three to reach seven. The first narrated film ends with the question. The second shows why setting aside any three works. The prior skills are counting, addition and subtraction. Success means choosing the next equivalent line, explaining why equality is preserved and checking the original total. A valid later line gets a prompt to fill the gap. A one-sided operation gets a targeted retry. Keep the numbers and the pupil's place when changing language. Step narration uses the shared English voice controls. Both films have embedded narration, visible captions and text transcripts.

For a quick check, choose the shorter equation first, then build the full operation on both sides. Match the reasons and try the six paper items, including the comparison problem. Review whether pupils distinguish the identity of the three counters from their number. The release is isolated to the preview directory and this record. Revert the preview commit to remove it.

## 1 January 2027 · What was in my pocket?

[Start with the pocket](https://ronandownes.github.io/apps/algebra/equation-gestures/pocket.html) opens the first lesson alongside the existing [equation tools](./). The old routes and the archived versions remain available. This lesson is paired with [Algebra AF11.1](https://ronandownes.github.io/maths-book-pretext/algebra-first-equations.html) and shares the first six exercises in order. The three-view proposal above concerns the wider solver.

**Priors.** Pupils can count a collection, describe a change and interpret the equals sign. Use the [primary reminder](https://ronandownes.github.io/maths-book-pretext/primary-equations.html) as needed. The starting count stays hidden until the pupil reasons about the total. Show a complete equation before naming an expression. The meaning of each expression stays with it when the two sides swap. Ask which step preserves equality and undoes the last operation. Give separate feedback for valid but unhelpful moves.

| Internal skill | What a pupil can show | Junior Cycle | App and paper evidence |
| --- | --- | --- | --- |
| pocket-model | Define the unknown, write the whole equation and read it each way. | [AF.2(c)](https://ronandownes.github.io/learning-outcomes/?subject=jc-maths#AF.2-c) and AF.2(a) | Pocket and Equation. On paper draw a bag plus three dots opposite seven dots. Explain the left-hand side. |
| pocket-inverse | Choose a reversible step and verify the resulting value. | [AF.4(a)](https://ronandownes.github.io/learning-outcomes/?subject=jc-maths#AF.4-a) and AF.2(b) | Solve and Practise. Write out both subtractions and check the original equation. |
| pocket-interpret | Explain why the context matters for a negative solution. | AF.4(a) | Apply. Compare a pocket count with a temperature in degrees Celsius. |

Use Everyday, Classroom or Formal at any point. The mathematical state remains shared. On paper use the chapter diagram, the two sets of six questions and the temperature task. Only the first set is repeated here. Responses live in the current tab in memory. Restart clears them. There is no pupil data collection.

**Checks.** Run `python3 tests/check_pocket.py` with Playwright and Chromium, setting CHROMIUM_PATH when using a system executable. POCKET_URL can point to the deployed route. The release was exercised locally with keyboard, mouse and emulated touch at 320, 375, 768 and 1280 pixels across all three language options. Inspect the physical activity with a class before drawing conclusions about pupil understanding.

The optional film controls reuse the two captioned video files and posters in `versions/pocket-v1/`. The question is offered after pupils count all seven, and the explanation follows the attempt to solve. Keep the four media assets available if you retire the standalone preview.
