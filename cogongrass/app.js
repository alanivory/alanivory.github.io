// Cogongrass Biodiversity Scenario Explorer
// Data come from 01_prepare_data.R. Wording and colours are in config.js.
import * as maplibregl from './vendor/maplibre-gl.mjs';
import config from './config.js';

const $ = id => document.getElementById(id);
const state = { cover: config.startCover, unit: 'pct', area: null };
let meta, ids, weight, change, refits, index, counties, states, map, overlay, drawing = null;

// ---- 1. Numbers and wording ----------------------------------------------------
const decimals = { pct: 1, abs: 2 };
const suffix = { pct: '%', abs: ' units' };
function num(v, unit, sign = false) {
  const s = Math.abs(v).toFixed(decimals[unit]);
  const zero = Number(s) === 0;
  return (zero ? '' : v < 0 ? '−' : sign ? '+' : '') + s + (unit === 'pct' ? '%' : '');
}
function headline(v, unit) {
  const s = Math.abs(v).toFixed(decimals[unit]);
  if (state.cover === 0) return 'This is the starting point: no cogongrass';
  if (Number(s) === 0) return 'No predicted change in plant diversity';
  return `${s}${suffix[unit]} ${v < 0 ? 'less' : 'more'} plant diversity`;
}

// ---- 2. Load the data ------------------------------------------------------------
async function unzip(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url);
  const buf = await r.arrayBuffer(), b = new Uint8Array(buf);
  if (b[0] !== 0x1f || b[1] !== 0x8b) return buf;      // the server already unzipped it
  return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
const json = url => fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.json(); });

async function load() {
  let cells, boot;
  [meta, cells, boot, counties, states] = await Promise.all([
    json('data/meta.json'), unzip('data/cells.bin.gz'), unzip('data/refits.bin.gz'),
    json('data/counties.geojson'), json('data/states.geojson')]);
  const n = meta.n;
  ids = new Int32Array(cells, 0, n);
  weight = new Int16Array(cells, n * 4, n);
  const steps = new Int16Array(cells, n * 6, n * 200);
  change = {};
  ['pct', 'abs'].forEach((unit, u) => {
    const scale = unit === 'pct' ? 100 : 1e4, out = new Float32Array(n * 101);
    const run = new Int32Array(n);
    for (let k = 1; k <= 100; k++) {
      const from = (u * 100 + k - 1) * n;
      for (let i = 0; i < n; i++) out[k * n + i] = (run[i] += steps[from + i]) / scale;
    }
    change[unit] = out;
  });
  const m = n * meta.refits;
  refits = { pct: new Int16Array(boot, 0, m), abs: new Int16Array(boot, m * 2, m) };
  index = new Int32Array(meta.ncol * meta.nrow).fill(-1);
  ids.forEach((id, i) => { index[id] = i; });
}

// ---- 3. Summaries -----------------------------------------------------------------
const all = { name: 'Whole longleaf pine range', kind: 'range' };
function quantile(sorted, p) {                      // same rule as R's default
  const h = (sorted.length - 1) * p, lo = Math.floor(h);
  return sorted[lo] + (h - lo) * ((sorted[lo + 1] ?? sorted[lo]) - sorted[lo]);
}
function mean(values, offset, cells) {
  let s = 0, w = 0;
  for (const i of cells) { s += values[offset + i] * weight[i]; w += weight[i]; }
  return s / w;
}
function summarize(area) {
  if (area.curve) return area;
  area.curve = {}; area.range = {};
  for (const unit of ['pct', 'abs']) {
    if (area.kind === 'range') {
      area.curve[unit] = meta.region.map(r => r[unit]);
      continue;
    }
    area.curve[unit] = Array.from({ length: 101 }, (_, k) => mean(change[unit], k * meta.n, area.cells));
    const scale = unit === 'pct' ? 100 : 1e4;
    const runs = Array.from({ length: meta.refits }, (_, b) => mean(refits[unit], b * meta.n, area.cells) / scale).sort((a, b) => a - b);
    area.range[unit] = [quantile(runs, .025), quantile(runs, .975)];
  }
  return area;
}
const regionRange = (unit, k) => [meta.region[k][unit + '_lo'], meta.region[k][unit + '_hi']];
function rangeFor(area, unit, k) {
  return area.kind !== 'range' && k >= meta.max_field
    ? { local: true, v: area.range[unit] }
    : { local: area.kind === 'range', v: regionRange(unit, k) };
}

// ---- 4. Which squares an area covers ------------------------------------------------
const colOf = lon => (lon - meta.west) / meta.res, rowOf = lat => (meta.north - lat) / meta.res;
function cellAt(lon, lat) {
  const c = Math.floor(colOf(lon)), r = Math.floor(rowOf(lat));
  return c < 0 || r < 0 || c >= meta.ncol || r >= meta.nrow ? -1 : index[r * meta.ncol + c];
}
const polygons = g => g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates
  : g.type === 'GeometryCollection' ? g.geometries.flatMap(polygons) : [];
