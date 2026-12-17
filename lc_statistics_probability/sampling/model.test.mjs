// Run with node --test model.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeBatch,makeSampler,interval,poll,percentBetween} from './model.mjs';
function near(actual,expected,tolerance=1e-8){
  assert.ok(Math.abs(actual-expected)<tolerance, actual+' vs '+expected);
}
test('Book values and empirical-rule regions',()=>{
  const example=interval(499,100);
  near(example.se,1);near(example.low,497.04);near(example.high,500.96);
  assert.equal(example.hit,true);
  near(interval(499,400).margin,.98);
  assert.equal(interval(499,400).hit,false);
  near(interval(12.4,64,1.6).low,12.008);
  for(const [a,b,pct] of [[-1,1,68],[-2,2,95],[-3,3,99.7],[-2,1,81.5],[-4,-2,2.5]])near(percentBetween(a,b),pct);
});
test('Proportion margins, centre, symmetry, out-of-range results',()=>{
  const a=poll(320,400);
  near(a.p,.8);near(a.approx,.05);near(a.se,.02);near(a.z,.0392);
  near(poll(80,400).z,a.z);
  near(poll(200,400).z,.98/20);
  for(let k=0;k<=400;k++)assert.ok(poll(k,400).z<=.049+1e-12);
  near(.98+poll(98,100).z,1.00744);near(.02-poll(2,100).z,-.00744);
});
test('Sampling without replacement and return between draws',()=>{
  const pick=makeSampler([1,2,3,4],()=>0.99);
  for(let j=0;j<20;j++)near(pick(4),2.5);
  assert.throws(()=>pick(5),RangeError);
});
test('Fixed batch, theoretical standard errors and approximate coverage',()=>{
  const batch=makeBatch();
  assert.equal(batch.length,100000);
  near(batch.reduce((a,x)=>a+x,0)/batch.length,500);
  near(Math.sqrt(batch.reduce((a,x)=>a+(x-500)**2,0)/batch.length),10);
  let seed=85851;
  const draw=makeSampler(batch,()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)+.5)/4294967296);
  for(const n of [100,400]){
    let ss=0,covered=0,total=10000;
    for(let i=0;i<total;i++){
      const avg=draw(n);
      ss+=(avg-500)**2;covered+=Number(interval(avg,n).hit);
    }
    const rms=Math.sqrt(ss/total);
    near(rms,10/Math.sqrt(n),.04);
    near(covered/total,.95,.012);
    console.log({n,draws:total,rms,covered});
  }
});
