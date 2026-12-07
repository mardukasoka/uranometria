import { CATALOGUE, SOURCES } from './stellar-catalogue.mjs';
import { MODEL_TRACKS, MODEL_SOURCES } from './stellar-models.mjs';
import { renderChart, validCoordinate, meanDensitySI, isHorizon } from './stellar-charts.mjs';

const $ = id => document.getElementById(id);
const records = [...CATALOGUE, ...MODEL_TRACKS];
const sources = { ...SOURCES, ...MODEL_SOURCES };
const tabs = [...document.querySelectorAll('[data-view]')];
const views = {
  hr: {
    caption: 'Hotter is left. Temperature (K) and bolometric luminosity (L☉) are logarithmic.',
    absent: 'No defensible single temperature–luminosity coordinate is supplied for this entry. Try a different view.',
    fields: ['Temperature (K)', 'log₁₀(L/L☉)']
  },
  structure: {
    caption: 'Mass (M☉) and radius (km) are logarithmic. Diagonal guides compare mean density and the nonspinning horizon.',
    absent: 'No mass–radius coordinates are supplied for this entry.',
    fields: ['Mass (M☉)', 'Radius (km)']
  },
  accretion: {
    caption: 'Mass (M☉) and luminosity (erg/s) are logarithmic. The Eddington lines are comparison scales, not universal limits.',
    absent: 'No comparable bolometric accretion luminosity is supplied for this entry. Read the component notes instead.',
    fields: ['Accretor mass (M☉)', 'log₁₀(L / (erg/s))']
  }
};
let view = 'hr';
let selected = '';
let progress = 1;
let frame = 0;
const plot = $('plot');
const layer = $('layer');
const choice = $('pathway');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const fmt = new Intl.NumberFormat('en', { maximumSignificantDigits: 5 });
const scientific = n => n.toExponential(3).replace('e+', ' × 10^').replace('e-', ' × 10^−');

for (const g of new Set(records.map(r => r.group))) layer.add(new Option(g, g));
const filtered = () => records.filter(r => (!layer.value || r.group === layer.value) && ($('references').checked || !r.reference));
const current = () => records.find(r => r.id === selected);
const coords = r => (r?.[view] ?? []).filter(p => validCoordinate(p, view, r));

