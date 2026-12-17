import {outcomes,paperSections} from './curriculum.mjs';
import {question,dieQuestion,comb,perm,bin,cdf} from './lessons.mjs';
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
for(const rolls of [1,2]) for(let variant=0;variant<4;variant++){
 const q=dieQuestion(rolls,variant);
 const cells=q.visual.cells,total=6**rolls;
 assert.equal(cells.length,total);
 assert.equal(new Set(cells.map(c=>c.label)).size,total);
 assert.equal(cells.filter(c=>c.inA).length,total/2);
 assert.equal(cells.filter(c=>c.inB).length,total/2);
 const both=cells.filter(c=>c.inA&&c.inB).length;
 assert.equal(both,rolls===2?9:variant<2?0:2);
 assert.equal(q.answer,rolls===2?'Independent, not mutually exclusive':variant<2?'Mutually exclusive, not independent':'Neither');
 assert.ok(q.work.includes('P(A ∩ B) = '+both+'/'+total));
 assert.ok(q.work.includes(' = '+(total-both)+'/'+total+'.'));
}
assert.match(dieQuestion().prompt,/rolled twice/);
assert.deepEqual(dieQuestion(1).visual.cells.map(c=>c.label),['1','2','3','4','5','6']);
assert.deepEqual(dieQuestion().visual.cells.filter(c=>c.inA&&c.inB).map(c=>c.label),
 ['(2, 1)','(2, 3)','(2, 5)','(4, 1)','(4, 3)','(4, 5)','(6, 1)','(6, 3)','(6, 5)']);
