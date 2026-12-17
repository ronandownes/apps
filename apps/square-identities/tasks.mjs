export const math=value=>'<span class="math">'+value+'</span>';
const choice=(prompt,answer,others,why,statement='',formulae=true)=>({
  prompt,answer,options:[answer,...others],why,statement,formulae
});

export function reading(t,i){
  const u=t.u, sign=t.sign, n=t.n, op=sign==='+'?'plus':'minus';
  const word=t.r?'the square root of '+t.r:t.a===1?'x':t.a+' x';
  const spoken=word+' '+op+' '+n;
  switch(i%3){
    case 0:return choice('How would you read this aloud?',
      'The quantity '+spoken+', all squared.',
      [word+' '+op+' the square of '+n+'.','Twice the quantity '+spoken+'.',
        'The square of '+word+' '+op+' the square of '+n+'.'],
      'The brackets group two terms. The little 2 tells us to multiply the entire bracket by itself.',t.square,false);
    case 1:return choice('Which product has the same two factors as this square?',t.product,
      [t.base+'('+u+' '+t.other+' '+n+')','2'+t.base,'('+u+'² '+sign+' '+n+'²)'],
      'Both factors must be identical. Keep every sign inside the bracket.',t.square);
    default:return choice('Which number is the exponent outside the bracket?', '2',
      ['1','0','3'],'The exponent tells us that the whole bracket occurs twice as a factor.',t.square);
  }
}
export function identify(t,i){
  const leading=t.first, end=t.last;
  if(i%2===0)return choice('Which is the expanded form?',t.expansion,[
    leading+' + '+end,
    leading+' '+t.sign+' '+t.cross+' + '+end,
    leading+' '+t.other+' '+t.centre+' + '+end],
    'The four partial products give '+math(t.partial)+'. Collect like terms to get '+math(t.expansion)+'.',t.square);
  return choice('What do the two cross-products add up to?',(t.b<0?'−':'')+t.centre,
    ['0',t.products[1],(t.b<0?'':'−')+t.centre],
    'The same product appears twice. '+math(t.products[1]+' '+t.sign+' '+t.cross+' = '+(t.b<0?'−':'')+t.centre)+'.',t.product);
}

export function looking(t,i){
  const x=2, base=t.a*x, correct=(base+t.b)**2, wrong=base**2+t.last;
  if(i%3===0 && !t.r) return choice('A pupil wrote '+math(t.square+' = '+t.first+' + '+t.last)+'. At x = 2, which two values do the left and right sides give, in that order?',
    correct+' and '+wrong,[wrong+' and '+wrong,correct+' and '+correct,wrong+' and '+correct],
    'The left side gives '+math('('+base+' '+t.sign+' '+t.n+')² = '+correct)+'. The right gives '+math(base**2+' + '+t.last+' = '+wrong)+'. One counterexample disproves the claim. The pupil omitted both cross-products.','',false);
  if(i%3===1 || t.r && i%3===0)return choice('Work backwards. Which square gives this result?',
    t.square,['('+t.u+' '+t.other+' '+t.n+')²',t.base+'('+t.u+' '+t.other+' '+t.n+')',
      '('+t.u+' '+t.sign+' '+(t.n+1)+')²'],
    'Multiply out '+math(t.product)+'. Both cross-products are '+math(t.products[1])+', so their sum gives the required middle term.',t.expansion);
  if(t.r)return choice('A pupil claims the square is simply '+(t.r+t.last)+'. What is missing?',t.centre,[t.cross,'−'+t.centre,'0'],
    'Each cross-product is '+math(t.cross)+'. Add both to the whole-number part.',t.square);
  return choice('Why is x = 0 a poor way to spot a missing middle term?',
    'Every term containing x becomes zero.',
    ['Zero cannot replace a variable.','The constant term changes sign.','The two brackets become conjugates.'],
    'At zero both expressions give '+t.last+'. Choose x = 2 and they give different values. Agreement at one value cannot prove an identity.',
    t.square+'   and   '+t.first+' + '+t.last,false);
}

