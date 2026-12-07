'use strict';

const scenes = [
  { art: 'mobile', unit: 'mobile', plural: 'mobiles', surface: 'desk', question: 'How many mobiles?', first: 6 },
  { art: 'sheep', unit: 'sheep', plural: 'sheep', surface: 'field', question: 'How many sheep are in the field?', first: 5 },
  { art: 'apple', unit: 'apple', plural: 'apples', surface: 'desk', question: 'How many apples are in the bucket?', first: 3, max: 6 },
  { art: 'mackerel', unit: 'mackerel', plural: 'mackerel', surface: 'water', question: 'How many mackerel are on the line?', first: 4, max: 5 },
  { art: 'bird', unit: 'bird', plural: 'birds', surface: 'sky', question: 'How many birds are in the sky?' },
  { art: 'potato', unit: 'potato', plural: 'potatoes', surface: 'desk', question: 'How many potatoes?', first: 5 },
  { art: 'controller', unit: 'controller', plural: 'controllers', surface: 'desk', question: 'How many controllers?' },
  { art: 'football', unit: 'football', plural: 'footballs', surface: 'pitch', question: 'How many footballs are on the pitch?' },
  { art: 'shoe', unit: 'trainer', plural: 'trainers', surface: 'court', question: 'How many trainers?' },
  { art: 'headphones', unit: 'headset', plural: 'headsets', surface: 'desk', question: 'How many headsets?' },
  { art: 'keys', unit: 'key', plural: 'keys', surface: 'desk', question: 'How many keys?' },
  { art: 'bottle', unit: 'bottle', plural: 'bottles', surface: 'court', question: 'How many water bottles?' },
  { art: 'mammoth', unit: 'mammoth', plural: 'mammoths', surface: 'steppe', question: 'How many mammoths?', history: true, first: 3 },
  { art: 'spear', unit: 'spear', plural: 'spears', surface: 'earth', question: 'How many spears?', history: true },
  { art: 'bead', unit: 'shell bead', plural: 'shell beads', surface: 'earth', question: 'How many shell beads?', history: true }
];
const words = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
const $ = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
// Fragment links also select a lesson in offline files and on static hosts.
for (const [name, value] of new URLSearchParams(location.hash.slice(1))) {
  if (!query.has(name)) query.set(name, value);
}
const setParam = query.get('set');
let sceneSet = ['history', 'everyday'].includes(setParam) ? setParam : 'all';
function selection() { return scenes.filter(s => sceneSet === 'all' || Boolean(s.history) === (sceneSet === 'history')); }
const firstScene = selection().find(s => s.art === query.get('scene')) || selection()[0];
const visits = new Map();
const embedded = query.get('embed') === '1';
if (embedded) document.documentElement.classList.add('embedded');

let scene = firstScene;
let queue = selection().filter(s => s !== firstScene);
let mode = query.get('mode') === 'tap' ? 'tap' : 'warm';
let phase;
let items = [], places = [], trail = [];
let roundSeed, counted, dots, escaped, recount, unitOpen, paused = false;
const clock = { timer: null, animation: null, end: 0, left: 0, length: 0 };
const alive = () => items.filter(item => !item.gone);
const nameFor = (number, s = scene) => number === 1 ? s.unit : s.plural;
const quantity = number => `${words[number]} ${nameFor(number)}`;
const freshSeed = () => Math.floor(Math.random() * 4294967296);
const asset = name => `assets/${name}.webp`;

function stopClock() {
  if (clock.timer !== null) {
    clock.left = Math.max(0, clock.end - performance.now());
    clearTimeout(clock.timer);
    clock.timer = null;
  }
  if (clock.animation) { clock.animation.cancel(); clock.animation = null; }
  $('time-fill').style.transform = `scaleX(${clock.length ? clock.left / clock.length : 1})`;
}
function runClock() {
  if (mode !== 'warm' || paused || document.hidden || clock.timer !== null) return;
  const fraction = clock.left / clock.length;
  clock.end = performance.now() + clock.left;
  const fill = $('time-fill');
  if (fill.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    clock.animation = fill.animate([{ transform: `scaleX(${fraction})` }, { transform: 'scaleX(0)' }], { duration: clock.left, fill: 'forwards' });
  }
  clock.timer = setTimeout(advanceLoop, clock.left);
}
function resetClock(ms) {
  stopClock(); clock.length = ms; clock.left = ms;
  $('time-fill').style.transform = 'scaleX(1)';
  runClock();
}
function thinkingTime() { return Number($('pace').value) * 1000; }
function reveal() {
  if (mode !== 'warm' || phase !== 'think') return;
  phase = 'reveal'; render(); resetClock(2600);
}
function advanceLoop() {
  stopClock();
  if (phase === 'think') { reveal(); return; }
  if (scene.art === 'sheep' && !escaped && visits.get(scene.art) % 2 === 1 && alive().length > 1) {
    const leaving = alive().at(-1);
    leaving.gone = true; leaving.element.hidden = true;
    escaped = true; dots = false; phase = 'think'; unitOpen = false;
    render(); resetClock(thinkingTime()); return;
  }
  nextScene();
}
function togglePause() {
  if (mode !== 'warm') return;
  paused = !paused;
  if (paused) stopClock(); else runClock();
  $('play-label').textContent = paused ? 'Play' : 'Pause';
  $('play').dataset.paused = String(paused);
}

