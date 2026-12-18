/* Reusable, untimed mental-maths drill. One question object per cell. */
((host,factory)=>{
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else host.WellConnectedDrill=api;
})(typeof window==='undefined'?globalThis:window,()=>{
 'use strict';
 function readInteger(text){
  const clean=String(text).trim().replace(/^−/,'-').replace(/\u00a0|\u202f/g,' ');
  if(!/^-?(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,3}(?: \d{3})+)$/.test(clean))return null;
  const n=Number(clean.replace(/[, ]/g,''));
  return Number.isSafeInteger(n)?n:null;
 }
 function checkAnswer(question,raw){
  const text=String(raw).trim();
  if(!text)return 'empty';
  if(typeof question.accept==='function')return question.accept(text)?'correct':'retry';
  const n=readInteger(text);
  return n===null?'format':n===question.answer?'correct':'retry';
 }
 function mount(root,items,{sizes=[6,9,12],initial=6}={}){
  if(!root?.id||!Array.isArray(items)||!items.length||root.dataset.wcDrill)return;
  const doc=root.ownerDocument;
  const ids=new Set();
  for(const item of items){
   if(!/^[a-z0-9][a-z0-9-]*$/.test(item.id)||ids.has(item.id)||typeof item.prompt!=='string')throw new Error('Each drill needs a unique slug and prompt');
   ids.add(item.id);
  }
  const offered=[...new Set(sizes)].filter(n=>Number.isInteger(n)&&n>0&&n<=items.length).sort((a,b)=>a-b);
  if(!offered.length)offered.push(items.length);
  root.dataset.wcDrill='ready';
  const make=(tag,attrs={},label='')=>{
   const el=doc.createElement(tag);
   for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
   if(label)el.textContent=label;
   return el;
  };
  const id=root.id;
  const form=make('form',{class:'wc-drill-form',novalidate:''});
  const controls=make('div',{class:'wc-drill-controls'});
  const count=make('select',{id:id+'-size'});
  for(const n of offered)count.append(make('option',{value:n},n));
  count.value=String(offered.includes(initial)?initial:offered[0]);
  const check=make('button',{type:'submit',class:'wc-drill-check'},'Check answers');
  const reset=make('button',{type:'button',class:'wc-drill-reset'},'Clear answers');
  controls.append(make('label',{for:count.id},'Questions'),count,check,reset);
  const grid=make('ol',{class:'wc-drill-grid'});
  const status=make('p',{class:'wc-drill-overall',role:'status'});
  const cells=items.map((item,index)=>{
   const key=id+'-'+item.id;
   const cell=make('li',{class:'wc-drill-cell','data-drill-question':item.id});
   const label=make('label',{for:key},(index+1)+'. '+item.prompt);
   const answer=make('input',{id:key,type:'text',inputmode:item.inputMode||'numeric',autocomplete:'off',spellcheck:'false','aria-describedby':key+'-feedback'});
   const feedback=make('p',{class:'wc-drill-feedback',id:key+'-feedback',role:'status'});
   cell.append(label,answer,feedback);
   grid.append(cell);
   const entry={item,cell,answer,feedback,verdict:'empty'};
   answer.addEventListener('input',()=>{
    setFeedback(entry,'empty');status.textContent='';
   });
   answer.addEventListener('keydown',e=>{
    if(e.key==='Enter'){e.preventDefault();setFeedback(entry,checkAnswer(item,answer.value));announce();}
   });
   return entry;
  });
  const visible=()=>cells.slice(0,Number(count.value));
  function setFeedback(entry,verdict){
   const {cell,item,answer,feedback}=entry;
   entry.verdict=verdict;
   cell.dataset.verdict=verdict;
   if(verdict==='retry'||verdict==='format')answer.setAttribute('aria-invalid','true');
   else answer.removeAttribute('aria-invalid');
   feedback.textContent=verdict==='correct'?'Correct. '+(item.explain||''):verdict==='retry'?'Try again. '+(item.hint||''):verdict==='format'?'Enter a whole number.':'';
  }
  function announce(){
   const active=visible(),checked=active.filter(e=>e.verdict!=='empty');
   const correct=checked.filter(e=>e.verdict==='correct').length;
   status.textContent=checked.length?correct+' correct so far. '+(checked.length-correct)+' to try again; '+(active.length-checked.length)+' not yet checked.':'Enter an answer, then check it. Blank questions are not marked.';
  }
  function resize(){
   const n=Number(count.value);
   cells.forEach((entry,i)=>{entry.cell.hidden=i>=n});
   grid.dataset.columns=visible().some(e=>e.item.wide||e.item.prompt.length>34)?'2':'3';
   status.textContent='';
  }
  count.addEventListener('change',resize);
  form.addEventListener('submit',e=>{
   e.preventDefault();
   for(const entry of visible())setFeedback(entry,checkAnswer(entry.item,entry.answer.value));
   announce();
  });
  reset.addEventListener('click',()=>{
   for(const entry of cells){entry.answer.value='';setFeedback(entry,'empty')}
   status.textContent='Answers cleared. Have another go when you are ready.';
   cells[0].answer.focus();
  });
  form.append(controls,grid,status);
  root.append(form);resize();
 }
 return {readInteger,checkAnswer,mount};
});
