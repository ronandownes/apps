import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
// Load the actual preview's pure task/model functions without running its DOM hooks.
const html=await readFile(new URL('./index.html',import.meta.url),'utf8');
const src=html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
const stop=src.indexOf("$('n').oninput=draw;");
assert.ok(stop>0);
const prefix=src.slice(0,stop).replace("'../engine.mjs?v=2'",JSON.stringify(new URL('../engine.mjs',import.meta.url).href));
const check=`
import assert from 'node:assert/strict';
for(const [skill] of modes)for(let i=0;i<10;i++){
 const q=make(skill,i);assert.equal(q.prompts.length,3);
 if(q.options){assert.equal(new Set(q.options).size,4);assert(q.options.includes(q.answer))}
 else assert(Number.isFinite(q.answer));
}
let ex=model(500,150);
assert(Math.abs(ex.p-.3)<1e-12);
assert(Math.abs(ex.e-1.96*Math.sqrt(.3*.7/500))<1e-12);
assert(Math.abs(ex.lo-.259831)<.00001);
assert(model(1000,300).e<model(500,150).e);
assert(Math.abs(make('mid',0).answer-.3)<1e-12);
assert(Math.abs(make('margin',0).answer-.04)<1e-12);
assert.equal(make('phat',7).answer,.3);
console.log('PASS: 80 tasks, choice consistency, three registers, interval arithmetic, inverse transfers and sample-size effect');
`;
await import('data:text/javascript;base64,'+Buffer.from(prefix+check).toString('base64'));
