import { journeys as book } from './data.js';

// A fixed, fictional school register. No real pupil information is collected.
function makeRegister() {
  let other = 0;
  return Array.from({length: 60}, (_, i) => {
    const id = i + 1;
    const known = book.find(p => p.id === id);
    if (known) return known;
    const j = (17 * other++) % 48;
    const mode = j < 19 ? 'Walk' : j < 33 ? 'Bus' : j < 43 ? 'Car' : 'Cycle';
    const time = mode === 'Bus' ? 10 + id * 7 % 19 : 3 + id * 11 % 17;
    return {id, mode, time};
  });
}
export const school = makeRegister();
const modes = ['Walk', 'Bus', 'Car', 'Cycle'];
const bins = ['0–9', '10–19', '20–29'];
const methods = ['Book sample', 'School register', 'Bus stop'];
const stages = ['Question', 'Sample', 'Table'];

function draw(method) {
  if (method === 0) return book;
  const pool = school.filter(p => method === 1 || p.mode === 'Bus');
  return Array.from({length: 12}, () =>
    pool.splice(Math.floor(Math.random() * pool.length), 1)[0]
  ).sort((a, b) => a.id - b.id);
}

export function survey(root, ui) {
  let step = 0;
  let time = false;
  let single = false;
  let method = 0;
  let sample = book;
  let kind = '';
  let tallied = new Set();
  let entries = [];

  root.innerHTML = `<div class="sv">
    <div class="sv-nav" role="group" aria-label="Investigation steps"></div>
    <div class="sv-work"></div>
    <div class="sv-live" role="status"></div>
  </div>`;
  const $ = query => root.querySelector(query);
  const nav = $('.sv-nav'), work = $('.sv-work');
  const announce = msg => { $('.sv-live[role=status]').textContent = msg; };

  function resetCounts() {
    tallied = new Set();
    entries = [];
  }

  function question() {
    if (single) return time ? 'How many minutes did pupil 23 take to get to school today?' :
      'How did pupil 23 travel to school today?';
    return time ? 'How long did our pupils spend travelling to school today?' :
      'How did our pupils get to school today?';
  }

  function register() {
    const ids = step === 1 ? sample.map(p => p.id) : single ? [23] : [];
    const caption = step === 1 ? 'Sample of 12' : single ? 'One pupil selected' : 'Population of 60';
    return `<figure class="sv-population">
      <figcaption>School register <span>60 pupils</span></figcaption>
      <div class="sv-people" aria-hidden="true">${school.map(({id}) =>
        `<span class="${ids.includes(id) ? 'sv-picked' : ''}"><svg viewBox="0 0 24 28" focusable="false"><circle cx="12" cy="6" r="5"/><path d="M2 23v-2a10 9 0 0 1 20 0v2q0 3-3 3H5q-3 0-3-3Z"/></svg>${id}</span>`
      ).join('')}</div>
      <div class="sv-caption">${caption} <span>Fictional data</span></div>
      <span class="sv-live">${ids.length ? 'Selected pupil numbers ' + ids.join(', ') : ''}</span>
    </figure>`;
  }

  function showQuestion() {
    const correct = time ? 'Numerical' : 'Categorical';
    const explanation = time ? 'Journey time is measured in minutes. It is numerical.' :
      'Walk, Bus, Car and Cycle are categories. A travel method is categorical.';
    const reason = single ?
      'One pupil on one day gives a single answer. Choose all pupils to ask a statistical question that allows for variation.' :
      'Answers can vary across the school. That makes this a statistical question.';
    work.innerHTML = `${register()}
      <div class="sv-task">
        <h3>Build a question</h3>
        <div class="sv-pair">
          <label>Ask about<select data-ask="who">
            <option value="all">All pupils</option>
            <option value="one"${single ? ' selected' : ''}>Pupil 23</option>
          </select></label>
          <label>Record<select data-ask="what">
            <option value="mode">Travel method</option>
            <option value="time"${time ? ' selected' : ''}>Time (min)</option>
          </select></label>
        </div>
        <p class="sv-question">${question()}</p>
        <p>${reason}</p>
        <p>Now say your own question. Include who, what and when.</p>
        <p><strong>What type of data will you record?</strong></p>
        <div class="seg">${['Categorical', 'Numerical'].map(k =>
          `<button data-kind="${k}" aria-pressed="${kind === k}">${k}</button>`
        ).join('')}</div>
        ${kind ? `<p class="sv-feedback">${kind === correct ? 'Correct. ' : 'Try again. '}${explanation}</p>` : ''}
        <div class="actions">${single ? '<button data-all>Ask about all pupils</button>' :
          '<button class="primary" data-next>Choose a sample →</button>'}</div>
      </div>`;
    if (kind) announce($('.sv-feedback').textContent);
  }

  function showSample() {
    const explanations = [
      'These are the twelve journeys in the book. Try the school register and the bus stop. What changes?',
      'Draw 12 different names at random. Every pupil has the same chance of selection. A particular sample can still be unrepresentative.',
      'Draw 12 of the 18 pupils who arrived by bus. Nobody else can be chosen. This sampling method is biased for the whole school.'
    ];
    work.innerHTML = `${register()}
      <div class="sv-task">
        <h3>Who will you ask?</h3>
        <p class="sv-question">${question()}</p>
        <p>Choose a sample of 12. Which method gives every pupil a chance?</p>
        <div class="seg">${methods.map((name, i) =>
          `<button data-method="${i}" aria-pressed="${i === method}">${name}</button>`
        ).join('')}</div>
        <p>${explanations[method]}</p>
        <p class="sv-count">${sample.filter(p => p.mode === 'Bus').length} of these 12 pupils came by bus.</p>
        <div class="actions">
          ${method ? '<button data-draw>Draw again</button>' : ''}
          <button class="primary" data-next>Record responses →</button>
        </div>
      </div>`;
    announce(`${methods[method]}. ${$('.sv-count').textContent} Selected pupils ${sample.map(p => p.id).join(', ')}.`);
  }

  function groupOf(p) {
    return time ? Math.floor(p.time / 10) : modes.indexOf(p.mode);
  }

  function showTable() {
    const labels = time ? bins : modes;
    work.innerHTML = `<div class="sv-responses">
        <h3>${methods[method]} · 12 journeys</h3>
        <p>Tap each response as you count it. Tap again to undo.</p>
        <div class="sv-cards">${sample.map(p =>
          `<button data-pupil="${p.id}" aria-pressed="${tallied.has(p.id)}">
            <span>Pupil ${p.id}</span>
            <strong>${time ? p.time + ' min' : p.mode}</strong>
            <span>${time ? p.mode : p.time + ' min'}</span>
          </button>`
        ).join('')}</div>
        <div class="sv-caption"><span class="sv-progress">${tallied.size} of 12 counted</span>
          <button data-clear>Clear tallies</button></div>
      </div>
      <div class="sv-task">
        <h3>Complete the frequency table</h3>
        <div class="seg"><button data-var="mode" aria-pressed="${!time}">Travel method</button>
          <button data-var="time" aria-pressed="${time}">Time in minutes</button></div>
        <p>${time ? 'Times are rounded to whole minutes. Count 10 in the 10–19 group.' :
          'Count each pupil’s main travel method once. Enter 0 if nobody used it.'}</p>
        <form>
          <table><thead><tr><th scope="col">${time ? 'Minutes' : 'Method'}</th><th scope="col">Frequency</th></tr></thead>
          <tbody>${labels.map((label, i) =>
            `<tr><th scope="row">${label}</th><td><input aria-label="Frequency for ${label}${time ? ' minutes' : ''}" type="text" inputmode="numeric" maxlength="2" value="${entries[i] || ''}"></td></tr>`
          ).join('')}</tbody></table>
          <div class="actions"><button type="submit" class="primary">Check table</button>
            ${method ? '<button type="button" data-method="0">Use book sample</button>' : ''}</div>
          <div role="status" class="sv-result"></div>
        </form>
        <p class="muted">The next lesson uses the <a href="#displays">book sample of 12 journeys</a>.</p>
      </div>`;
    const form = $('form');
    const inputs = [...form.querySelectorAll('input')];
    const result = $('.sv-result');
    form.oninput = () => {
      entries = inputs.map(el => /^\d{1,2}$/.test(el.value) ? el.value : '');
      inputs.forEach(el => el.removeAttribute('aria-invalid'));
      result.textContent = '';
    };
    form.onsubmit = e => {
      e.preventDefault();
      const wrong = [];
      inputs.forEach((el, i) => {
        const n = sample.filter(p => groupOf(p) === i).length;
        const ok = /^\d{1,2}$/.test(el.value) && Number(el.value) === n;
        el.setAttribute('aria-invalid', String(!ok));
        if (!ok) wrong.push(labels[i]);
      });
      if (wrong.length) {
        result.textContent = 'Check ' + wrong.join(', ') + '. Use a whole number for each frequency. The total must be 12.';
      } else {
        const advice = method === 2 ? 'The bus stop left out all the other ways of travelling. Could we use this sample to describe the whole school?' :
          'These frequencies describe the sample. Might another group of 12 give different results?';
        result.textContent = 'Correct. Your frequencies add to 12. ' + advice;
      }
    };
  }

  function render(focus) {
    nav.innerHTML = stages.map((s, i) =>
      `<button data-step="${i}" ${step === i ? 'aria-current="step"' : ''} ${single && i > 0 ? 'disabled' : ''}>${i + 1}. ${s}</button>`
    ).join('');
    [showQuestion, showSample, showTable][step]();
    if (focus) $(focus)?.focus({preventScroll: true});
  }
  work.onchange = event => {
    const el = event.target;
    if (el.dataset.ask === 'who') single = el.value === 'one';
    else if (el.dataset.ask === 'what') {
      time = el.value === 'time';
      kind = '';
      resetCounts();
    } else return;
    render(`[data-ask="${el.dataset.ask}"]`);
    announce(question());
  };
  $('.sv').onclick = event => {
    const b = event.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if ('step' in d || 'next' in d) {
      step = 'step' in d ? Number(d.step) : step + 1;
      render(`[data-step="${step}"]`);
      announce(stages[step]);
      if (nav.getBoundingClientRect().top < 0) nav.scrollIntoView({block: 'start'});
    } else if ('all' in d) {
      single = false;
      render('[data-ask="who"]');
    } else if ('kind' in d) {
      kind = d.kind;
      render(`[data-kind="${kind}"]`);
    } else if ('method' in d || 'draw' in d) {
      if ('method' in d) method = Number(d.method);
      sample = draw(method);
      resetCounts();
      render(step === 2 ? 'input' : 'draw' in d ? '[data-draw]' : `[data-method="${method}"]`);
    } else if ('var' in d) {
      if (time === (d.var === 'time')) return;
      time = d.var === 'time';
      kind = '';
      resetCounts();
      render(`[data-var="${d.var}"]`);
    } else if ('pupil' in d || 'clear' in d) {
      if ('clear' in d) {
        tallied.clear();
        work.querySelectorAll('[data-pupil]').forEach(el => el.setAttribute('aria-pressed', 'false'));
      } else {
        const id = Number(d.pupil);
        if (tallied.has(id)) tallied.delete(id);
        else tallied.add(id);
        b.setAttribute('aria-pressed', String(tallied.has(id)));
      }
      $('.sv-progress').textContent = `${tallied.size} of 12 counted`;
      announce($('.sv-progress').textContent);
    }
  };
  render();
}
