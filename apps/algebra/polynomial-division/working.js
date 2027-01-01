function setupSynthetic(m,b,lines){
 const wrap=document.createElement('div'), t=document.createElement('table');
 wrap.className='tablebox';wrap.dataset.at=2;
 t.setAttribute('aria-label','Synthetic division. Read across each row. The last entry on the bottom row is the remainder.');
 wrap.append(t);
 const N=m.steps.length,n=m.rows[0].length;
 for(const [i,row] of m.rows.entries()){
  const tr=t.insertRow();
  const head=tr.insertCell();head.className='multiplier';
  if(i===0)tex(head,'$'+m.root+'$');
  for(const [j,cell] of row.entries()){
   const td=tr.insertCell();
   if(!cell)continue;
   const box=document.createElement('span');
   box.dataset.at=i===0?2:i===1?2+2*j:3+2*j;
   tex(box,'$'+cell+'$');td.append(box);
  }
 }
 const labels=t.insertRow();labels.insertCell();
 const first=labels.insertCell();first.colSpan=n-1;first.textContent=m.scale===1?'Quotient coefficients':'Divide these by '+m.scale;
 const last=labels.insertCell();last.textContent='Remainder';
 b.append(wrap);
 const hints=document.createElement('div');hints.className='hints';
 for(const [i,s] of m.steps.entries()){
  const line=document.createElement('div');line.dataset.at=i+1;
  line.className='line'+(i===0?' thought':i===N-1?' final':'');
  tex(line,wording(s.replace(/^\?/,'')));
  if(i>=2&&i<N-2){
   line.dataset.until=i+1;hints.append(line);
   if(i===2)lines.append(hints);
  }else lines.append(line);
 }
 const done=document.createElement('div');done.className='line guide';done.dataset.at=N-1;
 done.textContent='Bring down, multiply, add. The last entry is the remainder.';
 hints.append(done);
}
function prepareLines(m,b,lines){
 b.className=m.kind||'plain';
 if(m.kind==='synth'){setupSynthetic(m,b,lines);return}
 
 for(const [i,s] of m.steps.entries()){
  const line=document.createElement('div');line.dataset.at=i+1;
  line.className='line'+(s.startsWith('?')?' thought':i===m.steps.length-1?' final':'');
  if(m.kind==='ends'&&(i===1||i===2)){
   line.classList.add('pair');
   const label=document.createElement('div');label.className='tag';
   label.textContent=i===1?'Leading terms':m.xy?'Terms without x':'Constants';line.append(label);
  }
  tex(line,wording(s.replace(/^\?/,'')));lines.append(line);
 }
}
function drawLevel(){
 for(const el of $('board').querySelectorAll('[data-at]')){
  el.classList.toggle('hide',Number(el.dataset.at)>level||(!!el.dataset.until&&Number(el.dataset.until)<level));
  if(el.parentElement.tagName==='TD'&&current().kind==='synth'){
   el.parentElement.classList.toggle('hot',level===Number(el.dataset.at)&&level>2);
  }
 }
}
