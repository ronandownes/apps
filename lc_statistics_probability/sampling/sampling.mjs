import {makeBatch,makeSampler,interval,poll,percentBetween} from './model.mjs';
const $=id=>document.getElementById(id);
const green='#006454',blue='#24588e',amber='#9a4009',ink='#213d4a';
const fmt=(x,k=2)=>Number(x.toFixed(k)).toString();
const text=(x,y,t,c='',align='middle')=>`<text x="${x}" y="${y}" class="${c}" text-anchor="${align}">${t}</text>`;
const line=(x,y,u,v,col=ink,w=1.6,dash='none')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${col}" stroke-width="${w}" stroke-dasharray="${dash}"/>`;
const dot=(x,y,col=blue,r=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`;
const figure=(h,svg,desc,caption='')=>`<figure><svg viewBox="0 0 640 ${h}" role="img" aria-label="${desc}">${svg}</svg>${caption?`<figcaption>${caption}</figcaption>`:''}</figure>`;
const results=(...fields)=>`<div class="results">${fields.map(([name,value,c=''])=>`<div><span>${name}</span><b class="${c}">${value}</b></div>`).join('')}</div>`;
const hint=(label,content)=>`<details><summary>${label}</summary>${content}</details>`;
const think=t=>`<div class="callout">${t}</div>`;
const hand=(code,label)=>`<p><a href="../#${code}">${label} →</a></p>`;
const activity=$('activity'), follow=$('follow');
const lessons=[
  ['start','Junior Cycle','Four bottles','Can you fill four bottles equally?','Imagine pouring all the water into a jug and sharing it equally. How much will each bottle get?','jc-sp-summary.html#jc-four-bottles',33,start],
  ['means','Ordinary Level','Which mean?','Which mean do we know?','The factory filled 100,000 bottles today. A random sample of 100 contains 49,900 ml. Does that tell us the exact mean for the whole day?','lc-which-mean.html',33,means],
  ['shape','Ordinary Level','The empirical rule','Begin with the shape','Imagine the individual fills follow a normal model. The mean is 500 ml. One step on the axis is a standard deviation of 10 ml.','lc-normal-empirical-rule.html',null,shape],
  ['poll','Ordinary Level','A survey','How close is the survey?','Of 400 randomly chosen pupils, 320 bring a refillable bottle. A previous survey reported 86%. Is there evidence of a change?','lc-survey-margin.html',null,()=>survey(false)],
  ['samples','Higher Level','Sample means','What does each dot represent?','One bottle holds 484 ml. Another sample of 100 bottles averages 484 ml. Which result would surprise you more?','lc-sample-means.html',34,samples],
  ['interval','Higher Level','95% intervals','Could the mean be 500 ml?','A random sample of 100 bottles has a mean of 499 ml. The population standard deviation is 10 ml. Is 500 ml a plausible population mean?','lc-mean-interval.html',37,intervals],
  ['limits','Higher Level','Proportion limits','When is the margin widest?','Keep the number of replies fixed. Change the split between yes and no. When is the lower interval widest?','lc-proportion-interval.html',34,()=>survey(true)]
];
function stepLink(i,label){return `<a href="#${lessons[i][0]}">${label}</a>`}
function navigate(move=false){
  if(location.hash==='#work'){$('work').focus();return}
  const index=Math.max(0,lessons.findIndex(a=>a[0]===location.hash.slice(1)));
  const [id,level,,title,prompt,page,table,run]=lessons[index];
  $('route').innerHTML=lessons.map(([key,group,label],i)=>
    (lessons[i-1]?.[1]!==group?`<h3>${group}</h3>`:'')+
    `<a href="#${key}" ${i===index?'aria-current="page"':''}><span>0${i+1}</span>${label}</a>`).join('');
  $('choose').innerHTML=lessons.map(([key,group,label],i)=>`<option value="${key}">${i+1} · ${label} (${group==='Junior Cycle'?'JC':group[0]+'L'})</option>`).join('');
  $('choose').value=id;
  $('level').textContent=level+' · '+(index===0?'SP.3e':index===1?'1.4 & 1.7':'1.7');
  $('book').href='/maths-book-pretext/'+page;
  $('tables').hidden=!table;$('tables').href='/ft/#page='+table;$('tables').textContent='Tables · p. '+table;
  document.title=title+' · Well Connected'; $('title').textContent=title;$('question').textContent=prompt;
  $('step').innerHTML=(index?stepLink(index-1,'← '+lessons[index-1][2]):'')+
    (index<lessons.length-1?stepLink(index+1,(index===3?'Higher Level · ':'')+lessons[index+1][2]+' →'):stepLink(0,'Start again ↺'));
  activity.replaceChildren();follow.replaceChildren();run();
  if(move){$('work').focus({preventScroll:true});window.scrollTo(0,0)}
}
function check(label,unit,answer,success,help,tol=.00001){
  $('check').innerHTML=`<form><label for="entry">${label}</label><input id="entry" inputmode="decimal" autocomplete="off" required>${unit}<button class="main">Check</button></form><p id="feedback" role="status"></p>`;
  $('check').querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const raw=$('entry').value.trim().replace(',','.').replace(/%$/,'').trim();
    const valid=raw!==''&&Number.isFinite(Number(raw)),ok=valid&&Math.abs(Number(raw)-answer)<tol;
    $('feedback').textContent=ok?success:valid?help:'Enter a number first.';
    $('feedback').className=ok?'green':'warn';
  };
}
function start(){
  let transfer=0,equal=false;
  activity.innerHTML=`<div id="levels"></div><div class="controls">
    <button id="pour">Pour 4 ml from 4 to 1</button><button id="share">Share equally</button><button id="reset" class="end">Reset</button></div><div id="check"></div>`;
  function show(){
    const fills=equal?[499,499,499,499]:[494+transfer,498,502,502-transfer];
    let art='';
    fills.forEach((v,i)=>{
      const x=86+i*156,y=160-(v-490)*8;
      art+=`<path d="M${x-19} 16 h38 v15 q22 8 22 24 v122 q0 9 -9 9 h-64 q-9 0 -9 -9 V55 q0 -16 22 -24Z" fill="#f3f8fa" stroke="${ink}" stroke-width="2.3"/>
       <rect x="${x-23}" y="6" width="46" height="13" rx="3" fill="${blue}"/>
       <path d="M${x-39} ${y} h78 V176 q0 8 -8 8 h-62 q-8 0 -8 -8Z" fill="${equal?'#a1dac8':'#b7d9ee'}"/>
       ${line(x-39,y,x+39,y,equal?green:blue,3)}${line(x-40,80,x+40,80,ink,1.5,'5 4')}
       ${text(x,216,v+' ml','em')}${text(x,245,'Bottle '+(i+1))}`;
    });
    $('levels').innerHTML=figure(255,art,fills.join(', ')+' ml. Total 1,996 ml.','The dashed marks show 500 ml. Differences in water level are enlarged so you can see them.');
    $('share').disabled=equal;$('pour').disabled=equal||transfer===4;
    $('pour').textContent=transfer?'4 ml transferred':'Pour 4 ml from 4 to 1';
    $('announce').textContent=equal?'Each bottle now has 499 ml.':transfer?'The first and last bottles now each hold 498 ml.':'';
  }
  follow.innerHTML=`<div id="announce" role="status"></div>`+think('Can you change two fills and keep the same mean? Say why, or draw your own four water levels.')+
    hint('Show the arithmetic','<p>494 + 498 + 502 + 502 = 1,996 ml in all. Divide by four. Each share is 499 ml. Check it by multiplying back.</p>');
  $('pour').onclick=()=>{transfer=4;show()};$('share').onclick=()=>{equal=true;show()};
  $('reset').onclick=()=>{transfer=0;equal=false;show();$('entry').value='';$('feedback').textContent=''};
  show();check('Mean volume','ml',499,'Yes. Four equal shares of 499 ml give 1,996 ml.','Add the four amounts, then divide the total by four.');
}
const batch=makeBatch(),draw=makeSampler(batch);
const scale=(v,a=495,b=505)=>44+(v-a)*552/(b-a);
function axis(y,ticks,a=495,b=505,labels=ticks){
  return line(32,y,608,y)+ticks.map((v,i)=>line(scale(v,a,b),y,scale(v,a,b),y+7)+text(scale(v,a,b),y+32,labels[i])).join('');
}
const ticks=[496,498,500,502,504];
function means(){
  activity.innerHTML=`<div class="charthead"><strong>Book sample · 100 bottles</strong><span>Whole batch · 100,000 bottles</span></div>
    <div id="picture"></div><div class="controls"><button class="main" id="another">Draw a simulated sample</button><button id="original">Book example</button></div>
    <div id="numbers" role="status"></div>`;
  const show=original=>{
    const v=original?499:draw(100);
    activity.querySelector('strong').textContent=(original?'Book':'Simulated')+' sample · 100 bottles';
    const a=original?'The label is a target. We do not know the mean of the real batch.':'We know the simulated batch mean so we can check the method. It stays at 500 ml.';
    const x=scale(v),at=x>240&&x<400?(x<320?221:419):Math.max(95,Math.min(x,545));
    const graph=axis(156,ticks)+line(320,48,320,156,green,2.7,'6 4')+text(320,30,original?'Label · 500 ml':'Fixed μ · 500 ml','em')+line(x,109,x,156,blue,2.4)+dot(x,109,blue,7)+text(at,89,`x̄ = ${v.toFixed(2)}`);
    $('picture').innerHTML=figure(200,graph,'The dot is the sample mean. '+a,a);
    $('numbers').innerHTML=results(['Sample mean · x̄',fmt(v)+' ml','blue'],['Population mean · μ',original?'Unknown':'500 ml','green']);
    $('another').textContent=original?'Draw a simulated sample':'Draw another 100';
  };
  $('another').onclick=()=>show(false);$('original').onclick=()=>show(true);show(true);
  follow.innerHTML=think('Predict what will move. Draw twice. Explain what stayed the same.')+
    hint('How do I read x̄ and μ?','<p>Read x̄ as “x-bar”. It is a statistic, calculated from the sample. Here 49,900 ÷ 100 = 499 ml.</p><p>Read μ as “mu”. It is a parameter, the mean for every bottle filled that day. A different sample can change our estimate.</p>')+
    '<p><a href="#samples">Follow the sample means at Higher Level →</a></p>';
}
function shape(){
  let lo=-2,hi=2;
  const bands=[[-1,1,'1 step'],[-2,2,'2 steps'],[-3,3,'3 steps'],[-2,1,'480 to 510'],[-4,-2,'Below 480']];
  activity.innerHTML=`<div class="controls">${bands.map(([a,b,label],i)=>`<button data-band="${i}">${label}</button>`).join('')}</div><div id="chart"></div>
  <div id="check"></div><div class="controls"><button id="reveal">Show the reasoning</button></div><div id="explain" role="status"></div>`;
  function show(){
    const X=z=>320+76*z,Y=z=>198-160*Math.exp(-z*z/2);
    function curve(a,b){return Array.from({length:121},(_,i)=>{const z=a+(b-a)*i/120;return X(z).toFixed(2)+','+Y(z).toFixed(2)}).join(' ')}
    const values=[-3,-2,-1,0,1,2,3],amt=percentBetween(lo,hi);
    const art=`<polygon points="${X(lo)},198 ${curve(lo,hi)} ${X(hi)},198" fill="#a3dccc"/>
    <polyline points="${curve(-4,4)}" fill="none" stroke="${ink}" stroke-width="3"/>`+
      line(15,198,625,198)+values.map(z=>line(X(z),Y(z),X(z),206,z===lo||z===hi?green:ink,1.7,'5 4')+text(X(z),234,500+z*10)).join('');
    const range=lo===-4?'below 480 ml':`from ${500+10*lo} to ${500+10*hi} ml`;
    $('chart').innerHTML=figure(250,art,'Normal distribution with the region '+range+' shaded.','What percentage of bottles have volumes '+range+'? Use the empirical rule.');
    check('Your estimate','%',amt,'Yes. About '+fmt(amt)+'% of individual bottles lie in this region.','Start with 68%, 95% or 99.7%. The two tails are equal.',.055);
    $('explain').textContent='';
    $('reveal').onclick=()=>{
      $('explain').textContent=lo===-4?'About 5% lie beyond two steps. Half of 5% is 2.5% in the left tail.':
       hi!==-lo?'Between 490 and 510 we have about 68%. The strip from 480 to 490 adds (95 − 68) ÷ 2 = 13.5%. Together that gives 81.5%.':
       `Within ${hi===1?'one step':hi+' steps'} of the mean we expect about ${amt}%. The rest splits equally between the tails.`;
    };
    activity.querySelectorAll('[data-band]').forEach((b,i)=>b.setAttribute('aria-pressed',String(lo===bands[i][0]&&hi===bands[i][1])));
  }
  activity.querySelectorAll('[data-band]').forEach((el,i)=>el.onclick=()=>{[lo,hi]=bands[i];show()});show();
  follow.innerHTML=think('Draw a different region for a partner. Ask them to estimate the percentage, then explain it using symmetry.')+
    hint('Does this work for every distribution?','<p>Scores out of 100 have mean 92 and standard deviation 10. A normal model predicts about 16% above 102. Nobody can score that. Check the histogram and the possible values before using the rule.</p>')+hand('1.75','Practise the empirical rule');
}

function sizes(){
  return '<label>Sample size <select id="size"><option>100</option><option>400</option></select></label>';
}
function sampleButtons(){
  return `<div class="controls">${sizes()}<button id="one" class="main">Draw one</button>
    <button id="hundred">Add 100</button><button id="clear" class="end">Reset</button></div>`;
}
function drawHandlers(update,clear){
  $('one').onclick=()=>update(1);$('hundred').onclick=()=>update(100);
  $('clear').onclick=clear;
  $('size').onchange=()=>update(0);
}
function recent(data,total,showLimits){
  if(!data.length)return '';
  return hint('Read the latest values as a table',`<div class="scroller" tabindex="0"><table><caption>Latest samples · ml</caption>
  <thead><tr><th>Draw</th><th>Mean</th>${showLimits?'<th>Low</th><th>High</th><th>Contains μ?</th>':''}</tr></thead>
  <tbody>${data.slice(-16).reverse().map(({mean,low,high,hit},i)=>`<tr><td>${total-i}</td><td>${mean.toFixed(3)}</td>${showLimits?`<td>${low.toFixed(3)}</td><td>${high.toFixed(3)}</td><td>${hit?'Yes':'No'}</td>`:''}</tr>`).join('')}</tbody></table></div>${showLimits?'<p class="sub">We use unrounded values to check each interval.</p>':''}`);
}
function meansPlot(data,n,total){
  const values=data.slice(-100);
  const levels=new Map();
  const dots=values.map(({mean})=>{
    const col=Math.round((mean-500)*5);
    levels.set(col,(levels.get(col)||0)+1);
    return [col,levels.get(col)];
  });
  const max=Math.max(9,...levels.values());
  const step=Math.min(11,154/max),radius=Math.min(4.7,step*.46);
  let art=axis(192,ticks)+line(320,25,320,192,green,2,'5 4')+text(320,19,'μ = 500 ml','em');
  art+=dots.map(([col,row])=>dot(scale(500+col/5),189-(row-.5)*step,blue,radius)).join('');
  if(!data.length)art+=text(172,105,'Draw a sample');
  return figure(233,art,`${values.length} sample means, each from ${n} bottles. The vertical line is 500 ml.`,
    `Each dot is the mean of ${n} bottles, grouped in 0.2 ml steps. Showing ${values.length} of ${total} draws, up to the latest 100.`);
}
function samples(){
  let groups={100:[],400:[]},totals={100:0,400:0};
  activity.innerHTML='<p class="charthead">Simulated batch · 100,000 bottles · mean 500 ml · SD 10 ml</p>'+sampleButtons()+'<div id="chart"></div><div role="status" id="numbers"></div><div id="data"></div>';
  function update(count){
    const n=Number($('size').value),values=groups[n];
    for(let i=0;i<count;i++)values.push(interval(draw(n),n));
    totals[n]+=count;
    if(values.length>100)values.splice(0,values.length-100);
    const mean=values.reduce((a,b)=>a+b.mean,0)/values.length;
    const spread=Math.sqrt(values.reduce((a,b)=>a+(b.mean-mean)**2,0)/values.length);
    $('chart').innerHTML=meansPlot(values,n,totals[n]);
    $('numbers').innerHTML=results(['Latest x̄',values.length?values.at(-1).mean.toFixed(2)+' ml':'—','blue'],
      ['SD of plotted means',values.length>1?spread.toFixed(2)+' ml':'—'],['Model standard error',fmt(10/Math.sqrt(n))+' ml','green']);
    $('data').innerHTML=recent(values,totals[n],false);
  }
  drawHandlers(update,()=>{groups={100:[],400:[]};totals={100:0,400:0};$('size').value=100;update(0)});update(1);
  follow.innerHTML=think('Predict the spread. Add 100 samples, switch to 400 bottles and add 100 more. Switch back to compare the plots on the same scale.')+
    hint('What changes when the sample gets larger?',`<p>For one bottle the standard deviation is 10 ml. For means of 100 the standard error is 10 ÷ √100 = 1 ml. For 400 it is 0.5 ml. Quadrupling the size halves the standard error.</p><p>484 ml is 1.6 standard deviations below the individual mean but 16 standard errors below the centre for means of 100.</p>`)+
    hint('How are these samples drawn?',`<p>We use the same 100,000 simulated bottles each time. Their mean is 500 ml and standard deviation is 10 ml. Each bottle can appear only once in a sample. After each draw the full batch is available again.</p><p>Each sample is a tiny part of the batch, so σ ÷ √n is a close approximation. The observed spread of the dots varies.</p>`)+hint('Try one yourself','<p>A population of masses has standard deviation 12 g. Find the standard error for random samples of size 64.</p><div id="check"></div>')+hand('1.37','Practise changing the sample size');
  check('Standard error','g',1.5,'Yes. The standard error is 12 ÷ √64 = 1.5 g.','Take the square root of the sample size, then divide 12 by that result.');
}
function band(x1,x2,y,c,dashed=false){
  return line(x1,y,x2,y,c,4,dashed?'7 4':'none')+line(x1,y-7,x1,y+7,c,2.5)+line(x2,y-7,x2,y+7,c,2.5)+dot((x1+x2)/2,y,c,5);
}
function intervals(){
  const groups={100:{total:0,hits:0,rows:[]},400:{total:0,hits:0,rows:[]}};
  activity.innerHTML=`<div class="controls"><button id="example">Book example</button><button id="repeat">Repeated samples</button></div>
    <div id="sim" hidden>${sampleButtons()}</div><div id="chart"></div><div role="status" id="numbers"></div><div id="data"></div>`;
  function switchMode(sim){
    $('question').textContent=sim?'For the simulation we know the batch mean is 500 ml. Draw new samples. How often do their intervals contain the fixed mean?':lessons[5][4];
    $('example').setAttribute('aria-pressed',String(!sim));$('repeat').setAttribute('aria-pressed',String(sim));$('sim').hidden=!sim;
  }
  function example(){
    switchMode(false);
    const {low,mean,high}=interval(499,100);
    let art=axis(158,ticks)+line(320,38,320,158,green,2.5,'5 4')+text(320,23,'Target · 500 ml','em')+
      band(scale(low),scale(high),93,blue)+text(scale(low),69,'497.04')+text(scale(high),69,'500.96')+text(scale(mean),127,'x̄ = 499');
    $('chart').innerHTML=figure(202,art,'Interval from 497.04 to 500.96 ml, centred on 499. The target 500 lies inside.',
      'The dot is the sample mean. The segment gives plausible values for the unknown population mean.');
    $('numbers').innerHTML=results(['Standard error','1 ml'],['Margin of error','1.96 ml'],['Inside the interval?','Yes, 500 ml','green']);
    $('data').innerHTML=hint('Build the interval one step at a time',`<p>1. Standard error = 10 ÷ √100 = 1 ml.</p><p>2. Put 2.5% in each tail. Look for 0.9750 on <a href="/ft/#page=37" target="_blank" rel="noopener">page 37</a>. Row 1.9 and column 0.06 give 1.96.</p>
    <p>3. Move 1.96 × 1 ml each way from 499. The limits are 497.04 and 500.96 ml.</p>
    <p>We are 95% confident that the mean volume of all 100,000 bottles lies between those limits. A mean of 500 ml is plausible.</p>`);
  }
  function update(count){
    switchMode(true);
    const n=Number($('size').value),g=groups[n];
    for(let i=0;i<count;i++){
      const v=interval(draw(n),n);
      g.rows.push(v);g.total++;g.hits+=Number(v.hit);
      if(!v.hit)g.lastMiss={...v,number:g.total};
    }
    g.rows=g.rows.slice(-16);
    const height=72+Math.max(4,g.rows.length)*18;
    const span=Math.max(6,Math.ceil(Math.max(0,...g.rows.map(v=>Math.abs(v.mean-500)+v.margin))));
    const X=x=>scale(x,500-span,500+span);
    let art=axis(height,[496,498,500,502,504],500-span,500+span)+line(320,34,320,height,green,2.7,'6 4')+text(320,21,'Fixed μ = 500 ml','em');
    if(!g.rows.length)art+=text(159,92,'Draw a sample');
    g.rows.slice().reverse().forEach((v,i)=>{
      const y=53+i*18;
      art+=band(X(v.low),X(v.high),y,v.hit?blue:amber,!v.hit);
      if(!v.hit)art+=text(v.low>500?X(v.low)-16:X(v.high)+16,y+6,'×');
    });
    const missed=g.total-g.hits,rate=g.total?fmt(100*g.hits/g.total,1)+'%':'—';
    $('chart').innerHTML=figure(height+46,art,`${g.hits} out of ${g.total} intervals contain the fixed mean. ${missed} miss.`,
      'Most recent at the top. Each dot is a sample mean. A dashed interval with × misses the fixed mean. Showing up to 16 intervals.');
    $('numbers').innerHTML=results(['Contains 500 ml',g.hits+' of '+g.total,'blue'],['Misses',missed,'warn'],['Coverage so far',rate,'green'],['Margin',fmt(19.6/Math.sqrt(n))+' ml']);
    const miss=g.lastMiss;
    let missedExample='';
    if(miss){
      const ext=Math.max(6,Math.ceil(Math.abs(miss.mean-500)+miss.margin));
      const mx=x=>scale(x,500-ext,500+ext);
      const drawing=axis(118,ticks,500-ext,500+ext)+line(320,35,320,118,green,2.6,'6 4')+
        text(320,21,'Fixed μ = 500 ml','em')+band(mx(miss.low),mx(miss.high),76,amber,true);
      missedExample=hint('Inspect the latest miss · draw '+miss.number,
        figure(160,drawing,'This interval misses 500 ml.',
          'The mean was '+miss.mean.toFixed(4)+' ml. The interval from '+miss.low.toFixed(4)+' to '+miss.high.toFixed(4)+' ml lies entirely '+(miss.high<500?'below':'above')+' 500 ml.'));
    }
    $('data').innerHTML=missedExample+recent(g.rows,g.total,true);
  }
  $('example').onclick=example;$('repeat').onclick=()=>update(groups[Number($('size').value)].total?0:1);
  drawHandlers(update,()=>{const g=groups[Number($('size').value)];g.total=g.hits=0;g.rows=[];g.lastMiss=null;update(0)});example();
  follow.innerHTML=think('Try repeated samples. The simulation uses a batch with known mean 500 ml. Find a miss. Which part of the picture moved?')+
   hint('What does 95% mean?',`<p>Over many repetitions about 95% of the intervals contain the fixed population mean. Any 100 can give a different count. Only the simulated samples enter the count.</p><p>Try 400 bottles per sample. Does the margin shrink? Do you still expect about 95% coverage?</p>`)+
   hint('Try an exam question',`<p>For 64 batteries the sample mean life is 12.4 hours and sample standard deviation is 1.6 hours. Write down both 95% limits. Give the lower one to two decimal places.</p><div id="check"></div>`)+hand('1.710','Practise the two types of interval');
  check('Lower limit','hours',12.01,'Yes. 12.4 ± 1.96 × 1.6 ÷ √64 gives 12.01 to 12.79 hours.','Use s ÷ √64 for the standard error. Subtract 1.96 times this from 12.4.');
}

function survey(higher){
  const shortcuts=higher?['20%','50%','80%','2 of 100','98 of 100']:['40%','50%','80%'];
  activity.innerHTML=`<div class="controls"><label>Replies <select id="size"><option>100</option><option selected>400</option><option>1600</option></select></label>
    <button id="restart" class="end">Book example</button></div>
    <label for="yes" id="split"></label>
    <input id="yes" type="range" min="0" max="400" value="320" step="1">
    <div class="presets">${shortcuts.map((label,i)=>`<button data-no="${i}">${label}</button>`).join('')}</div>
    <div id="chart"></div><div role="status" id="numbers"></div><div id="method"></div>`;
  const slider=$('yes'),size=$('size');
  function set(n,p){
    size.value=String(n);slider.max=n;slider.value=Math.round(n*p);update();
  }
  function update(){
    const n=Number(size.value),yes=Number(slider.value),{p,approx,se,z}=poll(yes,n);
    if(!higher)$('question').textContent='Of '+n.toLocaleString('en-IE')+' randomly chosen pupils, '+yes.toLocaleString('en-IE')+' bring a refillable bottle. A previous survey reported 86%. Is there evidence of a change?';
    const pct=v=>fmt(v*100,3)+'%',rnd=v=>fmt(v,5);
    const outside=(margin)=>p-margin<0||p+margin>1;
    const contains=Math.abs(.86-p)<=approx+1e-12;
    const X=x=>scale(x,-.1,1.1);
    $('split').innerHTML=`<strong>${yes} yes</strong> · ${n-yes} no &nbsp; <span class="blue">p̂ = ${rnd(p)}</span>`;
    slider.setAttribute('aria-valuetext',`${yes} out of ${n} say yes, ${pct(p)}`);
    let art=`<rect x="${X(0)}" y="12" width="${X(1)-X(0)}" height="152" fill="#f3f7f6"/>`;
    for(const v of [0,1])art+=line(X(v),12,X(v),164,ink,1.4,'4 4');
    const ticks=[0,.25,.5,.75,1];
    art+=axis(164,ticks,-.1,1.1,ticks.map(pct));
    const mark=(margin,y,c)=>{
      let s=band(X(p-margin),X(p+margin),y,c);
      if(p-margin<0)s+=line(X(p-margin),y,X(0),y,amber,7);
      if(p+margin>1)s+=line(X(1),y,X(p+margin),y,amber,7);
      return s;
    };
    art+=text(320,42,'1/√n  ·  '+pct(p-approx)+' to '+pct(p+approx),'em')+mark(approx,69,green);
    if(higher){
      art+=text(320,110,'1.96 × SE  ·  '+pct(p-z)+' to '+pct(p+z))+mark(z,137,blue);
    }else{
      art+=line(X(.86),54,X(.86),164,ink,2,'6 4')+text(X(.86)-14,130,'Earlier figure · 86%','','end');
    }
    $('chart').innerHTML=figure(211,art,'Maximum-margin interval from '+pct(p-approx)+' to '+pct(p+approx)+
      (higher?'. Normal formula gives '+pct(p-z)+' to '+pct(p+z):'. Compare with 86%.'),
      higher?'The upper line uses only the sample size. The lower line also uses the split between yes and no.':'The dot is the sample percentage. Does the earlier figure fall inside the interval?');
    const limits=higher?z:approx;
    $('numbers').innerHTML=results(['Sample proportion',pct(p),'blue'],['Margin',fmt(limits*100,3)+' pts'],['Interval',pct(p-limits)+' to '+pct(p+limits),'green']);
    const extreme=Math.min(yes,n-yes)<10;
    if(outside(approx)||outside(z)||extreme){
      $('numbers').innerHTML+=`<p class="callout warn">${outside(approx)||outside(z)?'Part of a calculated interval falls outside 0% to 100%. ':''}${extreme?'There are very few replies on one side. The normal approximation can be unreliable.':'The maximum-margin shortcut is wide here.'} A population proportion must stay between 0 and 1.</p>`;
    }else if(!higher){
      $('numbers').innerHTML+=`<p>${contains?'86% is inside. At the 5% level we have insufficient evidence of a change.':'86% is outside. At the 5% level there is evidence that the proportion bringing a bottle has changed.'}</p>`;
    }
    $('method').innerHTML=hint('Show the calculation',`<p>p̂ = ${yes} ÷ ${n} ≈ ${rnd(p)}.</p>
      <p>1 ÷ √${n} = ${rnd(approx)}. Move ${fmt(approx*100)} percentage points each way from ${pct(p)}.</p>`+
      (higher?`<p>Estimated standard error = √(${rnd(p)} × ${rnd(1-p)} ÷ ${n}) ≈ ${rnd(se)}.</p><p>Now use ${rnd(p)} ± 1.96 × SE. The margin is about ${fmt(100*z,3)} percentage points.</p>`:''));
  }
  size.onchange=()=>set(Number(size.value),Number(slider.value)/Number(slider.max));
  $('restart').onclick=()=>set(400,.8);
  slider.oninput=update;
  activity.querySelectorAll('[data-no]').forEach((el,i)=>el.onclick=()=>{
    if(i>2)set(100,i===3 ? .02 : .98);else set(Number(size.value),parseFloat(el.textContent)/100);
  });
  update();
  follow.innerHTML=higher?
    think('Try 20%, 50% and 80% with the same sample size. Then try 98 of 100 and swap yes and no. Can you explain the impossible limits?')+
    hint('Why is the margin widest at 50%?',`<p>For a fixed n, the largest value of p̂(1 − p̂) is ¼, at p̂ = ½. The largest margin in this normal formula is 1.96 × ½ ÷ √n = 0.98 ÷ √n. Rounding up gives the shortcut 1 ÷ √n.</p><p>With only 2 on one side, simply cutting off an impossible limit does not restore 95% confidence.</p>`)+hand('1.710','Try an exam calculation'):
    think('Keep 80% fixed. Compare 100, 400 and 1,600 replies. When does the conclusion change?')+
    hint('Look back at the claim',`<p>The null hypothesis is that the population proportion is still 86%. The alternative is that it has changed. State both, give the limits, compare 86% with them and explain the result in context.</p><p>Quadrupling the size halves the margin. A bigger sample cannot repair a biased selection.</p>`)+
    '<p><a href="#limits">Compare the two margins at Higher Level</a></p>'+hand('1.78','Practise Ordinary Level tests');
}
$('choose').onchange=e=>{location.hash=e.target.value};
$('full').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{document.body.classList.toggle('focus');$('full').textContent=document.body.classList.contains('focus')?'Show menu':'Full screen'}
};
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'Exit full screen':'Full screen'});
document.querySelector('.skip').onclick=e=>{e.preventDefault();$('work').focus()};
window.addEventListener('hashchange',()=>navigate(true));
navigate();
