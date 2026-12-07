const GROUPS=[
 ['Prerequisite: linear intercepts','linear',[[1,3],[1,-7],[-1,4],[-1,-11],[4,1],[5,-1],[7,2],[8,-3],null]],
 ['Unit starts: factors to roots','fact',[[[1,2],[1,7]],[[1,-3],[1,-8]],[[1,4],[1,-9]],[[1,1],[1,6]],[[1,-4],[1,-5]],[[1,-2],[1,3]]]],
 ['Unit quadratics: factor, then sketch','expand',[[1,8,15],[1,-9,18],[1,-2,-15],[1,10,21],[1,-10,21],[1,4,-21]]],
 ['Unit ends: fractional roots','fact',[[[2,1],[7,1]],[[3,-1],[8,-1]],[[4,1],[9,-1]],[[3,1],[6,1]],[[4,-1],[5,-1]],[[2,-1],[3,1]]]],
 ['Factorise unit ends','expand',[[6,5,1],[15,-8,1],[10,3,-1],[28,11,1],[18,-11,1],[21,4,-1]]],
 ['General factors and fractional roots','fact',[[[2,3],[5,7]],[[3,-2],[7,-5]],[[4,3],[5,-8]],[[5,4],[3,8]],[[4,-7],[3,-5]],[[7,-3],[2,9]]]],
 ['Factorise general quadratics','expand',[[6,13,6],[10,-19,6],[6,-11,-10],[15,26,8],[12,-29,15],[10,29,-21]]],
 ['Sketch upright cubics','cubic',[[[1,1],[1,3],[1,5]],[[1,-2],[1,-4],[1,-7]],[[1,2],[1,-3],[1,-5]],[[1,2],[1,4],[1,7]],[[1,-1],[1,-3],[1,-6]],[[1,-2],[1,3],[1,5]]]],
 ['Expand and sketch upright and inverted cubics','cubic',[[[1,1],[1,2],[1,3]],[[1,-1],[1,-2],[1,-4]],[[1,2],[1,-3],[1,4]],[[-1,7],[1,2],[1,4]],[[-1,-3],[1,-2],[1,-5]],[[-1,5],[1,3],[1,-4]]]],
 ['From two roots to a unit quadratic','fromroots',[[-3,4],[-5,2],[1,7],[3,8],[-2,-5],[-1,-6]]],
 ['Find the equation: upright, unscaled','graph',[[-3,-1,3],[1,4,4],[-2,3,-6],[-5,-2,10],[2,6,12],[-4,1,-4]]],
 ['Find the equation: inverted, unscaled','graph',[[-5,-2,-10],[2,5,-10],[-3,4,12],[-4,-1,-4],[1,7,-7],[-6,2,12]]],
 ['Find the equation: upright, scaled','graph',[[-3,-1,6],[1,4,12],[-2,3,-30],[-4,-2,24],[2,5,50],[-4,1,-8]]],
 ['Find the equation: inverted, scaled','graph',[[-5,-1,-10],[2,4,-24],[-3,2,30],[-4,-2,-40],[1,5,-10],[-1,4,12]]]
];
const EXTRA=[['One repeated root','expand',[[1,-10,25],[1,4,4]]]];
const V14=[
 ...GROUPS.slice(0,8),
 ['Expand cubics (no sketch)','cubexpand',GROUPS[8][2]],
 ['Construct from two roots','fromroots',[[-2,-5],[1,7],[-3,4],[-1,-6],[3,8],[-5,2]]],
 ['Find the scale factor','graph',[[-3,-1,6],[1,4,12],[-2,3,-30],[-4,-2,-8],[2,5,20],[-4,1,4]],true],
 ['Find negative scale factors','graph',[[-4,-1,-8],[1,3,-9],[-2,4,40],[-3,-2,-30],[2,5,-20],[-5,2,30]],true],
 ['Find mixed scale factors','graph',[[-5,-1,15],[2,4,-40],[-3,2,12],[-4,-2,-24],[1,5,25],[-1,4,-8]],true]
];
const V14Extra=[['Inverted and scaled (V17 Q14)','graph',GROUPS[13][2]],...EXTRA];
const NMINUS='−', FONTS=['','x','x²','x³'];
const S=(x)=>String(x).replaceAll('-',NMINUS);
const fraction=(value)=>{
 if(Number.isInteger(value))return S(value);
 for(let d=2;d<=100;d++){const n=Math.round(value*d);if(Math.abs(n/d-value)<1e-10)return S(n)+'/'+d;}
 return S(Number(value.toFixed(5)));
};
function poly(coeff) {
 let line='';
 coeff.forEach((v,i)=>{
  if(Math.abs(v)<1e-11)return;
  const power=coeff.length-i-1;
  const t=(power&&Math.abs(v)===1?'':fraction(Math.abs(v)))+FONTS[power];
  line += (line ? (v<0?' − ':' + ') : v<0?'−':'')+t;
 });
 return line||'0';
}
function factform(factors,scale=1){return (scale===1?'':scale===-1?'−':S(scale))+factors.map(pair=>'('+poly(pair)+')').join('');}
function multiply(factors) {
 return factors.reduce((acc,pair)=>{const a=Array(acc.length+1).fill(0);acc.forEach((x,i)=>{a[i]+=x*pair[0];a[i+1]+=x*pair[1];});return a;},[1]);
}
function factoring([a,b,c]) {
 if(a<0)return factoring([-a,-b,-c]).map(([p,r],i)=>i?[p,r]:[-p,-r]);
 for(let p=1;p<=a;p++)if(a%p===0){
  const q=a/p;
  for(let r=-Math.abs(c);r<=Math.abs(c);r++)if(r&&c%r===0){
   const s=c/r;if(p*s+q*r===b) return [[p,r],[q,s]];
  }
 }
 throw new Error('Quadratic from worksheet did not factor: '+[a,b,c]);
}
function problem(group,index) {
 const [title,type,examples,askScale=false]=group,d=examples[index];
 if(!d)return {title,type:'symbolic',source:'y = ax + b',coeff:null};
 let factors,coeff,scale=1;
 if(type==='expand'){coeff=d;factors=factoring(d);}
 else if(type==='fromroots'||type==='graph'){factors=d.slice(0,2).map(r=>[1,-r]);if(type==='graph')scale=d[2]/(d[0]*d[1]);coeff=multiply(factors).map(v=>v*scale);}
 else {factors=type==='linear'?[d]:d;coeff=multiply(factors);}
 const roots=factors.map(([p,r])=>-r/p).sort((a,b)=>a-b);
 const rootform=roots.map(r=>fraction(r)).join(', ');
 const source=type==='graph'?(askScale?'Find the scale factor.':'Find the equation of the parabola.'):type==='fromroots'?'Roots: '+d.map(fraction).join(', '):('y = '+(type==='expand'||type==='linear'?poly(coeff):factform(factors)));
 const fn=x=>coeff.reduce((z,c)=>z*x+c,0);
 return {title,type,factors,coeff,roots,rootform,source,fn,scale,askScale,mid:roots.length===2?(roots[0]+roots[1])/2:null,c:coeff.at(-1),degree:coeff.length-1,answer:type==='graph'||type==='fromroots'?coeff:[...roots,coeff.at(-1)]};
}
function number(raw){
 const s=raw.trim().replaceAll('−','-');
 if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:\s*\/\s*[+-]?(?:\d+(?:\.\d*)?|\.\d+))?$/.test(s))return NaN;
 const [a,b='1']=s.split('/').map(x=>x.trim());return +a/+b;
}

