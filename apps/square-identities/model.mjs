// The coefficient of x is 1 for the sum and difference families.
// With a surd, u = √r and the first product is the number r.
const timesX=n=>(n===1?'':n)+'x';
export const withSign=n=>n<0?'−':'+' ;
const signed=n=>n<0?'−'+(-n):String(n);
const pick=xs=>xs[Math.floor(Math.random()*xs.length)];
export const initial={
  sum:[1,3],difference:[1,-3],coefficient:[2,-3],surd:[1,3,2]
};
export function example(kind,last) {
  if(!last)return terms(...initial[kind]);
  let next;
  do {
    const n=pick([2,3,4,5,6,7,8,9]);
    if(kind==='coefficient')next=terms(pick([2,3,4,5]),pick([-1,1])*n);
    else if(kind==='surd')next=terms(1,n,pick([2,3,5,6,7]));
    else next=terms(1,kind==='difference'?-n:n);
  } while(next.square===last.square);
  return next;
}
export function terms(a,b,r=0) {
  const sign=withSign(b), n=Math.abs(b), v=signed(b);
  const u=r?'√'+r:timesX(a), first=r?String(r):timesX(a*a)+'²';
  const unit=r?u:'x', mid=a*n, midText=k=>(k===1?'':k)+unit;
  const last=n*n, cross=midText(mid), centre=midText(2*mid);
  const base='('+u+' '+sign+' '+n+')';
  const square=base+'²', product=base+base;
  const expansion=r?(r+last)+' + '+centre:first+' '+sign+' '+centre+' + '+last;
  const partial=first+' '+sign+' '+cross+' '+sign+' '+cross+' + '+last;
  return {a,b,r,n,u,v,sign,first,last,unit,mid,cross,centre,base,square,product,partial,expansion,
    other:sign==='+'?'−':'+',
    products:[first,(b<0?'−':'')+cross,(b<0?'−':'')+cross,String(last)],
    factors:[u,v],
    coefficient:r||a*a};
}
export function worked(t,refined=false){
  const firstStep=['Write the whole bracket twice, keeping the sign in each copy.',t.product];
  const lastStep=['Collect like terms.'+(t.r?' Add the two whole numbers as well.':''),t.expansion];
  if(refined)return [
    ['Use the identity for a square.', '(a '+t.sign+' b)² = a² '+t.sign+' 2ab + b²'],
    ['Double the product of the two terms. Each end term is a square.',
      '('+t.u+')² '+t.sign+' 2('+t.u+')('+t.n+') + '+t.n+'²'],
    lastStep
  ];
  return [firstStep,
    ['Multiply each term in the first bracket by each term in the second.',
      t.u+t.base+' '+t.sign+' '+t.n+t.base],
    ['Write the four products.'+(t.b<0?' The last one is positive because both factors are negative.':''),t.partial],
    ['Combine the two equal cross-products.',t.products[1]+' '+t.sign+' '+t.cross+' = '+(t.b<0?'−':'')+t.centre],
    lastStep];
}
export function checkEntries(t,refined,values,sign){
  const required=refined?[t.r?t.r+t.last:t.coefficient,2*t.mid,...(t.r?[]:[t.last])]:
    [t.coefficient,t.mid,t.mid,t.last];
  const correct=required.map((x,i)=>/^\d+$/.test(values[i])&&+values[i]===x);
  const why=refined?[
    t.r?'The two whole numbers are '+t.r+' and '+t.last+'. Add them.':'Square the coefficient of x as well as x.',
    'There are two cross-products. Double '+t.a+' × '+t.n+'.',
    'Square '+t.n+' to get the constant.'
  ]:['Find '+t.u+' × '+t.u+'.','Multiply the first term by '+t.n+'.',
     'The two cross-products have equal coefficients.','Find '+t.n+' × '+t.n+'.'];
  const rightSign=sign===t.sign;
  const ok=correct.every(Boolean)&&rightSign;
  return {ok, correct, rightSign, message:ok?'':!rightSign?'Both cross-products have the sign of the second term.':why[correct.indexOf(false)]};
}
export function mix(xs){
  const copy=xs.slice();
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}
