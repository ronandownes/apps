# Count them · development record

## Entry points

- [Classroom activity](https://ronandownes.github.io/apps/number/count-them/?start=question) · maintained in this directory.
- Junior Cycle Number, steps 2.1 and 1.1. The [specification reader](https://ronandownes.github.io/jcmaths/specification/) covers N.1 and U.1. The book’s *Counting on screen* exercise uses [six potatoes](https://ronandownes.github.io/apps/number/count-them/?theme=allotment&scene=potato&count=6&mode=tap&embed=1).
- Run `python3 tests/check_count_them.py` from the repository root with Python Playwright and Chromium. Set `CHROMIUM_PATH` for a system installation.

## Learning and design decisions

Pupils identify one unit and say how many there are. They need the counting words in order. Watch for skipped units and double counting. Ask which objects still need to be counted, then check whether changing the arrangement changes the total.

On 29 December 2026 the tap activity replaced ticks in place with a visible separation. Each tap moves one unit into the next position on the left. Columns grow upwards in fives. The right-hand objects keep their positions. Dots, language and notation share the same count. During counting, Rearrange moves uncounted objects. At the total, it scatters the full collection so pupils can check their answer. Backwards starts with the whole collection.

## Check and release log

The local Chromium preview for `count-stack31` passed touch, mouse, keyboard, 320–1366 px layouts, reduced motion, two-way counting, mixed objects, the embedded potato exercise and all three activity modes. The catalogue route is unchanged. This check covered Chromium only. The release uses the existing Pages route. Revert the stack commit to restore the previous version at `700a9d6a`.

## Next classroom check

Ask pupils to count six potatoes in a different order, tap one already counted and explain why the total still stays at six after Rearrange.

## 29 December 2026 · Count back to zero

[Count back to zero](./?start=backward) opens with the full collection. Pupils predict how many will remain and take one away by tapping an object, pressing the left arrow or using the button. Ask what comes after taking away the last object. On paper, cross out one object at a time and write the number left.

The Activity menu now includes Count back. It stays selected for another scene, a retry or a shared start. Choosing Tap to count restores forward counting. The original classroom and book links still open forwards. Pupils can still change direction once with Count backwards in a forward activity.

Local Chromium checks for `count-back32` passed `python3 tests/check_count_them.py` and `python3 tests/check_focused_starts.py`, including switching language mid-count, reaching zero, restarting and reloading the shared start at 360 and 1200 px. Live deployment is checked with the catalogue. Reverting the focused starts change restores `count-stack31`. Next, ask pupils to predict the first number spoken when one of five objects is taken away.