function inside(x, y, rings) {
  let hit = false;
  for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}
function crosses(x1, y1, x2, y2, c, r) {            // does an edge pass through square (c, r)?
  let t0 = 0, t1 = 1;
  for (const [p, q] of [[x1 - x2, x1 - c], [x2 - x1, c + 1 - x1], [y1 - y2, y1 - r], [y2 - y1, r + 1 - y1]]) {
    if (p === 0) { if (q < 0) return false; } else {
      const t = q / p;
      if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
    }
  }
  return true;
}
// touching = true: every square the area touches. false: squares whose centre is inside.
function squaresIn(geometry, touching) {
  const found = new Set();
  const add = (c, r) => { if (c >= 0 && r >= 0 && c < meta.ncol && r < meta.nrow) { const i = index[r * meta.ncol + c]; if (i >= 0) found.add(i); } };
  for (const poly of polygons(geometry)) {
    const rings = poly.map(ring => ring.map(([x, y]) => [colOf(x), rowOf(y)]));
    let c0 = Infinity, c1 = -Infinity, r0 = Infinity, r1 = -Infinity;
    for (const [x, y] of rings[0]) { c0 = Math.min(c0, x); c1 = Math.max(c1, x); r0 = Math.min(r0, y); r1 = Math.max(r1, y); }
    c0 = Math.max(0, Math.floor(c0)); c1 = Math.min(meta.ncol - 1, Math.floor(c1));
    r0 = Math.max(0, Math.floor(r0)); r1 = Math.min(meta.nrow - 1, Math.floor(r1));
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (inside(c + .5, r + .5, rings)) add(c, r);
    if (touching) for (const ring of rings) for (let i = 1; i < ring.length; i++) {
      const [x1, y1] = ring[i - 1], [x2, y2] = ring[i];
      for (let r = Math.floor(Math.min(y1, y2)); r <= Math.floor(Math.max(y1, y2)); r++)
        for (let c = Math.floor(Math.min(x1, x2)); c <= Math.floor(Math.max(x1, x2)); c++) if (crosses(x1, y1, x2, y2, c, r)) add(c, r);
    }
  }
  return [...found];
}
function squareShape(i) {
  const c = ids[i] % meta.ncol, r = Math.floor(ids[i] / meta.ncol), w = meta.west + c * meta.res, n = meta.north - r * meta.res;
  return { type: 'Polygon', coordinates: [[[w, n], [w + meta.res, n], [w + meta.res, n - meta.res], [w, n - meta.res], [w, n]]] };
}

// ---- 5. Map --------------------------------------------------------------------------
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const palette = { gain: rgb(config.colors.gain), even: rgb(config.colors.even), loss: config.colors.loss.map(rgb) };
function colorOf(v, unit) {
  const { even, breaks } = config.classes[unit];
  if (v > even) return palette.gain;
  if (v >= -even) return palette.even;
  const b = breaks.findIndex(x => -v < x);
  return palette.loss[b < 0 ? breaks.length : b];
}
// Squares are slightly see-through, so the legend uses the colour as it looks on the map.
const opacity = .88, onMap = h => '#' + rgb(h).map((v, i) => Math.round(v * opacity + [242, 243, 240][i] * (1 - opacity)).toString(16).padStart(2, '0')).join('');
const mercY = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
function setUpOverlay() {
  // The map is Mercator and the grid is in degrees, so each picture row looks up its own grid row.
  const south = meta.north - meta.nrow * meta.res, top = mercY(meta.north), bottom = mercY(south), H = meta.nrow * 4;
  const rows = Int32Array.from({ length: H }, (_, y) => {
    const m = top + (y + .5) / H * (bottom - top), lat = (Math.atan(Math.exp(m)) - Math.PI / 4) * 360 / Math.PI;
    return Math.min(meta.nrow - 1, Math.floor(rowOf(lat)));
  });
  const canvas = document.createElement('canvas');
  canvas.width = meta.ncol; canvas.height = H;
  const east = meta.west + meta.ncol * meta.res;
  overlay = { canvas, rows, ctx: canvas.getContext('2d'), image: new ImageData(meta.ncol, H),
    coordinates: [[meta.west, meta.north], [east, meta.north], [east, south], [meta.west, south]] };
}
function paint() {
  const { rows, image, ctx } = overlay, px = new Uint32Array(image.data.buffer);
  const colors = new Uint32Array(meta.n), values = change[state.unit], from = state.cover * meta.n;
  for (let i = 0; i < meta.n; i++) { const [r, g, b] = colorOf(values[from + i], state.unit); colors[i] = (255 << 24 | b << 16 | g << 8 | r) >>> 0; }
  for (let y = 0; y < rows.length; y++) {
    const start = rows[y] * meta.ncol;
    for (let c = 0; c < meta.ncol; c++) { const i = index[start + c]; px[y * meta.ncol + c] = i < 0 ? 0 : colors[i]; }
  }
  ctx.putImageData(image, 0, 0);
  const source = map?.getSource('change');
  if (source) { source.play(); map.once('render', () => source.pause()); map.triggerRepaint(); }
}
const collection = features => ({ type: 'FeatureCollection', features });
const feature = geometry => ({ type: 'Feature', properties: {}, geometry });
const home = () => [[meta.west, meta.north - meta.nrow * meta.res], [meta.west + meta.ncol * meta.res, meta.north]];

