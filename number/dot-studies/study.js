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

// Each point is [x, y, part]. The equation, the bar and the picture use
// the same list of parts. Rotating a pattern never changes that list.
let pictures, current, manual = false, columns = false, connected = false;
const tried = new Set();
const seq = length => Array.from({length}, (_,i) => i);
const colours = ['blue','green','red','ink','grey'];
const cornerColours = ['red','green','grey','blue','ink'];
function partColour(list,i) {
  // Five parts in the four-corners pattern follow the Well Connected mark.
  return list.length === 5 ? cornerColours[i] : colours[i % colours.length];
}
function tone(i) {
  if (equal) return i * size >= n - n % size ? 'red' : 'blue';
  return partColour(parts,i);
}

function pip(count) {
  const corner = [[-1,-1],[1,-1],[-1,1],[1,1]];
  return [null, [[0,0]], [[-1,1],[1,-1]], [[-1,1],[0,0],[1,-1]],
    corner, [...corner,[0,0]], [...corner,[-1,0],[1,0]]][count];
}

function arrangements(total) {
  const result = [];
  function add(view, label, list, points, turns = 1) {
    for (let t = 0; t < turns; t++) {
      result.push({view,label,list,points});
      points = points.map(([x,y,i]) => [-y,x,i]);
    }
  }

  // Read each five as four corners and a centre, just as on a die.
  function dice(list) {
    const across = list.length > 2 ? 2 : list.length;
    const points = list.flatMap((v,i) =>
      pip(v).map(([x,y]) => [x + 4.25*(i%across), y + 4.25*Math.floor(i/across),i]));
    add('dice', list.length === 1 ? 'One die' : 'Groups of five', list, points);
  }
  if (total <= 6) dice([total]);
  if (total >= 6) {
    const fives = Array(Math.floor(total/5)).fill(5);
    if (total%5) fives.push(total%5);
    dice(fives);
  }
  if (total === 1) return result;

  // Reflect a compact cluster. For odd numbers there is a single dot
  // on the axis. Give that dot its own term in the sum.
  const half = Math.floor(total/2), middle = total%2;
  const span = Math.ceil(Math.sqrt(half));
  const mirror = [];
  for (let j = 0; j < half; j++) {
    const x = 1.08 + middle*.6 + Math.floor(j/span);
    const y = j%span - (Math.min(span,half - Math.floor(j/span)*span)-1)/2;
    mirror.push([-x,y,0], [x,y,1+middle]);
  }
  if (middle) mirror.push([0,0,1]);
  add('mirror', 'Matching halves', middle ? [half,1,half] : [half,half], mirror, 2);

  if (total >= 4) {
    // The four corners have the same size. A short middle row
    // accounts for any dots left after making the corners.
    const q = Math.floor(total/4), mid = total%4;
    const w = Math.ceil(Math.sqrt(q));
    const list = mid ? [q,q,mid,q,q] : [q,q,q,q];
    const corners = [];
    for (let j = 0; j < q; j++) {
      const x = (mid === 1 ? 1.6 : 1) + j%w, y = (mid ? 1.6 : 1) + Math.floor(j/w);
      corners.push([-x,-y,0],[x,-y,1],[-x,y,list.length-2],[x,y,list.length-1]);
    }
    for (let j = 0; j < mid; j++) corners.push([j-(mid-1)/2,0,2]);
    add('mirror', 'Four matching corners', list, corners);
  }

  // Square with a separate strip, and equal rows with a possible
  // short final row. Keep these additive until Multiplication is chosen.
  const side = Math.floor(Math.sqrt(total));
  const spare = total-side*side;
  if (side > 1 && spare) {
    const square = seq(side*side).map(j => [j%side,Math.floor(j/side),0]);
    const strip = seq(spare).map(j => [side+1+Math.floor(j/side),
      j%side + (side-Math.min(side,spare-Math.floor(j/side)*side))/2,1]);
    add('blocks', 'A square and a strip', [side*side,spare], [...square,...strip],4);
  }
  if (total === 4) add('blocks','Three and one',[3,1],[[0,.5,0],[1,0,0],[1,1,0],[3,.5,1]]);
  if (total >= 3) {
    const width = Math.ceil(Math.sqrt(total));
    const list = Array(Math.floor(total/width)).fill(width);
    if (total%width) list.push(total%width);
    add('blocks', 'In rows', list,
      list.flatMap((v,i) => seq(v).map(j => [j+(width-v)/2,1.55*i,i])), 2);
  }

  for (const [dx,dy,label] of [[1,0,'Across'],[.72,.72,'Down the diagonal'],[0,1,'Down'],[.72,-.72,'Up the diagonal']]) {
    const line = seq(total).map(j => {
      const d = j + (total > 10 ? .35 * Math.floor(j/5) : 0);
      return [d*dx,d*dy,0];
    });
    add('lines', label, [total], line);
  }
  return result;
}

