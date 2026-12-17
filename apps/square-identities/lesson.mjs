import {example,worked,checkEntries,mix} from './model.mjs';
import {math,reading,identify,looking,problem,gridTask,checkProblem} from './tasks.mjs';

const stages=[
  ['reading','Reading'],['exposition','Exposition'],['concept','Concept builder'],
  ['fluency','Procedural fluency'],['problem-solving','Problem solving'],
  ['looking-back','Looking back'],['assessment','Formative assessment for learning']
];
const el=id=>document.getElementById(id);
const task=el('task'),feedback=el('feedback');
const lead=(title,body='')=>'<div class="kicker">Squaring a binomial</div><h1>'+title+'</h1>'+body;
const expression=s=>'<div class="expression">'+s.split(' = ').map(part=>'<span>'+part+'</span>').join(' = ')+'</div>';
const bar=s=>'<div class="bar">'+s+'</div>';
const button=(id,label,primary=false)=>'<button id="'+id+'"'+(primary?' class="primary"':'')+'>'+label+'</button>';
const explain=(good,copy)=>{
  feedback.className=good?'good':'retry';
  feedback.innerHTML=copy;
};
let current=example('sum'),stage='',turn=0,step=0,refined=false;
let score=0,attempts=0,previousProblem=null;
el('task-select').replaceChildren(...stages.map(([id,label])=>new Option(label,id)),new Option('Conjugates & perfect squares','AF82-a'));
el('task-select').onchange=e=>location.hash=e.target.value;
el('stages').innerHTML=stages.map(([id,label])=>'<a href="#'+id+'">'+label+'</a>').join('');
function updateRoute(){
  const hash=location.hash.slice(1);
  const old=/^AF8[234](?:-[a-f])?$/.test(hash);
  el('lesson').hidden=old;
  el('legacy').hidden=!old;
  stage=old?'legacy':stages.some(([id])=>id===hash)?hash:'reading';
  el('task-select').value=old?'AF82-a':stage;
  if(stage!=='looking-back')previousProblem=null;
  for(const a of el('stages').children){
    if(a.hash==='#'+stage)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  if(old){workedExamples();return}
  narration?.stop();
  document.body.classList.remove('full');
  el('full').textContent='Maths only';
  step=turn=0;
  refined=stage==='fluency';
  renderLesson();
  if(window.scrollY>80)window.scrollTo(0,0);
}
function reset(){
  feedback.className='';
  feedback.replaceChildren();
}
function renderLesson(){
  reset();
  const t=current;
  const [next,label]=stages[(stages.findIndex(([id])=>id===stage)+1)%stages.length];
  el('advance').href='#'+next;
  el('advance').textContent=label+' →';
  el('again').hidden=true;
  switch(stage){
    case 'reading':
      choices(lead('Read the expression'),reading(t,turn));
      break;
    case 'exposition':showSteps(t);break;
    case 'concept':showGrid(t);break;
    case 'fluency':showEntry(t);break;
    case 'problem-solving':
      previousProblem=turn;
      choices(lead('Choose a method'),problem(t,turn));break;
    case 'looking-back':
      choices(lead('Check the reasoning'),previousProblem===null?looking(t,turn):checkProblem(t,previousProblem));break;
    case 'assessment':assess(t);break;
  }
}
function nextExample(){
  previousProblem=null;
  current=example(el('family').value,current);
  ++turn;
  step=0;
  renderLesson();
  if(task.getBoundingClientRect().top<0)task.scrollIntoView({block:'start'});
}
function choices(heading,q,after){
  const options=mix(q.options);
  task.innerHTML=heading+(q.statement?expression(q.statement):'')+
    '<p>'+q.prompt+'</p><div class="choices">'+options.map((v,i)=>
      '<button><b>'+String.fromCharCode(i+65)+'</b><span>'+(q.formulae?math(v):v)+'</span></button>').join('')+'</div>';
  const buttons=Array.from(task.querySelectorAll('.choices button'));
  const correct=options.indexOf(q.answer);
  for(const [i,b] of buttons.entries())b.onclick=()=>{
    if(b.disabled)return;
    const good=i===correct;
    buttons.forEach(x=>x.disabled=true);
    buttons[correct].classList.add('correct');
    if(!good)b.classList.add('wrong');
    explain(good,(good?'<strong>Correct.</strong> ':'<strong>Check option '+String.fromCharCode(65+correct)+'.</strong> ')+q.why);
    el('again').hidden=false;
    after?.(good);
  };
}
function methodPicker(){
  return bar(['First principles','Refined'].map((m,i)=>'<button data-method="'+i+
    '" aria-pressed="'+(Boolean(i)===refined)+'">'+m+'</button>').join(''));
}
function bindMethods(){
  task.querySelectorAll('[data-method]').forEach(b=>b.onclick=()=>{
    const choice=b.dataset.method==='1';
    if(refined===choice)return;
    refined=choice;step=0;renderLesson();
  });
}
function showSteps(t){
  const steps=worked(t,refined);
  task.innerHTML=lead('Square the whole bracket')+methodPicker()+expression(t.square)+
    '<ol class="steps" aria-live="polite">'+steps.slice(0,step).map(([text,e])=>'<li>'+text+
      '<div class="calculation">'+e+'</div></li>').join('')+'</ol>'+
    (step===0?'<p>'+(refined?'Can you predict the middle term?':'First, write this square as a product of two identical factors.')+'</p>':'')+
    bar(button('back-step','Previous step')+button('advance-step',step===steps.length?'New example':'Next step',true)+button('show-all','Show all steps'));
  bindMethods();
  el('back-step').disabled=!step;
  el('show-all').disabled=step===steps.length;
  const jump=(n,id)=>{step=n;renderLesson();el(id).focus()};
  el('advance-step').onclick=()=>step===steps.length?nextExample():jump(step+1,'advance-step');
  el('back-step').onclick=()=>jump(step-1,'advance-step');
  el('show-all').onclick=()=>jump(steps.length,'advance-step');
}
function grid(t){
  const labels=t.factors;
  let html='<table class="product" aria-label="Multiply each row heading by each column heading"><thead><tr><th>×</th>'+
    labels.map(v=>'<th scope="col">'+v+'</th>').join('')+'</tr></thead><tbody>';
  for(let row=0;row<2;row++){
    html+='<tr><th scope="row">'+labels[row]+'</th>';
    for(let col=0;col<2;col++){
      const i=row*2+col;
      html+='<td class="'+(row!==col?'cross ':'')+(i===step?'active':'')+'">'+
        (i<step?t.products[i]:i===step?'?':'')+'</td>';
    }
    html+='</tr>';
  }
  return html+'</tbody></table>';
}
function showGrid(t){
  const top=lead('Build the four products',expression(t.square+' = '+t.product)+
    '<p>Multiply each row heading by each column heading.</p>')+grid(t);
  choices(top,gridTask(t,step),()=>{
    ++step;
    const cell=task.querySelector('.active');
    cell.textContent=t.products[step-1];
    cell.classList.remove('active');
    if(step<4){
      el('again').hidden=true;
      feedback.insertAdjacentHTML('beforeend',bar(button('cell-next','Next cell →',true)));
      el('cell-next').onclick=()=>{renderLesson();task.querySelector('.choices button').focus()};
    } else {
      feedback.insertAdjacentHTML('beforeend','<p>The two shaded cells give equal cross-products. Add all four cells.</p>'+
        '<div class="calculation">'+t.partial+' = '+t.expansion+'</div>');
      step=0;
    }
  });
}
function field(name){
  return '<input type="text" inputmode="numeric" autocomplete="off" maxlength="3" aria-label="'+name+'" required pattern="[0-9]+">';
}
function showEntry(t){
  const middle=t.unit;
  const sign=t.r?'+':'<select aria-label="Sign of the cross-products"><option>+</option><option>−</option></select>';
  const first=t.r?'':'x²';
  const end=refined&&t.r?'':'+ '+field('Last constant');
  task.innerHTML=lead('Expand and simplify')+methodPicker()+expression(refined?t.square:t.square+' = '+t.product)+
    '<p>'+(refined?'Collect like terms. ':'Enter the four products in order. ')+
      'Write a number in every box.'+(t.r?'':' Choose the sign of the cross-products.')+'</p>'+
    '<form id="expand"><div class="entry">'+field(t.r?'First constant':'Coefficient of x squared')+first+sign+
    field(refined?'Magnitude of middle coefficient':'First cross-product coefficient')+middle+
    (refined?'':'<span id="sign-copy">+</span>'+field('Second cross-product coefficient')+middle)+end+
    '</div>'+bar('<button type="submit" class="primary">Check answer</button><button type="button" id="solution-button">See working</button>')+'</form>';
  bindMethods();
  const form=el('expand'),fields=[...form.querySelectorAll('input')],picker=form.querySelector('select');
  const answer=()=>'<div class="calculation">'+t.square+' = '+t.product+'</div><div class="calculation">= '+t.partial+'</div><div class="calculation">= '+t.expansion+'</div>';
  if(picker)picker.onchange=()=>{if(el('sign-copy'))el('sign-copy').textContent=picker.value};
  form.onsubmit=e=>{
    e.preventDefault();
    const result=checkEntries(t,refined,fields.map(f=>f.value.trim()),picker?.value||'+');
    fields.forEach((f,i)=>f.setAttribute('aria-invalid',!result.correct[i]));
    if(picker)picker.setAttribute('aria-invalid',!result.rightSign);
    if(result.ok){
      explain(true,'<strong>Correct.</strong>'+answer());
      fields.forEach(f=>f.readOnly=true);
      if(picker)picker.disabled=true;
      form.querySelector('button').disabled=true;
      el('again').hidden=false;
      el('again').focus();
    }else{
      explain(false,result.message+' Try again.');
      (result.rightSign?fields[result.correct.indexOf(false)]:picker).focus();
    }
  };
  el('solution-button').onclick=()=>{explain(true,answer());el('again').hidden=false};
}
function assess(t){
  const questions=[
    ()=>reading(t,turn%3),()=>identify(t,1),()=>identify(t,0),
    ()=>problem(t,Math.floor(turn/5)),()=>looking(t,Math.floor(turn/5))
  ];
  choices(lead('Check your understanding')+bar('<span id="tally"></span>'+button('restart','Reset score')),questions[turn%questions.length](),good=>{
    ++attempts;
    if(good)++score;
    tally();
  });
  function tally(){el('tally').textContent=score+' correct from '+attempts+' attempts'}
  tally();
  el('restart').onclick=()=>{score=attempts=turn=0;current=example(el('family').value,current);renderLesson()};
}
el('again').onclick=el('fresh').onclick=nextExample;
el('family').onchange=()=>{
  previousProblem=null;
  step=turn=0;
  current=example(el('family').value);
  renderLesson();
};
el('screen').onclick=async()=>{
  if(document.fullscreenElement)await document.exitFullscreen();
  else if(document.body.classList.contains('compact'))document.body.classList.remove('compact');
  else {
    try{await document.documentElement.requestFullscreen()}
    catch{document.body.classList.add('compact')}
  }
  screenLabel();
};
function screenLabel(){
  el('screen').textContent=document.fullscreenElement||document.body.classList.contains('compact')?'Exit full screen':'⛶ Full screen';
}
document.addEventListener('fullscreenchange',screenLabel);
window.addEventListener('hashchange',updateRoute);
updateRoute();
