# Junior Cycle app catalogue

The [Apps homepage](https://ronandownes.github.io/apps/) opens Number. [All sections](https://ronandownes.github.io/apps/#jc-sections) shows the provisional teaching order across all four subject strands. Choosing a section opens a question and the available activities, book links and selected past-paper questions. The original outcome views remain reachable, including [N.1](https://ronandownes.github.io/apps/#2.1). Shared skills continue to appear under the Unifying strand.

## 29 December 2026

A pupil can find the same topic by its teaching section and by its learning outcome. For example, open n13 to predict, build and count rectangles, justify completeness, then try the 2025 Ordinary Level Q8(b) on factors of 36. A pupil who counts a rotation twice can try reversing the row length and comparing the saved factor pair.

Keep the course flexible as the specification, exam papers, marking schemes and teaching texts are reviewed. The draft has 90 sections, including 34 in Number. The expected range of 80–120 is a planning estimate. The original specification remains separate. Reference papers use their own level labels within one course. Some sections have a question but no interactive yet.

The catalogue is maintained in index.html. Keep the keys in courseRows stable and use data-section to reuse an activity across sections. The displayed numbers follow row order. Section keys, book file names and outcome codes serve different purposes. An inserted section needs a new, unused key and a regression check for existing links. Selected 2025 examples refer to the [exam register](https://github.com/ronandownes/maths-book-pretext/tree/main/docs/exam-audit) and link to the original paper by PDF page. They represent a first pass. Do not infer completion of the marking-scheme audit.

The local preview covered keyboard and phone navigation, every section, focused entry points for fractions and revision, the rectangle investigation and the original outcome routes. Run tests/check_catalogue.py, tests/check_app_index.py, tests/check_sections.py and tests/check_rectangles.py. Individual linked apps have separate tests. Reverting the catalogue release recovers the earlier layout. The next check is to compare pupils’ explanations of completeness for 30 and 36.

## 29 December 2026 · Focused and open-ended activities

The [focused view](https://ronandownes.github.io/apps/#focused) keeps the 90 sections in teaching order. In this revision, 78 have activities. The other 12 retain a question for discussion. Keep similar starts when pupils are looking for different things. For example, pupils can read a marked point on a number line before they try placing one themselves.

The [open-ended view](https://ronandownes.github.io/apps/#explore) begins with 22 investigations across the four strands. Each has an optional **A way in** and **Take it further**. Pupils can start without either prompt. For n13, compare how pupils organise the rectangles for 30 with how they choose totals, make predictions and check a claim of their own. Keep the numbers aligned when switching between views.

The catalogue checks cover section order, mobile and keyboard navigation, the support prompts and direct starts. Use tests/check_focused_starts.py for counting back and grouping ten ones. The changes are recoverable together through Git history.
