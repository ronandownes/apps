'use strict';

const words = ['Nought', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven'];
const languages={en:['en-IE',words],fr:['fr-FR',['Zéro','Un','Deux','Trois','Quatre','Cinq','Six','Sept','Huit','Neuf','Dix','Onze']],es:['es-ES',['Cero','Uno','Dos','Tres','Cuatro','Cinco','Seis','Siete','Ocho','Nueve','Diez','Once']],pl:['pl-PL',['Zero','Jeden','Dwa','Trzy','Cztery','Pięć','Sześć','Siedem','Osiem','Dziewięć','Dziesięć','Jedenaście']]};
languages.ga=['ga-IE',['Náid','A haon','A dó','A trí','A ceathair','A cúig','A sé','A seacht','A hocht','A naoi','A deich','A haon déag']];
Object.assign(languages, {"de":["de-DE",["Null","Eins","Zwei","Drei","Vier","Fünf","Sechs","Sieben","Acht","Neun","Zehn","Elf"]],"it":["it-IT",["Zero","Uno","Due","Tre","Quattro","Cinque","Sei","Sette","Otto","Nove","Dieci","Undici"]],"lt":["lt-LT",["Nulis","Vienas","Du","Trys","Keturi","Penki","Šeši","Septyni","Aštuoni","Devyni","Dešimt","Vienuolika"]],"pt":["pt-PT",["Zero","Um","Dois","Três","Quatro","Cinco","Seis","Sete","Oito","Nove","Dez","Onze"]],"ja":["ja-JP",["れい","いち","に","さん","よん","ご","ろく","なな","はち","きゅう","じゅう","じゅういち"]],"zh":["zh-CN",["líng","yī","èr","sān","sì","wǔ","liù","qī","bā","jiǔ","shí","shíyī"]],"ru":["ru-RU",["Ноль","Один","Два","Три","Четыре","Пять","Шесть","Семь","Восемь","Девять","Десять","Одиннадцать"]],"ar":["ar",["صفر","واحد","اثنان","ثلاثة","أربعة","خمسة","ستة","سبعة","ثمانية","تسعة","عشرة","أحد عشر"]],"nrf":["nrf",["Zéro","Ieune","Deux","Trais","Quat’","Chîn","Six","Sé","Hui","Neu","Dgix","Onze"]]});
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
let notation=['tally','roman'].includes(query.get('notation')) ? query.get('notation') : '';
const themeAlias = { 'stone-age': 'history', mountain: 'mountains' };
const requestedTheme = query.get('theme') || query.get('set');
const chosenTheme = themeAlias[requestedTheme] || requestedTheme;
const linkedScene = scenes.find(s => s.art === query.get('scene') && s.theme === chosenTheme) || scenes.find(s => s.art === query.get('scene'));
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
const requestedMode = query.get('mode');
const defaultMode = 'tap';
let mode = ['tap', 'look', 'warm'].includes(requestedMode) ? requestedMode : defaultMode;
// Open on one unless a teacher link explicitly starts with a question.
const modelFirstUnit = query.get('start') !== 'question';
let phase, celebrationTimer, celebrationAudio;
let items = [], extras = [], places = [], countOrder = [], removedOrder = [];
let lastBoardTap = null, unitLessonOpen = false;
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
  const el = document.createElement(mode === 'tap' || mode === 'look' && target ? 'button' : 'span');
  el.className = `object ${target ? 'target' : 'other'}`; el.hidden = item.gone;
  if (mode === 'tap') {
    el.type = 'button';
    if (target) {
      el.setAttribute('aria-label', `Count this ${item.kind.unit}`); el.setAttribute('aria-pressed', 'false');
      el.addEventListener('click', event => {
        lastBoardTap = event.detail ? { x: event.clientX, y: event.clientY } : null;
        tapObject(item, event.detail === 0);
      });
    } else {
      el.setAttribute('aria-label', `One ${item.kind.unit}`);
      el.addEventListener('click', () => {
        if (phase === 'forward') $('announce').textContent = `Count only the ${scene.plural}.`;
      });
    }
  } else if(mode==='look'&&target){
    el.type='button';el.setAttribute('aria-label',`Start counting with this ${item.kind.unit}`);
    el.addEventListener('click',event=>{
      switchMode('tap',item);
      shareView(true);
      if(event.detail===0)item.element.focus();
      speakCount();
    });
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
    const x = unitLessonOpen && item===countOrder[0] && !fixedSetting() ? w*.3 : p.x;
    Object.assign(item.element.style, { left: `${x}px`, top: `${p.y}px`, width: `${p.size}px`, height: `${p.size}px` });
  });
  paintSetting($('setting'), scene.art, w, h, items, places);
}
function resetInteraction(firstItem=null) {
  if (canSpeak && $('speak').checked) speech.cancel();
  phase = mode === 'warm' ? 'auto' : mode === 'look' ? 'look' : 'forward'; autoCount = 1;
  dots = false; counted = 0; countOrder = []; removedOrder = []; escaped = false; grouped = false; unitOpen = false;
  lastBoardTap = null;unitLessonOpen=false;
  $('answer-input').value = ''; clearAnswerFeedback();
  for (const item of items) { item.counted = false; item.gone = false; }
  if (mode === 'tap' && (modelFirstUnit || firstItem)) {
    const first = firstItem || items[Math.floor(seededRandom(roundSeed)() * items.length)];
    first.counted = true;
    countOrder.push(first);
    counted = 1;
  }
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
    if (queue.length > 1 && queue[0] === scene) [queue[0], queue[1]] = [queue[1], queue[0]];
  }
  newRound(queue.shift());
}
function switchMode(next,firstItem=null) {
  if (mode === next) return;
  stopClock(); mode = next;
  // A click in Look mode counts that exact object first.
  resetInteraction(firstItem);
}

