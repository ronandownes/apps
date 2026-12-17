import temml from './vendor/temml.mjs';
import {scales} from './scales.mjs';

const element=(name,cls,value)=>{
 const node=document.createElement(name);
 node.className=cls;
 if(value!==undefined)node.textContent=value;
 return node;
};

// Read the maths tree, keeping numerators, denominators and roots in order.
// This also avoids sending markup or layout characters to the speech engine.
function say(node){
 const children=[...node.children].map(say);
 const value=node.textContent.normalize('NFKC').trim();
 switch(node.localName){
  case 'mfrac':return '('+children[0]+') divided by ('+children[1]+')';
  case 'msqrt':return 'the square root of ('+children.join(' ')+')';
  case 'msup':return children[0]+(children[1]==='2'?' squared':' to the power '+children[1]);
  case 'msub':return ({H0:'null hypothesis',H1:'alternative hypothesis','μ0':'claimed population mean',p0:'claimed population proportion'})[value]||children.join(' sub ');
  case 'mover':return ({x:'sample mean',X:'sample mean',p:'sample proportion'})[children[0]]||children.join(' ');
  case 'mi':return ({'μ':'population mean','σ':'standard deviation','Φ':'normal cumulative probability at','α':'significance level',SE:'standard error'})[value]||value;
  case 'mo':return ({'=':'equals','−':'minus','+':'plus','±':'plus or minus','×':'times','≈':'approximately','≠':'is not equal to','<':'is less than','>':'is greater than','≤':'is at most','≥':'is at least','%':'percent'})[value]||value;
  default:return children.length?children.join(' '):value;
 }
}
export function equation(tex,display=true){
 const node=element('span',display?'math-line':'math-inline');
 if(/^(Reject|Fail to reject) H₀\.$/.test(tex)){
  node.textContent=tex;
  return node;
 }
 temml.render(tex,node,{displayMode:display,throwOnError:true,trust:false});
 node.dataset.speech=say(node.querySelector('math'));
 return node;
}
export function richText(target,content){
 target.replaceChildren();
 for(const part of content.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/g)){
  if(part.startsWith('$$'))target.append(equation(part.slice(2,-2)));
  else if(part.startsWith('$'))target.append(equation(part.slice(1,-1),false));
  else target.append(document.createTextNode(part));
 }
}
export function spokenText(target){
 const copy=target.cloneNode(true);
 for(const line of copy.querySelectorAll('[data-speech]')){
  line.replaceWith(' '+line.dataset.speech+(line.classList.contains('math-line')?'. ':' '));
 }
 return copy.classList.contains('step') ? [...copy.children].map(node=>node.textContent.trim()).join('. ') : copy.textContent;
}

// Keep one set of choices per official scale, including shared subparts.
export function markingRows(rows){
 const box=element('div','mark-groups');
 for(const [part,code,choices] of rows){
  const block=element('div','mark-group');
  block.append(element('span','part-label',part),element('strong','scale-code',code));
  const scores=element('div','score-options');
  scores.setAttribute('aria-label','Available marks');
  for(const score of choices)scores.append(element('span','score',String(score)));
  block.append(scores);
  box.append(block);
 }
 return box;
}
export function examMarks(questionId){
 if(!scales[questionId])return null;
 const details=element('details','exam-marks');
 details.append(element('summary','', 'Marking scales for the full question'),markingRows(scales[questionId]));
 return details;
}
export function presetScales(preset){
 const match=preset?.ref.match(/^LC (\d+) P2 Q(\d+) (.+)$/);
 if(!match)return [];
 const [,year,q,part]=match;
 const rows=scales[`${year}-2-${q}`];
 if(!rows)return [];
 // Some exercise labels name part of a shared SEC scale or combine several scales.
 const labels={
  'LC 2015 P2 Q2 (a–c)':['(a)','(b)','(c)'],
  'LC 2022 P2 Q5 (a)(i–ii)':['(a)(i)–(ii)'],
  'LC 2025 P2 Q10 (c)':['(c)(i)–(ii)'],
  'LC 2026 P2 Q2 (b)(i)':['(b)(i)–(ii)'],
  'LC 2026 P2 Q2 (b)(ii)':['(b)(i)–(ii)']
 }[preset.ref]||[part];
 return rows.filter(([label])=>labels.includes(label));
}
export function presetMarks(target,preset){
 target.replaceChildren();
 target.hidden=true;
 const selected=presetScales(preset);
 if(!selected.length)return;
 target.hidden=false;
 target.append(element('div','mark-label','Available marks'),markingRows(selected));
}
