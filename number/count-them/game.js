'use strict';

const words = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
const $ = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
// Fragment links also select a lesson in offline files and on static hosts.
for (const [name, value] of new URLSearchParams(location.hash.slice(1))) {
  if (!query.has(name)) query.set(name, value);
}
const linkedScene = scenes.find(s => s.art === query.get('scene'));
const themeAlias = { 'stone-age': 'history', mountain: 'mountains' };
const requestedTheme = query.get('theme') || query.get('set');
const chosenTheme = themeAlias[requestedTheme] || requestedTheme;
let sceneSet = themes.some(t => t.id === chosenTheme) || chosenTheme === 'all' ? chosenTheme : linkedScene?.theme || 'christmas';
function selection() { return sceneSet === 'all' ? scenes : scenes.filter(s => s.theme === sceneSet); }
const firstScene = selection().includes(linkedScene) ? linkedScene : selection()[0];
const visits = new Map();
const embedded = query.get('embed') === '1';
if (embedded) document.documentElement.classList.add('embedded');

let scene = firstScene;
let queue = selection().filter(s => s !== firstScene);
let mode = query.get('mode') === 'tap' ? 'tap' : 'warm';
let phase;
let items = [], extras = [], places = [], trail = [];
let mixed = query.get('mix') === '1';
let roundSeed, counted, dots, escaped, recount, unitOpen, paused = false;
const clock = { timer: null, end: 0, left: 0 };
const alive = () => items.filter(item => !item.gone);
const nameFor = (number, s = scene) => number === 1 ? s.unit : s.plural;
const quantity = number => `${words[number]} ${nameFor(number)}`;
const freshSeed = () => Math.floor(Math.random() * 4294967296);