function speakCount() {
  if (!canSpeak || !$('speak').checked || language === 'nrf' || notation) return;
  speech.cancel();
  const word = new window.SpeechSynthesisUtterance(countWord(counted));
  word.lang = languages[language][0];
  speech.speak(word);
}

function startReturnPass() {
  const survivor = countOrder[0];
  if (!scene.fixed && items.length < maximum) {
    items.push(makeItem());
    nextCount = Math.max(nextCount || 0, items.length + 1);
    shareView(true);
  }
  for (const unit of items) {
    unit.gone = false;
    unit.counted = unit === survivor;
  }
  removedOrder = [];
  grouped = false;
  buildFigures();
}

function tapObject(item = null, keyboard = false, direction = null) {
  if (mode !== 'tap' || item?.gone) return;
  const full = counted === items.length;
  const lastUnit = counted === 1 && removedOrder.length > 0;
  if (lastUnit) {
    if(!unitLessonOpen){
      unitLessonOpen=true;
      render();placeObjects();
      $('announce').textContent='Counting numbers start with one. One unit stays.';
    }
    if(keyboard)$('restart-after-one').focus();
    return;
  }
  if (direction === 'backward' && !full && !removedOrder.length) {
    $('announce').textContent = 'Count all the objects before taking one away.';
    return;
  }
  if (direction === 'forward' && full) return;
  const previousSize = alive().length;
  const backwards = direction ? direction === 'backward' : full || phase === 'backward';
  phase = backwards ? 'backward' : 'forward';
  if (backwards) {
    item ??= countOrder.at(-1);
    removedOrder.push(item);
    item.gone = true; item.element.hidden = true;
    countOrder = countOrder.filter(other => other !== item);
  } else {
    if (removedOrder.length) {
      item = removedOrder.pop();
      item.gone = false;
      item.element.hidden = false;
    } else if (!item || item.counted) {
      item = items.find(unit => !unit.gone && !unit.counted);
    }
    item.counted = true;
    countOrder.push(item);
  }
  counted = countOrder.length;
  unitOpen = false;
  if (alive().length !== previousSize) placeObjects();
  render();
  if (keyboard && item.gone) $('count-step').focus();
  speakCount();
}

function rearrange() {
  if (mode !== 'tap' || alive().length + extras.length < 2) return;
  lastBoardTap = null;
  roundSeed = freshSeed();
  grouped = phase === 'forward' && counted < items.length;
  placeObjects();
  $('announce').textContent = 'Same units, new positions.';
}

function toggleDots() {
  dots = !dots; render();
}

