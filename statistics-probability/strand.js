import {spaces,chance} from './chance.js';
import {survey} from './survey.js';
import {displays} from './displays.js';
import {summary,claims} from './statistics.js';
import {sampling} from './sampling.js';

const stages = ['1 · Outcomes and chance','2 · Collecting and displaying data','3 · Summaries and claims','Leaving Cert'];
const routes = [
 ['spaces','List the outcomes','SP.1a–b',spaces,
  'Another pupil wrote five symbols, H, T, 1, 2 and 3. How could you use the tree to explain why there are six outcomes?',
  'Each turn needs a letter and a number. Follow each of the two first branches to three endings. Every complete path has a different pair.'],
 ['chance','Measure chance','SP.2a–c',chance,
  'You got heads or a 3 on seven of twelve turns. Is there a fault with the spinner?',
  'Seven wins give a relative frequency of 7/12. The probability 2/3 describes the model. Twelve trials can give more or fewer than eight wins by chance. Try another batch.'],
 ['survey','Plan an investigation','SP.3a–c',survey,
  'Would asking twice as many pupils at the bus stop solve the sampling problem?',
  'Pupils who never use the bus still have no chance of being chosen there. Start with a list of the whole school and draw names or numbers at random.'],
 ['displays','Choose a display','SP.3d, f',displays,
  'A pupil needs to recover every journey time from the display. Would a ten-minute histogram work?',
  'It shows how many times fall in each interval. A stem-and-leaf plot or a line plot keeps each exact recorded value.'],
 ['summary','Summarise the data','SP.3e',summary,
  'One more journey of 15 minutes joins the original twelve. What happens to the mean and median?',
  'The total becomes 195 minutes for 13 journeys, so the mean stays at 15. The seventh value, now the only middle value, is also 15.'],
 ['claims','Question a claim','SP.3g–h',claims,
  'Seven of the twelve took at least 15 minutes. Can you say the same fraction of the school did?',
  'Count the three 15s and the four longer journeys. That gives 7/12 in this sample. The other 48 journeys could have a different pattern.'],
 ['sampling','How much can samples vary?','1.4 · 1.5 · 1.7',sampling,
  'Two different random samples of 12 give the same result. Does that prove every sample will?',
  'They can agree by chance. Try another ten draws. Only a full count guarantees the exact school proportion for this fixed register.']
];
const $=s=>document.querySelector(s);
const bookBase='https://ronandownes.github.io/maths-book-pretext/';
const store='../?topic=Maths#junior-cycle-statistics-probability';
const opt=$('#lessons');
for(let i=0;i<routes.length;i+=2){
  const group=document.createElement('optgroup');
  group.label=stages[i/2];
  $('#route').insertAdjacentHTML('beforeend',`<p>${group.label}</p>`);
  for(const [id,title] of routes.slice(i,i+2)){
    const n=routes.findIndex(r=>r[0]===id)+1;
    $('#route').insertAdjacentHTML('beforeend',`<a href="#${id}"><span>${n===7?'LC':'0'+n}</span>${title}</a>`);
    group.append(new Option(title,id));
  }
  opt.append(group);
}
function show(move=false){
  const i=Math.max(0,routes.findIndex(r=>r[0]===location.hash.slice(1)));
  const [id,title,code,mount,prompt,answer]=routes[i];
  const lc=id==='sampling';
  document.title=title+' · Well Connected Maths';
  opt.value=id;
  $('#code').textContent=(lc?'Leaving Cert':'Junior Cycle · '+(i+1)+' of 6')+'   /   '+code;
  $('h1').textContent=title;
  $('#book').href=bookBase+(lc?'lc-sp-sampling':'jc-sp-'+id)+'.html';
  for(const a of document.querySelectorAll('#route a')){
    if(a.hash==='#'+id) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  $('#exit').textContent=prompt;
  $('#answer').textContent=answer;
  document.querySelectorAll('.closing,.closing details').forEach(d=>d.open=false);
  const prev=routes[i-1],next=routes[i+1];
  $('.step').innerHTML=(prev?`<a href="#${prev[0]}">← ${prev[1]}</a>`:`<a href="${store}">← Maths Apps</a>`)
      +(next?`<a href="#${next[0]}">${i===5?'Leaving Cert · ':''}${next[1]} →</a>`:`<a href="${store}">Maths Apps →</a>`);
  const node=document.createElement('div');
  $('#work').replaceChildren(node);
  mount(node,{});
  if(move){$('h1').focus({preventScroll:true});window.scrollTo(0,0)}
}
$('.skip').onclick=e=>{e.preventDefault();$('#work').focus()};
opt.onchange=()=>{location.hash=opt.value};
window.addEventListener('hashchange',()=>show(true));
$('#restart').onclick=()=>show(true);
const full=$('#full'), doc=document.documentElement;
function updateScreen(){
  const active=document.fullscreenElement||doc.classList.contains('focus-mode');
  const label=active?'Exit full screen':'Full screen';
  full.title=label;full.setAttribute('aria-label',label);
  full.querySelector('span').textContent=label;
}
full.onclick=async()=>{
  if(document.fullscreenElement) await document.exitFullscreen();
  else if(doc.classList.contains('focus-mode')) doc.classList.remove('focus-mode');
  else {try{await doc.requestFullscreen()}catch{doc.classList.add('focus-mode')}}
  updateScreen();
};
document.addEventListener('fullscreenchange',updateScreen);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){doc.classList.remove('focus-mode');updateScreen()}});
show();
