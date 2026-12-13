/* All amounts are whole cents. A purse slot identifies one physical coin. */
const Money = (() => {
  const values = [200, 100, 50, 20, 10, 5];
  const snacks = [
    {id:'muffin', name:'Blueberry muffin', prices:[200, 165, 230, 185, 225]},
    {id:'apple', name:'Apple', prices:[85, 65, 75, 90, 105]},
    {id:'pretzel', name:'Pretzel', prices:[150, 135, 195, 220, 245]},
    {id:'juice', name:'Orange juice', prices:[125, 175, 140, 180, 215]},
    {id:'cookie', name:'Choc chip cookie', prices:[110, 95, 155, 80, 120]},
    {id:'doughnut', name:'Iced doughnut', prices:[170, 145, 190, 160, 205]},
    {id:'sandwich', name:'Salad sandwich', prices:[350, 285, 375, 320, 425]}
  ];
  const sum = list => list.reduce((s,n) => s + n, 0);
  const euro = n => '€' + Math.floor(n/100) + '.' + String(n%100).padStart(2,'0');
  const label = n => n >= 100 ? '€'+n/100 : n+'c';
  const words = n => [n >= 100 && Math.floor(n/100)+' euro', n%100 && (n%100)+' cent'].filter(Boolean).join(' and ') || 'zero euro';
  const choose = list => list[Math.floor(Math.random()*list.length)];
  const till = note => note === 1000 ? [500, ...values] : values;
  function split(amount, available=values) {
    const result=[];
    for (const n of available) {
      while (amount >= n) {
        result.push(n);
        amount -= n;
      }
    }
    if (amount) throw Error('This price cannot be made from these coins.');
    return result;
  }
  function makePurse(price) {
    if (price===200) return [200,100,100,50,50,20,20,10,10,5];
    const purse=split(price);
    // Split a coin to provide variety, including a one-coin and a
    // multi-coin solution for straightforward whole prices.
    if (purse.length<=8 && purse[0]>=10) {
      const first=purse.shift();
      purse.push(...split(first,values.filter(v=>v<first)));
      if(purse.length<10) purse.push(first);
    }
    const extras=[...values].filter(v=>!purse.includes(v));
    while (purse.length<10) {
      const v=choose(extras.length?extras:values.filter(n=>n<200));
      if(extras.length) extras.splice(extras.indexOf(v),1);
      purse.push(v);
    }
    return purse.sort((a,b)=>b-a);
  }
  function purchase(snack, price) {
    return {snack, price, purse:makePurse(price)};
  }
  // Deal every snack once before repeating, without repeating across deals.
  let deck=[];
  function next(snack) {
    if(!deck.length) deck=snacks.filter(s=>s!==snack);
    const item=choose(deck);
    deck.splice(deck.indexOf(item),1);
    return purchase(item,choose(item.prices.filter(p=>p!==200)));
  }
  // Shortest available combination. Do not spend one purse coin twice.
  function findCoins(target, coins) {
    if (target<0) return null;
    const ways = new Map([[0, []]]);
    for (const v of coins) {
      for (const [s,path] of [...ways]) {
        const to=s+v;
        if(to<=target && (!ways.has(to) || ways.get(to).length>path.length+1))
          ways.set(to, [...path,v]);
      }
    }
    return ways.get(target) || null;
  }
  function round(order,note=0) {
    return {order, note, paid:false, selected:[], done:false};
  }
  const coins = r => r.selected.map(i=>r.note?till(r.note)[i]:r.order.purse[i]);
  const goal = r => r.note ? r.note-r.order.price : r.order.price;
  const balance = r => goal(r)-sum(coins(r));
  function put(r,index) {
    if(r.done || !Number.isInteger(index) || index<0) return false;
    if(r.note) {
      if(!r.paid || index>=till(r.note).length) return false;
      if(sum(coins(r))>=r.note) return false;
    } else if(index>=r.order.purse.length || r.selected.includes(index)) return false;
    r.selected.push(index);
    return true;
  }
  function check(r) {
    if(r.done || (r.note && !r.paid)) return false;
    return r.done = balance(r)===0;
  }
  return {values,snacks,choose,euro,label,words,sum,split,till,findCoins,purchase,next,round,coins,goal,balance,put,check};
})();
if (typeof module!=='undefined') module.exports = Money;
