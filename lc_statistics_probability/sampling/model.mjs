// One reproducible batch. Symmetric normal pairs give an exact centre.
// Rescale once so the population SD of these 100,000 individual fills is 10 ml.
export function makeBatch(){
  let seed=3391, sum2=0;
  const uniform=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)+0.5)/4294967296;
  const batch=new Float64Array(100000);
  for(let i=0;i<batch.length;i+=2){
    const z=Math.sqrt(-2*Math.log(uniform()))*Math.cos(2*Math.PI*uniform());
    batch[i]=z; batch[i+1]=-z; sum2+=2*z*z;
  }
  const scale=10/Math.sqrt(sum2/batch.length);
  return batch.map(x=>500+scale*x);
}
// Partial Fisher–Yates. Each sample begins with the entire batch.
export function makeSampler(batch,random=Math.random){
  const indices=Uint32Array.from(batch,(_,i)=>i);
  return function sample(n){
    if(!Number.isInteger(n)||n<1||n>batch.length) throw RangeError('Invalid sample size');
    let total=0;
    for(let i=0;i<n;i++){
      const j=i+Math.floor(random()*(batch.length-i));
      const t=indices[i];indices[i]=indices[j];indices[j]=t;
      total+=batch[indices[i]];
    }
    return total/n;
  };
}
export function interval(mean,n,sd=10){
  const se=sd/Math.sqrt(n),margin=1.96*se;
  return {mean,se,margin,low:mean-margin,high:mean+margin,hit:Math.abs(mean-500)<=margin+1e-12};
}
export function poll(yes,n){
  const p=yes/n,approx=1/Math.sqrt(n),se=Math.sqrt(p*(1-p)/n);
  return {p,approx,se,z:1.96*se};
}
export const empirical=[0.15,2.35,13.5,34,34,13.5,2.35,0.15];
export const percentBetween=(lo,hi)=>empirical.slice(4+lo,4+hi).reduce((a,b)=>a+b,0);