function stopClock() {
  if (clock.timer !== null) {
    clock.left = Math.max(0, clock.end - performance.now());
    clearTimeout(clock.timer);
    clock.timer = null;
  }
}
function runClock() {
  if (mode !== 'warm' || paused || document.hidden || clock.timer !== null) return;
  clock.end = performance.now() + clock.left;
  clock.timer = setTimeout(advanceLoop, clock.left);
}
function resetClock(ms) {
  stopClock(); clock.left = ms;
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

function makeItem(kind = scene) {
  const angle = kind.art === 'screen' ? 0 : kind.art === 'mackerel' ? 71 + Math.random() * 11 : (Math.random() - .5) * (['sheep', 'mammoth', 'bench', 'volcano', 'island'].includes(kind.art) ? 8 : 24);
  return { kind, scale: .96 + Math.random() * .08, angle, face: ['bird', 'sheep', 'mammoth'].includes(kind.art) && Math.random() < .5 ? -1 : 1, counted: false, gone: false };
}
function fixedSetting() { return ['screen', 'apple', 'mackerel'].includes(scene.art); }
function makeExtras() {
  if (!mixed || fixedSetting()) return [];
  const others = scenes.filter(s => s.theme === scene.theme && s !== scene);
  return shuffled(others).slice(0, 2).map(makeItem);
}
function makeFigure(item, target) {
  const el = document.createElement(mode === 'tap' ? 'button' : 'span');
  el.className = `object ${target ? 'target' : 'other'}`; el.hidden = item.gone;
  if (mode === 'tap') {
    el.type = 'button';
    if (target) {
      el.setAttribute('aria-label', `Count this ${item.kind.unit}`); el.setAttribute('aria-pressed', 'false');
      el.addEventListener('click', event => tapObject(item, event.detail === 0));
    } else {
      el.setAttribute('aria-label', `One ${item.kind.unit}`);
      el.addEventListener('click', () => {
        if (phase === 'count') feedback(`Look for the ${scene.plural}.`);
      });
    }
  } else { el.setAttribute('role', 'img'); el.setAttribute('aria-label', `One ${item.kind.unit}`); }
  el.style.setProperty('--angle', `${item.angle}deg`); el.style.setProperty('--face', String(item.face));
  const glyph = svgNode('svg', { viewBox:'0 0 96 96', class:'glyph', 'aria-hidden':'true', focusable:'false' });
  glyph.append(symbolUse(item.kind.art)); el.append(glyph); item.element = el;
  return el;
}
function buildFigures() {
  $('play-area').replaceChildren(...items.map(item => makeFigure(item, true)), ...extras.map(item => makeFigure(item, false)));
  placeObjects();
}
function placeObjects() {
  const area = $('play-area');
  const w = area.clientWidth, h = area.clientHeight;
  if (!w || !h || !items.length) return;
  const all = items.concat(extras);
  places = layoutCollection(all, w, h, scene, roundSeed);
  all.forEach((item, i) => {
    const p = places[i];
    Object.assign(item.element.style, { left: `${p.x}px`, top: `${p.y}px`, width: `${p.size}px`, height: `${p.size}px` });
  });
  paintSetting($('setting'), scene.art, w, h, items, places);
  if (phase === 'last') {
    const p = places[items.findIndex(i => !i.gone)];
    if (p) {
      const x = Math.max(76, Math.min(w - 76, p.x));
      const y = Math.max(32, Math.min(h - 36, p.y - p.size * .49 - 37));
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
  const candidates = [2, 3, 4, 5, 6, 7, 8].filter(n => n !== previous && n <= (scene.max || 8));
  const n = scene.fixed || (!visits.has(scene.art) && scene.first) || shuffled(candidates)[0];
  visits.set(scene.art, (visits.get(scene.art) || 0) + 1);
  $('board').dataset.unit = scene.art;
  $('play-area').setAttribute('aria-label', `${scene.plural} to count`);
  roundSeed = freshSeed(); items = Array.from({ length: n }, () => makeItem()); extras = makeExtras();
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
  item.counted = true; counted++; $('feedback').hidden = true;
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
  const candidates = shuffled(scenes.filter(s => s.theme === scene.theme && s !== scene)).slice(0, 2);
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
  if (rest.join(' ') === nameFor(n).toLowerCase()) { completeAnswer(); $('dots').focus(); }
  else { presentUnits(); $('unit-choices').firstElementChild.focus(); }
}
function toggleDots() {
  if (phase === 'think' || phase === 'count') return;
  dots = !dots; render();
}

function render() {
  const warm = mode === 'warm';
  const n = alive().length;
  let heading = scene.question, instruction = scene.context || (extras.length ? `Count only the ${scene.plural}.` : 'Say the number and the unit.');
  if (warm) {
    if (escaped) heading = 'One sheep got out. How many are left?';
    if (phase === 'reveal') { instruction = scene.reveal && n === scene.fixed ? scene.reveal : `The unit is one ${scene.unit}.`; heading = `${quantity(n)}.`; }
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
  $('warm-controls').hidden = !warm; $('tap-controls').hidden = warm; $('pace-label').hidden = !warm;
  $('mix').disabled = fixedSetting(); $('mix-hint').hidden = !fixedSetting();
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

for (const theme of themes.concat({ id:'all', name:'All themes' })) {
  const option = document.createElement('option'); option.value = theme.id; option.textContent = theme.name;
  $('scene-set').append(option);
}
function shareView(withScene = false) {
  // Keep the address shareable without navigating or restarting the loop.
  const url = new URL(location.href);
  for (const name of ['set','theme','scene','mode','mix']) url.searchParams.delete(name);
  const fragment = new URLSearchParams(url.hash.slice(1));
  for (const name of ['set','theme','scene','mode','mix']) fragment.delete(name);
  fragment.set('theme', sceneSet);
  if (mode === 'tap') fragment.set('mode', 'tap');
  if (withScene) fragment.set('scene', scene.art);
  if (mixed) fragment.set('mix', '1');
  url.hash = fragment.toString();
  try { history.replaceState(null, '', url.href); } catch { /* The activity also runs in sandboxed book frames. */ }
}
$('scene-set').value = sceneSet; $('mix').checked = mixed;
$('scene-set').addEventListener('change', () => {
  sceneSet = $('scene-set').value;
  const pool = selection(); queue = pool.slice(1); newRound(pool[0]); shareView();
});
$('mix').addEventListener('change', () => {
  mixed = $('mix').checked;
  for (const item of extras) item.element.remove();
  extras = makeExtras();
  $('play-area').append(...extras.map(item => makeFigure(item, false)));
  placeObjects(); render(); shareView(true);
});
$('new-scene').addEventListener('click', () => { nextScene(); shareView(true); });
$('warm-mode').addEventListener('click', () => { switchMode('warm'); shareView(true); });
$('tap-mode').addEventListener('click', () => { switchMode('tap'); shareView(true); });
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
// A pasted lesson link may navigate within the same document. Our own theme controls use replaceState.
window.addEventListener('hashchange', () => location.reload());
