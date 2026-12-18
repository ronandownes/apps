import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const asset=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const env=vm.createContext({module:{exports:{}}});
vm.runInContext(asset('assets/mental-drill.js'),env);
const {readInteger,checkAnswer}=env.module.exports;
const html=asset('lc_statistics_probability/counting/factorials/index.html');
const code=html.slice(html.indexOf('const factorialDrill=['),html.indexOf('if(window.WellConnectedDrill)'));
const items=vm.runInNewContext(code+'\nfactorialDrill');
assert.equal(items.length,12);
assert.equal(new Set(items.map(x=>x.id)).size,12);
const expected=[2,6,24,120,720,6*4,1,120/24,5,Math.max(4*3*2*1,4*3),5040/720,720/6];
for(const [i,item] of items.entries()){
 assert.equal(item.answer,expected[i]);
 assert.equal(checkAnswer(item,' '),'empty');
 assert.equal(checkAnswer(item,'1.2'),'format');
 assert.equal(checkAnswer(item,String(expected[i]+1)),'retry');
 assert.equal(checkAnswer(item,String(expected[i])),'correct');
 assert.ok(item.explain && item.hint);
}
assert.equal(readInteger('−1,234'),-1234);
assert.equal(readInteger('5\u202f040'),5040);
assert.equal(readInteger('1,2'),null);
assert.equal(readInteger('1e3'),null);
assert.equal(checkAnswer({accept:x=>x==='1/2'},'1/2'),'correct');
assert.equal(checkAnswer({accept:x=>x==='1/2'},'2/1'),'retry');
console.log('Mental drill tests passed: 12 exact questions, blank/format/wrong/correct states and custom grading.');
