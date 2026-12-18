# Factor Trees · development record

## Entry points
- Maintained route: https://ronandownes.github.io/apps/number/factor-trees/ (Junior Cycle → Number → 2.1).
- Book section: [Prime Factors and Common Factors](https://ronandownes.github.io/maths-book-pretext/factors-multiples-primes-practice.html), source ID `factors-multiples-primes-practice` in the Factors and Multiples chapter. [Junior Cycle N.1](https://ronandownes.github.io/jcmaths/specification/#N.1), Number and arithmetic.
- Tests: `node tests/check_factor_trees.mjs`; `CHROMIUM_PATH=/usr/bin/chromium python3 tests/check_factor_trees.py`.

## Learning and design decisions
- Pupils can decompose a whole number using exact non-trivial division, verify that each pair multiplies to its parent, compare two distinct decompositions and explain why repeated prime factors matter.
- Priors: multiplication, division, equal groups, remainder, prime and composite. Predictions, vocabulary, optionally expanded worked example (12), simple discovery and independent 84 task.
- 2026-12-18: Start both trees at 360 (teacher's example from [The Atoms of Arithmetic](https://www.youtube.com/watch?v=btstvjSagpI&t=230s), 3:50–5:15); let pupils choose any divisor and any terminal node, including a prime. Failed and trivial divisions leave the tree untouched. For manageable arrays, place remainders **above** full rows. Circles identify prime leaves. Different routes may include composite divisors. Only show the named theorem after two distinct complete trees and a correct comparison. Examples are not proof.
- Four language registers share the same state and mathematical operations; student input is local and is not stored. Start numbers 1–9999, with 1 explicitly neither prime nor composite. Two trees may be restarted independently; undo applies to the selected tree. Maintain keyboard-native controls, the logo and blue working / green cues.

## Next small change
- Live: classroom trial on phone/desktop, especially following a long unbalanced tree. Review whether students prefer the test controls adjacent to each tree.
- Acceptance: 360 → 2 × 180 → ... and 360 → 10 × 36 → ...; reject dividing 45 by 2; compare both lists as 2 × 2 × 2 × 3 × 3 × 5. Try 11 and 1.
- Out of scope: altering the book's publishing settings or replacing existing Number Studies, sieve and Prime Factor Lab.

## Check and release log
| Date/version | Change and rationale | Evidence and gates not run | Route/status/rollback |
| --- | --- | --- | --- |
| 2026-12-18 / 1 | New learner-driven two-tree discovery activity | Model test passed (all 9,999 allowed integers' primality, factor products, alternative paths, failure, undo and boundaries). Catalogue links checked against existing Git tree. Browser regression script supplied; installed Chromium launcher lacks its browser binary, so local actual-browser test not yet run. Book source/outcome route inspected, live book availability unverified. | New route and catalogue entry in a focused commit; revert that commit to roll back. |

| 2026-12-18 / live verification | Checked deployed app and catalogue | Actual Chrome browser: division by 7 rejected with remainder 3; both different 360 trees completed with identical prime lists; correct comparison revealed theorem, language support changed without loss of state; 12 ÷ 5 via keyboard showed remainder 2 above 2 complete rows of 5; no page-console errors. Catalogue link, book page and N.1 reader opened. Narrow phone viewport override did not take effect; actual mobile/touch and complete automated browser suite remain outstanding. | Deployed and verified at the stable student URL; source commit bea27c71e02614ea2cc4e57d47f1365daded0107. |

| 2026-12-18 / practice modes | Kept the same app route and added a scaffold ladder: Guided suggests the least prime; Choose keeps divisor buttons/manual entry; Challenge hides suggestions and asks for a divisor and quotient. Mode changes preserve both trees. The step-through 72 example does not alter practice state. | Model regression passes for 1–9,999, both 72 paths, 60 ÷ 7 gives remainder 4, wrong quotients and alternate factors. Browser test covers real inputs, modes and mobile dimensions; deployment/runner checks recorded separately. | Revert the focused practice-modes commit to roll back. |
| 2026-12-18 / practice modes live check | Verified the upgraded maintained route | Live desktop Chrome: both 72 paths, keyboard, mode/register changes, undo, challenge remainder/wrong quotient/exact split, 11/1/decimal boundaries and isolated worked example. Phone-sized and physical touch not verified; full local Python browser suite needs a Chromium executable. | Live at the stable student link. Source commit `bf1fdd022264671f351a74f49239c057efe9dc33`. |
