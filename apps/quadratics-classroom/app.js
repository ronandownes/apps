import {BOARDS, model, factorHTML, polynomialHTML, factorisedHTML, expansionSteps, factorisationSteps} from './math.js';
import {QuadraticGraph} from './graph.js';

const $ = id => document.getElementById(id);
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const formatNumber = value => (Math.abs(value)<1e-8?'0':Number(value.toFixed(3)).toString()).replace('-', '−');
const stripHTML = value => { const span=document.createElement('span');span.innerHTML=value;return span.textContent; };
let state = readLocation();
let visibleSteps = 0;
let customQuestion = null;
let showAnswers = false;
let graphShare = 48;
let activeSteps = [];

const plot = new QuadraticGraph($('graph-container'), {onTrace: ({x,y,active,range}) => {
  $('trace-x').min=String(range[0]);
  $('trace-x').max=String(range[1]);
  $('trace-x').step=String((range[1]-range[0])/1000);
  $('trace-x').value=String(x);
  $('trace-value').textContent=formatNumber(x);
  $('point-readout').textContent=active?`x ≈ ${formatNumber(x)},  f(x) ≈ ${formatNumber(y)}`:'Move across the graph, or use the trace slider.';
}});

function defaultMethod(boardId){return boardId==='common-factor'?'common-first':'direct';}

