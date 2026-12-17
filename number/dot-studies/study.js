'use strict';

const $ = id => document.getElementById(id);
const names = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
const capital = text => text[0].toUpperCase() + text.slice(1);
const dots = value => names[value] + (value === 1 ? ' dot' : ' dots');
const sum = parts => parts.join(' + ');
const pageSize = 10;
const limit = names.length - 1;
let n, size, all, parts, page, equal = false;

// Only choose parts at most as large as the last one. Every unordered partition
// occurs once, including the number on its own and the sum of all ones.
function partitions(total, max = total) {
  if (total === 0) return [[]];
  const result = [];
  for (let first = Math.min(max, total); first >= 1; first--) {
    for (const tail of partitions(total - first, first)) result.push([first, ...tail]);
  }
  return result;
}

function partitionIndex() {
  const key = [...parts].sort((a,b) => b-a).join();
  return all.findIndex(p => p.join() === key);
}

function groups() {
  const list = Array(Math.floor(n / size)).fill(size);
  if (n % size) list.push(n % size);
  return list;
}

function toggleCut(at) {
  let index = 0, end = parts[0];
  while (end < at) end += parts[++index];
  if (at === end) parts.splice(index, 2, parts[index] + parts[index + 1]);
  else parts.splice(index, 1, parts[index] - (end - at), end - at);
  render();
}

function buildRow() {
  $('row').replaceChildren();
  for (let i = 0; i < n; i++) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    const dot = document.createElement('i');
    dot.className = 'dot';
    cell.append(dot);
    if (i) {
      const cut = document.createElement('button');
      cut.className = 'cut';
      cut.addEventListener('click', () => toggleCut(i));
      cell.append(cut);
    }
    $('row').append(cell);
  }
}

// Keep each split control at the start of its dot, even when a narrow
// screen needs more than one line. An array always keeps its full row width.
function layout() {
  const width = $('board').clientWidth;
  if (equal) {
    const rows = Math.ceil(n / size);
    const d = Math.min(82, (width - 10) / (size * 1.35 - .35), Math.max(220, innerHeight * .35) / (rows * 1.55 - .55));
    const style = $('array').style;
    style.setProperty('--diameter', d + 'px');
    style.setProperty('--x', (.35 * d) + 'px');
    style.setProperty('--y', (.55 * d) + 'px');
  } else {
    const cols = Math.max(1, Math.floor(width / 45));
    const count = Math.ceil(n / Math.ceil(n / cols));
    const pitch = Math.min(154, (width - 2) / (count + (n > cols ? 1 : 0)));
    const row = $('row');
    row.style.maxWidth = (count * pitch + 1) + 'px';
    row.style.setProperty('--pitch', pitch + 'px');
    row.style.setProperty('--diameter', (.55 * pitch) + 'px');
  }
}

function showPartition() {
  $('row').classList.toggle('grouped', parts.length > 1);
  let part = 0, boundary = parts[0];
  [...$('row').children].forEach((cell, i) => {
    const cut = i === boundary;
    if (cut) boundary += parts[++part];
    if (i) {
      const button = cell.querySelector('button');
      button.setAttribute('aria-pressed', cut);
      button.setAttribute('aria-label', (cut ? 'Join' : 'Split') + ' after dot ' + i);
      button.title = button.getAttribute('aria-label');
    }
    cell.classList.toggle('odd', part % 2 === 1);
    cell.classList.toggle('first', cut || !i);
    cell.classList.toggle('last', i+1 === boundary);
  });
  $('prompt').textContent = n === 1 ? 'Can you split one dot?' : 'How can you make ' + names[n] + '?';
  $('hint').textContent = n === 1 ? 'Keep each dot whole. Try adding one more.' :
    parts.length === 1 ? 'Tap a dashed line to split the dots.' :
    parts.length === n ? 'Tap a + between dots to join two groups.' :
    'Tap a dashed line to split. Tap a + between dots to join.';
  $('words').textContent = parts.length === 1 ? capital(dots(n)) + ' in one group.' :
    capital(parts.map(x => names[x]).join(' plus ')) + ' makes ' + names[n] + '.';
  $('reset').disabled = parts.length === 1;
  $('next').disabled = n === 1;
  $('ways-title').textContent = 'How many partitions are there?';
}

