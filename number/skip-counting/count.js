'use strict';

const params = new URLSearchParams(location.search);
const embedded = window.parent !== window && params.get('embed') === '1';
document.body.classList.toggle('embedded', embedded);

const steps = document.querySelector('#steps');
const groups = document.querySelector('#groups');
const play = document.querySelector('#play');
const statusText = document.querySelector('[role=status]');
const limit = 12;
const beat = 1050;
const icons = {
  Play: 'M3 1 15 8 3 15Z',
  Pause: 'M3 2h4v12H3z M9 2h4v12H9z',
  Resume: 'M3 1 15 8 3 15Z',
  Replay: 'M2 2v5h5L5 5a4.5 4.5 0 1 1-1 5H1.5A7 7 0 1 0 3.2 3.2Z'
};
let step = 2;
let shown = 0;
let timer;
let hover;
let preview = true;

function updateControl() {
  const action = preview ? 'Play' : timer ? 'Pause' : shown === limit ? 'Replay' : 'Resume';
  play.querySelector('span').textContent = action;
  play.querySelector('path').setAttribute('d', icons[action]);
}

function prepare(value) {
  step = value;
  shown = 0;
  for (const button of steps.children) {
    button.setAttribute('aria-pressed', String(Number(button.value) === step));
  }
  const dots = document.createElement('span');
  dots.className = 'dots';
  dots.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < step; i++) dots.append(document.createElement('i'));

  groups.replaceChildren();
  groups.setAttribute('aria-label', 'Running totals in steps of ' + step);
  for (let n = 1; n <= limit; n++) {
    const group = document.createElement('li');
    group.className = 'pending';
    group.setAttribute('aria-hidden', 'true');
    const total = document.createElement('span');
    total.textContent = n * step;
    group.append(dots.cloneNode(true), total);
    groups.append(group);
  }
}

function pause() {
  clearInterval(timer);
  timer = undefined;
  updateControl();
}

function advance() {
  if (shown) groups.children[shown - 1].classList.remove('current');
  const next = groups.children[shown++];
  next.className = 'current';
  next.removeAttribute('aria-hidden');
  if (!preview) {
    statusText.textContent = shown * step;
    if (embedded) window.parent.postMessage({type: 'wcm-skip-count', step, shown}, location.origin);
  }
  if (shown === limit) pause();
}

function start(value) {
  clearTimeout(hover);
  clearInterval(timer);
  preview = false;
  prepare(value);
  advance();
  timer = setInterval(advance, beat);
  updateControl();
}

function toggle() {
  clearTimeout(hover);
  if (timer) pause();
  else if (preview || shown === limit) start(step);
  else {
    advance();
    if (shown < limit) timer = setInterval(advance, beat);
    updateControl();
  }
}

for (let n = 1; n <= limit; n++) {
  const button = document.createElement('button');
  button.type = 'button';
  button.value = n;
  button.textContent = n;
  // Pass over intervening numbers without flashing a succession of arrays.
  button.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(hover);
    if (preview || n !== step || shown === limit) hover = setTimeout(() => start(n), 140);
  });
  button.addEventListener('pointerleave', () => clearTimeout(hover));
  button.addEventListener('click', () => start(n));
  steps.append(button);
}

play.addEventListener('click', toggle);
document.querySelector('main').addEventListener('pointerover', event => {
  if (!preview || event.pointerType !== 'mouse' || event.target.closest('button')) return;
  clearTimeout(hover);
  hover = setTimeout(() => start(step), 200);
});
document.querySelector('main').addEventListener('pointerleave', () => clearTimeout(hover));
play.addEventListener('pointerenter', () => clearTimeout(hover));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    clearTimeout(hover);
    pause();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearTimeout(hover);
    pause();
  }
});

// Open at the pupil's last group from the book, or introduce counting in twos.
const picked = Number(params.get('step'));
const count = Number(params.get('shown'));
const valid = n => Number.isInteger(n) && n >= 1 && n <= limit;
const resume = !embedded && valid(picked) && valid(count);
prepare(resume ? picked : 2);
for (let i = 0; i < (resume ? count : 6); i++) advance();
preview = !resume;
updateControl();
if (embedded) {
  const reportSize = () => window.parent.postMessage({
    type: 'wcm-count-height',
    height: Math.ceil(document.body.getBoundingClientRect().height) + 1
  }, location.origin);
  new ResizeObserver(reportSize).observe(document.body);
  window.addEventListener('load', reportSize);
}