function setUpMap() {
  map = new maplibregl.Map({ container: 'map', style: config.basemap, bounds: home(), fitBoundsOptions: { padding: 20 }, minZoom: 3, maxZoom: 13, dragRotate: false, pitchWithRotate: false, attributionControl: { compact: true } });
  window.explorerMap = map;
  map.touchZoomRotate.disableRotation();
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
  map.on('load', () => {
    const labels = map.getStyle().layers.find(l => l.type === 'symbol')?.id;
    map.addSource('change', { type: 'canvas', canvas: overlay.canvas, coordinates: overlay.coordinates, animate: false });
    map.addLayer({ id: 'change', type: 'raster', source: 'change', paint: { 'raster-resampling': 'nearest', 'raster-fade-duration': 0, 'raster-opacity': opacity } }, labels);
    map.getStyle().layers.filter(l => l.type === 'symbol' && l.layout?.['text-field']).forEach(l => {      // readable on dark squares
      map.setPaintProperty(l.id, 'text-color', '#2b1910'); map.setPaintProperty(l.id, 'text-halo-color', 'rgba(255,255,255,.9)'); map.setPaintProperty(l.id, 'text-halo-width', 1.6);
    });
    map.addSource('states', { type: 'geojson', data: states });
    map.addLayer({ id: 'states', type: 'line', source: 'states', paint: { 'line-color': '#2b1910', 'line-width': 1, 'line-opacity': .55 } }, labels);
    map.addSource('area', { type: 'geojson', data: collection([]) });
    map.addLayer({ id: 'area-halo', type: 'line', source: 'area', paint: { 'line-color': '#ffffff', 'line-width': 6 } }, labels);
    map.addLayer({ id: 'area', type: 'line', source: 'area', paint: { 'line-color': '#1a0f0a', 'line-width': 2.5 } }, labels);
    map.addSource('sketch', { type: 'geojson', data: collection([]) });
    map.addLayer({ id: 'sketch', type: 'line', source: 'sketch', paint: { 'line-color': '#1a0f0a', 'line-width': 2.5, 'line-dasharray': [2, 1.5] } });
    map.addLayer({ id: 'sketch-points', type: 'circle', source: 'sketch', filter: ['==', '$type', 'Point'], paint: { 'circle-radius': 5, 'circle-color': '#fff', 'circle-stroke-color': '#1a0f0a', 'circle-stroke-width': 2 } });
    $('loading').hidden = true;
    paint(); outline();
  });
  map.on('error', e => { if (!map.isStyleLoaded()) $('loading').textContent = 'The map background did not load. Check your connection and reload the page.'; console.warn(e.error); });

  const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 12 });
  map.on('mousemove', e => {
    if (drawing) return;
    const i = cellAt(e.lngLat.lng, e.lngLat.lat);
    map.getCanvas().style.cursor = i < 0 ? '' : 'pointer';
    if (i < 0) return popup.remove();
    const u = state.unit;
    popup.setLngLat(e.lngLat).setText(`${num(change[u][state.cover * meta.n + i], u, true)}${u === 'abs' ? ' Shannon units' : ' diversity'}. Click for details.`).addTo(map);
  });
  map.on('mouseout', () => popup.remove());
  map.on('click', e => {
    popup.remove();
    if (drawing) return addCorner(e);
    pickPoint(e.lngLat.lng, e.lngLat.lat, 'The square you clicked', false);
  });
}

