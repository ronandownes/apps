'use strict';
const search = new URLSearchParams(location.search);
const rounds = new Map();
let topic = Object.hasOwn(bands,search.get('topic')) ? search.get('topic') : 'place';
let level = /^[1-4]$/.test(search.get('level')) ? Number(search.get('level')) : 0;
let round;
const statusLabels = {first:'First try',retry:'After a retry',seen:'Used working'};
const key = () => topic+'/'+level;
const formatAnswer = answer => typeof answer==='number' ? signed(answer) : answer;
const current = () => round.items[round.index];
function chooseLevel(n,items=null) {
  if (round && current() && !current().q.choices) current().response=$('answer').value;
  level=n;
  $('topic').value=topic;
  if (items || !rounds.has(key())) rounds.set(key(),newRound(items || quizSet(topic,level)));
  round=rounds.get(key());
  const algebra=topic==='place' && level===4;
  $('book').href='/maths-book-pretext/'+(algebra ? 'algebra-words.html#algebra-vocabulary-definitions' :
    topic==='place' ? 'looking-place-value.html' : 'jc-working-with-numbers.html');
  $('book').textContent=algebra ? 'Terms and coefficients' : topic==='place' ? 'Place value in the book' : 'Working with numbers';
  const code=algebra ? 'AF.2' : 'N.1';
  $('outcome').textContent='Learning outcome '+code;
  $('outcome').href='/jcmaths/specification/#'+code;
  $('ops').href='../place-value-operations/'+(topic==='place' ? '' : '?op='+topic);
  bands[topic].forEach((band,i)=>{
    const b=$('levels').children[i];
    b.innerHTML=(i ? 'Level '+i : 'AfL')+'<small>'+(i ? band : 'Quick check')+'</small>';
    b.setAttribute('aria-pressed',i===level);
  });
  const url=new URL(location.href);
  url.searchParams.set('topic',topic);
  if (level) url.searchParams.set('level',level);
  else url.searchParams.delete('level');
  if (location.protocol==='http:' || location.protocol==='https:') history.replaceState(null,'',url);
  render();
}
function updateTrack() {
  $('track').innerHTML=round.items.map((r,i)=>'<i class="'+(r.status || (i===round.index ? 'current' : ''))+'"></i>').join('');
}
function diagram(q) {
  if (q.blocks) {
    const piles=initial(q.blocks);
    return '<div class="mat">'+descending.map(k=>'<div class="tile" style="color:'+inks[k]+'" role="img" aria-label="'+
      countName(piles[k].length,k)+'"><b>'+names[k]+'</b>'+draw(k,piles[k])+'</div>').join('')+'</div>';
  }
  if (q.rows) return '<div class="rod" style="color:'+inks[1]+'" role="img" aria-label="'+q.rows+
    ' rows, each of length x">'+xDiagram(1,q.rows)+'</div>';
  return q.display;
}
function feedback() {
  const r=current(), q=r.q, done=!!r.status;
  const answer=formatAnswer(q.answer);
  $('answer').readOnly=done;
  $('response').querySelector('[type=submit]').disabled=done;
  $('minus').disabled=done;
  for (const b of $('choices').children) {
    b.disabled=done;
    b.classList.toggle('correct',done && b.textContent===answer);
    b.classList.toggle('wrong',!done && r.last===b.textContent);
  }
  $('feedback').replaceChildren();
  if (done) {
    $('feedback').textContent = r.status==='seen' ? 'Use the working to explain the answer.' :
      r.status==='first' ? 'Correct on your first try.' : 'Correct. You found it on a retry.';
    if (r.working) {
      const work=document.createElement('div'), result=document.createElement('span');
      work.className='working';
      result.className='result';
      result.textContent=answer;
      // Box the answer in its equation, so 800 + 1 = 801 appears only once.
      const equals=q.working.indexOf(' = '+answer);
      const end=equals+3+answer.length;
      if (equals>=0 && (!q.working[end] || /[. ]/.test(q.working[end]))) {
        work.append(q.working.slice(0,equals+3),result,q.working.slice(end));
      } else {
        work.append(q.working,document.createElement('br'),'Answer ',result);
      }
      $('feedback').append(work);
    }
  } else if (r.attempts) {
    const hint=q.mistake && r.last===q.mistake[0] ? q.mistake[1] : q.hint;
    $('feedback').textContent=hint+' Try again.';
  }
  $('reveal').hidden=!r.attempts;
  $('reveal').textContent=r.working ? 'Hide working' : 'Show working';
  $('nextQ').hidden=!done;
  $('nextQ').textContent=round.index===round.items.length-1 ? 'See results' : 'Next question ›';
  $('see').hidden=!done;
  const value=q.model ?? q.blocks;
  $('see').href=q.example ? '../place-value-operations/?op='+q.example[0]+'&a='+q.example[1]+'&b='+q.example[2] :
    q.skill===4 ? './?base=x'+(q.rows ? '&value='+q.rows*10 : '') : value!=null ? './?value='+value : './';
  $('see').textContent=q.example ? 'See the steps ↗' : 'Explore blocks ↗';
  $('reflect').textContent=done ? 'Explain your answer to a partner. How could you check it?' :
    level ? 'Try it on paper first. You can change your answer after a hint.' : 'Make a prediction. What helped you decide?';
  updateTrack();
}
function render() {
  const r=current();
  $('title').textContent=level ? 'Level '+level+' · '+bands[topic][level] : 'Assessment for learning';
  $('position').textContent=r ? 'Question '+(round.index+1)+' of '+round.items.length : 'Complete';
  $('exercise').hidden=!r;
  $('report').hidden=!!r;
  updateTrack();
  if (!r) { report(); return; }
  const q=r.q;
  $('prompt').textContent=q.question;
  $('representation').innerHTML=diagram(q);
  $('response').hidden=!!q.choices;
  $('choices').hidden=!q.choices;
  $('choices').replaceChildren();
  for (const option of q.choices || []) {
    const b=document.createElement('button');
    b.textContent=option;
    b.onclick=()=>check(option);
    $('choices').append(b);
  }
  $('answer').value=r.response;
  $('minus').hidden=topic!=='place' || level!==4;
  feedback();
}
function check(guess) {
  const r=current();
  if (!r || r.status) return;
  if (guess===null) {
    $('feedback').textContent='Enter a whole number. You can include a minus sign.';
    $('answer').focus();
    return;
  }
  submitResponse(r,guess);
  feedback();
  if (r.status) $('nextQ').focus({preventScroll:true});
  else if (!r.q.choices) { $('answer').focus({preventScroll:true}); $('answer').select(); }
}
function report() {
  const {first,next,missed}=reviewRound(round,level);
  $('report-title').textContent=first+' of '+round.items.length+' correct on the first try';
  $('outcomes').replaceChildren();
  round.items.forEach((r,i)=>{
    const row=document.createElement('div'), label=document.createElement('span'), status=document.createElement('b');
    label.textContent=(i+1)+'. '+bands[topic][r.q.skill]+' · '+formatAnswer(r.q.answer);
    status.textContent=statusLabels[r.status];
    row.append(label,status);
    $('outcomes').append(row);
  });
  $('recommendation').textContent=missed.length ? 'Practise level '+next+' next, then retry the questions you needed help with.' :
    level===4 ? 'Explain one answer in two different ways. Then try a fresh set.' :
    !level && topic==='place' ? 'You read the blocks and the exchanges. Now see what changes when the base is x.' :
    'Try the next challenge. Explain your method before you calculate.';
  $('suggest').hidden=!missed.length && next===level;
  $('suggest').textContent=(next===level ? 'Practise level ' : 'Try level ')+next+' · '+bands[topic][next];
  $('suggest').onclick=()=> {
    const saved=rounds.get(topic+'/'+next);
    chooseLevel(next,saved && saved.index<saved.items.length ? null : quizSet(topic,next));
  };
  $('again').hidden=!missed.length;
  $('again').onclick=()=>chooseLevel(level,missed);
  $('fresh').onclick=()=>chooseLevel(level,quizSet(topic,level));
  $('reflect').textContent='Which step would you show someone who found this difficult?';
}
$('topic').onchange=e=>{topic=e.target.value; chooseLevel(0);};
for (let i=0;i<5;i++) {
  const b=document.createElement('button');
  b.onclick=()=>chooseLevel(i);
  $('levels').append(b);
}
$('response').onsubmit=e=>{e.preventDefault();check(parseResponse($('answer').value));};
$('minus').onclick=()=>{
  const input=$('answer');
  input.value=/^[−-]/.test(input.value) ? input.value.slice(1) : '-'+input.value;
  input.focus();
};
$('reveal').onclick=()=>{revealResponse(current());feedback();};
$('nextQ').onclick=()=>{
  if (!current()?.status) return;
  round.index++;
  render();
  if (!current()) $('report-title').focus();
  else if (current().q.choices) $('prompt').focus();
  else $('answer').focus();
};
chooseLevel(level);