const $=id=>document.getElementById(id);
const parameters=new URLSearchParams(location.search);
let version=parameters.get('worksheet')==='17'?'17':'14';
const allSets=()=>version==='17'?GROUPS.concat(EXTRA):V14.concat(V14Extra);
const worksheetCount=()=>version==='17'?GROUPS.length:V14.length;
let sets=allSets();
const requested=Number(parameters.get('q'));
let qi=Number.isInteger(requested)&&requested>=1&&requested<=sets.length?requested-1:6;
let ei=0, step=0, p;
let fields=[];
const svgNS='http://www.w3.org/2000/svg';
function svg(tag, attrs, value){
 const e=document.createElementNS(svgNS,tag);
 Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,String(v)));
 if(value!==undefined)e.textContent=value;
 return e;
}
function stages(z){
 if(z.type==='symbolic')return ['Set y = 0 for the x-intercept.','Solve ax + b = 0. For a ≠ 0, the root is x = −b/a.','At x = 0, y = b, so the y-intercept is (0, b).'];
 const {type,degree,roots,factors,scale,rootform,coeff,mid,c}=z;
 const intercept='Substitute x = 0 in expanded form: only the constant term remains. The y-intercept is (0, '+fraction(c)+').';
 if(type==='graph')return [
  'Read the x-intercepts: '+rootform+'. Write a factor for each root.',
  'Start with y = a'+factform(factors)+'. The roots fix the factors, not the scale.',
  'The y-intercept is '+fraction(c)+'. Substitute x = 0 and solve a × '+fraction(roots[0]*roots[1])+' = '+fraction(c)+', giving a = '+fraction(scale)+'.',
  'Factorised: y = '+factform(factors,scale)+'. Expanded: y = '+poly(coeff)+'.'
 ];
 if(degree===1)return [
  'Use the cover-up method: at the x-intercept, y = 0.',
  'Solve for x. The root is '+rootform+'. Mark it on the x-axis.',
  'Sketch the line. '+(coeff[0]>0?'It rises left to right.':'It falls left to right.'),
  intercept
 ];
 if(type==='cubexpand')return [
  'Multiply the first two factors: '+factform(factors.slice(0,2))+' = '+poly(multiply(factors.slice(0,2)))+'.',
  'Multiply that quadratic by '+factform(factors.slice(2))+'. Distribute every term and collect like terms.',
  'Expanded form: y = '+poly(coeff)+'. This worksheet question does not ask for a sketch.'
 ];
 if(degree===3)return [
  'Set each factor equal to zero. A cubic has no vertical mirror line. Its graph has half-turn symmetry about the inflection point.',
  'Mark the three roots: '+rootform+'. These simple roots are crossings.',
  'Sketch the end behaviour: '+(coeff[0]>0?'down at the left, up at the right.':'up at the left, down at the right.')+' Rotate 180° about the marked inflection point to match the curve.',
  intercept+' Expanded: y = '+poly(coeff)+'.'
 ];
 const sym='Draw the vertical symmetry line first. It sits at the midpoint, x = '+fraction(mid)+'.';
 const factor=type==='expand'?'Factorise: y = '+factform(factors)+'. '+sym:type==='fromroots'?'The factors are '+factform(factors)+'. '+sym:sym;
 const repeated=roots[0]===roots[1];
 return [
  factor,
  repeated?'Both factors give x = '+fraction(roots[0])+'. The graph touches at this one repeated root.':'Use the zero-product rule. The roots are '+rootform+'. Mark them either side of the symmetry line.',
  'Sketch '+(coeff[0]>0?'an upright parabola':'an inverted parabola')+'. '+(repeated?'Its turning point is on the x-axis.':'Its turning point lies on the symmetry line.')+(mid===0?' The y-axis will be on the symmetry line.':' Use the symmetry line as your starting point for the y-axis.'),
  (repeated?'':(roots[0]*roots[1]>0?'The roots have the same sign: move the y-axis outside. ':'The roots have opposite signs: keep the y-axis between them. '))+(mid===0?'':('Move it '+fraction(Math.abs(mid))+' units '+(mid<0?'right. ':'left. ')))+intercept+(type==='fromroots'?' Expanded: y = '+poly(coeff)+'.':'')
 ];
}
function renderGraph(){
 const graph=$('graph'),caption=$('caption');
 graph.classList.toggle('no-graph',p.type==='symbolic'||p.type==='cubexpand');
 graph.toggleAttribute('hidden',p.type==='symbolic'||p.type==='cubexpand');
 caption.hidden=graph.hasAttribute('hidden');
 if(caption.hidden)return;
 const useAll=p.type==='graph';
 const {roots,degree,mid,fn,c}=p;
 const lo=Math.min(0,...roots), hi=Math.max(0,...roots), range=Math.max(.15,hi-lo);
 const pad=Math.max(.07,range*.32), xmin=lo-pad,xmax=hi+pad;
 const extent=Math.max(1,Math.abs(c),mid===null?0:Math.abs(fn(mid)),degree===3?Math.max(...Array.from({length:25},(_,i)=>Math.abs(fn(roots[0]+i/24*(roots.at(-1)-roots[0]))))):0);
 const y0=146, py=t=>y0-117*t/extent, px=t=>42+476*(t-xmin)/(xmax-xmin);
 const centre=$('centre'),axis=$('yaxis'),horizontal=$('horizontal'),r=$('roots'),points=$('points');
 const x0=px(0), xm=mid===null?x0:px(mid);
 const graphStep=useAll?4:step;
 centre.toggleAttribute('hidden',degree!==2||useAll||graphStep<1);
 centre.setAttribute('x1',xm);centre.setAttribute('x2',xm);
 horizontal.toggleAttribute('hidden',graphStep<2);horizontal.setAttribute('y1',y0);horizontal.setAttribute('y2',y0);
 $('xlabel').toggleAttribute('hidden',horizontal.hasAttribute('hidden'));$('xlabel').setAttribute('y',y0+19);
 axis.toggleAttribute('hidden',graphStep<3||(degree!==2&&graphStep<4));
 axis.style.setProperty('--x',xm+'px');axis.style.setProperty('--target',x0+'px');
 axis.classList.toggle('origin',graphStep>=4);
 axis.style.opacity=graphStep===3?.48:1;
 axis.querySelector('text').toggleAttribute('hidden',graphStep<4);
 r.toggleAttribute('hidden',graphStep<2);r.replaceChildren();
 const unique=[...new Set(roots)];
 unique.forEach((root,i)=>{
  const x=px(root);
  r.append(svg('circle',{class:'root',cx:x,cy:y0,r:4.5}));
  const near=unique.some((o,j)=>j!==i&&Math.abs(px(o)-x)<55);
  const labelY=y0+(near&&i%2===1?-12:22);
  r.append(svg('text',{x,y:labelY,'text-anchor':'middle'},fraction(root)));
 });
 points.toggleAttribute('hidden',graphStep<3);points.replaceChildren();
 if(degree===2&&!useAll&&graphStep>=3)points.append(svg('circle',{class:'vertex',cx:xm,cy:py(fn(mid)),r:4.5}));
 if(degree===3&&graphStep>=3){
  const h=-p.coeff[1]/(3*p.coeff[0]), d=(roots.at(-1)-roots[0])*.19;
  const x1=px(h-d),x2=px(h+d),y1=py(fn(h-d)),y2=py(fn(h+d));
  points.append(svg('line',{class:'halfturn',x1,x2,y1,y2}),svg('circle',{class:'pair',cx:x1,cy:y1,r:4}),svg('circle',{class:'pair',cx:x2,cy:y2,r:4}),svg('circle',{class:'vertex',cx:px(h),cy:py(fn(h)),r:5}),svg('text',{x:px(h)+12,y:py(fn(h))-10},'Inflection'));
 }
 if(graphStep>=4){
  const y=py(c);
  points.append(svg('circle',{class:'intercept',cx:x0,cy:y,r:5}));
  points.append(svg('text',{x:x0+11,y:y+(c>=0?-8:19)},'(0, '+fraction(c)+')'));
 }
 const curve=$('curve');curve.toggleAttribute('hidden',graphStep<3);
 if(graphStep>=3){
  curve.setAttribute('d',Array.from({length:161},(_,i)=>{
   const x=xmin+(xmax-xmin)*i/160;
   return (i?'L':'M')+px(x).toFixed(2)+' '+Math.max(-1800,Math.min(1800,py(fn(x)))).toFixed(2);
  }).join(' '));
 }
 const headline=useAll?'Given graph. Roots: '+p.rootform+'; y-intercept: '+fraction(c)+'.':graphStep===0?'Blank graph scaffold.':graphStep===1&&degree===2?'Vertical symmetry line.':graphStep===2?'Roots marked on the x-axis.':graphStep===3?(degree===2?'Sketch shown; the provisional y-axis sits on the symmetry line.':'Sketch shown without the y-axis.'):'Sketch with the y-axis and intercept.';
 $('graph-title').textContent=headline;caption.textContent=headline;
}
function showSteps(update){
 const pieces=stages(p);
 const forms=$('forms');forms.replaceChildren();
 const supplied=p.type==='expand'?'expanded':['fact','cubic','cubexpand'].includes(p.type)?'factored':'';
 if(p.coeff&&p.degree>=2){
  const put=(key,text)=>{const para=document.createElement('p'),label=document.createElement('strong');label.textContent=key+': ';para.append(label,document.createTextNode(text));forms.append(para);};
  if((supplied==='expanded'&&step>0)||(step>=1&&p.type==='fromroots')||(step>=2&&p.type==='graph')||(supplied==='factored'&&step>0))put('Factored form','y = '+(p.type==='graph'&&step<3?'a'+factform(p.factors):factform(p.factors,p.scale)));
  if((supplied==='expanded'&&step>0)||(step>=4)||(p.type==='cubexpand'&&step>=3))put('Expanded form','y = '+poly(p.coeff));
 }
 forms.hidden=!forms.childElementCount;
 if(update){
  $('steps').replaceChildren(...pieces.slice(0,step).map(t=>{const li=document.createElement('li');li.textContent=t;return li;}));
 }
 $('stage-title').textContent=step===0?'Try it first':step===pieces.length?'Worked steps':'Step '+step+' of '+pieces.length;
 $('reveal').textContent=step===0?'Reveal first step':step===pieces.length?'All steps shown':'Reveal next step';
 $('reveal').disabled=step>=pieces.length;
 $('reset').disabled=step===0;
 renderGraph();
}
function updateButtons(){
 $('prev').disabled=qi===0&&ei===0;
 $('next').disabled=qi===sets.length-1&&ei===sets[qi][2].length-1;
}
function select(q,i,focus=false){
 qi=q;ei=i;step=0;p=problem(sets[q],i);
 $('questions').value=q;
 $('review').classList.toggle('active',q<6);$('continue').classList.toggle('active',q>=6&&q<9);$('reverse').classList.toggle('active',q>=9&&q<14);$('extension').classList.toggle('active',q===sets.length-1);
 const tag=String.fromCharCode(97+i);
 $('tag').textContent=(q<worksheetCount()?'V'+version+' · Worksheet Q'+(q+1)+tag:'Extra practice · '+tag);
 $('heading').textContent=p.title;$('source').textContent=p.source;
 $('examples').replaceChildren(...sets[q][2].map((_,j)=>{const b=document.createElement('button');b.type='button';b.textContent=String.fromCharCode(97+j);b.setAttribute('aria-label','Example '+b.textContent);b.setAttribute('aria-current',String(i===j));b.addEventListener('click',()=>select(q,j));return b;}));
 $('answer').hidden=p.type==='symbolic';$('feedback').textContent='';
 const coefficients=p.type==='fromroots'||p.type==='graph'||p.type==='cubexpand';
 const labels=p.type==='symbolic'?[]:p.askScale?['Scale factor a']:p.type==='cubexpand'?['x³ coefficient','x² coefficient','x coefficient','Constant']:coefficients?['a','b','c']:p.roots.map((_,j)=>'Root '+(j+1)).concat('y-intercept');
 if(p.type!=='symbolic'&&!coefficients&&p.roots.length===2&&p.roots[0]===p.roots[1])labels.splice(1,1);
 fields=labels.map((text,j)=>{const label=document.createElement('label'),input=document.createElement('input');label.textContent=text;input.autocomplete='off';input.required=true;label.append(input);return {label,input};});
 $('fields').replaceChildren(...fields.map(f=>f.label));
 $('answer-help').textContent=p.askScale?'Use the roots and the y-intercept to find a.':p.type==='cubexpand'?'Enter the four expanded coefficients, including zeros.':coefficients?'Enter the coefficients in y = ax² + bx + c.':'Enter the root'+(p.roots?.length>1&&p.roots[0]!==p.roots.at(-1)?'s (in either order)':'')+' and the y-intercept. Fractions are welcome.';
 showSteps(true);updateButtons();
 if(focus)$('heading').scrollIntoView({block:'nearest'});
}
function fillQuestions(){
 $('questions').replaceChildren();$('worksheet-version').value=version;
 $('worksheet-note').textContent=version==='14'?'V14 ends at Question 13. Inverted and scaled V17 Question 14 and repeated roots are marked as extra practice.':'V17 adds Question 14 as a numbered worksheet exercise and includes a sketch in Question 9.';
 sets.forEach(([title],i)=>{const op=document.createElement('option');op.value=i;op.textContent=(i<worksheetCount()?'Q'+(i+1)+' · ':'Extra · ')+title;$('questions').append(op);});
}
fillQuestions();
$('worksheet-version').addEventListener('change',()=>{
 version=$('worksheet-version').value;sets=allSets();fillQuestions();select(Math.min(qi,12),0);
});
$('questions').addEventListener('change',()=>select(Number($('questions').value),0));
$('review').addEventListener('click',()=>select(0,0));$('continue').addEventListener('click',()=>select(6,0));
$('reverse').addEventListener('click',()=>select(9,0));$('extension').addEventListener('click',()=>select(sets.length-1,0));
$('reveal').addEventListener('click',()=>{step++;showSteps(true);});
$('reset').addEventListener('click',()=>{step=0;showSteps(true);$('reveal').focus();});
$('next').addEventListener('click',()=>ei+1<sets[qi][2].length?select(qi,ei+1,true):select(qi+1,0,true));
$('prev').addEventListener('click',()=>ei>0?select(qi,ei-1,true):select(qi-1,sets[qi-1][2].length-1,true));
const same=(a,b)=>Math.abs(a-b)<.00001;
$('answer').addEventListener('submit',e=>{
 e.preventDefault();const inputs=fields.map(f=>number(f.input.value));
 if(inputs.some(n=>!Number.isFinite(n))){$('feedback').textContent='Use a number or a fraction in each box.';return;}
 if(p.askScale){$('feedback').textContent=same(inputs[0],p.scale)?'Correct. The scale factor is '+fraction(p.scale)+'.':'Not yet. Substitute x = 0 and use the given y-intercept.';return;}
 const coefficients=p.type==='fromroots'||p.type==='graph'||p.type==='cubexpand';
 if(coefficients){$('feedback').textContent=inputs.every((v,i)=>same(v,p.coeff[i]))?'Correct. y = '+poly(p.coeff)+'.':p.type==='cubexpand'?'Not yet. Multiply the first two factors, then distribute the third.':'Not yet. Start with the factors, then check the scale using the y-intercept.';return;}
 const c=inputs.pop(),actual=[...new Set(p.roots)];
 const rootsOK=inputs.sort((a,b)=>a-b).every((v,i)=>same(v,actual[i]));
 $('feedback').textContent=rootsOK&&same(c,p.c)?'Correct. Now sketch it on paper and compare.':rootsOK?'The roots are right. Set x = 0 to check the y-intercept.':'Check your roots: which x makes each factor zero?';
});
select(qi,ei);

function updateProduct(){
 const x=Number($('sample-x').value), f=x+2,g=2*x+2,k=f*g;
 const ex=$('product-bars'),limit=Math.max(1,Math.abs(f),Math.abs(g),Math.abs(k)), y=78;
 ex.replaceChildren(svg('line',{x1:14,x2:378,y1:y,y2:y}));
 [[f,'f(x)','#397ca4'],[g,'g(x)','#6f9173'],[k,'f(x)g(x)','#bf7546']].forEach(([v,label,colour],i)=>{
  const left=34+i*126, h=55*Math.abs(v)/limit;
  ex.append(svg('rect',{x:left,y:v<0?y:y-h,width:65,height:h,fill:colour,rx:3}),svg('text',{x:left+32,y:158,'text-anchor':'middle'},label+': '+fraction(v)));
 });
 $('product-line').textContent='At x = '+fraction(x)+': '+fraction(f)+' × '+fraction(g)+' = '+fraction(k)+'. '+(k>0?'Same signs give a positive product.':k<0?'Opposite signs give a negative product.':'If a factor is zero, the product is zero.');
}
$('sample-x').addEventListener('input',updateProduct);
updateProduct();
