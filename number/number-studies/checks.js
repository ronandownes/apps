// All variants share the same numbers, answer and marking rule.
// A string answer needs a number. For a choice, compare the selected option text.
function items(t, variant, timed) {
  function equal(total,rows) {
    const size=total/rows;
    return {
      ask:t('Share '+total+' chairs equally between '+rows+' rows. How many in each row?',
            'Arrange '+total+' chairs in '+rows+' equal rows. How many chairs are in each row?',
            total+' chairs fill '+rows+' equal rows. How many per row?',
            'Calculate the number of chairs per row when '+total+' chairs are distributed equally among '+rows+' rows.'),
      answer:String(size),hint:'You know the number of rows. What number multiplied by '+rows+' gives '+total+'?',
      why:rows+' × '+size+' = '+total+'. Each row has '+size+' chairs.'
    };
  }
  function remainder(n,r) {
    const full=Math.floor(n/r),rest=n%r;
    return {
      ask:t('Make bags of '+r+' counters. You have '+n+'. Fill as many bags as you can. How many counters are left over?',
        'You have '+n+' counters. Fill as many bags of '+r+' as possible. How many counters are left over?',
        'Pack '+n+' counters into full bags of '+r+'. How many are left over?',
        'Find the remainder when '+n+' counters are packed in groups of '+r+'.'),
      answer:String(rest),hint:'Count only the loose counters after you have filled the last possible bag.',
      why:full+' × '+r+' = '+(n-rest)+'. That leaves '+n+' − '+(n-rest)+' = '+rest+' '+(rest===1?'counter.':'counters.')
    };
  }
  function count(n) {
    const pairs=[];
    for(let d=2;d*d<=n;d++) if(n%d===0) pairs.push(d+' × '+(n/d));
    return {
      ask:t('Use all '+n+' counters. Make at least two rows and two columns. Count squares. Count a turn once. How many different rectangles can you make?',
        'How many different rectangles can you make with all '+n+' counters? Use at least two rows and two columns. Count squares and count a turn only once.',
        'Count the rectangles made with all '+n+' counters. Each side needs at least two. Include squares and count rotations once.',
        'Determine the number of distinct rectangles formed from all '+n+' counters, with at least two along each side. Include squares, counting rotations once.'),
      answer:String(pairs.length),hint:'Leave out the single row. Check shorter sides from 2 to '+Math.floor(Math.sqrt(n))+'. Turning a rectangle keeps the same pair.',
      why:'The shorter side is at most '+Math.floor(Math.sqrt(n))+'. The complete list is '+pairs.join(', ')+'. That gives '+pairs.length+' different rectangles.'
    };
  }
  function disprove(composite,prime,even,divisor) {
    return {
      ask:t('Someone says that all odd numbers are prime. Which number shows they are wrong?',
        'Which number disproves the claim that every odd number is prime?',
        'Which number is a counterexample to “Every odd number is prime”?',
        'Identify a counterexample to the assertion that all odd numbers are prime.'),
      choices:[String(prime),String(composite),String(even)],answer:String(composite),
      hint:'The number needs to be odd and have a factor other than 1 and itself.',
      why:composite+' is odd and '+composite+' = '+divisor+' × '+(composite/divisor)+'. It has more than two positive factors.'
    };
  }
  function stop(n) {
    const end=Math.floor(Math.sqrt(n)), limit=end+1;
    const reason='If both sides were at least '+limit+', we would need at least '+(limit*limit)+' counters.';
    return {
      ask:t('I use all '+n+' counters. I try shorter sides from 2 to '+end+'. None works. Why can I stop?',
            'With '+n+' counters, no shorter side from 2 to '+end+' fits exactly. Why is that enough to rule out a rectangle with both sides at least 2?',
            'For '+n+' counters, no shorter side from 2 to '+end+' works. Why is that a complete check for rectangles with both sides at least 2?',
            'No integer from 2 to '+end+' divides '+n+'. Why does this exclude all rectangular arrays with both dimensions at least 2?'),
      choices:[reason,'Every rectangle must have an even number of counters.','Only square numbers can fill complete rectangles.'],
      answer:reason,hint:'Think about the smallest possible rectangle that you have yet to check.',
      why:limit+' × '+limit+' = '+(limit*limit)+', more than '+n+'. The shorter side would have to be at most '+end+'. None from 2 to '+end+' works, so '+n+' is prime.'
    };
  }
  if(!timed) return [
    equal(12,3),remainder(13,3),
    {ask:t('I make three rows of four. I turn them to get four rows of three. How many different rectangles have I made?',
       'I turn three rows of four into four rows of three. How many different rectangles have I made?',
       'I rotate a 3 × 4 array to 4 × 3. How many distinct rectangles is that?',
       'How many distinct rectangles are represented by a 3 × 4 array and its rotation through a quarter turn?'),
     answer:'1',hint:'Trace the outline on paper and turn the page. Did either side change length?',
     why:'The two side lengths are still 3 and 4. The rectangle has only turned.'},
    count(30),disprove(35,31,12,5),stop(31)
  ];
  // Parallel forms. No item or answer is inserted in the test page before Start.
  const forms=[
    [[24,4],[26,5],20,[21,19,16,3],29],
    [[28,4],[34,5],36,[25,23,20,5],37],
    [[32,4],[38,6],24,[27,17,22,3],41],
    [[45,5],[39,4],28,[33,29,18,3],43]
  ];
  const [a,b,c,d,e]=forms[variant];
  const qs=[equal(...a),remainder(...b),count(c),disprove(...d),stop(e)];
  for(const [i,q] of qs.entries()) if(q.choices) {
    const pos=(i+variant)%3;
    q.choices=q.choices.slice(pos).concat(q.choices.slice(0,pos));
  }
  return qs;
}

