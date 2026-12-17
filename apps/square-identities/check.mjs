import assert from 'node:assert/strict';
import {terms,worked,checkEntries} from './model.mjs';
import {reading,identify,looking,problem,gridTask,checkProblem} from './tasks.mjs';

let samples=0;
for(const r of [0,2,3,5,6,7]){
  for(let a=1;a<=(r?1:5);a++){
    for(let b=r?2:-9;b<=9;b++){
      if(Math.abs(b)<2)continue;
      const t=terms(a,b,r);
      for(const generator of [reading,identify,looking,problem,gridTask,checkProblem]){
        for(let i=0;i<4;i++){
          const q=generator(t,i);
          assert.equal(new Set(q.options).size,4,JSON.stringify(q));
          assert.ok(q.options.includes(q.answer));
          assert.ok(!JSON.stringify(q).includes('undefined'));
          samples++;
        }
      }
      for(const refined of [true,false]){
        assert.equal(worked(t,refined).at(-1)[1],t.expansion);
        const first=r||a*a, mid=Math.abs(a*b);
        const values=refined?(r?[r+b*b,2*mid]:[first,2*mid,b*b]):[first,mid,mid,b*b];
        const sign=b<0?'−':'+';
        assert.ok(checkEntries(t,refined,values.map(String),sign).ok);
        assert.ok(!checkEntries(t,refined,values.map(String),sign==='+'?'−':'+').ok);
        values[1]++;
        assert.ok(!checkEntries(t,refined,values.map(String),sign).ok);
      }
    }
  }
}
assert.equal(terms(1,3).expansion,'x² + 6x + 9');
assert.equal(terms(2,-3).expansion,'4x² − 12x + 9');
assert.equal(terms(1,3,2).expansion,'11 + 6√2');
console.log('Verified '+samples+' generated question configurations, both entry methods and worked results.');
