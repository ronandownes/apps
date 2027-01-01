# Number Studies

The original [Number Studies](./) still opens on prime factors. The [rectangle investigation](./?rectangles=30) is a second entry into the same app. Its links lead to the [Number section](../../#n13), [Factors and divisibility](https://ronandownes.github.io/maths-book-pretext/looking-factors.html) and [N.1](https://ronandownes.github.io/jcmaths/specification/#N.1).

## 29 December 2026 · Investigating rectangles

Pupils use equal rows and remainders to decide whether a rectangle exists, count different arrangements and justify completeness. They can do the same task with counters or squared paper. Start with a prediction, then vary the row length. A complete arrangement must have at least two rows and two columns. Turning it does not add another solution. Squares count once. Preserve the prediction and saved list when wording changes.

The investigation shares the existing pair enumeration and SVG renderer. The expected counts for 3, 5, 6, 30 and 36 are 0, 0, 1, 3 and 4. After the list is complete, the optional explanation bounds the shorter side. Ask a partner to explain the stopping rule before revealing it. No written explanation is collected or automatically graded.

Run `python3 tests/check_rectangles.py` with Playwright and Chromium (set `CHROMIUM_PATH` when needed). The local preview checks the default Number Studies route, every allowed row width, incomplete rows, duplicate rotations, squares, retry, keyboard and touch at 360 and 1200 px. Deployment and external links are checked separately with the catalogue. The previous version is available in Git before this change. A useful next check is whether pupils can justify the stopping point for 36 without opening the explanation.

## 29 December 2026 · Comparing different totals

The [open investigation](./?rectangles=12&explore=1) starts with 12 counters and returns to [n13 investigations](../../#explore-n13). The focused route keeps its five original totals. The open route accepts every whole number from 3 to 100. Pupils can look for totals that make exactly one rectangle, compare the largest counts over an interval and justify why they have found every arrangement. The optional **A way in** suggests turning an arrangement of six counters. **Take it further** invites a prediction and a search for a counterexample.

After pupils check a complete list, a bar, a count and the dimensions appear beside previous results. The table shows only totals they have completed, including those with no valid rectangles. Each total appears once. Changing the total resets the current attempt. The completed totals survive a reload in the same tab using session storage. If storage is unavailable, the comparison lasts for the current page. **Clear results** empties the comparison. No pupil details are recorded.

The rectangle test checks both entry points at 360 and 1200 px, including boundary values, repeated attempts, disclosure of results only after completion, reload and clearing. In class, ask pupils to explain how they know they have found a maximum for their chosen interval.

## 1 January 2027 · 30 or 31 counters?

[30 or 31 counters?](30-or-31.html) is a focused lesson for [factors](../../#n13) and [primes](../../#n14). Pupils use equal rows and remainders to explain why an odd number can be composite. A successful explanation gives a counterexample and justifies why the shorter side check is sufficient. The [book example](https://ronandownes.github.io/maths-book-pretext/factors-intro.html) uses 12, 13 and 15. The outcome is [N.1(d)](https://ronandownes.github.io/jcmaths/specification/#N.1-d). On paper, draw the arrays, then ask a partner to challenge the reason given for 31.

The lesson opens at Try it. The direct links [Show me](30-or-31.html#show), [Read](30-or-31.html#read), [Teach it](30-or-31.html#teach), [Quiz](30-or-31.html#quiz) and [Test](30-or-31.html#test) use the same source. Keep these stages about one question. The earlier saved-list activity and open investigation retain their URLs.

The six-question quiz gives hints, working and retries. The test shows empty placeholders until Start. Five questions are selected from four parallel forms. A deadline of 5, 10 or 15 minutes runs through navigation and reloads in the same tab where session storage works. The test marks the last saved answers at expiry or submission. Results remain local. This self-test offers no identity verification, secure timing or central collection.

Run `python3 tests/check_30_or_31.py` with Playwright and Chromium. Local checks covered the two catalogue routes, keyboard and touch, remainders and rotations, wording changes, retries, hidden questions, clock, reload, submission, review and all four forms at widths from 320 to 1203 px. Additional checks covered switching tabs, expiry during confirmation and unavailable storage. The existing catalogue, section, rectangle and app index checks also passed. Revert this lesson’s commit to recover the prior catalogue. In class, listen for a pupil explaining why 35 refutes the claim and why 31 still has no qualifying rectangle.