function correct(q,value) {
  if(q.choices) return value===q.answer;
  return /^[0-9]+$/.test(value) && Number(value)===Number(q.answer);
}
function answers(q,value) {
  const box=document.createElement('fieldset');
  box.className='answers';
  box.setAttribute('aria-labelledby','item-title');
  for(const option of q.choices || [null]) {
    const label=document.createElement('label');
    const input=document.createElement('input');
    input.name='answer';
    if(option===null) {
      input.type='text';
      input.inputMode='numeric';
      input.maxLength=6;
      input.autocomplete='off';
      input.value=value;
      label.append('Your answer',input);
    } else {
      input.type='radio';
      input.value=option;
      input.checked=value===option;
      label.append(input,option);
    }
    box.append(label);
  }
  return box;
}

const $=sel=>document.querySelector(sel);
const exam=document.querySelector('#exam'), practice=document.querySelector('#practice');
const key='wc.counters.test.v1';
const nItems=5;
const times=[5,10,15];
const clock=s=>[Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':');
function valid(data) {
  return data && ['running','sent','expired'].includes(data.phase)
    && Number.isInteger(data.variant) && data.variant>=0 && data.variant<4
    && times.includes(data.minutes) && Number.isSafeInteger(data.deadline)
    && Number.isInteger(data.index) && data.index>=0 && data.index<nItems
    && Array.isArray(data.answers) && data.answers.length===nItems
    && data.answers.every(x=>typeof x==='string' && x.length<240);
}
function focusTitle(box) {
  box.querySelector('h1')?.focus({preventScroll:true});
  window.scrollTo(0,0);
}

