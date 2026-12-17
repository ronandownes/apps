'use strict';
(() => {
  const get = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const mode = params.has('deck') ? 'recall' : params.get('mode') === 'own' ? 'own' : 'example';
  get(mode).hidden = false;
  get(mode + '-link').setAttribute('aria-current', 'page');
  if (mode === 'recall') return;

  if (mode === 'own') {
    // Keep responses in the page only. Print a wrapping text copy so long answers are not clipped.
    const prompts = [
      [
        '1. Understand',
        'What do I know already?',
        'Identify the facts and any restrictions. Which definition or first principle could I start from?',
      ],
      [
        '2. Plan',
        'Which tool could help me?',
        'Try a diagram, a simpler case or working backwards. What pattern do I expect?',
      ],
      [
        '3. Try it',
        'Why does each step work?',
        'Explain a step to someone else. If I get stuck, what could I change?',
      ],
      [
        '4. Look back',
        'How can I check and compare?',
        'Test my answer against the original problem. Which of two methods is clearer, and why?',
      ],
      [
        '',
        'When does the pattern work?',
        'Change one detail. Can I find a counterexample? Can I explain why the rule holds in general?',
      ],
      [
        '',
        'What will I add to my toolbox?',
        'Name the method I will adopt or refine. When will I use it? How could I rebuild it if I forgot it?',
      ],
      [
        '',
        'How will I practise it?',
        'Write a fresh problem to try tomorrow without notes. What will tell me I have understood?',
      ],
    ];
    prompts.forEach(([heading, label, tip], i) => {
      const row = document.createElement('section');
      row.innerHTML =
        (heading ? '<h3>' + heading + '</h3>' : '') +
        '<label for="note' +
        i +
        '">' +
        label +
        '</label>' +
        '<p id="tip' +
        i +
        '">' +
        tip +
        '</p>' +
        '<textarea autocomplete="off" rows="2" id="note' +
        i +
        '" aria-describedby="tip' +
        i +
        '"></textarea>';
      get('prompts').append(row);
    });
    for (const note of document.querySelectorAll('textarea')) {
      const copy = document.createElement('div');
      copy.className = 'paper';
      note.after(copy);
      window.addEventListener('beforeprint', () => {
        copy.textContent = note.value;
      });
    }
    get('print').onclick = () => window.print();
    return;
  }

  const stages = [...document.querySelectorAll('.stage')];
  const steps = [...document.querySelectorAll('.steps button')];
  const parts = [...document.querySelectorAll('.part')];
  const nextLabels = [
    'Try a simpler case',
    'Try the original problem',
    'Look back',
    'Generalise the pattern',
    'Use it in reverse',
    'Back to the start',
  ];
  let position = 0;
  function select(container, index) {
    [...get(container).children].forEach((el, i) => el.setAttribute('aria-pressed', String(i === index)));
  }
  function options(container, action) {
    [...get(container).children].forEach((button, i) => {
      button.onclick = () => {
        select(container, i);
        action(i);
      };
    });
  }
  function move(to, focus = true) {
    position = to;
    const active = Math.min(3, position);
    steps.forEach((button, i) => {
      if (i === active) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
      stages[i].hidden = i !== active;
    });
    parts.forEach((part, i) => {
      part.hidden = i !== position - 3;
    });
    select('reviews', position - 3);
    get('back').hidden = !position;
    get('next').textContent = nextLabels[position] + ' →';
    if (focus) {
      const heading = stages[active].querySelector('h2');
      heading.focus({ preventScroll: true });
      if (heading.getBoundingClientRect().top < 0) get('work').scrollIntoView({ block: 'start' });
    }
  }
  steps.forEach((button, i) => {
    button.onclick = () => move(i);
  });
  options('reviews', (i) => move(i + 3, false));
  get('next').onclick = () => move((position + 1) % nextLabels.length);
  get('back').onclick = () => move(Math.max(0, position - 1));
  move(0, false);

  function feedback(id, correct, text) {
    const reply = get(id);
    reply.className = correct ? 'right' : 'hint';
    reply.textContent = text;
  }
  const guess = get('guess');
  guess.oninput = () => {
    get('check-guess').hidden = !guess.value;
    get('guess-reply').textContent = '';
  };
  get('predict').onsubmit = (event) => {
    event.preventDefault();
    const correct = /^\+?0*20(?:\.0*)?$/.test(guess.value.trim());
    feedback(
      'guess-reply',
      correct,
      correct
        ? 'Yes, 20 works. Can you explain where the 20 comes from?'
        : 'Try starting with the two end terms below. Once you have the bracket, multiply it by itself.',
    );
  };
  options('ends', (i) =>
    feedback(
      'ends-reply',
      i === 1,
      [
        'Check the first term. Squaring 4x gives 16x². Which number has square 4?',
        'Yes. (2x)² gives 4x² and 5² gives 25. We still need to account for the middle term.',
        'Check the last term. Squaring 25 gives 625. Which positive number has square 25?',
      ][i],
    ),
  );

  // The same multiplication table works with negative terms. The cells are products, not areas.
  function grid(a, b) {
    const x = (n) => (n === 1 ? '' : n) + '<i>x</i>';
    const sign = b < 0 ? '−' : '+';
    const cross = (b < 0 ? '−' : '') + x(Math.abs(a * b));
    const constant = (b < 0 ? '−' : '') + Math.abs(b);
    const first = x(a * a) + '²';
    return (
      '<div class="model maths"><table aria-label="Multiply the row and column terms">' +
      '<thead><tr><th>×</th><th scope="col">' +
      x(a) +
      '</th><th scope="col">' +
      constant +
      '</th></tr></thead>' +
      '<tbody><tr><th scope="row">' +
      x(a) +
      '</th><td>' +
      first +
      '</td><td class="cross">' +
      cross +
      '</td></tr>' +
      '<tr><th scope="row">' +
      constant +
      '</th><td class="cross">' +
      cross +
      '</td><td>' +
      b * b +
      '</td></tr></tbody></table>' +
      '<div><div>(' +
      x(a) +
      ' ' +
      sign +
      ' ' +
      Math.abs(b) +
      ')²</div>' +
      '<div>= ' +
      first +
      ' <mark>' +
      sign +
      ' ' +
      x(Math.abs(a * b)) +
      ' ' +
      sign +
      ' ' +
      x(Math.abs(a * b)) +
      '</mark> + ' +
      b * b +
      '</div>' +
      '<div>= ' +
      first +
      ' <mark>' +
      sign +
      ' ' +
      x(Math.abs(2 * a * b)) +
      '</mark> + ' +
      b * b +
      '</div></div></div>'
    );
  }
  options('cases', (i) => {
    get('simple').innerHTML = grid(1, i + 1);
  });
  select('cases', 0);
  get('simple').innerHTML = grid(1, 1);

  let minus = false;
  const input = get('coefficient');
  function clearAnswer() {
    get('middle-reply').textContent = '';
    get('change-sign').hidden = true;
  }
  function signCase(index) {
    minus = index === 1;
    select('signs', index);
    const op = minus ? '−' : '+';
    get('square').innerHTML = '(2<i>x</i> ' + op + ' 5)²';
    get('operator').textContent = op;
    input.value = '';
    input.setAttribute('aria-label', minus ? 'Number after the minus sign' : 'Number after the plus sign');
    get('products').open = false;
    get('working').innerHTML = grid(2, minus ? -5 : 5);
    clearAnswer();
  }
  options('signs', signCase);
  signCase(0);
  input.oninput = clearAnswer;
  get('middle').onsubmit = (event) => {
    event.preventDefault();
    const raw = input.value.trim().replace('−', '-');
    const n = Number(raw);
    const ok = /^\+?\d+(?:\.0*)?$/.test(raw) && n === 20;
    let message = 'Multiply 2x by 5. How many times does this product occur?';
    if (ok)
      message = minus
        ? 'Yes. The two products are −10x and −10x, giving −20x. The last term stays positive because (−5)(−5) = 25.'
        : 'Yes. The two products are 10x and 10x. Together they give 20x. What will change if you subtract 5 instead?';
    else if (minus && n < 0)
      message = 'The minus sign is already in place. Enter just the size of the coefficient.';
    else if (n === 10)
      message = 'That accounts for one product. Find the other one in the grid and add them.';
    else if (!/^\+?\d+(?:\.0*)?$/.test(raw))
      message = 'Enter a positive number. The sign and the x are already in place.';
    feedback('middle-reply', ok, message);
    get('change-sign').hidden = !ok || minus;
  };
  get('change-sign').onclick = () => {
    signCase(1);
    input.focus();
  };

  options('near', (i) =>
    feedback(
      'near-reply',
      i === 1,
      i === 1
        ? 'Correct. Twice the product of 2x and 5 is 20x. A square with these end terms can have 20x or −20x in the middle, so 21x fails.'
        : 'Check the middle term too. Can two equal products of 2x and 5 add up to 21x?',
    ),
  );

  // The first task matches the signed recall example. Later rounds include near misses.
  let round = 0;
  function practise() {
    const a = round ? 2 + (round % 5) : 3;
    const b = round ? 2 + ((3 * round) % 8) : 7;
    const negative = round % 4 === 0 || round % 4 === 3;
    const near = round % 3 === 1;
    const coefficient = 2 * a * b + (near ? 1 : 0);
    const sign = negative ? '−' : '+';
    const answer = near ? 2 : Number(negative);
    get('target').innerHTML = a * a + '<i>x</i>² ' + sign + ' ' + coefficient + '<i>x</i> + ' + b * b;
    const buttons = ['+', '−'].map((op) => '<button>(' + a + '<i>x</i> ' + op + ' ' + b + ')²</button>');
    get('practice').innerHTML = buttons.join('') + '<button class="neither">Neither</button>';
    get('practice-reply').textContent = '';
    options('practice', (i) => {
      const reason = near
        ? 'The middle term would have to be ' + 2 * a * b + 'x or −' + 2 * a * b + 'x. Neither square works.'
        : 'The cross-products give ' +
          (negative ? '−' : '') +
          2 * a * b +
          'x, so the square is (' +
          a +
          'x ' +
          sign +
          ' ' +
          b +
          ')².';
      feedback(
        'practice-reply',
        i === answer,
        i === answer
          ? 'Correct. ' + reason
          : 'Try again. Compare twice the product of ' +
              a +
              'x and ' +
              b +
              ' with the middle term. Check the sign as well.',
      );
    });
  }
  get('another').onclick = () => {
    round++;
    practise();
    get('practice').firstElementChild.focus();
  };
  practise();
})();
