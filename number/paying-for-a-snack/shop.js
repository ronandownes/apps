(() => {
  'use strict';
  const $ = id=>document.getElementById(id);
  const icon = name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
  const {sum,euro,label,words,coins,till,goal,balance} = Money;
  let order=Money.purchase(Money.snacks[0],200);
  let r=Money.round(order), showTotal=false, score=0, credited=new Set();
  const modes=[...document.querySelectorAll('[data-note]')];
  const inPurse=()=>order.purse.filter((_,i)=>!r.selected.includes(i));
  const pending=()=>r.note && !r.paid;
  const speakPrice=()=>order.snack.name+'. The price is '+words(order.price)+'. ';
  const handOver=()=> 'Tap the '+label(r.note)+' note to pay.';
  const prompt=()=>pending()?handOver():r.paid?'Take your change from the till.':'Tap coins to pay exactly '+euro(order.price)+'.';
  function message(title='',body='',kind='') {
    const area=$('message');
    area.className=kind;
    area.replaceChildren();
    if(title) {
      const strong=document.createElement('strong');
      strong.textContent=title;
      area.append(strong);
    }
    if(body) area.append(document.createTextNode(body));
  }
  function stopSpeaking() {
    if('speechSynthesis' in window) speechSynthesis.cancel();
  }
  function reset(note,newOrder=false) {
    stopSpeaking();
    if(newOrder){
      order=Money.next(order.snack);
      credited.clear();
      $('snack').textContent=order.snack.name;
      $('price').textContent=euro(order.price);
      $('food').innerHTML=Art.snack(order.snack.id);
    }
    r=Money.round(order,note);
    showTotal=false;
    modes.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.note)===note)));
    message();
    render();
  }
  function payNote(){
    if(!pending())return;
    stopSpeaking();
    r.paid=true;
    message();
    render();
    $('supply').firstElementChild.focus({preventScroll:true});
  }
  function piece(value,title,trigger) {
    const button=document.createElement('button');
    button.className='piece';
    button.setAttribute('aria-label',title);
    button.innerHTML=Art.money(value);
    button.disabled=r.done;
    button.addEventListener('click',trigger);
    return button;
  }
  function add(i){
    const wasPending=pending();
    if(wasPending){payNote();return}
    if(!Money.put(r,i)){
      if(!r.done) message('You have the whole note or more.','Tap a coin or note in your change to put it back.');
      return;
    }
    message();
    render();
    const available=[...$('supply').children];
    const next=r.note ? available[i] : [...available.slice(i+1),...available.slice(0,i)].find(b=>!b.disabled);
    (next || $('check')).focus({preventScroll:true});
  }
  function takeBack(i){
    const slot=r.selected[i];
    r.selected.splice(i,1);
    message();
    render();
    $('supply').children[slot]?.focus({preventScroll:true});
  }
  function drawPurse(){
    const left=inPurse();
    $('source').innerHTML=icon('wallet')+'Your purse<small>'+left.length+(left.length===1?' coin':' coins')+'</small>';
    $('reveal').hidden=false;
    $('reveal').setAttribute('aria-pressed',String(showTotal));
    $('reveal').innerHTML=showTotal?icon('closed')+euro(sum(left)):icon('eye')+'Show total';
    $('reveal').setAttribute('aria-label',showTotal?'Hide purse total, '+words(sum(left))+' left':'Show total in your purse');
    $('supply').className='';
    order.purse.forEach((v,i)=>{
      const b=piece(v,'Pay '+words(v)+' coin',()=>add(i));
      if(r.selected.includes(i)){
        b.classList.add('used');
        b.disabled=true;
        b.setAttribute('aria-hidden','true');
      }
      $('supply').append(b);
    });
  }
  function drawTill(){
    $('source').innerHTML=icon('shop')+'Shop till<small>You paid '+label(r.note)+'</small>';
    $('supply').className='till'+(r.note===1000?' ten':'');
    $('supplyHelp').textContent=r.done?'':'Tap the same coin again to take another.';
    till(r.note).forEach((v,i)=>{
      const b=piece(v,'Take '+words(v)+(v>=500?' note':' coin'),()=>add(i));
      $('supply').append(b);
    });
  }
  function drawTray() {
    $('trayTitle').textContent=r.paid?'Your change':'Your payment';
    $('amount').textContent=euro(sum(coins(r)));
    $('clear').disabled=r.done || !r.selected.length;
    const tray=$('tray');
    tray.replaceChildren();
    tray.className=r.done?'complete':'';
    if(!r.selected.length){
      tray.innerHTML='<span class="instruction">'+icon('tap')+prompt()+'</span>';
      return;
    }
    const selected=coins(r);
    const grouped=selected.length>10;
    tray.classList.toggle('many',selected.length>6);
    (grouped?[...new Set(selected)]:selected).forEach((v,i)=>{
      const count=grouped ? selected.filter(n=>n===v).length : 1;
      const title=(r.done?'':'Put back one ')+words(v)+(v>=500?' note':' coin')+(count>1?', '+count+' selected':'');
      const b=piece(v,title,()=>takeBack(grouped?selected.lastIndexOf(v):i));
      if(count>1)b.insertAdjacentHTML('beforeend','<span class="count">× '+count+'</span>');
      tray.append(b);
    });
  }
  function drawActions(){
    const two=r.done && !r.note && order.price===200 && r.selected.length!==2;
    $('hint').innerHTML=r.done?icon('reset')+(two?'Try two coins':'Try another way'):icon('bulb')+'Hint';
    $('check').innerHTML=r.done?'Next snack'+icon('arrow'):pending()?'Pay with '+label(r.note)+icon('arrow'):icon('tick')+(r.paid?'Check change':'Check payment');
  }
  function render(){
    $('supply').replaceChildren();
    $('supplyHelp').textContent='';
    $('reveal').hidden=true;
    if(!r.note) drawPurse();
    else if(r.paid) drawTill();
    else {
      $('source').innerHTML=icon('wallet')+'Your purse<small>1 note</small>';
      $('supply').className='noteOnly';
      $('supply').append(piece(r.note,'Pay with your '+words(r.note)+' note',payNote));
    }
    drawTray();
    drawActions();
  }
  function check(){
    if(r.done){reset(r.note,true);return}
    if(pending()){payNote();return}
    const selected=coins(r);
    if(!selected.length){
      message('Choose your first coin.',prompt(),'error');
      return;
    }
    if(!Money.check(r)){
      const diff=balance(r);
      const what=r.paid?'change':'money';
      const detail=diff>0?(r.paid?'Take ':'Add ')+euro(diff)+' more.':'You have '+euro(-diff)+' too much. Tap money below the total to put it back.';
      if(diff>0 && !r.paid && !Money.findCoins(diff,inPurse())){
        message('You are '+euro(diff)+' short.','The coins left won’t make that amount. Put a coin back and try a different one.','error');
      }else message((diff>0?'Too little ':'Too much ')+what+'.',detail,'error');
      return;
    }
    if(!credited.has(r.note)){
      credited.add(r.note);
      $('score').textContent=(++score)+' correct';
    }
    const equation=r.paid?euro(order.price)+' + '+euro(goal(r))+' = '+euro(r.note):selected.length===1?'You paid exactly '+euro(order.price)+'.':selected.map(label).join(' + ')+' = '+euro(order.price);
    render();
    message(r.paid?'Correct! Price + change = amount paid.':'Exactly right!',equation,'success');
    $('check').focus({preventScroll:true});
  }
  function hint(){
    if(r.done){
      const needTwo=!r.note && order.price===200 && r.selected.length!==2;
      if(r.note){
        r.selected=[];
        r.done=false;
        message('Can you make the same change another way?','Try swapping a coin for smaller coins.');
        render();
      }else{
        reset(0);
        message(needTwo?'Can you pay €2.00 with two coins?':'Can you pay the same price another way?');
      }
      return;
    }
    if(pending()){message('You have one note.',handOver());return}
    const diff=balance(r);
    if(diff===0){message('Ready to check?','Press Check '+(r.note?'change.':'payment.'));return}
    if(diff<0){message('Put some money back.','Tap a coin or note in your '+(r.note?'change.':'payment.'));return}
    if(r.paid){
      const now=r.note-diff;
      const target=Math.min(r.note,Math.floor(now/100)*100+100);
      message('Count up to '+label(r.note)+'.',euro(now)+' + '+euro(target-now)+' = '+euro(target)+(target<r.note?'. Keep counting up.':'.'));
    }else{
      const addition=Money.findCoins(diff,inPurse());
      if(addition) message('Try adding '+label(addition[0])+'.','You still need '+euro(diff)+'.');
      else message('Swap a coin.','The coins left can’t make '+euro(diff)+'. Tap a coin in your payment to put it back.');
    }
  }
  modes.forEach(b=>b.addEventListener('click',()=>{
    const note=Number(b.dataset.note);
    if(note!==r.note) reset(note);
  }));
  $('newSnack').onclick=()=>reset(r.note,true);
  $('clear').onclick=()=>{r.selected=[];message();render();$('supply').firstElementChild.focus({preventScroll:true})};
  $('reveal').onclick=()=>{showTotal=!showTotal;render()};
  $('check').onclick=check;
  $('hint').onclick=hint;
  // The book embeds this same shop. Keep one live round across screen changes.
  const full=$('full');
  const root=document.documentElement;
  const embedded=window.self!==window.top && new URLSearchParams(location.search).get('embed')==='1';
  const bookOrigin='https://ronandownes.github.io';
  let expanded=false;
  const isFull=()=>expanded || !!document.fullscreenElement;
  const tellBook=data=>window.parent.postMessage(data,bookOrigin);
  function measure(){
    if(!embedded || isFull())return;
    tellBook({type:'wcm-snack-height',height:Math.ceil(document.body.getBoundingClientRect().height)});
  }
  function showScreenState(){
    const active=isFull();
    root.classList.toggle('wide-screen',active);
    full.title=active?'Exit full screen':'Full screen';
    full.setAttribute('aria-label',full.title);
    full.innerHTML=icon(active?'shrink':'expand')+'<span>'+full.title+'</span>';
    requestAnimationFrame(measure);
  }
  function fitWindow(value){
    expanded=value;
    if(embedded)tellBook({type:'wcm-snack-expand',expand:value});
    showScreenState();
  }
  if(embedded){
    root.classList.add('in-book');
    document.querySelector('nav').prepend(document.querySelector('.score'));
    if('ResizeObserver' in window)new ResizeObserver(measure).observe(document.body);
    window.addEventListener('resize',measure);
    window.addEventListener('load',measure);
    window.addEventListener('message',e=>{
      if(e.origin===bookOrigin && e.source===window.parent && e.data?.type==='wcm-snack-measure')measure();
    });
    requestAnimationFrame(measure);
  }
  full.onclick=async()=>{
    if(expanded){fitWindow(false);return}
    if(document.fullscreenElement){await document.exitFullscreen();return}
    if(document.fullscreenEnabled){
      try{await root.requestFullscreen();return}
      catch{/* Some mobile browsers allow only a window-sized view. */}
    }
    fitWindow(true);
  };
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && expanded)fitWindow(false)});
  document.addEventListener('fullscreenchange',showScreenState);
  const listen=$('listen');
  listen.hidden= !('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window);
  listen.onclick=()=>{
    stopSpeaking();
    const state=r.paid?'You paid with a '+words(r.note)+' note. Count out your change.':pending()?'You only have a '+words(r.note)+' note. Tap it to pay.':'Choose coins from your purse to pay exactly '+words(order.price)+'.';
    const progress=r.selected.length?' Your '+(r.paid?'change':'payment')+' is '+words(sum(coins(r)))+'. ':' ';
    const text=speakPrice()+(r.done?'':state)+progress+$('message').innerText;
    const speech=new SpeechSynthesisUtterance(text.replace(/€(\d+)(?:\.(\d{2}))?/g,(_,e,c)=>words(Number(e)*100+Number(c||0))).replace(/(\d+)c\b/g,'$1 cent').replaceAll('+',' plus ').replaceAll('=',' equals '));
    speech.lang='en-IE';
    speech.rate=.88;
    const voice=speechSynthesis.getVoices().find(v=>v.lang==='en-IE') || speechSynthesis.getVoices().find(v=>v.lang==='en-GB');
    if(voice)speech.voice=voice;
    speech.onerror=e=>{if(!['interrupted','canceled'].includes(e.error)) message('Audio is unavailable.',state)};
    speechSynthesis.speak(speech);
  };
  window.addEventListener('pagehide',stopSpeaking);
  document.querySelector('.awning').innerHTML='<i></i>'.repeat(11);
  $('snack').textContent=order.snack.name;
  $('price').textContent=euro(order.price);
  $('food').innerHTML=Art.snack(order.snack.id);
  render();
})();
