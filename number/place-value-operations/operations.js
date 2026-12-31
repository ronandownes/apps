'use strict';
const settings = new URLSearchParams(location.search);
const buttons = document.querySelectorAll('[data-op]');
const sessions = new Map();
let model, timer;
function paperRow(n,sign,style,lit=-1) {
  const digits = String(Math.abs(n)).padStart(4,' ');
  const cells = [...digits].map((c,i) => '<span class="'+(lit===3-i && c!==' ' ? 'lit' : '')+'">'+c+'</span>').join('');
  return '<div class="digit-row '+style+'"><span>'+sign+'</span>'+cells+'</div>';
}
function paper(f) {
  const {op,a,b,result} = model;
  const [first,second] = f.lower ? [totalOf(f.piles),totalOf(f.lower)] : [a,b];
  const symbol = operations[op].symbol;
  const active = f.lower || f.kind==='groups' ? -1 : f.k;
  let html = paperRow(first,'','',active)+paperRow(second,symbol,'lined',active);
  const label = [fmt(first),symbol,fmt(second)];
  const ready = f.combined;
  f.partials.forEach((p,i) => {
    const last = ready && i===f.partials.length-1;
    html += paperRow(p,last ? '+' : '','part'+(last ? ' lined' : ''));
  });
  if (f.partials.length) label.push('Partial products',f.partials.map(fmt).join(', '));
  if (f.kind==='result') {
    html += paperRow(result,result<0 ? '−' : '','total');
    label.push('equals',signed(result));
  } else if (!f.lower) html += '<div class="unknown">?</div>';
  $('paper').innerHTML = '<div class="sum" role="img" aria-label="'+label.join(' ')+'">'+html+'</div>';
}

