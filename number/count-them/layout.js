'use strict';

// All positions describe the complete tap target, in CSS pixels.
function shuffled(list, random = Math.random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

// Positions refer to complete square tap targets, not just the visible silhouettes.
function scatter(sizes, width, height, seed) {
  const random = seededRandom(seed);
  const base = Math.min(155, width * .30, height * .54, Math.sqrt(width * height / sizes.length) * .63);
  const spacing = Math.max(4, Math.min(12, width * .012));
  for (let pass = 0; pass < 18; pass++) {
    const placed = [];
    const scale = 1 - .055 * Math.floor(pass / 3);
    for (const variation of sizes) {
      const size = Math.min(width, height, Math.max(44, base * variation * scale));
      let point;
      for (let attempt = 0; attempt < 160; attempt++) {
        const x = size / 2 + random() * (width - size);
        const y = size / 2 + random() * (height - size);
        const fits = placed.every(other => {
          const limit = (size + other.size) / 2 + spacing;
          return Math.abs(x - other.x) > limit || Math.abs(y - other.y) > limit;
        });
        const distinct = placed.every(other =>
          Math.abs(x - other.x) > Math.min(7, width * .014) &&
          Math.abs(y - other.y) > Math.min(7, height * .027));
        if (fits && (distinct || attempt > 70)) { point = { x, y, size }; break; }
      }
      if (!point) break;
      placed.push(point);
    }
    if (placed.length === sizes.length) {
      const xs = placed.map(p => p.x);
      const ys = placed.map(p => p.y);
      const spreadX = Math.max(...xs) - Math.min(...xs);
      const spreadY = Math.max(...ys) - Math.min(...ys);
      const [a, b] = placed;
      const area = Math.max(...placed.slice(2).map(p =>
        Math.abs((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x))));
      if (sizes.length < 3 || spreadX >= (width - base) * .42 && spreadY >= (height - base) * .45 &&
        area > .045 * (width - base) * (height - base)) return placed;
    }
  }
  // On exceptionally short or narrow displays, jitter each target in its own free space.
  const columns = Math.min(sizes.length, Math.max(1, Math.ceil(Math.sqrt(sizes.length * width / height))));
  const rows = Math.ceil(sizes.length / columns);
  const cellW = width / columns;
  const cellH = height / rows;
  const cells = shuffled(Array.from({ length: columns * rows }, (_, i) => i), random);
  return sizes.map((variation, i) => {
    const size = Math.min(cellW - 3, cellH - 3, Math.max(44, base * variation * .72));
    return {
      x: (cells[i] % columns) * cellW + size / 2 + random() * (cellW - size),
      y: Math.floor(cells[i] / columns) * cellH + size / 2 + random() * (cellH - size), size
    };
  });
}

function bucketBounds(width, height) {
  const rx = Math.min(width * .449, height * .71);
  const ry = Math.min(height * .417, rx * .81);
  return { x: width / 2, y: height * .54, rx, ry };
}

function layoutCollection(items, width, height, scene, seed) {
  if (scene.art === 'mackerel') {
    // Each fish hangs from a different dropper. The hatched backs stay visible.
    const random = seededRandom(seed);
    const margin = Math.min(42, width * .04);
    const step = (width - 2 * margin) / items.length;
    return shuffled(items.map((item, i) => {
      const size = Math.min(166, height * .42, Math.max(44, step * .90));
      return { x: margin + step * (i + .5 + (random() - .5) * .045), y: height * (.51 + .25 * random()), size };
    }), random);
  }
  let left = width * .035;
  let top = Math.max(44, height * .075);
  let bottom = height * .95;
  if (scene.surface === 'field' || scene.surface === 'steppe') top = height * .32;
  if (scene.art === 'apple') {
    const b = bucketBounds(width, height);
    // This inner rectangle lies entirely inside the rim, including its corners.
    left = b.x - b.rx * .73;
    top = b.y - b.ry * .62;
    bottom = b.y + b.ry * .62;
  }
  return scatter(items.map(item => item.scale), width - 2 * left, bottom - top, seed)
    .map(p => ({ x: left + p.x, y: top + p.y, size: p.size }));
}

function paintBucket(ctx, width, height) {
  const { x, y, rx, ry } = bucketBounds(width, height);
  const rim = Math.max(4, Math.min(10, rx * .05));
  function ellipse(ax, ay, arx, ary) {
    ctx.beginPath(); ctx.ellipse(ax, ay, arx, ary, 0, 0, Math.PI * 2);
  }
  // The bail and curved rim give a view into a single galvanised bucket.
  ctx.beginPath(); ctx.ellipse(x, y - .12 * ry, .96 * rx, 1.05 * ry, -.04, Math.PI, 2 * Math.PI);
  ctx.lineWidth = rim * .77; ctx.strokeStyle = '#38433f'; ctx.stroke();
  ctx.lineWidth = rim * .33; ctx.strokeStyle = '#c9cfc5'; ctx.stroke();
  ellipse(x, y, rx, ry);
  ctx.shadowColor = '#30271e85'; ctx.shadowBlur = rim * 1.65; ctx.shadowOffsetY = rim;
  ctx.fillStyle = '#66716b'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.shadowOffsetY = 0;
  const metal = ctx.createLinearGradient(x - rx, y - ry, x + rx, y + ry);
  [['#889791', 0], ['#b2bdb2', .27], ['#8b9890', .55], ['#bac1b2', .82], ['#839189', 1]].forEach(([c, t]) => metal.addColorStop(t, c));
  ellipse(x, y, rx - rim * .5, ry - rim * .5); ctx.fillStyle = metal; ctx.fill();
  ellipse(x, y + .09 * ry, rx * .83, ry * .78); ctx.lineWidth = 1.6; ctx.strokeStyle = '#68776e83'; ctx.stroke();
  ellipse(x, y - rim * .16, rx - rim * .47, ry - rim * .47); ctx.strokeStyle = '#dae1d4'; ctx.lineWidth = rim * .67; ctx.stroke();
  for (const sign of [-1, 1]) {
    ellipse(x + sign * rx * .95, y - .13 * ry, rim * .59, rim * .72); ctx.fillStyle = '#4c5951'; ctx.fill();
  }
}

function paintFishingLine(ctx, width, height, items, places) {
  const lineY = x => height * (.12 + .10 * Math.sin(Math.PI * x / width));
  ctx.beginPath();
  for (let x = 0; x <= width + 4; x += 4) {
    if (!x) ctx.moveTo(x, lineY(x)); else ctx.lineTo(x, lineY(x));
  }
  ctx.strokeStyle = '#384647'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.beginPath();
  items.forEach((item, i) => {
    if (item.gone) return;
    const p = places[i];
    const angle = item.angle * Math.PI / 180;
    const x = p.x - p.size * .438 * Math.cos(angle);
    const y = p.y - p.size * .438 * Math.sin(angle);
    ctx.moveTo(x - 3, lineY(x - 3)); ctx.lineTo(x, y);
  });
  ctx.strokeStyle = '#314345ca'; ctx.lineWidth = 1.15; ctx.stroke();
}

function paintSetting(canvas, scene, width, height, items, places) {
  const visible = scene.art === 'mackerel' || scene.art === 'apple';
  canvas.hidden = !visible;
  if (!visible) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.round(width * dpr), h = Math.round(height * dpr);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(w / width, 0, 0, h / height, 0, 0);
  ctx.clearRect(0, 0, width, height);
  if (scene.art === 'apple') paintBucket(ctx, width, height);
  else paintFishingLine(ctx, width, height, items, places);
}
