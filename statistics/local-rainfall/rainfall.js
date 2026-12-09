"use strict";

const byId = id => document.getElementById(id);
const county = byId("county"), station = byId("station");
const from = byId("from"), to = byId("to"), plot = byId("plot");
const presets = [...document.querySelectorAll("[data-months]")];
const number = new Intl.NumberFormat("en-IE", { maximumFractionDigits: 1 });
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
let stations, selected, preset = 6, checked;

function monthIndex(key) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(key)) return NaN;
  return Number(key.slice(0, 4)) * 12 + Number(key.slice(5)) - 1;
}
function monthKey(index) {
  return Math.floor(index / 12) + "-" + String(index % 12 + 1).padStart(2, "0");
}
function monthName(index) {
  return months[index % 12] + " " + Math.floor(index / 12);
}

function showCounty() {
  const local = stations.filter(item => item.county === county.value);
  station.replaceChildren(...local.map(item => new Option(item.name, item.id)));
  if (local.some(item => item.id === 518)) station.value = "518";
  showStation();
}
function showStation() {
  selected = stations.find(item => String(item.id) === station.value);
  const first = monthIndex(selected.start), last = first + selected.values.length - 1;
  for (const input of [from, to]) {
    input.min = selected.start;
    input.max = monthKey(last);
  }
  byId("coverage").textContent = "Station records · " + monthName(first) + " to " + monthName(last);
  const file = document.createElement("a");
  file.href = "https://clidata.met.ie/cli/climate_data/webdata/mly" + selected.id + ".csv";
  file.textContent = "Station CSV";
  file.target = "_blank";
  file.rel = "noopener";
  byId("source").replaceChildren(" · ", file, " · Archive checked " + checked);
  if (preset) {
    applyPreset(preset);
  } else {
    for (const input of [from, to]) {
      if (input.value < input.min) input.value = input.min;
      if (input.value > input.max) input.value = input.max;
    }
    render();
  }
}
function applyPreset(count) {
  preset = count;
  to.value = to.max;
  from.value = monthKey(Math.max(monthIndex(from.min), monthIndex(to.max) - count + 1));
  render();
}

function displayBars(rows) {
  if (rows.length <= 24) {
    return rows.map(r => ({label: months[r.index % 12], year: String(Math.floor(r.index / 12)),
      title: monthName(r.index), value: r.value, estimated: r.estimated}));
  }
  const years = [];
  for (const r of rows) {
    const year = String(Math.floor(r.index / 12));
    let entry = years.at(-1);
    if (!entry || entry.label !== year) {
      entry = { label: year, year: "", title: year, value: 0, estimated: false };
      years.push(entry);
    }
    if (r.value === null) entry.value = null;
    else if (entry.value !== null) entry.value += r.value;
    entry.estimated ||= r.estimated;
  }
  return years;
}

function draw(bars) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const width = Math.max(300, plot.clientWidth, bars.length * 40 + 62);
  const left = 47, right = 12, top = 38, base = 205;
  const slot = (width - left - right) / bars.length;
  svg.setAttribute("viewBox", "0 0 " + width + " 251");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", byId("place").textContent + ". " + byId("period").textContent + ". Exact figures follow in the table.");
  svg.style.minWidth = Math.min(width, bars.length * 40 + 62) + "px";
  function add(tag, attributes, content) {
    const element = document.createElementNS(svg.namespaceURI, tag);
    for (const [k,v] of Object.entries(attributes)) element.setAttribute(k, v);
    if (content !== undefined) element.textContent = content;
    svg.append(element);
    return element;
  }
  function label(x,y,content,anchor = "middle") {
    return add("text",{x, y, class:"axis", "text-anchor":anchor},content);
  }
  const peak = Math.max(4, ...bars.map(b => b.value ?? 0));
  const rough = peak / 4, magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].find(v => v * magnitude >= rough) * magnitude;
  const ticks = Math.ceil(peak / step);
  const height = base - top, y = value => base - height * value / (ticks * step);
  label(left, 17, "Rainfall (mm)", "start");
  for (let i=0; i<=ticks; i++) {
    const level = i * step;
    add("line", {x1:left, x2:width-right, y1:y(level), y2:y(level), class:"grid"});
    label(left-7, y(level)+4, number.format(level), "end");
  }
  bars.forEach((b,i) => {
    const x = left + (i + 0.5) * slot;
    const w = Math.min(slot * 0.62, 70);
    if (b.value === null) {
      label(x, base-8, "N/A");
    } else {
      const bar = add("rect", {x:x-w/2, y:y(b.value), width:w, height:base-y(b.value), class:"bar"});
      const tip = document.createElementNS(svg.namespaceURI, "title");
      tip.textContent = b.title + " · " + number.format(b.value) + " mm" + (b.estimated ? " (includes an estimate)" : "");
      bar.append(tip);
      label(x, y(b.value)-6, number.format(b.value)+(b.estimated ? "*" : ""));
    }
    label(x, base+18, b.label);
    if (b.year) label(x, base+35, b.year);
  });
  plot.replaceChildren(svg);
}

