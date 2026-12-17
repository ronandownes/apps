# Normal distribution · Version 4

The [interactive lesson](https://ronandownes.github.io/apps/lc_statistics_probability/normal_distribution/) accompanies the [Higher Level book](https://ronandownes.github.io/maths-book-pretext/lc-normal-curves.html). The calculator opens inside the activity. Formulae & Tables follows the selected page.

## Reading the table

Choose a row and a column in either order. The blue cell shows the area to the left of the non-negative z-value. Try row 2.0 and column 0.05 on page 37. The area is 0.9798. On a keyboard use the arrow keys on a heading or cell. In practice, the table starts blank.

**Calculator & table** opens the same lookup beside the calculator. On a phone, use **Calculator** and **Normal table** to switch views. For the right tail, key in 1 −, choose **Insert area**, then press = or EXE. The result is 0.0202, also shown as 101/5000 in exact form. [Try the calculator at z = 2.05](https://ronandownes.github.io/calculator/compare/?table=normal&z=2.05#both).

## Classroom sequence

1. [Why do normal curves look different?](https://ronandownes.github.io/apps/lc_statistics_probability/normal_distribution/#curves) Compare the differences from a 500 ml target. Change the mean and spread of A independently. Reset to match the book. Mark −4, 2 and 14 ml, subtract each mean and divide by the step size. All three are two steps above the mean. Use page 34 to name the calculation. Discuss why skewed data would stay skewed.
2. Read the bell curve and describe a z-score as a signed distance in standard deviations.
3. Locate a positive z-score on pages 36–37. Enter 2.10, then compare 2.01. Open the integral to see how area relates to the printed probability.
4. Read the same table backwards, starting with 0.9750. Try 0.9500 for a midpoint and 0.9990 for repeated rounded entries.
5. Reflect a negative boundary and its shaded tail. Practise subtracting a four-place decimal from one.
6. Apply the results to right tails, intervals, standardisation, introductory two-tailed p-values and linked Higher Level papers.

For topics 2–6, append /reading, /fluency, /problem-solving or /looking-back to the lesson fragment. For example, use [one minus](https://ronandownes.github.io/apps/lc_statistics_probability/normal_distribution/#complement/fluency) for typed answers. Every topic has /practice and /worksheet. Questions are original variants. Scores belong to the current session.

## Maintenance

- curves.mjs draws the opening comparison and the three linked scales. Machine settings and questions live in normal.mjs.
- normal.mjs calculates the table and supplies the question bank. Probabilities use integer ten-thousandths. For an inverse lookup, show every equally close printed cell. Select the one closest to the numerical quantile unless a pupil selects a specific tied cell.
- tasks.mjs holds reading tasks, typed practice, contextual problems and checks.
- normal-table.mjs and normal-table.css supply the grid, heading buttons and keyboard navigation to both this lesson and the calculator. The calculator loads these files on demand from the published apps site.
- app.mjs connects the table to the graph, the calculator, formative assessment and printable sheets.
- Run `node test.mjs` to check the table, inverse calculations, complements and question generators.

[Formulae and Tables, p. 36](https://ronandownes.github.io/ft/#page=36) · [Continuation, p. 37](https://ronandownes.github.io/ft/#page=37) · [SEC](https://www.examinations.ie/exammaterialarchive/) · [Question bank](https://ronandownes.github.io/past_papers_lc_maths_hl/?view=questions)