function showGroups() {
  const rows = Math.floor(n / size), left = n % size;
  $('prompt').textContent = 'Can you make equal groups?';
  $('hint').textContent = n === 1 ? 'One whole dot makes one group.' : 'Change the group size. Can you use every dot?';
  $('size').value = size;
  $('smaller').disabled = size === 1;
  $('bigger').disabled = size === n;
  $('turn').hidden = left > 0 || size === rows;
  $('array').style.setProperty('--columns', size);
  $('array').replaceChildren();
  for (let i = 0; i < n; i++) {
    const dot = document.createElement('i');
    dot.className = 'dot' + (i >= n - left ? ' remainder' : Math.floor(i/size) % 2 ? ' alternate' : '');
    $('array').append(dot);
  }
  const text = capital(names[rows]) + (rows === 1 ? ' group of ' : ' groups of ') + names[size] +
    (left ? ' with ' + dots(left) + ' left over.' : '. Nothing left over.');
  $('array').setAttribute('aria-label', text);
  $('words').textContent = text;
  $('ways-title').textContent = 'Which group sizes fit exactly?';
}

function showEquation(list) {
  const expression = $('expression');
  expression.replaceChildren();
  // Keep each sign attached to the following number when a long sum wraps.
  const terms = [String(n)];
  if (list.length > 1 && (!equal || list.length <= 6)) {
    list.forEach((v, i) => terms.push((i ? '+ ' : '= ') + v));
  }
  if (equal) {
    const left = n % size;
    const product = Math.floor(n / size) + ' × ' + size;
    terms.push('= ' + (left ? '(' + product + ') + ' + left : product));
  }
  expression.classList.toggle('long', terms.length > 6);
  terms.forEach((text, i) => {
    const item = document.createElement('span');
    item.textContent = text;
    if (i) expression.append(' ');
    expression.append(item);
  });
}

function drawBar(node, list) {
  node.replaceChildren();
  list.forEach((value,i) => {
    const block = document.createElement('span');
    block.style.flex = value + ' 1 0';
    if (node.id === 'bar') {
      block.textContent = value;
      if (equal && n % size && i === list.length-1) block.className = 'remainder';
    }
    node.append(block);
  });
}

function compare(list) {
  $('hands').textContent = 'Make the same groups with ' + (n === 1 ? 'one counter' : names[n] + ' counters') +
    '. Ask a partner to draw what they see and say it in words.';
  drawBar($('bar'), list);
  $('bar').setAttribute('aria-label', 'Bar of length ' + n + ' in parts of length ' + list.join(', '));
  $('caption').textContent = 'Each section shows one part. The whole bar is ' + n + (n === 1 ? ' unit long.' : ' units long.');
  const missing = equal && n % size === 0 ? Math.floor(n/size) + ' × x' :
    list.length === 1 ? 'x' : sum(list.slice(0,-1)) + ' + x';
  $('algebra').textContent = !equal && list.length === 1 ?
    (n === 1 ? 'Let x stand for the number of counters. What is x?' :
      'Put one counter to the side. If 1 + x = ' + n + ', how many counters are in the other part?') :
    (equal && n % size === 0 ? 'Let x be the number of dots in each group. ' :
      'Cover the last part. Call its size x. ') + 'If ' + missing + ' = ' + n + ', what is x?';
  $('discuss').textContent = equal ? 'Where do you see the group size in the dots, the bar and the multiplication?' :
    n === 1 ? 'What would change if you added a second counter?' :
    'Move a counter to make a different grouping. What changes in the bar? What stays the same?';
}

