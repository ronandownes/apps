'use strict';

const words = ['Nought', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven'];
const languages={en:['en-IE',words],fr:['fr-FR',['Zéro','Un','Deux','Trois','Quatre','Cinq','Six','Sept','Huit','Neuf','Dix','Onze']],es:['es-ES',['Cero','Uno','Dos','Tres','Cuatro','Cinco','Seis','Siete','Ocho','Nueve','Diez','Once']],pl:['pl-PL',['Zero','Jeden','Dwa','Trzy','Cztery','Pięć','Sześć','Siedem','Osiem','Dziewięć','Dziesięć','Jedenaście']]};
let language='en', autoCount=1;
try {
  const savedLanguage = localStorage.getItem('wc-count-number-words');
  if (Object.hasOwn(languages, savedLanguage)) language = savedLanguage;
} catch { /* The number words also work in offline frames. */ }
const countWord=n=>languages[language][1][n];
const unitDefinition = 'A unit is what you count as one.';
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
const maximum = words.length - 1;
const linkedCount = Number(query.get('count'));
let nextCount = Number.isInteger(linkedCount) && linkedCount >= 2 && linkedCount <= maximum ? linkedCount : null;
let largerCounts = [];
const embedded = query.get('embed') === '1';
if (embedded) document.documentElement.classList.add('embedded');

let scene = firstScene;
let queue = selection().filter(s => s !== firstScene);
let mode = query.get('mode') === 'tap' ? 'tap' : 'warm';
let phase;
let items = [], extras = [], places = [], countOrder = [];
let mixed = query.get('mix') === '1';
let roundSeed, counted, dots, escaped, unitOpen, grouped = false, paused = false;
const clock = { timer: null, end: 0, left: 0 };
const speech = window.speechSynthesis;
const canSpeak = Boolean(speech && window.SpeechSynthesisUtterance);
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
function nextPrompt() {
  if (mode !== 'warm') return;
  unitOpen = false;
  if (phase === 'auto' || phase === 'think') {
    phase = 'ask-unit';
    render(); resetClock(thinkingTime());
  } else if (phase === 'ask-unit') {
    phase = 'reveal';
    render(); resetClock(3800);
  }
}
function advanceLoop() {
  stopClock();
  if (phase === 'auto' && autoCount < alive().length) { autoCount++; render(); resetClock(1100); return; }
  if (phase === 'auto' || phase === 'think' || phase === 'ask-unit') { nextPrompt(); return; }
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
        if (phase === 'forward') $('announce').textContent = `Count only the ${scene.plural}.`;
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
  if (grouped && phase === 'forward' && countOrder.length && !fixedSetting()) {
    // Reuse non-overlapping slots, filling the lower-left first with counted units.
    const slots = [...places].sort((a, b) => {
      const row = p => Math.floor(p.y / Math.max(38, p.size * .73));
      return row(b) - row(a) || a.x - b.x;
    });
    const ordering = countOrder.concat(shuffled(all.filter(item => !item.counted), seededRandom(roundSeed)));
    ordering.forEach((item, index) => { places[all.indexOf(item)] = slots[index]; });
  }
  all.forEach((item, i) => {
    const p = places[i];
    Object.assign(item.element.style, { left: `${p.x}px`, top: `${p.y}px`, width: `${p.size}px`, height: `${p.size}px` });
  });
  paintSetting($('setting'), scene.art, w, h, items, places);
}
function resetInteraction() {
  if (canSpeak && $('speak').checked) speech.cancel();
  phase = mode === 'warm' ? 'auto' : 'forward'; autoCount = 1;
  dots = false; counted = 0; countOrder = []; escaped = false; grouped = false; unitOpen = false;
  $('answer-choice').value = ''; $('answer-feedback').textContent = '';
  for (const item of items) { item.counted = false; item.gone = false; }
  buildFigures(); render();
  if (mode === 'warm') resetClock(1300);
}
function sizeForRound(next) {
  // A fixed real-world collection, such as the four bank screens, keeps its own count.
  if (next.fixed) {
    if (nextCount === null) nextCount = next.fixed + 1;
    return next.fixed;
  }
  if (nextCount === null) nextCount = next.first || 2;
  if (nextCount <= maximum) return nextCount++;
  if (!largerCounts.length) {
    largerCounts = shuffled([7, 8, 9, 10, 11]);
    if (largerCounts[0] === items.length) [largerCounts[0], largerCounts[1]] = [largerCounts[1], largerCounts[0]];
  }
  return largerCounts.shift();
}
function newRound(next) {
  stopClock();
  scene = next;
  const n = sizeForRound(next);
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

function speakCount() {
  if (!canSpeak || !$('speak').checked) return;
  speech.cancel();
  const word = new window.SpeechSynthesisUtterance(countWord(counted));
  word.lang = languages[language][0];
  speech.speak(word);
}

// Only a tap on a visible target changes the count.
function tapObject(item, keyboard = false) {
  if (mode !== 'tap' || !item || item.gone || phase === 'floor') return;
  if (phase === 'forward' && counted === items.length) phase = 'backward';
  if (phase === 'backward') {
    item.gone = true; item.element.hidden = true;
    countOrder = countOrder.filter(other => other !== item);
    if (countOrder.length === 1) phase = 'floor';
  } else {
    if (item.counted) return;
    item.counted = true;
    countOrder.push(item);
  }
  counted = countOrder.length;
  unitOpen = false;
  render();
  if (phase === 'floor' || phase === 'backward') placeObjects();
  if (keyboard && item.gone) (alive()[0]?.element || $('count-step')).focus();
  speakCount();
}

function rearrange() {
  if (mode !== 'tap' || alive().length + extras.length < 2) return;
  roundSeed = freshSeed();
  grouped = phase === 'forward' && counted < items.length;
  placeObjects();
  $('announce').textContent = 'Same units, new positions.';
}

function toggleDots() {
  dots = !dots; render();
}

function render() {
  const warm = mode === 'warm';
  const n = alive().length;
  const revealed = warm && phase === 'reveal';
  const activeTap = !warm && counted > 0;
  const countingAlong = warm && phase === 'auto';
  const wordHeading = countingAlong || activeTap;
  let heading = scene.question;
  let instruction = 'Count each unit once. Say the number.';
  if (warm) {
    if (escaped) heading = 'One sheep got out. How many are left?';
    if (countingAlong) {
      heading = countWord(autoCount);
      instruction = scene.question;
    } else if (phase === 'ask-unit') {
      heading = 'What is one unit?';
      instruction = `${unitDefinition} Point to one.`;
    } else if (revealed) {
      heading = language === 'en' ? `${quantity(n)}.` : countWord(n);
      instruction = dots ? `Each dot stands for one ${scene.unit}.` : scene.reveal || scene.context || '';
    }
  } else if (activeTap) {
    heading = countWord(counted);
    instruction = phase === 'floor' ? 'One is our unit. It has no predecessor in the counting numbers.' : phase === 'backward' ? 'Counting backwards' : 'Counting forwards';
    if (phase === 'forward' && scene.reveal && counted === scene.fixed) instruction += ` · ${scene.reveal}`;
  } else {
    instruction = `Tap one ${scene.unit} to begin.`;
  }

  const dotKey = `Each dot represents one ${scene.unit}. Same number, different representation.`;
  if(dots) instruction=phase==='floor' ? instruction+' '+dotKey : dotKey;
  $('question').textContent = heading;
  $('question').className = wordHeading ? 'answer count-word' : revealed ? 'answer' : '';
  $('question').lang = wordHeading || revealed && language !== 'en' ? languages[language][0] : 'en-IE';
  $('instruction').textContent = instruction; $('instruction').hidden = !instruction;
  $('answer-parts').hidden = !(revealed || activeTap);
  $('answer-number').textContent = revealed || activeTap ? countWord(warm ? n : counted) : '';
  $('answer-unit').textContent = revealed || activeTap ? `one ${scene.unit}` : '';

  const example = !dots && (revealed || activeTap && counted === 1) ? (warm ? alive()[0] : countOrder[0]) : null;
  $('board').dataset.dots = String(dots);
  $('board').dataset.answered = String(revealed || phase === 'backward');
  for (const item of items) {
    item.element.toggleAttribute('data-example', item === example);
    item.element.toggleAttribute('data-dot', dots);
    if (warm) { item.element.dataset.counted = String(countingAlong && items.indexOf(item) < autoCount); continue; }
    if (item.gone) continue;
    item.element.dataset.counted = String(item.counted);
    item.element.setAttribute('aria-pressed', String(item.counted));
    const reversing = (phase === 'forward' && counted === items.length) || (phase === 'backward' && counted > 0);
    const alreadyCounted = phase === 'floor' || phase === 'forward' && item.counted && !reversing;
    item.element.setAttribute('aria-disabled', String(alreadyCounted));
    item.element.setAttribute('aria-label', reversing ? `One ${scene.unit}, count back`
      : alreadyCounted ? `One ${scene.unit}, counted` : `Count one ${scene.unit}`);
  }
  $('warm-mode').setAttribute('aria-pressed', String(warm)); $('tap-mode').setAttribute('aria-pressed', String(!warm));
  $('warm-controls').hidden = !warm; $('tap-controls').hidden = warm;
  $('pace-label').hidden = !warm; $('speak-label').hidden = warm || !canSpeak;
  $('mix').disabled = fixedSetting(); $('mix-hint').hidden = !fixedSetting();
  $('play-label').textContent = paused ? 'Play' : 'Pause'; $('play').dataset.paused = String(paused);
  $('show').disabled = revealed;
  $('show').textContent = phase === 'ask-unit' ? 'Show answer' : 'Ask about the unit';
  $('unit').setAttribute('aria-expanded', String(unitOpen)); $('unit-answer').hidden = !unitOpen;
  const unitAnswer = $('unit-answer');
  unitAnswer.replaceChildren();
  if (unitOpen) {
    const glyph = svgNode('svg', { viewBox:'0 0 96 96', class:'glyph', width:'32', height:'32', 'aria-hidden':'true', focusable:'false', style:'vertical-align:middle;margin-right:.45rem' });
    glyph.append(symbolUse(scene.art));
    unitAnswer.append(glyph, document.createTextNode(`One ${scene.unit}. ${unitDefinition}`));
  }
  $('count-step').hidden = warm || phase !== 'floor';
  $('answer-form').hidden = warm || phase !== 'forward';
  $('dots').hidden = false; $('dots').setAttribute('aria-pressed', String(dots));
  $('dots').textContent = dots ? 'Show objects' : 'Show as dots';
  $('rearrange').disabled = n + extras.length < 2;
  $('announce').textContent = wordHeading ? `${heading}. ${instruction}`
    : revealed ? `${heading} Number, ${words[n]}. Unit, one ${scene.unit}. ${instruction}` : `${heading} ${instruction}`;
}

for (const theme of themes.concat({ id:'all', name:'All themes' })) {
  const option = document.createElement('option'); option.value = theme.id; option.textContent = theme.name;
  $('scene-set').append(option);
}
function shareView(withScene = false) {
  // Keep the address shareable without navigating or restarting the loop.
  const url = new URL(location.href);
  for (const name of ['set','theme','scene','mode','mix','count']) url.searchParams.delete(name);
  const fragment = new URLSearchParams(url.hash.slice(1));
  for (const name of ['set','theme','scene','mode','mix','count']) fragment.delete(name);
  fragment.set('theme', sceneSet);
  if (mode === 'tap') fragment.set('mode', 'tap');
  if (withScene) {
    fragment.set('scene', scene.art);
    fragment.set('count', String(items.length));
  }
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
$('show').addEventListener('click', nextPrompt);
$('pace').addEventListener('change', () => {
  if (mode === 'warm' && ['think', 'ask-unit'].includes(phase)) resetClock(thinkingTime());
});
$('count-step').addEventListener('click', () => {
  if (mode !== 'tap' || phase !== 'floor') return;
  if (!scene.fixed && items.length < maximum) items.push(makeItem());
  nextCount = Math.max(nextCount || 0, items.length + 1);
  roundSeed = freshSeed(); resetInteraction(); shareView(true);
  items[0]?.element.focus();
});
$('play-area').addEventListener('click', event => {
  if (event.target === $('play-area')) rearrange();
});
function refreshNumberOptions() {
  $('answer-choice').options.length = 1;
  for (let i=1;i<=maximum;i++) {
    const option=document.createElement('option');
    option.value=String(i); option.textContent=countWord(i); $('answer-choice').append(option);
  }
  $('answer-choice').value=''; $('answer-feedback').textContent='';
}
$('number-language').addEventListener('change',()=>{
  language=Object.hasOwn(languages,$('number-language').value) ? $('number-language').value : 'en';
  try { localStorage.setItem('wc-count-number-words', language); } catch { /* Optional preference. */ }
  refreshNumberOptions(); render();
});
$('number-language').value=language;
refreshNumberOptions();
$('answer-choice').addEventListener('change', () => { $('answer-feedback').textContent = ''; });
$('answer-form').addEventListener('submit', event => {
  event.preventDefault();
  const choice = $('answer-choice').value;
  if (choice === '' || mode !== 'tap' || phase !== 'forward') return;
  $('answer-feedback').textContent = Number(choice) === alive().length ? `Yes. ${countWord(alive().length)}.` : `Not quite. Count each ${scene.unit} once.`;
});
$('speak').addEventListener('change', () => { if (canSpeak && !$('speak').checked) speech.cancel(); });
$('dots').addEventListener('click', toggleDots);
$('rearrange').addEventListener('click', rearrange);
$('unit').addEventListener('click', () => {
  unitOpen = !unitOpen; render(); if (unitOpen) $('announce').textContent = unitDefinition;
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