function render() {
  const warm = mode !== 'tap';
  const n = alive().length;
  const revealed = warm && phase === 'reveal';
  const activeTap = !warm && counted > 0;
  const lastUnit = activeTap && phase === 'backward' && counted === 1;
  const direction = phase === 'backward' ? 'Counting backwards' : 'Counting forwards';
  const countingAlong = warm && phase === 'auto';
  const wordHeading = countingAlong || activeTap;
  const notationVisible=Boolean(notation) && (wordHeading || revealed || mode==='look');
  const showingCount=wordHeading || revealed || notationVisible;
  let heading = scene.question;
  let instruction = 'Type the total, or tap any object to start counting.';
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
    instruction = lastUnit ? direction + ' · The last unit stays.' : direction;
    if (phase === 'forward' && counted === items.length) instruction += ' · Total. Tap any object to count back.';
    if (phase === 'forward' && scene.reveal && counted === scene.fixed) instruction += ` ${scene.reveal}`;
  } else {
    instruction = `Tap one ${scene.unit} or press Count.`;
  }

  const dotKey = `Each dot represents one ${scene.unit}. Same number, different representation.`;
  if(dots) instruction=activeTap ? instruction+' · '+dotKey : dotKey;
  if(notationVisible) {
    const format=notation==='tally' ? 'Tally marks' : 'Roman numerals';
    instruction=activeTap ? instruction+' · '+format : format;
  }
  $('question').hidden=notationVisible;
  $('question').textContent=notationVisible?'':heading;
  $('question').className = wordHeading ? 'answer count-word' : revealed ? 'answer' : '';
  $('question').lang = wordHeading || revealed && language !== 'en' ? languages[language][0] : 'en-IE';
  $('instruction').textContent = instruction; $('instruction').hidden = !instruction;
  $('answer-parts').hidden=!showingCount;
  $('answer-unit').textContent=showingCount ? (notationVisible ? scene.unit : `one ${scene.unit}`) : '';
  $('round-heading').toggleAttribute('data-one', activeTap && counted===1);

  const example = !dots && (revealed || activeTap && counted === 1) ? (warm ? alive()[0] : countOrder[0]) : null;
  $('board').dataset.dots = String(dots);
  $('board').toggleAttribute('data-unit-lesson',unitLessonOpen);
  $('last-unit-lesson').hidden=!unitLessonOpen;
  $('last-unit-name').textContent=unitLessonOpen ? `One ${scene.unit} is one unit.` : '';
  $('board').toggleAttribute('data-tap', !warm);
  $('round-heading').toggleAttribute('data-tap', !warm);
  const output=$('notation-output');
  output.hidden=!notationVisible;output.replaceChildren();
  for(const [id,value] of [['words-format',''],['tally','tally'],['roman','roman']]) $(id).setAttribute('aria-pressed',String(notation===value));
  const shown=mode==='tap'&&counted ? counted : phase==='auto' ? autoCount : n;
  output.removeAttribute('aria-label');
  if(notationVisible && notation==='roman')output.textContent=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][shown];
  if(notationVisible && notation==='tally'){
    output.setAttribute('aria-label',`${words[shown]} tally marks`);
    for(let i=0;i<shown;i+=5){
      const g=svgNode('svg',{viewBox:'0 0 52 46','aria-hidden':'true'}), m=Math.min(5,shown-i);
      for(let j=0;j<Math.min(4,m);j++)g.append(svgNode('path',{d:`M${8+j*10} 6v34`}));
      if(m===5)g.append(svgNode('path',{d:'M3 36L45 9'}));output.append(g);
    }
  }
  $('board').dataset.answered = String(revealed || phase === 'backward');
  for (const item of items) {
    item.element.toggleAttribute('data-example', item === example);
    item.element.toggleAttribute('data-dot', dots);
    if (warm) { item.element.dataset.counted = String(countingAlong && items.indexOf(item) < autoCount); continue; }
    if (item.gone) continue;
    item.element.dataset.counted = String(item.counted);
    const position = countOrder.indexOf(item) + 1;
    item.element.setAttribute('aria-pressed', String(item.counted));
    const reversing = counted === items.length || (phase === 'backward' && counted > 1);
    const action = lastUnit ? 'The last unit stays' : reversing ? 'Count back one unit' : 'Count the next unit';
    item.element.setAttribute('aria-label', position
      ? `Counted ${scene.unit}. ${action}.` : `Count one ${scene.unit}`);
  }
  $('look-mode').setAttribute('aria-pressed',String(mode==='look')); $('warm-mode').setAttribute('aria-pressed',String(mode==='warm')); $('tap-mode').setAttribute('aria-pressed',String(mode==='tap'));
  $('warm-controls').hidden = mode !== 'warm'; $('tap-controls').hidden = warm;
  $('pace-label').hidden = mode !== 'warm'; $('speak-label').hidden = warm || !canSpeak || language==='nrf';
  $('mix').disabled = fixedSetting(); $('mix-hint').hidden = !fixedSetting();
  $('play-label').textContent = paused ? 'Play' : 'Pause'; $('play').dataset.paused = String(paused);
  $('show').disabled = revealed;
  $('show').textContent = phase === 'ask-unit' ? 'Show answer' : 'Ask about the unit';
  $('unit').setAttribute('aria-expanded', String(unitOpen)); $('unit-answer').hidden = !unitOpen;
  const unitAnswer = $('unit-answer');
  unitAnswer.replaceChildren();
  if (unitOpen) {
    const glyph = svgNode('svg', { viewBox:'0 0 96 96', class:'glyph', width:'86', height:'86', 'aria-hidden':'true', focusable:'false', style:'vertical-align:middle;margin-right:.45rem' });
    glyph.append(symbolUse(scene.art));
    const caption=document.createElement('span'), name=document.createElement('strong');
    caption.className='unit-caption'; name.textContent=scene.unit;
    caption.append(name,document.createTextNode('One '+scene.unit+' is one unit. That is what we are counting.'));
    unitAnswer.append(glyph,caption);
  }
  $('count-step').hidden = warm;
  $('answer-form').hidden = mode !== 'look';
  $('dots').hidden = false; $('dots').setAttribute('aria-pressed', String(dots));
  $('dots').textContent = dots ? 'Show objects' : 'Show as dots';
  $('rearrange').disabled = n + extras.length < 2;
  $('announce').textContent = notationVisible ? `${instruction}. Unit: ${scene.unit}.` : wordHeading ? `${heading}. ${instruction}`
    : revealed ? `${heading} Number, ${words[n]}. Unit, one ${scene.unit}. ${instruction}` : `${heading} ${instruction}`;
}

