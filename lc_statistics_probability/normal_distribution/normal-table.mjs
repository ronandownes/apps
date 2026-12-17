import { clip, pageOf, pText, table, zText } from './normal.mjs?v=3';

const rowText = (r) => (r / 10).toFixed(1);
const columnText = (c) => (c / 100).toFixed(2);
const firstRow = (page) => (page === 36 ? 0 : 11);

// A table index is the magnitude of z in hundredths. The lesson handles signs.
export function tableMarkup(controls = '') {
  return `<section class="panel table-panel" aria-label="Electronic normal table">
    <h2>Standard normal table</h2>
    <p class="muted">P(Z ≤ z) · area to the left for z ≥ 0</p>
    <div class="switch" id="pages">
      <button type="button" data-page="36">p. 36 · 0.00–1.09</button>
      <button type="button" data-page="37">p. 37 · 1.10–3.09</button>
    </div>
    ${controls}
    <div class="lookup" role="status" aria-atomic="true">
      <span id="selection-label"></span><strong id="selection-value"></strong>
    </div>
    <div class="tablebox" id="tablebox">
      <table class="ztable" id="ztable" aria-label="Standard normal probabilities for non-negative z"></table>
    </div>
    <p class="table-help">Tap a row and a column, or choose a cell.</p>
  </section>`;
}

function heading(row, n) {
  const axis = row ? 'row' : 'column';
  const label = row ? rowText(n) : columnText(n);
  return `<th scope="${row ? 'row' : 'col'}" data-${row ? 'r' : 'c'}="${n}">
    <button type="button" aria-label="${row ? 'Row' : 'Column'} ${label}" title="Select ${axis} ${label}">${label}</button>
  </th>`;
}

function rows(page) {
  let html = '<thead><tr><th scope="col">z</th>';
  for (let c = 0; c < 10; c++) html += heading(false, c);
  html += '</tr></thead><tbody>';
  for (let r = firstRow(page); r <= (page === 36 ? 10 : 30); r++) {
    html += '<tr>' + heading(true, r);
    for (let i = 10 * r; i < 10 * r + 10; i++) {
      const area = pText(table[i]);
      html += `<td role="button" data-i="${i}" aria-label="z ${zText(i / 100)}, area ${area}">${area}</td>`;
    }
    html += '</tr>';
  }
  return html + '</tbody>';
}

// Scroll only the grid, never the surrounding lesson or calculator.
function reveal(el, cell) {
  const box = el.parentElement;
  const { top, left } = box.getBoundingClientRect();
  if (!box.clientWidth || !cell) return;
  const rect = cell.getBoundingClientRect();
  const frozen = el.rows[0].cells[0].offsetWidth;
  const head = el.tHead.offsetHeight;
  if (rect.bottom > top + box.clientHeight || rect.top < top + head) {
    const above = Math.max(0, Math.floor(((box.clientHeight - head) / rect.height - 1) / 2));
    box.scrollTop += rect.top - top - head - above * rect.height - box.clientTop;
  }
  if (rect.right > left + box.clientWidth || rect.left < left + frozen) {
    const before = Math.max(0, Math.floor(((box.clientWidth - frozen) / rect.width - 1) / 2));
    box.scrollLeft += rect.left - left - frozen - before * rect.width - box.clientLeft;
  }
}

