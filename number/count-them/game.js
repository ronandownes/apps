'use strict';

const words = ['Nought', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven'];
const languages={en:['en-IE',words],fr:['fr-FR',['Zéro','Un','Deux','Trois','Quatre','Cinq','Six','Sept','Huit','Neuf','Dix','Onze']],es:['es-ES',['Cero','Uno','Dos','Tres','Cuatro','Cinco','Seis','Siete','Ocho','Nueve','Diez','Once']],pl:['pl-PL',['Zero','Jeden','Dwa','Trzy','Cztery','Pięć','Sześć','Siedem','Osiem','Dziewięć','Dziesięć','Jedenaście']]};
// Standalone counting forms, as in Yorùbá Yé Mi, chapter 4.
languages.yo=['yo-NG',['Òdo','Oókan','Eéjì','Ẹẹ́ta','Ẹẹ́rin','Aárùn-ún','Ẹẹ́fà','Eéje','Ẹẹ́jọ','Ẹẹ́sàn-án','Ẹẹ́wàá','Oókànlá']];
languages.ga=['ga-IE',['A náid','A haon','A dó','A trí','A ceathair','A cúig','A sé','A seacht','A hocht','A naoi','A deich','A haon déag']];
Object.assign(languages, {"de":["de-DE",["Null","Eins","Zwei","Drei","Vier","Fünf","Sechs","Sieben","Acht","Neun","Zehn","Elf"]],"it":["it-IT",["Zero","Uno","Due","Tre","Quattro","Cinque","Sei","Sette","Otto","Nove","Dieci","Undici"]],"lt":["lt-LT",["Nulis","Vienas","Du","Trys","Keturi","Penki","Šeši","Septyni","Aštuoni","Devyni","Dešimt","Vienuolika"]],"pt":["pt-PT",["Zero","Um","Dois","Três","Quatro","Cinco","Seis","Sete","Oito","Nove","Dez","Onze"]],"ja":["ja-JP",["れい","いち","に","さん","よん","ご","ろく","なな","はち","きゅう","じゅう","じゅういち"]],"zh":["zh-CN",["líng","yī","èr","sān","sì","wǔ","liù","qī","bā","jiǔ","shí","shíyī"]],"ru":["ru-RU",["Ноль","Один","Два","Три","Четыре","Пять","Шесть","Семь","Восемь","Девять","Десять","Одиннадцать"]],"ar":["ar",["صفر","واحد","اثنان","ثلاثة","أربعة","خمسة","ستة","سبعة","ثمانية","تسعة","عشرة","أحد عشر"]],"nrf":["nrf",["Zéro","Ieune","Deux","Trais","Quat’","Chîn","Six","Sé","Hui","Neu","Dgix","Onze"]]});
let language='en';
try {
  const savedLanguage = localStorage.getItem('wc-count-number-words');
  if (Object.hasOwn(languages, savedLanguage)) language = savedLanguage;
} catch { /* The number words also work in offline frames. */ }
const countWord=n=>languages[language][1][n];
const $ = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
// Fragment links also select a lesson in offline files and on static hosts.
for (const [name, value] of new URLSearchParams(location.hash.slice(1))) {
  if (!query.has(name)) query.set(name, value);
}
if (Object.hasOwn(languages, query.get('lang'))) language = query.get('lang');
let notation=['tally','roman'].includes(query.get('notation')) ? query.get('notation') : '';
const themeAlias = { 'stone-age': 'history', mountain: 'mountains' };
const requestedTheme = query.get('theme') || query.get('set');
const chosenTheme = themeAlias[requestedTheme] || requestedTheme;
const linkedScene = scenes.find(s => s.art === query.get('scene') && s.theme === chosenTheme) || scenes.find(s => s.art === query.get('scene'));
let sceneSet = themes.some(t => t.id === chosenTheme) || chosenTheme === 'all' ? chosenTheme : linkedScene?.theme || 'christmas';
function selection() { return sceneSet === 'all' ? scenes : scenes.filter(s => s.theme === sceneSet); }
const firstScene = selection().includes(linkedScene) ? linkedScene : selection()[0];
const maximum = words.length - 1;
const linkedCount = Number(query.get('count'));
let nextCount = Number.isInteger(linkedCount) && linkedCount >= 1 && linkedCount <= maximum ? linkedCount : null;
let largerCounts = [];
const embedded = query.get('embed') === '1';
if (embedded) document.documentElement.classList.add('embedded');

let scene = firstScene;
let queue = selection().filter(s => s !== firstScene);
const requestedMode = query.get('mode');
let mode = ['tap', 'look', 'warm'].includes(requestedMode) ? requestedMode : 'tap';
if (mode === 'tap' && query.get('start') === 'backward') mode = 'backward';
const modelFirst = query.get('start') === 'one';
let phase, celebrationTimer, celebrationAudio;
let items = [], extras = [], countOrder = [];
let mixed = query.get('mix') === '1';
let roundSeed, dots = false, grouped = false, partitioned = false, paused = false;
const clock = { timer: null, end: 0, left: 0 };
const speech = window.speechSynthesis;
const canSpeak = Boolean(speech && window.SpeechSynthesisUtterance);
const finished = () => phase === 'total' || phase === 'zero';
const reversing = () => phase === 'backward' || phase === 'zero';
const currentCount = () => countOrder.length;
const freshSeed = () => Math.floor(Math.random() * 4294967296);

function stopClock() {
  if (clock.timer !== null) {
    clock.left = Math.max(0, clock.end - performance.now());
    clearTimeout(clock.timer);
    clock.timer = null;
  }
}
function runClock() {
  if (mode !== 'warm' || finished() || paused || document.hidden || clock.timer !== null) return;
  clock.end = performance.now() + clock.left;
  clock.timer = setTimeout(advanceLoop, clock.left);
}
function resetClock(ms) {
  stopClock(); clock.left = ms;
  runClock();
}
function stepTime() { return Number($('pace').value) * 1000; }
function advanceLoop() {
  stopClock();
  if (mode !== 'warm' || paused || finished()) return;
  step();
  if (!finished()) resetClock(stepTime());
}
function togglePause() {
  if (mode !== 'warm' || finished()) return;
  paused = !paused;
  if (paused) stopClock(); else runClock();
  render();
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
  const interactive = target && mode !== 'warm';
  const el = document.createElement(interactive ? 'button' : 'span');
  el.className = 'object ' + (target ? 'target' : 'other');
  if (interactive) {
    el.type = 'button';
    el.addEventListener('click', event => {
      if (finished()) return;
      if (mode === 'look' && !reversing()) {
        switchMode('tap', item);
        if (!event.detail) item.element.focus();
        speakCount();
        return;
      }
      step(item);
    });
  } else {
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', 'One ' + item.kind.unit);
  }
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
  const stack = partitioned ? countingPartition(w, h, items.length) : null;
  const divider = stack?.divider ?? 0;
  $('board').style.setProperty('--divider', divider + 'px');
  // Keep the original slots even after a tap, so no other target shifts.
  const places = layoutCollection(all, w - divider, h, scene, roundSeed);
  paintSetting($('setting'), scene.art, w - divider, h, items, places, partitioned);
  if (stack) {
    for (const p of places) p.x += divider;
    countOrder.forEach((item, index) => { places[all.indexOf(item)] = stack.slot(index); });
  } else if (grouped && countOrder.length && !fixedSetting()) {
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
    Object.assign(item.element.style, { left: p.x + 'px', top: p.y + 'px', width: p.size + 'px', height: p.size + 'px' });
  });
}
function setPartition(active) {
  if (partitioned && !active) {
    for (const animation of $('play-area').getAnimations({ subtree: true })) animation.cancel();
  }
  partitioned = active;
  $('board').classList.toggle('partitioned', active);
}
function moveIntoStack(element, from) {
  placeObjects();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const to = element.getBoundingClientRect();
  if (!from.width || !to.width) return;
  const dx = from.left - to.left + (from.width - to.width) / 2;
  const dy = from.top - to.top + (from.height - to.height) / 2;
  const scale = from.width / to.width;
  element.animate([
    { transform: `translate(-50%, -50%) translate(${dx}px, ${dy}px) scale(${scale})` },
    { transform: 'translate(-50%, -50%)' }
  ], { duration: 440, easing: 'cubic-bezier(.28,.65,.25,1)' });
}
function resetInteraction(firstItem = null) {
  // In Look and count the tapped button is about to be rebuilt in tap mode.
  const origin = firstItem?.element.getBoundingClientRect();
  stopClock();
  if (canSpeak && $('speak').checked) speech.cancel();
  phase = 'forward';
  countOrder = [];
  grouped = paused = false;
  setPartition(mode === 'tap');
  $('answer-input').value = '';
  clearAnswerFeedback();
  for (const item of items) { item.counted = false; item.gone = false; }
  $('play-area').hidden = false;
  buildFigures();
  if (mode === 'backward') {
    startBackwards();
  } else if (mode === 'warm' || (mode === 'tap' && (modelFirst || firstItem))) {
    step(firstItem || items[0], origin);
  } else {
    render();
  }
  if (mode === 'warm' && !finished()) resetClock(stepTime());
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
  dots = false;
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
function switchMode(next, firstItem = null) {
  mode = next;
  $('activity').value = mode;
  resetInteraction(firstItem);
  shareView(true);
}

const yorubaVoice = () => speech.getVoices().find(v => /^yo(?:[-_]|$)/i.test(v.lang));
function updateSpeechOption() {
  $('speak-label').hidden = !canSpeak || language === 'nrf' || (language === 'yo' && !yorubaVoice());
}
if (canSpeak) speech.addEventListener?.('voiceschanged', updateSpeechOption);
function speakCount() {
  if (!canSpeak || !$('speak').checked || language === 'nrf') return;
  speech.cancel();
  const word = new window.SpeechSynthesisUtterance(countWord(currentCount()));
  if (language === 'yo') {
    const voice = yorubaVoice();
    if (!voice) return;
    word.voice = voice;
  }
  word.lang = languages[language][0];
  speech.speak(word);
}

// Only a deliberate change of direction can leave the total.
// Start with the entire collection, even when skipping the forward count.
function startBackwards() {
  if (reversing()) return;
  stopClock();
  clearAnswerFeedback();
  paused = false;
  phase = 'backward';
  if (currentCount() !== items.length) countOrder = items.slice();
  for (const item of items) item.counted = true;
  if (partitioned) {
    setPartition(false);
    placeObjects();
  }
  render();
  speakCount();
  if (mode === 'warm') resetClock(stepTime());
  // Only move focus when the pupil explicitly changes direction mid-round.
  if (mode !== 'backward') (mode === 'warm' ? $('play') : $('count-step')).focus({preventScroll:true});
}

function step(item = null, origin) {
  if (finished() || item?.gone) return;
  if (reversing()) {
    item ??= countOrder.at(-1);
    item.gone = true;
    item.element.hidden = true;
    countOrder.splice(countOrder.indexOf(item), 1);
    if (!currentCount()) phase = 'zero';
    if (scene.art === 'mackerel') placeObjects();
  } else {
    // A second tap on an already counted object never counts a different one.
    if (item?.counted) return;
    item ??= items.find(other => !other.counted);
    if (partitioned) origin ??= item.element.getBoundingClientRect();
    item.counted = true;
    countOrder.push(item);
    if (currentCount() === items.length) phase = 'total';
  }
  const moveFocus = item.element === document.activeElement || $('count-step') === document.activeElement ||
    $('play') === document.activeElement;
  render();
  if (partitioned) moveIntoStack(item.element, origin);
  speakCount();
  if (moveFocus && (finished() || item.gone)) {
    $(finished() ? 'restart' : 'count-step').focus({preventScroll:true});
  }
}

function rearrange() {
  if (phase === 'zero') return;
  roundSeed = freshSeed();
  // After counting, pupils can scatter the entire collection to check the total.
  if (phase === 'total') setPartition(false);
  grouped = !partitioned && phase === 'forward' && currentCount() > 0;
  placeObjects();
  $('announce').textContent = 'Same objects, new positions.';
}

const roman = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
function renderNotation(n) {
  const output = $('notation-output');
  output.replaceChildren();
  output.removeAttribute('aria-label');
  // No marks would make zero look like a missing answer. Always say the word.
  output.hidden = !notation || !n;
  if (output.hidden) return;
  if (notation === 'roman') {
    output.textContent = roman[n];
    output.setAttribute('aria-label', words[n] + ' in Roman numerals');
    return;
  }
  output.setAttribute('aria-label', words[n] + ' tally marks');
  for (let i = 0; i < n; i += 5) {
    const group = svgNode('svg', {viewBox:'0 0 52 46', 'aria-hidden':'true'});
    const m = Math.min(5, n - i);
    for (let j = 0; j < Math.min(4, m); j++) group.append(svgNode('path', {d:'M' + (8 + j * 10) + ' 6v34'}));
    if (m === 5) group.append(svgNode('path', {d:'M3 36L45 9'}));
    output.append(group);
  }
}

function render() {
  const n = currentCount();
  const irish = language === 'ga';
  const automatic = mode === 'warm';
  const looking = mode === 'look' && phase === 'forward';
  const back = reversing();
  const empty = phase === 'zero';
  const total = phase === 'total';
  const hasCount = n > 0 || empty;
  const mixedBoard = !back && !dots && extras.length > 0;
  const question = irish && !mixedBoard ? 'Cé mhéad atá ann?' : dots ? 'How many dots?' : scene.question;
  const heading = hasCount ? countWord(n) : question;
  const plural = dots ? 'dots' : scene.plural;
  const single = dots ? 'dot' : scene.unit;
  const useIrish = irish && !mixedBoard;
  let instruction;
  if (empty) {
    instruction = irish ? 'Níl aon cheann fágtha.' : 'No ' + plural + ' left.';
  } else if (total) {
    instruction = useIrish ? 'Sin iad go léir.' : 'There ' + (n === 1 ? 'is ' : 'are ') +
      words[n].toLowerCase() + ' ' + (n === 1 ? single : plural) + '.';
  } else if (back) {
    instruction = irish ? 'Cé mhéad atá fágtha?' : 'How many are left?';
  } else if (looking) {
    instruction = useIrish ? 'Scríobh an uimhir.' : 'Type the number or tap to count.';
  } else if (automatic) {
    instruction = question;
  } else {
    instruction = useIrish ? 'Tapáil gach ceann uair amháin.' : 'Tap each ' + single + ' once.';
  }

  renderNotation(n);
  $('question').hidden = !$('notation-output').hidden;
  $('question').textContent = heading;
  $('question').lang = hasCount ? languages[language][0] : useIrish ? 'ga-IE' : 'en-IE';
  $('question').classList.toggle('count-word', hasCount);
  $('round-heading').classList.toggle('complete', finished());
  $('instruction').textContent = instruction;
  $('instruction').lang = useIrish ? 'ga-IE' : 'en-IE';
  const spoken = document.createElement('span');
  spoken.lang = $('question').lang;
  spoken.textContent = heading + (hasCount ? '. ' : ' ');
  const hint = document.createElement('span');
  hint.lang = $('instruction').lang;
  hint.textContent = instruction;
  $('announce').replaceChildren(spoken, hint, empty ? ' Zero, one, two, three, four and so on are the whole numbers.' : '');

  $('whole-numbers').hidden = !empty;
  $('board').dataset.dots = String(dots);
  $('board').dataset.phase = phase;
  $('play-area').hidden = empty;
  for (const extra of extras) extra.element.hidden = !mixedBoard;
  for (const item of items) {
    const el = item.element;
    el.hidden = item.gone;
    if (item.gone) continue;
    el.toggleAttribute('data-dot', dots);
    el.dataset.counted = String(item.counted && !back);
    if (automatic) continue;
    const counted = item.counted && !back;
    el.setAttribute('aria-disabled', String(counted));
    el.setAttribute('aria-label', back ? 'Take away one ' + single : counted ? 'Counted ' + single :
      looking ? 'Start counting with this ' + single : 'Count this ' + single);
  }

  $('answer-form').hidden = !looking;
  $('answer-label').textContent = question;
  $('answer-input').placeholder = irish ? 'D’fhreagra' : 'Your answer';
  $('check').textContent = irish ? 'Seiceáil' : 'Check';
  $('count-step').hidden = automatic || looking || finished();
  $('count-step').textContent = back ? (irish ? 'Bain ceann amháin' : 'Take one away') : (irish ? 'Comhair' : 'Count');
  $('backwards').hidden = back;
  $('backwards').classList.toggle('primary', total);
  $('backwards').textContent = irish ? 'Comhair siar' : 'Count backwards';
  $('restart').hidden = !finished();
  $('restart').textContent = irish ? 'Comhair arís' : 'Count again';
  $('restart').classList.toggle('primary', empty);
  $('play').hidden = !automatic || finished();
  $('play').textContent = paused ? (irish ? 'Seinn' : 'Play') : (irish ? 'Sos' : 'Pause');
  document.querySelector('.actions').lang = irish ? 'ga-IE' : 'en-IE';
  $('pace-label').hidden = !automatic;
  updateSpeechOption();
  $('sound-label').hidden = mode !== 'look';
  $('mix-label').hidden = fixedSetting() || back || dots;
  $('dots').setAttribute('aria-pressed', String(dots));
  $('dots').textContent = dots ? 'Show objects' : 'Show as dots';
  $('dots').disabled = empty;
  $('rearrange').disabled = empty || (back ? n : items.length + extras.length) < 2;
  for (const [id, value] of [['words-format',''],['tally','tally'],['roman','roman']]) {
    $(id).setAttribute('aria-pressed', String(notation === value));
  }
}

for (const theme of themes.concat({ id:'all', name:'All themes' })) {
  const option = document.createElement('option'); option.value = theme.id; option.textContent = theme.name;
  $('scene-set').append(option);
}
function shareView(withScene = false) {
  // Keep the address shareable without navigating or restarting the loop.
  const url = new URL(location.href);
  for (const name of ['set','theme','scene','mode','mix','count','notation','lang']) url.searchParams.delete(name);
  const fragment = new URLSearchParams(url.hash.slice(1));
  for (const name of ['set','theme','scene','mode','mix','count','notation','lang']) fragment.delete(name);
  fragment.set('theme', sceneSet);
  if (mode !== 'backward') fragment.set('mode', mode);
  fragment.set('lang', language);
  url.searchParams.delete('start');
  fragment.set('start', mode === 'backward' ? 'backward' : modelFirst ? 'one' : 'question');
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
  nextCount = null;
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
$('activity').value = mode;
$('activity').addEventListener('change', () => switchMode($('activity').value));
$('play').addEventListener('click', togglePause);
$('pace').addEventListener('change', () => {
  if (mode === 'warm' && !finished()) resetClock(stepTime());
});
$('count-step').addEventListener('click', () => step());
$('backwards').addEventListener('click', startBackwards);
$('restart').addEventListener('click', () => {
  resetInteraction();
  const target = mode === 'look' ? 'answer-input' : mode === 'warm' ? 'play' : 'count-step';
  $(target).focus({preventScroll:true});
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
 if (/^\s*[-−]/u.test(raw)) return 'count';
 const input=normal(raw), candidates=new Map();
 for(const [,list] of Object.values(languages))list.forEach((value,i)=>candidates.set(normal(value),i));
 for(let i=0;i<=maximum;i++)candidates.set(String(i),i);
 languages.ga[1].forEach((word,i)=>candidates.set(normal(word.slice(2)),i));
 const matched=[...candidates.keys()].sort((a,b)=>b.length-a.length).find(word=>input===word||input.startsWith(word+' '));
 if(!matched||candidates.get(matched)!==n) return 'count';
 const unit=input.slice(matched.length).trim();
 if(!unit) return 'right';
 const accepted=[s.unit,s.plural,...(aliases[s.art]||[])].map(normal);
 const isOther=scenes.some(other=>other.art!==s.art&&[other.unit,other.plural].map(normal).includes(unit));
 return accepted.includes(unit)||!isOther&&accepted.some(name=>closeUnit(unit,name))?'right':'unit';
}
$('number-language').addEventListener('change',()=>{
  language=Object.hasOwn(languages,$('number-language').value) ? $('number-language').value : 'en';
  try {localStorage.setItem('wc-count-number-words',language);} catch {}
  render(); shareView(true);
});
$('number-language').value=language;
function clearAnswerFeedback(){
  clearTimeout(celebrationTimer);
  $('answer-feedback').textContent='';
  $('count-celebration').replaceChildren();
}
function celebrateAnswer(){
  const burst=$('count-celebration');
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
  if (mode !== 'look' || phase !== 'forward') return;
  const result = checkPhrase($('answer-input').value, items.length, dots ? { unit: 'dot', plural: 'dots' } : scene);
  clearAnswerFeedback();
  if (result !== 'right') {
    $('answer-feedback').textContent = language === 'ga' ? 'Bain triail eile as.' :
      'Try again. Count the ' + (dots ? 'dots' : scene.plural) + '.';
    return;
  }
  countOrder = items.slice();
  for (const item of items) item.counted = true;
  phase = 'total';
  render();
  celebrateAnswer();
  speakCount();
  $('restart').focus({preventScroll:true});
});
for (const [id,value] of [['words-format',''],['tally','tally'],['roman','roman']]) {
  $(id).addEventListener('click', () => { notation = value; render(); shareView(true); });
}
$('speak').addEventListener('change', () => { if (canSpeak && !$('speak').checked) speech.cancel(); });
$('dots').addEventListener('click', () => { dots = !dots; render(); });
$('rearrange').addEventListener('click', rearrange);
document.addEventListener('keydown', event => {
  if (mode === 'warm' || !['ArrowLeft','ArrowRight'].includes(event.key) || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.target?.closest?.('input,select,textarea,[contenteditable="true"],summary')) return;
  event.preventDefault();
  if (event.key === 'ArrowLeft') {
    if (phase === 'total') startBackwards();
    if (phase === 'backward') step();
  } else if (mode === 'tap' && phase === 'forward') step();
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