// ---- 6. Choosing an area ----------------------------------------------------------------
const say = text => { $('message').textContent = text; };
function outline() {
  if (!map?.getSource('area')) return;
  map.getSource('area').setData(collection(state.area.shapes ?? []));
}
function boundsOf(shapes) {
  const b = new maplibregl.LngLatBounds();
  shapes.forEach(f => polygons(f.geometry).forEach(p => p[0].forEach(([x, y]) => b.extend([x, y]))));
  return b;
}
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function choose(area, zoom = true) {
  say('');
  state.area = summarize(area);
  if (area.kind !== 'state' && area.kind !== 'county') { $('state').value = ''; listCounties(''); }
  outline(); render();
  if (zoom) map.fitBounds(area.shapes ? boundsOf(area.shapes) : home(), { padding: 50, maxZoom: 10, duration: calm() ? 0 : 900 });
}
function pickPoint(lon, lat, name, zoom = true) {
  const i = cellAt(lon, lat);
  if (i < 0) {
    if (zoom) map.jumpTo({ center: [lon, lat], zoom: 9 });
    return say('There is no prediction here. Colored squares show where the model applies. Click one nearby, or draw a wider area.');
  }
  choose({ name, kind: 'point', cells: [i], shapes: [feature(squareShape(i))] }, zoom);
}
function pickShapes(name, kind, shapes) {
  let cells = squaresIn({ type: 'GeometryCollection', geometries: shapes.map(f => f.geometry) }, kind === 'shape');
  if (!cells.length) cells = squaresIn({ type: 'GeometryCollection', geometries: shapes.map(f => f.geometry) }, true);
  if (!cells.length) return say('There are no predictions inside that area. Colored squares show where the model applies.');
  choose({ name, kind, cells, shapes });
}

// Address search: runs only when Find is pressed, never while typing.
$('search').addEventListener('submit', async e => {
  e.preventDefault();
  const q = $('address').value.trim(), button = e.target.querySelector('button');
  if (!q) return say('Type an address, town or ZIP code first.');
  button.disabled = true; say('');
  try {
    const r = await fetch(`${config.geocoder}?${new URLSearchParams({ format: 'jsonv2', limit: 1, countrycodes: 'us', q })}`);
    if (!r.ok) throw new Error(r.status);
    const [hit] = await r.json();
    if (!hit) say('That address was not found. Check the spelling, try the town or ZIP code, or click the map.');
    else pickPoint(+hit.lon, +hit.lat, `Square around ${q}`);
  } catch (err) { console.warn(err); say('The address search is not responding. Try again in a minute, or click the map.'); }
  button.disabled = false;
});

function listCounties(st) {
  const sel = $('county'); sel.replaceChildren(new Option(st ? 'Whole state' : 'Choose a state', ''));
  sel.disabled = !st;
  counties.features.filter(f => f.properties.STUSPS === st).sort((a, b) => a.properties.NAMELSAD.localeCompare(b.properties.NAMELSAD))
    .forEach(f => sel.add(new Option(f.properties.NAMELSAD, f.properties.GEOID)));
}
function pickState() {
  const f = states.features.find(s => s.properties.STUSPS === $('state').value);
  if (f) pickShapes(`${f.properties.NAME}, longleaf pine range`, 'state', [f]); else choose(all);
}
$('state').addEventListener('change', () => { listCounties($('state').value); pickState(); });
$('county').addEventListener('change', () => {
  const f = counties.features.find(c => c.properties.GEOID === $('county').value);
  if (f) pickShapes(`${f.properties.NAMELSAD}, ${f.properties.STUSPS}`, 'county', [f]); else pickState();
});
$('clear').addEventListener('click', () => choose(all));

// Drawing
function sketch(cursor) {
  const pts = drawing ? [...drawing, ...(cursor ? [cursor] : [])] : [];
  const shapes = pts.slice(0, drawing?.length).map(p => feature({ type: 'Point', coordinates: p }));
  if (pts.length > 1) shapes.push(feature({ type: 'LineString', coordinates: pts.length > 2 ? [...pts, pts[0]] : pts }));
  map.getSource('sketch').setData(collection(shapes));
}
const trace = e => sketch([e.lngLat.lng, e.lngLat.lat]);
function draw(on) {
  drawing = on ? [] : null;
  $('drawbar').hidden = !on; $('draw').disabled = on; $('drawdone').disabled = true;
  $('drawhint').textContent = 'Click the map to add corners.';
  map.getCanvas().style.cursor = on ? 'crosshair' : '';
  map.doubleClickZoom[on ? 'disable' : 'enable']();
  map[on ? 'on' : 'off']('mousemove', trace);
  sketch();
}
function addCorner(e) {
  const p = [e.lngLat.lng, e.lngLat.lat], last = drawing.at(-1);
  if (last) { const a = map.project(last); if (Math.hypot(a.x - e.point.x, a.y - e.point.y) < 6) return; }   // second click of a double-click
  drawing.push(p); sketch();
  $('drawdone').disabled = drawing.length < 3;
  if (drawing.length >= 3) $('drawhint').textContent = 'Add more corners, or finish.';
}
function finish() {
  if (!drawing || drawing.length < 3) return;
  const ring = [...drawing, drawing[0]]; draw(false);
  pickShapes('The area you drew', 'shape', [feature({ type: 'Polygon', coordinates: [ring] })]);
}
$('draw').addEventListener('click', () => { if (map.getSource('sketch')) { say(''); draw(true); if (innerWidth <= 820) $('mapwrap').scrollIntoView(); } });
$('drawdone').addEventListener('click', finish);
$('drawcancel').addEventListener('click', () => draw(false));
addEventListener('keydown', e => { if (drawing && e.key === 'Escape') draw(false); });

