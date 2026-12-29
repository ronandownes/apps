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

// Balance the rows first, then move each target a little inside its own space.
function scatter(sizes, width, height, seed) {
  const random = seededRandom(seed);
  const count = sizes.length;
  const idealRows = Math.round(Math.sqrt(count * height / width * 1.65));
  const minRows = Math.ceil(count / Math.max(1, Math.floor(width / 46)));
  const maxRows = Math.max(1, Math.floor(height / 46));
  const rows = Math.min(count, maxRows, Math.max(minRows, idealRows, 1));
  const rowLength = Math.floor(count / rows);
  const rowSizes = shuffled(Array.from({ length: rows }, (_, i) =>
    rowLength + (i < count % rows ? 1 : 0)), random);
  const rowHeight = height / rows;
  const columnWidth = width / Math.max(...rowSizes);
  const standardSize = Math.min(columnWidth * .92, rowHeight * .95, height * .78);
  const order = shuffled(Array.from({ length: count }, (_, i) => i), random);
  const positions = new Array(count);
  let next = 0;
  rowSizes.forEach((columns, row) => {
    const cellWidth = width / columns;
    for (let column = 0; column < columns; column++) {
      const index = order[next++];
      const size = Math.min(cellWidth - 2, rowHeight - 2, Math.max(44, standardSize * sizes[index]));
      const shiftX = (random() - .5) * (cellWidth - size) * .63;
      const shiftY = (random() - .5) * (rowHeight - size) * .80;
      positions[index] = {
        x: (column + .5) * cellWidth + shiftX,
        y: (row + .5) * rowHeight + shiftY,
        size
      };
    }
  });
  return positions;
}

// Reserve the whole stack from the start. Only the unit being counted moves.
function countingPartition(width, height, count) {
  const rows = 5;
  const columns = Math.ceil(count / rows);
  const pad = Math.min(20, width * .025);
  const size = Math.floor(Math.min((height - 2 * pad) / rows, (width * .36 - 2 * pad) / columns));
  const divider = Math.round(columns * size + 2 * pad);
  function slot(index) {
    return {
      x: pad + (Math.floor(index / rows) + .5) * size,
      y: height - pad - (index % rows + .5) * size,
      size
    };
  }
  return { divider, slot };
}

const svgNS = 'http://www.w3.org/2000/svg';
const symbolSheet = 'assets/symbols.svg?v=easter-count25';
function svgNode(tag, attributes = {}) {
  const node = document.createElementNS(svgNS, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  return node;
}
function symbolUse(art, attributes = {}) {
  return svgNode('use', { href: `${symbolSheet}#shape-${art}`, ...attributes });
}
function bucketBounds(width, height, count) {
  const rx = Math.min(width * .449, height * 1.10);
  // On a narrow board make the bucket taller to retain 44px tap targets.
  const innerWidth = rx * 1.66;
  const rows = Math.ceil(count / Math.max(1, Math.floor(innerWidth / 46)));
  const ry = Math.min(height * .435, Math.max(rx * .81, Math.ceil(rows * 46 / 1.36)));
  return { x: width / 2, y: height * .54, rx, ry, innerWidth };
}
function layoutCollection(items, width, height, scene, seed) {
  if (scene.art === 'mackerel') {
    const random = seededRandom(seed);
    const margin = Math.min(42, Math.max(19, width * .045));
    const step = (width - 2 * margin) / items.length;
    const rows = Math.max(1, Math.ceil(50 / step));
    const size = Math.min(145, Math.max(44, Math.min(height * .76 / rows, step * rows * .88)));
    const top = height * .21 + size * .29;
    const bottom = height - size / 2 - 5;
    return shuffled(items.map((item, i) => {
      const y = rows === 1 ? top + (bottom - top) * (.3 + .5 * random())
        : top + (bottom - top) * (i % rows) / (rows - 1);
      const x = margin + step * (i + .5 + (random() - .5) * .045);
      return { x: Math.max(size / 2 + 1, Math.min(width - size / 2 - 1, x)), y, size };
    }), random);
  }
  let left = width * .045;
  let top = Math.max(31, height * .075);
  let bottom = height * .95;
  if (scene.art === 'apple') {
    const b = bucketBounds(width, height, items.length);
    left = b.x - b.innerWidth / 2; top = b.y - b.ry * .68; bottom = b.y + b.ry * .68;
  }
  return scatter(items.map(item => item.scale), width - 2 * left, bottom - top, seed)
    .map(p => ({ x: left + p.x, y: top + p.y, size: p.size }));
}
function paintSetting(svg, art, width, height, items, places, partitioned) {
  const hasSetting = art === 'apple' || art === 'mackerel';
  svg.toggleAttribute('hidden', !hasSetting);
  if (!hasSetting) { svg.replaceChildren(); return; }
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  const ink = '#666961';
  const lines = svgNode('g', { fill: 'none', stroke: ink, 'stroke-width': 1.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const path = (d, attrs = {}) => lines.append(svgNode('path', { d, ...attrs }));
  if (art === 'apple') {
    const {x,y,rx,ry} = bucketBounds(width, height, items.length);
    path(`M${x-rx*.97} ${y-ry*.12} A${rx*.97} ${ry*1.04} 0 0 1 ${x+rx*.97} ${y-ry*.12}`);
    lines.append(svgNode('ellipse', { cx: x, cy:y, rx, ry, fill:'#fafaf8', stroke:'#363832', 'stroke-width':2 }));
    lines.append(svgNode('ellipse', { cx:x, cy:y, rx:rx-5, ry:ry-4, stroke:'#aaa' }));
  }
  if (art === 'mackerel') {
    const lineY = x => height * (.13 + .36 * (x / width) * (1 - x / width));
    path(`M0 ${height*.13}Q${width/2} ${height*.31} ${width} ${height*.13}`);
    items.forEach((item, i) => {
      if (item.gone || (partitioned && item.counted)) return;
      const p = places[i], angle = item.angle * Math.PI / 180;
      const x = p.x - p.size * .351 * Math.cos(angle), y = p.y - p.size * .351 * Math.sin(angle);
      path(`M${x-2} ${lineY(x-2)}L${x} ${y}`, { 'stroke-width':1 });
    });
  }
  svg.replaceChildren(lines);
}
