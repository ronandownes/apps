(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const modes = ['explore', 'model', 'quiz'];
  let total = 12, size = 3, slide = 0, index = 0, round = 0, questions = [];
  const limit = 24;
  const groups = n => n + (n === 1 ? ' group' : ' groups');
  const times = (a, b) => a + ' × ' + b + ' = ' + a * b;
  const node = (tag, cls, text) => {
    const item = document.createElement(tag);
    item.className = cls;
    if (text !== undefined) item.textContent = text;
    return item;
  };

  // Each tray is one group. Its label is the running total, except for
  // a dashed, incomplete tray, whose label counts the remaining counters.
  function draw(n, k, highlight = 0) {
    const board = byId('picture');
    const full = Math.floor(n / k), left = n % k;
    const columns = Math.ceil(n / k);
    board.replaceChildren();
    board.style.setProperty('--cols', Math.max(1, columns));
    board.setAttribute('aria-label', groups(full) + ' of ' + k + ' counters, ' +
      left + ' left over. ' + (full ? 'Running totals ' +
      Array.from({length: full}, (_, i) => (i + 1) * k).join(', ') + '.' : ''));
    if (!n) board.append(node('div', 'zero', '0 counters'));
    for (let col = 1; col <= columns; col++) {
      const partial = col > full;
      const stack = node('div', 'stack' + (partial ? ' partial' : '') + (col === highlight ? ' emphasis' : ''));
      const tray = node('div', 'tray');
      for (let j = 0; j < k; j++) {
        tray.append(node('span', partial && j >= left ? 'dot gap' : 'dot'));
      }
      stack.append(tray, node('span', 'label', partial ? '+' + left : col * k));
      board.append(stack);
    }
  }

  function read(equation, sentence) {
    byId('sum').textContent = equation;
    byId('explanation').textContent = sentence;
  }
  function explore() {
    const full = Math.floor(total / size), left = total % size;
    byId('total').textContent = total + (total === 1 ? ' counter' : ' counters');
    byId('size').value = size;
    byId('less').disabled = byId('empty').disabled = !total;
    byId('more').disabled = total === limit;
    byId('add').disabled = total + size > limit;
    byId('add').textContent = 'Add a group (+' + size + ')';
    draw(total, size);
    if (left) {
      read(full + ' × ' + size + ' + ' + left + ' = ' + total,
        left + ' left over. ' + total + ' is not a multiple of ' + size + '.' +
        (total + size - left > limit ? ' How many can you take away to leave only full groups?' : ' How many more would fill the group?'));
    } else if (total === 0) {
      read(times(0, size), 'Zero groups leave nothing over. 0 is a multiple of ' + size + '. Add one group to find the first positive multiple.');
    } else {
      read(times(full, size), groups(full) + ' of ' + size + '. ' + total + ' is a multiple of ' + size + '.');
    }
  }
  for (const [id, change] of [['less', -1], ['more', 1]]) {
    byId(id).onclick = () => { total += change; explore(); };
  }
  byId('add').onclick = () => { total += size; explore(); };
  byId('empty').onclick = () => { total = 0; explore(); };
  byId('reset').onclick = () => { size = 3; total = 12; explore(); };
  byId('size').onchange = e => { size = Number(e.target.value); explore(); };

  const steps = [
    [3, 'What makes one group?', '1 × 3 = 3', 'I put three counters together. Every new group must have just as many. These are equal groups.', 1],
    [9, 'What will come after nine?', '3 + 3 + 3 = 9', 'I touch each group once and count aloud. Three, six, nine. I need one more group of three.', 3],
    [12, 'What does each number tell me?', '4 × 3 = 12', 'I see 4 groups with 3 in each. The numbers I multiply, 4 and 3, are factors. The answer, 12, is the product.', 4],
    [12, 'Which way round do I say it?', '4 × 3 = 12', 'I can use all twelve in groups of three. So 12 is a multiple of 3. Reading it the other way, 3 is a factor of 12.'],
    [13, 'Does thirteen work too?', '4 × 3 + 1 = 13', 'One counter is left over. I cannot make another group of three yet. How many more do I need?'],
    [15, 'How do I check?', '5 × 3 = 15', 'Two more fill the group. Now I can say “15 is a multiple of 3 because five groups of three make fifteen.”', 5]
  ];
  function modelling() {
    const [n, title, equation, text, emphasis] = steps[slide];
    byId('progress').textContent = 'Step ' + (slide + 1) + ' of ' + steps.length;
    byId('question').textContent = title;
    draw(n, 3, emphasis);
    read(equation, text);
    byId('back').disabled = !slide;
    byId('forward').textContent = slide === steps.length - 1 ? 'Try the quiz' : 'Next';
  }
  byId('back').onclick = () => { slide--; modelling(); };
  byId('forward').onclick = () => {
    if (slide === steps.length - 1) { choose('quiz'); byId('question').focus(); }
    else { slide++; modelling(); }
  };

  // Use fresh values for a recheck. Keep the same question and picture after
  // a misconception so that the learner can act on feedback immediately.
  function makeQuiz() {
    const [a, b, d] = [[3, 4, 5], [4, 5, 3], [5, 3, 4], [2, 6, 4]][round % 4];
    const n = a * b;
    round++;
    return [
      { n, k: b, ask: 'I add one more group of ' + b + '. What is the new total?',
        answer: n + b, why: 'Each new group adds ' + b + '. ' + n + ' + ' + b + ' = ' + (n + b) + '.',
        errors: [[n + 1, 'That adds just one counter. Count the counters in a whole group.'],
          [n, 'That is the total now. Start there and count on by ' + b + '.']], after: n + b },
      { n, k: b, ask: 'Which sentence describes the picture?',
        answer: n + ' is a multiple of ' + b + '.', why: times(a,b) + '. Now say it the other way. “' + b + ' is a factor of ' + n + '.”',
        errors: [[n + ' is a factor of ' + b + '.', 'Point to the total. The two numbers you multiplied are its factors. Which word describes the total?'],
          [b + ' is a multiple of ' + n + '.', 'Can you make even one group of ' + n + ' from ' + b + ' counters? Read the sentence the other way round.']] },
      { n: 3*d + 1, k: d, ask: 'How many more counters will complete the last group of ' + d + '?',
        answer: d - 1, why: 'One was already there. Add ' + (d - 1) + ' to complete the group. Now ' + times(4,d) + '.',
        errors: [[1, 'One counter is already in the last group. Count the empty spaces.'],
          [d, 'That would add a whole group. Use the counter already there.']], after: 4*d },
      { n: 0, k: b, ask: 'Which statement about zero is true?',
        answer: '0 is a multiple of ' + b + ' because 0 × ' + b + ' = 0.',
        why: 'Zero groups give zero. ' + b + ' is the first positive multiple of ' + b + '.',
        errors: [['0 is the first positive multiple of ' + b + '.', 'A positive number is greater than zero. Try one group.'],
          ['0 cannot be a multiple of ' + b + '.', 'Try multiplying ' + b + ' by zero. What total do you get?']] }
    ];
  }
  function showQuestion() {
    const q = questions[index];
    const answers = byId('answers');
    byId('progress').textContent = 'Question ' + (index + 1) + ' of ' + questions.length;
    byId('question').textContent = q.ask;
    draw(q.n, q.k);
    byId('feedback').textContent = '';
    byId('next').hidden = true;
    answers.replaceChildren();
    answers.className = typeof q.answer === 'string' ? 'sentences' : '';
    const options = [...q.errors];
    options.splice(Math.floor(Math.random() * 3), 0, [q.answer, null]);
    for (const [value, hint] of options) {
      const option = node('button', '', value);
      option.setAttribute('aria-pressed', 'false');
      option.onclick = () => {
        for (const other of answers.children) other.setAttribute('aria-pressed', String(other === option));
        if (hint !== null) {
          byId('feedback').textContent = hint + ' Try again.';
          return;
        }
        answers.classList.add('solved');
        byId('feedback').textContent = 'Yes. ' + q.why;
        if (q.after) draw(q.after, q.k, q.after / q.k);
        byId('next').textContent = index + 1 === questions.length ? 'Finish' : 'Next question';
        byId('next').hidden = false;
        for (const other of answers.children) other.disabled = true;
      };
      answers.append(option);
    }
  }
  byId('next').onclick = () => {
    index++;
    if (index < questions.length) showQuestion();
    else if (index === questions.length) {
      byId('progress').textContent = 'Over to you';
      byId('question').textContent = 'Make 18 with counters. Can you use groups of 3? What about groups of 4?';
      byId('picture').hidden = true;
      byId('answers').replaceChildren();
      byId('feedback').textContent = 'Finish each sentence aloud. “18 is … because …” Use Explore to check your reasons.';
      byId('next').textContent = 'Try fresh questions';
    } else choose('quiz');
    byId('question').focus({preventScroll:true});
  };
  function choose(mode) {
    for (const id of modes) byId(id).setAttribute('aria-pressed', String(mode === id));
    for (const id of ['controls', 'actions']) byId(id).hidden = mode !== 'explore';
    byId('task').hidden = mode === 'explore';
    byId('reading').hidden = mode === 'quiz';
    byId('walk').hidden = mode !== 'model';
    byId('check').hidden = mode !== 'quiz';
    byId('picture').hidden = false;
    if (mode === 'model') { slide = 0; modelling(); }
    if (mode === 'quiz') { index = 0; questions = makeQuiz(); showQuestion(); }
    if (mode === 'explore') explore();
  }
  for (const id of modes) byId(id).onclick = () => choose(id);
  const params = new URLSearchParams(location.search);
  if (params.get('embed') === '1' && window.parent !== window) {
    document.body.classList.add('embedded');
    const origin = document.referrer ? new URL(document.referrer).origin : 'https://ronandownes.github.io';
    const height = () => parent.postMessage({type:'wcm-groups-height',
      height: Math.ceil(byId('lesson').getBoundingClientRect().height)}, origin);
    new ResizeObserver(height).observe(byId('lesson'));
  }
  choose('explore');
})();
