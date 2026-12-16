import {times, modes} from './data.js';

const add = a => a.reduce((x,y)=>x+y,0);
const format = x => String(+x.toFixed(2));
const metrics = ['Mean','Median','Mode','Range'];
function measure(values){
  const n=values.length;
  const counts=values.map(t=>values.filter(x=>x===t).length);
  return [add(values)/n,(values[n/2-1]+values[n/2])/2,values[counts.indexOf(Math.max(...counts))],values[n-1]-values[0]];
}
function grouped(root){
  const $=s=>root.querySelector(s);
  function show(width){
    const rows=Array.from({length:30/width},(_,i)=>{
      const lo=i*width,hi=lo+width,mid=(lo+hi)/2;
      const n=times.filter(t=>t>=lo&&t<hi).length;
      return [lo,hi,n,mid,n*mid];
    });
    const total=add(rows.map(r=>r[4]));
    root.querySelectorAll('[data-width]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.width===width));
    $('tbody').innerHTML=rows.map(([lo,hi,n,mid,val])=>`<tr><th scope="row">[${lo}, ${hi})</th><td>${n}</td><td>${mid}</td><td>${val}</td></tr>`).join('');
    $('tfoot').innerHTML=`<tr><th scope="row">Total</th><td>12</td><td></td><td>${total}</td></tr>`;
    $('input').value='';
    $('.notice').textContent='';
    $('form').onsubmit=e=>{
      e.preventDefault();
      const guess=$('input').valueAsNumber;
      const estimate=total/times.length;
      $('.notice').textContent=Math.abs(guess-estimate)<.005
        ?`Yes. ${total} ÷ 12 ${width===10?'≈':'='} ${format(estimate)} min. ${width===10?'Try five-minute intervals. Will the estimate get closer to 15?':'The estimate is now 1.25 minutes above 15. Each 15 became 17.5 in the new groups. Narrower classes can still give a worse estimate.'}`
        :guess===15?'15 is the exact mean. Suppose the only information you have is the grouped table. Use each midpoint in place of the times in its interval.':
        `Use the total of the products, ${total}. Divide by the number of journeys, 12. Round only at the end.`;
    };
  }
  root.querySelectorAll('[data-width]').forEach(b=>b.onclick=()=>show(+b.dataset.width));
  show(10);
}

export function summary(root){
  root.className='st-summary';
  const start=measure(times);
  root.innerHTML=`
  <p>One journey takes <strong>52 minutes instead of 28</strong>. Before you change it, predict which measures will change.</p>
  <div class="st-list" aria-label="Ordered times in minutes"></div>
  <div class="panel st-controls">
    <div class="actions">
      <label for="st-delay">Longest journey</label>
      <output for="st-delay" id="st-last"></output>
      <button data-last="28">Original 28</button><button class="primary" data-last="52">Change to 52</button>
    </div>
    <input type="range" min="28" max="60" step="1" value="28" id="st-delay" aria-label="Longest journey in minutes">
    <div class="st-axis"><span>28 min</span><span>60 min</span></div>
  </div>
  <p>Select a measure to see how it works. All times are in minutes.</p>
  <div class="st-measures">${metrics.map((m,i)=>`<button data-index="${i}" aria-pressed="false">${m}<strong></strong><small></small></button>`).join('')}</div>
  <div class="notice" role="status" id="st-how"></div>
  <h2>Which would you report?</h2>
  <p>You want a typical time that stays steady even if one long journey gets much longer. Which of these two would you choose?</p>
  <div class="actions"><button data-reason="0">Mean</button><button data-reason="1">Median</button></div>
  <p class="notice" id="st-why" role="status"></p>
  <details class="st-hl"><summary>Higher Level · Estimate the grouped mean</summary>
    <p>Use the <strong>original 12 journeys</strong>. Each time is replaced by the midpoint of its group. The interval [10, 20) includes 10 and stops just before 20.</p>
    <div class="seg" role="group" aria-label="Interval width"><button data-width="10">10 minutes</button><button data-width="5">5 minutes</button></div>
    <div class="scroll"><table><thead><tr><th>Minutes</th><th>Frequency</th><th>Midpoint</th><th>Product</th></tr></thead><tbody></tbody><tfoot></tfoot></table></div>
    <form class="actions"><label for="st-estimate">Estimated mean in minutes (2 d.p.)</label><input id="st-estimate" type="number" step="any" min="0" required inputmode="decimal"><button class="primary">Check estimate</button></form>
    <p class="notice" role="status"></p>
  </details>`;
  const $=s=>root.querySelector(s);
  let index=0;
  function refresh(){
    const last=+$('#st-delay').value;
    const values=[...times.slice(0,-1),last];
    const stats=measure(values);
    $('#st-last').value=last+' min';
    $('.st-list').innerHTML=values.map((t,i)=>{
      const chosen=[true,i===5||i===6,t===stats[2],i===0||i===11][index];
      return `<span class="${chosen?'selected':''} ${i===11?'last':''}">${t}</span>`;
    }).join('');
    root.querySelectorAll('[data-index]').forEach((btn,i)=>{
      btn.setAttribute('aria-pressed',index===i);
      btn.querySelector('strong').textContent=format(stats[i]);
      const change=stats[i]-start[i];
      btn.querySelector('small').textContent=last===28?'Original':change?'+'+format(change)+' min':'No change';
    });
    const mean=stats[0];
    $('#st-how').textContent=[
      `Mean · ${add(values)} ÷ 12 ${Number.isInteger(mean*100)?'=':'≈'} ${format(mean)} min. ${last===28?'Share the total journey time equally among all 12 pupils.':`The extra ${last-28} minutes are shared across all 12 journeys.`}`,
      'Median · (15 + 15) ÷ 2 = 15 min. The sixth and seventh times stay in the middle.',
      'Mode · 15 min occurs three times. No other time appears as often.',
      `Range · ${last} − 5 = ${last-5} min. Every minute of delay adds one minute to the range.`
    ][index];
  }
  $('#st-delay').oninput=refresh;
  root.querySelectorAll('[data-last]').forEach(b=>b.onclick=()=>{$('#st-delay').value=b.dataset.last;refresh()});
  root.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>{index=+b.dataset.index;refresh()});
  root.querySelectorAll('[data-reason]').forEach(b=>b.onclick=()=>{
    $('#st-why').textContent=+b.dataset.reason?'Yes. The longest time stays at the end, so neither middle value moves. The median is still 15 minutes.':'Try changing 28 to 52. The mean includes every extra minute. Which measure depends only on the two middle positions?';
  });
  grouped($('.st-hl'));
  refresh();
}

