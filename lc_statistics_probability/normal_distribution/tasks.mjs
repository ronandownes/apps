import { rand, table, pText, zText, shuffle } from './normal.mjs?v=3';

// Keep the same situation in Problem solving and Looking back. Each example
// has a prompt, a first hint, an explanation, a check and a reason.
const examples = {
  bell: {
    reading: [
      'Z is a standard normal random variable. The small letter z marks the point you choose on the horizontal axis.',
      'P(Z ≤ 1.20)',
      'Read it aloud as “the probability that Z is at most 1.20”.',
      'Start at the mean, zero. Move 1.20 standard deviations to the right. Shade everything to the left of that point.',
    ],
    problem: [
      'Two students get 70 marks on different tests. On test A the mean is 60 and the standard deviation is 5. On test B the mean is 64 and the standard deviation is 2. Who is further above their class mean in standard deviation units?',
      'Sketch two number lines. Count how many steps of 5 or 2 you need to reach 70.',
      'On A the distance is 10 marks, or 2 standard deviations. On B it is 6 marks, or 3 standard deviations. The student on B is further above the mean.',
      'Why does the smaller gap in marks give the larger z-value?',
      'On test B each step is smaller. Count back from 70 in twos. Three steps take you to 64.',
    ],
    check: [
      'Which point is furthest below the mean?',
      ['−1.40', '−0.40', '0.40', '1.40'],
      'Below means negative. Of the two negative points, −1.40 lies further to the left.',
    ],
  },
  positive: {
    reading: [
      'Read the sign first, then the boundary. The word “at most” tells you which side to shade.',
      'P(Z ≤ 2.10)',
      'The probability that Z is less than or equal to 2.10.',
      'The same point can be written as 2.1 or 2.10. Read row 2.1 and column 0.00. The table gives 0.9821, or 98.21%.',
    ],
    problem: [
      'A machine fills bottles with a normally distributed volume. The mean is 500 mL and the standard deviation is 5 mL. About how many of 10,000 bottles contain at most 510.5 mL?',
      'First express the extra 10.5 mL in units of 5 mL. Decide which side to shade.',
      '10.5 ÷ 5 = 2.10. The left area at 2.10 is about 0.9821. Multiply by 10,000 to get about 9,821 bottles.',
      'A student reports 179 bottles. Which question have they answered?',
      'They counted bottles above 510.5 mL. The two counts add to 10,000 and the larger group contains the mean.',
    ],
    check: [
      'Which row and column give 2.10?',
      ['2.1 and 0.00', '2.0 and 0.01', '2.1 and 0.01', '2.0 and 0.09'],
      'Row 2.1 supplies the tenths. The hundredths digit is zero.',
    ],
  },
  inverse: {
    reading: [
      'Here the area is known. The position where the shading stops is missing.',
      'P(Z ≤ z) = 0.9750',
      'Find the point with 97.50% of the area to its left.',
      'Look inside the table for 0.9750 on page 37. Read row 1.9 and column 0.06. The cut-off is approximately 1.96.',
    ],
    problem: [
      'A factory flags the heaviest 2.5% of its parcels. Mass is normally distributed with mean 4 kg and standard deviation 0.5 kg. At what mass should a parcel be flagged?',
      'The table gives the left area. How much area remains when the upper 2.5% is removed?',
      'The left area is 1 − 0.0250 = 0.9750. Read z ≈ 1.96. The cut-off is about 4 + 1.96 × 0.5 = 4.98 kg.',
      'A colleague proposes 3.02 kg. How can you spot the mistake before looking anything up?',
      'The heaviest parcels must lie above 4 kg. A cut-off of 3.02 kg is the reflected point for the lightest 2.5%.',
    ],
    check: [
      'Which number belongs inside the body of the table?',
      ['0.9750', '1.96', '1.9', '97.50'],
      'The body gives a probability. The row and column give the z-value.',
    ],
  },
  negative: {
    reading: [
      'The minus sign describes position. A probability is always between zero and one.',
      'P(Z ≤ −1.20)',
      'The probability that Z lies at least 1.20 standard deviations below the mean.',
      'The mirror image is the region above +1.20. The table gives the other part, 0.8849. Subtract from 1 to get 0.1151.',
    ],
    problem: [
      'A normally distributed journey time has mean 25 minutes and standard deviation 5 minutes. What percentage of journeys take at most 19 minutes?',
      'The boundary is 6 minutes below the mean. What is that distance in units of 5 minutes?',
      'The z-value is −6 ÷ 5 = −1.20. At +1.20 the table gives 0.8849. The required probability is about 1 − 0.8849 = 0.1151, or 11.51%.',
      'Find a different journey-time question with the same probability.',
      'Times above 31 minutes are equally likely. The points 19 and 31 lie exactly 6 minutes either side of 25.',
    ],
    check: [
      'Which region has the same area as Z ≤ −1.20?',
      ['Z ≥ 1.20', 'Z ≤ 1.20', 'Z ≥ −1.20', '−1.20 ≤ Z ≤ 1.20'],
      'Reflect the point and the shaded side about zero.',
    ],
  },
  complement: {
    reading: [
      'The complement of an event consists of all the outcomes outside that event. Together they account for the whole area.',
      '1.0000 − 0.9821',
      'Read it as “one whole minus nine thousand eight hundred and twenty-one ten-thousandths”.',
      'Subtract 9,821 from 10,000 to get 179. Write 179 ten-thousandths as 0.0179.',
    ],
    problem: [
      'A sorting machine accepts a packet with probability 0.9821. Every other packet is rejected. How many rejections would you expect in 20,000 packets?',
      'Find the probability of rejection first. How many groups of 10,000 packets are there?',
      '1 − 0.9821 = 0.0179. Expect about 179 in each 10,000, so about 358 in 20,000.',
      'Can you check that count without subtracting probabilities?',
      'Expect 20,000 × 0.9821 = 19,642 accepted packets. Subtract 19,642 from 20,000 to obtain 358.',
    ],
    check: [
      'What must two complementary probabilities add to?',
      ['1.0000', '0.5000', '0.0000', '2.0000'],
      'The two events share no outcomes and together cover every possibility.',
    ],
  },
};

