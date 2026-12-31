'use strict';
// Each frame is a snapshot. A block's array index gives its place, its stored
// value gives the colour of the column that made it. Exchanges conserve value.
const operations = {
  add:      {label:'Addition', symbol:'+', example:[398,47]},
  subtract: {label:'Subtraction', symbol:'−', example:[502,178]},
  multiply: {label:'Multiplication', symbol:'×', example:[23,14]}
};
function resultOf(op,a,b) {
  return op==='add' ? a+b : op==='subtract' ? a-b : a*b;
}
const countName = (n,k) => n+' '+(n===1 ? singular[k] : names[k].toLowerCase());
const signed = n => (n<0 ? '−' : '')+fmt(Math.abs(n));
const totalOf = piles => piles.reduce((sum,pile,k) => sum+pile.length*10**k,0);
function calculation(op,a,b) {
  if (!Object.hasOwn(operations,op) || ![a,b].every(n => Number.isInteger(n) && n>=0 && n<=maximum))
    throw new RangeError('Choose two whole numbers from 0 to 9,999.');
  const result = resultOf(op,a,b);
  if (result>maximum) throw new RangeError('This board has four places. Choose smaller numbers so the result fits.');
  const frames = [], partials = [];
  let piles = initial(a), lower = op==='multiply' ? null : initial(b);
  let reversed = false, combined = false;
  const copy = stacks => stacks.map(p => p.slice());
  function save(kind,line,note,k=-1,amount=0,matched=null) {
    frames.push({kind,line,note,k,amount,reversed,combined,partials:[...partials],
      piles:copy(piles),lower:lower && copy(lower),matched});
  }
  function carry(k) {
    const quantity = piles[k].length;
    if (quantity<10) return;
    const groups = Math.floor(quantity/10), left = quantity%10;
    if (op==='add') {
      save('bundle',countName(10,k)+' = '+countName(1,k+1),
        'Ten blocks fit together. How many '+names[k].toLowerCase()+' will stay behind?',k,10);
    }
    piles[k].splice(left);
    piles[k+1].push(...Array(groups).fill(k));
    save('carry',countName(quantity,k)+' = '+countName(groups,k+1)+(left ? ' + '+countName(left,k) : ''),
      'Move '+countName(groups,k+1)+' left. '+(left ? 'Keep '+countName(left,k)+'.' : 'Write 0 in '+names[k].toLowerCase()+'.'),k+1,groups);
  }
  const problem = fmt(a)+' '+operations[op].symbol+' '+fmt(b);
  save('start',problem+' = ?',
    op==='add' ? 'Put the two sets together. Which columns will have ten or more blocks?' :
    op==='subtract' ? 'Take the lower set away from the top set. Which blocks can you match?' :
    'The blocks show the first number. How could you split the second number into place values?');

  if (op==='add') {
    // Let every column overflow before a single exchange is made.
    lower.forEach((blocks,k)=>piles[k].push(...blocks));
    lower=null;
    const first=piles.findIndex(p=>p.length>=10);
    const amounts=descending.filter(k=>piles[k].length).map(k=>countName(piles[k].length,k));
    save('join',amounts.join(' + ') || '0 units',first<0 ?
      'Each column has fewer than ten blocks. Read the total.' :
      'Start with the '+names[first].toLowerCase()+'. Can you pick out a group of ten?',first);
    for (let k=0;k<3;k++) carry(k);
  } else if (op==='subtract') {
    if (result<0) {
      reversed = true;
      [piles,lower]=[lower,piles];
      save('reverse',problem+' = −('+fmt(b)+' − '+fmt(a)+')',
        'Find the gap from the smaller number to the larger one. The final answer will be negative.');
    }
    // Remove the same value from each row. When no pair remains, exchange
    // down to the lowest unmatched place, then match the newly made shapes.
    while (totalOf(lower)>0) {
      const top=totalOf(piles), bottom=totalOf(lower);
      const matched=piles.map((stack,k)=>{
        const n=Math.min(stack.length,lower[k].length);
        lower[k].splice(lower[k].length-n);
        return stack.splice(stack.length-n);
      });
      const removed=totalOf(matched);
      if (removed) {
        const remain=totalOf(lower);
        const work=fmt(top)+' − '+fmt(bottom);
        save('match',remain ? work+' = '+fmt(top-removed)+' − '+fmt(remain) : work+' = ?',
          remain ? 'Remove '+fmt(removed)+' from both sets. We still need to take away '+fmt(remain)+'.' :
          'Every lower block has a match. Count the blocks left without a line through them.',-1,removed,matched);
      }
      const k=lower.findIndex(p=>p.length);
      if (k<0) break;
      let j=k+1;
      while (j<4 && !piles[j].length) j++;
      if (j===4) throw new Error('No block available for exchange');
      while (j>k) {
        piles[j].pop();
        piles[j-1].push(...Array(10).fill(j));
        save('split',countName(1,j)+' = '+countName(10,j-1),
          'Split one '+singular[j]+' in the top set. Its total is still '+fmt(totalOf(piles))+'.',j-1,10);
        j--;
      }
    }
    lower=null;
  } else {
    const parts = digits(b).map((d,j) => d*10**j).filter(Boolean);
    if (!a || !b) {
      piles = initial(0);
      save('zero',problem+' = 0',b===0 ? 'Zero groups leave no blocks.' : 'Each group contains zero blocks.');
    } else {
      if (parts.length>1) save('partition',fmt(b)+' = '+parts.slice().reverse().map(fmt).join(' + '),
        'Multiply by each part separately. Start with '+fmt(parts[0])+'.');
      for (const [j,m] of digits(b).entries()) {
        if (!m) continue;
        const factor = m*10**j;
        piles = initial(0);
        for (const [i,d] of digits(a).entries()) {
          if (!d) continue;
          const k = i+j, count = m*d, carried = piles[k].length;
          piles[k].push(...Array(count).fill(k));
          const line = fmt(d*10**i)+' × '+fmt(factor)+' = '+countName(count,k);
          const note = carried ? 'Include the carried blocks. '+countName(count,k)+' + '+countName(carried,k)+' = '+countName(count+carried,k)+'.' :
            j ? (m>1 ? 'First multiply by '+m+', then by '+fmt(10**j)+'. ' : 'Multiply by '+fmt(factor)+'. ')+
              'Move the blocks '+j+' place'+(j===1 ? '' : 's')+' left.' :
            'Make '+m+' equal '+(m===1 ? 'group' : 'groups')+' of '+countName(d,i)+'.';
          save('groups',line,note,k,count);
          carry(k);
        }
        // A carry may land on a zero digit above the last group.
        for (let k=0;k<3;k++) carry(k);
        if (parts.length>1) {
          const product = totalOf(piles);
          partials.push(product);
          save('partial',fmt(a)+' × '+fmt(factor)+' = '+fmt(product),
            partials.length<parts.length ? 'Keep this partial product. Next multiply by '+fmt(parts[partials.length])+'.' :
            'All the partial products are ready. Which columns will need a carry when you add them?');
        }
      }
      if (partials.length>1) {
        piles = initial(0);
        for (const p of partials) initial(p).forEach((stack,k) => piles[k].push(...stack));
        combined = true;
        save('combine',partials.map(fmt).join(' + '),'Combine the partial products, matching units with units and tens with tens.');
        for (let k=0;k<3;k++) carry(k);
      }
    }
  }
  reversed = false;
  const note = result<0 ? 'The blocks show a gap of '+fmt(-result)+'. The answer is that far below zero.' :
    op==='add' ? 'Check by subtracting. '+fmt(result)+' − '+fmt(b)+' = '+fmt(a)+'.' :
    op==='subtract' ? 'Check by adding back. '+fmt(result)+' + '+fmt(b)+' = '+fmt(a)+'.' :
    'Check by swapping the factors. '+fmt(b)+' × '+fmt(a)+' = '+fmt(result)+'.';
  save('result',problem+' = '+signed(result),note);
  return {op,a,b,result,frames,index:0};
}
function randomPair(op,random=Math.random) {
  const pick = (min,max) => min+Math.floor(random()*(max-min+1));
  if (op==='multiply') {
    const a=pick(12,99);
    return [a,pick(2,Math.floor(Math.min(99,maximum/a)))];
  }
  if (op==='add') {
    const a=pick(12,8999);
    return [a,pick(2,Math.min(999,maximum-a))];
  }
  const a=pick(20,9999);
  return [a,pick(1,a-1)];
}
