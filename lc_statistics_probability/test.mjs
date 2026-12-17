import {outcomes,paperSections} from './curriculum.mjs';
import {question,comb,perm,bin,cdf} from './lessons.mjs';
import assert from 'node:assert/strict';
assert.equal(outcomes.length,65);
assert.equal(new Set(outcomes.map(o=>o.code)).size,65);
assert.equal(perm(8,3),336);
assert.equal(comb(8,3),56);
assert.ok(Math.abs(cdf(1.96)-.975)<.00001);
assert.ok(Math.abs(bin(3,2,.5)-.375)<1e-12);
for(let o of outcomes) for(let i=0;i<100;i++){
 const q=question(o.code);
 assert.ok(q.prompt&&q.work&&q.concept,o.code);
 if(q.choices){assert.ok(q.choices.includes(q.answer),o.code);assert.equal(new Set(q.choices).size,q.choices.length,o.code);}
 else assert.ok(Number.isFinite(q.answer),o.code);
 assert.ok(!/NaN|Infinity|undefined/.test(q.work),o.code);
}
assert.equal(paperSections.length,7);
assert.ok(paperSections.flat().every(x=>x.url&&x.page));
console.log('65 outcomes, 6500 generated question checks, '+paperSections.flat().length+' linked paper references.');
