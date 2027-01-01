/* One equation, shared between the pocket, the two sides, and the worked model. */
(() => {
'use strict';
const $=id=>document.getElementById(id);
const work=$('work'), lang=$('lang');
const T=(everyday,classroom,formal)=>[everyday,classroom,formal][lang.selectedIndex];
const problems=[[3,8],[4,11],[6,15],[7,17],[8,14],[9,13]];
const names=['Pocket','Equation','Solve','Practise','Apply'];
const fresh=()=>({page:0,phase:0,need:false,count:false,chosen:false,read:new Set(),side:'',flipped:false,
 move:0,view:0,checked:false,rule:false,context:false,end:false,
 entry:{},practice:problems.map(()=>({attempt:null,open:false})),note:null});
let s=fresh(), animateMix=false;
const m=t=>'<span class="math">'+t.replace(/([xab])/g,'<i>$1</i>')+'</span>';
const action=(id,label,style='')=>'<button type="button" class="'+style+'" data-do="'+id+'">'+label+'</button>';
const next=(id,label)=>action(id,label+' <span class="arrow" aria-hidden="true">→</span>','primary');
const opt=(group,list)=>'<div class="options">'+list.map((label,i)=>action(group+i,'<span class="key" aria-hidden="true">'+String.fromCharCode(65+i)+'</span>'+label)).join('')+'</div>';
const heading=(label,title)=>'<p class="label">'+label+'</p><h2 tabindex="-1">'+title+'</h2>';
const note=()=>s.note?'<div class="hint">'+s.note()+'</div>':'';
const spread=(left,right)=>'<div class="spread"><div class="visual">'+left+'</div><div class="page">'+right+'</div></div>';
const sheet=body=>'<div class="sheet">'+body+'</div>';
const rows=arr=>'<div class="math workings">'+arr.map(([l,r])=>'<span>'+l.replaceAll('x','<i>x</i>')+'</span><span>=</span><span>'+r+'</span>').join('')+'</div>';
const explain=(text)=>'<p class="think">'+text+'</p>';
const submit=(id,label,prompt,negative=false)=>'<form class="row" data-q="'+id+'"><label for="n'+id+'">'+label+'<input autocomplete="off" type="text" inputmode="'+(negative?'text':'numeric')+'" maxlength="12" id="n'+id+'" aria-label="'+prompt+'" required></label><button class="primary">'+T('Check','Check','Verify')+'</button></form>';
function portrait(phase){
 const caps=[T('The pocket hides my starting number.','The starting count is hidden.','The initial number of counters is unknown.'),
 T('They’re all mixed up.','The counters are mixed together.','The original and added counters are indistinguishable.'),
 T('Which three went in last?','Can you pick out the last three? Do you need to?','Does it matter which three counters were added?')];
 return '<div class="scene">'+pocketScene(phase)+'</div><p class="caption">'+caps[phase]+'</p>';
}
function pocket(){
 let r;
 if(!s.phase) r=heading('Act it out','No peeping.')+
 '<p>'+T('I put some counters in your empty pocket. You can’t see how many. Here are three more.','I slip some counters into your empty pocket while you look away. Now I hand you three more.','Your pocket contains an unknown number of counters. I give you three additional counters.')+'</p>'+
 explain(T('Will you know how many you had at first?','Will adding three tell you how many you started with?','Is the starting count determined by the number added?'))+
 next('mix',T('Put three in','Add three and mix','Add three counters'));
 else if(s.phase===1){
 r=heading('Before you look',T('What do we need to know?','What would settle it?','What information is missing?'))+
 '<p>'+T('You added three. Could you have had two at first? Could you have had ten?','You added three. You could have started with two, or with ten. Which fact would let you decide exactly how many?','The added quantity is three. Which additional fact would uniquely determine the initial count?')+'</p>'+
 (s.need?explain(T('Yes. Let’s see how many are there now.','Yes. The final count will let us work backwards.','The total and the amount added determine the initial quantity.'))+next('empty','Empty the pocket'):
 opt('need',['The colour of the counters','The total in the pocket now','Which counter went in last'])+note());
 }else{
 r=heading('Count them all',s.count?'Three in. Seven out.':T('How many came out?','What is the final count?','What is the final quantity?'))+
 (s.count?'<p>'+T('How many were there before you added three?','The seven include the three you added. How many did you start with?','Determine the initial count given an increase of three and a final count of seven.')+'</p>'+explain('Say the whole story before you write it.')+next('page1','Write the equation'):
 '<p>'+T('Count all the counters. We want the total for now.','Count the entire collection first. We’ll find the starting number next.','Count the final collection, including the three added counters.')+'</p>'+submit('count','Total','Final number of counters')+note());
 }
 return spread(portrait(s.phase)+(s.count?action('question','▶ Watch the question · 21 s','watch'):''),r);
}
function equation(){
 const read=T('The first number plus three is equal to seven.','The number I started with plus three is equal to seven.','The initial number of counters plus three equals the final count of seven.');
 if(!s.chosen) return spread(portrait(2),heading('Write the whole story','Which equation fits?')+
 '<p>'+T('The number we want is the <b>unknown</b>. Write <i>x</i> for the number you had at first.','Let <i>x</i> stand for the <b>unknown</b>, the number of counters you started with.','Let <i>x</i> denote the unknown initial count of counters.')+'</p>'+
 '<p>An <b>equation</b> says two quantities have the same value. Read <b>=</b> as “is equal to”.</p>'+
 explain('“'+read+'”')+opt('eq',[m('7 + 3 = x'),m('x = 7'),m('x + 3 = 7')])+note());
 const sides=s.flipped?['total','made']:['made','total'];
 const word=key=>key==='made'?'x + 3':'7';
 const button=(key,i)=>'<div class="side"><button aria-label="'+(i?'Right':'Left')+'-hand side, '+word(key)+'" data-do="'+key+'" class="math display" aria-pressed="'+(s.side===key)+'">'+word(key).replace('x','<i>x</i>')+'</button><span>'+(i?'Right':'Left')+'-hand side</span></div>';
 const visual='<p class="caption">'+(s.flipped?'Seven is equal to the starting number plus three.':read)+'</p><div class="statement">'+button(sides[0],0)+'<span class="math display">=</span>'+button(sides[1],1)+'</div>'+action('swap','⇄ &nbsp; Swap sides');
 let r=heading('Read the equation',s.side?'Two ways to say seven':T('What’s on the left?','What’s on the left-hand side?','How is the left-hand side constructed?'));
 if(!s.side)r+='<p>'+T('Touch a side. What does it tell you?','Select one whole side. What does it tell you about the counters?','Select either side and interpret it in the context of the pocket.')+'</p>';
 else {
  const pos=sides[0]===s.side?'left':'right';
  r+='<p>On the '+pos+' we have '+m(word(s.side))+'. '+(s.side==='made'?T('That’s what we had, plus three more.','It tells us how we made the total.','It represents the final count in terms of the initial count.'):T('That’s how many came out.','It tells us the total we counted.','It gives the measured final count.'))+'</p>'+
  '<p>'+T('This is an <b>expression</b>. It’s a way to write a value.','We call this an <b>expression</b>, a way of writing a value.','An <b>expression</b> represents a value. Each side of the equation is an expression.')+'</p>';
  r+=s.read.size===2?explain('Even 7 on its own is an expression. The equals sign connects the two sides. What would we lose if we wrote only <span style="white-space:nowrap"><i>x</i> + 3</span>?'):explain('Now select the other side. Is that an expression too?');
 }
 if(s.flipped)r+='<p class="reason">We swapped the whole sides. The starting count stays the same.</p>';
 if(s.read.size===2)r+=next('page2','Find the starting count');
 return spread(visual,r);
}
function balance(done){
 const block=(cx,w,txt,marked)=>'<rect x="'+(cx-w/2)+'" y="51" width="'+w+'" height="49" rx="6" stroke="'+(marked?'#096842':'#1e476a')+'" fill="'+(marked?'#ddf0e2':'#dfedfe')+'" stroke-width="2"/><text x="'+cx+'" y="83" font-size="24">'+txt+'</text>';
 let blocks=[102,338].map((c,i)=>block(c-(done?0:30),78,i?(s.move>1?'4':'7 − 3'):'x')+(done?'':block(c+42,54,'3',true))).join('');
 return '<svg viewBox="0 0 440 174" role="img" aria-label="'+(done?(s.move>1?'The level balance shows x equals four.':'The level balance shows x equals seven minus three.'):'The left pan contains x and three. The right pan contains seven split into seven minus three and three.')+'"><g text-anchor="middle" fill="#16293a">'+blocks+
 '<path d="M22 103H182M258 103H418M102 103V123H338V103" fill="none" stroke="#354d5e" stroke-width="5" stroke-linecap="round"/><path d="M220 125L193 164H247Z" fill="#c6d3dc" stroke="#354d5e" stroke-width="2"/><text x="220" y="84" font-size="32">=</text><path d="M220 91V116M213 107L220 116L227 107" stroke="#354d5e" stroke-width="2.5" fill="none"/></g></svg>';
}
function line(done){
 let ticks='';
 for(let i=0;i<8;i++){const x=33+i*53;ticks+='<path d="M'+x+' 107v18" stroke="#354d5e" stroke-width="2"/><text x="'+x+'" y="151">'+i+'</text>';}
 return '<svg viewBox="0 0 440 170" role="img" aria-label="'+(done?'From 7 move three intervals left to 4.':'The final total is at 7. Which way would you go to undo adding three?')+'"><g text-anchor="middle" fill="#172b3b" font-size="21"><path d="M20 116H420" stroke="#354d5e" stroke-width="2.5"/>'+ticks+
 '<circle cx="404" cy="116" r="7" fill="#1e4663"/>'+(done?'<path d="M404 104 Q324 2 245 104M246 86L245 104L264 100" fill="none" stroke="#0659be" stroke-width="4"/><text x="325" y="39" fill="#0659be">−3</text><circle cx="245" cy="116" r="7" fill="#0659be"/>':'<text x="400" y="91">Total</text>')+'</g></svg>';
}
function solve(){
 const done=s.move>0;
 const model=(s.view?line(done):balance(done))+
 '<p>'+(s.view?(done?'Move three intervals left from seven. Where do you land?':'Seven is the total. Which way takes you back to the start?'):(done?'Remove three from each pan. The beam stays level.':'Each pan holds the same total. On the right, three have been set aside within the seven.'))+'</p>';
 const lhs='<div class="tabs">'+['Balance','Number line'].map((l,i)=>'<button data-do="model'+i+'" aria-pressed="'+(i===s.view)+'">'+l+'</button>').join('')+'</div><div class="model">'+model+'</div><div class="math display"><i>x</i> + 3 = 7</div>'+
 (done?'<div class="blue" style="width:100%">'+rows([['x + 3 − 3','7 − 3']])+(s.move===1?'':rows([['x + 0','4']])+'<span class="math box"><i>x</i> = 4</span>')+'</div>'+action('undo','↶ Undo subtraction','subtle'):'');
 let body;
 if(!done){
 body=heading('Choose the next line','What comes next?')+'<p>'+T('We want to undo adding three. Keep both sides equal.','Choose the line that undoes adding three and keeps both sides equal.','Select the equivalent equation that eliminates the added term in one step.')+'</p>'+
 opt('move',[m('x + 3 − 3 = 7'),m('x + 3 − 3 = 7 − 3'),m('x + 3 + 3 = 7 + 3')])+note();
 }else if(s.move===1){
  body=heading('Undo the addition','How many were there at first?')+
   '<p>'+T('Take three away from seven. Does it matter which three you take?','The three added counters and the three taken away cancel out. What remains on each side?','Subtracting three on both sides preserves equality. Simplify each side to determine the initial count.')+'</p>'+
   submit('initial',m('x ='),'Number of counters at the start')+note()+(s.note? action('reveal','Show working','subtle'):'');
 }else if(!s.checked){
 body=heading('Look back','Does four work?')+'<p>'+T('Taking away three undoes adding three. We call this the <b>inverse operation</b>.','Subtraction is the <b>inverse operation</b> here. Subtracting three from both sides keeps them equal.','Subtracting three is the <b>inverse operation</b> of adding three. Applying it to both sides preserves equality.')+'</p>'+
 '<p>Put 4 in place of <i>x</i> in the original equation. This is <b>substitution</b>.</p>'+submit('check',m('4 + 3 ='),'Value of the left-hand side when x is four')+note();
 }else if(!s.rule){
 body=heading('Four counters at the start','Will it always work?')+'<p class="blue">4 + 3 = 7. Both sides agree. Four is the <b>solution</b>, the value that makes the equation true.</p>'+
 '<p>'+T('Now let <i>a</i> be how many go in and <i>b</i> how many come out.','Let <i>a</i> be the number added and <i>b</i> the final count.','Let <i>a</i> and <i>b</i> denote the added quantity and final count respectively.')+' We have '+m('x + a = b')+'.</p><p class="question">How do you find the starting count?</p>'+
 opt('rule',[m('x = a − b'),m('x = b + a'),m('x = b − a')])+note();
 }else{
 body=heading('Generalise','Take the extra away from the total.')+'<p>In the pocket, <i>a</i> was 3 and <i>b</i> was 7. For any two numbers, we can subtract the same amount from both sides.</p><div class="math" style="text-align:center"><i>x</i> + <i>a</i> = <i>b</i></div>'+
 '<div class="blue" style="text-align:center">'+rows([['x + a − a','b − a']])+'<span class="math box"><i>x</i> = <i>b</i> − <i>a</i></span></div>'+explain('If as many came out as went in, could the pocket have started empty?')+next('page3','Try six equations');
 }
 return spread(lhs+(s.move===2?action('explanation','▶ Watch the explanation · 25 s','watch'):''),body);
}
function practice(){
 const n=s.practice.filter((v,i)=>v.attempt===problems[i][1]-problems[i][0]).length;
 const cards=problems.map(([a,b],i)=>{
  const {attempt,open}=s.practice[i],x=b-a;
  const again=attempt!==null && attempt!==x;
  const msg=attempt===null?'':again?'<p class="hint">'+(attempt===b?'That gives the total. Think about the starting number.':attempt===a+b?'You added again. What undoes addition?':attempt+' + '+a+' gives '+(attempt+a)+'. Aim for '+b+'.')+' Try again.</p>':'<p class="think"><span class="tick">✓</span> '+x+' + '+a+' = '+b+'</p>';
  const lines= i<2 ? [['x + '+a+' − '+a,b+' − '+a],['x + 0',String(x)]] : [['x',b+' − '+a]];
  return '<article class="card" id="task'+i+'"><div class="label">Question '+(i+1)+'</div><div class="math"><i>x</i> + '+a+' = '+b+'</div>'+submit(i,m('x ='),'Question '+(i+1)+', value of x',true)+msg+
   (attempt===null?'':action('show'+i,open?'Hide working':'Show working','subtle')+(open?'<div class="blue">'+rows(lines)+'<span class="math box"><i>x</i> = '+x+'</span></div>':''))+'</article>';
 }).join('');
 return sheet(heading('Over to you · '+n+' of 6 correct','What did you start with?')+'<p>'+T('Try each equation. Check your answer. Then you can see the steps or try again.','Solve each equation on paper or here. Enter an answer to see the working. You can try again.','Find each unknown. Check your proposed solution before comparing your method with the working.')+'</p>'+
 '<div class="cards">'+cards+'</div>'+note()+explain('Choose one equation. Tell its story without giving away the answer.')+next('page4','Try a different situation'));
}
function transfer(){
 let right;
 if(!s.context){
  right=heading('Before you finish','Can five be enough?')+
   '<p>'+T('I added eight counters to my pocket. There were five in it then. None fell out. Could that happen?','I added eight counters and counted five altogether. Nothing came out. Is that possible?','A collection increases by eight counters to a total of five, with none removed. Is this possible?')+'</p>'+
   opt('why',['Yes, I could have started with three.','No, even an empty pocket would now hold eight.','No, you can never take eight from five.'])+note();
 }else if(!s.end){
  right=heading('Change the context','What if it’s a temperature?')+
   '<p>'+T('It got eight degrees warmer. Now it’s 5 °C. How cold was it at first?','The temperature rose by eight degrees to 5 °C. What was the starting temperature in degrees Celsius?','After an increase of eight degrees the temperature is 5 °C. Determine the initial temperature in degrees Celsius.')+'</p>'+
   '<p>Let <i>x</i> be the starting temperature in degrees Celsius. We get '+m('x + 8 = 5')+'.</p>'+
   submit('temp',m('x ='),'Starting temperature in degrees Celsius',true)+note();
 }else{
  right=heading('Look back','Why does −3 make sense here?')+
   '<p class="blue"><span class="math box">−3 °C</span> &nbsp; Check by adding eight. <br>−3 + 8 = 5.</p><p>'+T('A temperature can go below zero. A count of counters can’t.','The equation has a solution. It makes sense for the temperature. A pocket cannot contain a negative number of counters.','The integer solution is valid for temperature in degrees Celsius. A count must be a non-negative integer.')+'</p>'+
   explain('Make up a story where the starting number is zero. What must be true of the other two numbers?')+
   '<div class="row"><a href="./">Continue with linear equations →</a></div>';
 }
 return spread(s.context?'<div class="math display"><i>x</i> + 8 = 5</div><p class="caption">Eight degrees warmer.<br>Five degrees Celsius at the end.</p>':'<div class="math display">8 added<br>5 altogether</div><p class="caption">No counters came out.</p>',right);
}
function recall(){
 let list=[['Unknown','The number we want to find. Here <i>x</i> stands for the starting count.'],['Equation','A statement that two quantities have the same value. Read = as “is equal to”.']];
 if(s.side||s.page>=2)list.push(['Expression','A way of writing a value. In <i>x</i> + 3 = 7, the left-hand side (LHS) is <i>x</i> + 3 and the right-hand side (RHS) is 7.']);
 if(s.page>=2)list.push(['Solve','Find all values that make the equation true. Each one is a solution.'],['Inverse operation','An operation that undoes another. Subtraction undoes addition.'],['Substitute','Put a value in place of the letter. Then compare both sides.']);
 return '<details class="words"><summary>Words in this problem</summary><dl>'+list.map(([name,def])=>'<dt>'+name+'</dt><dd>'+def+'</dd>').join('')+'</dl></details>';
}
function render(focus='',announce=''){
 const finished=[s.count,s.read.size===2,s.rule,s.practice.every(({attempt},i)=>attempt===problems[i][1]-problems[i][0]),s.end];
 const open=$('recall').querySelector('details')?.open;
 $('trail').innerHTML=names.map((l,i)=>'<button data-do="page'+i+'" '+(i===s.page?'aria-current="step"':finished[i]?'class="done"':'')+'><span>'+(i+1)+'</span>'+l+'</button>').join('');
 work.innerHTML=[pocket,equation,solve,practice,transfer][s.page]();
 if(!animateMix)work.querySelectorAll('.scene svg .pocket-drop').forEach(el=>el.remove());
 animateMix=false;
 $('recall').innerHTML=s.page===0?'':recall();
 if(open&&s.page!==0)$('recall').querySelector('details').open=true;
 for(const el of work.querySelectorAll('input'))el.value=s.entry[el.id]||'';
 const target=focus==='heading'?work.querySelector('h2'):focus&&document.querySelector(focus);
 if(target){
  target.focus({preventScroll:true});
  if(focus==='heading'){
   if(work.getBoundingClientRect().top<0 || work.getBoundingClientRect().top>innerHeight*.45 || (innerWidth<=760 && work.getBoundingClientRect().bottom>innerHeight))$('trail').scrollIntoView({block:'start'});
  }else if(target.getBoundingClientRect().top<0||target.getBoundingClientRect().bottom>innerHeight) target.scrollIntoView({block:'center'});
 }
 $('status').textContent=announce||work.querySelector('.hint')?.textContent||'';
}
const clips={
 question:['The question', 'There are some counters in your pocket. You’ve never seen them. Now put in three more. Give them a good mix. Empty your pocket. Seven counters, all alike. Can you tell which three you added? How many were in your pocket to begin with?'],
 explanation:['Any three will do', 'Pick any three of the seven counters and slide them aside. Four are left. Does it matter which three you picked? Try a different three. You still have four. We know how many we added, so we can undo the addition. And we can check. Four plus three is seven.']
};
$('screen').addEventListener('close',()=>{ $('film').pause(); });
function act(key){
 if(Object.hasOwn(clips,key)){
  const url='versions/pocket-v1/'+key;
  $('film-title').textContent=clips[key][0];
  $('transcript').textContent=clips[key][1];
  $('screen').querySelector('details').open=false;
  $('film').poster=url+'.webp';
  $('film').src=url+'.mp4';
  $('screen').showModal();
  $('film').play().catch(()=>{});
  return;
 }
 let focus='heading',speech='';
 s.note=null;
 if(key.startsWith('page')){s.page=+key.slice(4)}
 if(key==='mix'){animateMix=true;s.phase=1;speech='Three counters added.'}
 if(key==='need1')s.need=true;
 if(key==='need0'||key==='need2')s.note=()=>T('That won’t tell us how many. Try again.','The starting count could still be two or ten. What could you count?','That fact leaves several possible starting counts. Which quantity would fix the count?');
 if(key==='empty')s.phase=2;
 if(key==='eq2')s.chosen=true;
 if(key==='eq0')s.note=()=>T('You’ve started with seven. Seven came out at the end.','That makes seven the starting count. It was our final count.','This would make seven the initial count and x the final count. Check what x stands for.');
 if(key==='eq1')s.note=()=>T('You have left out the three.','Seven is the total after adding three. Where are those three in this equation?','This equates the initial and final counts. Account for the increase of three.');
 if(key==='made'||key==='total'){s.read.add(key);s.side=key;focus='[data-do="'+key+'"]';speech=key==='made'?'The starting number plus three describes how we made the total.':'Seven is the total counted. It is an expression too.'}
 if(key==='swap'){s.flipped=!s.flipped;focus='[data-do="swap"]';speech=s.flipped?'Seven equals x plus three.':'x plus three equals seven.'}
 if(key.startsWith('model')){s.view=+key.slice(-1);focus='[data-do="'+key+'"]';speech=s.view?'Number line':'Balance'}
 if(key==='move0')s.note=()=>T('You took three from one side only. What about the other side?','Subtracting three on the left alone breaks the equality. What should happen on the right?','The sides would differ by three. Apply the operation to both sides.');
 if(key==='move2')s.note=()=>T('Both sides still match. But you added another three. Try undoing the first three.','This preserves equality. It adds another three. Which operation will undo the addition?','This equation is equivalent. Which operation would also eliminate the added term?');
 if(key==='move1'){s.move=1;speech='Subtract three on each side. Find the starting count.'}
 if(key==='reveal')s.move=2;
 if(key==='undo'){delete s.entry.ninitial;s.move=0;s.checked=false;s.rule=false;delete s.entry.ncheck}
 if(key==='rule2')s.rule=true;
 if(key==='rule1')s.note=()=>T('That adds the three twice. Try again.','The total already includes the extra counters. Undo the addition.','The increase is included in b. Use the inverse operation.');
 if(key==='rule0')s.note=()=>T('Would you start with three and take away seven?','Try your rule when a is three and b is seven. Which number is the total?','Substitute a = 3 and b = 7. Does this give the initial count?');
 if(key.startsWith('show')){const i=+key.slice(-1);s.practice[i].open=!s.practice[i].open;focus='[data-do="'+key+'"]'}
 if(key==='why1')s.context=true;
 if(key==='why0')s.note=()=>T('Try three plus eight. Do you get five?','Starting with three and adding eight gives eleven. What is the smallest possible starting count?','Check the proposed value. Three plus eight is eleven. Consider the minimum count.');
 if(key==='why2')s.note=()=>T('What about five degrees, then eight degrees colder? Think about what you can count.','You can subtract eight from five. The question is whether the result could count counters.','The subtraction is defined for integers. Consider which values are possible counts.');
 if(s.note)focus='[data-do="'+key+'"]';
 render(focus,speech);
 if(s.note && work.querySelector('.hint')?.getBoundingClientRect().bottom>innerHeight)work.querySelector('.hint').scrollIntoView({block:'nearest'});
}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-do]');if(b)act(b.dataset.do)});
work.addEventListener('input',e=>{const el=e.target;if(el.tagName!=='INPUT')return;s.entry[el.id]=el.value;el.setCustomValidity('');
 if(s.note){s.note=null; work.querySelector('.hint')?.remove();work.querySelector('[data-do=reveal]')?.remove();}
 const q=el.form.dataset.q;if(s.practice[q]&&s.practice[q].attempt!==null){
   s.practice[q]={attempt:null,open:false};
   const pos=el.selectionStart;render('#'+el.id);$(el.id).setSelectionRange(pos,pos);
 }
});
work.addEventListener('submit',e=>{
 e.preventDefault();
 const q=e.target.dataset.q,el=$('n'+q),raw=el.value.trim().replace('−','-');
 if(!/^[+-]?[0-9]+$/.test(raw)){el.setCustomValidity(T('Use a whole number. You can use a minus sign.','Enter an integer such as 0, 6 or −2.','Enter an integer, using a minus sign for negative values.'));el.reportValidity();return}
 const a=Number(raw);s.note=null;
 let focus='heading',say='';
 if(q==='count'){
  if(a===7)s.count=true;
  else s.note=()=>T('Count every counter once. Try again.','Check the total after adding three. Count the whole collection.','Count all the counters in the final collection, including the three added.');
 }else if(q==='initial'){
  if(a===4)s.move=2;
  else s.note=()=>a===7?'Seven was the final count. Take away the three that went in.':a+' + 3 = '+(a+3)+'. That would give a different total. Try counting back three steps from seven.';
 }else if(q==='check'){
  if(a===7)s.checked=true;
  else s.note=()=>a===4?'Four is the starting number. Include the three you added.':'Start at four. Count on three steps. What total do you reach?';
 }else if(q==='temp'){
  if(a===-3)s.end=true;
  else s.note=()=>a===3?'Three degrees plus eight gives eleven. Could the starting temperature be below zero?':a+' + 8 = '+(a+8)+'. We need to reach 5 °C. Count back eight degrees from five.';
 }else{
  const [add,total]=problems[q];s.practice[q]={attempt:a,open:false};
  focus='#n'+q;say=a===total-add?'Correct. '+a+' plus '+add+' equals '+total+'.':a+' plus '+add+' gives '+(a+add)+'. Try again.';
 }
 if(s.note)focus='#n'+q;
 render(focus,say);if(focus.startsWith('#'))$(focus.slice(1)).select();
});
lang.addEventListener('change',()=>render('','Language changed. Your work is still here.'));
$('restart').addEventListener('click',()=>{$('confirm').returnValue='';$('confirm').showModal()});
$('confirm').addEventListener('close',()=>{if($('confirm').returnValue==='reset'){s=fresh();render('heading','Ready to start again.')}});
render();
})();
