import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync(new URL('../number/factor-trees/index.html',import.meta.url),'utf8');
const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const model=code.slice(0,code.indexOf('function draw(key)'));
const context=vm.createContext({document:{getElementById:()=>({value:'2',focus(){}})},console});
vm.runInContext(model+'\nfunction render(){} function renderFeedback(){} function node(key){return find(key,selection.id)}',context);
const run=s=>vm.runInContext(s,context);
const eq=(s,v)=>assert.equal(run(s),v,s);
run('reset(360); attempt(7)');
eq('leafNodes(trees.A.root).length',1);
eq('last.r',3);eq('last.kind','remainder');
run('attempt(2);attempt(2);attempt(2);attempt(2)');
eq('last.r',1);eq('leafNodes(trees.A.root).length',4);
run('attempt(3);attempt(3)');
eq('complete(trees.A.root)',true);
eq('selection.key','B');
run('attempt(10);attempt(2);attempt(4);attempt(2);attempt(3)');
eq('complete(trees.B.root)',true);
eq('sortedFactors(trees.A.root).join(",")','2,2,2,3,3,5');
eq('sortedFactors(trees.B.root).join(",")','2,2,2,3,3,5');
eq('signature(trees.A.root)===signature(trees.B.root)',false);
run('undo()');eq('complete(trees.B.root)',false);run('attempt(3)');
eq('complete(trees.B.root)',true);
run('reset(1);attempt(1)');eq('last.kind','trivial');eq('complete(trees.A.root)',false);
run('reset(11);attempt(11)');eq('last.kind','trivial');eq('complete(trees.A.root)',true);
run('attempt(2)');eq('last.r',1);eq('leafNodes(trees.A.root).length',1);
run('reset(12);attempt(5)');eq('last.r',2);eq('last.q',2);
run('attempt(0)');eq('last.kind','invalid');eq('leafNodes(trees.A.root).length',1);
run('reset(9999);attempt(101)');eq('node("A").value',99);
// Independently factor every allowed n by trial division; compare prime classification.
function trial(n){const factors=[];for(let d=2;d<=n;d++){while(n%d===0){factors.push(d);n/=d}}return factors}
for(let n=1;n<=9999;n++){
 const f=trial(n);eq('prime('+n+')',f.length===1);
}
for(const n of [4,8,12,16,30,36,49,60,84,100,180,360,625,1024,4096,9999]){
 run('reset('+n+')');
 for(let i=0;i<30 && !run('complete(trees.A.root)&&complete(trees.B.root)');i++){
   const k=run('selection.key'),v=run('node(selection.key).value');
   const factors=Array.from({length:Math.floor(v/2)-1},(_,i)=>i+2).filter(d=>v%d===0);
   assert.ok(factors.length,'unfinished active node must be composite');
   run('attempt('+(k==='A'?factors[0]:factors.at(-1))+')');
 }
 eq('sortedFactors(trees.A.root).join(",")',trial(n).join(','));
 eq('sortedFactors(trees.B.root).join(",")',trial(n).join(','));
}

run('reset(72); for(let i=0;i<5&&selection.key==="A";i++){const p=smallestPrimeFactor(node("A").value);attempt(p)}');
eq('sortedFactors(trees.A.root).join(",")','2,2,2,3,3');
run('attempt(8);attempt(2);attempt(2);attempt(3)');
eq('sortedFactors(trees.B.root).join(",")','2,2,2,3,3');
eq('signature(trees.A.root)===signature(trees.B.root)',false);
run('reset(60);challengeAttempt(7,8)');
eq('last.r',4);eq('leafNodes(trees.A.root).length',1);
run('challengeAttempt(5,11)');eq('last.kind','wrong-quotient');eq('leafNodes(trees.A.root).length',1);
eq('challengeAttempt(5,12)',true);eq('leafNodes(trees.A.root).length',2);
for(let n=2;n<=9999;n++)eq('smallestPrimeFactor('+n+')',trial(n)[0]);
console.log('Factor-tree model checks passed: 1–9,999, alternate paths, guided order, challenge validation, undo and boundaries.');
