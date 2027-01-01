import { mountChecks } from './checks.js';

const $ = s => document.querySelector(s);
const t = (...variants) => variants[$('#wording').selectedIndex];
const put = (sel, value) => { $(sel).textContent = value; };
const model = {
  try: { n: 30, rows: 5, choices: [30, 31] },
  teach: { n: 31, rows: 5, choices: [31, 35] }
};
let stage, step = 0;

// The worked example follows the book. Each step uses the same counters as Try it.
const examples = [
  { n:12, rows:3, title:() => 'What can you make with 12 counters?',
    task:() => t('Use all 12. Make equal rows. Each side needs at least two counters. What do you have to find?',
      'Make a rectangle with all 12 counters. Each side needs at least two counters. How many different rectangles can you make?',
      'Arrange all 12 counters in a rectangle, with at least two on each side. How many different arrangements are possible?',
      'How many distinct rectangles can you form using all 12 counters, with at least two counters along each side?'),
    cue:() => 'Try it with counters or on squared paper first. Count a turn only once.',
    prompt:'What must stay the same when I move the counters?',
    hint:'I still need all 12. Look for another way to share them equally between rows.' },
  { n:12, rows:2, title:() => 'Is this a new rectangle?',
    task:() => t('I had three rows of four. Now I have two rows of six. I still have 12 counters.',
      'I started with three rows of four. I can also make two rows of six. Both use all 12 counters.',
      'Three rows of four and two rows of six both use all 12 counters.',
      'Both arrangements use 12 counters. The dimensions change from three by four to two by six.'),
    cue:() => 'Turn the page. Would six rows of two give me another rectangle?',
    prompt:'What does it mean for two numbers to be a factor pair?',
    hint:'Two whole numbers make a factor pair of 12 if multiplying them gives 12. Turning a rectangle swaps the order of its sides.' },
  { n:13, rows:3, title:() => 'What if I add one?',
    task:() => t('I have 13. I try two rows. One is left over. I try three rows. One is still left over.',
      'With 13 counters, both two rows and three rows leave one counter over.',
      'Dividing 13 into two or three rows leaves one counter over each time.',
      'Dividing 13 by either 2 or 3 leaves a remainder of 1.'),
    cue:() => 'Why can I stop here? Imagine the smallest rectangle with both sides at least four.',
    prompt:'Can I rule out every other possibility?',
    hint:'Four rows of four would need 16. The shorter side has to be 2 or 3 and neither works. Only 1 and 13 divide 13 exactly. That makes 13 prime.' },
  { n:15, rows:3, title:() => 'Can an odd number work?',
    task:() => t('I try 15 counters. They fit in three rows of five. I have none left over.',
      'I can make three rows of five with 15 counters. This time every counter fits.',
      'Fifteen counters fill three rows of five exactly.',
      'The odd number 15 has a factor pair of 3 and 5, so all 15 counters fit.'),
    cue:() => 'Both 13 and 15 are odd. What makes them different?',
    prompt:'How could you use 15 to challenge the claim that every odd number is prime?',
    hint:'Three rows of five show that 15 has factors besides 1 and 15. One example like this is enough to disprove a claim about every odd number.' }
];

const challenges = {
  try:{
    title:() => 'Would you take 30 counters or 31?',
    task:() => t('Make as many different rectangles as you can. Use every counter. Make at least two rows. Put at least two in each row. Count a turn once. Squares count.',
      'Make as many different rectangles as you can. Use every counter, with at least two rows and two columns. Include squares. Count a turned rectangle only once.',
      'Find all rectangles using every counter. Each side needs at least two. Include squares and count rotations once.',
      'Maximise the number of distinct rectangles using all the counters, with at least two along each side. Include squares and count rotations only once.'),
    cue:() => '', prompt:'How do you know you’ve found them all?',
    hint:'If both sides were at least 6 counters long, how many counters would you need? What does that tell you about the shorter side?'
  },
  teach:{
    title:() => '“31 won’t work because it’s odd.”',
    task:() => t('A first year says this. Try 35. What could you ask to help them check their reason?',
      'A first year says this. Try 35 counters. What question could help them think again?',
      'Test this claim with 35 counters. What question would help a first year reconsider the reason?',
      'A first year gives this explanation. Use 35 counters to construct a question that challenges the reasoning.'),
    cue:() => 'Use every counter. Make at least two rows and two columns.',
    prompt:'Can a correct answer have a faulty reason?',
    hint:'“What do 31 and 35 have in common? What can you do with 35 that you couldn’t do with 31?” Ask your partner to improve the original explanation.'
  }
};

