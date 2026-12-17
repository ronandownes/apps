import {outcomes,paperSections} from './curriculum.mjs';
import {question,fmt,cdf,dieQuestion} from './lessons.mjs?v=samples1';
const $=s=>document.querySelector(s);
const groups=['Counting','Probability rules','Random processes','Statistical reasoning','Data collection','Representing data','Statistical inference'];
let selected=outcomes[0],mode='concept',level='all',current,attempts=0,correct=0,answered=false,choice=null,sheet=[];
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const filtered=()=>outcomes.filter(o=>level==='all'||(level==='hl'?o.higher:!o.higher));
function nav(){let list=filtered();$('#nav').innerHTML=groups.map((g,i)=>'<details class="section" '+(i+1===selected.section?'open':'')+'><summary>1.'+(i+1)+' '+g+'</summary>'+list.filter(o=>o.section===i+1).map(o=>'<a class="'+(o.code===selected.code?'current':'')+'" href="#'+o.code+'"><span class="code">'+o.code+'</span><span>'+esc(o.title)+'</span>'+(o.higher?'<span class="higher">HL</span>':'')+'</a>').join('')+'</details>').join('');$('#mobile').innerHTML=list.map(o=>'<option value="'+o.code+'">'+o.code+' '+esc(o.title)+(o.higher?' (HL)':'')+'</option>').join('');$('#mobile').value=selected.code;
let i=list.indexOf(selected);$('#prevnext').innerHTML=(i>0?'<a href="#'+list[i-1].code+'">← '+esc(list[i-1].title)+'</a>':'<a href="../?topic=Maths#leaving-cert">← Maths Apps</a>')+(i<list.length-1?'<a href="#'+list[i+1].code+'">'+esc(list[i+1].title)+' →</a>':'');}
function investigation(code) {
  const links={
    '1.37':['samples','Compare sample sizes'],
    '1.41':['means','Which mean do we know?'],
    '1.71':['means','Draw a new sample'],
    '1.72':['means','Compare sample means'],
    '1.73':['poll','How close is the survey?'],
    '1.75':['shape','Explore the empirical rule'],
    '1.76':['poll','Check a survey claim'],
    '1.77':['poll','Change the margin of error'],
    '1.78':['poll','Test a population proportion'],
    '1.79':['interval','Compare interval widths'],
    '1.710':['interval','Build a confidence interval'],
    '1.711':['samples','Collect sample means'],
    '1.712':['interval','Could the mean be 500 ml?']
  };
  const entry=links[code],box=$('#samples-link');
  if(['1.11','1.12','1.13','1.14'].includes(code)){
    box.hidden=false;
    box.innerHTML='<a href="counting/'+(code==='1.14'?'#pascal':'')+'">'+(code==='1.14'?'Explore Pascal’s triangle':'Arrange or select? · Interactive counting lab')+' →</a>';
    return;
  }
  box.hidden=!entry;
  if(!entry)return;
  box.innerHTML='<a href="sampling/#'+entry[0]+'">'+entry[1]+' →</a>';
  if(code==='1.710')box.innerHTML+=' · <a href="sampling/#limits">Compare proportion intervals →</a>';
}
function load(){selected=outcomes.find(o=>o.code===location.hash.slice(1))||outcomes[0];if(!filtered().includes(selected)){level='all';updateLevel()}current=selected.code==='1.25'&&mode==='concept'?dieQuestion():question(selected.code);attempts=correct=0;answered=false;sheet=[];nav();$('#code').textContent=selected.code+' · '+groups[selected.section-1]+' · '+(selected.higher?'Higher Level':'Ordinary & Higher Level');$('#title').textContent=selected.title;investigation(selected.code);$('#normal-suite').hidden=!['1.38','1.713'].includes(selected.code);$('#normal-suite a').href='normal_distribution/#'+(selected.code==='1.713'?'p_value':'bell');document.title=selected.title+' · Leaving Cert Maths';$('#outcome').href='https://ronandownes.github.io/lchlmaths/#'+selected.anchor;render()}
function updateLevel(){document.querySelectorAll('[data-level]').forEach(x=>{x.classList.toggle('active',x.dataset.level===level);x.setAttribute('aria-pressed',String(x.dataset.level===level))})}
function newQ(){const old=current.prompt;current=question(selected.code);if(current.visual?.kind==='die'&&current.prompt===old)current=dieQuestion(3-current.visual.rolls,current.visual.variant);answered=false;choice=null;render()}
function dieDiagram(box,v,interactive){
  box.classList.add('die');
  const twice=v.rolls===2;
  const diagram=twice?
    '<table class="pairs"><caption>First roll ↓ &nbsp; Second roll →</caption><thead><tr><td></td>'+
    Array.from({length:6},(_,i)=>'<th scope="col">'+(i+1)+'</th>').join('')+'</tr></thead><tbody>'+
    Array.from({length:6},(_,i)=>'<tr><th scope="row">'+(i+1)+'</th>'+
      v.cells.slice(6*i,6*i+6).map(c=>'<td class="face">'+esc(c.label)+'</td>').join('')+'</tr>').join('')+'</tbody></table>':
    '<div class="faces" role="group" aria-label="Six possible outcomes">'+
    v.cells.map(c=>'<span class="face">'+c.label+'</span>').join('')+'</div>';
  if(!interactive){box.innerHTML=diagram;return}
  box.innerHTML='<div class="experiment"><strong>'+esc(v.experiment)+'</strong>'+
    '<div role="group" aria-label="Number of rolls">'+[1,2].map(n=>
    '<button data-roll="'+n+'" aria-pressed="'+(v.rolls===n)+'">'+(n===1?'Once':'Twice')+'</button>').join('')+'</div></div>'+
    '<div class="explore">'+diagram+'<div class="events">'+
    '<div><b>A</b>'+esc(v.eventA)+'</div><div><b>B</b>'+esc(v.eventB)+'</div>'+
    '<div class="shading" role="group" aria-label="Highlight outcomes">'+
    ['A','B','A and B','A or B'].map((name,i)=>'<button data-shade="'+i+'">'+name+'</button>').join('')+'</div>'+
    '<output aria-live="polite"></output></div></div>';
  box.querySelectorAll('[data-roll]').forEach(button=>button.onclick=()=>{
    const rolls=Number(button.dataset.roll);
    if(v.rolls===rolls)return;
    const active=box.querySelector('[data-shade][aria-pressed=true]').dataset.shade;
    current=dieQuestion(rolls,v.variant);
    renderQuestion();
    $('#viz [data-shade="'+active+'"]').click();
    $('#viz [data-roll="'+rolls+'"]').focus({preventScroll:true});
  });
  const buttons=box.querySelectorAll('[data-shade]');
  function shade(i){
    let count=0;
    box.querySelectorAll('.face').forEach((el,k)=>{
      const {inA:a,inB:b}=v.cells[k],match=[a,b,a&&b,a||b][i];
      el.classList.toggle('match',match);
      if(match)count++;
    });
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    const event=['A','B','A ∩ B','A ∪ B'][i];
    const divisor=(a,b)=>b?divisor(b,a%b):a;
    const total=v.cells.length,d=divisor(count,total);
    const simple=count===0?'0':count===total?'1':(count/d)+'/'+(total/d);
    box.querySelector('output').textContent='P('+event+') = '+count+'/'+total+' = '+simple;
  }
  buttons.forEach((b,i)=>b.onclick=()=>shade(i));
  shade(2);
}
function visual(v,root,interactive=true){if(!v)return;const box=document.createElement('div');box.className='visual';root.append(box);
if(v.kind==='die'){dieDiagram(box,v,interactive);return}
if(v.kind==='table'){box.innerHTML='<table><tr><th></th><th>B</th><th>Not B</th></tr><tr><th>A</th><td>'+v.b+'</td><td>'+v.a+'</td></tr><tr><th>Not A</th><td>'+v.c+'</td><td>'+v.d+'</td></tr></table>';return}
if(v.kind==='slots'){box.innerHTML='<p class="caption">'+(v.unordered?'Select positions, then remove duplicate orders':'Available choices for each successive position')+'</p><div class="slots">'+Array.from({length:v.r},(_,i)=>'<div class="slot">'+(v.n-i)+'</div>').join('<span>×</span>')+'</div>';return}
if(v.kind==='sequence'){box.innerHTML='<p class="caption">Final trial is a success; '+(v.k-1)+' earlier successes must occur somewhere in the first '+(v.n-1)+' positions.</p><div class="slots">'+Array.from({length:v.n},(_,i)=>'<div class="slot">'+(i===v.n-1?'S':v.k===1?'F':'?')+'</div>').join('')+'</div>';return}
if(v.kind==='sample'){box.innerHTML='<div class="slots">'+Array.from({length:v.n},(_,i)=>'<span class="slot">'+(i+1)+'</span>').join('')+'</div>';if(interactive){let btn=document.createElement('button');btn.textContent='Draw a random sample';box.append(btn);btn.onclick=()=>{let chosen=new Set();while(chosen.size<v.r)chosen.add(Math.floor(Math.random()*v.n));box.querySelectorAll('.slot').forEach((el,i)=>el.style.background=chosen.has(i)?'#a4ddc0':'#eff6f2')}}return}
const canvas=document.createElement('canvas');canvas.width=720;canvas.height=285;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',v.kind+' illustration');box.append(canvas);const g=canvas.getContext('2d');const blue='#2476b6',green='#00765b',grey='#52665e',light='#dbe9e2';const W=720,H=285;function line(x1,y1,x2,y2,c=grey){g.strokeStyle=c;g.lineWidth=1.5;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}function label(s,x,y,align='center'){g.fillStyle='#25382e';g.font='17px system-ui';g.textAlign=align;g.fillText(s,x,y)}function dot(x,y,c=green,r=5){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
function clear(){g.clearRect(0,0,W,H);g.fillStyle='white';g.fillRect(0,0,W,H)}
function draw(){clear();
if(v.kind==='means'){
  const centre=v.mean,spread=v.sd/Math.sqrt(v.n);
  canvas.setAttribute('aria-label','Normal models of sample means for sizes '+v.n+' and '+4*v.n+', both centred at '+centre+'.');
  label('Sample means · same population, two sample sizes',360,26);
  for(const [factor,col] of [[1,blue],[2,green]]){
    g.beginPath();g.strokeStyle=col;g.lineWidth=2.6;
    for(let i=-300;i<=300;i++){
      const y=230-86*factor*Math.exp(-.5*(i*factor/72)**2);
      if(i===-300)g.moveTo(360+i,y);else g.lineTo(360+i,y);
    }
    g.stroke();
  }
  line(50,230,670,230);
  label('n = '+v.n+' (wider)',154,130);label('n = '+4*v.n+' (narrower)',526,72);
  for(let i=-3;i<=3;i++)label(fmt(centre+i*spread,2),360+i*72,257);
}
if(v.kind==='bars'||v.kind==='simulation'){let labels=v.labels,nums=v.nums;if(v.kind==='simulation'){let bins=Array(11).fill(0);for(let t=0;t<400;t++){let h=0;for(let i=0;i<v.n;i++)h+=Math.random()<.5;bins[Math.round(10*h/v.n)]++}labels=bins.map((_,i)=>fmt(i/10,1));nums=bins;label('400 simulated sample proportions (true p = 0.5)',360,23)}let max=Math.max(...nums,1e-9),bw=620/nums.length;line(55,235,685,235);nums.forEach((n,i)=>{let h=n/max*175,x=60+i*bw;g.fillStyle=green;g.fillRect(x+5,235-h,bw-10,h);label(fmt(n,2),x+bw/2,229-h);label(labels[i],x+bw/2,257)});}
if(v.kind==='grid'){let w=Math.min(68,560/v.b),h=Math.min(42,210/v.a);for(let i=0;i<v.a;i++)for(let j=0;j<v.b;j++){let x=360-v.b*w/2+j*w,y=30+i*h;g.fillStyle=(i+j)%2?'#e7f2eb':'#f1f5f2';g.fillRect(x+1,y+1,w-2,h-2);label((i+1)+','+(j+1),x+w/2,y+h/2+6)}}
if(v.kind==='venn'){g.fillStyle='#edf3f0';g.fillRect(35,25,650,230);for(let [x,c] of [[285,'rgba(31,119,180,.27)'],[435,'rgba(0,118,91,.27)']]){g.fillStyle=c;g.beginPath();g.arc(x,140,110,0,Math.PI*2);g.fill();g.strokeStyle=grey;g.stroke()}label('A',246,66);label('B',474,66);label(v.a,238,145);label(v.b,360,145);label(v.c,482,145);label('Neither: '+v.d,609,235)}
if(v.kind==='tree'){line(90,135,320,58);line(90,135,320,215);line(320,58,620,25);line(320,58,620,108);dot(90,135);dot(320,58);dot(320,215);dot(620,25);dot(620,108);label('A: '+fmt(v.p),205,70);label('Not A: '+fmt(1-v.p),205,210);label('B | A: '+fmt(v.t),480,32);label('Not B | A: '+fmt(1-v.t),485,108);label('A then B',620,18);if(interactive)label('Highlighted branch product = '+fmt(v.p*v.t,4),360,272);g.strokeStyle=green;g.lineWidth=5;g.beginPath();g.moveTo(90,135);g.lineTo(320,58);g.lineTo(620,25);g.stroke()}
if(v.kind==='dots'){let min=Math.min(...v.nums)-1,max=Math.max(...v.nums)+1,s=x=>55+(x-min)/(max-min)*610;line(55,235,665,235);let counts={};for(let x of v.nums){counts[x]=(counts[x]||0)+1;dot(s(x),225-counts[x]*15,green,6)}for(let x=min;x<=max;x+=Math.max(1,Math.ceil((max-min)/10))){line(s(x),235,s(x),243);label(x,s(x),265)}}
if(v.kind==='scatter'){let xmin=Math.min(...v.x)-.5,xmax=Math.max(...v.x)+.5,ymin=Math.min(...v.y)-2,ymax=Math.max(...v.y)+2,X=x=>65+(x-xmin)/(xmax-xmin)*590,Y=y=>235-(y-ymin)/(ymax-ymin)*200;line(65,235,665,235);line(65,235,65,20);v.x.forEach((x,i)=>{dot(X(x),Y(v.y[i]),blue,6);label(x,X(x),258)});for(let i=0;i<5;i++){let y=ymin+i*(ymax-ymin)/4;label(fmt(y,1),50,Y(y)+4,'right')}if(v.line)line(X(v.x[0]),Y(v.y[0]),X(v.x.at(-1)),Y(v.y.at(-1)),green)}
if(v.kind==='normal'){let X=z=>360+75*z,Y=z=>235-190*Math.exp(-z*z/2);for(let z=-4;z<=4;z+=.025){let shaded=v.tail==='both'?Math.abs(z)>=Math.abs(v.z):v.tail==='middle'?Math.abs(z)<=Math.abs(v.z):v.tail==='left'?z<=v.z:z>=v.z;if(shaded){g.fillStyle='#90cbb6';g.fillRect(X(z),Y(z),3,235-Y(z))}}g.strokeStyle=green;g.lineWidth=2.5;g.beginPath();for(let z=-4;z<=4;z+=.03){if(z===-4)g.moveTo(X(z),Y(z));else g.lineTo(X(z),Y(z))}g.stroke();line(50,235,670,235);for(let z=-4;z<=4;z++)label(z,X(z),260);label('standardised z',360,280);label('z = '+fmt(v.z),X(v.z),Math.max(25,Y(v.z)-12));}
if(v.kind==='interval'){let span=v.margin*2.8,X=x=>360+(x-v.center)/span*300;line(50,150,670,150);g.strokeStyle=green;g.lineWidth=8;g.beginPath();g.moveTo(X(v.center-v.margin),150);g.lineTo(X(v.center+v.margin),150);g.stroke();for(let val of [v.center-v.margin,v.center,v.center+v.margin]){dot(X(val),150,green,7);label(fmt(val,4),X(val),185)}if(v.hyp!==undefined){let x= Math.max(50,Math.min(670,X(v.hyp)));dot(x,150,'#a23928',8);label('Claim '+fmt(v.hyp),x,116)}label('Confidence interval',360,60)}
}draw();if(interactive&&v.kind==='simulation'){let l=document.createElement('label');l.innerHTML='Sample size <input type="range" min="5" max="100" step="5" value="'+v.n+'"><span>'+v.n+'</span>';box.append(l);l.querySelector('input').oninput=e=>{v.n=Number(e.target.value);l.querySelector('span').textContent=v.n;draw()};let btn=document.createElement('button');btn.textContent='Resample 400 times';box.append(btn);btn.onclick=draw}
if(interactive&&v.kind==='normal'){let base={...v};let l=document.createElement('label');l.innerHTML='Explore z <input type="range" min="-3.5" max="3.5" step=".01" value="'+v.z+'"><span></span>';box.append(l);const update=()=>{v.z=Number(l.querySelector('input').value);let area=v.tail==='both'?2*(1-cdf(Math.abs(v.z))):v.tail==='middle'?2*cdf(Math.abs(v.z))-1:v.tail==='left'?cdf(v.z):1-cdf(v.z);l.querySelector('span').textContent='z = '+fmt(v.z)+' · area = '+fmt(area,4);draw()};l.querySelector('input').oninput=update;let btn=document.createElement('button');btn.textContent='Reset to question value';box.append(btn);btn.onclick=()=>{l.querySelector('input').value=base.z;update()};}
}
function check(){if(answered)return;let val=current.choices?choice:$('#entry').value.trim();if(val===null||val===''){ $('#feedback').textContent='Enter or select an answer first.';return}let ok;if(current.choices)ok=val===current.answer;else{let parts=val.split('/');let x=parts.length===2?Number(parts[0])/Number(parts[1]):Number(val.replace(/%$/,''));ok=Number.isFinite(x)&&Math.abs(x-current.answer)<=current.tol+1e-9;}answered=true;attempts++;if(ok)correct++;$('#feedback').className=ok?'good':'bad';$('#feedback').textContent=ok?'Correct.':'Not quite. Read the working and try a fresh question.';$('#solution').hidden=false;$('#score').textContent=correct+' / '+attempts+' correct';}
function renderQuestion(){
const body=$('#body'),die=current.visual?.kind==='die';
const intro=die?
  '<section class="work die-work"><div id="viz"></div><p class="prompt">Which statement is correct?</p>':
  (mode==='concept'?'<div class="concept">'+esc(current.concept)+'</div>':'')+'<section class="work"><h2>'+(mode==='concept'?'Explore an example':'Practice this outcome')+'</h2><p class="prompt">'+esc(current.prompt)+'</p><div id="viz"></div>';
body.innerHTML=intro+(current.choices?'<div class="choices">'+current.choices.map((c,i)=>'<button data-c="'+i+'">'+esc(c)+'</button>').join('')+'</div>':'<div class="answer"><label for="entry">Your answer</label><input id="entry" autocomplete="off" placeholder="Number or fraction" inputmode="text"></div>')+'<div class="actions answer"><button class="primary" id="check">Check answer</button><button id="reveal">Show working</button><button id="fresh">New question</button><span class="score" id="score">'+correct+' / '+attempts+' correct</span></div><div id="feedback" aria-live="polite"></div><div id="solution" class="solution" hidden>'+esc(current.work)+'</div>'+(die&&mode==='concept'?'<div class="concept">'+esc(current.concept)+'</div>':'')+'</section><p class="caption">Original practice variant. See Past-paper links for the related examination questions.</p>';
if(mode==='concept'||current.visual?.kind!=='interval'||current.choices)visual(current.visual,$('#viz'),die||mode==='concept');choice=null;answered=false;document.querySelectorAll('[data-c]').forEach(el=>el.onclick=()=>{choice=current.choices[+el.dataset.c];document.querySelectorAll('[data-c]').forEach(b=>b.classList.toggle('chosen',b===el))});$('#check').onclick=check;$('#entry')?.addEventListener('keydown',e=>{if(e.key==='Enter')check()});$('#reveal').onclick=()=>{$('#solution').hidden=!$('#solution').hidden};$('#fresh').onclick=newQ;}
function renderExam(){let refs=paperSections[selected.section-1];$('#body').innerHTML='<div class="concept">Past-paper questions are indexed by syllabus section. Choose a related question, then use Atomic practice to rehearse its component skills.</div><p><a href="https://ronandownes.github.io/past_papers_lc_maths_hl/?view=questions" target="_blank" rel="noopener">Open Higher Level past-paper question bank ↗</a> · <a href="https://www.examinations.ie/exammaterialarchive/" target="_blank" rel="noopener">SEC examination archive ↗</a></p><div class="paper"><table><thead><tr><th>Year</th><th>Paper</th><th>Question</th><th>Question part / assessed skill</th></tr></thead><tbody>'+refs.map(r=>'<tr><td>'+esc(r.year)+'</td><td>'+esc(r.paper)+'</td><td><a href="'+esc(r.url)+'#page='+esc(r.page)+'" target="_blank" rel="noopener">Q'+esc(r.q)+'</a></td><td>'+esc(r.skill)+'</td></tr>').join('')+'</tbody></table></div><p class="caption">Classification source: <a href="https://github.com/ronandownes/higherlevelmathspapers/blob/main/SECTIONS.md">Higher Level paper sections</a>. These section-level references are not an assertion that every item assesses this exact outcome.</p>'}
function renderSheet(){if(!sheet.length){let seen=new Set();for(let tries=0;tries<100&&sheet.length<6;tries++){let q=question(selected.code);if(!seen.has(q.prompt)){seen.add(q.prompt);sheet.push(q)}}}$('#body').innerHTML='<div class="actions no-print"><button class="primary" id="print">Print / Save PDF</button><button id="regen">New worksheet</button><button id="key">Show solutions</button></div><p class="muted no-print">'+(sheet.length<6?'This reasoning outcome currently has '+sheet.length+' distinct prompt(s). More variants are needed for a full six-question sheet.':'Six different variants of the same outcome. Use the first as a worked example.')+'</p><div class="worksheet">'+sheet.map((q,i)=>'<article class="sheetq"><small>'+selected.code+(i===0?' · Worked example':'')+'</small><p>'+esc(q.prompt)+'</p>'+(q.choices?'<p>'+q.choices.map(esc).join(' · ')+'</p>':'')+'<div class="sheetviz" id="sheet-viz-'+i+'"></div><div class="solution" '+(i===0?'':'hidden')+'>'+esc(q.work)+'</div></article>').join('')+'</div>';sheet.forEach((q,i)=>{if(q.visual&&['table','venn','dots','scatter','grid','die'].includes(q.visual.kind))visual(q.visual,$('#sheet-viz-'+i),false)});$('#print').onclick=()=>window.print();$('#regen').onclick=()=>{sheet=[];renderSheet()};$('#key').onclick=()=>{let hidden=[...document.querySelectorAll('.sheetq .solution')].slice(1).some(e=>e.hidden);[...document.querySelectorAll('.sheetq .solution')].slice(1).forEach(e=>e.hidden=!hidden);$('#key').textContent=hidden?'Hide solutions':'Show solutions'}}
function render(){document.querySelectorAll('[data-mode]').forEach(el=>{el.classList.toggle('active',el.dataset.mode===mode);el.setAttribute('aria-pressed',String(el.dataset.mode===mode))});if(mode==='exam')renderExam();else if(mode==='sheet')renderSheet();else renderQuestion()}
document.querySelectorAll('[data-mode]').forEach(el=>el.onclick=()=>{mode=el.dataset.mode;if(mode==='practice')current=question(selected.code);else if(mode==='concept'&&selected.code==='1.25')current=dieQuestion();render()});
document.querySelectorAll('[data-level]').forEach(el=>el.onclick=()=>{level=el.dataset.level;updateLevel();if(!filtered().includes(selected))location.hash=filtered()[0].code;else nav()});$('#mobile').onchange=e=>location.hash=e.target.value;
window.addEventListener('hashchange',()=>{load();window.scrollTo(0,0)});$('#full').onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else if(document.body.classList.contains('focus'))document.body.classList.remove('focus');else{try{await document.documentElement.requestFullscreen()}catch{document.body.classList.add('focus')}}};$('#full').addEventListener('click',()=>setTimeout(()=>$('#full').textContent=(document.fullscreenElement||document.body.classList.contains('focus'))?'Exit full screen':'Full screen',100));document.addEventListener('fullscreenchange',()=>$('#full').textContent=document.fullscreenElement?'Exit full screen':'Full screen');load();
