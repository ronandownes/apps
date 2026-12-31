'use strict';
const $ = id => document.getElementById(id);
const names = ['Units','Tens','Hundreds','Thousands'];
const singular = ['unit','ten','hundred','thousand'];
const inks = ['#202020','#b4232a','#23783a','#175cb4'];
const fills = ['#dedede','#f5b5b5','#b2dfb6','#a5ccf7'];
const powers = ['1','x','x²','x³'];
const words = ['one','x','x squared','x cubed'];
const fmt = x => x.toLocaleString('en-IE');
const descending = [3,2,1,0];
const maximum = 9999;

// Draw uniformly from the other values so every press changes the board.
function randomValue(current, random=Math.random) {
  const pick = Math.floor(random()*maximum);
  return pick<current ? pick : pick+1;
}

// Keep the origin of each block even after it moves to a different column.
function digits(v) {
  return names.map((_,k) => Math.floor(v / 10**k) % 10);
}
function initial(v) {
  return digits(v).map((count,k) => Array(count).fill(k));
}
function change(columns, k, delta) {
  const next = columns.map(stack => stack.slice());
  const carries = [], splits = [];
  if (delta > 0) {
    next[k].push(k);
    while (next[k].length === 10) {
      // Only these two stacks change in this step of a chain.
      carries.push({k, ten:next[k], into:[...next[k+1],k]});
      next[k] = [];
      next[k+1].push(k);
      k++;
    }
  } else {
    let source = k;
    while (!next[source].length) source++;
    while (source > k) {
      next[source].pop();
      splits.push(source);
      source--;
      next[source] = Array(10).fill(source);
    }
    next[k].pop();
  }
  return {next,carries,splits};
}
function polynomial(coefficients) {
  let expression = '';
  for (const k of descending) {
    const n = coefficients[k];
    if (!n) continue;
    const sign = n < 0 ? '−' : '+';
    const prefix = expression ? ' '+sign+' ' : n < 0 ? '−' : '';
    const magnitude = k && Math.abs(n) === 1 ? '' : Math.abs(n);
    expression += prefix+'<span style="color:'+inks[k]+'">'+magnitude+(k ? powers[k] : '')+'</span>';
  }
  return expression || '0';
}

// The shape determines the value. The ink can come from the preceding place.
function block(k, origin) {
  const w = k ? 10 : 1, h = k >= 2 ? 10 : 1, z = k === 3 ? 10 : 1;
  function face(a,b,t,shade) {
    let d = '';
    for (let i=1; i<a; i++) d += 'M'+i+' 0v'+b;
    for (let j=1; j<b; j++) d += 'M0 '+j+'h'+a;
    return '<g transform="'+t+'"><rect width="'+a+'" height="'+b+'" fill="'+fills[origin]+'"/>'+
      '<rect width="'+a+'" height="'+b+'" fill="#182044" fill-opacity="'+shade+'"/>'+
      '<path d="'+d+'" fill="none"/></g>';
  }
  return '<g class="solid" stroke="'+inks[origin]+'" stroke-width=".054" stroke-linejoin="round">'+
    face(w,z,'matrix(1 0 .45 -.32 0 0)',0)+face(z,h,'matrix(.45 -.32 0 1 '+w+' 0)',.22)+
    face(w,h,'translate(0 0)',.07)+'</g>';
}
function packed(k) {
  let layers = '';
  for (let i=0; i<10; i++) {
    // Draw the back layers first so that the front faces remain visible.
    const x = k === 1 ? i : k === 2 ? 0 : (9-i)*.45;
    const y = k === 1 ? 0 : k === 2 ? i : (9-i)*-.32;
    layers += '<g transform="translate('+x+' '+y+')">'+block(k-1,k-1)+'</g>';
  }
  return layers;
}
function draw(k, origins, large=false, assemble=false) {
  const n = origins.length;
  if (!n) return '<svg aria-hidden="true"></svg>';
  const w = [1.45,10.45,10.45,14.5][k], h = [1.32,1.32,10.32,13.2][k];
  const cols = k===1 ? 1 : k===0 ? Math.min(n,large ? 10 : 3) :
    large ? Math.min(n,5) : n<=2 ? 1 : n<=6 ? 2 : 3;
  const rows = Math.ceil(n/cols), gap = large && k===0 ? .25 : k<2 ? .55 : 1.5;
  const dx = w+gap, dy = h+gap;
  // Use one scale for a single unit, ten loose units and the assembled ten.
  const unitView = large && (k===0 || (k===1 && n===1));
  const vw = unitView ? 10*1.45+9*.25+.5 : Math.max(cols*dx-gap+.5,large ? 0 : k<2 ? 12 : 16);
  const vh = Math.max(rows*dy-gap+.5,large ? 0 : 15);
  let s = '<svg aria-hidden="true" viewBox="'+[-vw/2,-vh/2,vw,vh].join(' ')+'">';
  origins.forEach((origin,i) => {
    const row = Math.floor(i/cols), len = Math.min(cols,n-row*cols);
    const x = (i%cols-(len-1)/2)*dx-w/2, y = (row-(rows-1)/2)*dy-h/2+h-(k>=2 ? 10 : 1);
    s += '<g data-origin="'+origin+'" transform="translate('+x+' '+y+')">'+
      (assemble ? packed(k) : block(k,origin))+'</g>';
  });
  return s+'</svg>';
}