function makeItem() {
  const angle = scene.art === 'mackerel' ? 71 + Math.random() * 11 : (Math.random() - .5) * (['sheep', 'mammoth'].includes(scene.art) ? 8 : 24);
  return { scale: .88 + Math.random() * .23, angle, face: ['bird', 'sheep', 'mammoth'].includes(scene.art) && Math.random() < .5 ? -1 : 1, counted: false, gone: false };
}
function buildFigures() {
  for (const item of items) {
    const el = document.createElement(mode === 'tap' ? 'button' : 'span');
    el.className = 'object'; el.hidden = item.gone;
    if (mode === 'tap') {
      el.type = 'button'; el.setAttribute('aria-label', `Count this ${scene.unit}`); el.setAttribute('aria-pressed', 'false');
      el.addEventListener('click', event => tapObject(item, event.detail === 0));
    } else { el.setAttribute('role', 'img'); el.setAttribute('aria-label', `One ${scene.unit}`); }
    el.style.setProperty('--angle', `${item.angle}deg`);
    el.style.setProperty('--face', String(item.face));
    const img = document.createElement('img'); img.src = asset(scene.art); img.alt = ''; img.draggable = false;
    el.append(img); item.element = el;
  }
  $('play-area').replaceChildren(...items.map(item => item.element));
  placeObjects();
}
function placeObjects() {
  const area = $('play-area');
  const w = area.clientWidth, h = area.clientHeight;
  if (!w || !h || !items.length) return;
  places = layoutCollection(items, w, h, scene, roundSeed);
  items.forEach((item, i) => {
    const p = places[i];
    Object.assign(item.element.style, { left: `${p.x}px`, top: `${p.y}px`, width: `${p.size}px`, height: `${p.size}px` });
  });
  paintSetting($('setting'), scene, w, h, items, places);
  if (phase === 'last') {
    const p = places[items.findIndex(i => !i.gone)];
    if (p) {
      const x = Math.max(76, Math.min(w - 76, p.x));
      const y = Math.max(40, Math.min(h - 36, p.y - p.size * .49 - 37));
      Object.assign($('last-word').style, { left: `${x}px`, top: `${y}px` });
    }
  }
}
function resetInteraction() {
  phase = mode === 'warm' ? 'think' : 'count';
  dots = false; counted = 0; trail = []; escaped = false; recount = false; unitOpen = false;
  $('number-input').value = ''; $('feedback').hidden = true; $('number-input').removeAttribute('aria-invalid');
  $('unit-choices').replaceChildren();
  for (const item of items) item.counted = false;
  buildFigures(); render();
  if (mode === 'warm') resetClock(thinkingTime());
}
function newRound(next) {
  stopClock();
  const previous = alive().length;
  scene = next;
  const n = !visits.has(scene.art) && scene.first ? scene.first :
    shuffled([2, 3, 4, 5, 6, 7, 8].filter(n => n !== previous && n <= (scene.max || 8)))[0];
  visits.set(scene.art, (visits.get(scene.art) || 0) + 1);
  $('board').dataset.surface = scene.surface; $('board').dataset.unit = scene.art;
  $('play-area').setAttribute('aria-label', `${scene.plural} to count`);
  roundSeed = freshSeed(); items = Array.from({ length: n }, makeItem);
  resetInteraction();
}
function nextScene() {
  if (!queue.length) {
    queue = shuffled(selection());
    if (queue[0] === scene) [queue[0], queue[1]] = [queue[1], queue[0]];
  }
  newRound(queue.shift());
}
function switchMode(next) {
  if (mode === next) return;
  stopClock(); mode = next;
  // The objects the learner can already see are the starting collection in either mode.
  resetInteraction();
}