function arrayPoints() {
  const rows = Math.floor(n/size);
  return seq(n).map(j => {
    const i = Math.floor(j/size);
    const x = j%size, y = 1.25*i + (i === rows ? .55 : 0);
    return columns ? [y,x,i] : [x,y,i];
  });
}

// Fit centres and dot radii together. A long row always stays intact.
function fit(points,width,height) {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const x = Math.min(...xs), y = Math.min(...ys);
  const w = Math.max(...xs)-x, h = Math.max(...ys)-y;
  const pitch = Math.min(width/(w+.84), height/(h+.84), 122);
  return {d:pitch*.72, positions:points.map(([a,b,i]) =>
    [width/2 + (a-x-w/2)*pitch, height/2 + (b-y-h/2)*pitch, i])};
}

function layout() {
  if (manual && !equal) {
    const width = $('board').clientWidth;
    const cols = Math.max(1, Math.floor(width / 45));
    const count = Math.ceil(n / Math.ceil(n / cols));
    const pitch = Math.min(154, (width - 2) / (count + (n > cols ? 1 : 0)));
    const row = $('row');
    row.style.maxWidth = (count * pitch + 1) + 'px';
    row.style.setProperty('--pitch', pitch + 'px');
    row.style.setProperty('--diameter', (.55 * pitch) + 'px');
    return;
  }
  const target = $('array');
  const points = equal ? arrayPoints() : pictures[current].points;
  const {d,positions} = fit(points,target.clientWidth,target.clientHeight);
  while (target.childElementCount > n) target.lastElementChild.remove();
  positions.forEach(([x,y,i],j) => {
    const dot = target.children[j] || document.createElement('i');
    dot.className = 'dot' + (equal && j >= n - n%size ? ' remainder' : '');
    dot.style.setProperty('--tone','var(--'+tone(i)+')');
    dot.style.width = d+'px';
    if (dot.classList.contains('remainder')) dot.style.outlineOffset = Math.min(2,d * .12 - 1) + 'px';
    dot.style.left = x+'px';
    dot.style.top = y+'px';
    if (!dot.parentNode) target.append(dot);
  });
}

function previews() {
  for (const button of $('previews').children) {
    const k = pictures.findIndex(p => p.view === button.dataset.view);
    button.hidden = k < 0;
    if (k < 0) continue;
    const view = pictures[k];
    const svg = button.querySelector('svg');
    const {d,positions} = fit(view.points,64,32);
    svg.setAttribute('viewBox','0 0 64 32');
    svg.replaceChildren();
    for (const [x,y,i] of positions) {
      const c = document.createElementNS(svg.namespaceURI,'circle');
      c.setAttribute('cx',x);
      c.setAttribute('cy',y);
      c.setAttribute('r',Math.min(5,d/2));
      c.setAttribute('fill','var(--'+partColour(view.list,i)+')');
      svg.append(c);
    }
    button.onclick = () => {
      const next = current + 1;
      selectPicture(pictures[current].view === view.view && pictures[next]?.view === view.view ? next : k);
    };
  }
}

function selectPicture(index) {
  current = (index+pictures.length)%pictures.length;
  parts = [...pictures[current].list];
  manual = false;
  render();
}

