'use strict';
// Level 0 is the short formative check. Each item retains the skill that a
// learner can practise next, even when it appears in the mixed check.
const bands = {
  place:['AfL','Read blocks','Digit value','Exchange','Algebra'],
  add:['AfL','Facts','Columns','Carrying','Problems'],
  subtract:['AfL','Facts','Columns','Exchanges','Problems'],
  multiply:['AfL','Facts','Groups','Products','Problems']
};
function quizSet(topic,level,random=Math.random) {
  const pick = (a,b) => a+Math.floor(random()*(b-a+1));
  const nz = () => pick(1,9);
  const number = n => fmt(n);
  function item(skill,question,display,answer,hint,working,extra={}) {
    return {skill,question,display,answer,hint,working,...extra};
  }
  function options(correct,a,b) {
    const choices = [a,b];
    choices.splice(pick(0,2),0,correct);
    return choices;
  }
  function read(i) {
    const n = [10*pick(1,6)+nz(),100*nz()+10*nz(),100*nz()+nz(),
      1000*pick(1,5)+10*nz()+nz(),1000*pick(1,5)+100*nz()+nz(),1000*pick(2,7)+100*nz()+10*nz()+nz()][i];
    const parts = digits(n);
    const sum = descending.filter(k=>parts[k]).map(k=>number(parts[k]*10**k)).join(' + ');
    return item(1,'What number do the blocks show?','',n,
      'Read from thousands to units. Write a zero for each empty place between digits.',
      sum+' = '+number(n),{blocks:n, mistake:[parts.reduce((s,d)=>s+d,0),'You counted individual blocks. A row is worth ten and a square is worth one hundred.']});
  }
  function digitValue(i) {
    const k = [1,2,3,2,1,3][i], count = nz(), place = 10**k;
    const ds = [nz(),nz(),nz(),nz()];
    ds[k] = count;
    if (i===4) ds[2]=0;
    const n = Number([...ds].reverse().join(''));
    const name=names[k].toLowerCase(), worth=count*place;
    const work=countName(count,k)+' = '+count+' × '+number(place)+' = '+number(worth);
    if (i===3 || i===5) return item(2,'Which digit is in the '+name+' place?',number(n),count,
      'Start at the right with units. Then find tens, hundreds and thousands.',work,
      {model:n, mistake:[worth,'You found the value. A digit is one symbol from 0 to 9.']});
    if (i===4) return item(2,'What value belongs in the box?',number(n)+' = '+number(ds[3]*1000)+' + □ + '+ds[0],worth,
      'There are zero hundreds. How much do the tens contribute?',work,{model:n});
    return item(2,'How much is the digit in the '+name+' place worth?',number(n),worth,
      'Find the '+name+' digit. Multiply it by '+number(place)+'.',work,
      {model:n, mistake:[count,'That is the digit. How much is each block in its column worth?']});
  }
  function exchangeItem(i) {
    const base=pick(2,8)*1000;
    if (i===0) {
      const t=pick(2,8);
      return item(3,'How many tens would you have after exchanging all these hundreds?',countName(t,2),t*10,
        'One square splits into ten rows.',t+' × 10 = '+t*10+' tens',{model:t*100});
    }
    if (i===1) {
      const t=pick(12,89);
      return item(3,'How many complete hundreds can you make?',countName(t,1),Math.floor(t/10),
        'Put ten rows in each group. Count the complete groups.',countName(t,1)+' = '+countName(Math.floor(t/10),2)+' + '+countName(t%10,1),{model:t*10});
    }
    if (i===2) {
      const n=pick(2,8)*100+pick(2,8)*10+9;
      return item(3,'Which place receives the new block?',number(n)+' + 1','Tens',
        'Which block do ten units make?','10 units = 1 ten. The units digit becomes 0.',{model:n,choices:options('Tens','Hundreds','Thousands')});
    }
    const [n,d] = i===3 ? [base+990+nz(),10] : i===4 ? [base,-1] : [base+999,1];
    const op = d<0 ? 'subtract' : 'add', expression = number(n)+(d<0 ? ' − ' : ' + ')+Math.abs(d);
    return item(3,'What number will you have after regrouping?',expression,n+d,
      d<0 ? 'Split a thousand into hundreds. Keep exchanging until you have units.' :
        'Start in the '+(d===10 ? 'tens' : 'units')+' place. Every group of ten moves one place left.',
      expression+' = '+number(n+d),{example:[op,n,Math.abs(d)]});
  }
  function algebra(i) {
    const scale=pick(2,6), more=pick(2,6), constant=nz();
    if (i===0) return item(4,'Each row is x units long. How many lots of x are shown?','',scale,
      'The brace tells you the length of one row. Count the rows.',scale+' rows of length x give '+scale+'x.',{rows:scale});
    if (i===1) return item(4,'Which expression is always equal to this sum?','9x + x','10x',
      'Count how many copies of x you have. The value of x is unknown.',
      '9x + 1x = 10x. Ten rows need not form a square.',{choices:options('10x','x²','10x²')});
    if (i===2) return item(4,'What is the coefficient of x²?',more+'x³ − '+scale+'x² + '+constant, -scale,
      'The coefficient is the signed number multiplying x².', '−'+scale+'x² = (−'+scale+') × x².',
      {mistake:[scale,'Include the minus sign just before the term.']});
    if (i===3) return item(4,'What is the coefficient of x after subtraction?',scale+'x − '+(scale+more)+'x',-more,
      'Subtract the coefficients. Keep the x.',scale+' − '+(scale+more)+' = −'+more+'. The term is −'+more+'x.');
    if (i===4) return item(4,'When x = '+scale+', what is the value of x²?','x²',scale**2,
      'A square has two equal sides. Multiply the side length by itself.',scale+' × '+scale+' = '+scale**2);
    return item(4,'Which expression has the same value for every x?',scale+'x² + '+more+'x + x²',(scale+1)+'x² + '+more+'x',
      'Collect squares with squares. The rows stay in their own column.',
      scale+' squares and one more square give '+(scale+1)+' squares. Keep the '+more+' rows.',
      {choices:options((scale+1)+'x² + '+more+'x',(scale+more+1)+'x²',scale+'x² + '+(more+1)+'x')});
  }
  function hinge() {
    if (topic==='add') {
      const a=pick(5,9), b=pick(11-a,9);
      return item(2,'Once you make a ten, how many loose units remain?',a+' + '+b,a+b-10,
        'Remove a group of ten from the total.',a+' + '+b+' = '+(a+b)+' = 1 ten + '+countName(a+b-10,0),
        {mistake:[a+b,'That is the total. Count only the units left outside the group of ten.'],example:[topic,a,b]});
    }
    if (topic==='subtract') {
      const a=100*pick(2,8)+pick(1,4), b=pick(6,9);
      return item(2,'Which block must you split first?',a+' − '+b,'A hundred',
        'The tens column is empty. Look left for the nearest place with a block.',
        '1 hundred = 10 tens. Now split 1 ten into 10 units.',{choices:options('A hundred','A ten','A unit'),example:[topic,a,b]});
    }
    const a=pick(12,29), units=pick(2,9);
    return item(2,'What is the partial product from the tens digit of '+(10+units)+'?',a+' × '+(10+units),a*10,
      'The 1 is in the tens place. What is it worth?',a+' × 10 = '+a*10+'. The other part is '+a+' × '+units+'.',
      {mistake:[a,'The 1 represents one ten. Multiply by 10.'],example:[topic,a,10+units]});
  }
  function arithmetic(skill,i) {
    let a,b;
    if (skill===1) {
      a=pick(2,9); b=pick(2,9);
      if (topic==='subtract') a+=b;
    } else if (skill===2) {
      if (i===1) return hinge();
      if (topic==='multiply') {
        a=pick(1,4)*10+pick(1,4); b=pick(2,4);
      } else {
        const d=pick(1,5), e=pick(1,5);
        a=10*d+e;
        b=10*pick(1,9-d)+pick(1,9-e);
        if (i>2) a+=100*nz();
        if (topic==='subtract') a+=b;
      }
    } else if (topic==='multiply') {
      a=pick(12,48); b=skill===3 && i<2 ? pick(4,9) : pick(11,39);
    } else if (topic==='subtract') {
      a=pick(2,9)*100+pick(0,3); b=pick(1,9)*10+pick(5,9);
      if (i>=3) a=pick(2,8)*1000+pick(0,4);
    } else {
      a=pick(1,8)*100+pick(95,99); b=pick(1,9)*10+pick(5,9);
      if (i>=3) a+=1000*pick(1,8);
    }
    const total=resultOf(topic,a,b), symbol=operations[topic].symbol;
    const line=number(a)+' '+symbol+' '+number(b), complete=line+' = '+number(total);
    const inverse = topic==='add' ? number(total)+' − '+number(a)+' = '+number(b) :
      topic==='subtract' ? number(total)+' + '+number(b)+' = '+number(a) :
      number(b)+' × '+number(a)+' = '+number(total);
    let hint = topic==='add' ? 'Add the units first. Trade each group of ten for one ten.' :
      topic==='subtract' ? 'If there are too few units, look left for a block to split.' :
      b>9 ? 'Split the second factor into tens and units. Add the two products.' :
        'Think of '+b+' equal groups of '+a+'.';
    let question=topic==='add' ? 'What is the sum?' : topic==='subtract' ? 'What is the difference?' : 'What is the product?';
    let display=line, answer=total, why=complete+'. Check with '+inverse+'.';
    const extra={example:[topic,a,b],part:'result'};
    if (topic==='multiply' && b>=10) {
      const whole=b-b%10;
      why=line+' = '+number(a*whole)+' + '+number(a*(b%10))+' = '+number(total)+'.';
      extra.mistake=[a*(Math.floor(b/10)+b%10),'The tens digit is worth ten times its face value.'];
    }
    if (skill===4) {
      if (i%2===0) {
        const right=i!==2;
        question='What number belongs in the box?';
        display=(right ? number(a) : '□')+' '+symbol+' '+(right ? '□' : number(b))+' = '+number(total);
        answer=right ? b : a;
        extra.part=right ? 'second' : 'first';
        hint=topic==='multiply' ? 'Divide the product by the known factor.' :
          topic==='add' ? 'Subtract the known part from the total.' :
            right ? 'Subtract the difference from the starting number.' : 'Add back the amount taken away.';
        const known=right ? a : b;
        const solve=topic==='multiply' ? number(total)+' ÷ '+number(known) :
          topic==='add' ? number(total)+' − '+number(known) :
          right ? number(a)+' − '+number(total) : number(total)+' + '+number(b);
        why=solve+' = '+number(answer)+'. Check with '+complete+'.';
        delete extra.mistake;
      } else {
        question = {
          add:['A library has '+number(a)+' books. It receives '+b+' more. How many books are there now?',
            'A walk is '+number(a)+' m to the bridge and another '+b+' m to school. How many metres is that altogether?',
            'There are '+number(a)+' seats downstairs and '+b+' upstairs. How many seats are there?'],
          subtract:['A roll holds '+number(a)+' m of ribbon. You use '+b+' m. How many metres remain?',
            'A hall has '+number(a)+' seats. '+b+' seats are empty. How many seats are occupied?',
            'A school needs '+number(a)+' notebooks and has '+b+'. How many more are needed?'],
          multiply:['There are '+a+' trays with '+b+' plants on each. How many plants are there?',
            'A rectangle has '+a+' rows of '+b+' tiles. How many tiles cover it?',
            'Each of '+a+' teams receives '+b+' cones. How many cones are needed?']
        }[topic][(i-1)/2];
        display='';
      }
    }
    return item(skill,question,display,answer,hint,why,extra);
  }
  const questions=[];
  for (let i=0;i<(level===0 ? 3 : 6);i++) {
    const skill=level || i+1;
    const slot=level ? i : [2,0,3][i];
    let q;
    for (let attempt=0;attempt<30;attempt++) {
      q = topic==='place' ? [null,read,digitValue,exchangeItem,algebra][skill](slot) :
        !level && i===1 ? hinge() : arithmetic(skill,slot);
      if (!questions.some(prev=>prev.display===q.display && prev.question===q.question && prev.blocks===q.blocks)) break;
    }
    questions.push(q);
  }
  return questions;
}
function parseResponse(raw) {
  const s=raw.trim().replace(/^−/,'-');
  if (!/^-?(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(s)) return null;
  const n=Number(s.replaceAll(',',''));
  return Number.isSafeInteger(n) ? n : null;
}

// Only first attempts count towards independent success. Help and retries
// stay available without generating a new problem or erasing an earlier try.
function newRound(items) {
  return {index:0,items:items.map(q=>({q,attempts:0,status:'',response:'',last:null,working:false}))};
}
function submitResponse(record,guess) {
  if (record.status || guess===null) return;
  record.attempts++;
  record.last=guess;
  if (guess===record.q.answer) {
    record.status=record.attempts===1 ? 'first' : 'retry';
    record.working=true;
  }
}
function revealResponse(record) {
  if (!record.attempts) return;
  if (!record.status) record.status='seen';
  record.working=!record.working;
}
function reviewRound(round,level) {
  const support=round.items.filter(r=>r.status!=='first');
  const first=round.items.length-support.length;
  const next=support.length ? Math.min(...support.map(r=>r.q.skill)) : level===0 ? 4 : Math.min(level+1,4);
  return {first,next,missed:support.map(r=>r.q)};
}
