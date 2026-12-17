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
