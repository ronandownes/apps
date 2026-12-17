'use strict';
(() => {
  if (!new URLSearchParams(location.search).has('deck')) return;
  const decks = {
    tao: {
      title: 'Terence Tao — learning habits',
      url: 'https://terrytao.wordpress.com/career-advice/does-one-have-to-be-a-genius-to-do-maths/',
      source: 'Inspired by Terence Tao’s “Does one have to be a genius to do maths?”',
      cards: [
        [
          'What can I do if my first attempt stalls?',
          'Return to a problem after a first attempt.',
          'What will you try differently this time?',
        ],
        [
          'How can I check my foundations?',
          'Rebuild a rule from something you already understand.',
          'Name a foundational idea that helps you factorise.',
        ],
        [
          'What can I learn from someone else’s solution?',
          'Compare your approach with a worked solution.',
          'Which step would you borrow? Why?',
        ],
        [
          'How could I use a conversation to get unstuck?',
          'Talk through a difficult step with someone else.',
          'What question would you ask about your current topic?',
        ],
        [
          'How can I connect two ideas?',
          'Connect a new idea to one you know.',
          'Give an example of two connected mathematical ideas.',
        ],
      ],
    },
    descartes: {
      title: 'René Descartes — five takeaways',
      url: 'https://plato.stanford.edu/entries/descartes-mathematics/',
      source: "Stanford Encyclopedia of Philosophy: Descartes' Mathematics",
      cards: [
        [
          'Who was René Descartes?',
          'A French mathematician and philosopher (1596–1650).',
          'What connection did he develop?',
        ],
        [
          'When did Descartes publish La Géométrie?',
          'La Géométrie was published in 1637.',
          'Why is this work important?',
        ],
        [
          'Which two branches of maths did he connect?',
          'Algebra and geometry can describe the same relationships.',
          'Give an equation and describe its graph.',
        ],
        [
          'Where does the name Cartesian come from?',
          'Cartesian coordinates are named after Descartes.',
          'How do two coordinates locate a point?',
        ],
        [
          'What is the equation of a circle centred at the origin?',
          'In modern notation, x² + y² = r² describes a circle centred at the origin (r > 0).',
          "Explain using Pythagoras' theorem.",
        ],
      ],
    },
    polya: {
      title: 'Our problem-solving questions',
      url: 'https://press.princeton.edu/books/paperback/9780691164076/how-to-solve-it',
      source: 'Adapted from George Pólya’s How to Solve It (1945)',
      cards: [
        [
          'Understand · What do I know already?',
          'Say what you need to find. Identify the facts, limits and skills you can start with.',
          'Which definition or first principle could get you started?',
        ],
        [
          'Plan · Which tools might help?',
          'Try a simpler case, draw a diagram or work backwards. Look for a pattern.',
          'Why might your chosen strategy help?',
        ],
        [
          'Try it · How do I know my plan is working?',
          'Try your plan. Explain why each step works. Change the plan if you get stuck.',
          'Which mathematical law supports your calculation?',
        ],
        [
          'Look back · What will I use again?',
          'Check your answer. Compare methods. Explain why the pattern holds and when it fails.',
          'Which method will you adopt? How will you practise it and rebuild it if you forget?',
        ],
      ],
    },
    squares: {
      title: 'Perfect squares — positive coefficients',
      url: '/maths-book-pretext/algebra-spiral-practice.html#algebra-spiral-metacognition',
      source: 'First Steps in Maths · Revisit, Connect, Extend',
      cards: [
        [
          'What is the first term of (2x + 5)²?',
          '(2x)² = 4x².',
          'Why must both the coefficient and variable be squared?',
        ],
        [
          'Find the middle term of (2x + 5)².',
          '2 × 2x × 5 = 20x.',
          'Explain where the factor of 2 comes from.',
        ],
        [
          'What is the constant term of (2x + 5)²?',
          '5² = 25.',
          'Why is this the product of the two constants?',
        ],
        [
          'Expand (2x + 5)².',
          '(2x + 5)² = 4x² + 20x + 25.',
          'Derive this by multiplying the equal brackets.',
        ],
        [
          'Factorise 9x² + 42x + 49.',
          '9x² + 42x + 49 = (3x + 7)².',
          'Check the middle term and verify by expanding.',
        ],
      ],
    },
    signed: {
      title: 'Perfect squares — changing the sign',
      url: '/maths-book-pretext/algebra-spiral-practice.html#algebra-spiral-metacognition',
      source: 'First Steps in Maths · Revisit, Connect, Extend',
      cards: [
        [
          'How do you expand (a − b)²?',
          '(a − b)² = a² − 2ab + b².',
          'Why does the constant square remain non-negative?',
        ],
        ['Expand (2x − 5)².', '(2x − 5)² = 4x² − 20x + 25.', 'Explain the sign of each term.'],
        [
          'Factorise 9x² − 42x + 49.',
          '9x² − 42x + 49 = (3x − 7)².',
          'How do you know the middle coefficient is correct?',
        ],
        [
          'Is (a − b)² always equal to a² − b²?',
          '(a − b)² is not generally a² − b².',
          'Give a numerical counterexample.',
        ],
        [
          'What happens when the two signs differ in (a − b)(a + b)?',
          '(a − b)(a + b) = a² − b².',
          'Why do the middle terms cancel here but not in a perfect square?',
        ],
      ],
    },
  };
  const $ = (id) => document.getElementById(id);
  const requested = new URLSearchParams(location.search).get('deck');
  let key = Object.hasOwn(decks, requested) ? requested : 'polya',
    visible = [],
    ratings = [],
    showCues = true;
  function load() {
    try {
      const r = JSON.parse(localStorage.getItem('fcm-recall-' + key) || '[]');
      return decks[key].cards.map((_, i) => (['secure', 'revisit'].includes(r[i]) ? r[i] : ''));
    } catch {
      return decks[key].cards.map(() => '');
    }
  }
  function save() {
    try {
      localStorage.setItem('fcm-recall-' + key, JSON.stringify(ratings));
    } catch {}
  }
  function el(tag, txt, cls) {
    const e = document.createElement(tag);
    if (txt !== undefined) e.textContent = txt;
    if (cls) e.className = cls;
    return e;
  }
  function btn(txt, fn) {
    const b = el('button', txt);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }
  function eyeIcon(b, shown) {
    const ns = 'http://www.w3.org/2000/svg',
      s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('fill', 'none');
    s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '1.8');
    const p = document.createElementNS(ns, 'path');
    p.setAttribute(
      'd',
      'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    );
    s.append(p);
    if (!shown) {
      const l = document.createElementNS(ns, 'path');
      l.setAttribute('d', 'M3 3l18 18');
      s.append(l);
    }
    b.prepend(s);
  }
  function update(i) {
    const c = $('cards').children[i],
      v = visible[i],
      e = c.querySelector('.eye');
    e.setAttribute('aria-label', (v ? 'Hide' : 'Reveal') + ' card ' + (i + 1));
    c.querySelector('.answer').hidden = !v;
    c.querySelector('.empty').hidden = v;
    e.textContent = v ? 'Hide' : 'Reveal';
    eyeIcon(e, v);
    e.setAttribute('aria-expanded', String(v));
    c.querySelector('.cue').textContent =
      i + 1 + '. ' + (showCues ? decks[key].cards[i][0] : 'Recall the idea');
    c.querySelector('.rating').textContent =
      ratings[i] === 'secure' ? 'Secure' : ratings[i] === 'revisit' ? 'Revisit' : '';
    c.querySelectorAll('[data-rating]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.rating === ratings[i]));
      b.disabled = !v;
    });
  }
  function status() {
    const n = ratings.filter((x) => x === 'secure').length;
    $('status').textContent =
      n +
      ' of ' +
      ratings.length +
      ' self-rated secure · ' +
      ratings.filter((x) => x === 'revisit').length +
      ' to revisit';
    $('toggle').textContent = visible.some(Boolean) ? 'Hide all' : 'Reveal all';
  }
  function render() {
    const root = $('cards');
    root.replaceChildren();
    decks[key].cards.forEach((item, i) => {
      const c = el('article', undefined, 'card'),
        top = el('div', undefined, 'top'),
        cue = el('div', undefined, 'cue'),
        eye = btn('', () => {
          visible[i] = !visible[i];
          update(i);
          status();
        });
      eye.className = 'eye';
      eye.setAttribute('aria-controls', 'answer-' + i);
      top.append(cue, eye);
      const answer = el('div', undefined, 'answer');
      answer.id = 'answer-' + i;
      answer.append(el('p', item[1]), el('p', item[2], 'reason'));
      const empty = el('div', 'Think first, then reveal.', 'empty');
      const actions = el('div', undefined, 'actions');
      for (const [v, t] of [
        ['secure', 'I can defend this'],
        ['revisit', 'Revisit'],
      ]) {
        const b = btn(t, () => {
          ratings[i] = v;
          save();
          update(i);
          status();
        });
        b.dataset.rating = v;
        actions.append(b);
      }
      actions.append(el('span', undefined, 'rating'));
      c.append(top, answer, empty, actions);
      root.append(c);
      update(i);
    });
    const source = el('a', decks[key].source);
    source.href = decks[key].url;
    source.target = '_blank';
    source.rel = 'noopener';
    $('source').replaceChildren(source);
    $('context-link').href = key === 'polya' ? '?mode=own' : './';
    $('context-link').textContent =
      key === 'polya' ? 'Use these questions on your own problem →' : 'Try the perfect squares problem →';
    status();
  }
  function choose(k) {
    key = k;
    visible = decks[key].cards.map(() => false);
    ratings = load();
    $('deck').value = key;
    render();
  }
  for (const [label, ids] of [
    ['Learning to learn', ['polya', 'tao']],
    ['Algebra', ['squares', 'signed']],
    ['History of maths', ['descartes']],
  ]) {
    const group = el('optgroup');
    group.label = label;
    for (const id of ids) group.append(new Option(decks[id].title, id));
    $('deck').append(group);
  }
  $('deck').addEventListener('change', (e) => {
    choose(e.target.value);
    history.replaceState(null, '', '?deck=' + key);
  });
  $('toggle').addEventListener('click', () => {
    const v = !visible.some(Boolean);
    visible.fill(v);
    visible.forEach((_, i) => update(i));
    status();
  });
  $('cues').addEventListener('click', () => {
    showCues = !showCues;
    $('cues').textContent = showCues ? 'Cues on' : 'Cues off';
    $('cues').setAttribute('aria-pressed', String(showCues));
    visible.forEach((_, i) => update(i));
  });
  $('reset').addEventListener('click', () => {
    ratings.fill('');
    save();
    visible.forEach((_, i) => update(i));
    status();
  });
  choose(key);
})();
