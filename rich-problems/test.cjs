const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(__dirname+'/index.html','utf8');
const code=src.split('<script>')[1].split('</script>')[0];
class Element {
 constructor(){this.children=[];this.attrs={};this.value='';this.hidden=true;this.textContent='';}
 append(...list){this.children.push(...list)}
 appendChild(node){this.append(node)}
 replaceChildren(){this.children=[]}
 setAttribute(k,v){this.attrs[k]=v}
 focus(){}
 select(){}
 getBoundingClientRect(){return {width:330,height:270}}
 querySelector(){return this.submit??=new Element()}
}
const elems=new Map(Array.from(src.matchAll(/\bid="([^"]+)"/g),x=>[x[1],new Element()]));
const el=id=>elems.get(id);
const location={hash:'#move'};
const ctx=vm.createContext({document:{getElementById:el,createElement:()=>new Element(),createElementNS:()=>new Element()},location,window:{matchMedia:()=>({matches:false}),scrollTo(){},addEventListener(){}},ResizeObserver:class{observe(){}},requestAnimationFrame:()=>1,cancelAnimationFrame(){}});
vm.runInContext(code,ctx);
const run=s=>vm.runInContext(s,ctx);
const dots=()=>run('dots');
const models=run('item');
let combos=[];
for(let a=0;a<=12;a++)for(let b=0;b<=9;b++)if(5*a+7*b===59)combos.push([a,b]);
assert.deepEqual(combos,[[2,7],[9,2]]);
let maximum=0;
for(let a=0;a<=3;a++)for(let b=0;b<=3;b++)for(let c=0;c<=3;c++)maximum=Math.max(maximum,a+b+c);
const expected={strips:combos.length,border:7*8-5*6-2,grid:10*(Math.floor((34-1)/10)+3)+(34-1)%10+1+4,cube:3**3-3**2,signal:maximum+1};
for(const [id,n] of Object.entries(expected)){
 assert.equal(models[id].answer,n);
 location.hash='#'+id;run('openProblem()');
 assert.equal(el('menu').value,id);assert(el('working').hidden);
 el('entry').value=String(n+1);el('trial').onsubmit({preventDefault(){}});
 assert.equal(run('feedback'),false);assert(el('working').hidden);
 el('reveal').onclick();assert(!el('working').hidden);
 el('words').value='short';el('words').onchange();
 assert.equal(el('entry').value,String(n+1));assert(!el('working').hidden);
 el('retry').onclick();assert(el('working').hidden);
 el('entry').value=String(n);el('trial').onsubmit({preventDefault(){}});
 assert.equal(run('feedback'),true);
 el('reveal').onclick();assert(!el('working').hidden);el('reveal').onclick();assert(el('working').hidden);
}
location.hash='#move';
const counts=new Set(),advance=run('advance');
for(let rep=0;rep<100;rep++){
 run('openProblem()');const p=dots();counts.add(p.length);assert(p.length===3||p.length===4);
 assert(el('compare').hidden);assert.equal(run('many'),false);
 const before=JSON.stringify(p.map(q=>[q.x,q.y,q.vx,q.vy]));
 el('choices').children[0].onclick();assert.equal(run('many'),true);
 assert.equal(new Set(p.map(q=>q.node.innerHTML.match(/fill="(#[0-9a-f]+)"/i)[1])).size,p.length);
 el('colour').onclick();el('colour').onclick();el('words').onchange();
 assert.equal(JSON.stringify(p.map(q=>[q.x,q.y,q.vx,q.vy])),before);
 assert(p===dots());
 const box=run('field');
 for(let i=0;i<1200;i++){
  advance(p,box,1/90);
  for(const a of p)assert(a.x>=box.r&&a.y>=box.r&&a.x<=box.w-box.r&&a.y<=box.h-box.r);
 }
 el('check').onclick();assert.equal(run('feedback'),false);
 el('retry').onclick();el('choices').children[p.length-2].onclick();el('check').onclick();
 assert.equal(run('feedback'),true);assert(!el('again').hidden);
 el('again').onclick();assert(el('response').hidden);
}
assert.equal(counts.size,2);
console.log('Verified all answers, retry, reasoning, wording and 100 moving rounds with 120,000 physics steps.');