export function mountChecks(t) {
  let quizIndex=0, draft='', checked='', tried=false, firstPass=0;
  let test=null, previous=-1, minutes=5, timer, confirming=false, canSave=true;
  const running=()=>test?.phase==='running';
  function restore() {
    try {
      const loaded=JSON.parse(sessionStorage.getItem(key));
      test=valid(loaded)?loaded:null;
      if(test) minutes=test.minutes;
    } catch {canSave=false;}
  }
  restore();
  function save() {
    try {
      if(test) sessionStorage.setItem(key,JSON.stringify(test));
      else sessionStorage.removeItem(key);
    } catch { canSave=false; }
  }
  function lock() {
    const live=running();
    document.body.classList.toggle('running',live);
    for(const a of document.querySelectorAll('header a')) {
      a.inert=live;
      if(live) a.setAttribute('aria-disabled','true');
      else a.removeAttribute('aria-disabled');
    }
    $('footer').hidden=live;
  }

  function quiz() {
    const all=items(t,0,false);
    if(quizIndex>=all.length) {
      practice.innerHTML='<h1 tabindex="-1">Quiz complete</h1><p>You answered '+firstPass+' of '+all.length+' correctly on your first attempt.</p>'+
        '<p class="thinking">On paper, draw an odd rectangle that uses a different total. Explain why the total is composite.</p>'+
        '<div class="actions"><button id="restart">Practise again</button><a class="next" href="#test">Test →</a></div>';
      $('#restart').onclick=()=>{quizIndex=firstPass=0;quiz();focusTitle(practice)};
      return;
    }
    const q=all[quizIndex], done=correct(q,checked);
    practice.innerHTML='<div class="status"><span>Quiz · '+(quizIndex+1)+' of '+all.length+'</span><span>Untimed · retry any question</span></div>'+
      '<form><h1 id="item-title" tabindex="-1">'+q.ask+'</h1><div id="response"></div>'+
      '<div class="actions"><button type="submit" class="primary" id="check">'+(done?(quizIndex===all.length-1?'Finish quiz':'Next question →'):'Check answer')+'</button></div>'+
      '<div role="status" class="feedback" id="feedback"></div>'+
      '<details id="reason" hidden><summary>Show working</summary><p class="worked">'+q.why+'<br><span class="result">'+q.answer+'</span></p></details></form>';
    const controls=answers(q,draft);
    $('#response').append(controls);
    const feedback=$('#feedback'),reason=$('#reason');
    const showFeedback=()=>{
      feedback.textContent=done?'Correct. '+q.why:('Try again. '+q.hint);
      reason.hidden=false;
    };
    if(checked!=='') showFeedback();
    if(done) controls.disabled=true;
    controls.oninput=e=>{
      draft=e.target.value.trim(); checked='';
      feedback.textContent='';
      reason.open=false;reason.hidden=true;
    };
    $('form').onsubmit=e=>{
      e.preventDefault();
      if(done) {
        quizIndex++;draft=checked='';tried=false;
        quiz();focusTitle(practice);return;
      }
      if(!draft || (!q.choices && !/^[0-9]+$/.test(draft))) {
        feedback.textContent=q.choices?'Choose one answer.':'Enter a whole number, using digits.';
        controls.querySelector('input').focus();return;
      }
      if(!tried && correct(q,draft)) firstPass++;
      tried=true;
      checked=draft;
      if(!correct(q,checked)) {
        showFeedback();
        const field=controls.querySelector('input:checked') || controls.querySelector('input');
        field.focus(); if(!q.choices) field.select();
      } else {
        quiz(); $('#check').focus();
      }
    };
  }

  function gate() {
    exam.innerHTML='<div class="wash"><div class="wrap spread gate"><div class="copy">'+
      '<div class="voice">Factors and prime numbers</div><h1 tabindex="-1">Ready for the test?</h1>'+
      '<p>Five questions. One mark each. You can go back and change your answers.</p>'+
      '<p>Press <strong>Start test</strong> to reveal the questions and start the clock. Your answers are marked automatically when time runs out.</p>'+
      '<label>Time allowed <select id="minutes">'+times.map(m=>'<option value="'+m+'">'+m+' minutes</option>').join('')+'</select></label>'+
      '<p class="small">No hints or pauses. See your score and working at the end.</p>'+
      '<p class="small">This is a self-test. Your answers stay in this tab.</p></div>'+
      '<div class="paper"><div class="ghost" aria-hidden="true" inert><b></b><b></b><b></b><i></i><i></i><i></i><i></i></div>'+
      '<button class="primary" id="start">Start test</button></div></div></div>';
    $('#minutes').value=String(minutes);
    $('#minutes').onchange=e=>{minutes=Number(e.target.value)};
    $('#start').onclick=()=>{
      if(test) return;
      const pool=[0,1,2,3].filter(v=>v!==previous);
      test={phase:'running',variant:pool[Math.floor(Math.random()*pool.length)],index:0,
        minutes,deadline:Date.now()+minutes*60000,answers:Array(nItems).fill('')};
      confirming=false;
      save();showTest();focusTitle(exam);
    };
  }

  function finish(phase) {
    if(!running()) return;
    test.phase=Date.now()>=test.deadline?'expired':phase;
    confirming=false;
    save();showTest();focusTitle(exam);
  }
  // An absolute deadline keeps the same time limit after a reload or sleeping tab.
  function tick() {
    if(!running()) return false;
    const left=Math.ceil((test.deadline-Date.now())/1000);
    if(left<=0) { finish('expired');return false; }
    const display=$('#time');
    if(display) {
      display.textContent=clock(left);
      display.classList.toggle('urgent',left<=30);
    }
    return true;
  }
  function move(i) {
    if(!tick()) return;
    test.index=i;
    confirming=false;
    save();showTest();focusTitle(exam);
  }
  function live() {
    const questions=items(t,test.variant,true);
    const i=test.index, q=questions[i];
    exam.innerHTML='<div class="wrap assessment"><div class="status"><span id="answered"></span>'+
      '<span>Time left <span class="time" role="timer" id="time"></span></span></div>'+
      '<div class="item-links" role="group" aria-label="Test questions"></div><div id="item"></div>'+
      (canSave?'':'<p class="thinking">Storage is unavailable. Keep this page open until you finish.</p>')+'</div>';
    const bar=$('.item-links');
    for(let k=0;k<questions.length;k++) {
      const b=document.createElement('button');
      b.textContent=k+1;
      b.onclick=()=>move(k);
      if(k===i) b.setAttribute('aria-current','step');
      bar.append(b);
    }
    function progress() {
      $('#answered').textContent=test.answers.filter(Boolean).length+' of '+questions.length+' answered';
      Array.from(bar.children).forEach((b,k)=>{
        const filled=Boolean(test.answers[k]);
        b.classList.toggle('answered',filled);
        b.setAttribute('aria-label','Question '+(k+1)+(filled?', answered':', unanswered'));
      });
    }
    progress();
    const item=$('#item');
    if(confirming) {
      const left=test.answers.filter(x=>!x).length;
      item.innerHTML='<h1 tabindex="-1">Submit your test?</h1><p>'+(left?left+(left===1?' question is':' questions are')+' unanswered.':'You have answered all five questions.')+
        ' You cannot change answers after submitting.</p><div class="actions"><button id="return">Keep working</button><button id="submit" class="primary">Submit test</button></div>';
      $('#return').onclick=()=>move(i);
      $('#submit').onclick=()=>finish('sent');
      return;
    }
    item.innerHTML='<h1 id="item-title" tabindex="-1">'+q.ask+'</h1>';
    const controls=answers(q,test.answers[i]);
    item.append(controls);
    const invalid=document.createElement('p');
    invalid.id='invalid';
    invalid.hidden=true;
    invalid.setAttribute('role','alert');
    invalid.textContent='Use digits only. This answer will count as blank until corrected.';
    item.append(invalid);
    controls.oninput=e=>{
      if(!tick()) return;
      const value=e.target.value.trim();
      const ok=q.choices || /^[0-9]*$/.test(value);
      invalid.hidden=Boolean(ok);
      e.target.setAttribute('aria-invalid',String(!ok));
      test.answers[i]=ok ? value : '';
      save();progress();
    };
    item.insertAdjacentHTML('beforeend','<div class="actions">'+
      (i>0?'<button id="previous">← Back</button>':'')+
      (i<questions.length-1?'<button class="primary" id="next">Next →</button>':'')+
      '<button id="finish" class="'+(i===questions.length-1?'primary':'')+'">Finish test</button></div>');
    if($('#previous')) $('#previous').onclick=()=>move(i-1);
    if($('#next')) $('#next').onclick=()=>move(i+1);
    $('#finish').onclick=()=>{
      if(!tick()) return;
      confirming=true;showTest();focusTitle(exam);
    };
  }
  function summary() {
    const all=items(t,test.variant,true);
    const score=all.filter((q,i)=>correct(q,test.answers[i])).length;
    exam.innerHTML='<div class="wrap assessment"><div class="status">'+
      (test.phase==='expired'?'Time is up. Your test was marked automatically.':'Test submitted.')+
      '</div><h1 tabindex="-1">Your score · '+score+' out of '+all.length+'</h1>'+
      '<p class="thinking">'+(score===all.length?'Can you explain to a partner why 1 is neither prime nor composite?':'Look at the blue working. Explain one correction in your own words, then try the quiz.')+
      '</p><div class="actions"><button class="primary" id="new-test">New test</button><a class="next" href="#quiz">Return to quiz</a></div><div id="review"></div></div>';
    for(const [i,q] of all.entries()) {
      const article=document.createElement('article');
      article.className='review';
      const got=correct(q,test.answers[i]);
      article.innerHTML='<h2>'+(i+1)+'. '+q.ask+'</h2><p class="answer"></p><p class="working">'+q.why+'</p>';
      article.querySelector('.answer').textContent=(got?'Correct · ':test.answers[i]?'Try again · ':'Unanswered · ')+
        (test.answers[i]?'Your answer was '+test.answers[i]+' · ':'')+(got?'1 mark':'0 marks');
      $('#review').append(article);
    }
    $('#new-test').onclick=()=>{previous=test.variant;test=null;save();showTest();focusTitle(exam)};
  }
  function showTest() {
    clearInterval(timer);
    lock();
    if(!test) gate();
    else if(running()) {
      if(!tick()) return;
      live();
      if(tick()) timer=setInterval(tick,250);
    } else summary();
  }
  document.addEventListener('visibilitychange',tick);
  window.addEventListener('focus',tick);
  return {running,restore,render(stage){ if(stage==='test') showTest(); else quiz(); }};
}