export function problem(t,i){
  if(t.r){
    if(i%2===0)return choice('A square of side '+t.n+' m is extended by '+math(t.u)+' m along both dimensions. How much area is added, in m²?',
      t.r+' + '+t.centre,[t.expansion,t.r+' + '+t.cross,''+t.r],
      'Remove the original square from the new one. The two strips each have area '+math(t.cross)+' m². Their corner has area '+t.r+' m².');
    return choice('A square of side '+math(t.n+' + '+t.u)+' m is cut into two equal rectangles. What is the combined area of the two rectangles, in m²?',
      t.expansion,[t.r+' + '+t.centre,''+(t.last+t.r),t.last+t.r+' + '+t.cross],
      'Cutting preserves total area. Square the original side by writing '+math(t.product)+'. The whole numbers add to '+(t.last+t.r)+'.');
  }
  if(i%2===0){
    const longer=t.b>0;
    const delta=longer?'+':'−';
    return choice('A square garden has side '+math(t.u)+' m. Each side becomes '+t.n+' m '+(longer?'longer':'shorter')+'. '+(longer?'':'Assume '+math(t.u+' > '+t.n)+'. ')+
      'Which expression gives the area '+(longer?'gained':'lost')+' in m²?',
      t.centre+' '+delta+' '+t.last,[t.expansion,t.centre+' '+(longer?'−':'+')+' '+t.last,t.cross+' '+delta+' '+t.last],
      'Find the two areas, then subtract the smaller from the larger. '+math((longer?t.square+' − '+t.first:t.first+' − '+t.square)+' = '+t.centre+' '+delta+' '+t.last)+'. '+(longer?'Count the extra corner once.':'Subtract the corner counted in both strips.'));
  }
  const x=t.n+4, side=t.a*x+t.b;
  return choice('A square floor has area '+side*side+' m². Its side is '+math(t.a===1?'x':t.u)+' '+t.sign+' '+t.n+' metres. Find x.',
    ''+x,[''+(x+1),''+(x-1),''+(x+3)],
    'The side must be positive, so take the positive square root to get '+side+' m. '+math(t.u+' = '+side+' '+t.other+' '+t.n+' = '+(t.a*x))+'. '+(t.a>1?'Divide by '+t.a+'. ':'')+'Check by squaring the original side with x = '+x+'.');
}

export function gridTask(t,index){
  const row=Math.floor(index/2), col=index%2;
  const pair=t.factors;
  const correct=t.products[index];
  const options=[...new Set([correct,t.first,t.products[1],''+t.last,(t.b<0?'':'−')+t.cross,'−'+t.last,t.centre,'0'])];
  return choice('What goes in the outlined cell?',correct,options.slice(1,4),
      math('('+pair[row]+') × ('+pair[col]+') = '+correct)+'.');
}

// Verify the same problem from a second viewpoint, before changing examples.
export function checkProblem(t,i){
  const original=problem(t,i).prompt;
  const heading='<p class="muted">'+original+'</p>';
  if(t.r){
    if(i%2===0)return choice(heading+'Check by adding back the original area. Which total should you get?',
      t.expansion,[t.r+' + '+t.centre,''+t.last,t.last+' + '+t.cross],
      'The original area is '+t.last+' m². Add this to the two strips and corner to recover '+math(t.expansion)+' m².');
    return choice(heading+'A different pupil takes half the original area and doubles it. Why does that calculation work?',
      'The two rectangles have equal areas and cover the square.',
      ['Cutting a square doubles the total area.','A rectangle always has half the area of a square.','The two rectangles are both squares.'],
      'The cut neither adds nor removes any area. Each rectangle covers half the original square.','',false);
  }
  if(i%2===0){
    const x=t.n+2, before=t.a*x, after=before+t.b;
    const change=Math.abs(after*after-before*before);
    return choice(heading+'Test your expression at x = '+x+'. Find both areas directly. By how many square metres did the area change?',
      ''+change,[''+(2*before*t.n),''+(t.n*t.n),''+(change+1)],
      'The side changes from '+before+' m to '+after+' m. Subtract the smaller square from the larger. '+
      math(Math.max(before,after)+'² − '+Math.min(before,after)+'² = '+change)+'. This agrees with '+
      math(t.centre+' '+(t.b>0?'+':'−')+' '+t.last)+' at x = '+x+'. One check is evidence. The expansion explains why it works for every valid length.');
  }
  const x=t.n+4,side=t.a*x+t.b,negative=(-side-t.b)/t.a;
  const extra=negative<0?'negative':negative===0?'zero':'positive';
  return choice(heading+'Someone also tried a side of −'+side+' m. Why must we rule it out?',
    'A physical side length must be positive.',
    ['Squaring a negative number gives a negative area.','The equation has only one algebraic solution.','The value of x must always be '+extra+'.'],
    'Both '+side+' and −'+side+' square to '+side*side+'. Only the positive length makes sense. Substituting x = '+x+' gives a side of '+side+' m.','',false);
}
