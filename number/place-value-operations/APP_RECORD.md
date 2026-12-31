# Place value operations

## 31 December 2026 · A separate demonstration

The [addition](./), [subtraction](./?op=subtract) and [multiplication](./?op=multiply) links open the same app at the corresponding operation. The catalogue pairs these with n6, n7 and n8, [Working with numbers](https://ronandownes.github.io/maths-book-pretext/jc-working-with-numbers.html) and [N.1](https://ronandownes.github.io/jcmaths/specification/#N.1). An example can supply integer parameters a and b. For instance, [37 + 8](./?op=add&a=37&b=8) opens at the prediction.

Priors include place value and groups of ten. A pupil should be able to predict the next exchange and explain why it preserves the total. Ask what the carried 1 in 398 + 47 represents. Exchange a hundred across an empty tens column in 502 − 178. Split the multiplier in 23 × 14 and identify why the partial products are 92 and 230. On paper use four columns, squared paper and ten strips for a square. Compare with the written calculation.

Each step has a fixed board and explanation. Back, Next step and Restart move through those steps. Play and Pause use the same states. A transferred block keeps its source colour. The place label and the exchange equation also identify the move. Inputs are non-negative whole numbers up to 9,999. A sum or product must fit four places. For negative differences the board first finds the size of the gap and the last line restores the sign. No pupil data is sent anywhere.

[AfL and quizzes](../place-value/practice.html?topic=add) is a separate activity, shared with the place value board. For subtraction and multiplication use topic=subtract or topic=multiply. A checked question can open a fresh demonstration with its exact pair of operands. This leaves the pupil's question and progress in the practice tab.

## Checks and recovery

Run `node tests/check_block_operations.mjs` and `node tests/check_place_value.mjs`. The preview passed 30,467 traces, including all pairs of two-digit or smaller inputs, exchanges, partial products and negative differences. The catalogue check used the Git tree for paths. On the live route compare the block counts to the written answer at phone and desktop sizes and try pausing, a backward step and a new pair of numbers. A useful next classroom check is whether pupils can predict the second exchange across zero before pressing Next step.

The original release is `4ff8b8d`. Live checks covered all three worked examples, the exchange through zero, pausing, a backward step, the two partial products and a phone layout. The follow-up lets you copy the current example from the address bar. Next step and Play use newly entered operands even if Show has not been pressed. The multiplication notes distinguish multiplying by 30 from multiplying by 10. The earlier Place value board remains at `d0bd19a`.