export function claims(root){
  const $=s=>root.querySelector(s);
  root.className='st-claims';
  root.innerHTML=`
    <p>A school paper says <strong>“Three times as many pupils walk as take the bus.”</strong> Does its chart tell the whole story?</p>
    <div class="panel">
      <div class="st-heading"><h2>Walking and taking the bus</h2>
      <div class="seg" role="group" aria-label="Start of vertical scale"><button data-start="3.5">Start at 3.5</button><button data-start="0">Start at zero</button></div></div>
      <div id="st-chart"></div>
      <p class="muted">Two of the four travel methods in a sample of 12. The other pupils came by car (2) or bicycle (1).</p>
    </div>
    <h2>Check the headline</h2>
    <p>How many more pupils walked than took the bus?</p>
    <div class="actions">${[1,2,3].map(n=>`<button data-diff="${n}">${n} more</button>`).join('')}</div>
    <p class="notice" id="st-count" role="status"></p>
    <h2>Choose a headline you can defend</h2>
    <div class="st-picks">
      <button>Most of the 12 pupils walked to school.</button>
      <button>Walking was the most common way to travel in this sample.</button>
      <button>Five out of every twelve pupils in the school walk.</button>
    </div>
    <p class="notice" id="st-verdict" role="status"></p>
    <details><summary>Write your own conclusion</summary><p>Finish both sentences on paper. “Of the 12 pupils we asked, …” and “We cannot tell whether …”. Ask a partner to check the number and the group it describes.</p>
      <details><summary>Compare your reasoning</summary><p>Of the 12 pupils we asked, five walked and four came by bus. These responses alone cannot tell us whether the other 48 pupils in the school travel in the same proportions.</p></details>
    </details>`;
  function draw(start){
    root.querySelectorAll('[data-start]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.start===start));
    const y=n=>232-(n-start)*178/(5-start);
    const ticks=start?[3.5,4,4.5,5]:[0,1,2,3,4,5];
    $('#st-chart').innerHTML=`<svg viewBox="0 0 480 272" role="img" aria-label="Pupils. Walk 5, bus 4. The scale starts at ${start}.">
      <text x="12" y="21" font-weight="600">Pupils</text>
      ${ticks.map(t=>`<path d="M56 ${y(t)}H462" stroke="#bccbc9"/><text x="44" y="${y(t)+5}" text-anchor="end">${t}</text>`).join('')}
      ${['Walk','Bus'].map((m,i)=>`<rect x="${98+200*i}" y="${y(modes[m])}" width="115" height="${232-y(modes[m])}" fill="${i?'var(--blue)':'var(--teal)'}"/><g text-anchor="middle" font-weight="650"><text x="${155+200*i}" y="${y(modes[m])-9}">${modes[m]}</text><text x="${155+200*i}" y="256">${m}</text></g>`).join('')}
      <path d="M56 52V232H462" stroke="var(--ink)" stroke-width="1.5" fill="none"/></svg>
      <p role="status">${start?'Read the first number on the vertical scale. Now try starting at zero.':'The numbers are unchanged. The full bars show a ratio of 5 to 4. Starting at 3.5 left visible heights of 1.5 and 0.5, a ratio of 3 to 1.'}</p>`;
  }
  root.querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>draw(+b.dataset.start));
  root.querySelectorAll('[data-diff]').forEach(b=>b.onclick=()=>{
    $('#st-count').textContent=b.dataset.diff==='1'?'Exactly. 5 − 4 = 1. One extra walker makes the count 25% higher than the bus count.':'Read the two counts above the bars and subtract the smaller from the larger. Check again with a zero baseline.';
  });
  root.querySelectorAll('.st-picks button').forEach((b,i)=>b.onclick=()=>{
    $('#st-verdict').textContent=[
      'Five is the largest group. A majority of 12 needs at least seven. Which headline only claims the largest group?',
      'Yes. Five is greater than four, two and one. The words “in this sample” make clear which pupils the claim describes.',
      'We asked 12 of the 60 pupils. Can you limit the claim to the group we actually asked?'
    ][i];
  });
  draw(3.5);
}
