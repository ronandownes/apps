import assert from 'node:assert/strict';
import {table,tableArea,left,right,interval,inverse,twoTail,lessons,literacyCount,literacyQuestion,question,zScore,pageOf} from './normal.mjs';
assert.equal(table.length,310);assert.equal(table[0],5000);assert.equal(table[152],9357);assert.equal(left(-1.52),643);assert.equal(right(1.52),643);assert.equal(right(-1.52),9357);assert.equal(interval(-1.52,1.52),8714);assert.equal(twoTail(1.96),500);assert.equal(inverse(643).z,-1.52);assert.equal(inverse(9357).z,1.52);assert.equal(zScore(95,80,10),1.5);assert.equal(pageOf(1.09),36);assert.equal(pageOf(1.10),37);
for(let i=0;i<310;i++){let z=i/100;assert.equal(left(z)+left(-z),10000);assert.equal(left(z)+right(z),10000);assert.ok(tableArea(z)>=5000);if(i)assert.ok(table[i]>=table[i-1]);}
for(let l of lessons)for(let i=0;i<1000;i++){let q=question(l.id);assert.equal(new Set(q.options).size,4);assert.ok(q.options.includes(q.answer));assert.ok(q.prompt&&q.why);}
assert.equal(new Set(Array.from({length:literacyCount},(_,i)=>literacyQuestion(i).prompt)).size,literacyCount);
console.log('PASS: 310 table entries, key calculations and 10,000 random questions; '+literacyCount+' distinct literacy prompts.');