function render() {
  presets.forEach(button => button.setAttribute("aria-pressed", Number(button.dataset.months) === preset));
  const start = monthIndex(from.value), end = monthIndex(to.value);
  let error = "";
  if (![start,end].every(Number.isFinite)) error = "Choose a start month and an end month.";
  else if (start > end) error = "Choose an end month on or after the start month.";
  else if (from.value < from.min || to.value > to.max) error = "Choose months within the station records shown above.";
  byId("status").textContent = error;
  byId("result").hidden = Boolean(error);
  if (error) return;
  const first = monthIndex(selected.start), estimates = new Set(selected.estimated);
  const rows = [];
  for (let index = start; index <= end; index++) {
    rows.push({index, value:selected.values[index-first], estimated:estimates.has(index-first)});
  }
  const yearly = rows.length > 24;
  byId("place").textContent = selected.name + ", Co. " + selected.county;
  const range = start === end ? monthName(start) : monthName(start) + " – " + monthName(end);
  byId("period").textContent = range + (yearly ? " · Bars group the selected months by calendar year." : " · Monthly rainfall totals");
  draw(displayBars(rows));
  const missing = rows.filter(r => r.value === null).length;
  const total = rows.reduce((sum,r) => sum + (r.value ?? 0), 0);
  const notes = [];
  if (missing) notes.push(missing + (missing === 1 ? " month has" : " months have") + " no accepted total. N/A marks a gap.");
  else notes.push("Period total " + number.format(total) + " mm · Mean per month " + number.format(total/rows.length) + " mm.");
  if (rows.some(r => r.estimated)) notes.push("* Includes an estimate published by Met Éireann.");
  byId("summary").textContent = notes.join(" ");
  const table = document.createDocumentFragment();
  for (const r of rows) {
    const tr = document.createElement("tr"), name = document.createElement("th"), cell = document.createElement("td");
    name.scope = "row";
    name.textContent = monthName(r.index);
    cell.textContent = r.value === null ? "No accepted total" : number.format(r.value) + (r.estimated ? " (estimated)" : "");
    tr.append(name, cell);
    table.append(tr);
  }
  byId("rows").replaceChildren(table);
}

async function start() {
  try {
    const embedded = byId("rainfall-data");
    let archive;
    if (embedded) archive = JSON.parse(embedded.textContent);
    else {
      const response = await fetch("stations.json");
      if (!response.ok) throw new Error("Archive unavailable");
      archive = await response.json();
    }
    stations = archive.stations;
    checked = new Intl.DateTimeFormat("en-IE", {dateStyle:"medium",timeZone:"UTC"}).format(new Date(archive.checked+"T00:00:00Z"));
    county.replaceChildren(...[...new Set(stations.map(item => item.county))].map(name => new Option(name, name)));
    county.value = "Clare";
    showCounty();
    byId("controls").disabled = false;
  } catch {
    byId("status").textContent = "The station records could not be loaded. Reload this page to try again.";
  }
}
county.addEventListener("change", showCounty);
station.addEventListener("change", showStation);
presets.forEach(button => button.addEventListener("click", () => applyPreset(Number(button.dataset.months))));
for (const input of [from,to]) input.addEventListener("change", () => {preset = null; render();});
let lastWidth = 0;
new ResizeObserver(() => {
  if (plot.clientWidth && plot.clientWidth !== lastWidth && selected) {
    lastWidth = plot.clientWidth;
    render();
  }
}).observe(plot);
document.documentElement.classList.toggle("embedded", window.parent !== window);
if (window.frameElement) {
  const frame = window.frameElement;
  frame.style.maxWidth = "100%";
  if (!frame.title) frame.title = "Local rainfall by weather station";
  document.documentElement.classList.toggle("dark-mode", parent.document.documentElement.classList.contains("dark-mode"));
  const resizeFrame = () => {window.frameElement.style.height = document.querySelector("main").offsetHeight + 4 + "px";};
  new ResizeObserver(resizeFrame).observe(document.querySelector("main"));
} else {
  const scheme = window.matchMedia("(prefers-color-scheme: dark)");
  const setTheme = () => document.documentElement.classList.toggle("dark-mode", scheme.matches);
  setTheme();
  scheme.addEventListener("change", setTheme);
}
start();