function showWays() {
  const factors = Array.from({length:n}, (_,i) => i+1).filter(d => n % d === 0);
  const index = partitionIndex();
  const start = page * pageSize;
  const items = equal ? factors.map(d => Array(n/d).fill(d)) : all.slice(start, start + pageSize);
  if (equal) {
    $('explain').textContent = 'A factor is a group size that leaves nothing over. ' +
      (n === 1 ? 'The only positive factor of 1 is 1.' : 'The positive factors of ' + n + ' are ' + factors.slice(0,-1).join(', ') + ' and ' + n + '.');
    $('conclusion').textContent = n === 1 ? 'One has only one positive factor. It is neither prime nor composite.' :
      factors.length === 2 ? n + ' is prime. Its only positive factors are 1 and ' + n + '. You cannot make two or more equal groups with at least two dots in each.' :
      n + ' is composite. You can make ' + n/factors[1] + ' equal groups of ' + factors[1] + ' with nothing left over.';
  } else {
    $('explain').textContent = 'A partition is a way of writing a number as a sum of positive whole numbers. Each number in the sum is a part. ' +
      (n > 2 ? 'Order doesn’t matter. ' + (n-1) + ' + 1 and 1 + ' + (n-1) + ' count once.' : 'The number on its own counts too.');
    $('conclusion').textContent = n + ' has ' + all.length + (all.length === 1 ? ' partition.' : ' partitions.') +
      (n > 1 ? ' Which have parts that are all the same size?' : '');
  }
  $('choices').replaceChildren();
  items.forEach((list,i) => {
    const button = document.createElement('button');
    const bar = document.createElement('div');
    bar.className = 'bars';
    bar.setAttribute('aria-hidden','true');
    drawBar(bar, list);
    button.append(bar, equal ? list.length + ' × ' + list[0] : sum(list));
    button.setAttribute('aria-pressed', equal ? size === list[0] : index === start + i);
    button.addEventListener('click', () => {
      if (equal) size = list[0];
      else parts = [...list];
      render();
      $('choices').children[i].focus({preventScroll:true});
      if ($('board').getBoundingClientRect().top < 0) $('prompt').scrollIntoView({block:'start'});
    });
    $('choices').append(button);
  });
  $('pages').hidden = equal || all.length <= pageSize;
  $('back').disabled = page === 0;
  $('forward').disabled = start + pageSize >= all.length;
  $('range').textContent = (start + 1) + '–' + (start + items.length) + ' of ' + all.length;
}

function render() {
  const list = equal ? groups() : parts;
  if (equal) showGroups();
  else showPartition();
  layout();
  showEquation(list);
  if ($('compare').open) compare(list);
  page = equal ? 0 : Math.floor(partitionIndex()/pageSize);
  if ($('ways').open) showWays();
}

function setNumber(value) {
  n = value;
  all = partitions(n);
  parts = [n];
  size = Math.min(n, equal ? size : 2);
  $('number').value = n;
  $('less').disabled = n === 1;
  $('more').disabled = n === limit;
  $('size').replaceChildren();
  for (let i = 1; i <= n; i++) $('size').add(new Option(i,i));
  buildRow();
  render();
}

function mode(useGroups) {
  if (useGroups === equal) return;
  if (useGroups) {
    // Carry a repeated part across to the array. For an uneven split,
    // try the first part as a group size and let the remainder be visible.
    size = parts.length > 1 ? parts[0] : Math.min(n,2);
  } else {
    parts = groups();
  }
  equal = useGroups;
  $('ways').open = false;
  $('split').setAttribute('aria-pressed', !equal);
  $('equal').setAttribute('aria-pressed', equal);
  $('partition-tools').hidden = $('row').hidden = equal;
  $('group-tools').hidden = $('array').hidden = !equal;
  render();
}

for (let i = 1; i <= limit; i++) $('number').add(new Option(i,i));
$('number').onchange = e => setNumber(Number(e.target.value));
$('less').onclick = () => setNumber(n-1);
$('more').onclick = () => setNumber(n+1);
$('split').onclick = () => mode(false);
$('equal').onclick = () => mode(true);
$('reset').onclick = () => { parts = [n]; render(); };
$('next').onclick = () => { parts = [...all[(partitionIndex()+1) % all.length]]; render(); };
$('smaller').onclick = () => { size--; render(); };
$('bigger').onclick = () => { size++; render(); };
$('size').onchange = e => { size = Number(e.target.value); render(); };
$('turn').onclick = () => { size = n/size; render(); };
$('ways').ontoggle = () => { if ($('ways').open) showWays(); };
$('back').onclick = () => { page--; showWays(); };
$('forward').onclick = () => { page++; showWays(); };
$('compare').ontoggle = () => { if ($('compare').open) compare(equal ? groups() : parts); };
const screenButton = $('screen');
screenButton.hidden = !document.fullscreenEnabled;
screenButton.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { screenButton.hidden = true; }
};
document.onfullscreenchange = () => {
  screenButton.title = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
  screenButton.setAttribute('aria-label',screenButton.title);
};
const start = Number(new URLSearchParams(location.search).get('n'));
setNumber(Number.isInteger(start) && start >= 1 && start <= limit ? start : 4);
new ResizeObserver(layout).observe($('board'));
window.addEventListener('resize',layout);