function tapObject(item, keyboard) {
  if (mode !== 'tap' || item.gone) return;
  if (phase === 'remove' || phase === 'last') { takeAway(item, keyboard); return; }
  if (phase !== 'count' || item.counted) return;
  item.counted = true; counted++;
  item.element.dataset.counted = 'true'; item.element.setAttribute('aria-pressed', 'true');
  item.element.setAttribute('aria-disabled', 'true'); item.element.setAttribute('aria-label', `${scene.unit}, counted`);
  if (counted === alive().length) phase = 'number';
  render();
  if (keyboard && phase === 'number') $('number-input').focus();
}
function takeAway(item, keyboard = false) {
  if (mode !== 'tap' || phase === 'count') return;
  const remaining = alive();
  dots = false; unitOpen = false;
  if (!trail.length) trail.push(remaining.length);
  if (remaining.length === 1) {
    phase = 'last'; render(); placeObjects(); return;
  }
  const leaving = item || remaining.at(-1);
  leaving.gone = true; leaving.element.hidden = true;
  phase = 'remove'; trail.push(remaining.length - 1);
  for (const survivor of alive()) {
    survivor.element.removeAttribute('aria-pressed'); survivor.element.removeAttribute('aria-disabled');
    delete survivor.element.dataset.counted;
    survivor.element.setAttribute('aria-label', `Take away this ${scene.unit}`);
  }
  render(); placeObjects();
  if (keyboard) alive()[0].element.focus();
}
function rearrange() {
  if (mode !== 'tap' || alive().length < 2) return;
  roundSeed = freshSeed();
  if (phase === 'count') { placeObjects(); $('announce').textContent = 'Same objects, new positions. Keep counting.'; return; }
  items = alive(); resetInteraction(); recount = true; render();
}
function presentUnits() {
  phase = 'unit'; dots = true;
  const target = alive().length;
  const candidates = shuffled(scenes.filter(s => s !== scene)).slice(0, 2);
  const buttons = shuffled([scene, ...candidates]).map((s) => {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'line-button';
    button.textContent = nameFor(target, s);
    button.addEventListener('click', () => {
      if (s !== scene) { feedback('Think of the objects you counted. Try again.'); return; }
      completeAnswer(); $('dots').focus();
    });
    return button;
  });
  $('unit-choices').replaceChildren(...buttons); $('feedback').hidden = true; render();
}
function completeAnswer() { phase = 'complete'; dots = true; $('feedback').hidden = true; render(); }
function feedback(message) { $('feedback').textContent = message; $('feedback').hidden = false; }
function submitNumber(event) {
  event.preventDefault(); if (!['count', 'number'].includes(phase)) return;
  const n = alive().length;
  const value = $('number-input').value.trim().toLowerCase().replace(/[.!?]+$/, '').replace(/\s+/g, ' ');
  const [first, ...rest] = value.split(' ');
  const parsed = /^\d+$/.test(first) ? Number(first) : words.findIndex(word => word.toLowerCase() === first);
  if (parsed !== n) {
    $('number-input').setAttribute('aria-invalid', 'true'); feedback(value ? 'Look once more, then try again.' : 'Enter a number.');
    $('number-input').focus(); $('number-input').select(); return;
  }
  $('number-input').removeAttribute('aria-invalid');
  counted = n;
  for (const item of alive()) {
    item.counted = true; item.element.dataset.counted = 'true';
    item.element.setAttribute('aria-pressed', 'true'); item.element.setAttribute('aria-disabled', 'true');
    item.element.setAttribute('aria-label', `${scene.unit}, counted`);
  }
  if (rest.join(' ') === nameFor(n)) { completeAnswer(); $('dots').focus(); }
  else { presentUnits(); $('unit-choices').firstElementChild.focus(); }
}
function toggleDots() {
  if (phase === 'think' || phase === 'count') return;
  dots = !dots; render();
}

