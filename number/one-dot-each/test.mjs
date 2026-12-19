import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
class Node {
 constructor(){this.attrs={};this.children=[];this.badge={textContent:''};this.dataset={};this.hidden=false;}
 append(c){this.children.push(c)}
 setAttribute(k,v){this.attrs[k]=v}
 removeAttribute(k){delete this.attrs[k]}
 querySelector(){return this.badge}
 focus(){}
}
const nodes={};const by=id=>nodes[id]??=new Node;
const tabs=['match','make','move'].map(k=>Object.assign(new Node,{dataset:{tab:k}}));
const context={document:{getElementById:by,createElement:()=>new Node,querySelectorAll:()=>tabs}};
by('lang').value='plain';
vm.runInNewContext(html.match(/<script>([\s\S]*)<\/script>/)[1],context);
const press=(id,i)=>by(id).children[i].onclick();
const result=id=>by(id+'-feedback').textContent;
press('dots',0);
assert.match(result('match'),/first/);
for(let i=0;i<6;i++){
 press('puppies',i);
 if(i===1){press('dots',5);assert.match(result('match'),/already/);}
 press('dots',5-i);
}
assert.match(result('match'),/Both collections have six/);
assert.match(by('dots').children[5].badge.textContent,/★ Paired/);
by('lang').value='compact';by('lang').onchange();
assert.match(by('match-cue').textContent,/unused/);
assert.match(by('puppies').children[0].badge.textContent,/★ Paired/);
tabs[1].onclick();assert.equal(by('match').hidden,true);assert.equal(by('make').hidden,false);
by('goal-four').onclick();
for(let i=0;i<5;i++)press('sketch',i);
by('make-check').onclick();assert.match(result('make'),/Rub out/);
press('sketch',4);by('make-check').onclick();assert.match(result('make'),/You drew four/);
by('goal-six').onclick();press('sketch',8);press('sketch',10);
by('make-check').onclick();assert.match(result('make'),/You drew six/);
tabs[2].onclick();press('square',0);assert.match(result('move'),/first/);
for(let i=0;i<6;i++){press('pile',i);press(i<4?'square':'pair',i<4?i:i-4);}
assert.match(result('move'),/there are still six dots/);
press('square',0);press('pile',0);
assert.match(result('move'),/None were added or taken away/);
by('move-reset').onclick();assert.equal(by('pile').children.filter(e=>e.innerHTML.includes('class="dot"')).length,6);
assert.equal(by('pair').children.filter(e=>e.innerHTML.includes('class="dot"')).length,0);
console.log('Pass: pair conservation and rejected reuse; shared register state; build four/six; move in either direction and reset.');
