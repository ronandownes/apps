import assert from 'node:assert/strict';
import {solve,phi,invPhi} from './engine.mjs';
import {presets} from './presets.mjs';
const near=(x,y,tol=1e-5)=>assert.ok(Math.abs(x-y)<tol,`${x} ≉ ${y}`);
near(phi(1.96),.9750021);near(phi(-1.96),.0249979);near(invPhi(.975),1.959964);
let r=solve('propci',{k:135,n:400});near(r.visual.lo,.291162,1e-5);near(r.visual.hi,.383838,1e-5);
r=solve('maxci',{k:135,n:400});near(r.visual.lo,.2875);near(r.visual.hi,.3875);
r=solve('meanci',{x:45.4,s:3.1,n:80});near(r.visual.lo,44.7207,.0002);near(r.visual.hi,46.0793,.0002);
assert.match(solve('meantest',{x:45.4,mu:44,s:3.1,n:80}).steps.at(-1).math,/Reject H₀/);
assert.match(solve('meantest',{x:403,mu:400,s:70.6,n:2724}).steps.at(-1).math,/Reject H₀/);
assert.match(solve('pvalue',{z:-2.08}).steps.at(-1).math,/0.0375/);
assert.match(solve('size',{e:.03}).steps.at(-1).math,/1112/);
assert.throws(()=>solve('propci',{k:101,n:100}));
assert.throws(()=>solve('sample',{mu:10,s:2,n:50,a:12,b:11},'between'));
for(const p of presets){if(p.id==='explain')continue;assert.ok(solve(p.id,p.values,p.mode).steps.length,p.ref);}
console.log(presets.length,'presets checked; representative numeric cases passed');

import temml from './vendor/temml.mjs';
import {devices} from './engine.mjs';
import {scales} from './scales.mjs';
import {presetScales} from './notation.mjs';
let fractions=0;
function checkMath(line){
  if(/^(Reject|Fail to reject) H₀\.$/.test(line))return;
  assert.ok(!line.includes('/'), 'Use display fractions in '+line);
  const html=temml.renderToString(line,{displayMode:true,throwOnError:true});
  if(line.includes('\\dfrac')){
    assert.match(html,/<mfrac/);
    assert.match(html,/displaystyle="true"/);
    fractions++;
  }
}
function checkNotes(text){
  for(const m of text.matchAll(/(\2)([^$]+)\1/g))checkMath(m[2]);
}
for(const [id,d] of Object.entries(devices)){
  checkNotes(d.hint);
  const values=Object.fromEntries(d.fields.map(f=>[f.key,f.value]));
  for(const step of solve(id,values).steps)step.math.split('\n').forEach(checkMath);
}
for(const p of presets){
  assert.equal(!!presetScales(p).length,p.ref.startsWith('LC '),p.ref);
  checkNotes(p.note);
  if(p.id!=='explain')for(const step of solve(p.id,p.values,p.mode).steps)step.math.split('\n').forEach(checkMath);
}
assert.ok(fractions>300);
assert.equal(Object.keys(scales).length,13);
assert.equal(Object.values(scales).flat().length,66);
for(const groups of Object.values(scales)){
  for(const [,code,scores] of groups){
    assert.equal(scores[0],0);
    assert.equal(scores.at(-1),parseInt(code,10));
    assert.deepEqual(scores,[...new Set(scores)].sort((a,b)=>a-b));
  }
}
assert.deepEqual(scales['2026-2-2'][1],['(b)(i)–(ii)','15D',[0,3,8,12,15]]);
console.log('Display fractions, equation rendering and mark scales passed.');
