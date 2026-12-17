import {phi} from '../engine.mjs?v=2';
const $=id=>document.getElementById(id);
const mk=(tag,txt,cls)=>{const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;if(cls)el.className=cls;return el};
const language={
intro:[
'A machine fills bottles. The maker says that the average fill of all the bottles is 500 mL. We take a sample and find its mean.',
'A manufacturer claims that the population mean fill is 500 mL. We take a random sample of bottles to investigate this claim.',
'A manufacturer asserts a value for the population parameter μ: the long-run mean fill is 500 mL. A random sample gives an estimate, x̄, subject to sampling variability.'],
question:[
'Is the difference just due to chance, or is it strong evidence that the claim is wrong?',
'Even if the claim is true, the sample mean might differ from 500 mL. How unusual is a difference at least as large as the one we observed?',
'Under the null model, random sampling produces a distribution of possible sample means. The test asks how extreme our observed sample mean is relative to that distribution.'],
definition:[
'Suppose the null hypothesis is true. The p-value is the chance of getting a result at least as extreme as the result we got.',
'The p-value is the probability, assuming the null hypothesis is true, of obtaining a test statistic at least as extreme as the one observed.',
'The p-value is a tail probability calculated under the null hypothesis. In this two-sided test it is the probability that the absolute standardised test statistic is at least as large as its observed absolute value.'],
sampling:[
'Imagine taking many groups of 100 bottles. Each group has a mean. If the claim is true, the means are centred on 500 mL. Each dot stands for one group, not one bottle.',
'Imagine repeatedly taking independent random samples of 100 bottles under the null hypothesis. For each sample calculate its mean and convert it into a z-score. Each dot represents one simulated sample mean, measured in standard errors from the claimed mean.',
'Under the null hypothesis and the normal sampling model, the standardised sample mean follows a standard normal distribution. We simulate independent draws from that model, equivalent to simulating the z-score of each sample mean under these assumptions. Each dot represents one of these sample statistics.'],
simMeaning:[
'Green dots are as far from zero as our score, or farther away. More samples usually help the simulated fraction get closer to the p-value.',
'The proportion of simulated results at least as extreme estimates the theoretical p-value. As the number of simulated samples grows, random variation in that estimate generally decreases.',
'The simulation estimates the null-model probability by the relative frequency of extreme absolute z-scores. This Monte Carlo estimate fluctuates; its sampling variability generally decreases as the number of independent draws increases.'],
tails:[
'The claim can be wrong in either direction. A result just as far below zero counts too. Add the two green areas.',
'Because the alternative hypothesis says the population mean differs from the claim, we count extreme results in both directions. Each green tail has the same area.',
'The two-sided alternative is μ ≠ μ₀. Symmetry of the standard normal null distribution gives equal tail areas at ±|z|, so the two-sided p-value is twice the upper-tail area.'],
interpret:[
'A small p-value is evidence against the claim. A large p-value does not prove that the claim is true.',
'The p-value measures how incompatible the observed result is with the null model. It is not the probability that the null hypothesis is true, and failing to reject does not establish that it is true.',
'A p-value assesses the compatibility of the observed statistic with the null model; it does not give a posterior probability of either hypothesis or measure the practical importance of the observed difference. Failure to reject indicates insufficient evidence at the chosen significance level, not proof of equality.']
};
const levels={clear:0,standard:1,extended:2};
function setRegister(){
 const i=levels[$('register').value]??1;
 document.querySelectorAll('[data-reading]').forEach(el=>{el.textContent=language[el.dataset.reading][i]});
}
$('register').onchange=setRegister;
setRegister();
if('speechSynthesis' in window){
 $('speak').onclick=()=>{
  speechSynthesis.cancel();
  const vocab=[...document.querySelectorAll('.vocabulary>div')].map(e=>e.innerText).join('. ');
  const parts=[...document.querySelectorAll('[data-reading]')].map(e=>e.textContent);
  parts.splice(3,0,vocab);
  const u=new SpeechSynthesisUtterance(parts.join('. ').replace(/H₀/g,'null hypothesis').replace(/H₁/g,'alternative hypothesis').replace(/μ₀/g,'claimed mean').replace(/μ/g,'population mean').replace(/x̄/g,'sample mean').replace(/σ/g,'standard deviation').replace(/≠/g,'is not equal to').replace(/±/g,'plus or minus').replace(/\|z\|/g,'absolute z-score'));
  u.lang='en-IE';u.rate=.88;speechSynthesis.speak(u);
 };
 $('stop').onclick=()=>speechSynthesis.cancel();
}else{$('speak').hidden=$('stop').hidden=true;}
const quizzes={
 purpose:{q:'If the filling machine really has a mean of 500 mL, must every sample mean be exactly 500 mL?',a:['Yes, every sample must have that mean.','No, sample means vary by chance.','Only if the sample contains 100 bottles.'],correct:1,why:['A population mean is not the same thing as every sample mean.','Correct. Sampling variability means that different random samples can have different means.','Even samples of 100 bottles can vary.']},
 vocabulary:{q:'Which symbol represents the mean of the sample?',a:['μ','σ','x̄'],correct:2,why:['μ is the population mean.','σ is the population standard deviation.','Correct. x̄ denotes the sample mean.']},
 simulation:{q:'What do the simulated green dots represent?',a:['The percentage of bottles filled incorrectly.','Sample mean results at least as extreme as observed, assuming H₀ is true.','The probability that the manufacturer’s claim is true.'],correct:1,why:['Each dot represents a sample statistic, not a single bottle.','Correct. Count results in both directions as far from zero as the observed score.','The simulation assumes the claim is true; it cannot tell us its probability of being true.']},
 tails:{q:'If the observed score is z = −2.08, which areas form the two-tailed p-value?',a:['Just the left of −2.08.','The area between −2.08 and +2.08.','The area below −2.08 together with the area above +2.08.'],correct:2,why:['That is only one of the tails.','That is the central area, not the extreme area.','Correct. Both tails contain results at least as extreme in either direction.']},
 table:{q:'If Φ(1.50) = 0.9332, what is the two-tailed p-value for z = −1.50?',a:['0.0668','0.1336','0.9332','0.8664'],correct:1,why:['This is the probability in one tail only. Double it.','Correct: 2 × (1 − 0.9332) = 0.1336.','This is the cumulative area to the left of +1.50.','This is the area between the two cutoffs.']},
 conclusion:{q:'A two-tailed test gives p = 0.073. What is the correct decision at 5%?',a:['Reject H₀ because 0.073 is a small number.','Accept H₀ as definitely true.','Fail to reject H₀ because 0.073 > 0.05.'],correct:2,why:['Compare the p-value with the stated significance level.','Insufficient evidence against a claim is not proof that it is true.','Correct. The result is not statistically significant at the 5% level.']},
 exit:{q:'Which interpretation of p = 0.03 is correct?',a:['There is a 3% chance the null hypothesis is true.','Assuming H₀ is true, the probability of a result at least as extreme as observed is 3%.','There is a 97% chance the alternative hypothesis is true.'],correct:1,why:['A p-value is calculated assuming H₀ is true; it is not the probability of H₀.','Correct. State the assumption and the probability of an extreme result.','The p-value does not give the probability that either hypothesis is true.']}
};
const passed=new Set();
function progress(){$('progress').textContent=passed.size+' of '+Object.keys(quizzes).length+' quick checks correct';}
function buildChecks(){
 for(const el of document.querySelectorAll('[data-quiz]')){
  const id=el.dataset.quiz,q=quizzes[id],list=mk('div',undefined,'option-list'),feedback=mk('p','','feedback');feedback.setAttribute('aria-live','polite');
  el.replaceChildren(mk('h3','Quick check'),mk('p',q.q),list,feedback);
  q.a.forEach((choice,i)=>{
   const b=mk('button',choice);b.type='button';b.setAttribute('aria-pressed','false');
   b.onclick=()=>{
    for(const item of list.children){item.classList.remove('correct','incorrect');item.setAttribute('aria-pressed','false');}
    const ok=i===q.correct;b.classList.add(ok?'correct':'incorrect');b.setAttribute('aria-pressed','true');feedback.textContent=q.why[i];feedback.className='feedback '+(ok?'good':'try');
    if(ok)passed.add(id);else passed.delete(id);progress();
   };list.append(b);
  });
 }
 progress();
}
$('resetChecks').onclick=()=>{passed.clear();buildChecks();};buildChecks();
export const pValue=z=>Math.max(0,Math.min(1,2*phi(-Math.abs(z))));
const showP=p=>p.toFixed(4);
const showZ=z=>(z<0?'−':'')+Math.abs(z).toFixed(2);
const density=z=>Math.exp(-z*z/2)/Math.sqrt(2*Math.PI);
let observed=2.08,draws=[];
function normal(){let u=Math.random();while(u===0)u=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*Math.random());}
const addDraws=n=>{if(draws.length+n>20000)draws=[];for(let i=0;i<n;i++)draws.push(normal());renderSimulation();};
$('draw100').onclick=()=>{draws=[];addDraws(100);};
$('draw1000').onclick=()=>addDraws(1000);
$('resetSim').onclick=()=>{draws=[];renderSimulation();};
for(const id of ['zslide','zcurve'])$(id).oninput=e=>setObserved(Number(e.target.value));
document.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>setObserved(Number(b.dataset.z)));
function setObserved(z){
 observed=z;
 for(const id of ['zslide','zcurve'])$(id).value=String(z);
 for(const id of ['zread','zcurveRead'])$(id).textContent=showZ(z);
 renderCurve();renderSimulation();
}
function canvasBase(canvas){
 const g=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 g.clearRect(0,0,W,H);g.fillStyle='white';g.fillRect(0,0,W,H);
 const L=50,R=W-40,base=H-44,px=z=>L+(z+4)/8*(R-L);
 g.font='20px system-ui';g.textAlign='center';g.fillStyle='#45524d';
 g.strokeStyle='#aab8b0';g.lineWidth=1.5;g.beginPath();g.moveTo(L,base);g.lineTo(R,base);g.stroke();
 for(let z=-4;z<=4;z++){g.beginPath();g.moveTo(px(z),base);g.lineTo(px(z),base+5);g.stroke();g.fillText(String(z).replace('-','−'),px(z),base+29);}
 return {g,W,H,L,R,base,px};
}
function renderSimulation(){
 const {g,L,R,base,px} = canvasBase($('samples')),a=Math.abs(observed),n=draws.length;
 const bins=Array.from({length:80},()=>[]);
 for(const z of draws)bins[Math.max(0,Math.min(79,Math.floor((z+4)*10)))].push(z);
 const max=Math.max(1,...bins.map(b=>b.length)),dx=(R-L)/80,dotR=Math.min(5,dx*.42,(base-20)/max/2),step=Math.min(2*dotR+2,(base-20)/max);
 for(let i=0;i<bins.length;i++){
  const bin=bins[i];bin.forEach((z,j)=>{
   g.fillStyle=Math.abs(z)>=a?'#006554':'#2165ac';g.beginPath();g.arc(L+(i+.5)*dx,base-3-(j+.5)*step,Math.max(.7,dotR),0,2*Math.PI);g.fill();
  });
 }
 g.strokeStyle='#0000ff';g.lineWidth=2;g.setLineDash([6,6]);for(const z of new Set([-a,a])){g.beginPath();g.moveTo(px(z),16);g.lineTo(px(z),base);g.stroke();}g.setLineDash([]);
 const k=draws.filter(z=>Math.abs(z)>=a).length;
 $('extremeCount').textContent=n?k+' / '+n:'—';$('simProp').textContent=n?showP(k/n):'—';$('trueP').textContent=showP(pValue(observed));
 $('sim-caption').textContent=n?('Of '+n.toLocaleString('en-IE')+' simulated sample means, '+k.toLocaleString('en-IE')+' are at least as extreme as the observed result. Dots are grouped into narrow z-score bins. Results beyond ±4 are placed in the end bins.'):('Simulate samples to estimate how often a result at least as extreme as z = '+showZ(observed)+' occurs.');
 $('samples').setAttribute('aria-label',$('sim-caption').textContent);
}
function renderCurve(){
 const {g,L,R,base,px}=canvasBase($('curve')),a=Math.abs(observed),y=z=>base-(base-26)*density(z)/density(0);
 g.fillStyle='rgba(0,101,84,.34)';
 for(const [lo,hi] of [[-4,-a],[a,4]]){
  g.beginPath();g.moveTo(px(lo),base);
  for(let i=0;i<=200;i++){const z=lo+(hi-lo)*i/200;g.lineTo(px(z),y(z));}
  g.lineTo(px(hi),base);g.closePath();g.fill();
 }
 g.strokeStyle='#253d35';g.lineWidth=3;g.beginPath();for(let i=0;i<=500;i++){const z=-4+8*i/500;i===0?g.moveTo(px(z),y(z)):g.lineTo(px(z),y(z));}g.stroke();
 g.strokeStyle='#0000ff';g.lineWidth=2;g.setLineDash([6,5]);
 for(const z of new Set([-a,a])){g.beginPath();g.moveTo(px(z),base);g.lineTo(px(z),y(z));g.stroke();}
 g.setLineDash([]);
 const p=pValue(observed),half=p/2;
 $('leftP').textContent=showP(half);$('rightP').textContent=showP(half);$('bothP').textContent=showP(p);
 $('curve-caption').textContent='Shaded area: Z ≤ '+showZ(-a)+' or Z ≥ '+showZ(a)+'. Together the two tails have area '+showP(p)+'.';
 $('curve').setAttribute('aria-label',$('curve-caption').textContent);
 $('decision').textContent=(p<=.05?'Reject H₀: ':'Fail to reject H₀: ')+showP(p)+(p<=.05?' ≤ ':' > ')+'0.05.'+(Math.abs(p-.05)<.00015?' (The critical score is approximately 1.96; compare unrounded probabilities when available.)':'');
}
setObserved(2.08);
const cases=[
 {mu:100,s:8,n:64,x:102.3,context:'A machine is claimed to dispense a mean of',unit:'g'},
 {mu:50,s:10,n:100,x:48.6,context:'A packer claims the population mean mass is',unit:'g'},
 {mu:70,s:12,n:144,x:67.25,context:'A laboratory claims the population mean reading is',unit:'units'},
 {mu:250,s:20,n:100,x:251.7,context:'A bottling machine is claimed to fill to a mean of',unit:'mL'},
 {mu:40,s:6,n:36,x:37.92,context:'A process is claimed to produce a mean measurement of',unit:'mm'},
 {mu:15,s:4,n:64,x:15.5,context:'A measuring process is claimed to have a mean of',unit:'units'}
];
let caseIndex=0,problem;
function nextProblem(advance=false){
 if(advance)caseIndex=(caseIndex+1)%cases.length;
 problem=cases[caseIndex];const {mu,s,n,x,context,unit}=problem;
 $('problem').textContent=context+' '+mu+' '+unit+'. A random sample of '+n+' observations has a mean of '+x+' '+unit+'. The population standard deviation is '+s+' '+unit+'. Test the claim at the 5% significance level using a two-tailed z-test. Assume independent observations and an approximately normal sampling distribution.';
 for(const id of ['answerZ','answerP','answerDecision'])$(id).value='';
 $('practiceFeedback').replaceChildren();$('practiceHint').hidden=true;
}
function solution(){const {mu,s,n,x}=problem,se=s/Math.sqrt(n),z=(x-mu)/se,p=pValue(z);return {se,z,p,d:p<=.05?'reject':'retain'};}
function answerLine(ok,good,bad){return mk('p',ok?'✓ '+good:'Try again: '+bad,'feedback '+(ok?'good':'try'));}
$('checkPractice').onclick=()=>{
 const {z,p,d}=solution(),az=$('answerZ'),ap=$('answerP'),ad=$('answerDecision').value;
 const zOk=az.value!==''&&Math.abs(Number(az.value)-z)<.00501;
 // Allow printed table rounding (and small rounding differences).
 const pOk=ap.value!==''&&Number(ap.value)>=0&&Number(ap.value)<=1&&Math.abs(Number(ap.value)-p)<=.00015;
 const dOk=d===ad;
 $('practiceFeedback').replaceChildren(answerLine(zOk,'Correct z-score.','Subtract μ₀ from x̄, then divide by the standard error.'),answerLine(pOk,'Correct two-tailed p-value.','Find one tail from the positive distance |z| and double it.'),answerLine(dOk,'Correct decision.','Compare the p-value with 0.05.'));
 if(zOk&&pOk&&dOk)$('practiceFeedback').append(mk('p','Now write your conclusion in the context of the question.','hint'));
};
$('hintPractice').onclick=()=>{$('practiceHint').hidden=!$('practiceHint').hidden;};
$('solutionPractice').onclick=()=>{
 const {se,z,p,d}=solution(),{mu,s,n,x,unit}=problem;
 $('practiceFeedback').replaceChildren(
  mk('p','H₀: μ = '+mu+'; H₁: μ ≠ '+mu,'math'),
  mk('p','SE = '+s+' ÷ √'+n+' = '+se.toFixed(2)+' '+unit,'math'),
  mk('p','z = ('+x+' − '+mu+') ÷ '+se.toFixed(2)+' = '+showZ(z),'math'),
  mk('p','p = 2[1 − Φ('+Math.abs(z).toFixed(2)+')] ≈ '+showP(p),'math'),
  mk('p',showP(p)+(d==='reject'?' ≤ ':' > ')+'0.05. '+(d==='reject'?'Reject H₀. There is sufficient evidence at the 5% level that the true population mean differs from '+mu+' '+unit+'.':'Fail to reject H₀. There is insufficient evidence at the 5% level that the true population mean differs from '+mu+' '+unit+'.')));
};
$('newPractice').onclick=()=>nextProblem(true);
nextProblem();