// Large products need more than a single stack of rods. Arrange these in
// groups of ten with a wider gap between the groups.
function picture(k,pile) {
  if (pile.length<=10) return draw(k,pile);
  const w=[1.45,10.45,10.45,14.5][k], h=[1.32,1.32,10.32,13.2][k];
  const rod = k===1;
  const groups = Math.ceil(pile.length/10);
  const cols = rod ? groups : 5;
  const rows = rod ? 10 : Math.ceil(pile.length/cols);
  const dx = w*1.17, dy = h*1.20, gap = rod ? 0 : h*.36;
  const vw = dx*cols, vh = dy*rows+gap*Math.floor((rows-1)/2);
  return '<svg aria-hidden="true" viewBox="0 0 '+vw+' '+vh+'">'+pile.map((origin,i) => {
    const col = rod ? Math.floor(i/10) : i%cols, row = rod ? i%10 : Math.floor(i/cols);
    const x = col*dx+(dx-w)/2, y = row*dy+(dy-h)/2+gap*Math.floor(row/2)+h-(k<2 ? 1 : 10);
    return '<g transform="translate('+x+' '+y+')">'+block(k,origin)+'</g>';
  }).join('')+'</svg>';
}
function productBoard(f,moving) {
  let source;
  if (moving && f.kind==='carry') {
    source = $('column'+(f.k-1))?.querySelector('svg > g:last-child .solid')?.getBoundingClientRect();
  }
  $('board').innerHTML = descending.map(k => {
    const pile = f.piles[k], active = k===f.k;
    const label = countName(pile.length,k);
    return '<div class="tile'+(active ? ' focused' : '')+'" style="color:'+inks[k]+'" id="column'+k+
      '" role="img" aria-label="'+label+'"><b>'+names[k]+'</b><strong>'+pile.length+'</strong>'+
      picture(k,pile)+'</div>';
  }).join('');
  if (!moving || f.k<0 || !f.amount) return;
  const tile = $('column'+f.k);
  const pieces = Array.from(tile.querySelectorAll('.solid')).slice(-f.amount);
  pieces.forEach((p,i) => {
    if (source) movePiece(p,source,true);
    else p.animate([{opacity:0,transform:'translateY(-8%)'},{opacity:1,transform:'none'}],
      {duration:310,delay:Math.min(i*45,500),fill:'backwards'});
  });
}
function display(forward=false) {
  const {index,frames,op} = model, f = frames[index];
  const moving=forward && !matchMedia('(prefers-reduced-motion: reduce)').matches &&
    typeof Element.prototype.animate==='function';
  const bounds=moving && op!=='multiply' ? positionsOf($('board')) : null;
  $('desk').classList.toggle('sets',op!=='multiply');
  $('desk').classList.toggle('two',!!f.lower);
  $('line').textContent = f.line;
  $('note').textContent = f.note;
  $('counter').textContent = 'Step '+(index+1)+' of '+frames.length;
  controls();
  paper(f);
  if (op==='multiply') productBoard(f,moving);
  else {
    $('board').innerHTML=groupColumns(f,op);
    if (bounds) moveGroups($('board'),bounds,frames[index-1],f);
  }
}
function edited() {
  return $('a').valueAsNumber!==model.a || $('b').valueAsNumber!==model.b;
}
function controls() {
  const pending=edited(), last=!pending && model.index===model.frames.length-1;
  $('back').disabled = $('restart').disabled = pending || model.index===0;
  $('next').disabled = last;
  $('play').textContent = timer ? 'Pause' : last ? 'Replay' : 'Play';
}
function pause() {
  clearInterval(timer);
  timer = null;
  controls();
}
function go(position,playing=false) {
  const forward = position===model.index+1;
  model.index = position;
  if (!playing || position===model.frames.length-1) pause();
  display(forward);
}
function choose(op) {
  if (model) pause();
  if (!sessions.has(op)) sessions.set(op,calculation(op,...operations[op].example));
  model = sessions.get(op);
  buttons.forEach(b => b.setAttribute('aria-pressed',b.dataset.op===op));
  $('symbol').textContent = operations[op].symbol;
  $('practice').href = '../place-value/practice.html?topic='+op;
  $('error').hidden = true;
  $('a').value = model.a;
  $('b').value = model.b;
  if (location.protocol==='http:' || location.protocol==='https:') {
    const url=new URL(location.href);
    url.searchParams.set('op',op);
    url.searchParams.set('a',model.a);
    url.searchParams.set('b',model.b);
    history.replaceState(null,'',url);
  }
  display();
}
function loadProblem(a,b) {
  pause();
  try {
    sessions.set(model.op,calculation(model.op,a,b));
    choose(model.op);
    return true;
  } catch (e) {
    if (!(e instanceof RangeError)) throw e;
    $('error').textContent = e.message;
    $('error').hidden = false;
    return false;
  }
}
function readyToStep() {
  return !edited() || ($('numbers').reportValidity() && loadProblem($('a').valueAsNumber,$('b').valueAsNumber));
}
buttons.forEach(b => b.onclick = () => choose(b.dataset.op));
$('numbers').onsubmit = e => {e.preventDefault(); loadProblem($('a').valueAsNumber,$('b').valueAsNumber);};
$('numbers').oninput = () => { pause(); $('error').hidden = true; };
$('random').onclick = () => loadProblem(...randomPair(model.op));
$('back').onclick = () => go(model.index-1);
$('next').onclick = () => { if (readyToStep()) go(model.index+1); };
$('restart').onclick = () => go(0);
$('play').onclick = () => {
  if (timer) { pause(); return; }
  if (!readyToStep()) return;
  if (model.index===model.frames.length-1) go(0);
  timer = setInterval(() => go(model.index+1,true),2700);
  go(model.index+1,true);
};
choose(Object.hasOwn(operations,settings.get('op')) ? settings.get('op') : 'add');
if (settings.has('a') && settings.has('b') && ['a','b'].every(k => /^\d{1,4}$/.test(settings.get(k))))
  loadProblem(Number(settings.get('a')),Number(settings.get('b')));
