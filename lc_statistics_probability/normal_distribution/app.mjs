import { renderCurves } from './curves.mjs?v=3';
import { engagement, renderTask } from './tasks.mjs?v=3';
import {
  cdf,
  roundZ as round,
  clip,
  zText,
  pText,
  table,
  idx,
  tableArea,
  left,
  right,
  interval,
  pageOf,
  inverse,
  twoTail,
  zScore,
  lessons,
  literacyCount,
  literacyQuestion,
  shuffle,
  question,
  paperLinks,
} from './normal.mjs?v=3';
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );

let closeCurves, nextBellMark;
let id = 'curves',
  mode = 'concept',
  q = null,
  answered = false,
  score = {},
  literacyDeck = [],
  sheet = [],
  showAnswers = false,
  selection = null,
  tablePage = 37;
let state;
let lastId = null,
  lastMode = null,
  drag = null;
const nav = $('#nav'),
  content = $('#content');
nav.innerHTML = lessons
  .map(
    (l, i) =>
      '<a href="#' +
      l.id +
      '" data-id="' +
      l.id +
      '"><span>' +
      String(i + 1).padStart(2, '0') +
      '</span>' +
      esc(l.short) +
      '</a>',
  )
  .join('');
$('#lesson-select').innerHTML = lessons
  .map((l, i) => '<option value="' + l.id + '">' + (i + 1) + '. ' + esc(l.title) + '</option>')
  .join('');
function navigate(to, m = 'concept') {
  const hash = '#' + to + (m === 'concept' ? '' : '/' + m);
  if (location.hash === hash) renderRoute();
  else location.hash = hash;
}
$('#mode-select').onchange = (e) => navigate(id, e.target.value);
$('#lesson-select').onchange = (e) => navigate(e.target.value);
$('#prev').onclick = () => navigate(lessons[Math.max(0, lessons.findIndex((l) => l.id === id) - 1)].id);
$('#next').onclick = () =>
  navigate(lessons[Math.min(lessons.length - 1, lessons.findIndex((l) => l.id === id) + 1)].id);
