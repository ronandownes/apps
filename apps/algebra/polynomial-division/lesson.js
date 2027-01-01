'use strict';
const $=id=>document.getElementById(id);
let group=0,pos=0,choice=0,mode='blank',level=0,language=1;
const state=new Map(),instance=()=>group+'-'+pos;
function record(){if(!state.has(instance()))state.set(instance(),{values:[],attempted:false,solved:false,feedback:'',levels:{}});return state.get(instance())}
const here=()=>tasks[group][pos], current=()=>here().methods[choice];
function tex(el,raw){
 for(const [i,t] of raw.split('$').entries()){
  if(i%2){
   if(!Object.hasOwn(notation,t))throw Error('Missing notation '+t);
   const math=document.createElementNS('http://www.w3.org/1998/Math/MathML','math');
   math.innerHTML=notation[t];el.append(math);
  }else if(t)el.append(document.createTextNode(t));
 }
}
const say=(...s)=>s[language];
function wording(t){
 if(language===1)return t;
 return t.replace('No remainder.',say('The remainder is zero.','','The division is exact.'))
 .replace('so the quotient is',say('so the answer (quotient) is','','hence the quotient is'))
 .replace('Two coefficients known. Match',say('Find the missing number. Compare','','Equate coefficients of'))
 .replace('Write the coefficients in descending powers of $x$.',say('List the numbers in front of each power, highest first.','','Order the coefficients by descending powers of $x$.'))
 .replace('Treat $y$ as constant.',say('Keep $y$ fixed.','','Work in powers of $x$, holding $y$ constant.'))
 .replace('Check the middle term',say('Add the two middle terms','','Verify the coefficient of $x$'))
 .replace('Which two quantities have been cubed?',say('Find the two cubes.','','Identify the two cube roots.'));
}
function fit(){
 let f=$('formula'),sz=Math.min(62,Math.max(24,Math.round(innerWidth*.039)));f.style.fontSize=sz+'px';
 while(f.getBoundingClientRect().width>$('source').clientWidth-20&&sz>14)f.style.fontSize=(--sz)+'px';
 const b=$('board'),area=$('work'),l=$('lines');
 b.classList.toggle('stack',current().kind==='synth'&&area.clientWidth<675&&area.clientHeight>300);
 for(let n=Math.min(34,Math.max(18,Math.round(area.clientWidth/(current().rows?39:31))));n>=12;n--){
  b.style.fontSize=n+'px';
  if(b.scrollWidth<=area.clientWidth+1&&l.scrollWidth<=l.clientWidth+1&&b.getBoundingClientRect().height<=area.clientHeight-2&&b.scrollHeight<=area.clientHeight)break;
 }
}
function reference(on){
 $('resource').setAttribute('aria-expanded',on);$('reference').hidden=!on;
 $('resource').textContent=on?'Close help':'AF.3(c) · Help';$('reference').scrollTop=0;
 $('work').inert=on;$('response').inert=on;
}
function show(){
 reference(false);drawLevel();
 const n=current().steps.length;
 for(const id of ['blank','steps','worked'])$(id).setAttribute('aria-pressed',mode===id);
 $('status').textContent=level+' / '+n;
 $('undo').disabled=level===0;$('reveal').textContent=level===n?(pos===6?'Restart':'Next ›'):'Reveal ›';
 $('response').hidden=!(pos&&level===0);$('work').style.visibility=$('response').hidden?'':'hidden';
 record().levels[current().name]=[mode,level];
}
function make(){
 const b=$('board'),l=document.createElement('div');l.id='lines';b.replaceChildren();
 prepareLines(current(),b,l);b.append(l);fit();show();
}
function feedback(key){
 const words={
 start:['Try the question. Use a minus sign for negative numbers.','Enter the signed coefficients. Use 0 for a missing term.','Enter each coefficient with its sign, including zero coefficients.'],
 empty:['Fill every box. Use 0 if needed.','Enter a whole number in each box, including any zeros.','Enter an integer in every coefficient position.'],
 lead:['Divide the first term by the first term of the divisor.','Find the leading term by dividing the highest powers, including their coefficients.','Compare the leading coefficients in the product of divisor and quotient.'],
 constant:['Check the sign on the last term. Divide the two last terms.','Divide the last term by the last term of the divisor. Keep the signs.','The final terms must multiply to the last term of the dividend. Check their signs.'],
 middle:['Try multiplying back. Which two products make the next term?','Compare the two products that give the next power. Remember that their sum can be zero.','Equate coefficients of the second highest power of x, allowing for cancellation.'],
 cube:['Multiply the two cube roots once.','The middle term is the product of the two cube roots, taken once.','Use ab for the middle term in the difference of cubes.'],
 good:['Correct. Multiply back to check.','Correct. Can you explain how the divisor and quotient produce the middle terms?','Correct. Verify the identity by re-expanding the product.'],
 exit:['Correct. Add 1 to the dividend. What happens to the remainder?','Correct. If the dividend increases by 1, what changes in the quotient and remainder?','Correct. Justify the effect of adding 1 to the dividend while fixing the divisor.']
 };
 $('feedback').textContent=words[key||'start'][language];record().feedback=key;
}
function response(){
 const q=here().answer,xy=here().xy,rec=record(),fields=$('fields');fields.replaceChildren();
 $('predict').textContent=say('Which numbers go in the boxes?','What are the coefficients of the quotient?','Determine the signed coefficients of the quotient.');
 const terms=q.length===2?['x','']:xy?['x²','xy','y²']:['x²','x',''];
 terms.forEach((v,i)=>{
  if(i)fields.append(' + ');
  const box=document.createElement('input');box.type='text';box.autocomplete='off';box.maxLength=6;
  box.setAttribute('aria-label',v?'Coefficient of '+v:'Constant coefficient');
  box.value=rec.values[i]||'';
  box.oninput=()=>{rec.values[i]=box.value;box.classList.remove('ok');box.removeAttribute('aria-invalid');rec.solved=false;feedback('start')};
  fields.append(box,v);
 });
 feedback(rec.feedback);
}
$('tryit').onsubmit=e=>{
 e.preventDefault();const inputs=[...$('fields').children],q=here().answer,rec=record();
 const nums=inputs.map(i=>i.value.trim().replace(/−/g,'-'));
 const empty=nums.findIndex(s=>!/^[-+]?\d+$/.test(s));
 if(empty>=0){feedback('empty');inputs[empty].focus();return}
 rec.attempted=true;let wrong=-1;
 inputs.forEach((el,i)=>{const ok=Number(nums[i])===q[i];el.classList.toggle('ok',ok);el.setAttribute('aria-invalid',!ok);if(!ok&&wrong<0)wrong=i});
 rec.solved=wrong<0;
 if(wrong<0){feedback(pos===6?'exit':'good');return}
 feedback(wrong===0?'lead':wrong===q.length-1?'constant':group===2?'cube':'middle');
 inputs[wrong].select();
};
$('retry').onclick=()=>{const r=record();r.values=[];r.solved=false;r.feedback='';response();$('fields').firstElementChild.focus()};
function present(){
 const first=!pos;
 $('where').textContent=first?'Worked example':'Your turn · '+pos+'/6';
 $('prompt').textContent=(group===0&&first)?say('Simplify the fraction.','Simplify this algebraic fraction.','Simplify the expression subject to the given restriction.'):
 (group===1&&pos===6)?say('Area ÷ width gives length. Find the missing side.','A rectangle’s area is divided by its width. Find its length.','Determine the length of a rectangle from this area-to-width ratio.'):
 say('Divide. There is no remainder.','Find the quotient. The remainder is zero.','Determine the quotient, given that the division is exact.');
 $('formula').replaceChildren();tex($('formula'),'$'+here().problem+'$');
 $('method').replaceChildren(...here().methods.map((m,i)=>new Option(m.name,i)));$('method').value=choice;
 for(const e of document.querySelectorAll('[data-set]'))e.setAttribute('aria-pressed',Number(e.dataset.set)===group);
 $('prev').disabled=pos===0;$('next').disabled=pos===6;$('q').value=pos;
 response();make();
}
function go(g,j,preserve=false){
 if(j<0||j>6)return;
 const name=preserve?current().name:null;
 group=g;pos=j;choice=Math.max(0,here().methods.findIndex(m=>m.name===name));mode='blank';level=0;
 present();
 const key=['linear','quadratic','cubes'][g]+'-'+j;
 if(location.hash!=='#'+key)try{history.replaceState(null,'','#'+key)}catch{}
}
function action(m,k){
 if(k>0&&pos&&!record().attempted){reference(false);feedback('empty');const first=[...$('fields').children].find(el=>!el.value.trim());(first||$('fields').firstElementChild).focus();return}
 level=Math.max(0,Math.min(current().steps.length,k));mode=level?m:'blank';show();
}
for(let i=1;i<=6;i++)$('q').append(new Option('Q'+i,i));
for(const e of document.querySelectorAll('[data-set]'))e.onclick=()=>go(Number(e.dataset.set),0);
$('prev').onclick=()=>go(group,pos-1,true);$('next').onclick=()=>go(group,pos+1,true);
$('q').onchange=e=>go(group,Number(e.target.value),true);
$('method').onchange=e=>{const before=mode;choice=Number(e.target.value);
 [mode,level]=before==='worked'?['worked',current().steps.length]:before==='blank'?['blank',0]:record().levels[current().name]||['steps',1];make()};
