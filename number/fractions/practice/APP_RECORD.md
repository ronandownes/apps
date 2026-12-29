# Fractions · development record

Maintained at /apps/number/fractions/practice/ alongside the existing reading page and fraction strips. Junior Cycle Number, catalogue 2.2 (N.2) and 1.4 (U.4). The book link opens the JC learning paths. Six sections follow the skills of Text & Tests 1 chapter 3 with original practice and a mixed exit ticket.

Identify the whole, mark equal parts and explain an equivalent fraction. Pupils need counting and equal sharing. Watch for reversing part and whole. A week uses seven cells, a year three rows of four, an hour twelve five-minute blocks. Marking is optional and preserved on wording changes. On paper draw the same boxes and label the whole before calculating.

Initial release checks in Chromium at 360 and 1100 px covered 138 slots, answer acceptance, overflow, reversed week fraction, retry, keyboard marking and retained selections. Run tests/check_app_index.py for navigation. tests/check_catalogue.py also reports an unrelated unlisted inference preview. Next check spoken fractions with classroom voices. No pupil data stored. Revert the introduction commit to withdraw.

On 29 December 2026 the catalogue added section links for equivalence, comparison, addition, multiplication and division. The optional start parameter selects an existing activity before the first question. Unrecognised values and links without it still open Time in words. The check_sections.py test covers all five entries.

The second catalogue pass on 29 December 2026 adds five more starting points. Use `?start=shaded` to identify a shaded fraction, `line` to read a number line, `subtract` for subtraction, `units` to compare quantities and `brackets` to work with brackets. Each opens the existing exercise with the rest of the practice menu still available. tests/check_sections.py verifies the five selections and the original default.