// Put the old positions onto the new SVG pieces, then let them settle into place.
function movePiece(piece, from, flying) {
  const to = piece.getBoundingClientRect();
  const scale = piece.getScreenCTM()?.a;
  if (!scale || !to.width || !from.width) return;
  const dx = (from.left+from.width/2-to.left-to.width/2)/scale;
  const dy = (from.top+from.height/2-to.top-to.height/2)/scale;
  const ratio = from.width/to.width;
  const at = (x,y,s) => 'translate('+x+'px,'+y+'px) scale('+s+')';
  const frames = [{transform:at(dx,dy,ratio)}];
  if (flying) {
    frames.push({offset:.42,transform:at(dx*.55,dy*.55-32/scale,(ratio+1)/2)},
      {offset:.78,transform:at(0,0,1)}, {offset:.89,transform:at(0,-7/scale,1)});
  }
  frames.push({transform:at(0,0,1)});
  piece.animate(frames,{duration:flying ? 600 : 390,easing:flying ? 'ease-in-out' : 'ease-out'});
}

// The diagrams show the ends of each edge, leaving its length unspecified.
function dots(x,y,angle=0) {
  return '<g transform="translate('+x+' '+y+') rotate('+angle+')" fill="currentColor" stroke="none">'+
    [-6,0,6].map(dx => '<circle cx="'+dx+'" r="1.65"/>').join('')+'</g>';
}
function brace(x,y,len,angle,size) {
  const a = Math.min(len/6,size*.4), m = len/2;
  const d = 'M0 0 q0 '+a+' '+a+' '+a+' H'+(m-a)+' q'+a+' 0 '+a+' '+a+
    ' q0 -'+a+' '+a+' -'+a+' H'+(len-a)+' q'+a+' 0 '+a+' -'+a;
  return '<g class="brace" transform="translate('+x+' '+y+') rotate('+angle+')">'+
    '<path d="'+d+'" fill="none" stroke="currentColor" stroke-width="'+Math.max(1.6,size/11)+'"/>'+
    '<text transform="translate('+m+' '+(2*a+size*.63)+') rotate('+(-angle)+')" text-anchor="middle" '+
    'dy=".29em" fill="currentColor" font-family="Georgia,serif" font-style="italic" font-size="'+size+'">x</text></g>';
}
function xShape(k,negative) {
  if (!k) return '<g transform="scale(14)">'+block(0,0)+'</g>'+
    (negative ? '<rect width="14" height="14" fill="url(#hatch0)"/>' : '');
  const h = k===1 ? 14 : 68, dx = k===3 ? 28 : 5, dy = k===3 ? -20 : -3.5;
  const top = '0,0 '+dx+','+dy+' '+(68+dx)+','+dy+' 68,0';
  const side = '68,0 '+(68+dx)+','+dy+' '+(68+dx)+','+(dy+h)+' 68,'+h;
  let shape = '<g stroke="currentColor" stroke-width="1.25" stroke-linejoin="round" fill="'+fills[k]+'">'+
    '<polygon points="'+top+'"/><polygon points="'+side+'"/>'+
    '<polygon fill="currentColor" opacity=".23" points="'+side+'"/>'+
    '<rect width="68" height="'+h+'"/>'+
    '<path opacity=".6" d="M12 0v'+h+' M56 0v'+h+(k>=2 ? ' M0 12h68 M0 56h68' : '')+'"/>'+
    dots(34,k===1 ? 7 : 6);
  if (k>=2) shape += dots(6,34,90)+dots(62,34,90)+dots(34,62);
  if (k===3) shape += dots(48,-10,-35.54);
  if (negative) shape += '<rect width="68" height="'+h+'" stroke="none" fill="url(#hatch'+k+')"/>';
  return shape+'</g>';
}
function xDiagram(k,n) {
  // For large coefficients, use an explicit multiplier and one labelled model.
  const count = Math.abs(n)>12 ? 1 : Math.abs(n);
  if (!count) return '<svg aria-hidden="true"></svg>';
  const cols = k===1 ? 1 : count<=2 ? count : count<=4 ? 2 : count<=9 ? 3 : 4;
  const rows = Math.ceil(count/cols);
  const width = [21,73,73,96][k], height = [19,17.5,71.5,88][k];
  const gap = k===1 ? 5 : 10, dx=width+gap, dy=height+gap;
  const depth = [4.5,3.5,3.5,20][k], textSize = k===1 ? Math.max(14,rows*2.7) : 14*cols;
  const pad = 2*textSize+6, left = k>=2 ? pad : 3, right = k===3 ? pad*.7 : 3;
  const w = cols*dx-gap+left+right, h = rows*dy-gap+(k ? pad : 3)+3;
  const vw = Math.max(w,k ? 102 : 112), vh = Math.max(h,k ? 106 : 112);
  let s = '<svg aria-hidden="true" viewBox="'+[(w-vw)/2,(h-vh)/2,vw,vh].join(' ')+'">';
  if (n<0) s += '<defs><pattern id="hatch'+k+'" width="7" height="7" patternUnits="userSpaceOnUse">'+
    '<path d="M0 7L7 0" stroke="currentColor" opacity=".5" stroke-width="1.6"/></pattern></defs>';
  for (let i=0; i<count; i++) {
    const col = i%cols, row = Math.floor(i/cols);
    const x = left+col*dx, y = 3+depth+row*dy;
    s += '<g class="model" transform="translate('+x+' '+y+')">'+xShape(k,n<0)+'</g>';
  }
  // Braces attach to individual edges, never to the whole collection.
  const bottom = rows*dy-gap+3;
  if (k) s += brace(left,bottom+4,68,0,textSize);
  if (k>=2) s += brace(left-4,bottom-68,68,90,textSize);
  if (k===3) s += brace(left+((count-1)%cols)*dx+73,bottom+2,Math.hypot(28,20),-35.54,textSize);
  return s+'</svg>';
}
