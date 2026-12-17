export const phi=z=>{if(z===0)return .5;const t=1/(1+.2316419*Math.abs(z)),d=.3989422804014327*Math.exp(-z*z/2),tail=d*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z>0?1-tail:tail};
export const invPhi=p=>{let l=-10,h=10;for(let i=0;i<80;i++){let m=(l+h)/2;if(phi(m)<p)l=m;else h=m}return(l+h)/2};
export const fmt=(n,d=5)=>Number(n.toFixed(d)).toString().replace(/^-0$/,'0');
const f=fmt, perc=n=>f(100*n,3)+'\\%', ci=(l,u)=>'('+f(l,5)+', '+f(u,5)+')', sq=Math.sqrt;
const tex=String.raw;
const signed=x=>x<0?'('+f(x,8)+')':f(x,8);
const step=(heading,math,why='')=>({heading,math,why});
const repeated='If we repeatedly took random samples and constructed intervals this way, about 95% of the intervals would contain the true population parameter.';
const field=(key,label,value,min=-1e9,max=1e9,integer=false)=>({key,label,value,min,max,integer});
const n=field('n','Sample size n',100,1,1e9,true), k=field('k','Number with the characteristic k',42,0,1e9,true), p0=field('p0','Claimed population proportion p₀ (decimal)',.5,0,1), err=field('e','Target margin E (decimal for a proportion)',.03,.000001,1), mean=field('x','Sample mean x̄',52.4), sd=field('s','Standard deviation σ (or sample s)',14.3,.000001,1e9), mu=field('mu','Population mean μ / claimed mean μ₀',50), cutoff=field('a','Boundary a',53), upper=field('b','Upper boundary b',55), zfield=field('z','Standard score z',-2.08,-10,10), prob=field('prob','Target tail probability (decimal)',.05,.000001,.999999), lo=field('lo','Lower endpoint',.25), hi=field('hi','Upper endpoint',.35);
export const devices={
 maxci:{title:'Maximum margin of error & interval',section:'10.1',fields:[k,n],hint:'Use $E = \\dfrac{1}{\\sqrt n}$ for the maximum margin of error.'},
 size:{title:'Sample size from maximum margin',section:'10.1',fields:[err],hint:'Rearrange $E = \\dfrac{1}{\\sqrt n}$. Round the required sample size up.'},
 propci:{title:'95% confidence interval for a proportion',section:'10.1',fields:[k,n],hint:'First calculate $\\hat p = \\dfrac{k}{n}$. Estimate standard error using p̂.'},
 propsize:{title:'Sample size using a known proportion',section:'10.1',fields:[p0,err],hint:'Set $1.96\\sqrt{\\dfrac{p(1-p)}{n}} \\le E$ and solve for n.'},
 proptest:{title:'Test a population proportion (margin of error)',section:'10.2',fields:[k,n,p0],hint:'Compare the distance from the claim with the appropriate margin. Choose the approximation required by the question.'},
 sample:{title:'Sampling distribution & probability of a sample mean',section:'10.3',fields:[mu,sd,n,cutoff,upper],hint:'For independent observations, the sample mean has mean μ and standard error $\\dfrac{\\sigma}{\\sqrt n}$. Use the central limit theorem when appropriate.'},
 samplesize:{title:'Sample size from a normal-tail probability',section:'10.3',fields:[mu,sd,cutoff,prob],hint:'Work backwards from the normal table: find z first, then solve for √n.'},
 meanci:{title:'95% confidence interval for a population mean',section:'10.4',fields:[mean,sd,n],hint:'Use the standard error, not the standard deviation. For large samples s can estimate σ.'},
 meansize:{title:'Sample size for a desired mean-interval width',section:'10.4',fields:[sd,{...err,label:'Target half-width E (in original units)',value:1,max:1e9}],hint:'Halve the full interval width before entering E. Solve $\\dfrac{1.96\\sigma}{\\sqrt n} \\le E$.'},
 reversemean:{title:'Recover mean and standard deviation from an interval',section:'10.4',fields:[{...lo,value:54.09},{...hi,value:60.71},n],hint:'The midpoint is x̄; the half-width is 1.96 times the standard error.'},
 reverseprop:{title:'Recover sample proportion and size from maximum interval',section:'10.1',fields:[lo,hi],hint:'Find the midpoint and half-width, then use $E = \\dfrac{1}{\\sqrt n}$.'},
 meantest:{title:'Two-tailed z-test of a population mean',section:'10.5',fields:[mean,mu,sd,n],hint:'State both hypotheses. Find the standard error, standardise, and compare |z| with 1.96 or the p-value with 0.05.'},
 pvalue:{title:'Two-tailed p-value from z',section:'10.5',fields:[zfield],hint:'A two-sided test includes both extreme tails. Use the positive |z| in the normal table.'},
 reversep:{title:'Recover possible sample means from a p-value',section:'10.5',fields:[mu,sd,n,{...prob,label:'Two-tailed p-value',value:.05}],hint:'Halve the p-value; use the normal table to recover |z|, then reverse the standardisation.'},
};
export function solve(id,v,mode='max'){
 const {n,k,p0,e,s,x,mu,a,b,z,prob,lo,hi}=v;
 const dev=devices[id];if(!dev)throw Error('Choose a device.');
 for(const d of dev.fields){if(d.key==='b'&&id==='sample'&&!['between','outside'].includes(mode))continue;const val=v[d.key];if(!Number.isFinite(val)||val<d.min||val>d.max||(d.integer&&!Number.isInteger(val)))throw Error('Check '+d.label+'.')}
 if(k>n)throw Error('The count cannot exceed the sample size.');
 if(['lo','hi'].every(key=>key in v)&&hi<=lo)throw Error('The upper endpoint must exceed the lower endpoint.');
 let steps=[],visual=null,warning='';
 const push=(...args)=>steps.push(step(...args));
 const interval=(centre,r,claim,prop=false)=>{visual={type:'interval',lo:centre-r,hi:centre+r,centre,claim,prop};if(prop&&(centre-r<0||centre+r>1))warning='The raw normal/maximum interval leaves [0, 1]. A population proportion cannot do so; report the requested method and recognise its limitation.';};
 const pv=zz=>Math.max(0,Math.min(1,2*phi(-Math.abs(zz))));
 function psteps(zz){
  const mag=Math.abs(zz),p=pv(zz);
  push('Read the normal table',tex`\Phi(${f(mag,4)}) \approx ${f(phi(mag),6)}`,'Use |z|, because the test is two-tailed.');
  push('Add both tails',tex`p = 2[1 - \Phi(${f(mag,4)})]
\approx ${f(p,6)}`,'If H₀ were true, this is the probability of a result at least as extreme as the observed one, in either direction.');
  visual={type:'normal',left:-mag,right:mag,mode:'outside'};
  return p;
 }
 if(id==='maxci'||id==='propci'||id==='proptest'){
  const ph=k/n;let base=ph, radius=1/sq(n);
  if(id==='proptest')push('State the hypotheses',tex`H_0: p = ${f(p0)}
H_1: p \ne ${f(p0)}`,'The null hypothesis represents the claim. Use significance level 5%.');
  push('Find the sample proportion',tex`\hat p = \dfrac{k}{n}
= \dfrac{${k}}{${n}}
${Number(f(ph))===ph?'=':'\\approx'} ${f(ph)}
${Number(f(ph))===ph?'=':'\\approx'} ${perc(ph)}`,'p̂ is the observed sample proportion. The true population proportion p is unknown.');
  if(id==='propci'||(id==='proptest'&&mode!=='max')){
   if(id==='proptest'&&mode==='null')base=p0;
   const se=sq(base*(1-base)/n),p=mode==='null'?'p_0':'\\hat p';
   radius=1.96*se;
   push('Find the standard error',tex`\mathrm{SE}=\sqrt{\dfrac{${p}(1-${p})}{n}}
=\sqrt{\dfrac{${f(base)}(1-${f(base)})}{${n}}}
\approx ${f(se,7)}`,mode==='null'?'Use the claimed p₀ under the null hypothesis.':'Use p̂ to estimate p.');
   push('Find the margin of error',tex`E = 1.96\times ${f(se,7)}
\approx ${f(radius,7)}`);
   if(n*base<5||n*(1-base)<5)warning='The normal approximation may be poor because one expected count is small.';
  }else push('Find the maximum margin',tex`E = \dfrac{1}{\sqrt n}
= \dfrac{1}{\sqrt{${n}}}
\approx ${f(radius,7)}
\approx ${perc(radius)}`,'This is the maximum margin of error used in the Leaving Cert.');
  push(id==='proptest'&&mode==='null'?'Construct the comparison interval':'Find the interval',tex`\hat p \pm E
\approx ${f(ph)} \pm ${f(radius,7)}
${ci(ph-radius,ph+radius)}
${perc(ph-radius)} \text{ to } ${perc(ph+radius)}`,id==='proptest'&&mode==='null'?'The interval is centred on the sample proportion and uses the margin calculated under the null hypothesis.':repeated);
  interval(ph,radius,id==='proptest'?p0:null,true);
  if(id==='proptest'){
   const reject=Math.abs(ph-p0)>radius;
   push('Make your decision',tex`|\hat p - p_0| \approx ${f(Math.abs(ph-p0),6)}
E \approx ${f(radius,6)}
${reject?'Reject H₀.':'Fail to reject H₀.'}`,reject?'There is evidence at the 5% level that the true proportion differs from the claim.':'There is insufficient evidence at the 5% level that the proportion differs. This does not prove the claim.');
  }
 }else if(id==='size'||id==='propsize'||id==='meansize'){
  if(id==='propsize'&&(p0===0||p0===1))throw Error('Use a planning proportion strictly between 0 and 1.');
  const raw=id==='size'?1/e**2:id==='propsize'?1.96**2*p0*(1-p0)/e**2:(1.96*s/e)**2;
  const [formula,expr]={
   size:()=>[tex`\dfrac{1}{\sqrt n}\le E`,tex`\dfrac{1}{${f(e,8)}^2}`],
   propsize:()=>[tex`1.96\sqrt{\dfrac{p(1-p)}{n}}\le E`,tex`\dfrac{1.96^2\times ${f(p0)}(1-${f(p0)})}{${f(e,8)}^2}`],
   meansize:()=>[tex`\dfrac{1.96\sigma}{\sqrt n}\le E`,tex`\left(\dfrac{1.96\times ${f(s)}}{${f(e,8)}}\right)^2`]
  }[id]();
  push('Write the margin condition',formula);
  push('Rearrange for n',tex`n \ge ${expr}
n \ge ${f(raw,6)}`);
  push('Round up',tex`\text{Minimum } n = ${Math.max(1,Math.ceil(raw-1e-10))}`,'Use a whole number. Rounding down could exceed the target error.');
 }else if(id==='sample'){
  const two=['between','outside'].includes(mode);
  if(two&&b<=a)throw Error('The upper boundary must exceed the lower boundary.');
  const se=s/sq(n),za=(a-mu)/se,zb=(b-mu)/se;
  push('Distinguish X and X̄',tex`\mu_{\bar X} = \mu = ${f(mu)}
\mathrm{SE} = \dfrac{\sigma}{\sqrt n}
= \dfrac{${f(s)}}{\sqrt{${n}}}
\approx ${f(se,6)}`,'For a normal population the sample mean is normally distributed. For sufficiently large independent samples the central limit theorem gives an approximation.');
  const standardise=(name,value,result)=>tex`z_${name} = \dfrac{${f(value)} - ${signed(mu)}}{${f(se,6)}}
\approx ${f(result,4)}`;
  push(two?'Standardise both boundaries':'Standardise the boundary',standardise('a',a,za)+(two?'\n'+standardise('b',b,zb):''));
  const m=mode==='below'?'below':mode==='between'?'between':mode==='outside'?'outside':'above';
  const p=m==='below'?phi(za):m==='above'?phi(-za):m==='between'?phi(zb)-phi(za):phi(za)+phi(-zb);
  const formula={below:tex`\Phi(z_a)`,above:tex`1-\Phi(z_a)`,between:tex`\Phi(z_b)-\Phi(z_a)`,outside:tex`\Phi(z_a)+1-\Phi(z_b)`}[m];
  push('Read the normal table',tex`P=${formula}
\approx ${f(p,6)}`,'Keep full precision until the final rounding. A printed z-table may give a slightly different rounded value.');
  visual={type:'normal',left:za,right:zb,mode:m};
  if(n<30)warning='For a small sample, the normal result needs a normally distributed population or a justification for the approximation.';
 }else if(id==='samplesize'){
  if(a===mu)throw Error('The boundary must differ from μ.');
  const zz=invPhi(1-prob);
  if((a-mu)*zz<=0)throw Error('The given upper-tail probability is incompatible with the boundary and mean.');
  const raw=(zz*s/(a-mu))**2;
  push('Convert the upper-tail area',tex`P(Z > z) = ${f(prob,8)}
\Phi(z) = ${f(1-prob,8)}
z \approx ${f(zz,6)}`);
  push('Reverse standardisation',tex`z = \dfrac{(a-\mu)\sqrt n}{\sigma}
\sqrt n = \dfrac{z\sigma}{a-\mu}
n = \left(\dfrac{${f(zz,6)}\times ${f(s)}}{${f(a)} - ${signed(mu)}}\right)^2
\approx ${f(raw,5)}`);
  push('Whole-number sample size',tex`n \approx ${Math.max(1,Math.round(raw))}\ \text{(nearest integer)}
n \ge ${Math.ceil(raw)}`,'For an upper-tail probability '+(a>mu?'at most ':'at least ')+f(prob,8)+', use the second line. Exact equality may be impossible for integer n.');
 }else if(id==='meanci'||id==='meantest'){
  const se=s/sq(n),rad=1.96*se;
  if(id==='meantest')push('Write both hypotheses',tex`H_0: \mu = ${f(mu)}
H_1: \mu \ne ${f(mu)}
\alpha = 0.05`,'μ is the true population mean. The sample mean is x̄.');
  push('Find the standard error',tex`\mathrm{SE} = \dfrac{\sigma}{\sqrt n} \quad\text{or}\quad \dfrac{s}{\sqrt n}
= \dfrac{${f(s)}}{\sqrt{${n}}}
\approx ${f(se,7)}`,'Use the population standard deviation if known. For a large sample, you can estimate it using s.');
  push('Find the 95% confidence interval',tex`\bar x \pm 1.96\,\mathrm{SE}
= ${f(x)} \pm 1.96\left(\dfrac{${f(s)}}{\sqrt{${n}}}\right)
\approx ${f(x)} \pm ${f(rad,7)}
${ci(x-rad,x+rad)}`,repeated);
  interval(x,rad,id==='meantest'?mu:null);
  if(id==='meantest'){
   const zz=(x-mu)/se;
   push('Calculate the test statistic',tex`z = \dfrac{\bar x-\mu_0}{\mathrm{SE}}
\approx \dfrac{${f(x)} - ${signed(mu)}}{${f(se,7)}}
\approx ${f(zz,6)}`);
   const p=psteps(zz),reject=Math.abs(zz)>1.9599639845;
   push('Compare and conclude',tex`p \approx ${f(p,6)}
${reject?'Reject H₀.':'Fail to reject H₀.'}`,reject?'There is sufficient evidence at the 5% level that the true mean differs from '+f(mu)+'.':'There is insufficient evidence at the 5% level that the true mean differs from '+f(mu)+'. This is not proof of equality.');
  }
  if(n<30)warning='For small samples this z-method requires a known population standard deviation and a normal population.';
 }else if(id==='pvalue'){psteps(z);}
 else if(id==='reversep'){
  const zz=invPhi(1-prob/2),se=s/sq(n);
  push('Recover |z|',tex`\Phi(|z|) = 1 - \dfrac{${f(prob,8)}}{2}
= ${f(1-prob/2,9)}
|z| \approx ${f(zz,6)}`);
  push('Recover the sample mean',tex`\bar x = \mu \pm |z|\,\mathrm{SE}
\approx ${f(mu)} \pm ${f(zz*se,6)}
${f(mu-zz*se,6)} \text{ or } ${f(mu+zz*se,6)}`,'Choose the sign from the context. The p-value alone does not determine it.');
 }else if(id==='reversemean'||id==='reverseprop'){
  const mid=(lo+hi)/2,rad=(hi-lo)/2;
  push('Find the centre',tex`\dfrac{${f(lo)} + ${signed(hi)}}{2}
= ${f(mid)}`);
  push('Find the half-width',tex`E = \dfrac{${f(hi)} - ${signed(lo)}}{2}
= ${f(rad,7)}`);
  if(id==='reversemean')push('Recover the standard deviation',tex`\mathrm{SE} = \dfrac{E}{1.96}
\sigma = \mathrm{SE}\sqrt n
\approx ${f(rad/1.96*sq(n),6)}`,'If s was used, this recovers the estimated standard deviation.');
  else{
   if(lo<0||hi>1)throw Error('Enter proportion endpoints between 0 and 1.');
   push('Recover the sample size',tex`n = \dfrac{1}{E^2}
\approx ${f(1/rad**2,4)}`,'If the endpoints were rounded, the inferred n is approximate.');
  }
  interval(mid,rad,null,id==='reverseprop');
 }
 return{steps,visual,warning};
}
