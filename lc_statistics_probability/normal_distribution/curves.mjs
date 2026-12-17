import { machineSettings, cdf, clip } from './normal.mjs?v=3';

const colours = ['#175f9f', '#08705d', '#a74921'];
const labels = ['Compare', 'Mark', 'Centre', 'Standardise'];
const format = (v) => String(v).replace('-', '−');
const steps = [-3, -2, -1, 0, 1, 2, 3];
const leftOf = (z) => (100 * cdf(z)).toFixed(2);
const difference = (x, mean) => `${format(x)} − ${mean < 0 ? '(' + format(mean) + ')' : mean}`;
const words = (z) =>
  z === 0
    ? 'at the mean'
    : `${Math.abs(z)} ${Math.abs(z) === 1 ? 'step' : 'steps'} ${z < 0 ? 'below' : 'above'} the mean`;
const point = (m, z) => m.mu + z * m.sd;
const original = () => machineSettings.map((m) => ({ ...m }));

// Use a single pair of physical scales when comparing machines. In "Mark" we
// zoom to one machine, with the same four standard deviations visible either side.
function chart(host, machines, stage, selected, z) {
  const single = stage === 1,
    centred = stage === 2,
    standard = stage === 3;
  const m = machines[selected];
  const w = Math.max(270, Math.min(850, host.clientWidth));
  const pad = 17,
    base = Math.round(Math.min(224, 116 + w * 0.145));
  const h = base + 63,
    origin = single ? m.mu : 0;
  const span = [20, 4 * m.sd, 12, 4][stage];
  const px = (x) => w / 2 + ((x - origin) / span) * (w / 2 - pad);
  const height = base - 35;
  const y = (t, sd) => base - ((height * (single ? m.sd : 1)) / sd) * Math.exp((-t * t) / 2);
  const line = (x1, y1, x2, y2, stroke, extra = '') =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" ${extra}/>`;
  const text = (x, y, label, fill = '#30485b', size = 15, bold = 500) =>
    `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${fill}" font-weight="${bold}">${label}</text>`;
  function bell(mu, sd, end = 4) {
    // All vertices use the same density scale. The full area stays 1.
    const pairs = [];
    for (let n = -128; n <= 32 * end; n++) {
      const t = n / 32;
      pairs.push(`${px(mu + sd * t).toFixed(2)},${y(t, sd).toFixed(2)}`);
    }
    return pairs.join(' ');
  }
  const lines = [],
    names = [],
    fills = [];
  const ticks =
    stage === 0
      ? w < 475
        ? [-16, -8, 0, 8, 16]
        : [-16, -12, -8, -4, 0, 4, 8, 12, 16]
      : centred
        ? steps.map((t) => t * m.sd)
        : single
          ? steps.map((t) => point(m, t))
          : steps;
  const title = [
    'Difference from target (ml)',
    'Difference from target (ml)',
    'Difference from mean (ml)',
    'Standard deviations from the mean',
  ][stage];
  const active = standard
    ? [selected]
    : single
      ? [selected]
      : [0, 1, 2].filter((i) => i !== selected).concat(selected);
  for (const i of active) {
    const mu = stage >= 2 ? 0 : machines[i].mu;
    const sd = standard ? 1 : machines[i].sd;
    const stroke = standard ? '#245b96' : colours[i];
    const peak = y(0, sd);
    const chosen = i === selected;
    if (chosen && stage) {
      const end = px(mu + sd * z);
      fills.push(
        `<polygon points="${px(mu - 4 * sd)},${base} ${bell(mu, sd, z)} ${end},${base}" fill="${stroke}" opacity=".13"/>`,
      );
      names.push(line(end, base, end, Math.min(base - 26, y(z, sd)), '#8a3e18', 'stroke-width="2.5"'));
      names.push(`<circle cx="${end}" cy="${base}" r="6" fill="#a74921" stroke="white" stroke-width="1.5"/>`);
    }
    if (!stage || chosen) {
      lines.push(line(px(mu), base, px(mu), peak, stroke, 'stroke-width="1.5" stroke-dasharray="4 4"'));
    }
    const dash = !stage && i === 0 && machines.some((b, k) => k && b.sd === sd && b.mu === mu);
    lines.push(
      `<polyline points="${bell(mu, sd)}" stroke="${stroke}" stroke-width="${chosen ? 3.3 : 2.6}" fill="none" stroke-linejoin="round" ${dash ? 'stroke-dasharray="6 6"' : ''}/>`,
    );
    if (!stage) {
      const together = machines.filter((a) => a.sd === sd && Math.abs(px(a.mu) - px(mu)) < 26);
      if (together[0] === machines[i]) {
        const mid = together.reduce((s, a) => s + px(a.mu), 0) / together.length;
        names.push(
          text(
            mid,
            peak - 11,
            together.map((a) => a.name).join(' · '),
            together.length > 1 ? '#203748' : stroke,
            16,
            700,
          ),
        );
      }
    }
  }
  const axis = [line(pad, base, w - pad, base, '#516579', 'stroke-width="1.3"')];
  for (const n of ticks) {
    const matched = stage && n === (standard ? z : single ? point(m, z) : z * m.sd);
    // Stagger the labels when the selected machine has very small steps.
    const stagger = centred && px(m.sd) - px(0) < 21 && Math.abs(n / m.sd) % 2 === 1;
    axis.push(
      line(px(n), base, px(n), base + (stagger ? 20 : 7), '#516579'),
      text(
        px(n),
        base + (stagger ? 37 : 25),
        format(n),
        matched ? '#973b0b' : '#203748',
        w < 390 ? 13 : 15,
        matched || n === origin ? 750 : 500,
      ),
    );
  }
  axis.push(text(w / 2, base + (centred ? 58 : 53), title, '#42596a', w < 390 ? 13 : 15));
  const desc = !stage
    ? machines.map((a) => `${a.name} has mean ${format(a.mu)} and standard deviation ${a.sd} ml.`).join(' ')
    : standard
      ? `All three curves coincide. Mean 0, standard deviation 1. The marker is at z = ${format(z)}.`
      : centred
        ? `All centres coincide at zero. ${m.name} is marked at ${format(m.sd * z)} ml from its mean.`
        : `${m.name} has mean ${format(m.mu)} ml. Marks in steps of ${m.sd} ml. The point at ${format(point(m, z))} is ${words(z)}.`;
  host.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${desc}">${fills.join('')}${lines.join('')}${axis.join('')}${names.join('')}</svg>`;
  return { w, pad, span };
}