// Uploading: read in the browser, never sent anywhere
function readKml(text) {
  const doc = new DOMParser().parseFromString(text, 'text/xml');
  const ring = el => el.textContent.trim().split(/\s+/).map(p => p.split(',').slice(0, 2).map(Number));
  return [...doc.getElementsByTagNameNS('*', 'Polygon')].map(p =>
    feature({ type: 'Polygon', coordinates: [...p.getElementsByTagNameNS('*', 'coordinates')].map(ring) }));
}
$('uploadbtn').addEventListener('click', () => $('upload').click());
$('upload').addEventListener('change', async e => {
  const file = e.target.files[0]; e.target.value = '';
  if (!file) return;
  if (file.size > 20e6) return say('That file is over 20 MB. Upload a smaller or simplified boundary.');
  try {
    let found;
    if (/\.zip$/i.test(file.name)) found = [(await (await import('./vendor/shp.esm.min.js')).default(await file.arrayBuffer()))].flat().flatMap(c => c.features);
    else if (/\.kml$/i.test(file.name)) found = readKml(await file.text());
    else { const g = JSON.parse(await file.text()); found = g.features ?? [g.type === 'Feature' ? g : feature(g)]; }
    const shapes = found.filter(f => f.geometry && polygons(f.geometry).length).map(f => feature(f.geometry));
    if (!shapes.length) return say('That file has no area in it. Upload a boundary made of polygons, not points or lines.');
    const ok = shapes.every(f => polygons(f.geometry).every(p => p[0].length > 3 && p.every(r => r.every(([x, y]) => Math.abs(x) <= 180 && Math.abs(y) <= 90))));
    if (!ok) return say('That boundary is not in longitude and latitude. Save it as WGS84, or upload a zipped shapefile that includes its .prj file.');
    pickShapes(file.name.replace(/\.[^.]+$/, ''), 'shape', shapes);
  } catch (err) { console.warn(err); say('That file could not be read. Upload a zipped shapefile (.shp, .dbf and .prj together), GeoJSON or KML.'); }
});

// ---- 7. Panel: result, curve, legend, table ---------------------------------------------
function rangeText(area, unit, k) {
  const { local, v } = rangeFor(area, unit, k);
  const span = `${num(v[0], unit, true)} to ${num(v[1], unit, true)}${unit === 'abs' ? ' units' : ''}`;
  if (k === 0) return '';
  if (local) return `Likely range: ${span}.`;
  return `Likely range for the whole region: ${span}. A range for this area is available from ${meta.max_field}% cover.`;
}
function scaleText(area) {
  const acres = meta.square_acres.toLocaleString('en-US');
  if (area.kind === 'point') return `This describes the roughly ${acres} acres around this point, not your property alone.`;
  if (area.kind === 'shape') return `This describes the ${area.cells.length === 1 ? 'map square' : area.cells.length.toLocaleString('en-US') + ' map squares'} your area touches, each about ${acres} acres, not your property alone.`;
  if (area.kind === 'range') return `Average of ${meta.n.toLocaleString('en-US')} map squares, each about ${acres} acres.`;
  return `Average of ${area.cells.length.toLocaleString('en-US')} map squares with predictions, each about ${acres} acres.`;
}