export const engagement = Object.fromEntries(
  Object.keys(examples).map((id) => [
    id,
    {
      reading: true,
      fluency: true,
      'problem-solving': true,
      'looking-back': true,
    },
  ]),
);

export function exercise(id) {
  const i = rand(1, id === 'inverse' ? 245 : 309);
  const a = zText(i / 100),
    p = pText(table[i]),
    q = pText(10000 - table[i]);
  const rc = 'Row ' + (Math.floor(i / 10) / 10).toFixed(1) + ' and column ' + ((i % 10) / 100).toFixed(2);
  if (id === 'positive') return ['Find P(Z ≤ ' + a + ') using the table.', p, rc + ' give ' + p + '.', 4];
  if (id === 'negative')
    return [
      'Find P(Z ≤ −' + a + ') using the table.',
      q,
      rc + ' give ' + p + '. Reflect and subtract. 1 − ' + p + ' = ' + q + '.',
      4,
    ];
  if (id === 'inverse')
    return [
      'P(Z ≤ z) = ' + p + '. Find z.',
      a,
      'Search for ' + p + '. ' + rc.toLowerCase() + ' give z ≈ ' + a + '.',
      2,
    ];
  if (id === 'complement') {
    const n = rand(1, 9999),
      answer = pText(10000 - n);
    return [
      '1.0000 − ' + pText(n) + ' = ?',
      answer,
      'Check by adding ' + pText(n) + ' + ' + answer + ' = 1.0000.',
      4,
    ];
  }
  const z = rand(-15, 15) / 5,
    mean = rand(5, 15) * 10,
    sd = 10;
  return [
    'The mean is ' + mean + ' and the standard deviation is ' + sd + '. Find z for ' + (mean + sd * z) + '.',
    z.toFixed(2),
    'Subtract ' + mean + ' and divide by ' + sd + '. The z-value is ' + zText(z) + '.',
    2,
  ];
}

