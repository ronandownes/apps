'use strict';
// Lay out the loose blocks and the group of ten in the same SVG coordinates.
// Every piece has a row, place and index so that it can move between frames.
const sizeOf = k => [[1.45,1.32],[10.45,1.32],[10.45,10.32],[14.5,13.2]][k];

function gridOf(k,n) {
  const [w,h]=sizeOf(k);
  const cols=k===1 ? 1 : k===0 || n===10 ? Math.min(5,n) : n<=4 ? Math.min(n,2) : 3;
  const rows=Math.ceil(n/cols);
  const gap=k===0 ? .43 : k===1 ? .35 : 1.55;
  const width=cols*(w+gap)-gap, height=rows*(h+gap)-gap;
  return {width,height,positions:Array.from({length:n},(_,i)=>{
    const row=Math.floor(i/cols), length=Math.min(cols,n-row*cols);
    return [(i%cols+(cols-length)/2)*(w+gap),row*(h+gap)];
  })};
}
// A row of ten cubes, a square of ten rows or a cube of ten squares.
// The visible front layer is always painted last.
function packedTen(k) {
  const [width,height]=sizeOf(k+1);
  return {width,height,positions:Array.from({length:10},(_,i)=>
    k===0 ? [i,0] : k===1 ? [0,i] : [(9-i)*.45,i*.32])};
}
function groupDrawing(k,pile,crossed,lower,bundle,outline,common) {
  const all=pile.concat(crossed);
  if (!all.length) return '<svg aria-hidden="true"></svg>';
  const [w,h]=sizeOf(k), gap=k===0 ? 1.4 : k===1 ? 3.2 : 7;
  const group=all.length>=10;
  const loose=group ? all.length-10 : all.length;
  const top=group ? (bundle ? packedTen(k) : gridOf(k,10)) : gridOf(k,loose);
  const rest=group && loose ? gridOf(k,loose) : null;
  const beside=rest && k===1;
  const width=beside ? top.width+gap+rest.width : Math.max(top.width,rest?.width || 0);
  const height=beside ? Math.max(top.height,rest.height) : top.height+(rest ? gap+rest.height : 0);
  const padding=group && outline ? gap*.38 : gap*.09;
  const vw=Math.max(Math.max(width,common.width)+2*padding,[9.2,12,16,19][k]);
  const vh=Math.max(Math.max(height,common.height)+2*padding,[5.7,7,14,16][k]);
  const start='<svg aria-hidden="true" viewBox="'+[(width-vw)/2,(height-vh)/2,vw,vh].join(' ')+'">';
  function pieces(layout,x,y,offset) {
    return layout.positions.map(([dx,dy],i)=>{
      const index=i+offset, out=index>=pile.length;
      const origin=all[index], row=lower ? 'b' : 'a';
      const transform='translate('+(x+dx)+' '+(y+dy+h-(k<2 ? 1 : 10))+')';
      const cut=out ? '<path class="cut" d="M0 '+(k<2 ? 1 : 10)+' L'+w+' '+(k<2 ? -.32 : k===3 ? -3.2 : -.32)+'"/>' : '';
      return '<g transform="'+transform+'" data-piece="'+row+k+'-'+index+'" data-origin="'+origin+
        '" class="'+(out ? 'crossed' : 'live')+'">'+block(k,origin)+cut+'</g>';
    }).join('');
  }
  const x=beside ? 0 : (width-top.width)/2, y=beside ? (height-top.height)/2 : 0;
  let svg=start;
  if (group && outline) {
    const p=gap*.29;
    svg+='<rect class="ten-frame" x="'+(x-p)+'" y="'+(y-p)+'" rx="'+p+'" width="'+
      (top.width+p*2)+'" height="'+(top.height+p*2)+'"/>';
  }
  if (bundle) svg+='<g data-bundle="">';
  svg+=pieces(top,x,y,group ? loose : 0);
  if (bundle) svg+='</g>';
  if (rest) svg+=pieces(rest,beside ? top.width+gap : (width-rest.width)/2,
    beside ? (height-rest.height)/2 : top.height+gap,0);
  return svg+'</svg>';
}

function groupColumns(f,op) {
  function lane(k,lower,common) {
    const pile=(lower ? f.lower : f.piles)[k];
    const crossed=(!lower && f.matched) ? f.matched[k] : [];
    const bundle=f.kind==='bundle' && f.k===k;
    const label=(lower ? (op==='add' ? 'Add ' : 'Take away ') : f.lower ? 'Top set, ' : '')+
      countName(pile.length,k)+(crossed.length ? ' left, '+crossed.length+' crossed out' :
        bundle ? ', ten grouped together' : '');
    const sign=lower && pile.length ? '<span class="row-symbol">'+operations[op].symbol+'</span>' : '';
    return '<div role="img" aria-label="'+label+'" class="lane'+(lower ? ' lower' : '')+'">'+
      '<strong>'+sign+pile.length+'</strong>'+
      groupDrawing(k,pile,crossed,lower,bundle,op==='add',common)+'</div>';
  }
  return descending.map(k=>{
    // Both rows use the same scale. One square must be exactly the same size
    // as each of the five squares it is being matched against.
    const common={width:0,height:0};
    if (f.lower) {
      for (const n of [f.piles[k].length+(f.matched?.[k].length || 0),f.lower[k].length]) {
        if (!n) continue;
        const grid=gridOf(k,n);
        common.width=Math.max(common.width,grid.width);
        common.height=Math.max(common.height,grid.height);
      }
    }
    return '<div class="tile'+(k===f.k ? ' focused' : '')+'" style="color:'+inks[k]+
      '" id="column'+k+'"><b>'+names[k]+'</b>'+lane(k,false,common)+(f.lower ? lane(k,true,common) : '')+'</div>';
  }).join('');
}