for (const theme of themes.concat({ id:'all', name:'All themes' })) {
  const option = document.createElement('option'); option.value = theme.id; option.textContent = theme.name;
  $('scene-set').append(option);
}
function shareView(withScene = false) {
  // Keep the address shareable without navigating or restarting the loop.
  const url = new URL(location.href);
  for (const name of ['set','theme','scene','mode','mix','count','notation']) url.searchParams.delete(name);
  const fragment = new URLSearchParams(url.hash.slice(1));
  for (const name of ['set','theme','scene','mode','mix','count','notation']) fragment.delete(name);
  fragment.set('theme', sceneSet);
  fragment.set('mode', mode);
  url.searchParams.delete('start');
  fragment.set('start', modelFirstUnit ? 'one' : 'question');
  if (withScene) {
    fragment.set('scene', scene.art);
    fragment.set('count', String(items.length));
  }
  if (mixed) fragment.set('mix', '1');
  if (notation) fragment.set('notation',notation);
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
$('look-mode').addEventListener('click',()=>{switchMode('look');shareView(true);});
$('warm-mode').addEventListener('click', () => { switchMode('warm'); shareView(true); });
$('tap-mode').addEventListener('click', () => { switchMode('tap'); shareView(true); });
$('play').addEventListener('click', togglePause);
$('show').addEventListener('click', nextPrompt);
$('pace').addEventListener('change', () => {
  if (mode === 'warm' && ['think', 'ask-unit'].includes(phase)) resetClock(thinkingTime());
});
$('count-step').addEventListener('click', () => tapObject());
$('restart-after-one').addEventListener('click',()=>{
  if(phase!=='backward'||counted!==1||!unitLessonOpen)return;
  unitLessonOpen=false;phase='forward';
  startReturnPass();
  render();
  $('count-step').focus();
});
$('play-area').addEventListener('click', event => {
  if (mode !== 'tap' || event.target !== $('play-area')) return;
  // Tapping the spot where a unit disappeared continues the count.
  if (lastBoardTap && Math.hypot(event.clientX - lastBoardTap.x, event.clientY - lastBoardTap.y) <= 22) {
    tapObject();
  } else {
    rearrange();
  }
});
const normal = value => value.normalize('NFKD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^\p{Letter}\p{Number}]+/gu,' ').trim();
const aliases = {'easter-egg':['egg','eggs','chocolate egg','chocolate eggs'],'easter-bunny':['rabbit','rabbits'],mobile:['mobile phone','mobile phones','phone','phones','cell phone','cell phones','smartphone','smartphones'], 'map-pin':['pin','pins','map marker','map markers'], 'candy-cane':['candy stick','candy sticks'], 'eiffel-tower':['tower','towers','Eiffel Tower'], 'poetry-book':['poem book','poem books','book of poems','books of poems']};
function closeUnit(a,b) {
 if (a===b) return true;
 if (Math.min(a.length,b.length)<4 || Math.abs(a.length-b.length)>1 || a.split(' ').length!==b.split(' ').length) return false;
 if (a.length>b.length) [a,b]=[b,a];
 let i=0;while(i<a.length&&a[i]===b[i])i++;
 if(a.length!==b.length) return a.slice(i)===b.slice(i+1);
 if(a.slice(i+1)===b.slice(i+1)) return true;
 return a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2);
}
function checkPhrase(raw,n,s) {
 const input=normal(raw), candidates=new Map();
 for(const [,list] of Object.values(languages))list.forEach((value,i)=>candidates.set(normal(value),i));
 for(let i=0;i<=maximum;i++)candidates.set(String(i),i);
 const matched=[...candidates.keys()].sort((a,b)=>b.length-a.length).find(word=>input===word||input.startsWith(word+' '));
 if(!matched||candidates.get(matched)!==n) return 'count';
 const unit=input.slice(matched.length).trim();
 if(!unit) return 'missing';
 const accepted=[s.unit,s.plural,...(aliases[s.art]||[])].map(normal);
 const isOther=scenes.some(other=>other.art!==s.art&&[other.unit,other.plural].map(normal).includes(unit));
 return accepted.includes(unit)||!isOther&&accepted.some(name=>closeUnit(unit,name))?'right':'unit';
}
$('number-language').addEventListener('change',()=>{
  language=Object.hasOwn(languages,$('number-language').value) ? $('number-language').value : 'en';
  try {localStorage.setItem('wc-count-number-words',language);} catch {}
  render();
});
$('number-language').value=language;
function clearAnswerFeedback(){
  clearTimeout(celebrationTimer);
  $('answer-feedback').textContent='';
  delete $('answer-feedback').dataset.result;
  $('board').removeAttribute('data-success');
  $('count-celebration').replaceChildren();
}
function celebrateAnswer(){
  const board=$('board'), burst=$('count-celebration');
  board.setAttribute('data-success','');
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    for(let i=0;i<16;i++){
      const piece=document.createElement('i'), angle=i*Math.PI/8;
      piece.style.setProperty('--x', Math.round(Math.cos(angle)*(70+i%3*32))+'px');
      piece.style.setProperty('--y', Math.round(Math.sin(angle)*(55+i%3*22))+'px');
      piece.style.setProperty('--h', String(i*53%360));
      burst.append(piece);
    }
    celebrationTimer=setTimeout(()=>burst.replaceChildren(),880);
  }
  if(!$('celebration-sound').checked)return;
  try{
    const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;
    const c=celebrationAudio??=new Ctx();
    if(c.state==='suspended')c.resume().catch(()=>{});
    const now=c.currentTime;
    [523.25,659.25,783.99].forEach((frequency,i)=>{
      const tone=c.createOscillator(),gain=c.createGain(),t=now+i*.09;
      tone.type='sine';tone.frequency.value=frequency;
      gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(.08,t+.016);
      gain.gain.exponentialRampToValueAtTime(.001,t+.22);
      tone.connect(gain);gain.connect(c.destination);tone.start(t);tone.stop(t+.23);
    });
  }catch{ /* The visible celebration works without audio. */ }
}
try{$('celebration-sound').checked=localStorage.getItem('wc-count-celebration-sound')!=='off';}catch{}
$('celebration-sound').addEventListener('change',()=>{try{localStorage.setItem('wc-count-celebration-sound',$('celebration-sound').checked?'on':'off');}catch{}});
$('answer-input').addEventListener('input',clearAnswerFeedback);
$('answer-form').addEventListener('submit',event=>{
  event.preventDefault();
  if (mode !== 'look') return;
  const result=checkPhrase($('answer-input').value,alive().length,scene);
  clearAnswerFeedback();
  $('answer-feedback').dataset.result=result;
  $('answer-feedback').textContent={
    right:'Correct! '+quantity(alive().length)+'.', count:'Check how many '+scene.plural+' are on the board.',
    missing:'You have the number. Now say what you counted.', unit:'Check the unit. What kind of object were you asked to count?'
  }[result];
  if(result==='right')celebrateAnswer();
});
for(const [id,value] of [['words-format',''],['tally','tally'],['roman','roman']]) $(id).addEventListener('click',()=>{notation=value;render();shareView(true);});
$('speak').addEventListener('change', () => { if (canSpeak && !$('speak').checked) speech.cancel(); });
$('dots').addEventListener('click', toggleDots);
$('rearrange').addEventListener('click', rearrange);
document.addEventListener('keydown',event=>{
 if(mode!=='tap' || !['ArrowLeft','ArrowRight'].includes(event.key) || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
 if(event.target?.closest?.('input,select,textarea,[contenteditable="true"],summary'))return;
 event.preventDefault();
 tapObject(null, false, event.key === 'ArrowLeft' ? 'backward' : 'forward');
});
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
