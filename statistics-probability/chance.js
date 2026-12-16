// H1, H2, H3, T1, T2, T3 in row order. Each trial uses two independent choices.
const pairs = ['H1', 'H2', 'H3', 'T1', 'T2', 'T3'];
const trial = () => 3 * Math.floor(Math.random() * 2) + Math.floor(Math.random() * 3);
const coin = i => i < 3 ? 'Heads' : 'Tails';
const spin = i => i % 3 + 1;
const count = n => n.toLocaleString('en-IE');
const eventMembers = mask => pairs.filter((_, i) => mask & (1 << i));
const decimal = x => String(+x.toFixed(3));

// The pointer stays at the top. Each rotation puts the centre of one sector under it.
function apparatus(i) {
  return `<svg class="ch-kit" aria-hidden="true" viewBox="0 0 135 70">
    <g fill="#f2d189" stroke="#88581c" stroke-width="1.5">
      <circle cx="27" cy="38" r="24"/><circle fill="#ffedbf" cx="27" cy="35" r="24"/>
      <circle cx="27" cy="35" r="19" fill="none" stroke-dasharray="2 2"/>
    </g>
    <g transform="rotate(${-120*(i%3)} 101 37)" stroke="var(--teal)" stroke-width="1.3" stroke-linejoin="round">
      <path d="M101 37 L75.019 22 A30 30 0 0 1 126.981 22Z" fill="#c2e9e4"/>
      <path d="M101 37 L126.981 22 A30 30 0 0 1 101 67Z" fill="#ecf7f6"/>
      <path d="M101 37 L101 67 A30 30 0 0 1 75.019 22Z" fill="#dbeaf6"/>
    </g>
    <g text-anchor="middle" fill="var(--ink)" font-size="16" font-weight="700">
      <text x="27" y="42" font-size="21">${pairs[i][0]}</text>
      <text x="101" y="26">${spin(i)}</text>
      <text x="116" y="52">${spin(i+1)}</text>
      <text x="86" y="52">${spin(i+2)}</text>
    </g>
    <path d="M95 0h12l-6 13Z" fill="var(--ink)"/><circle cx="101" cy="37" r="3" fill="var(--ink)"/>
  </svg>`;
}

function tree() {
  const branch = (x1,y1,x2,y2,id) =>
    `<path data-branch="${id}" d="M${x1} ${y1} L${x2} ${y2}" stroke-linecap="round"/>`;
  return `<div class="ch-tree">
    <svg viewBox="0 0 354 300" aria-hidden="true">
      ${branch(12,150,106,75,'H')}${branch(12,150,106,225,'T')}
      ${pairs.map((p,i) => branch(106, i < 3 ? 75 : 225, 294, 25 + i*50,p)).join('')}
      <circle cx="12" cy="150" r="6" fill="var(--ink)"/>
      ${['H','T'].map((h,i) => `<g data-node="${h}">
        <circle cx="106" cy="${75 + i*150}" r="22"/><text x="106" y="${82+i*150}">${h}</text>
      </g>`).join('')}
      ${pairs.map((p,i) => `<g data-node="${p}">
        <circle cx="244" cy="${25+i*50-13.3*(spin(i)-2)}" r="15"/>
        <text x="244" y="${31+i*50-13.3*(spin(i)-2)}">${spin(i)}</text>
      </g>`).join('')}
    </svg>
    ${pairs.map((p,i) => `<button data-pair="${i}" style="top:${(i+.5)*100/6}%"></button>`).join('')}
  </div>`;
}

