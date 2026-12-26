# Keeping track

First Steps • Junior Cycle Number • 25 December 2026

This activity prepares first years for N.1 (number and arithmetic) and U.4 (representing mathematics). Students can already match objects one to one and recognise small groups. Ask for their reasons before discussing methods.

The [catalogue](../../index.html#2.1) opens [Odd one out](index.html). Three pictures have equal totals. The fourth can use any of the four arrangements. Students see the equations only after committing to a picture. Ask a pair to explain how they know the other three agree.

For a first encounter, use [Keep track](index.html#watch) before [Make a tally](index.html#mark) and [Read a tally](index.html#read). A student can replay a sequence or choose a slower pace. The first reading task shows seventeen. [The tree](index.html#tree) connects counting leaves to measuring height. Ask students to change one quantity while keeping the other fixed.

For a paper alternative, show one counter at a time behind a screen, let pupils record each appearance and ask them to swap records. For the visual comparison, use four groups of counters or tactile dots.

The app runs from a single HTML file. Where available, session storage holds only the four scores. There is no account, analytics or submission of student work. The app uses visual cues, so test the pace and offer physical counters where needed.

Run `node number/keeping-track/test.cjs` from the repository root. Check the four choices at phone width, keyboard control of the tally, mode changes, replay and a saved offline copy. Next classroom check: can pupils explain two different arrangements without being shown an equation first?

To withdraw this activity, revert its introduction commit, including the single catalogue entry.

## Count choices · 26 December 2026

[Count choices](index.html#choices) follows the tree and has its own catalogue link under Number and Counting. The original default and five earlier routes remain available. This is a first encounter with SP.1 and U.4, building on equal groups and the [unit of counting](https://ronandownes.github.io/maths-book-pretext/looking-unit-of-counting.html). The follow-up [List the outcomes](https://ronandownes.github.io/apps/statistics-probability/#spaces) applies the idea to trees and tables.

Ask what counts as one. Pupils use a striped shirt and a star shirt with three pairs of shorts, then explain why all outfits appear once. With paper, use two shirt cards and three shorts cards. Draw each different pairing and organise the drawings by shirt. Five counts garments. Six counts outfits. Ask for a prediction before showing the complete rows and the fundamental principle of counting. A numerical attempt unlocks working and six further questions. Pupils can retry, hide the working and switch wording without losing their collection. The last two examples distinguish a missing lunch from a code where the available letters change but their number stays constant. An explanation of that difference is the exit check.

The choices activity uses only page memory and adds no scores or external dependencies. The Node test now checks all seven totals, attempts, duplicate handling, reversible reveals, wording and navigation. The catalogue change adds one deep link to the same file. Check the live link with touch and keyboard after deployment. Revert this change as a unit to withdraw the level. Classroom evaluation is pending.
