# Polynomial division

The [classroom activity](https://ronandownes.github.io/apps/apps/algebra/polynomial-division/) appears in [Algebra, section af68](https://ronandownes.github.io/apps/#af68), step 4.3. It pairs with [Algebraic Division and Fractions](https://ronandownes.github.io/maths-book-pretext/chapter-algebra-division-fractions.html) and [Junior Cycle AF.3(c)](https://ronandownes.github.io/jcmaths/specification/#AF.3-c). The specification on page 18 covers exact division of quadratics and, at Higher Level, cubics by a linear expression. The two-variable examples and synthetic algorithm are extensions.

## Teaching choices on 1 January 2027

Students predict the quotient degree, find its leading and constant terms, and recover a missing middle coefficient. They use multiplication to check. Priors include expansion, signed arithmetic, degree and coefficients. A frequent error is omitting a zero coefficient, especially for a difference of cubes. The table reveals each product and each sum separately. The last column holds the remainder. For a divisor with leading coefficient other than one, the final step explains the scaling.

Three examples each lead into six original questions. The first example revisits the linked book's algebraic fraction. Keep the question still, with green prompts and blue working. Use a register change to vary wording while preserving all values. A submitted attempt unlocks solutions even if it is incorrect. Responses remain in memory for the session. A learner may work on paper and enter the signed coefficients. No names or scores go to a server.

## Checks and maintenance

The source for the three sets is questions.js. notation.js contains pre-rendered MathML used by the local renderer. Run node render.cjs with KaTeX 0.16.22 available after editing formula strings. The app has no third-party runtime dependencies. Stable links include #linear-0, #quadratic-0 and #cubes-0. The activity contains no publisher scans or worked examples copied from the private reader.

The browser test in tests/check_polynomial_division.py covers keyboard, touch, a wrong middle coefficient and retry, wording, methods, coefficient inputs, topic links, and screen fit. The catalogue tests are tests/check_catalogue.py and tests/check_app_index.py. Review the activity in a classroom before drawing conclusions about student understanding. The exit question asks students to reason about a change in the remainder on paper.

The first release is one catalogue entry and one new activity. Revert the introducing commit to remove the activity and listing together. A future useful check is to ask pupils to explain why a zero constant in a divisor needs a different method.

## Classroom PowerPoint

The download beside the wording selector contains the same 21 questions with one slide per method. Start Slide Show and click or press Space to advance. The normal editing view shows complete solutions. The file is a classroom export. Keep the question data in questions.js authoritative and regenerate the slide export when questions or methods change. The deck contains native text, no scanned pages and no external links.
