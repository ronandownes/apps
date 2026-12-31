// Run node tests/check_block_operations.mjs. No imports from a browser are needed.
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { runInNewContext } from 'node:vm';
const source = path => readFileSync(new URL('../number/'+path,import.meta.url),'utf8');
const common = source('place-value/blocks.js')+'\n'+source('place-value-operations/arithmetic.js');
const {calculation,totalOf} = runInNewContext(common+'\n;({calculation,totalOf})');
const operators = {add:(a,b)=>a+b,subtract:(a,b)=>a-b,multiply:(a,b)=>a*b};
let count=0;
function check(op,a,b) {
  const expected=operators[op](a,b);
  const model=calculation(op,a,b);
  assert.equal(model.result,expected);
  const last=model.frames.at(-1);
  assert.equal(last.kind,'result');
  assert.equal(totalOf(last.piles),Math.abs(expected),op+' '+a+' '+b);
  assert.equal(last.piles.map(p=>p.length).reverse().join(''),String(Math.abs(expected)).padStart(4,'0'));
  assert.equal(totalOf(model.frames[0].piles),a);
  let before=a;
  for (const f of model.frames) {
    const after=totalOf(f.piles);
    if (['carry','split'].includes(f.kind)) assert.equal(after,before);
    if (['add','take'].includes(f.kind)) assert.equal(after,before+(f.kind==='add' ? 1 : -1)*f.amount*10**f.k);
    if (f.kind==='partial') assert.equal(after,f.partials.at(-1));
    if (f.kind==='combine') assert.equal(after,expected);
    assert.ok(f.piles.every(p=>p.every(o=>o>=0 && o<=3)));
    assert.doesNotMatch(f.line+f.note,/undefined|NaN|Infinity/);
    before=after;
  }
  count++;
  return model;
}
for (const op of Object.keys(operators)) {
  for (let a=0;a<100;a++) for (let b=0;b<100;b++) check(op,a,b);
}
for (const a of [100,101,109,398,502,900,999,1000,1001,1999,4000,7003,9900,9999]) {
  for (const b of [0,1,2,7,9,10,19,47,105,178,899,999,1001,7003,9999]) {
    for (const op of Object.keys(operators)) {
      if (operators[op](a,b)>9999) assert.throws(()=>calculation(op,a,b),/four places/);
      else check(op,a,b);
    }
  }
}
assert.deepEqual([...check('multiply',23,14).frames.at(-1).partials],[92,230]);
assert.deepEqual(Array.from(check('subtract',502,178).frames.filter(f=>f.kind==='split'),f=>f.k),[1,0]);
assert.deepEqual(Array.from(check('add',398,47).frames.filter(f=>f.kind==='carry'),f=>f.k),[1,2]);
for (const [a,b] of [[3,1001],[9,1009],[31,204],[111,90],[9999,1],[0,9002],[45,101]]) check('multiply',a,b);
assert.throws(()=>calculation('add',-1,2),/whole/);
assert.throws(()=>calculation('add',1.2,2),/whole/);
new Function(common+'\n'+source('place-value-operations/operations.js'));
console.log('Verified '+count+' arithmetic traces including exchanges and partial products.');

const questionsCode=common+'\n'+source('place-value/questions.js');
const {quizSet,parseResponse,newRound,submitResponse,revealResponse,reviewRound}=runInNewContext(
  questionsCode+'\n;({quizSet,parseResponse,newRound,submitResponse,revealResponse,reviewRound})'
);
new Function(questionsCode+'\n'+source('place-value/practice.js'));
let seed=97513;
const random=()=>((seed=seed*16807%2147483647)/2147483647);
let items=0;
for (const topic of ['place','add','subtract','multiply']) {
  for (let l=0;l<=4;l++) for (let batch=0;batch<100;batch++) {
    const set=quizSet(topic,l,random);
    assert.equal(set.length,l ? 6 : 3);
    for (const [i,q] of set.entries()) {
      assert.equal(q.skill,l || i+1);
      assert.ok(q.question && q.working && q.hint);
      assert.doesNotMatch(JSON.stringify(q),/undefined|NaN|Infinity/);
      if (q.choices) {
        assert.equal(q.choices.length,3);
        assert.equal(new Set(q.choices).size,3);
        assert.ok(q.choices.includes(q.answer));
      } else {
        assert.ok(Number.isInteger(q.answer));
        assert.equal(parseResponse(String(q.answer)),q.answer);
      }
      if (q.mistake) assert.notEqual(q.mistake[0],q.answer);
      if (q.blocks) assert.equal(q.blocks,q.answer);
      if (q.model!=null) {
        assert.ok(Number.isInteger(q.model) && q.model>=0 && q.model<=9999);
        if (q.skill===2) assert.ok(q.display.startsWith(q.model.toLocaleString('en-IE')));
      }
      if (q.rows) assert.equal(q.rows,q.answer);
      if (q.example) {
        const [op,a,b]=q.example;
        const expected=operators[op](a,b);
        assert.ok(expected>=0 && expected<=9999);
        if (q.part==='first' || q.part==='second') {
          const known=q.part==='first'?b:a;
          const expression=q.working.split('.')[0].replaceAll(',','');
          const solve=op==='multiply' ? expected+' ÷ '+known :
            op==='add' ? expected+' − '+known :
            q.part==='first' ? expected+' + '+b : a+' − '+expected;
          assert.equal(expression,solve+' = '+q.answer);
        }
        if (q.part) assert.equal(q.answer,q.part==='first'?a:q.part==='second'?b:expected);
        else if (topic==='add') assert.equal(q.answer,(a+b)%10);
        else if (topic==='multiply') assert.equal(q.answer,a*10);
        else if (topic==='subtract') assert.equal(q.answer,'A hundred');
        else assert.equal(q.answer,expected);
      }
      items++;
    }
    const round=newRound(set);
    const [a,b,c]=round.items;
    revealResponse(a);
    assert.ok(!a.working);
    submitResponse(a,null);
    assert.equal(a.attempts,0);
    submitResponse(a,a.q.answer);
    submitResponse(a,-100);
    assert.equal(a.status,'first');
    assert.equal(a.attempts,1);
    submitResponse(b,-100);
    assert.ok(!b.working);
    submitResponse(b,b.q.answer);
    assert.equal(b.status,'retry');
    submitResponse(c,-100);
    revealResponse(c);
    assert.equal(c.status,'seen');
    revealResponse(c);
    assert.ok(!c.working);
    for (const q of round.items.slice(3)) submitResponse(q,q.q.answer);
    const review=reviewRound(round,l);
    assert.equal(review.first,set.length-2);
    assert.equal(review.missed.length,2);
    assert.equal(review.next,l || 2);
  }
}
for (const text of ['','1,2','1e2','zero','2.1','-','1+1','+','3x']) assert.equal(parseResponse(text),null);
assert.equal(parseResponse('−4'),-4);
assert.equal(parseResponse('1,000'),1000);
console.log('Verified '+items+' generated questions, marking, retries, hints and recommendations.');
