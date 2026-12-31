// Run with node tests/check_place_value.mjs. Test the actual classroom model without a browser.
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { runInNewContext } from 'node:vm';

const page = readFileSync(new URL('../number/place-value/index.html',import.meta.url),'utf8');
const script = page.split('<script>')[1].split('</script>')[0];
const model = readFileSync(new URL('../number/place-value/blocks.js',import.meta.url),'utf8');
new Function(model+'\n'+script);
const {initial,change,polynomial,draw,xDiagram,randomValue} = runInNewContext(
  model + '\n;({initial, change, polynomial, draw, xDiagram, randomValue})'
);
const orderedTabs = Array.from(page.matchAll(/<button data-mode="[^"]+">([0-9,]+)<\/button>/g), m => m[1]);
assert.deepEqual(orderedTabs,['1,000','100','10','1']);
assert.doesNotMatch(page,/carry-example|14 ⇄ 41|4,967|4967/);
for (const id of ['slider','entry']) {
  const field = page.match(new RegExp('<input id="'+id+'"[^>]*>'))[0];
  assert.match(field,/min="0" max="9999" step="1"/);
}
for (const current of [0,1,2345,9998,9999]) {
  const possible = new Set();
  for (let i=0; i<9999; i++) {
    const pick = randomValue(current,() => (i+.5)/9999);
    assert.ok(Number.isInteger(pick) && pick>=0 && pick<=9999 && pick!==current);
    possible.add(pick);
  }
  assert.equal(possible.size,9999);
}
const unit = draw(0,[0],true), loose = draw(0,Array(10).fill(0),true), ten = draw(1,[1],true);
const viewBox = svg => svg.match(/viewBox="([^"]+)"/)[1];
assert.equal(viewBox(unit),viewBox(loose));
assert.equal(viewBox(unit),viewBox(ten));
assert.equal(unit.match(/class="solid"/g).length,1);
assert.equal(loose.match(/class="solid"/g).length,10);

const counts = columns => Array.from(columns,c => c.length).reverse().join('');
let checked = 0;
for (let n=0; n<=9999; n++) {
  const columns = initial(n);
  for (let k=0; k<=3; k++) {
    for (const delta of [-1,1]) {
      const expected = n+delta*10**k;
      if (expected<0 || expected>9999) continue;
      const {next,carries} = change(columns,k,delta);
      assert.equal(counts(next),String(expected).padStart(4,'0'));
      assert.equal(counts(columns),String(n).padStart(4,'0'));
      for (const step of carries) {
        assert.equal(step.ten.length,10);
        assert.equal(step.into.at(-1),step.k);
        assert.ok(step.into.length<=10);
      }
      checked++;
    }
  }
}

const example = initial(4967);
const hundred = change(example,2,1);
assert.equal(counts(hundred.next),'5067');
assert.deepEqual([...hundred.next[3]],[3,3,3,3,2]);
const plusUnit = change(hundred.next,0,1);
assert.deepEqual([...plusUnit.next[3]],[3,3,3,3,2]);
let fourTens = {next:example};
for (let i=0; i<4; i++) fourTens=change(fourTens.next,1,1);
assert.equal(counts(fourTens.next),'5007');
assert.deepEqual(Array.from(fourTens.carries,c => c.k),[1,2]);
assert.equal(fourTens.carries[1].ten.at(-1),1);
assert.equal(fourTens.next[3].at(-1),2);
const three = change(initial(999),0,1);
assert.deepEqual(Array.from(three.carries,c => c.k),[0,1,2]);
assert.equal(counts(change(three.next,0,-1).next),'0999');
for (const k of [1,2,3]) {
  const shape = draw(k,[k-1],false,true);
  assert.equal(shape.match(/class="solid"/g).length,10);
  assert.match(shape,new RegExp('data-origin="'+(k-1)+'"'));
}
const plain = a => polynomial(a).replace(/<[^>]*>/g,'');
assert.equal(plain([7,6,9,4]),'4x³ + 9x² + 6x + 7');
assert.equal(plain([7,10,9,4]),'4x³ + 9x² + 10x + 7');
assert.equal(plain([-1,1,-1,0]),'−x² + x − 1');
assert.equal(plain([0,-11,0,1]),'x³ − 11x');
assert.equal(plain([0,0,0,0]),'0');
for (let k=0;k<4;k++) {
  for (const n of [-13,-10,-1,0,1,6,9,10,11,12,13]) {
    const svg=xDiagram(k,n);
    assert.equal((svg.match(/class="brace"/g)||[]).length,n ? k : 0);
    assert.equal((svg.match(/class="model"/g)||[]).length,Math.abs(n)>12 ? 1 : Math.abs(n));
    assert.doesNotMatch(svg,/undefined|NaN|Infinity/);
  }
}
console.log('Passed Build controls, random choices, '+checked+' valid decimal steps, colour origins, signed terms and diagrams.');
