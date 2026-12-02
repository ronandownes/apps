import {model, fractionText} from './math.js';

const NS = 'http://www.w3.org/2000/svg';
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const fmt = n => {
  if (!Number.isFinite(n)) return 'undefined';
  if (Math.abs(n) < 1e-8) return '0';
  const value = Math.abs(n) >= 10000 ? Number(n.toPrecision(4)).toString() : Number(n.toFixed(3)).toString();
  return value.replace('-', '−');
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function ticks(lo, hi, count) {
  const raw = (hi - lo) / count;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const fraction = raw / magnitude;
  const step = (fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10) * magnitude;
  const result = [];
  for (let n = Math.ceil(lo / step) * step, i = 0; n <= hi + step * 1e-7 && i < 40; n += step, i++) result.push(Math.abs(n) < step / 1000 ? 0 : n);
  return result;
}

export class QuadraticGraph {
  constructor(container, {onTrace = () => {}} = {}) {
    this.container = container;
    this.onTrace = onTrace;
    this.svg = document.createElementNS(NS, 'svg');
    this.svg.setAttribute('role', 'img');
    this.svg.setAttribute('aria-label', 'Quadratic graph. Use the trace slider to move a point along the curve.');
    this.container.append(this.svg);
    this.showCoordinates = false;
    this.pointX = null;
    this.dragging = false;
    this.clipId = `plot-clip-${Math.random().toString(36).slice(2, 9)}`;
    this.svg.addEventListener('pointerdown', e => {
      this.dragging = true;
      this.svg.setPointerCapture?.(e.pointerId);
      this.tracePointer(e);
    });
    this.svg.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse' || this.dragging) this.tracePointer(e);
    });
    this.svg.addEventListener('pointerup', () => { this.dragging = false; });
    this.svg.addEventListener('pointercancel', () => { this.dragging = false; });
    this.observer = new ResizeObserver(() => this.scheduleRender());
    this.observer.observe(container);
  }

  setQuestion(question, {showCoordinates = this.showCoordinates} = {}) {
    const key = [question.a, question.b, question.c, question.d].join(',');
    const changed = key !== this.questionKey;
    this.question = question;
    this.values = model(question);
    this.questionKey = key;
    this.showCoordinates = showCoordinates;
    if (changed || !this.view) {
      this.pointX = null;
      this.fit();
    } else this.render();
  }

  fit() {
    if (!this.values) return;
    const {roots, vertex, A} = this.values;
    const low = Math.min(0, ...roots, vertex.x), high = Math.max(0, ...roots, vertex.x);
    const padding = Math.max(1.5, (high - low) * .28);
    let ymin, ymax;
    if (A > 0) {
      ymin = Math.min(0, vertex.y) - Math.max(1.5, Math.abs(vertex.y) * .18);
      ymax = Math.max(3, Math.abs(vertex.y) * .45);
    } else {
      ymin = -Math.max(3, Math.abs(vertex.y) * .45);
      ymax = Math.max(0, vertex.y) + Math.max(1.5, Math.abs(vertex.y) * .18);
    }
    this.view = {xmin:low-padding, xmax:high+padding, ymin, ymax};
    this.render();
    this.notifyTrace();
  }

  zoom(factor) {
    if (!this.view) return;
    const {xmin,xmax,ymin,ymax} = this.view;
    const cx=(xmin+xmax)/2, cy=(ymin+ymax)/2;
    const xhalf=clamp((xmax-xmin)*factor/2,.08,1000), yhalf=clamp((ymax-ymin)*factor/2,.08,100000);
    this.view={xmin:cx-xhalf,xmax:cx+xhalf,ymin:cy-yhalf,ymax:cy+yhalf};
    if(this.pointX!==null)this.pointX=clamp(this.pointX,this.view.xmin,this.view.xmax);
    this.render();
    this.notifyTrace();
  }

  setAnnotations(enabled) { this.showCoordinates = enabled; this.render(); }
  setPoint(x) { if (!this.view) return; this.pointX = clamp(Number(x),this.view.xmin,this.view.xmax); this.render(); this.notifyTrace(); }
  valueAt(x) { const {A,B,C}=this.values; return A*x*x+B*x+C; }
  tracePointer(event) {
    if (!this.geometry || !this.view) return;
    const rect=this.svg.getBoundingClientRect();
    const px=(event.clientX-rect.left)*this.geometry.width/rect.width;
    const {left,plotWidth}=this.geometry;
    const x=this.view.xmin+clamp((px-left)/plotWidth,0,1)*(this.view.xmax-this.view.xmin);
    this.setPoint(x);
  }
  notifyTrace() {
    if(!this.view)return;
    const x=this.pointX===null ? clamp(0,this.view.xmin,this.view.xmax):this.pointX;
    this.onTrace({x,y:this.valueAt(x),active:this.pointX!==null,range:[this.view.xmin,this.view.xmax]});
  }
  scheduleRender() {
    if(this.frame)cancelAnimationFrame(this.frame);
    this.frame=requestAnimationFrame(()=>{this.frame=null;this.render();});
  }

  render() {
    if (!this.values || !this.view) return;
    const rect = this.container.getBoundingClientRect();
    const width=Math.max(280,rect.width), height=Math.max(180,rect.height);
    const left=52,right=20,top=22,bottom=32,plotWidth=width-left-right,plotHeight=height-top-bottom;
    this.geometry={width,height,left,right,top,bottom,plotWidth,plotHeight};
    const {xmin,xmax,ymin,ymax}=this.view;
    const X=x=>left+(x-xmin)/(xmax-xmin)*plotWidth;
    const Y=y=>top+(ymax-y)/(ymax-ymin)*plotHeight;
    const x0=X(0), y0=Y(0);
    const axisX=clamp(x0,left,width-right),axisY=clamp(y0,top,height-bottom);
    let markup=`<title>Quadratic graph</title><desc>${this.showCoordinates?`Curve with roots at ${esc(fmt(this.values.roots[0]))} and ${esc(fmt(this.values.roots[1]))}.`:'The quadratic curve is shown with coordinate labels hidden.'} Use the trace control to investigate values.</desc><defs><clipPath id="${this.clipId}"><rect x="${left}" y="${top}" width="${plotWidth}" height="${plotHeight}"/></clipPath></defs><rect x="${left}" y="${top}" width="${plotWidth}" height="${plotHeight}" fill="#fcfefd"/>`;
    for (const x of ticks(xmin,xmax,Math.max(4,Math.min(8,plotWidth/65)))) {
      const px=X(x);
      markup+=`<line x1="${px}" y1="${top}" x2="${px}" y2="${height-bottom}" stroke="#e3ece8"/><text x="${px}" y="${height-10}" text-anchor="middle" fill="#52666e" font-family="system-ui,sans-serif" font-size="12">${esc(fmt(x))}</text>`;
    }
    for (const y of ticks(ymin,ymax,Math.max(3,Math.min(7,plotHeight/50)))) {
      const py=Y(y);
      markup+=`<line x1="${left}" y1="${py}" x2="${width-right}" y2="${py}" stroke="#e3ece8"/><text x="${left-8}" y="${py+4}" text-anchor="end" fill="#52666e" font-family="system-ui,sans-serif" font-size="12">${esc(fmt(y))}</text>`;
    }
    if(y0>=top&&y0<=height-bottom)markup+=`<line x1="${left}" y1="${y0}" x2="${width-right}" y2="${y0}" stroke="#6e8a82" stroke-width="1.3"/>`;
    if(x0>=left&&x0<=width-right)markup+=`<line x1="${x0}" y1="${top}" x2="${x0}" y2="${height-bottom}" stroke="#6e8a82" stroke-width="1.3"/>`;
    markup+=`<text x="${width-10}" y="${clamp(axisY-8,top+12,height-bottom-6)}" text-anchor="end" fill="#314e46" font-family="Georgia,serif" font-style="italic" font-size="15">x</text><text x="${clamp(axisX+10,left+10,width-30)}" y="16" fill="#314e46" font-family="Georgia,serif" font-style="italic" font-size="15">y</text>`;
    let path='';
    const samples=Math.ceil(Math.max(320,plotWidth*1.2));
    for(let i=0;i<=samples;i++){
      const x=xmin+(xmax-xmin)*i/samples;
      const rawY=Y(this.valueAt(x));
      const py=clamp(rawY,-height*20,height*21);
      path+=`${i?'L':'M'}${X(x).toFixed(2)},${py.toFixed(2)} `;
    }
    markup+=`<g clip-path="url(#${this.clipId})"><path d="${path}" fill="none" stroke="#147568" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    if(this.pointX!==null){
      const px=X(this.pointX),py=Y(this.valueAt(this.pointX));
      markup+=`<line x1="${px}" y1="${top}" x2="${px}" y2="${height-bottom}" stroke="#b45e25" stroke-width="1" stroke-dasharray="4 4"/><circle cx="${px}" cy="${py}" r="5" fill="#c5632c" stroke="white" stroke-width="2"/>`;
    }
    markup+='</g>';
    if(this.showCoordinates){
      const roots=this.values.roots;
      roots.forEach((root,i)=>{
        if(i===1&&Math.abs(root-roots[0])<1e-9)return;
        const px=X(root),py=Y(0);
        if(px<left||px>width-right||py<top||py>height-bottom)return;
        const label=i===0?fractionText(-this.question.b,this.question.a):fractionText(-this.question.d,this.question.c);
        const doubleRoot=Math.abs(roots[0]-roots[1])<1e-9;
        const lx=clamp(px,left+26,width-right-26),ly=clamp(py+21,top+14,height-bottom-4);
        markup+=`<circle cx="${px}" cy="${py}" r="4.7" fill="#2475a0" stroke="white" stroke-width="1.5"/><text x="${lx}" y="${ly}" text-anchor="middle" fill="#1c5e85" font-family="system-ui,sans-serif" font-size="12" stroke="white" stroke-width="4" paint-order="stroke">${esc(label)}${doubleRoot?' (double)':''}</text>`;
      });
      const {x,y}=this.values.vertex,px=X(x),py=Y(y);
      if(px>=left&&px<=width-right&&py>=top&&py<=height-bottom){
        const {A,B,C}=this.values;
        const label=`(${fractionText(-B,2*A)}, ${fractionText(4*A*C-B*B,4*A)})`;
        const doubleRoot=Math.abs(this.values.roots[0]-this.values.roots[1])<1e-9;
        const ly=clamp(py+(doubleRoot?-16:A>0?22:-12),top+13,height-bottom-3),lx=clamp(px,left+56,width-right-56);
        markup+=`<rect x="${px-4}" y="${py-4}" width="8" height="8" fill="#8b4e83" stroke="white" stroke-width="1.3"/><text x="${lx}" y="${ly}" text-anchor="middle" fill="#7a3d72" font-family="system-ui,sans-serif" font-size="12" stroke="white" stroke-width="4" paint-order="stroke">${esc(label)}</text>`;
      }
    }
    this.svg.setAttribute('viewBox',`0 0 ${width} ${height}`);
    this.svg.innerHTML=markup;
  }

  destroy(){this.observer.disconnect();if(this.frame)cancelAnimationFrame(this.frame);this.svg.remove();}
}