export function bindNormalTable(panel, onSelect, onPage) {
  const el = panel.querySelector('#ztable');
  const pages = panel.querySelector('#pages');
  const label = panel.querySelector('#selection-label');
  const value = panel.querySelector('#selection-value');
  let page, row, column, pointer;
  // Also reveal the active cell when a hidden table returns or a phone rotates.
  new ResizeObserver(() => reveal(el, el.querySelector('.selected-cell'))).observe(el.parentElement);

  function highlight(index, alternatives = []) {
    const active = index ?? (10 * (row ?? firstRow(page)) + (column ?? 0));
    for (const th of el.querySelectorAll('th[data-r], th[data-c]')) {
      const r = th.dataset.r;
      const n = Number(r ?? th.dataset.c);
      const selected = n === (r == null ? column : row);
      const button = th.firstElementChild;
      th.classList.toggle('cross', selected);
      button.setAttribute('aria-pressed', String(selected));
      button.tabIndex = n === (r == null ? active % 10 : Math.floor(active / 10)) ? 0 : -1;
    }
    for (const cell of el.querySelectorAll('td')) {
      const i = Number(cell.dataset.i);
      cell.classList.toggle('cross', Math.floor(i / 10) === row || i % 10 === column);
      cell.classList.toggle('selected-cell', i === index);
      cell.classList.toggle('alternative', i !== index && alternatives.includes(i));
      cell.setAttribute('aria-pressed', String(i === index));
      cell.tabIndex = i === active ? 0 : -1;
    }
    if (index == null) {
      label.textContent = row != null ? 'Row ' + rowText(row) + ' · Choose a column'
        : column != null ? 'Column ' + columnText(column) + ' · Choose a row'
        : 'Choose a row and a column';
      value.textContent = '';
      return;
    }
    label.textContent = `Row ${rowText(row)} + column ${columnText(column)} gives z = ${zText(index / 100)}`;
    value.textContent = pText(table[index]);
    if (pointer == null) reveal(el, el.querySelector('.selected-cell'));
  }

  function paint(nextPage, index, alternatives) {
    if (index != null) nextPage = pageOf(index / 100);
    const keepColumn = index == null && row == null && page !== nextPage;
    if (page !== nextPage) {
      page = nextPage;
      el.innerHTML = rows(page);
      el.parentElement.scrollTo(0, 0);
      for (const button of pages.querySelectorAll('button')) {
        const active = Number(button.dataset.page) === page;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      }
    }
    row = index == null ? null : Math.floor(index / 10);
    if (!keepColumn) column = index == null ? null : index % 10;
    highlight(index, alternatives);
  }

  function chooseHeader(th) {
    if (th.dataset.r != null) row = Number(th.dataset.r);
    else column = Number(th.dataset.c);
    // On a blank practice table the first heading alone does not give an answer.
    if (row == null || column == null) highlight(null);
    else onSelect(10 * row + column);
  }

  pages.addEventListener('click', (e) => {
    const button = e.target.closest('[data-page]');
    if (button && Number(button.dataset.page) !== page) onPage(Number(button.dataset.page), column);
  });
  el.addEventListener('click', (e) => {
    const th = e.target.closest('th[data-r], th[data-c]');
    if (th) return chooseHeader(th);
    const cell = e.target.closest('[data-i]');
    if (cell && (!e.pointerType || e.pointerType === 'touch' || e.detail === 0)) onSelect(Number(cell.dataset.i));
  });
  el.addEventListener('pointerdown', (e) => {
    const cell = e.target.closest('[data-i]');
    if (!cell || e.pointerType === 'touch' || e.button !== 0) return;
    if (e.pointerType === 'mouse') {
      pointer = e.pointerId;
      el.setPointerCapture(pointer);
      e.preventDefault();
      cell.focus({ preventScroll: true });
    }
    onSelect(Number(cell.dataset.i));
  });
  el.addEventListener('pointermove', (e) => {
    if (pointer !== e.pointerId) return;
    const cell = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-i]');
    if (cell && el.contains(cell) && !cell.classList.contains('selected-cell')) onSelect(Number(cell.dataset.i));
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    el.addEventListener(type, (e) => {
      if (pointer === e.pointerId) pointer = null;
    });
  }
  el.addEventListener('keydown', (e) => {
    const th = e.target.closest('th[data-r], th[data-c]');
    if (th) {
      const vertical = th.dataset.r != null;
      const delta = vertical ? { ArrowDown: 1, ArrowUp: -1 } : { ArrowRight: 1, ArrowLeft: -1 };
      if (!Object.hasOwn(delta, e.key)) return;
      e.preventDefault();
      const axis = vertical ? 'r' : 'c';
      const n = Number(th.dataset[axis]) + delta[e.key];
      const next = el.querySelector(`th[data-${axis}="${n}"]`);
      if (next) {
        next.querySelector('button').focus();
        chooseHeader(next);
      }
      return;
    }
    const cell = e.target.closest('[data-i]');
    if (!cell) return;
    const delta = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: -10, ArrowDown: 10, Enter: 0, ' ': 0 };
    if (!Object.hasOwn(delta, e.key)) return;
    e.preventDefault();
    const i = clip(Number(cell.dataset.i) + delta[e.key], 0, table.length - 1);
    onSelect(i);
    el.querySelector('.selected-cell')?.focus({ preventScroll: true });
  });
  return paint;
}
