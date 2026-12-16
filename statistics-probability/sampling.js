import { school } from './survey.js';

const population = school.length;
const walking = pupils => pupils.filter(p => p.mode === 'Walk').length;
const actual = walking(school);
const ref = 100 * actual / population;
const pct = (x, n) => Math.round(1000 * x / n) / 10 + '%';
const proportion = (x, n) => `${x}/${n} ${1000 * x % n ? '≈' : '='} ${pct(x, n)}`;

// Each sample starts with the entire register. Within it, choose distinct pupils.
function simpleRandom(n) {
  const pool = school.slice();
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(Math.random() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}

function series(n) {
  return { n, counts: Array(n + 1).fill(0), last: [] };
}

const techniques = ['Stratified', 'Cluster', 'Quota'];
const examples = [
  ['Choose one class at random and ask everyone in it.', 'Cluster', 'The whole class is selected as a group.'],
  ['Ask volunteers at the gate until two pupils from each class have answered.', 'Quota', 'There is a target for each class. The pupils who fill it are volunteers.'],
  ['Randomly select two names from the register of each class.', 'Stratified', 'The classes are strata. A random sample is drawn from each one.']
];

function methods() {
  return `<details class="sa-hl">
    <summary>Higher Level · Identify the sampling method</summary>
    <p>There are five classes of 12 pupils. How is each sample chosen?</p>
    <form>
      ${examples.map(([prompt], i) => `<div class="sa-case">
        <label for="sa-method-${i}">${prompt}</label>
        <select id="sa-method-${i}">
          <option value="">Choose a method</option>
          ${techniques.map(t => `<option>${t}</option>`).join('')}
        </select>
        <span class="sa-explain"></span>
      </div>`).join('')}
      <button type="submit">Check methods</button>
      <span class="sa-score" role="status"></span>
    </form>
  </details>`;
}

export function sampling(root, ui) {
  let total = 0;
  let rows = [series(12), series(30)];
  root.innerHTML = `<div class="sa">
    <p>In our fictional school, ${actual} of ${population} pupils walk. <strong>Predict</strong> which samples will give the widest spread of walking percentages. Will it be groups of 12, 30 or 60? Why?</p>
    <div class="actions">
      <button class="primary" data-add="1">Draw once</button>
      <button data-add="10">Add 10 draws</button>
      <button data-add="100">Add 100 draws</button>
      <button data-empty>Clear draws</button>
    </div>
    <p class="muted sa-help">Each draw gives a simple random sample of each size. No pupil appears twice in one sample. We put all names back before drawing the next sample.</p>
    <figure class="panel">
      <figcaption>
        <strong>Percentage who walk</strong>
        <span class="sa-total"></span>
      </figcaption>
      <p class="sa-key">Bar height counts samples. <span>The dashed line marks ${ref}%.</span></p>
      <div class="sa-plots"></div>
      <div class="sa-census"><strong>${population} pupils · Census</strong> <span>${proportion(actual, population)} every time</span></div>
    </figure>
    <div class="sa-offscreen" role="status"></div>
    <details class="sa-data"><summary>Frequencies and latest samples</summary><div></div></details>
    <details>
      <summary>Why does the spread change?</summary>
      <p>One extra walker changes the estimate by about 8.3 percentage points in a group of 12, but only about 3.3 points in a group of 30. Over many draws, estimates from 30 pupils usually cluster more closely around ${ref}%. A single sample of 30 can still be further away.</p>
      <p>Can a group of 12 give exactly 40%? It would need 4.8 walkers. A group of 30 can give 40% with exactly 12 walkers.</p>
      <p>Choosing all 60 includes every walker. There is no sampling variation in a census of this fixed school. The results only describe this school on the day in question.</p>
    </details>
    ${methods()}
  </div>`;
  const $ = sel => root.querySelector(sel);
  const target = $('.sa-plots');
  const data = $('.sa-data div');

  function add(k) {
    for (let i = 0; i < k; i++) {
      for (const row of rows) {
        row.last = simpleRandom(row.n);
        row.counts[walking(row.last)]++;
      }
      // A sample of all 60 always includes exactly the same 24 walkers.
    }
    total += k;
    render();
  }

  function range(row) {
    const first = row.counts.findIndex(Boolean);
    let last = row.n;
    while (last > first && !row.counts[last]) last--;
    return first === last ? pct(first, row.n) : `${pct(first, row.n)} to ${pct(last, row.n)}`;
  }

  function plot(row, top) {
    const { n, counts, last } = row;
    const bars = counts.map((freq, walkers) => {
      if (!freq) return '';
      const height = 100 * freq / top;
      return `<rect x="${1000 * walkers / n - 9}" y="${100 - height}" width="18" height="${height}"><title>${walkers} of ${n} walked · ${freq} ${freq === 1 ? 'sample' : 'samples'}</title></rect>`;
    }).join('');
    const description = total ? `Latest · ${proportion(walking(last), n)}` : 'Ready to draw';
    return `<div class="sa-row">
      <div class="sa-upper"><strong>${n} pupils</strong>
        <span>${description}</span>
        ${total > 1 ? `<span>Observed ${range(row)}</span>` : ''}
      </div>
      <div class="sa-graph" role="img" aria-label="Frequency by percentage walking, sample size ${n}. ${total ? 'Observed ' + range(row) + '. Full frequency table follows.' : 'No samples yet.'}">
        <span class="sa-n">${top}</span><span class="sa-zero">0</span>
        <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
          ${top % 2 === 0 ? '<path d="M0 50H1000" stroke="var(--line)" vector-effect="non-scaling-stroke"/>' : ''}
          <g fill="var(--teal)">${bars}</g>
          <path d="M${ref * 10} 0v100" stroke="white" stroke-width="3" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>
          <path d="M${ref * 10} 0v100" stroke="#235992" stroke-width="1.8" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>
        </svg>
        ${[0,20,40,60,80,100].map(t => `<span class="sa-tick" style="left:${t}%">${t}%</span>`).join('')}
      </div>
    </div>`;
  }

  function table({ n, counts, last }) {
    const byId = last.slice().sort((a,b) => a.id - b.id);
    const numbers = byId.map(p => p.id).join(', ');
    return `<div>
      <table>
        <caption>${n} pupils per sample</caption>
        <thead><tr><th scope="col">Walkers</th><th scope="col">Walking</th><th scope="col">Samples</th></tr></thead>
        <tbody>${counts.map((f, x) => f ? `<tr><th scope="row">${x}</th><td>${pct(x, n)}</td><td>${f}</td></tr>` : '').join('')}</tbody>
      </table>
      <p><strong>Latest pupil numbers</strong><br>${numbers}</p>
      <p><strong>Walkers in that sample</strong><br>${byId.filter(p => p.mode === 'Walk').map(p => p.id).join(', ') || 'None'}</p>
    </div>`;
  }

  function render() {
    const max = Math.max(1, ...rows.flatMap(row => row.counts));
    const step = Math.pow(10, Math.max(0, Math.floor(Math.log10(max)) - 1));
    const top = Math.ceil(max / step) * step;
    $('.sa-total').textContent = total + (total === 1 ? ' draw' : ' draws') + ' per size';
    $('[data-empty]').disabled = !total;
    target.innerHTML = rows.map(row => plot(row, top)).join('');
    $('.sa-offscreen').textContent = total ? `${total} draws per size. ${rows.map(r => 'Latest sample of ' + r.n + ', ' + walking(r.last) + ' walk, ' + pct(walking(r.last), r.n)).join('. ')}. All 60 give ${ref}%.` : 'No samples yet.';
    data.innerHTML = total ? `<p>Only observed values are listed. Percentages are rounded to at most one decimal place.</p>
      <div class="sa-tables">${rows.map(table).join('')}</div>
      <p>Every sample of ${population} pupils gave ${ref}% walking.</p>` : '<p>Draw at least once to see the results.</p>';
  }
  root.querySelectorAll('[data-add]').forEach(b => b.onclick = () => add(Number(b.dataset.add)));
  $('[data-empty]').onclick = () => {
    total = 0;
    rows = [series(12), series(30)];
    render();
    $('[data-add="1"]').focus({preventScroll: true});
  };
  const form = $('.sa-hl form');
  form.onsubmit = e => {
    e.preventDefault();
    let score = 0;
    form.querySelectorAll('select').forEach((el, i) => {
      const [, answer, why] = examples[i];
      const ok = el.value === answer;
      if (ok) score++;
      el.setAttribute('aria-invalid', String(!ok));
      el.nextElementSibling.textContent = ok ? 'Correct. ' + why :
        !el.value ? 'Choose a method first.' : 'Try again. ' + why;
    });
    $('.sa-score').textContent = score + ' of 3 correct.';
  };
  form.onchange = event => {
    event.target.removeAttribute('aria-invalid');
    event.target.nextElementSibling.textContent = '';
    $('.sa-score').textContent = '';
  };
  render();
}
