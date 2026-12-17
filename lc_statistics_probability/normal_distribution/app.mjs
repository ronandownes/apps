import {clip,zText,pText,table,idx,tableArea,left,right,interval,pageOf,inverse,twoTail,zScore,lessons,literacyCount,literacyQuestion,shuffle,question,paperLinks} from './normal.mjs';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const round=z=>Math.round(z*100)/100;
let id='bell',mode='concept',q=null,answered=false,score={},literacyDeck=[],sheet=[],showAnswers=false,selection=null,tablePage=37;
let state={z:1.52,a:-1.25,b:1.52,boundary:'b',tail:'right',p:9357,mu:80,sd:10,x:95};
let lastId=null,lastMode=null,drag=null;
const nav=$('#nav'),content=$('#content');
nav.innerHTML=lessons.map((l,i)=>'<a href="#'+l.id+'" data-id="'+l.id+'"><span>'+String(i+1).padStart(2,'0')+'</span>'+esc(l.short)+'</a>').join('');
$('#lesson-select').innerHTML=lessons.map((l,i)=>'<option value="'+l.id+'">'+(i+1)+'. '+esc(l.title)+'</option>').join('');
function navigate(to,m='concept'){const hash='#'+to+(m==='concept'?'':'/'+m);if(location.hash===hash)renderRoute();else location.hash=hash;}
$('#lesson-select').onchange=e=>navigate(e.target.value);
$('#prev').onclick=()=>navigate(lessons[Math.max(0,lessons.findIndex(l=>l.id===id)-1)].id);
$('#next').onclick=()=>navigate(lessons[Math.min(lessons.length-1,lessons.findIndex(l=>l.id===id)+1)].id);
$$('.tabs button').forEach(b=>b.onclick=()=>navigate(id,b.dataset.mode));
$('#fullscreen').onclick=async()=>{if(document.fullscreenElement){await document.exitFullscreen().catch(()=>{});document.body.classList.remove('focus');}else if(document.body.classList.contains('focus')){document.body.classList.remove('focus');}else{document.body.classList.add('focus');await document.documentElement.requestFullscreen?.().catch(()=>{});}};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)document.body.classList.remove('focus');$('#fullscreen').textContent=document.fullscreenElement?'⛶ Exit full screen':'⛶ Full screen';});
function resetState(){state={z:id==='negative'?-1.52:1.52,a:-1.25,b:1.52,boundary:'b',tail:'right',p:9357,mu:80,sd:10,x:95};selection=null;tablePage=37;}
function renderRoute(){
 let [step,m]=location.hash.slice(1).split('/');id=lessons.some(l=>l.id===step)?step:'bell';mode=['practice','worksheet'].includes(m)?m:'concept';
 if(lastId!==id){resetState();q=null;answered=false;sheet=[];showAnswers=false;}if(lastMode!==mode){q=null;answered=false;sheet=[];selection=null;}
 lastId=id;lastMode=mode;const l=lessons.find(l=>l.id===id),i=lessons.indexOf(l);
 $('#title').textContent=l.title;$('#lesson-select').value=id;$('#prev').disabled=i===0;$('#next').disabled=i===lessons.length-1;
 $$('#nav a').forEach(a=>{a.classList.toggle('selected',a.dataset.id===id);if(a.dataset.id===id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 $$('.tabs button').forEach(b=>{b.classList.toggle('active',b.dataset.mode===mode);b.setAttribute('aria-pressed',String(b.dataset.mode===mode));});
 if(mode==='practice')renderPractice();else if(mode==='worksheet')renderSheet();else renderConcept();
}
addEventListener('hashchange',renderRoute);
const W=600,H=240,base=193,pad=32,X=z=>pad+(z+4)*(W-2*pad)/8,Y=z=>base-155*Math.exp(-z*z/2);
function curvePath(a,b,closed=false){let s=closed?'M '+X(a)+' '+base+' L '+X(a)+' '+Y(a):'M '+X(a)+' '+Y(a);for(let n=1;n<=160;n++){let z=a+(b-a)*n/160;s+=' L '+X(z).toFixed(2)+' '+Y(z).toFixed(2);}return s+(closed?' L '+X(b)+' '+base+' Z':'');}
function graphic(v,interactive=false){
 if(!v)return '';let spans=[],marks=[];const tail=v.tail||'left';if(v.kind==='between'){spans=[[v.a,v.b]];marks=[v.a,v.b];}else{let z=v.z;marks=[z];if(tail==='left')spans=[[-4,z]];if(tail==='right')spans=[[z,4]];if(tail==='both'){spans=[[-4,-Math.abs(z)],[Math.abs(z),4]];marks=[-Math.abs(z),Math.abs(z)];}}
 const marker=(z,i)=>'<line x1="'+X(z)+'" x2="'+X(z)+'" y1="'+Y(z)+'" y2="'+(base+9)+'" stroke="#245b96" stroke-width="2.4"/><circle cx="'+X(z)+'" cy="'+Y(z)+'" r="5" fill="#245b96"/><rect x="'+(X(z)-27)+'" y="'+(Math.max(3,Y(z)-29))+'" width="54" height="23" rx="4" fill="white" stroke="#a8bfd5"/><text x="'+X(z)+'" y="'+(Math.max(3,Y(z)-29)+16)+'" text-anchor="middle" fill="#245b96" font-size="12" font-weight="650">'+zText(z)+'</text>';
 let label=v.kind==='between'?'Area between '+zText(v.a)+' and '+zText(v.b):'Normal curve, '+tail+' region at z '+zText(v.z);
 let ticks=Array.from({length:7},(_,i)=>i-3).map(z=>'<line x1="'+X(z)+'" y1="'+base+'" x2="'+X(z)+'" y2="'+(base+5)+'" stroke="#909ba5"/><text x="'+X(z)+'" y="'+(base+20)+'" text-anchor="middle" fill="#5e6871" font-size="12">'+z+'</text>').join('');
 let real=v.mu!==undefined?Array.from({length:7},(_,i)=>i-3).map(z=>'<text x="'+X(z)+'" y="'+(base+38)+'" text-anchor="middle" fill="#5e6871" font-size="11">'+(v.mu+z*v.sd)+'</text>').join(''):'';
 return '<svg class="graph" '+(interactive?'id="curve" role="slider" tabindex="0" aria-label="Adjust z-value using the arrow keys" aria-valuemin="-3.09" aria-valuemax="3.09" aria-valuenow="'+(v.z??(state.boundary==='a'?v.a:v.b))+'"':'role="img" aria-label="'+esc(label)+'"')+' viewBox="0 0 '+W+' '+H+'"><line x1="'+pad+'" x2="'+(W-pad)+'" y1="'+base+'" y2="'+base+'" stroke="#8c96a0"/>'+spans.map(s=>'<path d="'+curvePath(...s,true)+'" fill="#a8c8e8" fill-opacity=".72"/>').join('')+'<line x1="'+X(0)+'" x2="'+X(0)+'" y1="'+Y(0)+'" y2="'+base+'" stroke="#9ba5ae" stroke-dasharray="4 4"/><path d="'+curvePath(-4,4)+'" fill="none" stroke="#344653" stroke-width="2.5"/>'+ticks+real+marks.map(marker).join('')+'<text x="'+(W-7)+'" y="'+(base+20)+'" text-anchor="end" font-size="12" fill="#5e6871">z</text>'+(real?'<text x="'+(W-7)+'" y="'+(base+38)+'" text-anchor="end" font-size="12" fill="#5e6871">x</text>':'')+'</svg>';
}
function currentZ(){if(id==='between')return state[state.boundary];if(id==='inverse')return inverse(state.p).z;if(id==='standardise')return round(clip(zScore(state.x,state.mu,state.sd),-3.09,3.09));return state.z;}
function visual(){let z=currentZ();if(id==='between')return {kind:'between',a:state.a,b:state.b};return {kind:'one',z,tail:id==='right'?'right':id==='p_value'?'both':id==='standardise'?state.tail:'left',...(id==='standardise'?{mu:state.mu,sd:state.sd}:{})};}
function setZ(z){z=round(clip(z,-3.09,3.09));if(id==='positive')z=Math.abs(z);if(id==='negative')z=-Math.abs(z);if(id==='between'){if(state.boundary==='a')state.a=Math.min(z,state.b-.01);else state.b=Math.max(z,state.a+.01);state.a=round(state.a);state.b=round(state.b);}else if(id==='inverse')state.p=left(z);else if(id==='standardise')state.x=round(state.mu+z*state.sd);else state.z=z;syncConcept();}
function slider(name,label,min,max,step,value,display){return '<div class="control"><label for="'+name+'">'+label+'</label><input id="'+name+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"><output id="'+name+'-out" for="'+name+'">'+display+'</output></div>'}
function tableMarkup(practice=false){return '<section class="panel" aria-label="Electronic normal table"><h2>Normal table</h2><p class="muted">Cumulative probability Φ(z) · positive z-values only</p><div class="switch" id="pages"><button data-page="36">Page 36 · 0.0–1.0</button><button data-page="37">Page 37 · 1.1–3.0</button></div>'+(practice?'':'<div class="controls">'+slider('row','Row',0,30,1,15,'1.5')+slider('col','Column',0,9,1,2,'0.02')+'</div>')+'<div class="tablebox" id="tablebox"><table class="ztable" id="ztable" aria-label="Positive z cumulative normal probabilities"></table></div><div class="lookup"><span id="selection-label"></span><strong id="selection-value"></strong></div><p class="table-help">'+(practice?'Select any cell to read its value. Find the row and column yourself.':'Slide either control or drag your mouse across cells. On a touchscreen, use the sliders or tap a cell.')+'</p></section>';}
function paintTable(force=false){
 const el=$('#ztable');if(!el)return;let val=mode==='concept'?idx(currentZ()):selection;
 if(force||el.dataset.page!==String(tablePage)){
  const start=tablePage===36?0:11,end=tablePage===36?10:30;
  el.innerHTML='<thead><tr><th scope="col">z</th>'+Array.from({length:10},(_,c)=>'<th scope="col" data-c="'+c+'">'+(c/100).toFixed(2)+'</th>').join('')+'</tr></thead><tbody>'+Array.from({length:end-start+1},(_,i)=>i+start).map(r=>'<tr><th scope="row" data-r="'+r+'">'+(r/10).toFixed(1)+'</th>'+Array.from({length:10},(_,c)=>'<td tabindex="0" role="button" aria-label="z '+zText((r*10+c)/100)+', area '+pText(table[r*10+c])+'" data-i="'+(r*10+c)+'">'+pText(table[r*10+c])+'</td>').join('')+'</tr>').join('')+'</tbody>';el.dataset.page=tablePage;
 }
 $$('#pages button').forEach(b=>{b.classList.toggle('active',Number(b.dataset.page)===tablePage);b.setAttribute('aria-pressed',String(Number(b.dataset.page)===tablePage));});
 $$('#ztable .selected-cell, #ztable .cross').forEach(e=>e.classList.remove('selected-cell','cross'));
 if(val!==null){let r=Math.floor(val/10),c=val%10;$$('#ztable td').forEach(td=>{let i=Number(td.dataset.i);if(Math.floor(i/10)===r||i%10===c)td.classList.add('cross');if(i===val)td.classList.add('selected-cell');});$('#ztable th[data-r="'+r+'"]')?.classList.add('cross');$('#ztable th[data-c="'+c+'"]')?.classList.add('cross');
 $('#selection-label').textContent='Row '+(r/10).toFixed(1)+' + column '+(c/100).toFixed(2)+' = z '+zText(val/100);$('#selection-value').textContent=pText(table[val]);}
 else{$('#selection-label').textContent='Select a table cell';$('#selection-value').textContent='';}
}
function selectCell(i){if(mode==='concept'){const sign=id==='negative'?-1:id==='positive'?1:currentZ()<0?-1:1;setZ(sign*i/100);}else{selection=i;paintTable();}}
function bindTable(){
 $('#pages')?.addEventListener('click',e=>{let b=e.target.closest('[data-page]');if(!b)return;tablePage=Number(b.dataset.page);paintTable(true);});
 const el=$('#ztable');if(!el)return;
 el.addEventListener('pointerdown',e=>{let cell=e.target.closest('[data-i]');if(!cell)return;selectCell(Number(cell.dataset.i));if(e.pointerType==='mouse'){drag={type:'table',pointer:e.pointerId};el.setPointerCapture(e.pointerId);e.preventDefault();}});
 el.addEventListener('pointermove',e=>{if(drag?.type!=='table'||drag.pointer!==e.pointerId)return;let cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-i]');if(cell)selectCell(Number(cell.dataset.i));});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,()=>{drag=null;});
 el.addEventListener('keydown',e=>{const cell=e.target.closest('[data-i]');if(!cell)return;let i=Number(cell.dataset.i);if(['Enter',' '].includes(e.key)){e.preventDefault();selectCell(i);}else if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();i=clip(i+({ArrowRight:1,ArrowLeft:-1,ArrowUp:-10,ArrowDown:10}[e.key]),0,309);if(pageOf(i/100)!==tablePage){tablePage=pageOf(i/100);paintTable(true);}selectCell(i);$('#ztable [data-i="'+i+'"]')?.focus();}});
}
function result(){
 let z=currentZ(),v=tableArea(z),l=left(z),r=right(z),zt=zText(z),mag=zText(Math.abs(z));
 let lines=[],eq='';
 if(id==='bell'){lines=['z = '+zt+' means '+(z===0?'exactly at the mean':mag+' standard deviations '+(z<0?'below':'above')+' the mean')+'.','Total area = 1. Area on either side of the mean = 0.5000.'];eq='P(Z ≤ '+zt+') = '+pText(l);}
 if(id==='positive'){lines=['1. Read the row '+(Math.floor(idx(z)/10)/10).toFixed(1)+'.','2. Move across to column '+(idx(z)%10/100).toFixed(2)+'.'];eq='P(Z ≤ '+zt+') = '+pText(v);}
 if(id==='negative'){lines=['1. Reflect '+zt+' to '+mag+'.','2. Look up Φ('+mag+') = '+pText(v)+'.','3. Subtract the table value from 1.'];eq='P(Z ≤ '+zt+') = 1 − '+pText(v)+' = '+pText(l);}
 if(id==='right'){lines=['1. The table gives Φ('+mag+') = '+pText(v)+'.',z<0?'2. Left area at '+zt+' = 1 − '+pText(v)+' = '+pText(l)+'.':'2. Left area at '+zt+' = '+pText(l)+'.','3. Right area = 1 − left area.'];eq='P(Z > '+zt+') = 1 − '+pText(l)+' = '+pText(r);}
 if(id==='between'){let a=state.a,b=state.b;lines=['Lower boundary: Φ('+zText(a)+') = '+pText(left(a))+'.'+(a<0?' (Use symmetry.)':''),'Upper boundary: Φ('+zText(b)+') = '+pText(left(b))+'.'+(b<0?' (Use symmetry.)':''),'Subtract the lower cumulative area from the upper cumulative area.'];eq='P('+zText(a)+' < Z < '+zText(b)+') = '+pText(left(b))+' − '+pText(left(a))+' = '+pText(interval(a,b));}
 if(id==='inverse'){const inv=inverse(state.p);lines=['1. Desired left area: '+pText(state.p)+'.',state.p<5000?'2. Look for its complement: 1 − '+pText(state.p)+' = '+pText(inv.target)+'.':'2. Find the closest area inside the table.','3. Closest table entry: '+pText(inv.tableValue)+'. Read row + column.'+(state.p<5000?' Attach the negative sign.':'')];eq='z ≈ '+zt+'  ·  Φ(z) = '+pText(l);}
 if(id==='standardise'){const exact=zScore(state.x,state.mu,state.sd),outside=Math.abs(exact)>3.09;lines=['z = (x − μ) / σ = ('+state.x+' − '+state.mu+') / '+state.sd+' = '+exact.toFixed(2)+'.',outside?'Outside the printed range. Change x, μ or σ to use the table.':'Use the table at the z-value rounded to two decimal places.'];eq=outside?'z lies beyond the printed table.':(state.tail==='left'?'P(X ≤ ':'P(X > ')+state.x+') ≈ '+pText(state.tail==='left'?l:r);}
 if(id==='p_value'){let q=right(Math.abs(z));lines=['1. Find the right tail beyond |z| = '+mag+'.','2. Φ('+mag+') = '+pText(v)+'; right tail = 1 − '+pText(v)+' = '+pText(q)+'.','3. Both tails have equal area. Double that area.'];eq='p = 2 × '+pText(q)+' = '+pText(twoTail(z));}
 return lines.map(s=>'<div>'+esc(s)+'</div>').join('')+'<div class="equation">'+esc(eq)+'</div>';
}
function syncConcept(){
 let z=currentZ(),i=idx(z);tablePage=pageOf(z);let g=$('#curve');if(g){let tmp=document.createElement('div');tmp.innerHTML=graphic(visual(),true);g.innerHTML=tmp.firstElementChild.innerHTML;g.setAttribute('aria-valuenow',z);}
 let input=$('#z');if(input){input.value=z;$('#z-out').textContent=zText(z);}
 for(let k of ['a','b'])if($('#'+k)){$('#'+k).value=state[k];$('#'+k+'-out').textContent=zText(state[k]);}
 if(id==='standardise'){const xInput=$('#x');xInput.min=Math.ceil((state.mu-3.09*state.sd)*4)/4;xInput.max=Math.floor((state.mu+3.09*state.sd)*4)/4;}if($('#p')){$('#p').value=state.p;$('#p-out').textContent=pText(state.p);}
 for(let k of ['mu','sd','x'])if($('#'+k)){$('#'+k).value=state[k];$('#'+k+'-out').textContent=String(state[k]);}
 if($('#row')){$('#row').value=Math.floor(i/10);$('#row-out').textContent=(Math.floor(i/10)/10).toFixed(1);$('#col').value=i%10;$('#col-out').textContent=(i%10/100).toFixed(2);}
 $('#result').innerHTML=result();paintTable();
}
function graphBind(){
 let g=$('#curve'); if(!g)return;
 function move(e){const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(g.getScreenCTM().inverse());let z=clip(point.x-pad,0,W-2*pad)/(W-2*pad)*8-4;if(id==='between'&&e.type==='pointerdown'){state.boundary=Math.abs(z-state.a)<Math.abs(z-state.b)?'a':'b';$$('[data-boundary]').forEach(b=>b.classList.toggle('active',b.dataset.boundary===state.boundary));}setZ(z);}
 g.addEventListener('pointerdown',e=>{g.setPointerCapture(e.pointerId);drag={type:'curve',pointer:e.pointerId};move(e);});
 g.addEventListener('pointermove',e=>{if(drag?.type==='curve'&&drag.pointer===e.pointerId)move(e);});
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])g.addEventListener(ev,()=>drag=null);
 g.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();setZ(currentZ()+(e.key==='ArrowRight'?.01:-.01));}});
}
function renderConcept(){
 const l=lessons.find(l=>l.id===id);let intro='<p class="intro">'+esc(l.intro)+'</p>';
 if(id==='literacy'){content.innerHTML=intro+'<section class="panel"><h2>Language, symbols and reasoning</h2><p>Work through '+literacyCount+' different literacy questions. They cover interpreting z, the normal curve, probability language, table reading, symmetry, inverse lookup, standardisation and p-values.</p><button class="primary" id="start">Start literacy assessment</button></section>';$('#start').onclick=()=>navigate(id,'practice');return;}
 if(id==='exam'){content.innerHTML=intro+'<div class="grid"><section class="panel"><h2>Independent practice</h2><p>Try new, mixed questions built from the skills needed in Higher Level papers.</p><button class="primary" id="start">Start mixed practice</button></section><section class="panel"><h2>Actual examination questions</h2><div class="paper-list">'+paperLinks.map(r=>'<a class="paper-link" href="'+esc(r.url)+'" target="_blank" rel="noopener"><strong>'+r.y+' · Paper 2 · Q'+r.q+' '+esc(r.part)+'</strong><small>'+esc(r.focus)+'</small></a>').join('')+'</div></section></div>';$('#start').onclick=()=>navigate(id,'practice');return;}
 let z=currentZ(),controls='';
 if(id==='between')controls='<div class="switch"><span class="muted">Drag boundary:</span><button data-boundary="a">Lower</button><button data-boundary="b" class="active">Upper</button></div>'+slider('a','Lower',-3.09,3.09,.01,state.a,zText(state.a))+slider('b','Upper',-3.09,3.09,.01,state.b,zText(state.b));
 else if(id==='inverse')controls=slider('p','Left area',10,9990,1,state.p,pText(state.p));
 else if(id==='standardise'){controls=slider('mu','Mean μ',30,120,1,state.mu,state.mu)+slider('sd','SD σ',2,30,1,state.sd,state.sd)+slider('x','Value x',0,200,.25,state.x,state.x)+'<div class="switch"><span class="muted">Area:</span><button data-tail="left">Left</button><button data-tail="right" class="active">Right</button></div>';}
 else controls=slider('z','z-value',id==='positive'?0:-3.09,id==='negative'?0:3.09,.01,z,zText(z));
 content.innerHTML=intro+'<div class="grid"><section class="panel"><h2>'+ (id==='bell'?'The standard normal curve':'Visualise the probability')+'</h2>'+graphic(visual(),true)+'<p class="muted">Drag the blue point or move the sliders.</p><div class="controls">'+controls+'</div><div id="result" class="math-result" aria-live="polite"></div></section>'+tableMarkup()+'<section class="panel full"><h2>Check your understanding</h2><p>'+esc(l.goal)+'</p><div class="actions"><button id="start" class="primary">Practise this skill →</button><button id="ws">Six-question worksheet</button></div></section></div>';
 $('#start').onclick=()=>navigate(id,'practice');$('#ws').onclick=()=>navigate(id,'worksheet');
 $('#z')?.addEventListener('input',e=>setZ(Number(e.target.value)));
 $('#p')?.addEventListener('input',e=>{state.p=Number(e.target.value);syncConcept();});
 for(let k of ['mu','sd','x'])$('#'+k)?.addEventListener('input',e=>{state[k]=Number(e.target.value);state.x=clip(state.x,Math.ceil((state.mu-3.09*state.sd)*4)/4,Math.floor((state.mu+3.09*state.sd)*4)/4);syncConcept();});
 for(let k of ['a','b'])$('#'+k)?.addEventListener('input',e=>{state.boundary=k;$$('[data-boundary]').forEach(b=>b.classList.toggle('active',b.dataset.boundary===k));setZ(Number(e.target.value));});
 $$('[data-boundary]').forEach(b=>b.onclick=()=>{state.boundary=b.dataset.boundary;$$('[data-boundary]').forEach(c=>c.classList.toggle('active',c===b));syncConcept();});
 $$('[data-tail]').forEach(b=>b.onclick=()=>{state.tail=b.dataset.tail;$$('[data-tail]').forEach(c=>c.classList.toggle('active',c===b));syncConcept();});
 $('#row').oninput=e=>setZ((currentZ()<0?-1:1)*(Number(e.target.value)*10+Number($('#col').value))/100);
 $('#col').oninput=e=>setZ((currentZ()<0?-1:1)*(Number($('#row').value)*10+Number(e.target.value))/100);
 graphBind();bindTable();syncConcept();
}
function newQuestion(){let last=q?.prompt;if(id==='literacy'){if(!literacyDeck.length)literacyDeck=shuffle(Array.from({length:literacyCount},(_,i)=>i));q=literacyQuestion(literacyDeck.pop());}else{for(let n=0;n<10;n++){q=question(id);if(q.prompt!==last)break;}}answered=false;selection=null;tablePage=36;}
function renderPractice(){
 if(!q)newQuestion();let s=score[id]??{correct:0,total:0};
 content.innerHTML='<div class="grid"><section class="panel"><div class="practice-head"><span class="muted">'+esc(q.category)+'</span><span id="score" class="muted">Correct: '+s.correct+' / '+s.total+'</span></div><div class="prompt">'+esc(q.prompt)+'</div>'+graphic(q.visual)+'<div id="options" class="options">'+q.options.map((o,i)=>'<button class="option" data-option="'+i+'"><span class="letter">'+String.fromCharCode(65+i)+'</span><span>'+esc(o)+'</span></button>').join('')+'</div><div id="feedback" aria-live="polite" hidden></div><div class="actions" style="margin-top:12px"><button id="new" class="primary">Next question →</button><button id="reset">Reset score</button></div></section>'+(q.tableHint?tableMarkup(true):'<section class="panel"><h2>Think it through</h2><p class="muted">Read the language carefully. Decide what the question asks before selecting an answer.</p><button id="show-table">Open electronic table</button><div id="extra-table"></div></section>')+'</div>';
 $$('#options button').forEach(b=>b.onclick=()=>{if(answered)return;answered=true;const chosen=q.options[Number(b.dataset.option)],correct=chosen===q.answer;let s=score[id]??={correct:0,total:0};s.total++;if(correct)s.correct++;$('#score').textContent='Correct: '+s.correct+' / '+s.total;$$('#options button').forEach(c=>{if(q.options[Number(c.dataset.option)]===q.answer)c.classList.add('correct');else if(c===b)c.classList.add('wrong');c.disabled=true;});let f=$('#feedback');f.hidden=false;f.className='feedback '+(correct?'correct':'wrong');f.innerHTML='<strong>'+(correct?'Correct.':'Not quite.')+'</strong> '+esc(q.why);});
 $('#new').onclick=()=>{newQuestion();renderPractice();};$('#reset').onclick=()=>{score[id]={correct:0,total:0};newQuestion();renderPractice();};
 $('#show-table')?.addEventListener('click',()=>{$('#extra-table').innerHTML=tableMarkup(true);$('#show-table').hidden=true;bindTable();paintTable(true);});
 if(q.tableHint){bindTable();paintTable(true);}
}
function renderSheet(){
 if(!sheet.length){let used=new Set;for(let i=0;i<6;i++){let x;for(let a=0;a<30;a++){x=question(id);if(!used.has(x.prompt))break;}sheet.push(x);used.add(x.prompt);}}
 content.innerHTML='<section class="panel"><p class="intro">Name: ________________________ &nbsp; Date: __________________</p><p class="muted">Question 1 is worked. Complete questions 2–6 independently.</p><div class="actions no-print"><button id="regenerate">New worksheet</button><button id="toggle-answers">'+(showAnswers?'Hide answers':'Show answers')+'</button><button class="primary" id="print">Print / Save PDF</button></div><div class="worksheet-list">'+sheet.map((x,i)=>'<div class="worksheet-item"><strong>Question '+(i+1)+(i===0?' · Worked example':'')+'</strong><p class="question-text">'+esc(x.prompt)+'</p>'+graphic(x.visual)+(i===0||showAnswers?'<div class="solution"><strong>'+esc(x.answer)+'</strong><div>'+esc(x.why)+'</div></div>':('<ol type="A">'+x.options.map(o=>'<li>'+esc(o)+'</li>').join('')+'</ol><div class="workspace"></div>'))+'</div>').join('')+'</div></section>';
 $('#regenerate').onclick=()=>{sheet=[];renderSheet();};$('#toggle-answers').onclick=()=>{showAnswers=!showAnswers;renderSheet();};$('#print').onclick=()=>window.print();
}
renderRoute();