function readLocation() {
  const params=new URLSearchParams(location.hash.replace(/^#/,''));
  const wanted=params.get('board');
  const boardIndex=Math.max(0,BOARDS.findIndex(board=>board.id===wanted));
  const rawIndex=Number(params.get('q')||0);
  return {
    boardIndex,
    questionIndex:Number.isInteger(rawIndex)?Math.max(0,Math.min(5,rawIndex)):0,
    mode:params.get('mode')==='factorise'?'factorise':'expand',
    signs:params.get('signs')==='positive'?'positive':'paired',
    view:params.get('view')==='explore'?'explore':'board',
    method:['direct','common-first'].includes(params.get('method'))?params.get('method'):defaultMethod(BOARDS[boardIndex].id)
  };
}
const board = () => BOARDS[state.boardIndex];
const questions = () => board()[state.signs];
const selected = () => customQuestion || questions()[state.questionIndex];
const prompt = question => state.mode==='expand'?factorHTML(question):polynomialHTML(question);
const answer = question => state.mode==='expand'?polynomialHTML(question):factorisedHTML(question);
function saveLocation(){
  const params=new URLSearchParams({board:board().id,mode:state.mode,signs:state.signs,view:state.view,q:String(state.questionIndex)});
  if(state.method!==defaultMethod(board().id))params.set('method',state.method);
  history.replaceState(null,'',`#${params}`);
}
function announce(message){$('status').textContent=message;}
function resetWork({resetQuestion=true}={}){
  visibleSteps=0;showAnswers=false;$('show-answers').checked=false;
  $('show-coordinates').checked=false;
  if(resetQuestion)customQuestion=null;
  $('coefficient-error').textContent='';
}
function updateBoard(delta){
  const target=state.boardIndex+delta;
  if(target<0||target>=BOARDS.length)return;
  state.boardIndex=target;state.questionIndex=0;state.method=defaultMethod(board().id);resetWork();render();
  announce(`Board ${target+1}: ${board().title}.`);
}
function chooseQuestion(index){
  state.questionIndex=index;state.view='explore';resetWork();render();
  announce(`Question ${index+1}. Working is hidden until you reveal it.`);
}
function setMode(mode){
  if(state.mode===mode)return;
  state.mode=mode;resetWork({resetQuestion:false});render();
  announce(mode==='expand'?'Expansion questions.':'Factorisation questions.');
}
function setView(view){state.view=view;render();if(view==='explore')plot.scheduleRender();}

function renderQuestionBoard(){
  $('board-instruction').textContent=state.mode==='expand'?'Expand each product. Explain your reasoning.':'Factorise each expression fully. Check by expanding.';
  $('question-grid').replaceChildren();
  $('question-selector').replaceChildren();
  questions().forEach((question,index)=>{
    const expression=prompt(question);
    const card=document.createElement('article');card.className='question-card';
    const button=document.createElement('button');button.type='button';button.className='question-open';
    button.setAttribute('aria-label',`Explore question ${index+1}: ${stripHTML(expression)}`);
    button.innerHTML=`<span class="question-number" aria-hidden="true">${index+1}</span><span class="math question-expression">${expression}</span>`;
    button.addEventListener('click',()=>chooseQuestion(index));card.append(button);
    if(showAnswers){const solution=document.createElement('div');solution.className='question-answer';solution.innerHTML=`<span class="small-label">Answer</span><span class="math">${answer(question)}</span>`;card.append(solution);}
    $('question-grid').append(card);
    const choice=document.createElement('button');choice.type='button';choice.setAttribute('aria-pressed',String(index===state.questionIndex&&!customQuestion));choice.setAttribute('aria-label',`Question ${index+1}: ${stripHTML(expression)}`);
    choice.innerHTML=`<span class="question-number" aria-hidden="true">${index+1}</span><span class="math">${expression}</span>`;
    choice.addEventListener('click',()=>chooseQuestion(index));$('question-selector').append(choice);
  });
  $('board-footnote').textContent=state.signs==='paired'?'Compare questions 1 and 2, 3 and 4, then 5 and 6. Choose any question for its graph and working.':'Choose any question for its graph and working. Switch to paired signs to compare the same magnitudes.';
}

function renderSteps(){
  activeSteps=state.mode==='expand'?expansionSteps(selected(),state.method):factorisationSteps(selected());
  visibleSteps=Math.min(visibleSteps,activeSteps.length);
  $('prediction-text').textContent=state.mode==='expand'?'Which four products will you need? Predict the signs before you reveal the working.':'Check for a common factor. What must the two linear factors produce when multiplied?';
  $('prediction-prompt').hidden=visibleSteps>0;
  $('steps-list').replaceChildren();
  activeSteps.slice(0,visibleSteps).forEach(step=>{
    const item=document.createElement('li');item.className='step';
    const heading=document.createElement('h4');heading.className='step-title';heading.textContent=step.title;
    const equation=document.createElement('p');equation.className='math step-expression';equation.innerHTML=step.html;
    const note=document.createElement('p');note.className='step-note';note.textContent=step.note||'';
    item.append(heading,equation,note);$('steps-list').append(item);
  });
  $('graph-equation').innerHTML=`<i>y</i> = ${prompt(selected())}${visibleSteps===activeSteps.length?' = '+answer(selected()):''}`;
  $('step-count').textContent=`${visibleSteps} of ${activeSteps.length}`;
  $('previous-step').disabled=visibleSteps===0;
  $('next-step').disabled=visibleSteps===activeSteps.length;
  $('next-step').textContent=visibleSteps===0?'Show first step':visibleSteps===activeSteps.length?'Working complete':'Next step';
  $('all-steps').disabled=visibleSteps===activeSteps.length;
  $('reset-steps').disabled=visibleSteps===0;
  const allowCustom=state.mode==='expand'||visibleSteps===activeSteps.length;
  $('coefficient-details').hidden=!allowCustom;
  if(!allowCustom)$('coefficient-details').open=false;
}

function renderPrintSheet(){
  const modeName=state.mode==='expand'?'Expansion':'Factorisation';
  const qs=questions();
  let html=`<div class="print-header"><div><h1>${escapeHTML(board().title)}</h1><p>${modeName} · ${state.signs==='paired'?'Paired signs':'All positive'} · Well Connected</p></div><div class="print-name">Name: __________________<br>Date: ___________________</div></div><p class="print-intention"><strong>Learning intention:</strong> ${escapeHTML(board().intention)}</p><p class="print-instruction">${state.mode==='expand'?'Expand each product. Show your reasoning.':'Factorise each expression fully. Check by expanding.'}</p><div class="print-grid">`;
  qs.forEach((question,index)=>{html+=`<div class="print-card"><span class="print-qnumber">${index+1}.</span><span class="math">${prompt(question)}</span></div>`;});
  html+=`</div><div class="print-extension"><strong>Extension.</strong> ${escapeHTML(board().extension)}</div><p class="print-source">ronandownes.github.io/apps/apps/quadratics-classroom/</p>`;
  if($('print-solutions').checked){
    html+=`<section class="print-solutions"><h2>${escapeHTML(board().title)} · Solutions</h2>`;
    qs.forEach((question,index)=>{html+=`<div class="print-solution"><p><strong>Question ${index+1}</strong></p><div class="math">${prompt(question)} = ${answer(question)}</div></div>`;});
    html+='</section>';
  }
  $('print-sheet').innerHTML=html;
}

function render(){
  const current=board(),q=selected();
  $('board-select').value=current.id;
  $('sign-select').value=state.signs;
  $('previous-board').disabled=state.boardIndex===0;
  $('next-board').disabled=state.boardIndex===BOARDS.length-1;
  $('board-number').textContent=`Board ${state.boardIndex+1} of ${BOARDS.length}`;
  $('board-title').textContent=current.title;
  $('learning-intention').textContent=current.intention;
  $('pattern-note').textContent=current.pattern;
  $('board-extension').textContent=current.extension;
  $('explore-extension').textContent=current.extension;
  for(const name of ['expand','factorise'])$(`mode-${name}`).setAttribute('aria-pressed',String(state.mode===name));
  for(const name of ['board','explore'])$(`view-${name}`).setAttribute('aria-pressed',String(state.view===name));
  $('app').classList.toggle('is-exploring',state.view==='explore');
  $('board-view').hidden=state.view!=='board';$('explore-view').hidden=state.view!=='explore';
  renderQuestionBoard();
  $('selected-label').textContent=customQuestion?'Your coefficients':`Question ${state.questionIndex+1} · ${state.mode==='expand'?'Expand':'Factorise'}`;
  $('selected-question').innerHTML=prompt(q);
  $('method-label').hidden=state.mode!=='expand';
  $('method-select').value=state.method;
  $('reset-question').hidden=!customQuestion;
  renderSteps();
  for(const key of ['a','b','c','d'])$(`coefficient-${key}`).value=String(q[key]);
  plot.setQuestion(q,{showCoordinates:$('show-coordinates').checked});
  renderPrintSheet();
  saveLocation();
  $('open-separately').href='index.html'+location.hash;
}

function revealStep(change){
  visibleSteps=Math.max(0,Math.min(activeSteps.length,visibleSteps+change));
  renderSteps();
  if(visibleSteps>0){$('steps-scroll').scrollTop=$('steps-scroll').scrollHeight;announce(`Step ${visibleSteps} of ${activeSteps.length}: ${activeSteps[visibleSteps-1].title}.`);}
  else announce('Working hidden. Predict the first step.');
}

BOARDS.forEach((item,index)=>{const option=document.createElement('option');option.value=item.id;option.textContent=`${index+1}. ${item.title}`;$('board-select').append(option);});
$('board-select').addEventListener('change',()=>{state.boardIndex=BOARDS.findIndex(item=>item.id===$('board-select').value);state.questionIndex=0;state.method=defaultMethod(board().id);resetWork();render();});
$('previous-board').addEventListener('click',()=>updateBoard(-1));
$('next-board').addEventListener('click',()=>updateBoard(1));
$('mode-expand').addEventListener('click',()=>setMode('expand'));
$('mode-factorise').addEventListener('click',()=>setMode('factorise'));
$('sign-select').addEventListener('change',()=>{state.signs=$('sign-select').value;state.questionIndex=0;resetWork();render();});
$('view-board').addEventListener('click',()=>setView('board'));
$('view-explore').addEventListener('click',()=>setView('explore'));
$('show-answers').addEventListener('change',()=>{showAnswers=$('show-answers').checked;renderQuestionBoard();});
$('next-step').addEventListener('click',()=>revealStep(1));
$('previous-step').addEventListener('click',()=>revealStep(-1));
$('all-steps').addEventListener('click',()=>revealStep(activeSteps.length));
$('reset-steps').addEventListener('click',()=>{visibleSteps=0;renderSteps();$('steps-scroll').scrollTop=0;announce('Working hidden.');});
$('method-select').addEventListener('change',()=>{state.method=$('method-select').value;visibleSteps=0;render();});
$('show-coordinates').addEventListener('change',()=>plot.setAnnotations($('show-coordinates').checked));
$('zoom-in').addEventListener('click',()=>plot.zoom(.8));
$('zoom-out').addEventListener('click',()=>plot.zoom(1.25));
$('fit-graph').addEventListener('click',()=>plot.fit());
$('trace-x').addEventListener('input',()=>plot.setPoint(Number($('trace-x').value)));
$('panel-height').addEventListener('input',()=>{const height=Number($('panel-height').value);document.documentElement.style.setProperty('--panel-height',`${height}px`);$('height-value').textContent=`${height} px`;});
$('reset-question').addEventListener('click',()=>{resetWork();render();});
$('coefficient-form').addEventListener('submit',event=>{
  event.preventDefault();
  const values=Object.fromEntries(['a','b','c','d'].map(key=>[key,Number($(`coefficient-${key}`).value)]));
  if(Object.values(values).some(value=>!Number.isInteger(value)||value < -12||value > 12)){$('coefficient-error').textContent='Enter whole numbers between −12 and 12.';return;}
  if(values.a===0||values.c===0){$('coefficient-error').textContent='Keep a and c non-zero so the product is quadratic.';return;}
  customQuestion={id:'custom',...values};visibleSteps=0;$('coefficient-error').textContent='';
  // Changing the brackets is an expansion investigation, so their values remain visible.
  state.mode='expand';render();announce('Graph and working updated for your coefficients.');
});
$('print-solutions').addEventListener('change',renderPrintSheet);
$('print-button').addEventListener('click',()=>{renderPrintSheet();window.print();});
window.addEventListener('beforeprint',renderPrintSheet);
$('fullscreen-button').addEventListener('click',async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
  catch{announce('Full screen is unavailable here. Open the activity directly and use your browser’s full-screen control.');}
});
document.addEventListener('fullscreenchange',()=>{$('fullscreen-button').textContent=document.fullscreenElement?'Exit full screen':'Full screen';plot.scheduleRender();});

const divider=$('panel-divider');
function resizePanels(percentage){graphShare=Math.max(28,Math.min(72,percentage));document.documentElement.style.setProperty('--graph-share',`${graphShare}%`);divider.setAttribute('aria-valuenow',String(Math.round(graphShare)));divider.setAttribute('aria-valuetext',`Graph ${Math.round(graphShare)} percent, working ${100-Math.round(graphShare)} percent`);}
let resizing=false;
divider.addEventListener('pointerdown',event=>{resizing=true;divider.setPointerCapture(event.pointerId);document.body.classList.add('resizing');});
divider.addEventListener('pointermove',event=>{if(!resizing)return;const rect=$('workspace').getBoundingClientRect();resizePanels(100*(event.clientX-rect.left)/rect.width);});
function finishResize(){resizing=false;document.body.classList.remove('resizing');}
divider.addEventListener('pointerup',finishResize);divider.addEventListener('pointercancel',finishResize);
divider.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();event.stopPropagation();resizePanels(graphShare+(event.key==='ArrowLeft'?-2:2));}if(event.key==='Home'){event.preventDefault();resizePanels(48);}});
document.addEventListener('keydown',event=>{
  if(event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.target.closest('input,select,textarea,[role="separator"]'))return;
  if(event.key==='PageDown'){event.preventDefault();updateBoard(1);return;}
  if(event.key==='PageUp'){event.preventDefault();updateBoard(-1);return;}
  if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
  event.preventDefault();
  if(state.view==='board')updateBoard(event.key==='ArrowRight'?1:-1);
  else revealStep(event.key==='ArrowRight'?1:-1);
});
window.addEventListener('hashchange',()=>{state=readLocation();resetWork();render();});

$('open-separately').hidden=window.parent===window;
$('loading').hidden=true;$('app').hidden=false;
render();