function practise(root, id) {
  let total = 0,
    correct = 0,
    last;
  const cycle = () => {
    let item;
    do {
      item = exercise(id);
    } while (item[0] === last);
    const [prompt, answer, solution, dp] = item;
    last = prompt;
    root.innerHTML =
      '<div class="practice-head"><h2>Procedural fluency</h2><span id="tally"></span></div>' +
      '<p class="prompt">' +
      prompt +
      '</p><form class="entry"><label for="answer">' +
      dp +
      ' decimal places</label>' +
      '<input type="text" inputmode="' +
      (id === 'bell' ? 'text' : 'decimal') +
      '" id="answer" required maxlength="16" autocomplete="off">' +
      '<button class="primary">Check</button></form><p id="response" role="status"></p>' +
      '<div class="actions"><button id="solution">Show solution</button><button id="another">Next question →</button></div>';
    const response = root.querySelector('#response'),
      field = root.querySelector('#answer'),
      form = root.querySelector('form');
    const tally = () =>
      (root.querySelector('#tally').textContent =
        'First try  ' +
        correct +
        ' / ' +
        total +
        (total ? ' · ' + Math.round((100 * correct) / total) + '%' : ''));
    let counted = false;
    const update = (ok) => {
      if (!counted) {
        total++;
        if (ok) correct++;
        counted = true;
        tally();
      }
    };
    tally();
    form.onsubmit = (e) => {
      e.preventDefault();
      const text = field.value.trim().replace(',', '.').replace('−', '-');
      if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) {
        response.textContent = 'Enter a number using a decimal point.';
        return;
      }
      const ok = Number(text) === Number(answer);
      if (ok && (text.split('.')[1] || '').length !== dp) {
        response.textContent = 'The value is correct. Write it to ' + dp + ' decimal places.';
        return;
      }
      update(ok);
      response.textContent = ok
        ? 'Correct. ' + solution
        : 'Try again. ' +
          {
            bell: 'Check the sign of the distance from the mean.',
            negative: 'The area is below half. Have you subtracted from one?',
            positive: 'Read the last digit across the top.',
            inverse: 'Find the probability inside the table first.',
            complement: 'Check whether the two parts add to 1.0000.',
          }[id];
      if (ok) {
        form.querySelector('button').disabled = true;
        field.readOnly = true;
      } else field.select();
    };
    root.querySelector('#solution').onclick = () => {
      update(false);
      response.textContent = solution;
    };
    root.querySelector('#another').onclick = () => {
      cycle();
      root.querySelector('#answer').focus();
    };
  };
  cycle();
}

export function renderTask(content, id, mode, navigate) {
  const { reading, problem, check } = examples[id];
  if (mode === 'fluency') {
    content.innerHTML =
      '<div class="grid"><section class="panel" id="drill"></section><div id="reference"></div></div>';
    practise(content.querySelector('#drill'), id);
    if (id === 'bell' || id === 'complement') {
      content.querySelector('#reference').innerHTML =
        '<section class="panel"><h2>Remember</h2><p>' +
        (id === 'bell'
          ? 'z = (value − mean) ÷ standard deviation. Keep the sign of the difference.'
          : 'Use the same number of decimal places in both numbers. Add the missing part back to check.') +
        '</p></section>';
    }
    return;
  }
  if (mode === 'reading') {
    const [line, symbols, spoken, worked] = reading,
      [prompt, options, why] = check;
    content.innerHTML =
      '<div class="grid"><section class="panel"><h2>Read aloud</h2><p>' +
      line +
      '</p><p class="notation">' +
      symbols +
      '</p><p>' +
      spoken +
      '</p>' +
      '<details open><summary>Worked example</summary><p>' +
      worked +
      '</p></details><button class="primary" id="explore">Explore the idea →</button></section>' +
      '<section class="panel"><h2>' +
      prompt +
      '</h2><div class="options">' +
      shuffle(options)
        .map((opt) => '<button class="option">' + opt + '</button>')
        .join('') +
      '</div><p role="status" id="reply"></p></section></div>';
    content.querySelector('#explore').onclick = () => navigate(id);
    for (const b of content.querySelectorAll('.option'))
      b.onclick = () => {
        const ok = b.textContent === options[0];
        b.classList.add(ok ? 'correct' : 'wrong');
        content.querySelector('#reply').textContent = ok ? 'Correct. ' + why : 'Try once more. ' + why;
        if (ok) content.querySelectorAll('.option').forEach((button) => (button.disabled = true));
      };
    return;
  }
  const [prompt, hint, answer, review, reason] = problem,
    back = mode === 'looking-back';
  content.innerHTML =
    '<section class="panel discussion"><h2>' +
    (back ? 'Looking back' : 'Problem solving') +
    '</h2>' +
    '<p class="' +
    (back ? 'muted' : 'prompt') +
    '">' +
    prompt +
    '</p>' +
    (back
      ? '<p>' +
        answer +
        '</p><p class="prompt">' +
        review +
        '</p><details><summary>Check the reasoning</summary><p>' +
        reason +
        '</p></details>'
      : '<details><summary>First hint</summary><p>' +
        hint +
        '</p></details><details><summary>Worked solution</summary><p>' +
        answer +
        '</p></details>') +
    '<button class="primary" id="continue">' +
    (back ? 'Check your learning →' : 'Look back at this problem →') +
    '</button></section>';
  content.querySelector('#continue').onclick = () => navigate(id, back ? 'practice' : 'looking-back');
}
