import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync(new URL('../lc_statistics_probability/counting/factorials/index.html',import.meta.url),'utf8');
const code=html.match(/<script>([\s\S]*?)<\/script>/)[1].split('// Classroom copy only')[0];
const context=vm.createContext({});
vm.runInContext(code,context);
const eq=(s,v)=>assert.equal(vm.runInContext(s,context),v,s);
const independent=[1,1,2,6,24,120,720,5040,40320,362880,3628800,39916800,479001600,6227020800,87178291200,1307674368000];
for(const [n,v] of independent.entries())eq('factorial('+n+')',v);
eq('factors(0).length',0);
eq('factors(7).join(" × ")','7 × 6 × 5 × 4 × 3 × 2 × 1');
eq('factors(7).slice(0,4).reduce((a,b)=>a*b,1)',840);
for(const n of [-1,2.5,16,NaN]) assert.throws(()=>vm.runInContext('factorial('+n+')',context),/Choose an integer/);
for(const max of [5,7,9,10,15]) for(const scale of ['linear','log']){
 const expression='plotData('+max+','+JSON.stringify(scale)+')';
 eq(expression+'.points.length',max+1);
 eq(expression+'.points.every((p,i)=>p.n===i && p.x>=0 && p.x<=1 && p.y>=0 && p.y<=1)',true);
 eq(expression+'.points[0].value',1);
 eq(expression+'.points[1].y==='+expression+'.points[0].y',true);
}
console.log('Factorial model passed: all 16 exact values, integer bounds, full and partial products, and both discrete graph scales.');
