/* The pocket front masks anything inside it. All the counters share one drawing. */
function pocketScene(phase = 0) {
  const stage = [1, 2].includes(+phase) ? +phase : 0;
  const id = 'wcPocket' + (pocketScene.serial = (pocketScene.serial || 0) + 1);
  const title = ['An open pocket', 'The counters are mixed', 'The pocket is empty'][stage];
  const description = [
    'Some counters are hidden inside the pocket. Three more are lying beside it.',
    'Three counters have gone into the pocket. The starting number is still hidden.',
    'Seven identical counters lie together beside the empty pocket. You cannot tell which were added.'
  ][stage];
  const loose = [[353,92],[420,138],[344,184]];
  const spilled = [[281,74],[357,59],[426,93],[317,139],[397,162],[262,197],[342,220]];
  const position = stage === 2 ? 'translate(-24 21) rotate(21 143 135) scale(.86)' : 'rotate(-6 163 144)';
  const coins = stage === 1 ? '' : (stage === 2 ? spilled : loose).map(([x,y]) =>
    `<use href="#${id}counter" x="${x}" y="${y}"/>`).join('');
  const drops = stage === 1 ? loose.map(([x,y],i) =>
    `<g class="${id}drop pocket-drop" style="--dx:${x}px;--dy:${y}px;--target:${103 + i * 57}px;animation-delay:${i * 170}ms"><use href="#${id}counter"/></g>`).join('') : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 500 285" role="img" aria-labelledby="${id}title" aria-describedby="${id}desc" style="display:block;height:auto">
  <title id="${id}title">${title}</title><desc id="${id}desc">${description}</desc>
  <defs>
    <style>
      .${id}drop {opacity:0}
      @media screen and (prefers-reduced-motion:no-preference) {
        .${id}drop {animation:${id}in 780ms both}
        @keyframes ${id}in {
          0% {transform:translate(var(--dx),var(--dy));opacity:1;animation-timing-function:ease-out}
          24% {transform:translate(319px,35px) scale(1,.65);opacity:1;animation-timing-function:linear}
          39% {transform:translate(256px,25px) scale(1,.53);opacity:1;animation-timing-function:ease-out}
          63% {transform:translate(var(--target),37px) scale(1,.64);opacity:1;animation-timing-function:ease-in}
          79% {transform:translate(var(--target),83px);opacity:1}
          100% {transform:translate(var(--target),163px);opacity:1}
        }
      }
    </style>
    <linearGradient id="${id}denim" x1="0" x2="1" y1=".15" y2=".88">
      <stop stop-color="#285283"/><stop offset=".18" stop-color="#4275a7"/><stop offset=".54" stop-color="#376897"/><stop offset=".87" stop-color="#234f82"/><stop offset="1" stop-color="#163b66"/>
    </linearGradient>
    <linearGradient id="${id}hem">
      <stop stop-color="#1b4779"/><stop offset=".08" stop-color="#376b9c"/><stop offset=".38" stop-color="#4f80ac"/><stop offset=".82" stop-color="#376796"/><stop offset="1" stop-color="#1b4474"/>
    </linearGradient>
    <pattern id="${id}twill" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
      <path d="M1 0v6m3 0V0" stroke="#f1fbff" stroke-width=".92" opacity=".19"/>
      <path d="M2.4 0v6m3 0V0" stroke="#082a52" stroke-width="1" opacity=".24"/>
      <path d="M0 1h2m1 3h2" stroke="#e6f4ff" stroke-width=".9" opacity=".22"/>
    </pattern>
    <linearGradient id="${id}lining" x1="0" y1="0" x2=".05" y2=".42">
      <stop stop-color="#254b70"/><stop offset="1" stop-color="#081e3a"/>
    </linearGradient>
    <linearGradient id="${id}edge">
      <stop stop-color="#a76409"/><stop offset=".24" stop-color="#f8b32e"/><stop offset=".73" stop-color="#df8b08"/><stop offset="1" stop-color="#aa5808"/>
    </linearGradient>
    <linearGradient id="${id}gold" x1=".2" y1=".04" x2=".84" y2=".93">
      <stop stop-color="#ffe992"/><stop offset=".36" stop-color="#ffce41"/><stop offset="1" stop-color="#ffae04"/>
    </linearGradient>
    <filter id="${id}shade" x="-.5" y="-.5" width="2" height="2"><feGaussianBlur stdDeviation="5.6"/></filter>
    <filter id="${id}soft" x="-.5" y="-.5" width="2" height="2"><feGaussianBlur stdDeviation="2.6"/></filter>
    <path id="${id}face" d="M54 57Q161 92 272 57L262 196Q261 206 252 211L173 247Q163 252 153 247L74 211Q65 206 64 196Z"/>
    <path id="${id}band" d="M54 57Q161 92 272 57L270 89Q161 124 56 89Z"/>
    <g id="${id}counter">
      <ellipse cx="2" cy="8" rx="29" ry="25" fill="#754817" opacity=".22" filter="url(#${id}soft)"/>
      <path d="M-30-2C-30-36 30-36 30-2V3C30 37-30 37-30 3Z" fill="url(#${id}edge)" stroke="#a6650a" stroke-width="1.1"/>
      <ellipse cy="-2" rx="30" ry="25.5" fill="url(#${id}gold)" stroke="#c8850a" stroke-width="1.15"/>
      <ellipse cy="-2" rx="24.8" ry="20.5" fill="none" stroke="#d4890e" stroke-width="1.4" opacity=".62"/>
      <path d="M-26-8C-23-18-12-24-1-24M16 12Q10 18 0 18" fill="none" stroke="#fff9cd" stroke-width="2.7" stroke-linecap="round" opacity=".83"/>
      <path d="M-17-12Q-10-19 2-18" fill="none" stroke="#fff8b6" stroke-width="3.1" stroke-linecap="round" opacity=".7"/>
    </g>
  </defs>
  <g transform="${position}">
    <use href="#${id}face" transform="translate(2 9)" fill="#352817" opacity=".2" filter="url(#${id}shade)"/>
    <path d="M54 57Q163 31 272 57L252 158H76Z" fill="url(#${id}lining)" stroke="#173354" stroke-width="2.5"/>
    <path d="M55 56Q163 30 271 56" fill="none" stroke="#38648c" stroke-width="5"/>
    <path d="M60 57Q163 33 266 57" fill="none" stroke="#80a1bf" stroke-width="1.6"/>
  </g>
  ${drops}
  <g transform="${position}">
    <use href="#${id}face" fill="url(#${id}denim)" stroke="#17385d" stroke-width="2.8"/>
    <use href="#${id}face" fill="url(#${id}twill)"/>
    <path d="M60 67L71 195Q72 202 78 205L156 241Q163 244 170 241L249 205Q255 202 256 195L266 67"
      fill="none" stroke="#8db0ca" opacity=".23" stroke-width="8"/>
    <path d="M73 144Q123 146 163 181Q199 146 254 144" fill="none" stroke="#16395d" stroke-width="4" opacity=".28"/>
    <path d="M74 144Q123 146 163 181Q199 146 253 144M74 151Q121 153 163 189Q202 154 253 151"
      fill="none" stroke="#e9b766" stroke-dasharray="4.3 3.4" stroke-width="1.65" stroke-linecap="round"/>
    <use href="#${id}band" transform="translate(0 3)" fill="#143354" opacity=".55"/>
    <use href="#${id}band" fill="url(#${id}hem)" stroke="#234a75" stroke-width="2.1"/>
    <use href="#${id}band" fill="url(#${id}twill)"/>
    <path d="M55 58Q161 93 271 58" fill="none" stroke="#9ebad0" stroke-width="2.7"/>
    <g fill="none" stroke="#ffd28a" stroke-width="1.9" stroke-dasharray="4.6 3.5" stroke-linejoin="round" stroke-linecap="round">
      <path d="M60 65Q161 98 266 65M62 84Q161 116 264 84"/>
      <path d="M60 63L71 195Q71 201 78 205L156 241Q163 244 170 241L249 205Q255 202 256 195L266 63"/>
      <path d="M69 94L77 194Q77 198 82 200L158 235Q163 237 168 235L245 200Q249 198 249 194L257 94"/>
    </g>
    <path d="M61 90l10 3m184 1 11-4" stroke="#ffce80" stroke-width="4" stroke-linecap="round"/>
  </g>
  ${coins}
  </svg>`;
}