function showPartition() {
  $('gallery').hidden = $('previews').hidden = manual;
  $('row').hidden = $('manual-tools').hidden = !manual;
  $('edit').textContent = manual ? 'See patterns' : 'Split by hand';
  $('partition-tools').hidden = n === 1;
  $('prompt').textContent = 'How do you see ' + names[n] + '?';
  $('ways-title').textContent = 'How many partitions are there?';
  $('words').textContent = parts.length === 1 ? capital(dots(n)) + ' in one group.' :
    capital(parts.map(x => names[x]).join(' plus ')) + ' makes ' + names[n] + '.';
  if (!manual) {
    for (const b of $('previews').children) b.setAttribute('aria-pressed', b.dataset.view === pictures[current].view);
    $('previous').hidden = $('next').hidden = $('previews').hidden = n === 1;
    $('array').disabled = n === 1;
    $('array').setAttribute('aria-label',pictures[current].label + '. ' + $('words').textContent + (n > 1 ? ' Next pattern.' : ''));
    $('hint').textContent = n === 1 ? 'Add one more dot. What changes?' : 'Tap the dots to rearrange them. Can you see the parts without counting?';
    return;
  }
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
    cell.style.setProperty('--tone','var(--'+tone(part)+')');
    cell.classList.toggle('first', cut || !i);
    cell.classList.toggle('last', i+1 === boundary);
  });
  $('hint').textContent = parts.length === 1 ? 'Tap a dashed line to split the dots.' :
    parts.length === n ? 'Tap a + between dots to join two groups.' :
    'Tap a dashed line to split. Tap a + to join.';
  $('reset').disabled = parts.length === 1;
}

function showGroups() {
  const rows = Math.floor(n / size), left = n % size;
  $('gallery').hidden = false;
  $('previous').hidden = $('next').hidden = $('row').hidden = true;
  $('array').disabled = n === 1;
  $('prompt').textContent = 'Can you make equal groups?';
  $('hint').textContent = n === 1 ? 'One whole dot makes one group.' :
    'Try a different group size. Tap the dots to see ' + (columns ? 'rows.' : 'columns.');
  $('size').value = size;
  $('smaller').disabled = size === 1;
  $('bigger').disabled = size === n;
  $('turn').disabled = left > 0 || size === rows;
  $('turn').title = left ? 'Complete the rectangle first' :
    size === rows ? 'Both factors are the same' : 'Turn the array to swap the two factors';
  if (size === 3 && n >= 7 && n <= 9) {
    $('hint').textContent = n < 9 ? 'Add one dot. Will that complete the group?' :
      'What changed when you added the ninth dot?';
  }
  const unit = columns ? 'column' : 'row';
  const text = capital(names[rows]) + ' ' + unit + (rows === 1 ? '' : 's') + ' of ' + names[size] +
    (left ? ' with ' + dots(left) + ' left over.' : '. Nothing left over.');
  $('array').setAttribute('aria-label', text + (n > 1 ? ' Switch to ' + (columns ? 'rows.' : 'columns.') : ''));
  $('words').textContent = text;
  $('ways-title').textContent = 'Which group sizes fit exactly?';
  tried.add(size);
  if ($('investigate').open) investigation();
}

// A product has its own sentence. The optional second line links
// the repeated addends to the complete groups, excluding the remainder.
function addTerm(node,sign,value,colour) {
  const term = document.createElement('span');
  if (sign) {
    node.append(' ');
    term.append(sign+' ');
  }
  const numeral = document.createElement('b');
  numeral.textContent = value;
  if (colour) numeral.style.borderColor = 'var(--'+colour+')';
  term.append(numeral);
  node.append(term);
}

function showSum(node,list) {
  node.replaceChildren();
  addTerm(node,'',n);
  if (list.length > 1) list.forEach((v,i) => addTerm(node,i ? '+' : '=',v,tone(i)));
  node.classList.toggle('long',list.length > 5);
}

