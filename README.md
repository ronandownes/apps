# Well Connected Maths Apps

[Open the app index](https://ronandownes.github.io/apps/) · [Junior Cycle algebra](https://ronandownes.github.io/apps/#4) · [Leaving Cert](https://ronandownes.github.io/apps/#6)

## Junior Cycle sections

[Number](https://ronandownes.github.io/apps/#2) · [All sections in teaching order](https://ronandownes.github.io/apps/#jc-sections) · [Factors and divisibility](https://ronandownes.github.io/apps/#n13)

The working sequence lives in `courseRows` in the root index. Give each relevant link a `data-section` attribute in addition to its original outcome mapping. Separate multiple section keys with spaces. See [the catalogue record](APP_RECORD.md) for links, checks and review status. The section list can grow as we examine more papers. A paper reference such as `O10:8(b)` identifies the 2025 Ordinary Level PDF, page 10, question 8(b). H identifies Higher Level.

[Focused activities](https://ronandownes.github.io/apps/#focused) and [open-ended investigations](https://ronandownes.github.io/apps/#explore) follow the same section order. Use the activity’s `small` text for a focused question or supply `data-focus` to keep a different catalogue description. Use `data-focus-<section key>` when the same app serves different purposes. For an investigation, add `data-explore` with its section key and a matching entry in `investigations` for the question, initial support, extension and optional starting query. For example, compare [n13](https://ronandownes.github.io/apps/#n13) with [open n13](https://ronandownes.github.io/apps/#explore-n13).

## Teaching with the book

Use the [shared lesson guide](https://github.com/ronandownes/maths-book-pretext/blob/main/docs/LESSON_WRITING.md) when writing or revising activities. Match the objects, terms, diagrams and starting values in the book. Introduce the words before asking pupils to use them. Let pupils predict, change the model and explain what they see. Use a short quiz to find out what needs another look. Give a hint that fits the error, let pupils correct it and check with a fresh example.

For a working example see [Recognising Multiples](apps/number/skip-counting-lcm/groups.html) and [the paired lesson](https://ronandownes.github.io/maths-book-pretext/number-multiples-foundations.html). Run `python3 tests/check_multiples.py` to check the model, quiz and links.

## Publishing an app

The root `index.html` is the live catalogue. List each new maths activity there in the same commit that publishes it. Keep Junior Cycle first, followed by Leaving Cert, Transition Year and shared maths tools. Preserve the Science collection.

1. Add one `a.activity` in the relevant topic grid. Give it a direct link, a short title in `strong`, and a clear instruction in `small`. Link to the maintained version, including for activities hosted by a book or another Pages project.
2. Assign Junior Cycle and Leaving Cert apps to Well Connected steps. The app inherits its group’s `data-step` unless you give it its own. Use a space-separated list such as `data-step="2.1 3.2"` for one app that supports two topics. The reader links in `steps` follow Junior Cycle 1–5 and Leaving Cert 6–10. Step 8.1b opens the second part of the Number systems section. The readers hold the full learning outcomes.
3. Use `data-tags` for alternative names and search terms. Additional topic filters can go in `data-topics`, separated by a vertical bar. The group supplies the primary topic. The page builds its jump links and topic list from this markup.
4. Run `python3 tests/check_catalogue.py` from the repository root. With Python Playwright and Chromium installed, `python3 tests/check_app_index.py` checks the numbered contents and Dot match. Check the link on the live site after the Pages deployment, including any external book link. Test touch, mouse and keyboard interaction where relevant.

Keep version archives, copies, routing pages and ordinary reading pages out of the catalogue. A named interactive inside a lesson can link directly to its fragment.

**Do not run the legacy `build_site.py` to rebuild the current homepage.** Its original generated homepage is recoverable in Git history, and the generator refuses to overwrite the new standalone homepage. The notes below document the parked site, not the active navigation.

---

# Maths — Ronan Downes

**One mathematics site.** Number, Algebra, Functions, Geometry, Trigonometry, Statistics, Probability and Combinatorics are the main menus. Every mathematical topic is in its relevant section, regardless of school year or exam level. This is not divided into separate JC, TY and LC books.

## Classroom-ready content included

- **Number:** Sets and subsets.
- **Algebra:** Sequences; Factorising.
- **Geometry:** Rectangle dimensions, perimeter and area (scale-model app).
- **Trigonometry:** Separate Sine, Cosine and Tangent apps, a mixed-ratio app, and the draggable Triangle Rules app.
- **Probability:** Tree diagrams.
- **Statistics:** Describing data.
- **Functions:** Quadratic functions.
- **Combinatorics:** Counting principles.

The Rectangle Explorer is paired with the Book section on variables and geometric models: the Maths lesson embeds the app, and the app links back to the matching Book section.

The Trigonometry apps link directly to their matching Book section. Other sidebar labels are **planned** and deliberately not live links; no empty lesson is represented as finished.

## Publishing

This is a static HTML site. It needs no PreTeXt, Ruby, packages or build workflow on GitHub. In GitHub Pages, set the source to **Deploy from a branch**, branch `main`, directory `/(root)`. The site URL should be `https://ronandownes.github.io/maths/` once GitHub has deployed it.

The generated HTML pages are included in the repository. To edit:

1. Edit `content/catalogue.json` for navigation, and/or `content/pages/*.html` for teaching content.
2. Run `python build_site.py`. It uses only the Python standard library and refuses to overwrite unrelated HTML files.
3. Review the resulting pages, then commit and push when you choose.

Do not edit the generated topic `index.html` files directly; they are rebuilt from the content files. The included `apps/triangle-rules/index.html` and `geometry/rectangle-variables/app.html` are independent of the site generator and remain standalone interactive apps.

## Design

The white document area follows the Education site: width up to 900px, desktop padding 56px top and 72px horizontally, white page on pale grey background, and contextual left navigation. The four-dot branding is based on the original `ronandownes/education` logo and favicon (red, green, blue, black). The header title is simply **Maths**.

## Safety

This ZIP does not delete or modify any existing GitHub repository. If replacing an existing PreTeXt project, back up the repository and Git history **before** deleting or overwriting it. No student names or confidential school materials are included.

## Canonical teaching resources

All student-facing material is in this repository. `Algebra → Factorising` contains HCF, grouping, the interactive expansion/factorisation tool and downloadable PDF worksheets. Maintain `content/pages/factorising.html` as the canonical source and run `python build_site.py` to regenerate the HTML.
