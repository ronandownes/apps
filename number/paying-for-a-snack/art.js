/* Scalable classroom money. Each denomination has its own face, rim and size. */
const Art = (() => {
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const gradient=(id,colours,xy='x1="0" x2="0.85" y1="0" y2="1"')=>
    '<linearGradient id="'+id+'" '+xy+'>'+colours.map((c,i)=>'<stop offset="'+i/(colours.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  const metal={
    gold:['#9b6215','#ffe49a','#fff3bd','#f3bc47','#ffdf81','#d2982f'],
    silver:['#828992','#f6f7fa','#fff','#c8cdd0','#e8ebea','#9da8ad'],
    copper:['#954722','#ffad72','#ffe0c0','#dc783d','#ffb478','#b25224']
  };
  const paint=name=>'url(#'+name+')';
  let defs='';
  for (const [name,c] of Object.entries(metal)) {
    defs+=gradient(name,c.slice(1))+gradient(name+'R',[c[0],c[2],c[3],c[0],c[2],c[0]],'x1="0" x2="1" y1=".15" y2=".72"');
  }
  const star='M0-3.1 .84-1.08 3-.94 1.34.46 1.83 2.55 0 1.4-1.83 2.55-1.34.46-3-.94-.84-1.08Z';
  function face(value) {
    const euros=value>=100, outer=value===200?'silver':value===5?'copper':'gold';
    const inner=value===200?'gold':value===100?'silver':outer;
    const dark=metal[outer][0], ink=value===5?'#713113':inner==='silver'?'#343e47':'#6a4309';
    const digits=euros?value/100:value;
    const text=(x,y,n,size,spacing='0')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" letter-spacing="'+spacing+'">'+n+'</text>';
    const wording=euros ? text(50,60,digits,52)+text(51,74,'EURO',13,'1.2') : text(49,60,digits,49,'-2.5')+text(51,76,'CENT',15,'1.4');
    const rim=repeat(72,i=>'<path transform="rotate('+i*5+' 50 50)" d="M50 3v2.8" />');
    const stars=repeat(euros?12:5,i=>'<path transform="rotate('+(euros?i*30:(i-2)*23)+' 50 50) translate(50 '+(euros?10.3:15)+')" d="'+star+'"/>');
    const notches=value===20?repeat(7,i=>'<circle transform="rotate('+i*360/7+' 50 50)" cx="50" cy="1" r="3.1" fill="#222" opacity=".44"/>'):'';
    return '<symbol id="coin'+value+'" viewBox="0 0 100 103">'+
      '<circle cx="50" cy="53" r="48.5" fill="'+dark+'"/><circle cx="50" cy="50" r="48.3" fill="'+paint(outer+'R')+'" stroke="'+dark+'" stroke-width="1.5"/>'+
      '<circle cx="50" cy="50" r="45" fill="'+paint(outer)+'" stroke="#fff" stroke-opacity=".6"/><g stroke="'+dark+'" opacity=".65" stroke-width="1.15">'+rim+'</g>'+
      '<circle cx="50" cy="50" r="'+(euros?34:42.5)+'" fill="'+paint(inner)+'" stroke="'+dark+'" stroke-width="1.35" stroke-opacity=".85"/>'+
      '<circle cx="50" cy="50" r="'+(euros?32.8:41.3)+'" stroke="white" opacity=".62" fill="none"/>'+
      '<g fill="'+dark+'" opacity=".86">'+stars+'</g><g font-family="Nunito,Arial,sans-serif" font-weight="700" text-anchor="middle" fill="'+ink+'" stroke="currentColor" stroke-width=".3" color="'+ink+'">'+
      '<g transform="translate(0 1.4)" fill="white" opacity=".81" stroke="none">'+wording+'</g>'+wording+'</g>'+notches+'</symbol>';
  }
  Money.values.forEach(n=>{defs+=face(n)});
  function banknote(n) {
    const [light,mid,dark]= n===500?['#edf2e8','#abbbb2','#385452']:['#fff1d2','#eb9d79','#983c30'];
    const v=n/100;
    return '<symbol id="note'+n+'" viewBox="0 0 220 112"><rect x="1" y="1" width="218" height="110" rx="6" fill="'+light+'" stroke="'+dark+'" stroke-width="2"/>'+
      '<rect x="7" y="7" width="206" height="98" rx="2" fill="none" stroke="'+mid+'" stroke-width="1.8"/>'+
      '<g fill="none" stroke="'+mid+'" stroke-width=".8">'+repeat(16,i=>'<ellipse cx="70" cy="56" rx="52" ry="31" transform="rotate('+i*11+' 70 56)"/>')+'</g>'+
      '<path d="M115 9h9v94h-9zM147 91V50a25 25 0 1 1 50 0v41h-10V50a15 15 0 0 0-30 0v41Z" fill="'+mid+'"/>'+
      '<path d="M142 91V50a30 30 0 0 1 60 0v41m-65 0h69m-69 4h69m-68-46h24m21 0h23" fill="none" stroke="'+dark+'" stroke-width="2"/>'+
      '<g fill="'+dark+'" font-family="Nunito,Arial,sans-serif" font-weight="700"><text x="64" y="75" font-size="54" text-anchor="middle">€'+v+'</text>'+
      '<text x="12" y="24" font-size="16">'+v+'</text><text x="172" y="73" font-size="12" text-anchor="middle">€</text><text x="67" y="100" font-size="10" text-anchor="middle" letter-spacing="2">EURO</text></g></symbol>';
  }
  defs+=banknote(500)+banknote(1000);
  const sizes={200:94,100:86,50:89,20:81,10:73,5:75};
  function money(n) {
    const note=n>=500;
    return '<svg aria-hidden="true" class="money '+(note?'note':'coin')+'" style="--d:'+(sizes[n]||170)+'" viewBox="0 0 '+(note?'220 112':'100 103')+'"><use href="#'+(note?'note':'coin')+n+'"/></svg>';
  }

  // The snack illustrations share a 280 by 220 stage.
  defs +=gradient('bake',['#ffdb85','#f3a342','#cb6228'])+
    gradient('bun',['#fff0ae','#ffbe55','#ea892f','#ab481b'])+
    gradient('wrap',['#aca3fc','#877be2','#52489c'])+
    gradient('berry',['#8387df','#4b4d9d','#312456'])+
    gradient('appleRed',['#ff9870','#ef4939','#b72136'])+
    gradient('pulp',['#ffdc45','#ff9e14','#eb6217'])+
    gradient('leaf',['#bdd943','#6da827','#358345'])+
    gradient('frost',['#ffbbcf','#fb829d','#d95177']);
  const path=(d,c,extras='')=>'<path d="'+d+'" fill="'+(c.startsWith('#')||c==='none'?c:paint(c))+'" '+extras+'/>';
  const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(c.startsWith('#')?c:paint(c))+'"/>';
  const oval=(x,y,a,b,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+(c.startsWith('#')?c:paint(c))+'"/>';
  const group=(attr,html)=>'<g '+attr+'>'+html+'</g>';
  const berry=(x,y,s)=>group('transform="translate('+x+' '+y+') scale('+s+')"',dot(0,0,13,'berry')+path('M-3 -7L0 -4 5 -5 3 -1 5 2 0 2 -4 5 -4 1 -8 -2 -3 -3Z','#292249')+oval(-5,-8,3,1.9,'#adafec'));
  const icing=(d,c,w)=>path(d,'none','stroke="'+c+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+w+'"');
  const muffin=()=>{
    const cake='M54 111C39 106 40 77 57 70 56 52 73 42 88 43 95 22 120 18 135 23 153 10 179 23 186 34 202 33 220 47 219 67 243 78 244 111 219 116 204 130 76 129 54 111Z';
    return path('M60 100H221L203 181Q200 197 141 197T78 181Z','#504386')+
      path('M59 100H221L201 180Q199 192 141 192T79 180Z','wrap')+
      repeat(9,i=>{let x=71+i*17.3,dx=(4-i)*4.5;
        return path('M'+x+' 115l'+dx+' '+(66+9*Math.sin(i/8*Math.PI))+' 5 1 '+(1-dx)+' -77Z','#493989','opacity=".46"')+
        icing('M'+(x+6)+' 124l'+dx*.78+' '+(55+6*Math.sin(i/8*Math.PI)),'#d7caff',2.2);
      })+path('M60 101L66 130Q89 137 105 130Q140 147 170 131Q200 140 215 123L220 104Z','#443276','opacity=".5"')+
      path(cake,'#8a401e','transform="translate(0 4)"')+path(cake,'bun','stroke="#a5521e" stroke-width="2.6"')+
      path('M50 92Q54 84 66 84Q66 54 96 53Q111 29 141 33Q166 22 185 44Q197 43 205 54Q196 43 185 43Q168 17 137 27Q105 20 90 47Q64 45 60 73Q50 76 50 92Z','#ffe8a3')+
      path('M46 96Q64 114 87 101Q110 121 132 108Q156 129 177 106Q213 120 236 94Q235 119 213 118Q196 132 175 120Q147 136 128 120Q105 131 82 114Q50 120 46 96Z','#be5221','opacity=".67"')+
      berry(85,77,.97)+berry(156,44,1)+berry(125,99,1.05)+berry(201,86,1.09)+berry(106,45,.55)+berry(171,93,.61)+
      icing('M112 71l6 -6m16 -17 1 4M67 95l5 3m105 -42 6 6m-43 15 5 -3m-51 26 1 -4m125 -3 -1 5M194 55l-5 1','#ffdc91',5)+
      [[73,65],[102,59],[111,84],[77,100],[146,60],[156,82],[179,72],[192,42],[215,76],[94,92],[128,37],[100,99],[140,108],[163,108],[186,101],[61,83]].map(([x,y],i)=>dot(x,y,1.7+i%3*.65,'#bf5a20')).join('')+
      berry(64,186,.88)+berry(46,195,.66)+berry(217,195,.9)+dot(236,190,3,'#e99534')+dot(230,197,2,'#d3732a');
  };
  const apple=()=>path('M138 70C34 17 31 155 94 193Q113 204 140 192Q175 207 195 183C252 120 216 27 138 70Z','appleRed','stroke="#b33324" stroke-width="3"')+
    icing('M138 75Q141 40 119 21','#764329',9)+path('M140 57Q147 11 201 22Q183 63 140 57Z','leaf')+icing('M144 53L182 31','#548534',3)+
    icing('M81 111Q83 81 108 81','#ffc6a5',9)+oval(80,129,4,6,'#ffa08b')+icing('M119 69Q141 84 156 68','#be3727',5);
  const chips=[[93,54],[141,58],[184,69],[72,104],[116,107],[160,95],[208,109],[178,146],[92,146],[143,168],[131,131],[168,36]];
  const cookie=()=>dot(140,113,87,'#a95020')+dot(140,106,87,'bun')+dot(140,103,79,'bake')+
    chips.map(([x,y],i)=>group('transform="translate('+x+' '+y+') rotate('+i*39+')"',path('M-10 4Q-4 -1 -3 -11Q11 -7 10 4T-10 4','#5b302a')+oval(3,-2,3,2,'#94604a'))+dot(x-14,y+10,2.4,'#b55b26')).join('')+
    dot(226,181,5,'#c26c27')+dot(211,191,4,'#eaa750')+dot(60,186,3,'#bb5f20');
  const doughnut=()=>{
    const ring='M44 104a96 79 0 1 0 192 0a96 79 0 1 0-192 0M110 105a30 23 0 1 1 60 0a30 23 0 1 1-60 0';
    return path(ring,'bake','transform="translate(0 15)" fill-rule="evenodd" stroke="#ac571e" stroke-width="2"')+
      path(ring,'frost','fill-rule="evenodd" stroke="#c64868" stroke-width="2"')+
      icing('M65 87Q83 49 121 44','#ffd2e0',6)+
      repeat(25,i=>{let a=2*Math.PI*i/25,r=i%2?54:76;return icing('M'+(140+Math.cos(a)*r)+' '+(102+Math.sin(a)*r*.8)+'l'+(i%3?-6:4)+' '+(i%2?6:-4),['#fff7dd','#6957be','#ffd336','#258f80','#a73241'][i%5],5)});
  };
  const pretzel=()=>{
    const d='M172 171C152 129 88 120 71 87C43 29 122 10 138 85L150 131C159 168 117 204 77 166C46 136 80 110 112 107L168 98C216 86 236 135 201 165C165 198 127 160 134 125L143 83C160 15 236 35 212 87C195 119 127 138 106 171';
    return icing(d,'#a3481c',37)+icing(d,'#da7323',31)+icing(d,'#faac43',19)+icing(d,'#ffc45c',9)+
      [[91,54],[120,66],[107,107],[74,130],[79,159],[137,86],[141,145],[187,51],[207,74],[174,98],[205,122],[194,161],[155,165]].map(([x,y],i)=>icing('M'+x+' '+y+'l'+(i%2?5:-5)+' 3','#fff4d7',5)).join('');
  };
  const juice=()=>icing('M162 85L178 18L206 13','#238c85',10)+
    path('M74 47H206L190 184Q189 201 140 201T90 184Z','#fffcde','stroke="#c89354" stroke-width="3"')+
    path('M81 66H199L183 184Q140 201 97 184Z','pulp')+oval(140,64,59,9,'#ffb326')+
    oval(140,46,68,11,'#ffedc9')+oval(140,47,63,8,'#fffdf3')+icing('M93 60L106 173','#fff5bd',5)+
    dot(178,88,4,'#ffeb99')+dot(170,98,2,'#fff2a1')+dot(184,103,2,'#ffec92')+
    group('transform="translate(190 152)"',dot(0,0,46,'#ff8909')+dot(0,0,41,'#fff8cd')+dot(0,0,37,'pulp')+repeat(9,i=>group('transform="rotate('+i*40+')"',icing('M0 0V36','#fff6bf',3))))+
    path('M168 127Q173 96 137 93Q136 120 168 127Z','leaf');
  const sandwich=()=>path('M31 111L165 58 248 112 244 166 100 201 33 151Z','bake','stroke="#9e552d" stroke-width="3"')+
    path('M35 113L107 152 243 113 245 149 107 187 35 141Z','#8a4218')+
    path('M31 113Q15 135 49 140Q67 168 81 157Q91 191 122 166Q147 183 160 157Q189 168 195 148Q225 153 232 138Q264 142 246 113Z','leaf')+
    path('M34 108L98 152 246 108 245 124 102 161 30 124Z','#e8422e')+
    path('M33 95L250 93 219 129 181 121 130 160 99 143 80 151 36 109Z','#ffca43')+
    path('M33 83L150 30Q164 22 182 36L247 82Q258 89 248 104L106 143Q96 146 84 137L32 103Q21 91 33 83Z','bun','stroke="#a95621" stroke-width="3"')+
    path('M34 88L153 34Q163 30 177 38L244 85 102 125Z','#fff1bb')+icing('M135 63l5 -2m-42 30 5-2m59-4 5 -2m-27 21 3 -2','#e1b572',5);
  for(const draw of [muffin,apple,cookie,pretzel,juice,doughnut,sandwich]) {
    defs+='<symbol id="food-'+draw.name+'" viewBox="0 0 280 220">'+oval(140,194,101,11,'#f1d39c')+
      group('fill="#f3aa26"',path('M31 35q2 13 12 15-10 2-12 15-2-13-12-15 10-2 12-15M249 126q2 16 13 18-11 2-13 18-2-16-13-18 11-2 13-18','#f3aa26')+
        dot(46,154,3,'#efaa34')+dot(244,51,4,'#f5b02f')+dot(229,24,2.3,'#ee9446'))+draw()+'</symbol>';
  }
  document.querySelector('.icons defs').insertAdjacentHTML('beforeend',defs);
  const snack=id=>'<svg viewBox="0 0 280 220"><use href="#food-'+id+'"/></svg>';
  return {money,snack};
})();
