# Place value

## Entry points

- [Place value](./) and the [book example](./?value=2345) open Build. The [Junior Cycle lesson](https://ronandownes.github.io/maths-book-pretext/looking-place-value.html) starts with units, tens, hundreds and thousands.
- [One unit](./?value=1&exchange=unit) opens the 1 tab. Show 10 units leads into grouping ten loose units. The first cube, loose units and grouped row use one scale. [Build 1](./?value=1) still shows the digits.
- [Group ten ones](./?value=10&exchange=ones) opens the 10 tab with ten separate units. The earlier [Build 10](./?value=10) link still shows the digits of 10.
- [Regroup 4,967](./?value=4967) and [the same coefficients with x](./?value=4967&base=x) compare powers of ten with powers of an unknown. The algebra catalogue link uses [the book digits](./?base=x).
- The number activity connects to [N.1](https://ronandownes.github.io/jcmaths/specification/#N.1). The algebra view connects to [AF.2](https://ronandownes.github.io/jcmaths/specification/#AF.2) and the [book section on terms and coefficients](https://ronandownes.github.io/maths-book-pretext/algebra-words.html#algebra-vocabulary-definitions).

## 31 December 2026 · Keep the expanded number in view

The Build and Algebra drawings now take the space left after the controls and expanded number have been laid out. This replaces a fixed fraction of screen height that could push the expansion below the fold. Very short windows and open explanations can still scroll, preserving legible blocks. Use [4,211](./?value=4211) to read 4,000 + 200 + 10 + 1 aloud, then increase the tens digit and check the term that changes. The model tests and catalogue checks pass. On the published page, the expanded number fitted at 1,203 × 622, 1,024 × 520 and 360 × 640. All four terms of 9,999 were visible at 320 × 568. The keyboard carry from 4,967 to 5,067 showed a green cube and the correct expansion. The earlier layout is at `c06f0e2`.

## 31 December 2026 · AfL and levelled practice

[AfL and quizzes](./practice.html) opens separately from Build. The original boards retain their controls and use the shared block drawings in `blocks.js`. [Operations](../place-value-operations/) is a separate demonstration. Dot match is still linked at the foot of the page.

Use the three-question check to identify where a pupil needs support. The pupil reads blocks with an empty column, distinguishes a digit from its value and predicts a carry. After the first attempt, a hint targets the likely error. The pupil can retry or open the blue working. The summary distinguishes independent answers, retries and use of worked solutions. Oral explanations are for the pupil or teacher to assess. Progress stays in the current page and switching levels preserves work.

Each level contains six questions. Choose [reading blocks](./practice.html?level=1), [digit value](./practice.html?level=2), [exchanging](./practice.html?level=3) or [algebra](./practice.html?level=4). The algebra questions include a signed coefficient and the distinction between 10x and x². The same page provides [addition](./practice.html?topic=add), [subtraction](./practice.html?topic=subtract) and [multiplication](./practice.html?topic=multiply). The operation levels progress from facts to word problems. For a paper alternative, draw the columns and sketch the blocks, then compare the explanation after answering.

The preview passed the existing place value model checks and a deterministic sample of 10,800 questions covering all topic and level combinations. Run `node tests/check_block_operations.mjs` for arithmetic and response checks. The catalogue check used Git paths. Live checks covered the three marking outcomes, a targeted retry, switching levels, phone layout and carrying a green cube from 4,967. After the first release at `4ff8b8d`, the worked answers were refined to box results within equations and explain how to find missing numbers. Explore blocks now opens the matching number for digit value and exchange questions. The earlier board is at `d0bd19a`.

## 31 December 2026 · Choosing a number

The tabs now follow the columns from left to right, 1,000, 100, 10, 1. This supersedes the earlier ascending tab order. The 1 tab still starts the progression from one cube to ten units.

Build keeps the book start and all existing links. The slider and Random replace the fixed examples. Choose any whole number from 0 to 9,999, predict which digits will change and step by one using the arrows in the number box or the up and down keys. A pupil can explain why 999 becomes 1,000 and why stepping back restores three nines. Show or Enter displays a typed value. Stepping from a typed value also works before Show. Dragging the slider sets the whole number directly. Random always changes the displayed number.

The preview passed `node tests/check_place_value.mjs`, including tab order, ranges, random choices and the arithmetic regressions. For a live check, cross a carry with the arrows and then move the slider. The number, range thumb, four columns and expanded form should agree. Reverting this controls change restores the earlier interface at `3be2f1a`.

## 31 December 2026 · Carrying and coefficients

Priors include counting equal groups, identifying a digit’s place and reading powers. Ask which digits change when one hundred is added to 4,967. A pupil can explain why four original thousands and the ten hundreds now make five thousands. Try ten strips of squared paper, then stack ten such squares.

Build accepts 0 to 9,999. A group of ten forms in its own column. Its colour records the column it came from. Its new position and shape give its value. A second press finishes any pending carry before applying the next operation. Reduced motion skips the movement. Subtracting across a zero splits a larger block. Show starts a new model.

Algebra starts with the current digits on first entry. The two boards keep separate work. The **Use** button copies the current decimal digits again. Braces mark unspecified lengths. The minus sign applies to the coefficient. For magnitudes above twelve the diagram uses an explicit multiplier. Ask whether 9x + x gives a square. Compare 10x with x² at x = 3 and x = 10. Ask pupils to explain why an equality at one value does not justify a general carry.

The local preview passed `node tests/check_place_value.mjs` for all 77,778 valid decimal steps, colour origins, carry chains, expressions and diagram counts. The catalogue check used the Git tree for file paths. Live checks on the first release covered 4,967 + 100, four additions of 10, reversing a carry, signed coefficients, 10x, 10x², keyboard operation, preserving both boards and the 360 px layout. The 1 tab, ten loose cubes and one grouped ten passed live checks at desktop and phone widths. The full older focused-start suite could not launch locally. The parent revision `17788d4` preserves the previous app and catalogue.

## 29 December 2026 · Group ten ones

Pupils who can count to ten predict whether the total changes when they exchange ten units for one ten. Ask which digit records the ten and why the units digit is zero. Pupils can group ten sticks with a band, undo the grouping and explain why they still have ten sticks.

The focused link uses the existing reversible exchange and keeps 10 in Build. Reopening the link restores the original ten units. The other tabs remain available for investigating hundreds and thousands.

## Checks on 29 December

The local Chromium preview passed `python3 tests/check_focused_starts.py` at 360 and 1200 px. Checks cover tapping to group, using the keyboard to split, returning to Build, reloading and opening the original book link. Live deployment is checked with the catalogue. Reverting the focused starts change restores the earlier Build entry. Next, ask pupils to explain how many tens would make one hundred.