$$('.tabs button').forEach((b) => (b.onclick = () => navigate(id, b.dataset.mode)));
$('#fullscreen').onclick = async () => {
  if (document.fullscreenElement) {
    await document.exitFullscreen().catch(() => {});
    document.body.classList.remove('focus');
  } else if (document.body.classList.contains('focus')) {
    document.body.classList.remove('focus');
  } else {
    document.body.classList.add('focus');
    await document.documentElement.requestFullscreen?.().catch(() => {});
  }
};
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement) document.body.classList.remove('focus');
  $('#fullscreen').textContent = document.fullscreenElement ? '⛶ Exit full screen' : '⛶ Full screen';
});
const keypad = $('#keypad');
$('#calculator').onclick = () => {
  const frame = keypad.querySelector('iframe');
  if (!frame.hasAttribute('src')) frame.src = '/calculator/compare/#both';
  $('#calc-context').textContent = ($('.prompt') || $('.equation') || $('#title')).textContent;
  keypad.showModal();
};
function resetState() {
  state = {
    z: { bell: 0, negative: -1.2, positive: 2.1 }[id] ?? 1.52,
    a: -1.25,
    b: 1.52,
    boundary: 'b',
    tail: 'right',
    p: id === 'complement' ? 8849 : 9750,
    mu: 80,
    sd: 10,
    x: 95,
    negativeMode: false,
    chosen: null,
    reflect: false,
  };
  selection = null;
  tablePage = 36;
}
function bookLinks() {
  const section =
    {
      curves: 'curves',
      inverse: 'inverse',
      negative: 'symmetry',
      complement: 'symmetry',
      right: 'practice',
      between: 'practice',
      standardise: 'practice',
      exam: 'practice',
    }[id] || 'tables';
  $('#book').href = '/maths-book-pretext/lc-normal-' + section + '.html';
  const page = id === 'curves' ? 34 : tablePage;
  $('#booklet').href = '/ft/#page=' + page;
  $('#booklet').textContent = (id === 'curves' ? 'Formula · p. ' : 'Tables · p. ') + page;
}
function renderRoute() {
  closeCurves?.();
  closeCurves = null;
  let [step, m] = location.hash.slice(1).split('/');
  id = lessons.some((l) => l.id === step) ? step : 'curves';
  mode = ['practice', 'worksheet'].includes(m) || Object.hasOwn(engagement[id] || {}, m) ? m : 'concept';
  $$('.tabs button').forEach((b) => {
    b.hidden =
      !['practice', 'concept', 'worksheet'].includes(b.dataset.mode) && !engagement[id]?.[b.dataset.mode];
  });
  const picker = $('#mode-select');
  picker.replaceChildren(
    ...$$('.tabs button')
      .filter((b) => !b.hidden)
      .map((b) => {
        const option = document.createElement('option');
        option.textContent = b.textContent;
        option.value = b.dataset.mode;
        return option;
      }),
  );
  picker.value = mode;
  if (lastId !== id) {
    resetState();
    if (id === 'bell' && nextBellMark !== undefined) state.z = nextBellMark;
    nextBellMark = undefined;
    q = null;
    answered = false;
    sheet = [];
    showAnswers = false;
  }
  if (lastMode !== mode) {
    q = null;
    answered = false;
    sheet = [];
    selection = null;
    showAnswers = false;
  }
  lastId = id;
  lastMode = mode;
  const l = lessons.find((l) => l.id === id),
    i = lessons.indexOf(l);
  $('#title').textContent = l.title;
  $('#lesson-select').value = id;
  $('#prev').disabled = i === 0;
  $('#next').disabled = i === lessons.length - 1;
  $$('#nav a').forEach((a) => {
    a.classList.toggle('selected', a.dataset.id === id);
    if (a.dataset.id === id) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  $$('.tabs button').forEach((b) => {
    b.classList.toggle('active', b.dataset.mode === mode);
    b.setAttribute('aria-pressed', String(b.dataset.mode === mode));
  });
  if (mode === 'practice') renderPractice();
  else if (mode === 'worksheet') renderSheet();
  else if (mode === 'concept') renderConcept();
  else renderTask(content, id, mode, navigate);
  if (mode === 'fluency' && !['bell', 'complement'].includes(id)) {
    $('#reference').innerHTML = tableMarkup(true);
    selection = null;
    tablePage = 36;
    bindTable();
    paintTable(true);
  }
  bookLinks();
  window.scrollTo(0, 0);
}
addEventListener('hashchange', renderRoute);
const W = 600,
  H = 240,
  base = 193,
  pad = 32,
  X = (z) => pad + ((z + 4) * (W - 2 * pad)) / 8,
  Y = (z) => base - 155 * Math.exp((-z * z) / 2);
function curvePath(a, b, closed = false) {
  let s = closed ? 'M ' + X(a) + ' ' + base + ' L ' + X(a) + ' ' + Y(a) : 'M ' + X(a) + ' ' + Y(a);
  for (let n = 1; n <= 160; n++) {
    let z = a + ((b - a) * n) / 160;
    s += ' L ' + X(z).toFixed(2) + ' ' + Y(z).toFixed(2);
  }
  return s + (closed ? ' L ' + X(b) + ' ' + base + ' Z' : '');
}
function graphic(v, interactive = false) {
  if (!v) return '';
  let spans = [],
    marks = [];
  const tail = v.tail || 'left';
  if (v.kind === 'between') {
    spans = [[v.a, v.b]];
    marks = [v.a, v.b];
  } else {
    let z = v.z;
    marks = [z];
    if (tail === 'left') spans = [[-4, z]];
    if (tail === 'right') spans = [[z, 4]];
    if (tail === 'both') {
      spans = [
        [-4, -Math.abs(z)],
        [Math.abs(z), 4],
      ];
      marks = z === 0 ? [0] : [-Math.abs(z), Math.abs(z)];
    }
  }
  const reflected = interactive && id === 'negative' && state.reflect && v.z < 0;
  if (reflected) marks.push(-v.z);
  // When limits nearly coincide, move their labels apart without shifting
  // either boundary. This also keeps the labels clear of the horizontal axis.
  const labelX = (z, i) =>
    X(z) + (marks.length > 1 && Math.abs(marks[0] - marks[1]) < 0.95 ? (i ? 31 : -31) : 0);
  const marker = (z, i) =>
    '<line x1="' +
    X(z) +
    '" x2="' +
    X(z) +
    '" y1="' +
    Y(z) +
    '" y2="' +
    (base + 9) +
    '" stroke="#245b96" stroke-width="2.4"/><circle cx="' +
    X(z) +
    '" cy="' +
    Y(z) +
    '" r="5" fill="#245b96"/><rect x="' +
    (labelX(z, i) - 28) +
    '" y="' +
    Math.max(3, Y(z) - 29) +
    '" width="56" height="23" rx="4" fill="white" stroke="#a8bfd5"/><text x="' +
    labelX(z, i) +
    '" y="' +
    (Math.max(3, Y(z) - 29) + 16) +
    '" text-anchor="middle" fill="#245b96" font-size="12" font-weight="650">' +
    zText(z) +
    '</text>';
  const limits = rangeZ();
  let label =
    v.kind === 'between'
      ? 'Area between ' + zText(v.a) + ' and ' + zText(v.b)
      : 'Normal curve, ' + tail + ' region at z ' + zText(v.z);
  let ticks = Array.from({ length: 7 }, (_, i) => i - 3)
    .map(
      (z) =>
        '<line x1="' +
        X(z) +
        '" y1="' +
        base +
        '" x2="' +
        X(z) +
        '" y2="' +
        (base + 5) +
        '" stroke="#909ba5"/><text x="' +
        X(z) +
        '" y="' +
        (base + 20) +
        '" text-anchor="middle" fill="#5e6871" font-size="12">' +
        z +
        '</text>',
    )
    .join('');
  let real =
    v.mu !== undefined
      ? Array.from({ length: 7 }, (_, i) => i - 3)
          .map(
            (z) =>
              '<text x="' +
              X(z) +
              '" y="' +
              (base + 38) +
              '" text-anchor="middle" fill="#5e6871" font-size="11">' +
              (v.mu + z * v.sd) +
              '</text>',
          )
          .join('')
      : '';
  return (
    '<svg class="graph" ' +
    (interactive
      ? 'id="curve" role="slider" tabindex="0" aria-label="Adjust z-value using the arrow keys" aria-valuemin="' +
        limits[0] +
        '" aria-valuemax="' +
        limits[1] +
        '" aria-valuenow="' +
        (v.z ?? (state.boundary === 'a' ? v.a : v.b)) +
        '"'
      : 'role="img" aria-label="' + esc(label) + '"') +
    ' viewBox="0 0 ' +
    W +
    ' ' +
    H +
    '"><line x1="' +
    pad +
    '" x2="' +
    (W - pad) +
    '" y1="' +
    base +
    '" y2="' +
    base +
    '" stroke="#8c96a0"/>' +
    spans.map((s) => '<path d="' + curvePath(...s, true) + '" fill="#a8c8e8" fill-opacity=".72"/>').join('') +
    (reflected
      ? '<path d="' + curvePath(-v.z, 4, true) + '" fill="#dc7137" fill-opacity=".72" stroke="#984518" />'
      : '') +
    '<line x1="' +
    X(0) +
    '" x2="' +
    X(0) +
    '" y1="' +
    Y(0) +
    '" y2="' +
    base +
    '" stroke="#9ba5ae" stroke-dasharray="4 4"/><path d="' +
    curvePath(-4, 4) +
    '" fill="none" stroke="#344653" stroke-width="2.5"/>' +
    ticks +
    real +
    marks.map(marker).join('') +
    '<text x="' +
    (W - 7) +
    '" y="' +
    (base + 20) +
    '" text-anchor="end" font-size="12" fill="#5e6871">z</text>' +
    (real
      ? '<text x="' +
        (W - 7) +
        '" y="' +
        (base + 38) +
        '" text-anchor="end" font-size="12" fill="#5e6871">x</text>'
      : '') +
    '</svg>'
  );
}
function rangeZ() {
  if (id === 'positive' || (id === 'inverse' && !state.negativeMode)) return [0, 3.09];
  if (id === 'negative' || id === 'inverse') return [-3.09, 0];
  return [-3.09, 3.09];
}
function lookup() {
  return inverse(state.p, state.chosen);
}
function currentZ() {
  if (id === 'between') return state[state.boundary];
  if (id === 'inverse') return lookup().z;
  if (id === 'standardise') return round(clip(zScore(state.x, state.mu, state.sd), -3.09, 3.09));
  return state.z;
}
function visual() {
  let z = currentZ();
  if (id === 'between') return { kind: 'between', a: state.a, b: state.b };
  return {
    kind: 'one',
    z,
    tail: id === 'right' ? 'right' : id === 'p_value' ? 'both' : id === 'standardise' ? state.tail : 'left',
    ...(id === 'standardise' ? { mu: state.mu, sd: state.sd } : {}),
  };
}
function setZ(z) {
  z = round(clip(z, ...rangeZ()));
  if (id === 'between') {
    if (state.boundary === 'a') state.a = Math.min(z, state.b - 0.01);
    else state.b = Math.max(z, state.a + 0.01);
    state.a = round(state.a);
    state.b = round(state.b);
  } else if (id === 'inverse') {
    state.chosen = idx(z);
    state.p = left(z);
  } else if (id === 'standardise') state.x = round(state.mu + z * state.sd);
  else state.z = z;
  syncConcept();
}
function slider(name, label, min, max, step, value, display) {
  return (
    '<div class="control"><label for="' +
    name +
    '">' +
    label +
    '</label><input id="' +
    name +
    '" type="range" min="' +
    min +
    '" max="' +
    max +
    '" step="' +
    step +
    '" value="' +
    value +
    '"><output id="' +
    name +
    '-out" for="' +
    name +
    '">' +
    display +
    '</output></div>'
  );
}
function tableMarkup(practice = false) {
  return (
    '<section class="panel table-panel" aria-label="Electronic normal table"><h2>Standard normal table</h2><p class="muted">P(Z ≤ z) · area to the left for z ≥ 0</p><div class="switch" id="pages"><button data-page="36">p. 36 · 0.00–1.09</button><button data-page="37">p. 37 · 1.10–3.09</button></div>' +
    (practice
      ? ''
      : '<div class="controls">' +
        slider('row', 'Row', 0, 30, 1, 15, '1.5') +
        slider('col', 'Column', 0, 9, 1, 2, '0.02') +
        '</div>') +
    '<div class="tablebox" id="tablebox"><table class="ztable" id="ztable" aria-label="Positive z cumulative normal probabilities"></table></div><div class="lookup"><span id="selection-label"></span><strong id="selection-value"></strong></div><p class="table-help">' +
    (practice
      ? 'Select any cell to read its value. Find the row and column yourself.'
      : 'Slide the row or column, tap a cell or use the arrow keys.') +
    '</p></section>'
  );
}
function paintTable(force = false) {
  bookLinks();
  const el = $('#ztable');
  if (!el) return;
  let val = mode === 'concept' ? idx(currentZ()) : selection;
  const alternatives = mode === 'concept' && id === 'inverse' ? lookup().matches : [];
  if (force || el.dataset.page !== String(tablePage)) {
    const start = tablePage === 36 ? 0 : 11,
      end = tablePage === 36 ? 10 : 30;
    el.innerHTML =
      '<thead><tr><th scope="col">z</th>' +
      Array.from(
        { length: 10 },
        (_, c) => '<th scope="col" data-c="' + c + '">' + (c / 100).toFixed(2) + '</th>',
      ).join('') +
      '</tr></thead><tbody>' +
      Array.from({ length: end - start + 1 }, (_, i) => i + start)
        .map(
          (r) =>
            '<tr><th scope="row" data-r="' +
            r +
            '">' +
            (r / 10).toFixed(1) +
            '</th>' +
            Array.from(
              { length: 10 },
              (_, c) =>
                '<td tabindex="0" role="button" aria-label="z ' +
                zText((r * 10 + c) / 100) +
                ', area ' +
                pText(table[r * 10 + c]) +
                '" data-i="' +
                (r * 10 + c) +
                '">' +
                pText(table[r * 10 + c]) +
                '</td>',
            ).join('') +
            '</tr>',
        )
        .join('') +
      '</tbody>';
    el.dataset.page = tablePage;
  }
  $$('#pages button').forEach((b) => {
    b.classList.toggle('active', Number(b.dataset.page) === tablePage);
    b.setAttribute('aria-pressed', String(Number(b.dataset.page) === tablePage));
  });
  $$('#ztable td').forEach((e) => {
    const i = Number(e.dataset.i);
    e.classList.toggle('alternative', alternatives.includes(i) && i !== val);
    e.tabIndex = i === (val ?? (tablePage === 36 ? 0 : 110)) ? 0 : -1;
    e.setAttribute('aria-pressed', String(i === val));
  });
  $$('#ztable .selected-cell, #ztable .cross').forEach((e) => e.classList.remove('selected-cell', 'cross'));
  if (val !== null) {
    let r = Math.floor(val / 10),
      c = val % 10;
    $$('#ztable td').forEach((td) => {
      let i = Number(td.dataset.i);
      if (Math.floor(i / 10) === r || i % 10 === c) td.classList.add('cross');
      if (i === val) td.classList.add('selected-cell');
    });
    $('#ztable th[data-r="' + r + '"]')?.classList.add('cross');
    $('#ztable th[data-c="' + c + '"]')?.classList.add('cross');
    $('#selection-label').textContent =
      'Row ' + (r / 10).toFixed(1) + ' + column ' + (c / 100).toFixed(2) + ' gives z = ' + zText(val / 100);
    $('#selection-value').textContent = pText(table[val]);
    const selected = el.querySelector('.selected-cell');
    if (selected && drag?.type !== 'table') {
      const box = $('#tablebox'),
        b = box.getBoundingClientRect(),
        c = selected.getBoundingClientRect();
      if (c.bottom > b.bottom - 1 || c.top < b.top + el.tHead.offsetHeight)
        box.scrollTop += c.top - b.top - (b.height - c.height) / 2;
      if (c.right > b.right - 1 || c.left < b.left + el.rows[0].cells[0].offsetWidth)
        box.scrollLeft += c.left - b.left - (b.width - c.width) / 2;
    }
  } else {
    $('#selection-label').textContent = 'Select a table cell';
    $('#selection-value').textContent = '';
  }
}
function signForTable() {
  return id === 'negative' || (id === 'inverse' ? state.negativeMode : currentZ() < 0) ? -1 : 1;
}
function selectCell(i) {
  if (mode === 'concept') {
    const sign = signForTable();
    setZ((sign * i) / 100);
  } else {
    selection = i;
    paintTable();
  }
}
function bindTable() {
  $('#pages')?.addEventListener('click', (e) => {
    let b = e.target.closest('[data-page]');
    if (!b) return;
    const dest = Number(b.dataset.page);
    if (dest === tablePage) return;
    tablePage = dest;
    if (mode === 'concept') {
      if (id === 'between') {
        state.boundary = dest === 36 ? 'a' : 'b';
        if (dest === 36 && state.b <= 0) state.boundary = 'b';
        if (dest === 37 && state.b <= -1.1) state.boundary = 'a';
        $$('[data-boundary]').forEach((x) =>
          x.classList.toggle('active', x.dataset.boundary === state.boundary),
        );
      }
      selectCell(dest === 36 ? 0 : 110);
    } else {
      selection = null;
      paintTable(true);
    }
  });
  const el = $('#ztable');
  if (!el) return;
  el.addEventListener('pointerdown', (e) => {
    let cell = e.target.closest('[data-i]');
    if (!cell || e.pointerType === 'touch') return;
    selectCell(Number(cell.dataset.i));
    if (e.pointerType === 'mouse') {
      drag = { type: 'table', pointer: e.pointerId };
      el.setPointerCapture(e.pointerId);
      e.preventDefault();
    }
  });
  el.addEventListener('click', (e) => {
    const cell = e.target.closest('[data-i]');
    if (cell && (!e.pointerType || e.pointerType === 'touch' || e.detail === 0))
      selectCell(Number(cell.dataset.i));
  });
  el.addEventListener('pointermove', (e) => {
    if (drag?.type !== 'table' || drag.pointer !== e.pointerId) return;
    let cell = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-i]');
    if (cell && !cell.classList.contains('selected-cell')) selectCell(Number(cell.dataset.i));
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    el.addEventListener(type, () => {
      drag = null;
    });
  el.addEventListener('keydown', (e) => {
    const cell = e.target.closest('[data-i]');
    if (!cell) return;
    let i = Number(cell.dataset.i);
    if (['Enter', ' '].includes(e.key)) {
      e.preventDefault();
      selectCell(i);
    } else if (['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault();
      i = clip(i + { ArrowRight: 1, ArrowLeft: -1, ArrowUp: -10, ArrowDown: 10 }[e.key], 0, 309);
      if (pageOf(i / 100) !== tablePage) {
        tablePage = pageOf(i / 100);
        paintTable(true);
      }
      selectCell(i);
      $('#ztable [data-i="' + i + '"]')?.focus();
    }
  });
}
function result() {
  let z = currentZ(),
    v = tableArea(z),
    l = left(z),
    r = right(z),
    zt = zText(z),
    mag = zText(Math.abs(z));
  let lines = [],
    eq = '';
  if (['bell', 'positive', 'inverse', 'negative'].includes(id)) return teachingResult(z);
  if (id === 'right') {
    lines = [
      '1. The table gives Φ(' + mag + ') = ' + pText(v) + '.',
      z < 0
        ? '2. Left area at ' + zt + ' = 1 − ' + pText(v) + ' = ' + pText(l) + '.'
        : '2. Left area at ' + zt + ' = ' + pText(l) + '.',
      '3. Right area = 1 − left area.',
    ];
    eq = 'P(Z > ' + zt + ') = 1 − ' + pText(l) + ' = ' + pText(r);
  }
  if (id === 'between') {
    let a = state.a,
      b = state.b;
    lines = [
      'Lower boundary: Φ(' + zText(a) + ') = ' + pText(left(a)) + '.' + (a < 0 ? ' (Use symmetry.)' : ''),
      'Upper boundary: Φ(' + zText(b) + ') = ' + pText(left(b)) + '.' + (b < 0 ? ' (Use symmetry.)' : ''),
      'Subtract the lower cumulative area from the upper cumulative area.',
    ];
    eq =
      'P(' +
      zText(a) +
      ' < Z < ' +
      zText(b) +
      ') = ' +
      pText(left(b)) +
      ' − ' +
      pText(left(a)) +
      ' = ' +
      pText(interval(a, b));
  }
  if (id === 'standardise') {
    const exact = zScore(state.x, state.mu, state.sd),
      outside = Math.abs(exact) > 3.09 + 1e-10;
    lines = [
      'z = (x − μ) / σ = (' + state.x + ' − ' + state.mu + ') / ' + state.sd + ' ≈ ' + zText(z) + '.',
      outside
        ? 'Outside the printed range. Change x, μ or σ to use the table.'
        : 'Use the table at the z-value rounded to two decimal places.',
    ];
    eq = outside
      ? 'z lies beyond the printed table.'
      : (state.tail === 'left' ? 'P(X ≤ ' : 'P(X > ') +
        state.x +
        ') ≈ ' +
        pText(state.tail === 'left' ? l : r);
  }
  if (id === 'p_value') {
    let q = right(Math.abs(z));
    lines = [
      '1. Find the right tail beyond |z| = ' + mag + '.',
      '2. Φ(' + mag + ') = ' + pText(v) + '; right tail = 1 − ' + pText(v) + ' = ' + pText(q) + '.',
      '3. Both tails have equal area. Double that area.',
    ];
    eq = 'p = 2 × ' + pText(q) + ' = ' + pText(twoTail(z));
  }
  return (
    lines.map((s) => '<div>' + esc(s) + '</div>').join('') + '<div class="equation">' + esc(eq) + '</div>'
  );
}
function syncConcept() {
  let z = currentZ(),
    i = idx(z);
  tablePage = pageOf(z);
  let g = $('#curve');
  if (g) {
    let tmp = document.createElement('div');
    tmp.innerHTML = graphic(visual(), true);
    g.innerHTML = tmp.firstElementChild.innerHTML;
    g.setAttribute('aria-valuenow', z);
  }
  let input = $('#z');
  if (input) {
    input.value = z;
    $('#z-out').textContent = zText(z);
  }
  for (let k of ['a', 'b'])
    if ($('#' + k)) {
      $('#' + k).value = state[k];
      $('#' + k + '-out').textContent = zText(state[k]);
    }
  if (id === 'standardise') {
    const xInput = $('#x');
    xInput.min = round(state.mu - 3.09 * state.sd);
    xInput.max = round(state.mu + 3.09 * state.sd);
  }
  if ($('#p')) {
    $('#p').value = state.p;
    $('#p-out').textContent = pText(state.p);
  }
  for (let k of ['mu', 'sd', 'x'])
    if ($('#' + k)) {
      $('#' + k).value = state[k];
      $('#' + k + '-out').textContent = String(state[k]);
    }
  if ($('#row')) {
    $('#row').value = Math.floor(i / 10);
    $('#row-out').textContent = (Math.floor(i / 10) / 10).toFixed(1);
    $('#col').value = i % 10;
    $('#col-out').textContent = ((i % 10) / 100).toFixed(2);
  }
  for (const key of ['p', 'row', 'col', 'z', 'x', 'mu', 'sd', 'a', 'b']) {
    const field = $('#' + key);
    if (field) field.setAttribute('aria-valuetext', $('#' + key + '-out').textContent);
  }
  $('#result').innerHTML = result();
  updateTeaching(z);
  paintTable();
}
function graphBind() {
  let g = $('#curve');
  if (!g) return;
  function move(e) {
    const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(g.getScreenCTM().inverse());
    let z = (clip(point.x - pad, 0, W - 2 * pad) / (W - 2 * pad)) * 8 - 4;
    if (id === 'between' && e.type === 'pointerdown') {
      state.boundary = Math.abs(z - state.a) < Math.abs(z - state.b) ? 'a' : 'b';
      $$('[data-boundary]').forEach((b) =>
        b.classList.toggle('active', b.dataset.boundary === state.boundary),
      );
    }
    setZ(z);
  }
  g.addEventListener('pointerdown', (e) => {
    g.setPointerCapture(e.pointerId);
    drag = { type: 'curve', pointer: e.pointerId };
    move(e);
  });
  g.addEventListener('pointermove', (e) => {
    if (drag?.type === 'curve' && drag.pointer === e.pointerId) move(e);
  });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
    g.addEventListener(ev, () => {
      drag = null;
      paintTable();
    });
  g.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setZ(currentZ() + (e.key === 'ArrowRight' ? 0.01 : -0.01));
    }
  });
}
function renderConcept() {
  if (id === 'curves') {
    closeCurves = renderCurves(content, z => {
      nextBellMark = z;
      navigate('bell');
    });
    return;
  }
  const l = lessons.find((l) => l.id === id);
  let intro = '<p class="intro">' + esc(l.intro) + '</p>';
  if (id === 'complement') {
    complementLesson(intro);
    return;
  }
  if (id === 'literacy') {
    content.innerHTML =
      intro +
      '<section class="panel"><h2>Language, symbols and reasoning</h2><p>Work through ' +
      literacyCount +
      ' different literacy questions. They cover interpreting z, the normal curve, probability language, table reading, symmetry, inverse lookup, standardisation and p-values.</p><button class="primary" id="start">Start literacy assessment</button></section>';
    $('#start').onclick = () => navigate(id, 'practice');
    return;
  }
  if (id === 'exam') {
    content.innerHTML =
      intro +
      '<div class="grid"><section class="panel"><h2>Independent practice</h2><p>Try new, mixed questions built from the skills needed in Higher Level papers.</p><button class="primary" id="start">Start mixed practice</button></section><section class="panel"><h2>Actual examination questions</h2><div class="paper-list">' +
      paperLinks
        .map(
          (r) =>
            '<a class="paper-link" href="' +
            esc(r.url) +
            '" target="_blank" rel="noopener"><strong>' +
            r.y +
            ' · Paper 2 · Q' +
            r.q +
            ' ' +
            esc(r.part) +
            '</strong><small>' +
            esc(r.focus) +
            '</small></a>',
        )
        .join('') +
      '</div></section></div>';
    $('#start').onclick = () => navigate(id, 'practice');
    return;
  }
  let z = currentZ(),
    controls = '';
  if (id === 'between')
    controls =
      '<div class="switch"><span class="muted">Drag boundary:</span><button data-boundary="a">Lower</button><button data-boundary="b" class="active">Upper</button></div>' +
      slider('a', 'Lower', -3.09, 3.09, 0.01, state.a, zText(state.a)) +
      slider('b', 'Upper', -3.09, 3.09, 0.01, state.b, zText(state.b));
  else if (id === 'inverse' || id === 'bell' || id === 'positive' || id === 'negative')
    controls = lessonControls(z);
  else if (id === 'standardise') {
    controls =
      slider('mu', 'Mean μ', 30, 120, 1, state.mu, state.mu) +
      slider('sd', 'SD σ', 2, 30, 1, state.sd, state.sd) +
      slider('x', 'Value x', 0, 220, 0.01, state.x, state.x) +
      '<div class="switch"><span class="muted">Area:</span><button data-tail="left">Left</button><button data-tail="right" class="active">Right</button></div>';
  } else
    controls = slider(
      'z',
      'z-value',
      id === 'positive' ? 0 : -3.09,
      id === 'negative' ? 0 : 3.09,
      0.01,
      z,
      zText(z),
    );
  content.innerHTML =
    intro +
    '<div class="grid"><section class="panel"><h2>' +
    (id === 'bell' ? 'The standard normal curve' : 'Area under the curve') +
    '</h2>' +
    graphic(visual(), true) +
    '<div class="controls">' +
    controls +
    '</div><div id="result" class="math-result" aria-live="polite"></div>' +
    formulaPanel() +
    '</section>' +
    tableMarkup() +
    '<section class="panel full"><h2>Check your understanding</h2><p>' +
    esc(l.goal) +
    '</p><div class="actions"><button id="start" class="primary">Practise this skill →</button><button id="ws">Six-question worksheet</button></div></section></div>';
  $('#start').onclick = () => navigate(id, 'practice');
  $('#ws').onclick = () => navigate(id, 'worksheet');
  $('#z')?.addEventListener('input', (e) => setZ(Number(e.target.value)));
  bindTeaching();
  for (let k of ['mu', 'sd', 'x'])
    $('#' + k)?.addEventListener('input', (e) => {
      state[k] = Number(e.target.value);
      state.x = clip(state.x, round(state.mu - 3.09 * state.sd), round(state.mu + 3.09 * state.sd));
      syncConcept();
    });
  for (let k of ['a', 'b'])
    $('#' + k)?.addEventListener('input', (e) => {
      state.boundary = k;
      $$('[data-boundary]').forEach((b) => b.classList.toggle('active', b.dataset.boundary === k));
      setZ(Number(e.target.value));
    });
  $$('[data-boundary]').forEach(
    (b) =>
      (b.onclick = () => {
        state.boundary = b.dataset.boundary;
        $$('[data-boundary]').forEach((c) => c.classList.toggle('active', c === b));
        syncConcept();
      }),
  );
  $$('[data-tail]').forEach(
    (b) =>
      (b.onclick = () => {
        state.tail = b.dataset.tail;
        $$('[data-tail]').forEach((c) => c.classList.toggle('active', c === b));
        syncConcept();
      }),
  );
  $('#row').oninput = (e) =>
    setZ((signForTable() * (Number(e.target.value) * 10 + Number($('#col').value))) / 100);
  $('#col').oninput = (e) =>
    setZ((signForTable() * (Number($('#row').value) * 10 + Number(e.target.value))) / 100);
  graphBind();
  bindTable();
  syncConcept();
}
function newQuestion() {
  let last = q?.prompt;
  if (id === 'literacy') {
    if (!literacyDeck.length) literacyDeck = shuffle(Array.from({ length: literacyCount }, (_, i) => i));
    q = literacyQuestion(literacyDeck.pop());
  } else {
    for (let n = 0; n < 10; n++) {
      q = question(id);
      if (q.prompt !== last) break;
    }
  }
  answered = false;
  selection = null;
  tablePage = 36;
}
function renderPractice() {
  if (!q) newQuestion();
  let s = score[id] ?? { correct: 0, total: 0 };
  content.innerHTML =
    '<div class="grid"><section class="panel"><div class="practice-head"><span class="muted">' +
    esc(q.category) +
    '</span><span id="score" class="muted">Correct ' +
    s.correct +
    ' / ' +
    s.total +
    (s.total ? ' · ' + Math.round((100 * s.correct) / s.total) + '%' : '') +
    '</span></div><div class="prompt">' +
    esc(q.prompt) +
    '</div>' +
    graphic(q.visual) +
    '<div id="options" class="options">' +
    q.options
      .map(
        (o, i) =>
          '<button class="option" data-option="' +
          i +
          '"><span class="letter">' +
          String.fromCharCode(65 + i) +
          '</span><span>' +
          esc(o) +
          '</span></button>',
      )
      .join('') +
    '</div><div id="feedback" aria-live="polite" hidden></div><div class="actions" style="margin-top:12px"><button id="new" class="primary">Next question →</button><button id="reset">Reset score</button></div></section>' +
    (q.tableHint
      ? tableMarkup(true)
      : id === 'curves'
        ? '<aside class="panel"><h2>Sketch it first</h2><p>Mark the mean under the peak. Take equal steps to the left and right. How big is one step on this machine?</p><a href="#curves">Compare the curves</a></aside>'
      : id === 'complement'
        ? '<aside class="panel"><h2>Quick check</h2><p>Write 1 as 1.0000. Line up the decimal points and subtract. Your answer and the given number should add to 1.</p></aside>'
        : '<section class="panel"><h2>Think it through</h2><p class="muted">Read the language carefully. Decide what the question asks before selecting an answer.</p><button id="show-table">Open electronic table</button><div id="extra-table"></div></section>') +
    '</div>';
  $$('#options button').forEach(
    (b) =>
      (b.onclick = () => {
        if (answered) return;
        answered = true;
        const chosen = q.options[Number(b.dataset.option)],
          correct = chosen === q.answer;
        let s = (score[id] ??= { correct: 0, total: 0 });
        s.total++;
        if (correct) s.correct++;
        $('#score').textContent =
          'Correct ' + s.correct + ' / ' + s.total + ' · ' + Math.round((100 * s.correct) / s.total) + '%';
        $$('#options button').forEach((c) => {
          if (q.options[Number(c.dataset.option)] === q.answer) c.classList.add('correct');
          else if (c === b) c.classList.add('wrong');
          c.disabled = true;
        });
        let f = $('#feedback');
        f.hidden = false;
        f.className = 'feedback ' + (correct ? 'correct' : 'wrong');
        f.innerHTML = '<strong>' + (correct ? 'Correct.' : 'Not quite.') + '</strong> ' + esc(q.why);
      }),
  );
  $('#new').onclick = () => {
    newQuestion();
    renderPractice();
  };
  $('#reset').onclick = () => {
    score[id] = { correct: 0, total: 0 };
    newQuestion();
    renderPractice();
  };
  $('#show-table')?.addEventListener('click', () => {
    $('#extra-table').innerHTML = tableMarkup(true);
    $('#show-table').hidden = true;
    bindTable();
    paintTable(true);
  });
  if (q.tableHint) {
    bindTable();
    paintTable(true);
  }
}
function renderSheet() {
  if (!sheet.length) {
    let used = new Set();
    for (let i = 0; i < 6; i++) {
      let x;
      for (let a = 0; a < 30; a++) {
        x = question(id);
        if (!used.has(x.prompt)) break;
      }
      sheet.push(x);
      used.add(x.prompt);
    }
  }
  content.innerHTML =
    '<section class="panel"><p class="intro">Name: ________________________ &nbsp; Date: __________________</p><p class="muted">Question 1 is worked. Complete questions 2–6 independently.</p><div class="actions no-print"><button id="regenerate">New worksheet</button><button id="toggle-answers">' +
    (showAnswers ? 'Hide answers' : 'Show answers') +
    '</button><button class="primary" id="print">Print / Save PDF</button></div><div class="worksheet-list">' +
    sheet
      .map(
        (x, i) =>
          '<div class="worksheet-item"><strong>Question ' +
          (i + 1) +
          (i === 0 ? ' · Worked example' : '') +
          '</strong><p class="question-text">' +
          esc(x.prompt) +
          '</p>' +
          graphic(x.visual) +
          (i === 0 || showAnswers
            ? '<div class="solution"><strong>' +
              esc(x.answer) +
              '</strong><div>' +
              esc(x.why) +
              '</div></div>'
            : '<ol type="A">' +
              x.options.map((o) => '<li>' + esc(o) + '</li>').join('') +
              '</ol><div class="workspace"></div>') +
          '</div>',
      )
      .join('') +
    '</div></section>';
  $('#regenerate').onclick = () => {
    sheet = [];
    renderSheet();
  };
  $('#toggle-answers').onclick = () => {
    showAnswers = !showAnswers;
    renderSheet();
  };
  $('#print').onclick = () => window.print();
}
function lessonControls(z) {
  const inv = id === 'inverse',
    neg = state.negativeMode;
  const [min, max] = inv ? (neg ? [10, 5000] : [5000, 9990]) : rangeZ();
  const points = inv
    ? neg
      ? [0.001, 0.025, 0.05, 0.1, 0.5]
      : [0.5, 0.9, 0.95, 0.975, 0.999]
    : id === 'positive'
      ? [0, 1.37, 2.01, 2.1, 3.09]
      : id === 'negative'
        ? [-2.1, -1.96, -1.2, -0.5, 0]
        : [-2, -1, 0, 1, 2];
  return (
    (inv
      ? '<div class="switch"><button data-side="plus">z ≥ 0</button><button data-side="minus">z ≤ 0</button></div>'
      : '') +
    (inv
      ? slider('p', 'Left area', min, max, 1, state.p, pText(state.p))
      : slider('z', 'z-value', min, max, 0.01, z, zText(z))) +
    '<form class="entry" id="entry"><label for="direct">' +
    (inv ? 'Enter a left area' : 'Enter z') +
    '</label><input id="direct" required type="text" inputmode="' +
    (inv || id === 'positive' ? 'decimal' : 'text') +
    '" autocomplete="off" maxlength="16"><button>Look up</button></form>' +
    '<div id="entry-note" role="status" hidden></div>' +
    '<div class="presets">' +
    points
      .map((x) => '<button data-point="' + x + '">' + (inv ? x.toFixed(4) : zText(x)) + '</button>')
      .join('') +
    '</div>' +
    (id === 'negative' ? '<button class="mirror" id="mirror"></button>' : '')
  );
}
function bindTeaching() {
  if (!$('#entry')) return;
  const chooseP = (p) => {
    state.p = p;
    state.chosen = null;
    state.negativeMode = p === 5000 ? state.negativeMode : p < 5000;
    syncConcept();
  };
  $('#p')?.addEventListener('input', (e) => chooseP(Number(e.target.value)));
  $$('[data-side]').forEach(
    (b) =>
      (b.onclick = () => {
        const negative = b.dataset.side === 'minus';
        if (state.negativeMode !== negative) {
          state.negativeMode = negative;
          chooseP(10000 - state.p);
        }
      }),
  );
  $$('[data-point]').forEach(
    (b) =>
      (b.onclick = () => {
        const n = Number(b.dataset.point);
        if (id === 'inverse') chooseP(Math.round(n * 10000));
        else setZ(n);
      }),
  );
  $('#mirror')?.addEventListener('click', () => {
    state.reflect = !state.reflect;
    syncConcept();
  });
  $('#entry').onsubmit = (e) => {
    e.preventDefault();
    const field = $('#direct'),
      value = field.value.trim().replace('−', '-').replace(',', '.');
    const x = Number(value),
      inv = id === 'inverse',
      [min, max] = inv ? [0.001, 0.999] : rangeZ();
    const note = $('#entry-note');
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) || x < min || x > max) {
      note.textContent = inv
        ? 'Enter a probability from 0.0010 to 0.9990.'
        : 'Enter a z-value from ' + zText(min) + ' to ' + zText(max) + '.';
      note.hidden = false;
      field.focus();
      return;
    }
    if (inv) chooseP(Math.round(x * 10000 + 1e-10));
    else setZ(x);
    const rounded = inv ? state.p / 10000 : currentZ();
    if (Math.abs(x - rounded) > 1e-10) {
      note.hidden = false;
      note.textContent =
        value + ' rounds to ' + (inv ? pText(state.p) : zText(rounded)) + ' for the printed table.';
    }
  };
}
function updateTeaching(z) {
  if (!$('#entry')) return;
  $('#entry-note').hidden = true;
  $('#direct').value = id === 'inverse' ? pText(state.p) : z.toFixed(2);
  if (id === 'inverse') {
    const neg = state.negativeMode,
      p = $('#p'),
      curve = $('#curve');
    p.min = neg ? 10 : 5000;
    p.max = neg ? 5000 : 9990;
    p.value = state.p;
    const [min, max] = rangeZ();
    curve.setAttribute('aria-valuemin', min);
    curve.setAttribute('aria-valuemax', max);
    $$('[data-side]').forEach((b) => {
      const on = neg === (b.dataset.side === 'minus');
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    $$('[data-point]').forEach((b) => {
      const n = Number(b.dataset.point),
        next = (neg && n > 0.5) || (!neg && n < 0.5) ? 1 - n : n;
      b.dataset.point = next.toFixed(4);
      b.textContent = next.toFixed(4);
    });
  }
  if ($('#mirror')) {
    $('#mirror').textContent = state.reflect ? 'Hide the reflected tail' : 'Show the equal tail on the right';
    $('#mirror').setAttribute('aria-pressed', String(state.reflect));
    $('#mirror').disabled = z === 0;
  }
  if ($('#integral-value')) {
    $('#limit').textContent = zText(z);
    $('#integral-value').textContent =
      'At z = ' +
      zText(z) +
      ', the area is about ' +
      cdf(z).toFixed(7) +
      '. To four decimal places this is ' +
      pText(left(z)) +
      '.';
  }
}
function teachingResult(z) {
  const zz = zText(z),
    a = zText(Math.abs(z)),
    t = pText(tableArea(z)),
    p = pText(left(z));
  const i = idx(z),
    row = (Math.floor(i / 10) / 10).toFixed(1),
    col = ((i % 10) / 100).toFixed(2);
  let steps = [],
    eq = 'P(Z ≤ ' + zz + ') ≈ ' + p;
  if (id === 'bell') {
    steps = [
      z === 0
        ? 'The mean is 0 and the standard deviation is 1. Half of the total area lies on each side of zero.'
        : a + ' standard deviations ' + (z < 0 ? 'below' : 'above') + ' the mean.',
      'Read this as “the probability that Z is at most ' +
        zz +
        '”. The blue area is ' +
        (left(z) / 100).toFixed(2) +
        '% of the whole.',
    ];
  } else if (id === 'positive') {
    steps = [
      'Row ' + row + ' plus column ' + col + ' gives ' + zz + '.',
      'Read ' + t + ' at their intersection. Keep two decimal places for z and four for the area.',
    ];
    if (i === 210) steps.push('2.1 and 2.10 mean the same thing. Try 2.01 and watch the column change.');
  } else if (id === 'negative') {
    steps = [
      'Look up ' + a + ' at row ' + row + ', column ' + col + '. The area to its left is ' + t + '.',
      state.reflect && z < 0
        ? 'The orange tail and the blue tail are mirror images. Each has area ' + p + '.'
        : 'Subtract from 1 to find the right tail at ' +
          a +
          '. By symmetry this is the left tail at ' +
          zz +
          '.',
    ];
    eq = 'P(Z ≤ ' + zz + ') ≈ 1 − ' + t + ' = ' + p;
  } else {
    const v = lookup(),
      minus = state.p < 5000;
    steps.push(
      minus
        ? 'Search for 1 − ' +
            pText(state.p) +
            ' = ' +
            pText(v.target) +
            '. The original area is below half, so z is negative.'
        : 'Look for ' + pText(state.p) + ' inside the table.',
    );
    if (v.matches.length > 1) {
      const choices = v.matches.map((j) => zText(j / 100)).join(', ');
      steps.push(
        (v.distance ? 'Equally close entries at ' : 'Same printed area at ') +
          choices +
          '. The outlines show the other choices.',
      );
    }
    steps.push(
      (v.distance ? 'Nearest entry ' : 'Entry ') +
        t +
        ' gives ' +
        row +
        ' + ' +
        col +
        ' = ' +
        a +
        '.' +
        (minus ? ' Reflect to the left of zero.' : ''),
    );
    eq = 'Table estimate   z ≈ ' + zz;
    steps.push('Using the unrounded curve gives z ≈ ' + v.exact.toFixed(6).replace('-', '−') + '.');
  }
  return '<div class="equation">' + eq + '</div>' + steps.map((l) => '<div>' + esc(l) + '</div>').join('');
}
function formulaPanel() {
  if (!['bell', 'positive', 'inverse', 'negative'].includes(id)) return '';
  return (
    '<details class="integral"><summary>Where does the area come from?</summary>' +
    '<math display="block" aria-label="The probability that Z is at most z is the integral of the standard normal density from minus infinity to z">' +
    '<mi>P</mi><mo>(</mo><mi>Z</mi><mo>≤</mo><mi>z</mi><mo>)</mo><mo>=</mo>' +
    '<mfrac><mn>1</mn><msqrt><mn>2</mn><mi>π</mi></msqrt></mfrac>' +
    '<msubsup><mo>∫</mo><mrow><mo>−</mo><mi>∞</mi></mrow><mi>z</mi></msubsup>' +
    '<msup><mi>e</mi><mrow><mo>−</mo><mfrac><msup><mi>t</mi><mn>2</mn></msup><mn>2</mn></mfrac></mrow></msup><mspace width=".2em"/><mi>d</mi><mi>t</mi></math>' +
    '<p>Imagine the blue area cut into thin vertical strips. The integral adds their areas from the far left up to <i>z</i> = <strong id="limit"></strong>. The letter <i>t</i> marks a position along the axis.</p>' +
    '<p id="integral-value"></p><p>Replacing <i>t</i> with −<i>t</i> leaves its square unchanged. The curve has equal heights at equal distances from zero, so reflected strips have equal areas.</p>' +
    '<a href="/ft/#page=36" target="_blank" rel="noopener">See the formula on page 36 ↗</a></details>'
  );
}
function complementLesson(intro) {
  content.innerHTML =
    intro +
    '<div class="grid"><section class="panel"><h2>Make one whole</h2>' +
    '<div class="parts"><span></span></div><div class="portion"><span id="part-a"></span><span id="part-b"></span></div>' +
    slider('given', 'Known part', 0, 10000, 1, state.p, pText(state.p)) +
    '<div class="presets">' +
    [5000, 8849, 9357, 9821, 9990]
      .map((n) => '<button data-given="' + n + '">' + pText(n) + '</button>')
      .join('') +
    '</div>' +
    '<div class="math-result" id="subtraction" aria-live="polite"></div></section>' +
    '<section class="panel"><h2>Try it without the table</h2><p>Think of 1.0000 as ten thousand ten-thousandths. Subtract the known part and put the decimal point back four places from the right.</p>' +
    '<p>For example, 10,000 − 8,849 = 1,151. The missing part is 0.1151.</p>' +
    '<div class="actions"><button id="drill" class="primary">Practise subtraction →</button><button id="multiple">Multiple choice</button></div></section></div>';
  const draw = (n) => {
    state.p = n;
    $('.parts span').style.width = n / 100 + '%';
    $('#part-a').textContent = 'Known ' + pText(n);
    $('#part-b').textContent = 'Remaining ' + pText(10000 - n);
    $('#given').value = n;
    $('#given').setAttribute('aria-valuetext', pText(n));
    $('#given-out').textContent = pText(n);
    $('#subtraction').innerHTML =
      '<div class="equation">1.0000 − ' +
      pText(n) +
      ' = ' +
      pText(10000 - n) +
      '</div><div>Check by adding ' +
      pText(n) +
      ' + ' +
      pText(10000 - n) +
      ' = 1.0000.</div>';
  };
  $('#given').oninput = (e) => draw(Number(e.target.value));
  $$('[data-given]').forEach((b) => (b.onclick = () => draw(Number(b.dataset.given))));
  $('#drill').onclick = () => navigate(id, 'fluency');
  $('#multiple').onclick = () => navigate(id, 'practice');
  draw(state.p);
}

renderRoute();