const dots = Array.from({length:35}, () => {
  const d = document.createElement('span');
  d.className = 'dot';
  $('#array').append(d);
  return d;
});
function active() { return stage === 'show' ? examples[step] : model[stage]; }
function draw() {
  const area = $('#array');
  if (!area.clientWidth || !active()) return;
  const {n, rows} = active();
  const across = Math.floor(n / rows), left = n % rows;
  const stride = Math.min(60, (area.clientWidth-4)/(across+(left ? 1.38 : 0)), (area.clientHeight-5)/rows);
  const width = (across - 1 + (left ? 1.38 : 0)) * stride;
  dots.forEach((dot,i) => {
    dot.hidden = i>=n;
    if (dot.hidden) return;
    const extra = i>=rows*across;
    const x = extra ? across+.38 : i%across;
    const y = extra ? i-rows*across : Math.floor(i/across);
    dot.classList.toggle('loose',extra);
    dot.style.width = stride*.72+'px';
    dot.style.left = area.clientWidth/2 - width/2 + x*stride+'px';
    dot.style.top = area.clientHeight/2 + (y-(rows-1)/2)*stride+'px';
  });
  const result = rows+' rows of '+across+' · '+(left ? left : 'none')+' left over';
  put('#count',result);
  area.setAttribute('aria-label',n+' counters. '+result);
}
new ResizeObserver(draw).observe($('#array'));

function arrange() {
  const state = active();
  const maximum = Math.floor(state.n/2);
  state.rows = Math.max(2,Math.min(maximum,state.rows));
  const select = $('#rows');
  if (select.options.length !== maximum-1) {
    select.replaceChildren();
    for(let i=2;i<=maximum;i++) select.add(new Option(String(i),String(i)));
  }
  select.value = String(state.rows);
  $('#less').disabled = state.rows===2;
  $('#more').disabled = state.rows===maximum;
  for (const b of $('#totals').querySelectorAll('button')) {
    b.setAttribute('aria-pressed',String(Number(b.value)===state.n));
  }
  draw();
}
$('#rows').onchange = e => { active().rows=Number(e.target.value); arrange(); };
$('#less').onclick = () => { active().rows--; arrange(); };
$('#more').onclick = () => { active().rows++; arrange(); };
function exampleBy(delta) {
  if (step+delta === examples.length) { location.hash='read'; return; }
  step = Math.max(0,step+delta);
  $('#help').open=false;
  renderModel();
  $('#question').focus({preventScroll:true});
}
$('#prev-example').onclick = () => exampleBy(-1);
$('#next-example').onclick = () => exampleBy(1);

function renderModel() {
  const showing = stage==='show';
  const page = showing ? examples[step] : challenges[stage];
  put('#question',page.title());
  put('#task',page.task());
  put('#cue',page.cue());
  put('#prompt',page.prompt);
  put('#help summary',stage==='teach' ? 'A question to try' : 'A hint');
  put('#help p',page.hint);
  $('#steps').hidden = !showing;
  $('#row-tools').hidden = showing;
  $('#totals').replaceChildren();
  if(showing) {
    put('#totals',page.n+' counters');
    put('#step-number',(step+1)+' of '+examples.length);
    $('#prev-example').disabled = step===0;
    put('#next-example', step===examples.length-1 ? 'Read →' : 'Next →');
  } else {
    for(const n of active().choices) {
      const b = document.createElement('button');
      b.value = n;
      b.textContent = n+' counters';
      b.onclick = () => { active().n = n; arrange(); };
      $('#totals').append(b);
    }
  }
  const [next,label] = {show:['read','Read'],try:['teach','Teach it'],teach:['quiz','Quiz']}[stage];
  $('#follow').href='#'+next;
  put('#follow',label+' →');
  arrange();
}