export function spaces(root, ui) {
  root.innerHTML = `<div class="ch-lesson">
    <div class="ch-intro"><span data-kit>${apparatus(1)}</span>
      <p>Toss a fair coin. Spin a fair spinner with three equal sections. The spin is independent of the toss. <strong>H2</strong> means heads, then 2. Tap a + in the tree or table to add another pair.</p>
    </div>
    <div class="ch-grid ch-first">
      <section><h2>Tree diagram</h2>${tree()}</section>
      <section><h2>Two-way table</h2>
        <table class="ch-table" aria-label="Coin result by spinner number">
          <thead><tr><th scope="col">Coin</th><th scope="col">1</th><th scope="col">2</th><th scope="col">3</th></tr></thead>
          <tbody>${['H','T'].map((h,j) => `<tr><th scope="row">${h}</th>
            ${[0,1,2].map(k=>`<td><button data-pair="${3*j+k}"></button></td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
        <div class="actions"><button type="button" class="primary" data-roll>Run one trial</button>
          <button type="button" data-all>List all pairs</button></div>
        <p class="ch-result" role="status"></p>
        <p class="ch-summary"></p>
      </section>
    </div>
    <section class="panel ch-lunch">
      <h2>How many different lunches?</h2>
      <p>Choose one bread (roll or wrap) and one filling (egg, cheese or chicken). Every combination is available.</p>
      <label class="ch-drink"><input type="checkbox"> Include one drink (water or milk) with every lunch.</label>
      <form class="actions"><label>Number of lunches <input type="number" min="0" step="1" inputmode="numeric" required></label>
        <button class="primary" type="submit">Check</button></form>
      <p role="status"></p>
    </section>
  </div>`;
  const q = s => root.querySelector(s);
  const known = new Set();
  function add(i, rolled=false) {
    const seen = known.has(i);
    known.add(i);
    q('[data-kit]').innerHTML = apparatus(i);
    for(const node of root.querySelectorAll('[data-branch], [data-node]')) {
      const id = node.dataset.branch || node.dataset.node;
      node.classList.toggle('ch-active',pairs[i].startsWith(id));
    }
    for(const button of root.querySelectorAll('[data-pair]')) {
      const j = +button.dataset.pair;
      button.dataset.filled = String(known.has(j));
      button.setAttribute('aria-pressed',String(i===j));
      button.setAttribute('aria-label',`${known.has(j)?'Trace':'Add'} ${coin(j)} then ${spin(j)}`);
      button.textContent = known.has(j) ? pairs[j] : '+';
    }
    q('.ch-result').textContent = `${coin(i)}, then ${spin(i)} → ${pairs[i]}.` +
      (rolled && seen ? ' A repeat adds no new pair.' : '');
    q('.ch-summary').textContent = known.size === 6
      ? 'The sample space contains all possible outcomes. Three branches for each coin result give 2 × 3 = 6 outcomes.'
      : `${known.size} distinct ${known.size===1?'pair':'pairs'} listed. What is missing?`;
  }
  for(const button of root.querySelectorAll('[data-pair]')) {
    button.onclick = () => add(+button.dataset.pair);
  }
  q('[data-roll]').onclick = () => add(trial(),true);
  q('[data-all]').onclick = () => {pairs.forEach((_,i)=>known.add(i)); add(1)};
  add(1);

  const drinks = q('.ch-drink input'), input = q('input[type=number]'), feedback = q('.ch-lunch [role=status]');
  drinks.onchange = () => {input.value = ''; feedback.textContent = ''};
  input.oninput = () => feedback.textContent = '';
  q('form').onsubmit = e => {
    e.preventDefault();
    const d = drinks.checked;
    feedback.textContent = +input.value === (d?12:6)
      ? d ? 'Correct. Each of the six sandwiches can go with either drink. 2 × 3 × 2 = 12 lunches.'
          : 'Correct. Three fillings for each of two breads gives 2 × 3 = 6 lunches. Now include a drink.'
      : d ? 'How many sandwiches can you make? For each one, count both drink choices.'
          : 'List the three rolls first. How many wraps can you make as well?';
  };
}

const events = [
  {name:'Heads or a 3', mask:39, why:'H3 meets both conditions and counts once. T3 also counts because the spinner shows 3.'},
  {name:'Heads and a 3', mask:4, why:'Only H3 meets both conditions in the same trial.'},
  {name:'Spin a 4', mask:0, why:'The spinner has no 4. The event is impossible.'},
  {name:'Spin less than 4', mask:63, why:'Every section shows a number below 4. The event is certain.'},
  {name:'My own event', mask:null, why:'An event is a set of outcomes. Describe the rule for your set.'}
];

function ratio(k) {
  const fraction = (n,d) => `<span class="ch-fraction"><span>${n}</span><span>${d}</span></span>`;
  const reduced = ['0', '',fraction(1,3),fraction(1,2),fraction(2,3),'','1'][k];
  return `<span aria-hidden="true">${fraction(k,6)}${reduced ? ' = '+reduced : ''}
    ${k%3 ? ' ≈ '+decimal(k/6) : k===3 ? ' = 0.5' : ''}</span>`;
}

export function chance(root, ui) {
  root.innerHTML = `<div class="ch-lesson">
    <div class="ch-intro"><span data-kit>${apparatus(1)}</span><p>Toss a fair coin and independently spin a fair spinner numbered 1, 2 and 3. All six pairs are equally likely. <strong>Mark every pair that makes the event happen.</strong></p></div>
    <div class="seg ch-events" role="group" aria-label="Choose an event">
      ${events.map((event,i)=>`<button data-event="${i}">${event.name}</button>`).join('')}
    </div>
    <div class="ch-grid ch-predict">
      <section><h2>Which pairs count?</h2>
        <div class="ch-choices">${pairs.map((p,i)=>`<button data-choice="${i}">${p}</button>`).join('')}</div>
        <div class="actions"><button class="primary" data-check>Check pairs</button><button data-answer>Show me</button></div>
      </section>
      <section><h2>Probability of your selection</h2>
        <p>Pairs marked ÷ total number of pairs</p>
        <div class="ch-ratio"></div>
        <div class="ch-scale" aria-hidden="true">
          <div class="ch-rail"><i></i></div>
          <div class="ch-marks"><span>0<br>Impossible</span><span>0.5<br>Even chance</span><span>1<br>Certain</span></div>
        </div>
      </section>
    </div>
    <p class="ch-feedback" role="status"></p>
    <section class="panel ch-run">
      <h2>Test your prediction</h2>
      <div class="actions">
        ${[1,10,100,1000].map(n=>`<button data-run="${n}">Run ${count(n)}</button>`).join('')}
        <button data-clear>Clear trials</button>
      </div>
      <div class="ch-stat" role="status"></div>
      <div class="ch-plot" hidden>
        <div class="ch-key"><span>Relative frequency</span><span>Probability</span></div>
        <div class="ch-chart" role="img"></div>
        <div class="ch-axis">Number of trials</div>
      </div>
      <p class="ch-compare"></p>
    </section>
    <section class="ch-reflect">
      <h2>Check your reasoning</h2>
      <p>Does the estimate have to get closer to the probability after every trial?</p>
      <div class="actions"><button data-reason="yes">Yes</button><button data-reason="no">No</button></div>
      <p role="status"></p>
      <p>Tomorrow it might rain or stay dry. Do those two possibilities alone give rain a probability of 0.5?</p>
      <div class="actions"><button data-rain="yes">Yes</button><button data-rain="no">No</button></div>
      <p role="status" data-weather></p>
    </section>
  </div>`;
  const q = s => root.querySelector(s), all = s => root.querySelectorAll(s);
  const note = q('.ch-feedback');
  let event, mask, n, hits, points, last;

  function clearTrials() {
    n = hits = 0;
    q('[data-kit]').innerHTML = apparatus(1);
    points = [];
    q('.ch-plot').hidden = true;
    q('.ch-stat').textContent = 'Each trial is a fresh toss and spin. A matching pair counts as one success.';
    q('.ch-compare').textContent = '';
    q('[data-clear]').disabled = true;
  }
  function select(maskToUse) {
    mask = maskToUse;
    for(const btn of all('[data-choice]')) btn.setAttribute('aria-pressed',String(!!(mask & (1 << +btn.dataset.choice))));
    const k = eventMembers(mask).length;
    const label = `${k} of 6 outcomes selected. Probability ${k}/6.`;
    q('.ch-ratio').innerHTML = ratio(k);
    q('.ch-ratio').setAttribute('role','img');
    q('.ch-ratio').setAttribute('aria-label',label);
    q('.ch-rail i').style.left = k*100/6 + '%';
    note.classList.remove('ch-try');
    note.textContent = event.mask === null ? 'Choose any set of pairs. Changing the set starts a fresh experiment.' : '';
    clearTrials();
  }
  function choose(i) {
    if(event === events[i]) return;
    event = events[i];
    for(const btn of all('[data-event]')) btn.setAttribute('aria-pressed',String(+btn.dataset.event===i));
    q('[data-answer]').hidden = event.mask === null;
    select(0);
  }
  function check(reveal=false) {
    const ok = event.mask === null || mask === event.mask;
    note.classList.toggle('ch-try', !ok);
    if(ok) {
      note.textContent = (event.mask === null || reveal ? '' : 'Correct. ') + event.why;
    } else {
      const extra = eventMembers(mask & ~event.mask)[0];
      note.textContent = extra
        ? `Check ${extra}. It gives ${extra[0]==='H'?'heads':'tails'} and a ${extra[1]}. Does that fit “${event.name}”?`
        : ['Look at both rows. “Or” means either condition or both.',
           'Find the heads row and the 3 column. Where do they meet?',
           '', 'What number is in each of the three spinner sections?'][events.indexOf(event)];
    }
    return ok;
  }
  for(const btn of all('[data-event]')) btn.onclick = () => choose(+btn.dataset.event);
  for(const btn of all('[data-choice]')) btn.onclick = () => select(mask ^ (1 << +btn.dataset.choice));
  q('[data-check]').onclick = () => check();
  q('[data-answer]').onclick = () => {if(mask !== event.mask) select(event.mask); check(true)};
  q('[data-clear]').onclick = clearTrials;
  choose(0);

  function run(amount) {
    if(!check()) { note.scrollIntoView({block:'nearest'}); return; }
    for(let i=0;i<amount;i++) {
      last = trial();
      n++;
      if(mask & (1 << last)) hits++;
      points.push(hits/n);
    }
    const p = eventMembers(mask).length/6, f = hits/n;
    q('[data-kit]').innerHTML = apparatus(last);
    q('[data-clear]').disabled = false;
    q('.ch-stat').innerHTML = `<span>Last pair <strong>${pairs[last]} · ${mask & (1 << last)?'match':'miss'}</strong></span>
      <span>Successes / trials <strong>${count(hits)} / ${count(n)}</strong></span>
      <span>Relative frequency <strong>${decimal(f)}</strong></span>
      <span>Probability <strong>${decimal(p)}</strong></span>`;
    q('.ch-plot').hidden = false;
    // Keep the first and final observation and thin the trace on very long runs.
    const max = Math.max(10,n), step = Math.ceil(n/1200);
    const xy = j => `${(600*(j+1)/max).toFixed(2)},${(160*(1-points[j])).toFixed(2)}`;
    const path = [];
    for(let j=0;j<n-1;j+=step) path.push(xy(j));
    path.push(xy(n-1));
    const graph = q('.ch-chart');
    graph.setAttribute('aria-label',`Relative frequency after ${count(n)} trials is ${decimal(f)}. The dashed line marks probability ${decimal(p)}.`);
    graph.innerHTML = `<svg viewBox="0 0 600 160" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 80H600" stroke="var(--line)"/>
      <path d="M0 ${160*(1-p)}H600" stroke="var(--teal)" stroke-width="2.5" stroke-dasharray="7 5"/>
      <polyline points="${path.join(' ')}" fill="none" stroke="var(--blue)" stroke-width="2" stroke-linejoin="round"/>
      </svg><i style="left:${100*n/max}%;top:${100*(1-f)}%"></i>
      <span class="ch-y" style="top:0">1</span><span class="ch-y" style="top:50%">0.5</span><span class="ch-y" style="top:100%">0</span>
      ${[0, Math.floor(max/2),max].map(k=>`<span class="ch-x" style="left:${100*k/max}%">${count(k)}</span>`).join('')}`;
    q('.ch-compare').textContent = p===0 || p===1
      ? 'The lines coincide. Every trial gives the same answer to whether this event happened.'
      : 'Run more trials. Relative frequency usually settles near the probability, but it can move further away on the next trial. Values are rounded to three decimal places where needed.';
  }
  for(const btn of all('[data-run]')) btn.onclick = () => run(+btn.dataset.run);
  for(const btn of all('[data-rain]')) btn.onclick = () => {
    q('[data-weather]').textContent = (btn.dataset.rain==='no'?'Correct. ':'Think about a very dry place. ') +
      'Two possible outcomes need not be equally likely. A forecast of 0.8 puts rain above an even chance on the scale.';
  };
  for(const btn of all('[data-reason]')) btn.onclick = () => {
    q('.ch-reflect [role=status]').textContent = (btn.dataset.reason==='no'?'Correct. ':'Try this example. ') +
      'For heads or a 3, two successes in three trials gives exactly 2/3. The next trial gives either 2/4 or 3/4. Both are further away.';
  };
}