function linkList(target, ids) {
  const el = $(target);
  el.replaceChildren();
  for (const id of new Set(ids ?? [])) {
    if (!Object.hasOwn(sources,id)) continue;
    const { title, url } = sources[id];
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = url;
    a.textContent = title;
    li.append(a);
    el.append(li);
  }
}
linkList('all-sources', Object.keys(sources));
linkList('related', Object.keys(sources).filter(k => k.startsWith('atlas-')));
function describe() {
  const r = current();
  const points = coords(r);
  $('detail-title').textContent = r?.name ?? 'Compare pathways';
  $('detail-evidence').textContent = r?.evidence ?? 'What is plotted';
  $('detail-copy').textContent = r?.description ?? 'Select an entry to isolate its plotted points or read an explanation for a class that is not plotted. Selection is retained across the three views.';
  $('detail-component').textContent = r?.component ? 'Component: ' + ({horizon:'nonspinning horizon reference',disk:'accretion disk',jet:'jet',surface:'thermal surface'}[r.component] ?? r.component) : '';
  linkList('detail-sources', r?.sourceIds);
  const extra = r && ['Novae','Supernovae','Mergers'].includes(r.group)
    ? ['atlas-origin','atlas-galactic-chemistry','atlas-nuclides','atlas-lines']
    : r && ['Compact objects','Substellar','Accretion & binaries','Model tracks'].includes(r.group)
      ? ['atlas-matter','atlas-lines'] : [];
  linkList('detail-related',extra);
  $('plot-note').textContent = r && !points.length ? views[view].absent : '';
  $('readout').replaceChildren();
  if (points.length) {
    const idx = Math.min(points.length - 1, Math.floor(progress * (points.length - 1) + 1e-8));
    const p = points[idx];
    if (r.agesGyr?.length === points.length) writeMetric('Sampled age (Gyr)', fmt.format(r.agesGyr[idx]));
    for (let i = 0; i < 2; i++) writeMetric(views[view].fields[i], fmt.format(p[i]));
    if (view === 'structure' && !isHorizon(r)) {
      writeMetric('Mean density (kg/m³; spherical approximation)', scientific(meanDensitySI(...p)));
    }
    if (view === 'accretion') writeMetric('L / L_Edd (H reference)', fmt.format(10 ** p[1] / (1.26e38 * p[0])));
  }
}
function writeMetric(label, value) {
  const row = document.createElement('div');
  const dt = document.createElement('dt');
  const dd = document.createElement('dd');
  dt.textContent = label;
  dd.textContent = value;
  row.append(dt, dd);
  $('readout').append(row);
}
function calculator() {
  if (view !== 'accretion') return null;
  const mass = $('acc-mass'), rate = $('acc-ratio');
  const massSolar = mass.valueAsNumber, ratio = rate.valueAsNumber;
  if (!mass.checkValidity() || !rate.checkValidity() || !Number.isFinite(massSolar) || !Number.isFinite(ratio)) {
    $('eddington-result').textContent = 'Enter a mass from 0.1 to 150 M☉ and a ratio from 0.000001 to 100.';
    return null;
  }
  const limit = 1.26e38 * massSolar;
  const luminosity = limit * ratio;
  $('eddington-result').textContent = 'L_Edd = ' + scientific(limit) + ' erg/s; comparison point L = ' + scientific(luminosity) + ' erg/s.';
  return { massSolar, ratio, logLergSec: Math.log10(luminosity) };
}
function draw() {
  renderChart(plot, { view, records: filtered(), selected, progress, reference: $('guides').checked, eddington: calculator() });
  $('progress').value = Math.round(progress * 100);
  $('progress-value').value = $('progress').value + '%';
  describe();
}
function stop() { cancelAnimationFrame(frame); frame = 0; }
function updateUI() {
  stop();
  progress = 1;
  for (const button of tabs) button.setAttribute('aria-pressed', String(button.dataset.view === view));
  $('view-note').textContent = views[view].caption;
  $('eddington-box').hidden = view !== 'accretion';
  const available = filtered();
  if (!available.some(r => r.id === selected)) selected = '';
  choice.replaceChildren(new Option('Compare visible layer', ''));
  for (const r of available) choice.add(new Option(r.name, r.id));
  choice.value = selected;
  const canReplay = coords(current()).length > 1;
  $('replay').disabled = !canReplay;
  $('progress').disabled = !canReplay;
  draw();
}
for (const button of tabs) button.addEventListener('click', () => {
  view = button.dataset.view;
  updateUI();
});
layer.addEventListener('change', () => { selected = ''; updateUI(); });
choice.addEventListener('change', () => { selected = choice.value; updateUI(); });
$('guides').addEventListener('change', draw);
$('references').addEventListener('change', updateUI);
for (const id of ['acc-mass', 'acc-ratio']) $(id).addEventListener('input', draw);
$('progress').addEventListener('input', e => { stop(); progress = Number(e.target.value) / 100; draw(); });
$('replay').addEventListener('click', () => {
  stop();
  if (reducedMotion.matches) { progress = 1; draw(); return; }
  const start = performance.now();
  progress = 0;
  draw();
  const step = now => {
    progress = Math.min(1, (now - start) / 1700);
    draw();
    if (progress < 1) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
});
reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) { stop(); progress = 1; draw(); } });
$('export').addEventListener('click', () => {
  const copy = plot.cloneNode(true);
  const { width, height } = plot.viewBox.baseVal;
  const used = selected ? [current()].filter(Boolean) : filtered();
  const refs = [...new Set(used.flatMap(r => r.sourceIds ?? []))].map(id => sources[id]).filter(Boolean);
  const desc = copy.querySelector('desc');
  if(desc && refs.length) desc.textContent += ' Sources: ' + refs.map(s => s.title + ' (' + s.url + ')').join('; ');
  copy.setAttribute('width', width);
  copy.setAttribute('height', height);
  const svg = new XMLSerializer().serializeToString(copy);
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'stellar-atlas-' + view + '.svg';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
});
updateUI();

let plotWidth = plot.clientWidth;
new ResizeObserver(() => {
  if (plot.clientWidth === plotWidth) return;
  plotWidth = plot.clientWidth;
  draw();
}).observe(plot);