$('blank').onclick=()=>action('blank',0);
$('steps').onclick=()=>action('steps',mode==='steps'?level+1:1);
$('worked').onclick=()=>action('worked',current().steps.length);
$('undo').onclick=()=>action('steps',level-1);
$('reveal').onclick=()=>level===current().steps.length?(pos===6?go(group,0):go(group,pos+1,true)):action('steps',level+1);
$('register').onchange=e=>{language=Number(e.target.value);present()};
$('resource').onclick=()=>reference($('reference').hidden);
$('print').onclick=()=>window.print();
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='INPUT')return;
 if(!$('reference').hidden){if(e.key==='Escape'){reference(false);$('resource').focus()}return}
 if(e.target.tagName==='SELECT'&&['ArrowDown','ArrowUp','ArrowLeft','ArrowRight',' '].includes(e.key))return;
 if(e.key===' '&&e.target.tagName==='BUTTON')return;
 const id={b:'blank',s:'steps',a:'worked',arrowright:'reveal',arrowleft:'undo',pageup:'prev',pagedown:'next',' ':'reveal'}[e.key.toLowerCase()];
 if(id){e.preventDefault();$(id).click()}
});
window.addEventListener('resize',fit);
function start(){const m=location.hash.match(/^#(linear|quadratic|cubes)-([0-6])$/);go(m?['linear','quadratic','cubes'].indexOf(m[1]):0,m?Number(m[2]):0)}
window.addEventListener('hashchange',start);start();document.fonts.ready.then(fit);
