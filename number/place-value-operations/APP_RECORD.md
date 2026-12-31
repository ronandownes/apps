# Place value operations

## 31 December 2026 · Two sets before regrouping

Addition and subtraction now start with a separate row of blocks for each number. This supersedes adding one digit at a time to a single visible set. Both numbers, the signs and place names identify the sets. Play and Next step use the same positions. Back restores a complete frame. The multiplication demonstration, quiz routes and existing example links are unchanged.

* [398 + 47](./?op=add&a=398&b=47) brings like blocks together in every column. Stop at 3 hundreds, 13 tens and 15 units. Ask what will move and what will stay. The dotted frames pick out tens. Each group packs into its new shape in the original column before it moves left. Check that the red square contributes 100 regardless of its colour. [999 + 1](./?op=add&a=999&b=1) continues all the way to a green thousand.
* [502 − 178](./?op=subtract&a=502&b=178) matches blocks of the same shape. The lower blocks move up and the matched pieces are crossed out. Ask pupils why removing 102 from each set leaves 400 − 76 and the same difference. A hundred splits into ten tens and a ten into ten units. Match again and read 324. Exchange only from the upper set. If the second number is larger, find the positive gap first and restore the minus sign. On paper use two aligned rows of sketches and cross out identical pairs.

Priors are reading each column and exchanging a group of ten. A pupil can explain why a carry changes the counts but preserves the total, and why crossing out the same value twice preserves the difference. Reduced motion keeps the stages and the marks. A next classroom check is to ask pupils to predict the pattern before stepping through 1,000 − 1.

The two-set preview passed the arithmetic and diagram tests, including the value of both sets at every step, exact matching, split and carry colours, a negative gap and a chain of three carries. The previous single-set version is recoverable at `2ddb991`.

The first live check at `553b2ec` confirmed 398 + 47, the two matches in 502 − 178, keyboard operation on the original board, and the 360 px layout. Comparing the pictures revealed that separate scales could make four rods look longer than nine. The revised diagram uses the same scale for both rows of a place. A regression test compares the SVG dimensions. The board shares vertical space with the buttons and equation so controls remain accessible on shorter screens.

The published two-set board fitted at 1,203 × 622 and 360 × 640. Play took 999 + 1 through all three exchanges to a green thousand. Keyboard stepping back restored the ten hundreds with one red square. Both rows now fill their full column width, with equal space for matching pieces. The book and learning outcome links opened successfully.

## 31 December 2026 · A separate demonstration

The [addition](./), [subtraction](./?op=subtract) and [multiplication](./?op=multiply) links open the same app at the corresponding operation. The catalogue pairs these with n6, n7 and n8, [Working with numbers](https://ronandownes.github.io/maths-book-pretext/jc-working-with-numbers.html) and [N.1](https://ronandownes.github.io/jcmaths/specification/#N.1). An example can supply integer parameters a and b. For instance, [37 + 8](./?op=add&a=37&b=8) opens at the prediction.

Priors include place value and groups of ten. A pupil should be able to predict the next exchange and explain why it preserves the total. Ask what the carried 1 in 398 + 47 represents. Exchange a hundred across an empty tens column in 502 − 178. Split the multiplier in 23 × 14 and identify why the partial products are 92 and 230. On paper use four columns, squared paper and ten strips for a square. Compare with the written calculation.

Each step has a fixed board and explanation. Back, Next step and Restart move through those steps. Play and Pause use the same states. A transferred block keeps its source colour. The place label and the exchange equation also identify the move. Inputs are non-negative whole numbers up to 9,999. A sum or product must fit four places. For negative differences the board first finds the size of the gap and the last line restores the sign. No pupil data is sent anywhere.

[AfL and quizzes](../place-value/practice.html?topic=add) is a separate activity, shared with the place value board. For subtraction and multiplication use topic=subtract or topic=multiply. A checked question can open a fresh demonstration with its exact pair of operands. This leaves the pupil's question and progress in the practice tab.

## Checks and recovery

Run `node tests/check_block_operations.mjs` and `node tests/check_place_value.mjs`. The preview passed 30,467 traces, including all pairs of two-digit or smaller inputs, exchanges, partial products and negative differences. The catalogue check used the Git tree for paths. On the live route compare the block counts to the written answer at phone and desktop sizes and try pausing, a backward step and a new pair of numbers. A useful next classroom check is whether pupils can predict the second exchange across zero before pressing Next step.

The original release is `4ff8b8d`. Live checks covered all three worked examples, the exchange through zero, pausing, a backward step, the two partial products and a phone layout. The follow-up lets you copy the current example from the address bar. Next step and Play use newly entered operands even if Show has not been pressed. The multiplication notes distinguish multiplying by 30 from multiplying by 10. The earlier Place value board remains at `d0bd19a`.
