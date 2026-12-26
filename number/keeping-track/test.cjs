const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),code=fs.readFileSync(require('node:path').join(__dirname,'index.html'),'utf8').split('<script>')[1].split('</script>')[0];
let active=null;function el(){return {focus(){},select(){},classList:{add(){}},getBoundingClientRect(){return {width:118,height:103}},dataset:{},style:{},children:[],textContent:'',appendChild(e){this.children.push(e)},replaceChildren(){this.children=[]},setAttribute(k,v){this[k]=v},removeAttribute(){},addEventListener(k,f){this['on'+k]=f},toggleAttribute(){}}}
const all={},get=s=>all[s]??(all[s]=el()),root=el();root.querySelector=s=>get(s.slice(1));get('pace').value='steady';
vm.runInNewContext(code,{window:{addEventListener(){},scrollTo(){}},location:{hash:''},ResizeObserver:class{observe(){}},document:{getElementById:()=>root,createElement:el,createElementNS:el,addEventListener(){}},setTimeout:f=>(active=f),clearTimeout:()=>active=null})
assert.equal(get('level').value,'odd')
const firstTiles=get('oddGrid').children.slice()
get('wording').value='short';get('wording').onchange()
assert.deepEqual(get('oddGrid').children,firstTiles)
assert.deepEqual(firstTiles.map(t=>t.children[1].children.length).sort(),[17,17,17,18])
function mode(m){get('level').onchange({target:{value:m}})}
function run(record){let number=0,i=0;while(active&&i++<100){let fn=active;active=null;fn();if(!get('pulse').hidden){number++;if(record)get('mark').onclick()}}return number}
for(let z=0;z<80;z++){
mode('watch');get('start').onclick();let n=run(false);let rows=get('rows').children;assert(rows.length===3&&n>0);let vals=rows.map(b=>b.children[0].children.length);
get('tools').children[0].onclick();assert.equal(n,run(false));assert.deepEqual(get('rows').children.map(b=>b.children[0].children.length),vals)
get('rows').children[vals.indexOf(n)].onclick();assert.equal(get('statusLine').textContent,'Point earned')
mode('mark');get('start').onclick();let m=run(true);get('mark').onclick();get('undo').onclick();get('check').onclick();assert.equal(get('statusLine').textContent,'Point earned');assert.equal(get('sample').children.flatMap(b=>b.children).length,m);
mode('read');let num=get('bigMarks').children.flatMap(b=>b.children).length;if(!z)assert.equal(num,17)
get('total').value=String(num);get('answerForm').onsubmit({preventDefault(){}});assert.equal(get('stars').textContent,String(z+1));
mode('tree');get('grow').onclick();get('drop').onclick();assert.equal((get('tree').innerHTML.match(/rotate/g)||[]).length,10)
}
console.log('80 rounds each, replays, score, first reverse tally, tree OK')
mode('odd')
let types=new Set()
for(let i=0;i<1200;i++){
 const arr=get('oddGrid').children;assert.equal(arr.length,4)
 let lens=arr.map(t=>t.children[1].children.length);
 assert.equal(new Set(lens).size,2)
 let index=lens.findIndex(v=>lens.indexOf(v)===lens.lastIndexOf(v));assert(index>=0)
 types.add(index)
 arr.forEach((b,j)=>{
    assert(!b.children[2].textContent)
    for (const c of b.children[1].children)assert(c.cx>c.r && c.cy>c.r && c.cx+c.r<118 && c.cy+c.r<103)
 })
 arr[index].onclick();arr[index].onclick();assert.equal(Number(get('stars').textContent),i+1)
 arr.forEach((b,j)=>{
   const [q,n]=b.children[2].textContent.split(' = ');assert.equal(Number(n),lens[j])
   assert.equal(vm.runInNewContext(q.replace('×','*').replace('−','-')),lens[j])
 })
 get('tools').children[0].onclick()
}
console.log('1200 questions with one odd answer and valid expressions',types)

// A pair is a complete outfit, even if the same two items are tapped again.
function answerPairs(value){
 const input=get('pairAnswer');
 input.value=value;input.oninput();get('pairForm').onsubmit({preventDefault(){}});
}
mode('choices')
assert.equal(get('pairPanel').hidden,false)
assert.equal(get('pairWorking').hidden,true)
assert.equal(get('pairNext').hidden,true)
const shirts=get('pairShirts').children,shorts=get('pairShorts').children
const rail=()=>get('pairRail').children.flatMap(row=>row.children)
assert.equal(shirts.length,2)
assert.equal(shorts.length,3)
shorts[0].onclick()
assert.match(get('pairHint').textContent,/first/)
shirts[0].onclick()
shorts[1].onclick();shorts[1].onclick()
assert.equal(rail().length,1)
assert.match(get('pairHint').textContent,/Already/)
get('wording').value='standard';get('wording').onchange()
assert.equal(rail().length,1)
answerPairs('3.5')
assert.equal(get('pairToggle').hidden,true)
answerPairs('5')
assert.match(get('pairFeedback').textContent,/five items/)
assert.equal(get('pairWorking').hidden,true)
get('pairToggle').onclick()
assert.equal(rail().length,6)
get('pairToggle').onclick()
assert.equal(rail().length,1)
for(const s of shirts){s.onclick();for(const t of shorts)t.onclick()}
assert.equal(new Set(rail().map(fig=>fig.innerHTML)).size,6)
for (const [i,total] of [6,6,12,6,6,5,12].entries()){
 if(i)get('pairNext').onclick()
 assert.equal(get('pairWorking').hidden,true)
 if(i===5){
   answerPairs('6')
   assert.match(get('pairFeedback').textContent,/no longer/)
 }
 answerPairs(String(total))
 assert.match(get('pairFeedback').textContent,/^Correct/)
 assert.equal(get('pairWorking').hidden,false)
 assert.equal(get('pairRule').hidden,i!==0)
 assert.equal(get('pairFurther').hidden,i!==6)
 const working=get('pairSum').innerHTML
 assert.ok(working.includes('<strong>'+total+' '))
 assert.equal(working.includes('×'),i!==5)
 get('wording').value='short';get('wording').onchange()
 assert.equal(get('pairSum').innerHTML,working)
 assert.equal(get('pairAnswer').value,String(total))
}
get('pairPrev').onclick()
assert.equal(get('pairAnswer').value,'5')
mode('tree')
assert.equal(get('pairPanel').hidden,true)
mode('choices')
assert.equal(get('pairAnswer').value,'5')
console.log('Outfits, duplicate checks, reversible working and six follow-up examples OK')