// Measure only the pieces on the teaching board. No animation owns arithmetic
// state. Another step, a new problem or Back can replace the whole frame.
function positionsOf(board) {
  const bounds=new Map();
  board.querySelectorAll('.live[data-piece]').forEach(g=>{
    bounds.set(g.dataset.piece,g.getBoundingClientRect());
    if (g.dataset.piece[0]==='b') bounds.set('shape'+g.dataset.piece,g.querySelector('.solid'));
  });
  const packed=board.querySelector('[data-bundle]');
  if (packed) bounds.set('bundle',packed.getBoundingClientRect());
  return bounds;
}
function partOf(rect,k,index) {
  const shape=packedTen(k), [x,y]=shape.positions[index], [w,h]=sizeOf(k);
  const scale=rect.width/shape.width;
  return {left:rect.left+x*scale,top:rect.top+y*scale,width:w*scale,height:h*scale};
}
function glide(piece,from,delay=0,vanish=false,flight=false) {
  if (!from?.width) return;
  const to=piece.getBoundingClientRect(), scale=piece.getScreenCTM()?.a;
  if (!scale || !to.width) return;
  const dx=(from.left+from.width/2-to.left-to.width/2)/scale;
  const dy=(from.top+from.height/2-to.top-to.height/2)/scale;
  const zoom=from.width/to.width;
  const pose=(x,y,r)=>'translate('+x+'px,'+y+'px) scale('+r+')';
  const frames=[{transform:pose(dx,dy,zoom),opacity:1}];
  if (flight) frames.push({offset:.46,transform:pose(dx*.5,dy*.5-24/scale,(zoom+1)/2)},
    {offset:.78,transform:pose(0,0,1)},{offset:.9,transform:pose(0,-6/scale,1)});
  if (vanish) frames.push({offset:.8,transform:pose(0,0,1),opacity:1});
  frames.push({transform:pose(0,0,1),opacity:vanish ? 0 : 1});
  const animation=piece.animate(frames,{duration:flight ? 900 : vanish ? 840 : 670,
    delay,easing:'ease-in-out',fill:'backwards'});
  if (vanish) animation.onfinish=()=>piece.remove();
}
function moveGroups(board,bounds,prev,f) {
  const moves=[];
  for (const g of board.querySelectorAll('[data-piece]')) {
    const key=g.dataset.piece, k=Number(key[1]), i=Number(key.slice(3)), upper=key[0]==='a';
    const piece=g.querySelector('.solid');
    let from=bounds.get(key), delay=0, flight=false;
    if (f.kind==='reverse') from=bounds.get((upper?'b':'a')+key.slice(1));
    if (f.kind==='join' && i>=prev.piles[k].length) {
      from=bounds.get('b'+k+'-'+(i-prev.piles[k].length));
      delay=85+(i-prev.piles[k].length)*34;
    }
    if (f.kind==='bundle' && k===f.k) delay=i*22;
    if (f.kind==='carry' && k===f.k && i===prev.piles[k].length) {
      from=bounds.get('bundle');
      flight=true;
    }
    if (f.kind==='split' && upper && k===f.k && i>=prev.piles[k].length) {
      const source=bounds.get('a'+(k+1)+'-'+f.piles[k+1].length);
      if (source) from=partOf(source,k,i-prev.piles[k].length);
      delay=(i-prev.piles[k].length)*34;
    }
    if (g.classList.contains('crossed')) {
      // Fly the matching lower piece onto the upper one, then strike the
      // pair. The crossed-out top remains visible until the next step.
      const index=i-f.piles[k].length;
      const source='b'+k+'-'+(f.lower[k].length+index);
      const copy=(bounds.get('shape'+source) || piece).cloneNode(true);
      copy.classList.add('incoming');
      g.insertBefore(copy,g.querySelector('.cut'));
      const time=index*32;
      const lower=bounds.get(source);
      moves.push(()=>glide(copy,lower,time,true));
      moves.push(()=>g.querySelector('.cut').animate([{opacity:0},{opacity:1}],
        {duration:180,delay:time+620,fill:'backwards'}));
      moves.push(()=>piece.animate([{opacity:1},{opacity:.26}],{duration:250,delay:time+590,fill:'backwards'}));
    } else {
      moves.push(()=>glide(piece,from,delay,false,flight));
    }
  }
  moves.forEach(move=>move());
}