export function renderCurves(root, exploreArea) {
  let machines = original(),
    selected = 0,
    stage = 0,
    z = 2;
  root.innerHTML = `<section class="curves">
    <div class="curve-stages" role="group" aria-label="Steps to a common scale">
      ${labels.map((s, i) => `<button type="button" data-stage="${i}">${s}</button>`).join('')}
    </div>
    <p class="curve-question"></p>
    <div class="curve-layout">
      <div class="curve-plot">
        <div class="curve-chart"></div>
        <div class="curve-legend"></div>
        <label class="curve-marker" hidden>Move the mark <output></output>
          <input type="range" min="-3" max="3" step="0.5" value="2" aria-label="Position in steps from the mean">
        </label>
      </div>
      <section class="curve-guide">
        <div class="curve-adjust">
          <h2>Change machine A</h2>
          <label>Mean (μ) <output></output><input type="range" min="-8" max="8" step="1" value="-8" data-param="mu" aria-label="Mean of A in ml"></label>
          <label>Standard deviation (σ) <output></output><input type="range" min="1" max="3" step="1" value="2" data-param="sd" aria-label="Standard deviation of A in ml"></label>
        </div>
        <div class="curve-note" aria-live="polite"></div>
        <div class="curve-buttons"><button class="primary" data-forward></button><button data-reset>Reset</button></div>
      </section>
    </div>
    <div class="curve-extra"></div>
  </section>`;
  const get = (s) => root.querySelector(s);
  const plot = get('.curve-chart'),
    marker = get('.curve-marker'),
    position = marker.querySelector('input');
  const next = get('[data-forward]'),
    note = get('.curve-note'),
    legend = get('.curve-legend');
  const changes = [...root.querySelectorAll('[data-param]')];
  let geometry;
  function paint() {
    geometry = chart(plot, machines, stage, selected, z);
  }
  function update() {
    const m = machines[selected],
      x = point(m, z),
      d = z * m.sd;
    paint();
    for (const input of changes) {
      input.value = machines[0][input.dataset.param];
      const label = format(input.value) + ' ml';
      input.previousElementSibling.textContent = label;
      input.setAttribute('aria-valuetext', label);
    }
    position.value = z;
    const markerText = [null, `x = ${format(x)} ml`, `x − μ = ${format(d)} ml`, `z = ${format(z)}`][stage];
    marker.querySelector('output').textContent = markerText;
    position.setAttribute('aria-valuetext', `${markerText}, ${words(z)} on ${m.name}`);
    for (const [i, a] of machines.entries()) {
      const item = legend.children[i];
      if (stage) item.setAttribute('aria-pressed', String(selected === i));
      item.innerHTML = `<b>${a.name}</b> <span>${
        [
          `μ = ${format(a.mu)}<br>σ = ${a.sd}`,
          `x = ${format(point(a, z))}<br>σ = ${a.sd}`,
          `${format(point(a, z))} → ${format(z * a.sd)}<br>σ = ${a.sd}`,
          `x = ${format(point(a, z))}<br>z = ${format(z)}`,
        ][stage]
      }</span>`;
    }
    const match = machines.find((a, i) => i && a.mu === m.mu && a.sd === m.sd);
    const fill = 500 + m.mu;
    const relation =
      m.mu === 0 ? 'exactly on target' : `${Math.abs(m.mu)} ml ${m.mu < 0 ? 'below' : 'above'} target`;
    const obs = z === 0 ? 'right at the mean' : `${Math.abs(d)} ml ${z < 0 ? 'below' : 'above'} the mean`;
    note.innerHTML = [
      `<p>A averages <strong>${fill} ml</strong>. That’s ${relation}.</p>
        <p>${
          match
            ? `A and ${match.name} now match exactly. Both have the same centre and spread.`
            : 'Move one slider at a time. Which one moves the peak sideways? Which one changes its height?'
        }</p>`,
      `<h2>Start at ${format(m.mu)} ml</h2>
        <p>Each step on ${m.name} is <strong>${m.sd} ml</strong>. Count from the centre to the dot.</p>
        <p>This bottle holds <strong>${500 + x} ml</strong>. Its difference from target is ${format(x)} ml. Where is it compared with ${m.name}’s mean?</p>
        <p>Try B and C. Keep the same number of steps.</p>`,
      `<h2>Subtract each mean</h2><p>On ${m.name}, how far is the mark from its centre?</p>
        <p class="curve-sum">${difference(x, m.mu)} = ${format(d)} ml</p>
        <p>The bottle is ${obs}. All three means are now zero, but our steps are still different sizes.</p>
        <p>How could we make <strong>one step</strong> the same size for everyone?</p>`,
      `<h2>Divide by each step size</h2>
        <p class="curve-sum" role="math" aria-label="z equals x minus the mean, divided by the standard deviation. (${difference(x, m.mu)}) divided by ${m.sd} equals ${format(z)}">
          z = <span class="curve-frac"><span>x − μ</span><span>σ</span></span>
          = <span class="curve-frac"><span>${difference(x, m.mu)}</span><span>${m.sd}</span></span> = ${format(z)}</p>
        <p>On ${m.name}, ${format(x)} ml is <strong>${words(z)}</strong>. Each curve now has mean 0 and standard deviation 1. They fit exactly on top of one another.</p>
        <p>All three have about <strong>${leftOf(z)}%</strong> to the left of the mark. One table works for all three.</p>`,
    ][stage];
  }
  function show(s) {
    stage = s;
    if (s === 0) selected = 0;
    for (const button of root.querySelectorAll('[data-stage]')) {
      button.setAttribute('aria-pressed', String(+button.dataset.stage === stage));
    }
    get('.curve-question').innerHTML = [
      `<strong>What do you notice?</strong> Three machines aim for 500 ml. Which curve is tallest? Which is widest? Where is each centre?`,
      'Start at the mean. Mark one standard deviation each way, then two, then three. Can a bottle be short and still be above average?',
      'If we move all three centres to zero, will the curves match? Look at the widths.',
      'Where did the other two curves go? Switch machines and watch the mark.',
    ][stage];
    plot.classList.toggle('movable', s > 0);
    marker.hidden = s === 0;
    get('.curve-adjust').hidden = s !== 0;
    legend.innerHTML = colours
      .map((c, i) =>
        stage
          ? `<button type="button" style="--machine:${c}" data-machine="${i}"></button>`
          : `<div style="--machine:${c}"></div>`,
      )
      .join('');
    legend.querySelectorAll('button').forEach(
      (b, i) =>
        (b.onclick = () => {
          selected = i;
          update();
        }),
    );
    next.textContent = ['Mark the curves →', 'Centre the curves →', 'Standardise →', 'Explore the area →'][
      stage
    ];
    get('.curve-extra').innerHTML = [
      `<details><summary>Why can a mean be negative, zero or positive?</summary>
        <p>We record the fill minus 500 ml. A negative mean tells us the machine underfills on average. Zero means it hits the target on average. A positive mean tells us it overfills on average.</p><p>Look at B. Its mean is already 0 and its standard deviation is already 1. Can you make A match it?</p></details>
        <details><summary>Why does a wider curve have a lower peak?</summary>
        <p>The mean tells us where the centre is. The standard deviation measures the spread. The area under each whole curve is 1, representing 100% of that machine’s fills. Spread that area out and the peak comes down. A taller peak tells us the fills cluster more closely around the mean.</p></details>`,
      `<p>One step left is <strong>μ − σ</strong>. One step right is <strong>μ + σ</strong>. Where do you land after two steps? Drag the mark or use the slider to check.</p><p>We zoom in on each machine to show the same number of steps. Watch the numbers on the scale change as you switch machines.</p>`,
      `<p>Switch machines. The tick marks show one, two and three steps each way for the machine you choose. The arrow under the graph takes you from the difference from target to the difference from the mean.</p>`,
      `<h2>Is this normalisation?</h2><p>You may hear <strong>normalisation</strong> used for putting values on a common scale. Here we use <strong>standardisation</strong>. Zero is the mean and one unit is one standard deviation. That’s the <a href="/ft/#page=34" target="_blank" rel="noopener">standardising formula on page 34</a>.</p>
        <p>The three curves were normal to begin with. If you standardise skewed data, the long tail stays on the same side.</p>`,
    ][stage];
    update();
  }
  for (const input of changes)
    input.oninput = () => {
      machines[0][input.dataset.param] = Number(input.value);
      update();
    };
  position.oninput = () => {
    z = Number(position.value);
    update();
  };
  function dragMark(e) {
    if (!stage) return;
    const rect = plot.querySelector('svg').getBoundingClientRect();
    const u = ((e.clientX - rect.left) * geometry.w) / rect.width;
    const units = stage === 3 ? 1 : machines[selected].sd;
    const stepsFromMean = (geometry.span * (u - geometry.w / 2)) / ((geometry.w / 2 - geometry.pad) * units);
    const target = clip(Math.round(stepsFromMean * 2) / 2, -3, 3);
    if (target !== z) {
      z = target;
      update();
    }
  }
  plot.onpointerdown = (e) => {
    if (!stage || !e.isPrimary || e.button !== 0) return;
    plot.setPointerCapture(e.pointerId);
    dragMark(e);
  };
  plot.onpointermove = (e) => {
    if (plot.hasPointerCapture(e.pointerId)) dragMark(e);
  };
  root.querySelectorAll('[data-stage]').forEach((b) => (b.onclick = () => show(+b.dataset.stage)));
  get('[data-reset]').onclick = () => {
    machines = original();
    selected = 0;
    z = 2;
    show(0);
  };
  next.onclick = () => {
    if (stage < 3) {
      show(stage + 1);
      const current = get('[data-stage][aria-pressed="true"]');
      current.focus({ preventScroll: true });
      if (current.getBoundingClientRect().top < 0) current.scrollIntoView({ block: 'start' });
    } else exploreArea(z);
  };
  show(0);
  const resize = new ResizeObserver(paint);
  resize.observe(plot);
  return () => resize.disconnect();
}
