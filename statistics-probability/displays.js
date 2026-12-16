import { journeys, modes as totals, groupB } from './data.js';

// Keep the survey order so the same slider position shows the same pupils.
const modes = Object.keys(totals);
const modeData = journeys.map(p => modes.indexOf(p.mode));
const times = journeys.map(p => p.time);
const names = ['Bar chart', 'Pie chart', 'Line plot', 'Histogram', 'Stem and leaf', 'Back-to-back · HL'];
const colours = ['#006c62', '#335da1', '#9c4a24', '#754682'];
const count = (data, x) => data.filter(a => a === x).length;
const ordered = data => data.slice().sort((a, b) => a - b);
const rows = (n, fn) => Array.from({length: n}, (_, i) => fn(i)).join('');
const svg = (title, body) => `<svg role="img" aria-label="${title}" viewBox="0 0 500 260" class="sp-chart">${body}</svg>`;
const text = (x, y, value, anchor = 'middle', extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" ${extra}>${value}</text>`;

function bars(data, width) {
  const values = width ? data.map(t => Math.floor(t / width)) : data;
  const n = width ? 30 / width : 4;
  const heights = Array.from({length: n}, (_, i) => count(values, i));
  const maximum = width === 10 ? 8 : 5;
  const dx = 438 / n, dy = 183 / maximum, gap = width ? 0 : 20;
  const labels = heights.map((v, i) => `${width ? i * width + ' to under ' + (i + 1) * width : modes[i]}, ${v}`);
  return svg(labels.join('. '),
    text(13, 19, 'Pupils', 'start') +
    rows(maximum + 1, i => {
      const y = 216 - dy * i;
      return `<line x1="38" x2="476" y1="${y}" y2="${y}" stroke="${i ? '#d9e3e1' : '#46675f'}"/>` + text(24, y + 6, i, 'end');
    }) +
    rows(n, i => {
      const x = 38 + i * dx, h = heights[i] * dy;
      const rect = h ? `<rect x="${x + gap}" width="${dx - 2 * gap}" y="${216 - h}" height="${h}" fill="${width ? colours[0] : colours[i]}" stroke="${width ? '#113f42' : 'none'}"/>` : '';
      return rect + (width ? text(x, 243, i * width) : text(x + dx / 2, 243, modes[i]));
    }) + (width ? text(476, 243, 30) : ''));
}

function pie(data) {
  // Use 12 equal angular units throughout construction. The remainder is unfilled.
  const point = (r, k) => [125 + r * Math.sin(k * Math.PI / 6), 130 - r * Math.cos(k * Math.PI / 6)];
  let start = 0;
  let sectors = '', legend = '', summary = [];
  modes.forEach((mode, i) => {
    const n = count(data, i);
    const y = 79 + 40 * i;
    const label = ['W', 'B', 'Ca', 'Cy'][i];
    if (n) {
      sectors += `<path d="M125 130L${point(112, start)} A112 112 0 0 1 ${point(112, start + n)}Z" fill="${colours[i]}" stroke="white" stroke-width="2"/>`;
      sectors += text(...point(81, start + n / 2), label, 'middle', 'class="sp-on-pie"');
    }
    legend += `<rect x="260" y="${y - 19}" width="34" height="27" rx="4" fill="${colours[i]}"/>` +
      text(277, y + 1, label, 'middle', 'class="sp-on-pie"') + text(305, y, mode, 'start') +
      text(395, y, n) + text(480, y, n * 30 + '°', 'end');
    summary.push(`${mode}, ${n} pupil${n === 1 ? '' : 's'}, ${n * 30} degrees`);
    start += n;
  });
  return svg(summary.join('. '), '<circle cx="125" cy="130" r="112" fill="#ecf1f1"/>' + sectors +
    text(260, 38, 'Mode', 'start') + text(395, 38, 'Pupils') + text(489, 38, 'Angle', 'end') + legend);
}

function linePlot(data) {
  const sorted = ordered(data);
  return svg('Minutes per journey, one dot per pupil. ' + (sorted.join(', ') || 'No dots yet.'),
    '<line x1="22" y1="189" x2="478" y2="189" stroke="#46675f" stroke-width="2"/>' +
    rows(31, i => {
      const x = 22 + i * 15.2;
      return `<line x1="${x}" x2="${x}" y1="189" y2="${i % 5 ? 195 : 202}" stroke="#46675f"/>` +
        (i % 5 ? '' : text(x, 222, i)) +
        rows(count(data, i), j => `<circle cx="${x}" cy="${174 - 22 * j}" r="8" fill="${colours[0]}"/>`);
    }) + text(250, 36, 'One dot per pupil') + text(250, 253, 'Journey time (minutes)'));
}

function stems(data, both) {
  const leaves = (group, stem, reverse) => {
    const digits = ordered(group).filter(x => Math.floor(x / 10) === stem).map(x => x % 10);
    if (reverse) digits.reverse();
    return digits.map(x => `<span>${x}</span>`).join(' ');
  };
  return `<table class="sp-stems ${both ? 'sp-both' : ''}">
    <thead><tr>${both ? '<th scope="col">Group A</th>' : ''}<th scope="col">Stem</th><th scope="col">${both ? 'Group B' : 'Leaves'}</th></tr></thead>
    <tbody>${rows(3, i => `<tr>${both ? `<td>${leaves(data, i, true)}</td>` : ''}<th scope="row">${i}</th><td>${leaves(both ? groupB : data, i, false)}</td></tr>`)}</tbody>
    </table>${both ? `<p class="sp-group-b">Group B (min) &nbsp; ${groupB.join(', ')}</p>` : ''}`;
}

function checks(width) {
  return [
    ['How many more pupils walk than cycle?', 4, 'Read the two heights and subtract.', '5 − 1 = 4 pupils.',
      'Which display shows the share of the whole as a sector?', [0, 1], 1, 'A full circle represents all 12 pupils.'],
    ['How many degrees does each pupil represent?', 30, 'Divide the angle for a full turn by the number of pupils.', '360° ÷ 12 = 30° per pupil.',
      'Which display lets you compare the walking and bus counts using a common scale?', [0, 1], 0, 'Bar heights start from the same zero line.'],
    ['How many journeys took exactly 15 minutes?', 3, 'Count the dots directly above 15.', 'Three dots lie above 15.',
      'Which display groups values into intervals of equal width?', [2, 3], 3, 'A histogram combines all the values in each interval.'],
    width === 5 ?
      ['How many took at least 15 but less than 20 minutes?', 4, 'Include 15 and leave out 20.', '15, 15, 15 and 18 lie in this interval.',
        'Which display would tell you how many took exactly 18 minutes?', [3, 2], 2, 'The line plot keeps each exact value. The histogram combines 18 with the three 15s.'] :
      ['How many took at least 10 but less than 20 minutes?', 7, 'Include both 10s and leave out 20.', '10, 10, 12, 15, 15, 15 and 18 lie in this interval.',
        'Which display would tell you how many took exactly 18 minutes?', [3, 2], 2, 'The line plot keeps each exact value. The histogram combines 18 with six other times.'],
    ['What is the longest journey in minutes?', 28, 'Read the last leaf on the largest stem.', 'Stem 2 and leaf 8 give 28 minutes.',
      'Which display preserves the exact values in ascending order?', [4, 3], 4, 'Each leaf supplies the units digit of a single observation.'],
    ['How many journeys in Group B took at least 20 minutes?', 5, 'Count the leaves to the right of stem 2.', '20, 21, 21, 24 and 29 give five journeys.',
      'Which display compares the two groups on shared stems?', [4, 5], 5, 'Read each side outwards from the common stem. Group A has three journeys of 20 minutes or more and Group B has five.']
  ];
}

export function displays(root, ui) {
  let tab = 0, size = 12, width = 10;
  root.innerHTML = `<div class="sp-displays">
    <div class="seg sp-switch" role="group" aria-label="Display">${names.map((name,i) =>
      `<button type="button" data-chart="${i}">${name}</button>`).join('')}</div>
    <p class="sp-pencil"></p>
    <div class="sp-main">
      <figure>
        <div class="sp-hl" hidden>Higher Level</div><div class="sp-title"><h2></h2>
          <div class="seg" role="group" aria-label="Interval width" hidden>
          <button type="button" data-width="5">5 min</button><button type="button" data-width="10">10 min</button></div>
        </div>
        <div class="sp-drawing"></div>
        <figcaption class="muted"></figcaption>
      </figure>
      <section class="panel sp-build">
        <h3></h3>
        <div class="sp-sample"></div>
        <label for="sp-plotted"><span>Plotted</span><output for="sp-plotted"></output></label>
        <input id="sp-plotted" type="range" min="0" max="12" value="12" aria-label="Number of results plotted">
        <div class="actions"><button type="button" data-n="0">Clear</button>
        <button type="button" class="primary" data-n="next">Add one</button>
        <button type="button" data-n="12">All 12</button></div>
      </section>
    </div>
    <section class="sp-check"></section>
  </div>`;
  const $ = sel => root.querySelector(sel);
  const items = sel => [...root.querySelectorAll(sel)];
  const range = $('input[type=range]');
  function draw() {
    const data = (tab < 2 ? modeData : times).slice(0, size);
    $('.sp-drawing').innerHTML = [
      () => bars(data, 0), () => pie(data), () => linePlot(data), () => bars(data, width),
      () => stems(data, false), () => stems(data, true)
    ][tab]();
    items('.sp-sample > span').forEach((el, i) => {
      el.classList.toggle('is-counted', i < size);
      el.classList.toggle('is-next', i === size);
    });
    range.value = size;
    $('output').textContent = size + ' of 12';
    $('[data-n="next"]').disabled = size === 12;
    $('.sp-check').hidden = size < 12;
  }
  function ask() {
    const [prompt, answer, hint, reason, question, choices, best, why] = checks(width)[tab];
    $('.sp-check').innerHTML = `
      <form><label for="sp-answer">${prompt}</label>
      <div class="actions"><input id="sp-answer" type="number" step="any" inputmode="decimal" required>
      <button class="primary" type="submit">Check</button></div>
      <div role="status"></div></form>
      <div><p>${question}</p><div class="actions">${choices.map(i => `<button type="button" data-compare="${i}">${names[i]}</button>`).join('')}</div>
      <div role="status"></div></div>`;
    const field = $('#sp-answer');
    const [feedback, comparison] = items('.sp-check [role=status]');
    field.oninput = () => feedback.textContent = '';
    $('.sp-check form').onsubmit = e => {
      e.preventDefault();
      feedback.textContent = field.valueAsNumber === answer ? 'Correct. ' + reason : 'Try again. ' + hint;
    };
    for (const btn of items('[data-compare]')) btn.onclick = () => {
      const correct = Number(btn.dataset.compare) === best;
      comparison.textContent = (correct ? 'Correct. ' : 'Look again. ') + why;
    };
  }
  function select() {
    items('[data-chart]').forEach((button, i) => button.setAttribute('aria-pressed', tab === i));
    items('[data-width]').forEach(button => button.setAttribute('aria-pressed', Number(button.dataset.width) === width));
    $('.sp-hl').hidden = tab !== 5;
    $('.sp-title .seg').hidden = tab !== 3;
    $('h2').textContent = tab < 2 ? 'How do pupils get to school?' : tab === 5 ? 'Two groups of journeys' : 'Journey time in minutes';
    $('h3').textContent = tab < 2 ? 'Travel mode' : tab === 5 ? 'Group A (min)' : 'Journey times (min)';
    $('.sp-sample').innerHTML = (tab < 2 ? modeData.map(i => modes[i]) : times).map(v => `<span>${v}</span>`).join('');
    $('.sp-pencil').textContent = [
      'Clear the chart. Draw four separate bars on paper. Use Add one to check your tally.',
      'Clear the circle. Work out the four angles, then draw the sectors with a protractor. Check with All 12.',
      'Clear the plot. Draw a number line from 0 to 30. Plot the 12 times, then check your stacks.',
      `Clear the chart. Mark intervals of ${width} minutes from zero, tally the times and draw the bars. Check with All 12.`,
      'Clear the leaves. Write the tens as stems. Add the units in order and give a key. Check with All 12.',
      'Clear Group A. Draw its leaves to the left of the stems, smallest nearest the stem. Check with All 12.'
    ][tab];
    $('figcaption').textContent = [
      'The gaps separate categories. Compare heights from zero.',
      'A full turn represents 12 pupils. Grey space shows results still to plot.',
      'Each small tick marks one minute. Stack equal times above the same tick.',
      `Each bar covers ${width} minutes. Include the left endpoint and exclude the right. The bars touch.`,
      'Read outwards from the stem. For example, 1 | 5 means 15 minutes.',
      'Read outwards on each side. In 5 | 1 | 2, Group A has 15 minutes and Group B has 12.'
    ][tab];
    ask();
    draw();
  }
  items('[data-chart]').forEach((btn, i) => btn.onclick = () => { tab = i; select(); });
  items('[data-width]').forEach(btn => btn.onclick = () => { width = Number(btn.dataset.width); select(); });
  range.oninput = () => { size = Number(range.value); draw(); };
  items('[data-n]').forEach(btn => btn.onclick = () => {
    size = btn.dataset.n === 'next' ? Math.min(12, size + 1) : Number(btn.dataset.n);
    draw();
  });
  select();
}