function showEquation(list) {
  const node = $('expression');
  $('connection').hidden = !equal || !connected;
  if (!equal) {
    showSum(node,list);
    return;
  }
  const count = Math.floor(n/size), left = n%size;
  node.classList.remove('long');
  node.replaceChildren();
  addTerm(node,'',n);
  const product = count + ' × ' + size;
  addTerm(node,'=',left ? '(' + product + ')' : product,'blue');
  if (left) addTerm(node,'+',left,'red');
  $('bridge').textContent = connected ? 'Hide addition' : 'Show addition';
  $('bridge').setAttribute('aria-expanded',connected);
  if (!connected) return;
  showSum($('repeated'),list);
  $('link-words').textContent = (count === 1 ?
    'There is only one full group of ' + names[size] + ', so nothing repeats.' :
    'In the sum, ' + size + ' appears ' + (count === 2 ? 'twice' : names[count]+' times') + '.') +
    (left ? ' The remaining ' + (left === 1 ? 'dot stays' : 'dots stay') + ' outside the product.' : '');
}

function investigation() {
  const end = Math.floor(Math.sqrt(n));
  const tests = seq(end-1).map(j => j+2);
  const witness = [...tried].find(d => d > 1 && d < n && n%d === 0);
  const untried = tests.filter(d => !tried.has(d));
  $('challenge').textContent = n === 1 ? 'One has just one positive factor, 1. It is neither prime nor composite.' :
    'Can you make a rectangle with at least two rows and at least two dots in each row, with none left over?';
  $('proof').hidden = n === 1;
  $('trials').replaceChildren();
  for (const d of tests) {
    const button = document.createElement('button');
    button.setAttribute('aria-pressed', size === d);
    button.textContent = tried.has(d) ? d + (n%d ? ' · ' + n%d + ' left' : ' · fits') : 'Try ' + d;
    button.onclick = () => {
      columns = false;
      setSize(d);
      $('trials').children[d-2].focus({preventScroll:true});
    };
    $('trials').append(button);
  }
  $('finding').textContent = n === 1 ? '' :
    witness ? n + ' = ' + n/witness + ' × ' + witness + '. Both factors are greater than 1. That proves ' + n + ' is composite.' :
    untried.length ? 'A remainder rules out just that group size. Test every whole number from 2 up to and including √' + n + '.' :
    (tests.length ? 'No group size from 2 through √' + n + ' fits exactly.' : 'The smallest such rectangle needs four dots.') +
    ' The only positive factors of ' + n + ' are 1 and ' + n + ', so ' + n + ' is prime.';
}
function drawBar(node, list) {
  node.replaceChildren();
  list.forEach((value,i) => {
    const block = document.createElement('span');
    block.style.flex = value + ' 1 0';
    const colour = node.id === 'bar' ? tone(i) : equal ? 'blue' : partColour(list,i);
    block.style.setProperty('--tone','var(--'+colour+')');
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
  $('discuss').textContent = equal ?
    (n%size ? 'How many more dots would complete the last group? Where would they go in the bar?' :
    'Where can you see the number of groups? Where can you see the size of each group?') :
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
      else { manual = n > 1; parts = [...list]; }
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

function showSentence(visible) {
  $('sentence').hidden = !visible;
  $('hidden-sentence').hidden = visible;
  $('reveal').textContent = equal ? 'Show multiplication' : 'Show sum';
  $('cover').title = visible ? 'Hide the number sentence' : 'Show the number sentence';
  $('cover').setAttribute('aria-label',$('cover').title);
  $('cover').setAttribute('aria-expanded',visible);
  $('bridge').disabled = !visible;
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
  const view = pictures?.[current].view;
  n = value;
  all = partitions(n);
  pictures = arrangements(n);
  tried.clear();
  if (n === 1) manual = false;
  current = Math.max(0,pictures.findIndex(p => p.view === (view || (n === 4 ? 'blocks' : 'dice'))));
  parts = manual ? [n] : [...pictures[current].list];
  size = Math.min(n, equal ? size : 2);
  $('number').value = n;
  $('less').disabled = n === 1;
  $('more').disabled = n === limit;
  $('size').replaceChildren();
  for (let i = 1; i <= n; i++) $('size').add(new Option(i,i));
  buildRow();
  previews();
  render();
}

function setSize(value) {
  size = value;
  render();
}

function mode(useGroups,initialSize) {
  if (useGroups === equal) return;
  if (useGroups) {
    // Keep repeated addends together, even when a centre dot separates them.
    const repeated = parts.find((v,i) => parts.indexOf(v) !== i);
    size = initialSize || repeated || (parts.length > 1 ? parts[0] : Math.min(n,2));
    columns = connected = false;
  } else {
    // Return to the same picture if it already shows those parts.
    // Otherwise show the full rows and any short row as a new sum.
    const list = groups();
    if ([...parts].sort().join() !== [...list].sort().join()) {
      parts = list;
      const match = pictures.findIndex(p => p.list.join() === parts.join());
      manual = match < 0;
      if (!manual) current = match;
    }
  }
  equal = useGroups;
  $('ways').open = false;
  $('split').setAttribute('aria-pressed', !equal);
  $('equal').setAttribute('aria-pressed', equal);
  $('partition-tools').hidden = equal;
  $('investigate').hidden = $('group-tools').hidden = !equal;
  $('explore').hidden = equal;
  showSentence(!$('sentence').hidden);
  render();
}

for (let i = 1; i <= limit; i++) $('number').add(new Option(i,i));
$('number').onchange = e => setNumber(Number(e.target.value));
$('less').onclick = () => setNumber(n-1);
$('more').onclick = () => setNumber(n+1);
$('split').onclick = () => mode(false);
$('equal').onclick = () => mode(true);
$('edit').onclick = () => {
  if (manual) selectPicture(current);
  else { manual = true; render(); }
};
$('reset').onclick = () => { parts = [n]; render(); };
$('another').onclick = () => { parts = [...all[(partitionIndex()+1) % all.length]]; render(); };
$('previous').onclick = () => selectPicture(current-1);
$('next').onclick = () => selectPicture(current+1);
$('array').onclick = () => {
  if (!equal) selectPicture(current+1);
  else { columns = !columns; render(); }
};
$('smaller').onclick = () => setSize(size-1);
$('bigger').onclick = () => setSize(size+1);
$('size').onchange = e => setSize(Number(e.target.value));
$('turn').onclick = () => setSize(n/size);
$('bridge').onclick = () => { connected = !connected; showEquation(groups()); };
$('investigate').ontoggle = () => { if (equal && $('investigate').open) investigation(); };
$('ways').ontoggle = () => { if ($('ways').open) showWays(); };
$('back').onclick = () => { page--; showWays(); };
$('forward').onclick = () => { page++; showWays(); };
$('compare').ontoggle = () => { if ($('compare').open) compare(equal ? groups() : parts); };
$('cover').onclick = () => showSentence($('sentence').hidden);
$('reveal').onclick = () => { showSentence(true); $('cover').focus({preventScroll:true}); };
$('try-seven').onclick = () => {
  $('explore').open = false;
  manual = false;
  setNumber(7);
  selectPicture(pictures.findIndex(p => p.view === 'mirror'));
  mode(true,3);
  showSentence(true);
  $('more').focus({preventScroll:true});
  $('number').scrollIntoView({block:'start'});
};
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
const params = new URLSearchParams(location.search);
const start = Number(params.get('n')), initialSize = Number(params.get('size'));
// The book opens ?n=4 directly at the editable gaps in its first exercise.
manual = start === 4 && !params.has('size');
setNumber(Number.isInteger(start) && start >= 1 && start <= limit ? start : 4);
if (Number.isInteger(initialSize) && initialSize >= 1 && initialSize <= n) mode(true,initialSize);
// A section may invite a prediction before the number sentence is revealed.
if (params.get('predict') === '1') showSentence(false);
new ResizeObserver(layout).observe($('board'));
window.addEventListener('resize',layout);