const box = { w: 390, h: 170, top: 12, bottom: 24, pad: 8 };       // pad matches half the slider thumb
const X = k => box.pad + k / 100 * (box.w - 2 * box.pad);
const axis = { pct: { min: -32, max: 10, ticks: [0, -10, -20, -30] }, abs: { min: -.75, max: .2, ticks: [0, -.2, -.4, -.6] } };
const Y = (v, u) => box.top + (axis[u].max - v) / (axis[u].max - axis[u].min) * (box.h - box.top - box.bottom);
function drawChart(area) {
  const u = state.unit, k = state.cover, c = area.curve[u], f = meta.max_field, base = box.h - box.bottom;
  const pts = arr => arr.map(([a, b]) => `${X(a).toFixed(1)},${Y(b, u).toFixed(1)}`).join(' ');
  const lo = [], hi = [];
  if (area.kind === 'range') meta.region.forEach(r => { lo.push([r.cover, r[u + '_lo']]); hi.unshift([r.cover, r[u + '_hi']]); });
  else { const [a, b] = area.range[u]; lo.push([f, a], [100, a]); hi.push([100, b], [f, b]); }
  $('chart').innerHTML = `<svg viewBox="0 0 ${box.w} ${box.h}" role="img" aria-label="Predicted change in diversity from 0 to 100% cogongrass cover. The slider below reads out each value.">
    <defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line class="hatch" y2="6"/></pattern></defs>
    <rect x="${X(f)}" y="${box.top}" width="${X(100) - X(f)}" height="${base - box.top}" fill="url(#hatch)"/>
    ${axis[u].ticks.map(t => `<line class="${t ? 'grid' : 'zero'}" x1="${X(0)}" x2="${X(100)}" y1="${Y(t, u)}" y2="${Y(t, u)}"/><text x="${X(0)}" y="${Y(t, u) - 4}">${t ? num(t, u).replace('.0', '') : 'No change'}</text>`).join('')}
    <polygon class="band" points="${pts([...lo, ...hi])}"/>
    <polyline class="line" points="${pts(c.map((v, i) => [i, v]))}"/>
    <line class="now" x1="${X(k)}" x2="${X(k)}" y1="${box.top}" y2="${base}"/>
    <circle class="dot" cx="${X(k)}" cy="${Y(c[k], u)}" r="6"/>
    ${[0, 25, 50, 75, 100].map(t => `<text x="${X(t)}" y="${box.h - 6}" text-anchor="${t ? t === 100 ? 'end' : 'middle' : 'start'}">${t}%</text>`).join('')}
  </svg>`;
}
function drawLegend() {
  const u = state.unit, { even, breaks } = config.classes[u], x = v => u === 'pct' ? `${v}%` : v.toFixed(2);
  const rows = [[config.colors.gain, `Gain over ${x(even)}`], [config.colors.even, 'Little or no change'],
    ...config.colors.loss.map((c, i) => [c, i === 0 ? `${x(even)} to ${x(breaks[0])}` : i === breaks.length ? `Over ${x(breaks[i - 1])}` : `${x(breaks[i - 1])} to ${x(breaks[i])}`])];
  $('legend').innerHTML = `<b>${u === 'pct' ? 'Loss of plant diversity' : 'Loss in Shannon units'}</b>` + rows.map(([c, t]) => `<div><i style="background:${onMap(c)}"></i>${t}</div>`).join('');
}
function drawTable(area) {
  const u = state.unit, ks = [0, 10, 20, 30, 40, 50, 60, 70, 80, 85, 90, 92, 100];
  $('table').innerHTML = `<table><thead><tr><th scope="col">Cover</th><th scope="col">Change${u === 'abs' ? ' (units)' : ''}</th><th scope="col">Likely range${area.kind === 'range' ? '' : '*'}</th></tr></thead><tbody>` +
    ks.map(k => { const r = rangeFor(area, u, k); return `<tr><td>${k}%</td><td>${num(area.curve[u][k], u, true)}</td><td>${k ? `${num(r.v[0], u, true)} to ${num(r.v[1], u, true)}${r.local ? '' : '*'}` : ''}</td></tr>`; }).join('') +
    `</tbody></table>${area.kind === 'range' ? '' : '<p class="small">* Range for the whole region, not this area.</p>'}`;
}
function render() {
  const { cover: k, unit: u, area } = state;
  $('covernum').textContent = `${k}%`; $('cover').value = k;
  $('cover').setAttribute('aria-valuetext', `${k}% cover, ${num(area.curve[u][k], u, true)} change`);
  $('beyond').hidden = k <= meta.max_field;
  $('areaname').textContent = area.name;
  $('headline').textContent = headline(area.curve[u][k], u);
  $('range').textContent = rangeText(area, u, k);
  $('scale').textContent = scaleText(area);
  $('clear').hidden = area.kind === 'range';
  document.querySelectorAll('[data-unit]').forEach(b => b.setAttribute('aria-pressed', b.dataset.unit === u));
  drawChart(area); drawTable(area);
}
let queued = false;
function setCover(k) {
  state.cover = Math.max(0, Math.min(100, Math.round(k)));
  if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; render(); paint(); }); }
}
$('cover').addEventListener('input', e => setCover(+e.target.value));
const fromChart = e => { const r = $('chart').getBoundingClientRect(); setCover(((e.clientX - r.left) / r.width * box.w - box.pad) / (box.w - 2 * box.pad) * 100); };
$('chart').addEventListener('pointerdown', e => { $('chart').setPointerCapture(e.pointerId); fromChart(e); });
$('chart').addEventListener('pointermove', e => { if (e.buttons) fromChart(e); });
document.querySelectorAll('[data-unit]').forEach(b => b.addEventListener('click', () => { state.unit = b.dataset.unit; render(); drawLegend(); paint(); }));

