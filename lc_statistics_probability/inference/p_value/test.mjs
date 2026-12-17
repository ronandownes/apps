import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8');
const ctx=new Proxy({}, {get:(t,k)=>t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
class E{
 constructor(tag='div'){this.tag=tag;this.textContent='';this.value='';this.dataset={};this.children=[];this.className='';this.hidden=false;this.width=1000;this.height=270;this.classList={add:()=>{},remove:()=>{}};}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=[...nodes]}
 getContext(){return ctx}
 setAttribute(k,v){this[k]=v}
}
const ids=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new E()]));
assert.equal(Object.keys(ids).length,[...html.matchAll(/\bid="/g)].length);
ids.register.value='standard';
const read=[...html.matchAll(/data-reading="([^"]+)"/g)].map(m=>Object.assign(new E(),{dataset:{reading:m[1]}}));
const quizzes=[...html.matchAll(/data-quiz="([^"]+)"/g)].map(m=>Object.assign(new E(),{dataset:{quiz:m[1]}}));
const zBtns=[...html.matchAll(/data-z="([^"]+)"/g)].map(m=>Object.assign(new E(),{dataset:{z:m[1]}}));
globalThis.window={};
globalThis.document={getElementById:id=>{assert.ok(ids[id],id);return ids[id]},createElement:tag=>new E(tag),querySelectorAll:s=>({'[data-reading]':read,'[data-quiz]':quizzes,'[data-z]':zBtns}[s]??[])};
const {pValue}=await import('./lesson.mjs');
const near=(x,y,tol=1e-4)=>assert.ok(Math.abs(x-y)<tol, x+' != '+y);
near(pValue(0),1);near(pValue(1),.31731);near(pValue(2.08),.037525);near(pValue(-2.08),.037525);near(pValue(3),.0027);
assert.equal(ids.bothP.textContent,'0.0375');
for(const [i,p] of [[0,'1.0000'],[1,'0.3173'],[2,'0.0500'],[3,'0.0375'],[4,'0.0027']]){zBtns[i].onclick();assert.equal(ids.bothP.textContent,p);}
ids.zslide.oninput({target:{value:'-2.08'}});assert.equal(ids.bothP.textContent,'0.0375');
ids.draw100.onclick();assert.match(ids.extremeCount.textContent,/\/ 100$/);
ids.draw1000.onclick();assert.match(ids.extremeCount.textContent,/\/ 1100$/);
ids.resetSim.onclick();assert.equal(ids.extremeCount.textContent,'—');
let initial=read[0].textContent;ids.register.value='clear';ids.register.onchange();assert.notEqual(read[0].textContent,initial);
ids.register.value='extended';ids.register.onchange();assert.match(read[0].textContent,/parameter/);
const correct=[1,2,1,2,1,2,1];quizzes.forEach((q,i)=>q.children[2].children[correct[i]].onclick());assert.equal(ids.progress.textContent,'7 of 7 quick checks correct');
ids.resetChecks.onclick();assert.equal(ids.progress.textContent,'0 of 7 quick checks correct');
const practice=(z,p,d)=>{ids.answerZ.value=z;ids.answerP.value=p;ids.answerDecision.value=d;ids.checkPractice.onclick();assert.equal(ids.practiceFeedback.children.filter(e=>e.className==='feedback good').length,3);};
practice('2.3','0.0214','reject');ids.newPractice.onclick();practice('-1.4','0.1615','retain');
ids.solutionPractice.onclick();assert.match(ids.practiceFeedback.children.at(-1).textContent,/Fail to reject H₀/);
assert.match(html,/href="\.\.\/#device=pvalue"/);
assert.match(fs.readFileSync(new URL('../app.mjs',import.meta.url),'utf8'),/startsWith\('#device='\)/);
console.log('Passed p-value accuracy, sign symmetry, all slider preset calculations, simulated sample counts, reading registers, seven checks, positive/negative practice, reveal solution and calculator link. Browser rendering not tested.');