function render() {
  const warm = mode === 'warm';
  const n = alive().length;
  let heading = scene.question, instruction = 'Say the number and the unit.';
  if (warm) {
    if (escaped) heading = 'One sheep got out. How many are left?';
    if (phase === 'reveal') { instruction = heading; heading = `${quantity(n)}.`; }
  } else {
    instruction = `Tap each ${scene.unit} once, or enter your answer.`;
    if (recount) { heading = 'How many now?'; instruction = `Same ${scene.plural}. Tap each one again.`; }
    switch (phase) {
      case 'number': instruction = 'Enter the number you counted.'; break;
      case 'unit': heading = `${words[n]} what?`; instruction = 'Choose what you counted.'; break;
      case 'complete': heading = `${quantity(n)}.`; instruction = `${words[n]} ${n === 1 ? 'unit' : 'units'}. Each dot stands for one ${scene.unit}.`; break;
      case 'remove': heading = `${quantity(n)}.`; instruction = n === 1 ? `One ${scene.unit} is left.` : `Tap one ${scene.unit} to take it away.`; break;
      case 'last': heading = 'We’re not ready for that yet.'; instruction = `One ${scene.unit}. This one stays.`; break;
    }
  }
  if (dots && !['unit', 'complete'].includes(phase)) instruction = `One dot stands for one ${scene.unit}.`;
  if (phase === 'complete' && !dots) instruction = `${words[n]} ${n === 1 ? 'unit' : 'units'}. The unit is one ${scene.unit}.`;
  $('question').textContent = heading; $('instruction').textContent = instruction;
  $('question').className = phase === 'last' ? 'last' : ['reveal', 'complete', 'remove'].includes(phase) ? 'answer' : '';
  $('board').dataset.dots = String(dots);
  $('warm-mode').setAttribute('aria-pressed', String(warm)); $('tap-mode').setAttribute('aria-pressed', String(!warm));
  $('warm-controls').hidden = !warm; $('tap-controls').hidden = warm; $('time-track').hidden = !warm;
  $('play-label').textContent = paused ? 'Play' : 'Pause'; $('play').dataset.paused = String(paused);
  $('show').disabled = phase !== 'think';
  $('unit').setAttribute('aria-expanded', String(unitOpen)); $('unit-answer').hidden = !unitOpen;
  $('unit-answer').textContent = unitOpen ? `One ${scene.unit}.` : '';
  const answered = !['think', 'count'].includes(phase);
  $('dots').hidden = !answered || phase === 'last'; $('dots').setAttribute('aria-pressed', String(dots));
  $('dots').textContent = dots ? 'Show objects' : 'Show as dots';
  $('take-away').hidden = warm || !answered; $('rearrange').disabled = n <= 1;
  const backwards = phase === 'remove' || phase === 'last';
  $('tally-label').textContent = backwards ? 'On the board' : 'Your count';
  $('tally').textContent = backwards ? words[n] : words[counted] || '—';
  $('tally').disabled = warm || !answered || phase === 'last';
  $('tally').title = answered ? `Show ${words[n].toLowerCase()} ${dots ? 'as objects' : 'as dots'}` : 'Your running count';
  $('backwards').hidden = !backwards; $('steps').textContent = backwards ? trail.join(' › ') : '';
  $('last-word').hidden = phase !== 'last';
  $('last-word').textContent = scene.art === 'bird' ? 'I live here.' : 'I’m staying.';
  $('answer-box').hidden = !['count', 'number', 'unit'].includes(phase);
  $('answer-form').hidden = !['count', 'number'].includes(phase); $('unit-choices').hidden = phase !== 'unit';
  $('number-label').textContent = `How many ${scene.plural}?`;
  $('announce').textContent = `${heading} ${instruction}`;
}

$('scene-set').value = sceneSet;
$('scene-set').addEventListener('change', () => {
  sceneSet = $('scene-set').value;
  const pool = selection();
  const first = sceneSet === 'history' ? pool[0] : pool.find(s => s !== scene) || pool[0];
  queue = shuffled(pool.filter(s => s !== first)); newRound(first);
});
$('new-scene').addEventListener('click', nextScene);
$('warm-mode').addEventListener('click', () => switchMode('warm'));
$('tap-mode').addEventListener('click', () => switchMode('tap'));
$('play').addEventListener('click', togglePause);
$('show').addEventListener('click', reveal);
$('pace').addEventListener('change', () => { if (mode === 'warm' && phase === 'think') resetClock(thinkingTime()); });
$('answer-form').addEventListener('submit', submitNumber);
$('tally').addEventListener('click', () => { if (phase === 'number') presentUnits(); else toggleDots(); });
$('dots').addEventListener('click', toggleDots);
$('rearrange').addEventListener('click', rearrange);
$('take-away').addEventListener('click', () => takeAway());
$('unit').addEventListener('click', () => {
  unitOpen = !unitOpen; render(); if (unitOpen) $('announce').textContent = `One ${scene.unit}.`;
});
document.addEventListener('visibilitychange', () => { if (document.hidden) stopClock(); else runClock(); });
if (document.fullscreenEnabled && !embedded) {
  $('fullscreen').hidden = false;
  $('fullscreen').addEventListener('click', async () => {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); }
    catch { $('announce').textContent = 'Full screen is unavailable in this window.'; }
  });
  document.addEventListener('fullscreenchange', () => {
    const label = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
    $('fullscreen').setAttribute('aria-label', label); $('fullscreen').title = label; $('fullscreen').querySelector('span').textContent = label;
  });
}
newRound(firstScene);
new ResizeObserver(placeObjects).observe($('play-area'));
if (embedded && window.parent !== window) {
  new ResizeObserver(() => window.parent.postMessage({ type: 'wcm-count-height', height: Math.ceil(document.querySelector('main').getBoundingClientRect().height) }, '*')).observe(document.querySelector('main'));
}
// There is no transition to wait for. Keep the small local assets warm for the next scene.
for (const name of new Set(scenes.flatMap(s => [s.art, s.surface]))) { const image = new Image(); image.src = asset(name); }