// ---- 8. Downloads -------------------------------------------------------------------------
const fileName = ext => `cogongrass_${state.area.name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 50)}.${ext}`;
function save(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
}
function csvText() {
  const a = state.area, q = s => `"${String(s).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const rows = [['area', 'map_squares', 'cogongrass_cover_percent', 'change_percent', 'change_percent_low', 'change_percent_high', 'change_shannon', 'change_shannon_low', 'change_shannon_high', 'range_describes', 'beyond_field_data', 'source']];
  for (let k = 0; k <= 100; k++) {
    const p = rangeFor(a, 'pct', k), s = rangeFor(a, 'abs', k);
    rows.push([q(a.name), a.cells?.length ?? meta.n, k, a.curve.pct[k].toFixed(2), p.v[0].toFixed(2), p.v[1].toFixed(2), a.curve.abs[k].toFixed(4), s.v[0].toFixed(4), s.v[1].toFixed(4),
      q(p.local ? 'this area' : 'whole region'), k > meta.max_field ? 'yes' : 'no', q(config.citation)]);
  }
  return '\ufeff' + rows.map(r => r.join(',')).join('\r\n') + '\r\n';
}
$('csv').addEventListener('click', () => save(new Blob([csvText()], { type: 'text/csv' }), fileName('csv')));

const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
const snapshot = () => new Promise(ok => { map.once('render', () => ok({ url: map.getCanvas().toDataURL('image/jpeg', .9), ratio: map.getCanvas().height / map.getCanvas().width })); map.triggerRepaint(); });
async function makePdf() {
  if (!window.jspdf) await loadScript('vendor/jspdf.umd.min.js');
  const doc = new window.jspdf.jsPDF({ unit: 'pt', format: 'letter' }), L = 48, W = 612 - 2 * L, a = state.area, k = state.cover;
  const plain = s => s.replace(/−/g, '-');                       // the PDF font has no true minus sign
  let y = 40;
  const text = (s, size, style = 'normal', width = W, x = L, color = '#2b1910') => {
    doc.setFont('helvetica', style).setFontSize(size).setTextColor(color);
    const lines = doc.splitTextToSize(plain(s), width); doc.text(lines, x, y + size, { lineHeightFactor: 1.25 }); y += lines.length * size * 1.25 + 2;
  };
  text(config.title, 10, 'normal', W, L, '#69513f'); y += 6;
  text(a.name, 19, 'bold');
  text(`Predicted change in plant diversity at ${k}% cogongrass cover, compared with 0%`, 11); y += 8;

  const top = y, half = W / 2 - 10;                                // both units side by side
  let low = y;
  ['pct', 'abs'].forEach((u, i) => {
    y = top; const x = L + i * (half + 20), r = rangeFor(a, u, k);
    text(`${num(a.curve[u][k], u, true)}${u === 'abs' ? ' Shannon units' : ''}`, 20, 'bold', half, x);
    if (k) text(`Likely range${r.local ? '' : ' for the whole region'}: ${num(r.v[0], u, true)} to ${num(r.v[1], u, true)}`, 9.5, 'normal', half, x);
    low = Math.max(low, y);
  });
  y = low + 2;
  text(scaleText(a), 9.5); if (k > meta.max_field) text($('beyond').textContent, 9.5);
  y += 4;

  const shot = await snapshot(), mh = Math.min(235, W * shot.ratio), mw = mh / shot.ratio, mx = L;   // map
  doc.addImage(shot.url, 'JPEG', mx, y, mw, mh); doc.setDrawColor('#8d745f').setLineWidth(.5).rect(mx, y, mw, mh);
  const u = state.unit, { even, breaks } = config.classes[u], f = v => u === 'pct' ? `${v}%` : v.toFixed(2);
  const key = [[config.colors.gain, `Gain over ${f(even)}`], [config.colors.even, 'Little or no change'], ...config.colors.loss.map((c, i) => [c, i === 0 ? `Loss ${f(even)} to ${f(breaks[0])}` : i === breaks.length ? `Loss over ${f(breaks[i - 1])}` : `Loss ${f(breaks[i - 1])} to ${f(breaks[i])}`])];
  const beside = mw < W - 110;
  y += mh + 13; doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor('#2b1910');
  key.forEach(([c, t], i) => {
    const kx = beside ? mx + mw + 14 : L + (i % 4) * (W / 4), ky = beside ? y - mh + i * 15 : y + Math.floor(i / 4) * 13;
    doc.setFillColor(onMap(c)).rect(kx, ky - 7, 10, 9, 'F'); doc.text(t, kx + 15, ky);
  });
  y += beside ? -7 : 18;
  text('Map: OpenFreeMap, OpenMapTiles, data from OpenStreetMap contributors', 7, 'normal', W, L, '#69513f'); y += 10;

  text(`How the prediction changes with cover (${u === 'pct' ? 'percent' : 'Shannon units'})`, 10.5, 'bold');   // curve
  y += 4; const ch = 105, cx = v => L + 40 + v / 100 * (W - 40), cy = v => y + (axis[u].max - v) / (axis[u].max - axis[u].min) * ch;
  doc.setFillColor('#eee9df').rect(cx(meta.max_field), y, cx(100) - cx(meta.max_field), ch, 'F');
  doc.setFontSize(8).setFont('helvetica', 'normal').setTextColor('#69513f');
  axis[u].ticks.forEach(t => { doc.setDrawColor(t ? '#e2d4ba' : '#69513f').setLineWidth(.6).line(cx(0), cy(t), cx(100), cy(t)); doc.text(plain(num(t, u)).replace('.0%', '%'), L + 34, cy(t) + 3, { align: 'right' }); });
  const path = (v, color, width, dash = []) => { doc.setDrawColor(color).setLineWidth(width).setLineDashPattern(dash, 0); for (let i = 1; i < v.length; i++) doc.line(cx(v[i - 1][0]), cy(v[i - 1][1]), cx(v[i][0]), cy(v[i][1])); doc.setLineDashPattern([], 0); };
  const from = a.kind === 'range' ? 0 : meta.max_field;
  [0, 1].forEach(s => path(Array.from({ length: 101 - from }, (_, i) => [from + i, rangeFor(a, u, from + i).v[s]]), '#b98a62', .8, [3, 2]));
  path(a.curve[u].map((v, i) => [i, v]), '#983a06', 1.8);
  doc.setFillColor('#983a06').circle(cx(k), cy(a.curve[u][k]), 3.5, 'F');
  [0, 25, 50, 75, 100].forEach(t => doc.text(`${t}%`, cx(t), y + ch + 11, { align: t === 100 ? 'right' : 'center' }));
  y += ch + 17;
  text(`Solid line: prediction. Dashed lines: likely range${from ? `, available for this area from ${from}% cover` : ''}. Shaded: beyond the ${meta.max_field}% cover measured in the field.`, 8, 'normal', W, L, '#69513f'); y += 6;

  text(config.actionTitle, 10.5, 'bold'); text(`${config.actionText} ${config.actionLink.url}`, 9); y += 5;
  text('Limits', 10.5, 'bold');
  text('Only 8 of 206 field plots had more than 80% cogongrass cover, so the size and timing of the drop are estimates. The range is the middle 95% of 30 model refits. The map shows what the model predicts if cogongrass reached this cover, not where cogongrass is now.', 9); y += 5;
  text(`${config.paperStatus} ${config.citation} ${config.agencyNotice}`.trim(), 8, 'normal', W, L, '#69513f');
  doc.setProperties({ title: `${config.title}: ${a.name}` });
  return { blob: doc.output('blob'), pages: doc.getNumberOfPages(), end: y };
}
$('pdf').addEventListener('click', async e => {
  const b = e.currentTarget; b.disabled = true; b.textContent = 'Making the PDF…'; say('');
  try { const r = await makePdf(); window.explorerPdf = r; save(r.blob, fileName('pdf')); }
  catch (err) { console.error(err); say('The PDF could not be made. Reload the page and try again.'); }
  b.disabled = false; b.textContent = 'Download PDF';
});

// ---- 9. Start --------------------------------------------------------------------------------
document.title = $('title').textContent = config.title;
$('home').textContent = config.homeLink.text; $('home').href = config.homeLink.url;
$('actiontitle').textContent = config.actionTitle; $('actiontext').textContent = config.actionText;
$('actionlink').textContent = config.actionLink.text; $('actionlink').href = config.actionLink.url;
$('paper').textContent = config.paperStatus; $('citation').textContent = config.citation; $('authors').textContent = config.authors;
$('funding').textContent = config.funding; $('disclaimer').textContent = config.disclaimer;
$('notice').textContent = config.agencyNotice; $('notice').hidden = !config.agencyNotice;
config.logos.forEach(l => { const a = document.createElement('a'), i = new Image(); a.href = l.url; i.src = l.src; i.alt = l.alt; a.append(i); $('logos').append(a); });

try {
  await load();
  const last = meta.region[100];
  $('acres').textContent = meta.square_acres.toLocaleString('en-US');
  $('refitnote').textContent = `At full cover the main model predicts a loss of ${Math.abs(last.pct).toFixed(0)}% across the region. The refits average ${Math.abs(last.pct_mean).toFixed(0)}%, and some show no loss.`;
  states.features.sort((a, b) => a.properties.NAME.localeCompare(b.properties.NAME)).forEach(s => $('state').add(new Option(s.properties.NAME, s.properties.STUSPS)));
  state.area = summarize(all);
  render(); drawLegend(); setUpOverlay(); paint(); setUpMap();
} catch (err) {
  console.error(err);
  $('loading').textContent = 'The predictions did not load. Check your connection and reload the page.';
}