// A compact paper alternative pairs the same row counts with the notation.
function picture(n,rows) {
  const cols=Math.floor(n/rows);
  const art=Array.from({length:n},(_,i)=>{
    const extra=i>=rows*cols;
    const x=extra?cols+.35:i%cols, y=extra?i-cols*rows:Math.floor(i/cols);
    return '<circle cx="'+(6+x*12)+'" cy="'+(6+y*12)+'" r="4.3" '+(extra?'fill="none" stroke="#ab4428" stroke-width="1.5"':'fill="#225bb4"')+'/>';
  }).join('');
  return '<svg viewBox="0 0 66 36" role="img" aria-label="'+rows+' rows of '+cols+', '+n%rows+' left over">'+art+'</svg>';
}
function read() {
  put('#read-intro',t('Look at the rows. Say what each number counts.','Look at each arrangement. Say what each number counts.',
    'Read each diagram and identify the quantities.','Interpret each diagram by identifying what each number represents.'));
  const terms=[
    ['Factor',t('A number that divides a total exactly. Three is a factor of 12. Five leaves some over.',
      'A whole number that divides a total exactly. Three is a factor of 12. Five leaves a remainder.',
      'A whole number that divides exactly. Three divides 12, but five leaves a remainder.',
      'A positive integer dividing a total without remainder. Three divides 12 exactly, whereas five does not.')],
    ['Notation','The sign × means “times”. Read 3 × 4 = 12 as “three times four equals twelve”. The numbers 3 and 4 are a factor pair of 12.'],
    ['Odd','Making pairs leaves one over. Both 13 and 15 are odd.'],
    ['Prime','Exactly two positive factors, 1 and the number itself. A composite number has more than two. The number 1 is neither.'],
    ['Counterexample','One example that shows a general claim is false.']
  ];
  $('#words').innerHTML=terms.map(([name,meaning])=>'<dt>'+name+' </dt><dd>'+meaning+'</dd>').join('');
  const lines=[
    [12,3,'3 × 4 = 12','I can also make two rows of six. Turning the first rectangle gives four rows of three. It is the same rectangle.'],
    [13,3,'3 × 4 + 1 = 13','Two rows also leave one over. Four rows of four would need 16. Only 1 and 13 divide 13 exactly, so 13 is prime.'],
    [15,3,'3 × 5 = 15','Fifteen is odd, yet three rows of five fit. This counterexample rules out the claim that every odd number is prime.']
  ];
  $('#examples').innerHTML=lines.map(([n,r,eq,text])=>'<div class="example">'+picture(n,r)+'<div><div class="working">'+eq+'</div><p>'+text+'</p></div></div>').join('');
  put('#paper','On paper, draw all the rectangles for 12 with at least two rows and two columns. Explain why your list is complete.');
}

const assessment=mountChecks(t);
const tabs=[...document.querySelectorAll('.journey a')];
function route(focus=false) {
  const requested=location.hash.slice(1);
  const next=assessment.running()?'test':tabs.some(a=>a.hash==='#'+requested)?requested:'try';
  if(assessment.running() && requested!=='test') history.replaceState(null,'','#test');
  if(next!==stage) $('#help').open=false;
  stage=next;
  for(const a of tabs) {
    if(a.hash==='#'+stage) a.setAttribute('aria-current','step');
    else a.removeAttribute('aria-current');
  }
  const id={read:'reading',quiz:'practice',test:'exam'}[stage] || 'model';
  for(const section of document.querySelectorAll('main>section')) section.hidden=section.id!==id;
  // Keep the drafts in memory, but leave only the current assessment in the page.
  if(id!=='practice') $('#practice').replaceChildren();
  if(id!=='exam') $('#exam').replaceChildren();
  if(id==='model') renderModel();
  else if(stage==='read') read();
  else assessment.render(stage);
  if(focus) {
    window.scrollTo(0,0);
    $('main>section:not([hidden]) h1')?.focus({preventScroll:true});
  }
}
$('#wording').onchange=()=>{
  try {sessionStorage.setItem('counters.wording',$('#wording').value);} catch {}
  route();
};
try {
  const setting=sessionStorage.getItem('counters.wording');
  if(['0','1','2','3'].includes(setting)) $('#wording').value=setting;
} catch {}
window.addEventListener('hashchange',()=>route(true));
window.addEventListener('pageshow',e=>{ if(e.persisted) {assessment.restore();route();} });
route();
