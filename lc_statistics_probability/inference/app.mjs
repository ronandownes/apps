import {devices,solve,fmt} from './engine.mjs?v=2';
import {presets,groupFor} from './presets.mjs?v=2';
import {equation,richText,spokenText,presetMarks,examMarks} from './notation.mjs';
const $=id=>document.getElementById(id);
const mk=(tag,txt,cls)=>{let x=document.createElement(tag);if(txt!==undefined)x.textContent=txt;if(cls)x.className=cls;return x};
const opt=(label,value)=>new Option(label,value);
let id='meantest',mode='max',activePreset=null,revealed=0,current=null,view='devices';
let inputs={};
const modeOptions={proptest:[['Maximum margin (LC syllabus)','max'],['Estimated SE using p̂ (TT5 method)','sample'],['Null-based SE using claimed p₀','null']],sample:[['Above boundary','above'],['Below boundary','below'],['Between boundaries','between'],['Outside boundaries','outside']]};
const groups=[...new Set(presets.map(p=>groupFor(p.ref)))];
const groupTitles={'10.1':'10.1 · Proportion intervals','10.2':'10.2 · Proportion tests','10.3':'10.3 · Sampling distributions','10.4':'10.4 · Mean intervals','10.5':'10.5 · Mean tests'};
groups.forEach(g=>$('group').add(opt(groupTitles[g]||g,g)));
function setGroup(g){$('group').value=g;$('preset').replaceChildren(...presets.map((p,i)=>({p,i})).filter(({p})=>groupFor(p.ref)===g).map(({p,i})=>opt(p.ref,i)));if($('preset').options.length)loadPreset(Number($('preset').value));}
function loadPreset(i){const p=presets[i];if(!p)return;activePreset=p;id=p.id;mode=p.mode||modeOptions[id]?.[0][1]||'';renderFields(p.values);}
$('group').onchange=()=>setGroup($('group').value);$('preset').onchange=()=>loadPreset(Number($('preset').value));
$('coverage').textContent=presets.filter(p=>!p.ref.startsWith('LC ')).length+' textbook question / part references, including revision exercises.';
for (const [key,d] of Object.entries(devices)){
  const b=mk('button',d.title);b.dataset.device=key;b.onclick=()=>loadDevice(key);$('devices').append(b);
  $('skill').add(opt(d.title,key));
}
function loadDevice(key){
 activePreset=null;id=key;mode=modeOptions[id]?.[0][1]||'';renderFields();
}
function renderFields(values={}){
 const dev=devices[id];
 const exam=activePreset?.ref.startsWith('LC ');
 $('bookHelp').hidden=$('coverage').hidden=!!exam;
 $('title').textContent=dev?.title||(exam?'Worked solution':'Conceptual explanation');
 $('origin').textContent=activePreset?activePreset.ref+' · '+(groupFor(activePreset.ref)==='Leaving Cert'?'Past paper':'Text & Tests 5'):('Device · '+(dev?.section||''));
 $('fields').replaceChildren();inputs={};
 if(dev){for(const d of dev.fields){let label=mk('label',d.label),inp=mk('input');inp.type='number';inp.step=d.integer?'1':'any';inp.min=d.min;inp.max=d.max;inp.value=values[d.key]??d.value;inp.dataset.key=d.key;inp.addEventListener('input',()=>{activePreset&&( $('marks').hidden=true, $('origin').textContent=activePreset.ref+' · edited values');resetReveal()});label.append(inp);$('fields').append(label);inputs[d.key]=inp;}}
 $('modeWrap').hidden=!modeOptions[id];$('mode').replaceChildren(...(modeOptions[id]||[]).map(([label,v])=>opt(label,v)));$('mode').value=mode;
 richText($('hint'),dev?.hint||'Read the question carefully. Explain the mathematical idea in words before calculating.');
 presetMarks($('marks'),activePreset);
 $('hint').hidden=true;$('hintBtn').textContent='Show hint';
 $('reset').hidden=id==='explain';$('hintBtn').hidden=id==='explain';
 $('mode').onchange=()=>{mode=$('mode').value;toggleBoundary();resetReveal()};
 toggleBoundary();resetReveal();
 document.querySelectorAll('[data-device]').forEach(b=>b.classList.toggle('active',b.dataset.device===id));
}
function toggleBoundary(){if(inputs.b)inputs.b.parentElement.hidden=!['between','outside'].includes(mode);}
function values(){return Object.fromEntries(Object.entries(inputs).map(([k,i])=>[k,i.value.trim()===''?NaN:Number(i.value)]));}
function resetReveal(){revealed=0;update();}
function calculate(){
 if(id==='explain')return {steps:[{heading:'Explanation',math:'',why:activePreset?.note||''}],visual:null,warning:''};
 const result=solve(id,values(),mode);
 // Apply the question's final rounding only after calculating with full precision.
 const spec={
  'LC 2026 P2 Q2 (b)(i)':[1,'minutes'],
  'LC 2025 P2 Q10 (b)':[1,''],
  'LC 2022 P2 Q5 (a)(i–ii)':[4,''],
  'LC 2022 P2 Q5 (a)(iii)':[4,'']
 }[activePreset?.ref];
 if(spec&&result.visual?.type==='interval'){
  const [digits,unit]=spec,{lo,hi}=result.visual;
  result.steps.push({heading:'Round the endpoints',math:'('+lo.toFixed(digits)+', '+hi.toFixed(digits)+')'+(unit?'\\,\\text{'+unit+'}':'')});
 }
 return result;
}
function update(){
 try{current=calculate();$('error').hidden=true;}catch(e){current=null;$('error').textContent=e.message;$('error').hidden=false;}
 const steps=current?.steps||[];
 revealed=Math.min(revealed,steps.length);
 $('steps').replaceChildren(...steps.slice(0,revealed).map((s,i)=>{const a=mk('article',undefined,'step');a.append(mk('h3',(i+1)+'. '+s.heading));if(s.math){
   const lines=mk('div',undefined,'formula');
   for(const line of s.math.split('\n'))lines.append(equation(line));
   a.append(lines);
  }
  if(s.why){const why=mk('p');richText(why,s.why);a.append(why)}
  return a}));
 $('next').disabled=!current||revealed>=steps.length;$('all').disabled=!current||revealed>=steps.length;
 $('next').textContent=revealed?'Reveal next step':'Reveal first step';
 const full=!!current&&revealed===steps.length;
 $('note').hidden=!full||!activePreset?.note||id==='explain';if(!$('note').hidden)richText($('note'),activePreset.note);else $('note').replaceChildren();
 $('warning').hidden=!full||!current?.warning;$('warning').textContent=current?.warning||'';
 $('visual').hidden=!full||!current?.visual;$('caption').hidden=$('visual').hidden;
 if(!$('visual').hidden)draw(current.visual);
 $('speech').hidden=!revealed||!('speechSynthesis' in window);
}
$('next').onclick=()=>{revealed++;update()};
$('all').onclick=()=>{revealed=current?.steps.length||0;update()};
$('reset').onclick=()=>activePreset?renderFields(activePreset.values):loadDevice(id);
$('hintBtn').onclick=()=>{$('hint').hidden=!$('hint').hidden;$('hintBtn').textContent=$('hint').hidden?'Show hint':'Hide hint'};
$('read').onclick=()=>{if(!('speechSynthesis'in window))return;window.speechSynthesis.cancel();let t=[...$('steps').children].map(spokenText).join('. ')+($('note').hidden?'':' '+spokenText($('note')));t=t.replace(/\.{2,}/g,'.').replace(/x̄/g,'sample mean').replace(/p̂/g,'sample proportion').replace(/μ₀/g,'claimed population mean').replace(/μ/g,'population mean').replace(/σ/g,'standard deviation').replace(/H₀/g,'null hypothesis').replace(/H₁/g,'alternative hypothesis').replace(/√/g,' square root of ').replace(/Φ/g,'normal cumulative probability at ').replace(/±/g,' plus or minus ').replace(/≈/g,' approximately ').replace(/≤/g,' less than or equal to ').replace(/≠/g,' not equal to ').replace(/×/g,' times ');const u=new SpeechSynthesisUtterance(t);u.lang='en-IE';u.rate=.9;window.speechSynthesis.speak(u)};
$('stop').onclick=()=>window.speechSynthesis?.cancel();
function draw(v){
 const c=$('visual'),g=c.getContext('2d'),W=c.width,H=c.height;g.clearRect(0,0,W,H);g.fillStyle='white';g.fillRect(0,0,W,H);
 g.font='16px system-ui';g.textAlign='center';g.fillStyle='#1d211f';
 if(v.type==='interval'){
  const min=Math.min(v.lo,v.claim??v.lo),max=Math.max(v.hi,v.claim??v.hi),delta=Math.max((max-min)*.2,1e-8),L=min-delta,R=max+delta,px=x=>50+(x-L)/(R-L)*(W-100);
  const y=95;g.strokeStyle='#aeb8b3';g.lineWidth=2;g.beginPath();g.moveTo(50,y);g.lineTo(W-50,y);g.stroke();
  g.strokeStyle='#006554';g.lineWidth=9;g.beginPath();g.moveTo(px(v.lo),y);g.lineTo(px(v.hi),y);g.stroke();
  for(const [x,txt,dy] of [[v.lo,fmt(v.lo,4),45],[v.hi,fmt(v.hi,4),45],[v.centre,fmt(v.centre,4),-25]]){g.strokeStyle='#1d211f';g.lineWidth=2;g.beginPath();g.moveTo(px(x),y-13);g.lineTo(px(x),y+13);g.stroke();g.fillStyle='#1d211f';g.fillText(txt,px(x),y+dy);}
  if(v.claim!==null&&v.claim!==undefined){g.fillStyle='#a12c2c';g.beginPath();g.arc(px(v.claim),y,7,0,Math.PI*2);g.fill();g.fillText('Claim '+fmt(v.claim,4),px(v.claim),y+82)}
  $('caption').textContent='Green: calculated interval. Centre = sample estimate. '+(v.claim==null?'':'Red marker = claim.');
 }else{
 const L=-Math.max(4,Math.min(10,Math.abs(v.left)+.5),Math.min(10,Math.abs(v.right)+.5)),R=-L,px=z=>40+(z-L)/(R-L)*(W-80),y=z=>163-126*Math.exp(-z*z/2),base=163,inside=z=>v.mode==='above'?z>=v.left:v.mode==='below'?z<=v.left:v.mode==='between'?z>=v.left&&z<=v.right:z<=v.left||z>=v.right;
 g.strokeStyle='#b9c3be';g.beginPath();g.moveTo(40,base);g.lineTo(W-40,base);g.stroke();
 g.fillStyle='rgba(0,101,84,.25)';for(let i=40;i<W-40;i++){const z=L+(i-40)/(W-80)*(R-L);if(inside(z))g.fillRect(i,y(z),1.2,base-y(z))}
 g.strokeStyle='#006554';g.lineWidth=2.5;g.beginPath();for(let i=0;i<=500;i++){let z=L+(R-L)*i/500;if(i===0)g.moveTo(px(z),y(z));else g.lineTo(px(z),y(z))}g.stroke();
 const marks=[0,v.left,...(['between','outside'].includes(v.mode)?[v.right]:[])];
 for(const z of [...new Set(marks.map(z=>Number(z.toFixed(5))))]){if(z<L||z>R)continue;g.strokeStyle='#263e33';g.beginPath();g.moveTo(px(z),base);g.lineTo(px(z),y(z));g.stroke();g.fillStyle='#1d211f';g.fillText(fmt(z,3),px(z),base+22)}
 $('caption').textContent='Standard normal distribution (Z). Shaded area represents the requested probability'+(id==='meantest'||id==='pvalue'?' (both tails).':'.');
 }
}
function setTab(tab){
 view=tab;document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===tab);b.setAttribute('aria-pressed',String(b.dataset.tab===tab))});
 $('exam').hidden=tab!=='exam';$('study').hidden=tab==='exam';$('tt5').hidden=tab!=='tt5';$('devices').hidden=tab!=='devices';$('lefttitle').textContent=tab==='tt5'?'Choose exercise':'Choose a device';
 if(tab==='tt5'&&!activePreset)setGroup('10.1');
 if(tab==='devices'&&activePreset)loadDevice(id==='explain'?'meantest':id);
 if(tab==='exam')loadArchive();
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
// Classification is a small pedagogical overlay. Question numbers, parts, descriptions,
// and source PDF page locations always come directly from the maintained archive.
const map={
 '2026-2-2':['size','meanci','meantest','pvalue'],'2025-2-10':['meanci','meantest','pvalue','sample'],
 '2024-2-7':['proptest'],'2023-2-8':['meanci','meantest','size'],'2022-2-5':['maxci','propci','meantest'],
 '2021-2-8':['meantest','pvalue'],'2020-2-8':['reverseprop','meantest','pvalue'],
 '2019-2-8':['propci','proptest','reversep'],'2018-2-2':['sample'],'2018-2-8':['propci','propsize','maxci','size'],
 '2017-2-8':['meantest','pvalue'],'2016-2-9':['meantest','meanci','sample','size','samplesize'],'2015-2-2':['meanci','meantest','pvalue']
};
const root='/past_papers_lc_maths_hl/';let questions=null,loading=false;
const short=q=>q.number<=6;
async function loadArchive(){
 if(questions){renderExam();return}if(loading)return;loading=true;$('count').textContent='Loading archive…';
 try{const response=await fetch(root+'catalogue.json');if(!response.ok)throw Error('Archive unavailable');const data=await response.json();questions=data.questions.filter(q=>q.paper==='2'&&Number(q.year)>=2015&&q.tags?.['1.7']);renderExam();}catch(e){$('loaderror').hidden=false;$('count').textContent='';}finally{loading=false;}
}
function link(label,href){let a=mk('a',label);a.href=href;a.target='_blank';a.rel='noopener';return a}
function showExamPreset(p){
 view='tt5';setTab('tt5');$('group').value='Leaving Cert';setGroup('Leaving Cert');$('preset').value=String(presets.indexOf(p));loadPreset(presets.indexOf(p));
}
function renderExam(){
 const len=$('length').value,skill=$('skill').value,terms=$('search').value.toLowerCase().trim().split(/\s+/);
 const all=questions||[],filtered=all.filter(q=>(!len||(len==='short')===short(q))&&(!skill||(map[q.id]||[]).includes(skill))&&terms.every(t=>[q.year,'Q'+q.number,q.tags['1.7'],q.skill,...(map[q.id]||[]).map(k=>devices[k].title)].join(' ').toLowerCase().includes(t)));
 $('count').textContent=filtered.length+' matches · '+all.filter(short).length+' shorts and '+all.filter(q=>!short(q)).length+' longs in the live 1.7 index';
 $('results').replaceChildren(...filtered.map(q=>{
  let row=mk('article',undefined,'examcard'),label=mk('div');label.append(mk('h3',q.year+' · Q'+q.number),mk('div',short(q)?'Short · Section A':'Long · Section B','sub'));
  let body=mk('div');body.append(mk('p',q.tags['1.7']));let tags=mk('div',undefined,'tags');
  for(const key of map[q.id]||[]){const b=mk('button',devices[key].title);b.onclick=()=>{setTab('devices');loadDevice(key)};tags.append(b)}
  body.append(tags);let links=mk('div',undefined,'links'),page=q.partPages?.['1.7']||q.first;
  links.append(link('Original question',root+'papers/'+q.year+'-P2.pdf#page='+page),link('Full worked solution',root+'worked/'+q.year+'-P2.pdf#page='+page),link('SEC marking scheme',root+'papers/'+q.year+'-scheme.pdf#page='+(q.marks||q.scheme)));
  body.append(links);let examples=presets.filter(p=>p.ref.startsWith('LC '+q.year+' P2 Q'+q.number+' '));
  if(examples.length){const p=mk('div',undefined,'tags');for(const ex of examples){const b=mk('button',ex.ref.replace(/^LC \d+ P2 Q\d+ /,''));b.onclick=()=>showExamPreset(ex);p.append(b)}body.append(mk('p','Interactive worked parts:','sub'),p)}
  const marks=examMarks(q.id);if(marks)body.append(marks);
  row.append(label,body);return row;
 }));
 if(!filtered.length)$('results').append(mk('p','No questions match these filters.','sub'));
}
for(const key of ['search','length','skill'])$(key).addEventListener('input',()=>questions&&renderExam());
loadDevice('meantest');
function openLink(){
 if(location.hash==='#exam')setTab('exam');
 else if(location.hash==='#tt5')setTab('tt5');
 else if(location.hash.startsWith('#device=')){
  const key=new URLSearchParams(location.hash.slice(1)).get('device');
  if(Object.hasOwn(devices,key)){setTab('devices');loadDevice(key)}
 }
 else if(location.hash.startsWith('#example=')){
  const ref = new URLSearchParams(location.hash.slice(1)).get('example');
  const p=presets.find(item=>item.ref===ref);
  if(p){showExamPreset(p);$('all').click()}
 }
}
openLink();
window.addEventListener('hashchange',openLink);
