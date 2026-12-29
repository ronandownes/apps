# Number Studies

The original [Number Studies](./) still opens on prime factors. The [rectangle investigation](./?rectangles=30) is a second entry into the same app. Its links lead to the [Number section](../../#n13), [Factors and divisibility](https://ronandownes.github.io/maths-book-pretext/looking-factors.html) and [N.1](https://ronandownes.github.io/jcmaths/specification/#N.1).

## 29 December 2026 · Investigating rectangles

Pupils use equal rows and remainders to decide whether a rectangle exists, count different arrangements and justify completeness. They can do the same task with counters or squared paper. Start with a prediction, then vary the row length. A complete arrangement must have at least two rows and two columns. Turning it does not add another solution. Squares count once. Preserve the prediction and saved list when wording changes.

The investigation shares the existing pair enumeration and SVG renderer. The expected counts for 3, 5, 6, 30 and 36 are 0, 0, 1, 3 and 4. After the list is complete, the optional explanation bounds the shorter side. Ask a partner to explain the stopping rule before revealing it. No written explanation is collected or automatically graded.

Run `python3 tests/check_rectangles.py` with Playwright and Chromium (set `CHROMIUM_PATH` when needed). The local preview checks the default Number Studies route, every allowed row width, incomplete rows, duplicate rotations, squares, retry, keyboard and touch at 360 and 1200 px. Deployment and external links are checked separately with the catalogue. The previous version is available in Git before this change. A useful next check is whether pupils can justify the stopping point for 36 without opening the explanation.
