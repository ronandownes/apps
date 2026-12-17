// References only: Text & Tests 5 (Higher Level), 2018, Chapter 10.
// Numeric inputs are facts needed to calculate independently; no book pages or question text.
const rows=[];
const add=(ref,id,values,mode='',note='')=>rows.push({ref,id,values,mode,note});
const prop=(ref,k,n,id='maxci',note='')=>add(ref,id,{k,n},'',note);
const ps=(ref,p0,e)=>add(ref,'propsize',{p0,e});
const pt=(ref,k,n,p0,mode='sample',note='')=>add(ref,'proptest',{k,n,p0},mode,note);
const ci=(ref,x,s,n,note='')=>add(ref,'meanci',{x,s,n},'',note);
const sz=(ref,s,e)=>add(ref,'meansize',{s,e});
const mt=(ref,x,mu,s,n,note='')=>add(ref,'meantest',{x,mu,s,n},'',note);
const dist=(ref,mu,s,n,a,mode,b=0,note='')=>add(ref,'sample',{mu,s,n,a,b},mode,note);
const ds=(ref,mu,s,a,prob)=>add(ref,'samplesize',{mu,s,a,prob});
const pv=(ref,z,note='')=>add(ref,'pvalue',{z},'',note);
const explain=(ref,note)=>add(ref,'explain',{},'',note);
const S=(q)=>'10.1 Q'+q, T=q=>'10.2 Q'+q, U=q=>'10.3 Q'+q, V=q=>'10.4 Q'+q, W=q=>'10.5 Q'+q;
prop(S(1),150,500,'maxci',String.raw`Round $E$ to two decimal places to get $0.04$. Keep full precision until the requested rounding step.`);
prop(S(2),136,400);prop(S(3),3600,10000);prop(S(4),45,150);
prop(S(5),23,80,'maxci',String.raw`Use the complement. $$80-57=23$$`);
for(const [part,e] of [['i',.05],['ii',.03],['iii',.015]])add(S('6 ('+part+')'),'size',{e});
prop(S(7),84,200);prop(S(8),45,300,'maxci',String.raw`In part (iii), the expected number of intervals containing the population proportion is $$200\times 0.95=190$$`);
prop(S(9),45,300,'propci');prop(S(10),72,200,'propci');prop(S(11),75,235,'propci','The exercise assumes a random sample. One estate alone could introduce selection bias.');
prop(S(12),12,50,'propci','Give the two endpoints to 3 decimal places.');
prop(S(13),136,400,'propci');prop(S('14 (i)'),88,120,'propci');prop(S('14 (ii)'),74,88,'propci',String.raw`Use the $88$ fiction books as the denominator. The full collection contains $120$ books.`);
prop(S('15 (i–ii)'),136,400,'propci');ps(S('15 (iii)'),.34,.02);prop(S(16),324,1200,'propci');
pt(T(1),357,1000,.4);pt(T(2),267,500,.5,'null');pt(T(3),52,240,1/6,'null',String.raw`For a fair die, $P(\text{six})=\dfrac{1}{6}$.`);
pt(T(4),15,200,.12);pt(T(5),11,82,.2);
explain(T(6),String.raw`Find the sample proportion.
$$\hat p=\dfrac{208}{312}$$
$$\hat p\approx 0.6667$$
Estimate the standard error.
$$\mathrm{SE}=\sqrt{\dfrac{\hat p(1-\hat p)}{312}}$$
$$\mathrm{SE}\approx 0.02669$$
Use the unrounded values to find the $95\%$ interval.
$$\hat p\pm 1.96\,\mathrm{SE}$$
$$(0.6144,\ 0.7190)$$
The lower endpoint exceeds $0.60$. This supports the claim of at least $60\%$. A two-sided test of $H_0\colon p=0.60$ asks a different question.`);
prop(T('7 (i)'),267,500,'propci');pt(T('7 (ii)'),267,500,.5,'null',String.raw`The usual null hypothesis is that the coin is fair, $H_0\colon p=0.5$. The alternative is that it is biased. The exercise reverses this wording. A non-significant result cannot prove fairness.`);
ps(T('8 (i)'),.36,.02);ps(T('8 (ii)'),.36,.03);
explain(U(1),String.raw`(i) Sampling distribution.
(ii) Decrease.
(iii) $\mu$.
(iv) $\dfrac{\sigma}{\sqrt{n}}$ for independent draws.`);
explain(U(2),String.raw`Curve A shows the distribution of sample means. Its centre is unchanged and its spread is smaller. For independent draws,
$$\mathrm{SE}=\dfrac{\sigma}{\sqrt n}$$`);
explain(U(3),String.raw`For $36$ independent observations, the central limit theorem suggests an approximately normal distribution of sample means.
$$\mu_{\bar X}=12$$
$$\mathrm{SE}=\dfrac{2}{\sqrt{36}}$$
$$\mathrm{SE}=\dfrac{1}{3}$$`);
explain(U(4),String.raw`Find the mean of each pair.
$$(4,6)\to 5\qquad (4,8)\to 6$$
$$(4,10)\to 7\qquad (6,8)\to 7$$
$$(6,10)\to 8\qquad (8,10)\to 9$$
Average the six sample means.
$$\mu_{\bar X}=\dfrac{5+6+7+7+8+9}{6}$$
$$\mu_{\bar X}=7$$
Compare this with the population mean.
$$\mu=\dfrac{4+6+8+10}{4}$$
$$\mu=7$$`);
explain(U(5),'A is positively skewed (long right tail). B is approximately normal. For independent samples of size 40, the central limit theorem supports this approximation, provided the population has finite variance.');
dist(U(6),12,3,36,13,'above');dist(U(7),60,4,15,58,'below',0,String.raw`The population is normal, so the sampling distribution is normal even at $n=15$.`);
dist(U('8 (i)'),176,11,80,177,'above');dist(U('8 (ii)'),176,11,80,174.8,'below');dist(U('9 (i), (ii)(a)'),4.2,1.8,36,4.8,'above');dist(U('9 (ii)(b)'),4.2,1.8,36,4.1,'between',4.5);
dist(U(10),5.8,1.2,900,5.85,'below');dist(U(11),96,6,144,97,'above',0,String.raw`Use months. Multiply the tail probability by $40$ to get an expected count of about $0.91$, or about one sample.`);
dist(U(12),200,10,10,198,'outside',205,'The underlying population is normal.');
explain(U(13),String.raw`$$C=\mu=80$$
$$D=\mu+2\sigma$$
$$D=80+16$$
$$D=96$$
$$E=\mu-\dfrac{\sigma}{\sqrt n}$$
$$E=80-\dfrac{8}{6}$$
$$E\approx 78.67$$`);
ds(U(14),75,9,73,.8708);
ci(V(1),63,12,800);ci(V(2),284,42,280);ci(V('3 (i)'),227,7.5,70);explain(V('3 (ii)'),String.raw`The sample mean and standard deviation alone do not determine the probability for an individual. Assume individual weights are normally distributed and use the sample estimates. In individual standard deviations the half-width is
$$a=\dfrac{1.96}{\sqrt{70}}$$
$$a\approx 0.2343$$
For the two tails together,
$$P(|Z|>a)=2[1-\Phi(a)]$$
$$P(|Z|>a)\approx 0.8148$$`);
ci(V(4),62.7,9.2,100);ci(V(5),5.12,.04,12,String.raw`The population is normal with known $\sigma$. Give endpoints to three significant figures.`);
ci(V(6),280,105,400);ci(V(7),29.2,1.47,180,'The large independent sample makes the central limit theorem useful; individual lengths need not be normally distributed.');
ci(V('8 (i–iii)'),.932,.1,64);ci(V('8 (iv–v)'),.932,.1,100,String.raw`With the mean and standard deviation held fixed, a larger $n$ reduces the standard error and narrows the interval.`);
ci(V('9 (i)'),4.6,2.5,240);sz(V('9 (ii)'),2.5,.2);ci(V('10 (i)'),748,3.6,150);sz(V('10 (ii)'),3.6,1.5);ci(V('11 (i)'),69,4,80);sz(V('11 (ii)'),4,1.5);
dist(V('12 (i)'),48.6,8.5,50,49,'below');ci(V('12 (ii)'),48.6,8.5,50,String.raw`The centre is the known population mean $\mu$. These are the central $95\%$ limits for sample means. We already know $\mu$.`);sz(V('12 (iii)'),8.5,2);
add(V(13),'reversemean',{lo:54.09,hi:60.71,n:80});
mt(W(1),52.4,50,14.3,100);mt(W(2),68,70,6,64);mt(W(3),48.4,45,18,100);mt(W(4),211.5,210,6,100);mt(W(5),269,258,45,64,String.raw`Compare mean lifespans. A test alone cannot establish cause and effect.`);mt(W(6),144/40,3.8,.6,40,String.raw`Find the sample mean.
$$\bar x=\dfrac{144}{40}$$
$$\bar x=3.6$$`);mt(W(7),46.5,48.7,9.5,120);
[1.73,-1.91,-1.65,-2.06].forEach((z,i)=>pv(W('8 ('+['i','ii','iii','iv'][i]+')'),z));
mt(W(9),86.5,85,12,200);mt(W(10),68.5,70,6,36);mt(W(11),12.3,12,1.2,36);mt(W(12),423,420,12,100);mt(W(13),5.008,5,.072,400);
// Revision exercise references: no copied question text.
const C=q=>'Revision Core Q'+q, A=q=>'Revision Advanced Q'+q, X=q=>'Revision Extended Q'+q;
dist(C(1),25,Math.sqrt(5),50,24.5,'between',25.5);
explain(C(2),String.raw`The mean of the sampling distribution is $2.85$. State how the sample is drawn.
For independent draws with replacement,
$$\mathrm{SE}=\dfrac{0.07}{\sqrt{20}}$$
$$\mathrm{SE}\approx 0.01565$$
For a random sample without replacement from $80$, apply the finite population correction.
$$\sqrt{\dfrac{80-20}{80-1}}\approx 0.8715$$
$$\mathrm{SE}\approx 0.01364$$`);
ci(C(3),26.2,5.15,32);ci(C(4),266,20,40);prop(C(5),90,150,'propci');prop(C(6),55,100,'propci');mt(C(7),179,176,11,60);mt(C(8),461.2,460.3,3.2,60);dist(C(9),96,6,36,98,'above',0,String.raw`Find the expected number of samples.
$$40\times 0.02275=0.91$$
That is about one sample.`);
pv(C(10),1.6,String.raw`At the $5\%$ level, reject in either tail.
$$z<-1.96\quad\text{or}\quad z>1.96$$
Each rejection region has area about $2.5\%$. The p-value diagram shows the tails beyond the observed distance from zero.`);
prop(C(11),170,250);
ds(A(1),74,6,72,.854);dist(A('2 (i)'),12.1,.4,1,12,'below',0,'This is an individual observation from a normal population.');dist(A('2 (ii)'),12.1,.4,4,12,'above');dist(A('2 (iii)'),12.1,.4,100,12,'between',12.1,'If the population is not normal, the CLT still supports approximation for independent observations with finite variance.');
ci(A(3),31.4,2.4,36);
explain(A(4),String.raw`Random sampling helps reduce selection bias. A sample size of $30$ alone cannot guarantee a representative sample.
Use the claimed proportion $p=0.20$ for planning.
$$E=1.96\sqrt{\dfrac{0.2\times 0.8}{30}}$$
$$E\approx 0.1431$$
The approximate range for the sample proportion is
$$(0.0569,\ 0.3431)$$
A confidence interval for the population proportion needs an observed sample proportion.`);
ci(A(5),13.52,2.23,150,'Give the requested decimal places.');mt(A(6),1.05,1.2,.5,100);pt(A(7),50,72,.8,'max');mt(A(8),24.5,25,1.5,50,'The p-value is the smallest significance level at which the null would be rejected (using the chosen test).');
dist(A(9),68,3,25,67.5,'below',0,String.raw`Find the expected count.
$$80\times\Phi(-0.8333)\approx 16.2$$
Expect about $16$ samples.`);prop(A(10),527,2000);pt(A(11),234,1111,.23,'max');pt(A(12),64,400,.2,'sample','Use the specified margin method; the max-margin approximation gives a different result near the decision boundary.');pt(A(13),134,180,.7);pt(A(14),274,2500,.1,'sample');
mt(X(1),505,500,18,36);prop(X(2),28,80,'propci');add(X(3),'reversemean',{lo:79.93,hi:82.87,n:400});
dist(X('4 (i) below'),500,20,1,475,'below');dist(X('4 (i) above'),500,20,1,530,'above');mt(X('4 (ii–iv)'),495,500,20,40);
explain(X('5 (a)'),String.raw`For independent observations,
$$\mu_{\bar X}=\mu$$
$$\mathrm{SE}=\dfrac{\sigma}{\sqrt n}$$
If the population is normal, $\bar X$ is normal for any $n$. For a population with finite variance, the central limit theorem gives an approximately normal distribution of $\bar X$ for sufficiently large $n$.`);
dist(X('5 (b)(i)'),37,8.5,100,37.5,'above');ds(X('5 (b)(ii)'),37,8.5,37.5,.06);
explain(X('6 (i–ii)'),String.raw`$$P(X>Q_1)=0.75$$
For six independent draws, let $Y$ count the observations above $Q_1$.
$$P(Y=4)=\binom{6}{4}(0.75)^4(0.25)^2$$
$$P(Y=4)\approx 0.29663$$`);
dist(X('6 (iii–iv)'),22.05,10.64,200,23,'above',0,String.raw`Multiply the tail probability by $1000$ to estimate how many sample means exceed $23$.`);
dist(X('7 (i)'),3.05,.08,1,3.11,'below');dist(X('7 (ii)'),3.05,.08,1,3,'between',3.15);explain(X('7 (iii)'),String.raw`The empirical rule places about $95\%$ of observations within two standard deviations of the mean. About $2.5\%$ lie below the lower boundary.
$$\mu-2\sigma=3.05-2(0.08)$$
$$\mu-2\sigma=2.89\ \mathrm{kg}$$`);dist(X('7 (iv)'),3.05,.08,6,3,'between',3.15);
dist(X('8 (a)(i)'),65,60,1,185,'above');dist(X('8 (a)(ii)'),65,60,1,50,'between',125);dist(X('8 (a)(iii)'),65,60,90,70,'below');explain(X('8 (b)'),'A normal model for time puts a substantial area below zero (impossible times). The distribution may be strongly right-skewed. The CLT can still justify an approximate normal model for a mean of 90 independent observations with finite variance.');
dist(X('9 (i)'),60,15,1,45,'below');dist(X('9 (ii)'),60,15,50,58,'below');explain(X('9 (iii)'),String.raw`Find the proportion of small eggs.
$$\Phi(-1)\approx 0.1587$$
Split the remaining proportion equally. The cumulative probability at the dividing mass is
$$0.1587+\dfrac{0.8413}{2}=0.57935$$
Read the normal table.
$$z\approx 0.20$$
Convert to grams.
$$x\approx 60+0.20(15)$$
$$x\approx 63\ \mathrm{g}$$`);
prop(X('10 (i–ii) Cork'),352,400);prop(X('10 Dublin'),810,1000);explain(X('10 comparison'),String.raw`Use the textbook maximum margin of error.
Cork
$$0.88\pm 0.05$$
$$(0.83,\ 0.93)$$
Dublin
$$0.81\pm 0.03162$$
$$(0.7784,\ 0.8416)$$
Comparing each estimate with the other interval is an informal check. Follow the method requested in the exam.
Extension beyond the syllabus. A two-sample test for independent proportions uses a pooled estimate under the null hypothesis of equal proportions.
$$\hat p=\dfrac{352+810}{400+1000}$$
$$\hat p=0.83$$
$$\mathrm{SE}\approx 0.02222$$
$$z\approx\dfrac{0.88-0.81}{0.02222}$$
$$z\approx 3.15$$
This gives evidence of a difference.`);
mt('LC 2015 P2 Q2 (a–c)',90.45,94,20.73,100,'Original Paper 2, Q2. Compute the interval for spending, test the claim, then interpret the two-tailed p-value in context.');
export const presets=rows;
export const groupFor=ref=>ref.startsWith('LC ')?'Leaving Cert':ref.startsWith('Revision Core')?'Revision · Core':ref.startsWith('Revision Advanced')?'Revision · Advanced':ref.startsWith('Revision Extended')?'Revision · Extended':ref.slice(0,4);
prop('LC 2022 P2 Q5 (a)(i–ii)',135,400,'maxci','Give decimal endpoints to 4 decimal places.');
prop('LC 2022 P2 Q5 (a)(iii)',135,400,'propci','Give decimal endpoints to 4 decimal places. Compare with the maximum-radius interval.');
mt('LC 2022 P2 Q5 (b)',22.16,20.79,8.12,500);
explain('LC 2026 P2 Q2 (a)',String.raw`The reported margin of error is $3.4\%$, rounded to one decimal place. In decimal form,
$$0.0335\le E<0.0345$$
Choose $E=0.034$ to find one possible sample size.
$$\dfrac{1}{\sqrt n}=0.034$$
$$\sqrt n=\dfrac{1}{0.034}$$
$$n=\dfrac{1}{(0.034)^2}$$
$$n\approx 865.052$$
Try $n=865$. Check the percentage margin.
$$\dfrac{100}{\sqrt{865}}\%\approx 3.4001\%$$
This rounds to $3.4\%$, so $865$ is one possible sample size. Other whole numbers also work.`);
ci('LC 2026 P2 Q2 (b)(i)',45.4,3.1,80,'Report the interval endpoints in minutes to 1 decimal place.');
mt('LC 2026 P2 Q2 (b)(ii)',45.4,44,3.1,80,String.raw`Use the unrounded interval from part (b)(i). Check whether it contains $44$ minutes.`);
explain('LC 2026 P2 Q2 (c)',String.raw`Compare each p-value with $0.05$.
$$0.046<0.05$$
$$0.0002<0.05$$
Reject both null hypotheses at the $5\%$ level. The smaller p-value, $0.0002$, gives stronger evidence against its null hypothesis. A p-value does not tell us the probability that $H_0$ is true.`);
explain('LC 2025 P2 Q10 (a)(i)',String.raw`Use $\mu=400$ and $\sigma=60$. The empirical rule gives the following approximate percentages.
$$68\%\quad 340\le X\le 460$$
$$95\%\quad 280\le X\le 520$$
$$99.7\%\quad 220\le X\le 580$$`);
dist('LC 2025 P2 Q10 (a)(ii)',400,60,1,420,'above',0,String.raw`The normal model applies to individual scores here. Round to two decimal places.`);
ci('LC 2025 P2 Q10 (b)',387,66.2,2161,String.raw`For country X, round both endpoints to one decimal place.`);
mt('LC 2025 P2 Q10 (c)',403,400,70.6,2724,String.raw`For country Y, round $z$ to two decimal places and use that value in the printed table for part (c)(ii).`);
