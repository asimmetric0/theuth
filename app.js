/* Theuth — logica dell'app */
(() => {
'use strict';

/* ================= utilità ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const now = () => Date.now();
const nf = n => (Math.round(n || 0)).toLocaleString('it-IT');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ic = (n, cls = '') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const wc = s => (String(s || '').match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) || []).length;
const textOf = html => String(html || '').replace(/<(br|\/p|\/h\d|\/li|\/blockquote|\/div)[^>]*>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const roman = n => { if (!n || n < 1) return ''; const v = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]; let s = ''; for (const [a, r] of v) while (n >= a) { s += r; n -= a } return s };
const hm = t => new Date(t).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
function ago(t) {
  if (!t) return '';
  const s = (now() - t) / 1000;
  if (s < 50) return 'adesso';
  if (s < 3600) { const m = Math.round(s / 60); return m === 1 ? 'un minuto fa' : `${m} minuti fa` }
  if (s < 86400) { const h = Math.round(s / 3600); return h === 1 ? "un'ora fa" : `${h} ore fa` }
  const d = Math.floor(s / 86400);
  if (d === 1) return 'ieri';
  if (d < 7) return `${d} giorni fa`;
  return new Date(t).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' });
}
const localISO = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parseDay = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null };
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch { return d } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false } }
};
let toastT = 0;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 3800) }

/* ================= palette e ornamenti ================= */
const P = { red: '#E21F26', green: '#1D5E21', cream: '#E8C9A0', lilac: '#CFA0CB', orange: '#EA7022', pink: '#E6387A', maroon: '#6B0D17', mustard: '#C9900F' };
const COLORS = ['red', 'green', 'orange', 'pink', 'maroon', 'mustard', 'lilac', 'cream'];
const CNAME = { red: 'Rosso', green: 'Verde', orange: 'Arancio', pink: 'Rosa', maroon: 'Granata', mustard: 'Senape', lilac: 'Lilla', cream: 'Crema' };
const INK_DARK = { cream: 1, lilac: 1, mustard: 1, orange: 1, pink: 1 };
const inkFor = c => INK_DARK[c] ? '#2B0B10' : '#FFF6E8';
function rgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)) }
function mix(a, b, t) { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('') }
const light = (c, t) => mix(c, '#ffffff', t), dark = (c, t) => mix(c, '#000000', t);
const uri = svg => `url('data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29')}')`;
const SVG = (w, h, body, vb) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb || `0 0 ${w} ${h}`}">${body}</svg>`;
const f1 = v => +v.toFixed(1);

function starPts(cx, cy, R, r) {
  const p = [];
  for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + i * Math.PI / 8, d = i % 2 ? r : R; p.push(f1(cx + d * Math.cos(a)) + ',' + f1(cy + d * Math.sin(a))) }
  return p.join(' ');
}
function facetStar(cx, cy, R, r, c1, c2) {
  const pt = (i, d) => { const a = -Math.PI / 2 + i * Math.PI / 8; return f1(cx + d * Math.cos(a)) + ',' + f1(cy + d * Math.sin(a)) };
  let s = '';
  for (let k = 0; k < 8; k++) { const i = k * 2; s += `<polygon points="${cx},${cy} ${pt(i - 1, r)} ${pt(i, R)}" fill="${c1}"/><polygon points="${cx},${cy} ${pt(i, R)} ${pt(i + 1, r)}" fill="${c2}"/>` }
  return s;
}
/* blocco tonale con stella sfaccettata (ispirato alla trapunta dipinta) */
function block(c, u = 100, x = 0, y = 0) {
  const m = u / 2, hi = light(c, .09), lo = dark(c, .09);
  return `<g transform="translate(${x} ${y})"><rect width="${u}" height="${u}" fill="${c}"/>
  <polygon points="0,0 ${u},0 ${m},${m}" fill="${hi}"/><polygon points="0,${u} ${u},${u} ${m},${m}" fill="${hi}"/>
  <polygon points="0,0 0,${u} ${m},${m}" fill="${lo}"/><polygon points="${u},0 ${u},${u} ${m},${m}" fill="${lo}"/>
  ${facetStar(m, m, u * .47, u * .19, light(c, .36), light(c, .24))}
  <rect x=".5" y=".5" width="${u - 1}" height="${u - 1}" fill="none" stroke="#ffffff" stroke-opacity=".22"/></g>`;
}
const blockSVG = c => SVG(100, 100, block(c));
/* striscia a scacchi con stelle (ispirata alla prima immagine) */
function stripSVG() {
  const u = 20;
  const A = [['q', 'green'], ['s', 'cream'], ['q', 'lilac'], ['s', 'green'], ['q', 'orange'], ['s', 'pink']];
  const B = [['s', 'orange'], ['q', 'pink'], ['s', 'mustard'], ['q', 'maroon'], ['s', 'lilac'], ['q', 'cream']];
  let s = '';
  [A, B].forEach((row, ri) => row.forEach(([k, c], ci) => {
    const x = ci * u, y = ri * u;
    s += k === 'q' ? `<rect x="${x}" y="${y}" width="${u}" height="${u}" fill="${P[c]}"/>`
      : `<rect x="${x}" y="${y}" width="${u}" height="${u}" fill="${P.red}"/><polygon points="${starPts(x + u / 2, y + u / 2, u * .47, u * .2)}" fill="${P[c]}"/>`;
  }));
  return SVG(u * 6, u * 2, s);
}
function patternSVG(cols) { const u = 110; return SVG(u * 3, u * 2, cols.map((c, i) => block(c, u, (i % 3) * u, Math.floor(i / 3) * u)).join('')) }
/* cornice patchwork (stella dell'Ohio + quadrato nel quadrato) */
function ohio(x, y, u) {
  const t = u / 3, D = '#3A0710', M = P.mustard;
  let s = `<g transform="translate(${x} ${y})"><rect width="${u}" height="${u}" fill="${M}"/>`;
  for (const [i, j] of [[0, 0], [2, 0], [0, 2], [2, 2]]) s += `<rect x="${i * t}" y="${j * t}" width="${t}" height="${t}" fill="${D}"/>`;
  const tri = (a, b, c) => `<polygon points="${a} ${b} ${c}" fill="${D}"/>`;
  s += tri(`${t},0`, `${t},${t}`, `${1.5 * t},${t / 2}`) + tri(`${2 * t},0`, `${2 * t},${t}`, `${1.5 * t},${t / 2}`);
  s += tri(`${t},${u}`, `${t},${2 * t}`, `${1.5 * t},${2.5 * t}`) + tri(`${2 * t},${u}`, `${2 * t},${2 * t}`, `${1.5 * t},${2.5 * t}`);
  s += tri(`0,${t}`, `${t},${t}`, `${t / 2},${1.5 * t}`) + tri(`0,${2 * t}`, `${t},${2 * t}`, `${t / 2},${1.5 * t}`);
  s += tri(`${u},${t}`, `${2 * t},${t}`, `${2.5 * t},${1.5 * t}`) + tri(`${u},${2 * t}`, `${2 * t},${2 * t}`, `${2.5 * t},${1.5 * t}`);
  s += `<rect x="${t * 1.22}" y="${t * 1.22}" width="${t * .56}" height="${t * .56}" fill="${D}"/></g>`;
  return s;
}
function sqsq(x, y, u) {
  const t = u / 3, L = P.lilac, C = '#EEDDB5', R = '#7A0A12';
  let s = `<g transform="translate(${x} ${y})"><rect width="${u}" height="${u}" fill="${C}"/>`;
  for (const [i, j] of [[0, 0], [2, 0], [0, 2], [2, 2]]) s += `<rect x="${i * t}" y="${j * t}" width="${t}" height="${t}" fill="${L}"/>`;
  s += `<polygon points="${t},0 ${2 * t},0 ${1.5 * t},${t * .8}" fill="${L}"/><polygon points="${t},${u} ${2 * t},${u} ${1.5 * t},${u - t * .8}" fill="${L}"/>`;
  s += `<polygon points="0,${t} 0,${2 * t} ${t * .8},${1.5 * t}" fill="${L}"/><polygon points="${u},${t} ${u},${2 * t} ${u - t * .8},${1.5 * t}" fill="${L}"/>`;
  s += `<rect x="${t * .82}" y="${t * .82}" width="${t * 1.36}" height="${t * 1.36}" fill="${R}"/></g>`;
  return s;
}
function quiltSVG() {
  const u = 24; let s = '';
  for (const [x, y] of [[0, 0], [3, 0], [0, 3], [3, 3]]) s += ohio(x * u, y * u, u);
  for (const y of [0, 3]) { s += sqsq(u, y * u, u) + ohio(2 * u, y * u, u) }
  for (const x of [0, 3]) { s += sqsq(x * u, u, u) + ohio(x * u, 2 * u, u) }
  return SVG(u * 4, u * 4, s);
}
/* fregio verticale (alloro) e tulipano, da tavola di ornato */
const laurelSVG = (bg, fg) => SVG(22, 26, `<rect width="22" height="26" fill="${bg}"/><path d="M11 0v26" stroke="${fg}" stroke-width="1.3"/><path d="M11 17C6 16 2.5 11 3 4c4 2 7 6 8 13z" fill="${fg}"/><path d="M11 17c5-1 8.5-6 8-13-4 2-7 6-8 13z" fill="${fg}"/><circle cx="11" cy="23" r="1.4" fill="${fg}"/>`);
const tulipSVG = (bg, fg, ac) => SVG(20, 52, `<rect width="20" height="52" fill="${bg}"/><path d="M10 0v52" stroke="${fg}" stroke-width="1.2"/><path d="M10 27C4 26 2.6 17 4 9c2.4 3 4 5 6 8 2-3 3.6-5 6-8 1.4 8 0 17-6 18z" fill="${ac}"/><path d="M10 41c-3-3-6-3-8.4 0 2.6 2 5.4 2 8.4 0zM10 41c3-3 6-3 8.4 0-2.6 2-5.4 2-8.4 0z" fill="${fg}"/>`);
/* punto croce */
const QUARTER = [
  '..........#',
  '.........##',
  '........#.#',
  '...###...##',
  '..#...#..#.',
  '..#.#.#.##.',
  '..#..#..#..',
  '...#...#...',
  '....###.#..',
  '........###',
  '##.##.#####'];
function motifGrid() {
  const n = 21, g = [];
  for (let R = 0; R < n; R++) { let row = ''; for (let C = 0; C < n; C++) { const r = R <= 10 ? R : 20 - R, c = C <= 10 ? C : 20 - C; row += (QUARTER[r][c] === '#' || QUARTER[c][r] === '#') ? '#' : '.' } g.push(row) }
  return g;
}
const SMALL = ['....#....', '...###...', '..#.#.#..', '.#..#..#.', '#########', '.#..#..#.', '..#.#.#..', '...###...', '....#....'];
function stitch(grid, color, cell = 6) {
  let s = '';
  grid.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === '#') { const x = c * cell, y = r * cell, p = cell * .2; s += `M${f1(x + p)} ${f1(y + p)}L${f1(x + cell - p)} ${f1(y + cell - p)}M${f1(x + cell - p)} ${f1(y + p)}L${f1(x + p)} ${f1(y + cell - p)}` } }));
  const w = grid[0].length * cell, h = grid.length * cell;
  return SVG(w, h, `<path d="${s}" stroke="${color}" stroke-width="${cell * .3}" stroke-linecap="round" fill="none"/>`);
}
function ruleSVG(color) {
  const g = SMALL, cell = 4, mw = g.length * cell, W = 360, H = mw, x0 = (W - mw) / 2;
  let s = '';
  g.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === '#') { const x = x0 + c * cell, y = r * cell, p = .8; s += `M${x + p} ${y + p}L${x + cell - p} ${y + cell - p}M${x + cell - p} ${y + p}L${x + p} ${y + cell - p}` } }));
  let dots = '';
  for (let x = 6; x < x0 - 10; x += 12) { dots += `M${x} ${H / 2 - 1.6}L${x + 3.2} ${H / 2 + 1.6}M${x + 3.2} ${H / 2 - 1.6}L${x} ${H / 2 + 1.6}`; dots += `M${W - x} ${H / 2 - 1.6}L${W - x - 3.2} ${H / 2 + 1.6}M${W - x - 3.2} ${H / 2 - 1.6}L${W - x} ${H / 2 + 1.6}` }
  return SVG(W, H, `<path d="${s}${dots}" stroke="${color}" stroke-width="1.3" stroke-linecap="round" fill="none"/>`);
}
const ornSVG = (c1, c2) => SVG(100, 30, `<path d="M4 15h30M66 15h30" stroke="${c2}" stroke-width="1.6" stroke-dasharray="4 4"/><polygon points="${starPts(50, 15, 13, 5.4)}" fill="${c1}"/><polygon points="${starPts(26, 15, 5, 2.1)}" fill="${c2}"/><polygon points="${starPts(74, 15, 5, 2.1)}" fill="${c2}"/>`);
const grainSVG = () => SVG(220, 220, `<filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .2  0 0 0 0 .12  0 0 0 .16 0"/></filter><rect width="220" height="220" filter="url(#n)"/>`);

/* cartiglio floreale */
const TONES = {
  red: { frame: '#8E1B14', panel: '#F6DCC6', cap: '#EA7022', leaf: '#6F7A23', leaf2: '#A3A83B', fl: '#E21F26', fl2: '#B3122E', dot: '#C9900F' },
  green: { frame: '#1D5E21', panel: '#E5E3B6', cap: '#9DAA4A', leaf: '#1D5E21', leaf2: '#5E8A2E', fl: '#F4EBD0', fl2: '#E6387A', dot: '#E6387A' },
  pink: { frame: '#B3205A', panel: '#FBE0E4', cap: '#E6387A', leaf: '#3D6B25', leaf2: '#7E9A3A', fl: '#E6387A', fl2: '#6B0D17', dot: '#C9900F' },
  orange: { frame: '#A84212', panel: '#FCE6C4', cap: '#C9900F', leaf: '#4F6B1E', leaf2: '#8E9A2E', fl: '#EA7022', fl2: '#E21F26', dot: '#6B0D17' },
  maroon: { frame: '#6B0D17', panel: '#F3D7C9', cap: '#B3122E', leaf: '#2F5A1E', leaf2: '#6F8A2C', fl: '#6B0D17', fl2: '#E6387A', dot: '#C9900F' },
  mustard: { frame: '#8A5E08', panel: '#F8E7B5', cap: '#C9900F', leaf: '#2F5A1E', leaf2: '#7E8A2A', fl: '#E21F26', fl2: '#EA7022', dot: '#1D5E21' },
  lilac: { frame: '#7A4C86', panel: '#F7E6F1', cap: '#CFA0CB', leaf: '#2F5A1E', leaf2: '#6E8C35', fl: '#9C5BA3', fl2: '#E6387A', dot: '#C9900F' },
  cream: { frame: '#9A6B3C', panel: '#FBF0DC', cap: '#E8C9A0', leaf: '#4F6B1E', leaf2: '#8E9A2E', fl: '#E6387A', fl2: '#E21F26', dot: '#C9900F' }
};
const floralCache = {};
function floral(tone = 'red') {
  if (floralCache[tone]) return floralCache[tone];
  const T = TONES[tone] || TONES.red, W = 600, H = 70;
  const leaf = 'M0 0C5-7 15-8 24-1C15 5 6 5 0 0Z', rib = 'M3 0Q12-1.6 20-1';
  const cub = (p, t) => { const m = 1 - t; return [m ** 3 * p[0][0] + 3 * m * m * t * p[1][0] + 3 * m * t * t * p[2][0] + t ** 3 * p[3][0], m ** 3 * p[0][1] + 3 * m * m * t * p[1][1] + 3 * m * t * t * p[2][1] + t ** 3 * p[3][1]] };
  const der = (p, t) => { const m = 1 - t; return [3 * m * m * (p[1][0] - p[0][0]) + 6 * m * t * (p[2][0] - p[1][0]) + 3 * t * t * (p[3][0] - p[2][0]), 3 * m * m * (p[1][1] - p[0][1]) + 6 * m * t * (p[2][1] - p[1][1]) + 3 * t * t * (p[3][1] - p[2][1])] };
  const segs = [[[318, 46], [350, 64], [372, 12], [420, 32]], [[420, 32], [462, 50], [500, 54], [540, 30]]];
  let br = `<path d="M318 46C350 64 372 12 420 32S500 54 540 30" fill="none" stroke="${T.leaf}" stroke-width="2"/>`;
  let k = 0;
  segs.forEach(sg => [.12, .3, .5, .7, .9].forEach(t => {
    const [x, y] = cub(sg, t), [dx, dy] = der(sg, t);
    const a = Math.atan2(dy, dx) * 180 / Math.PI + (k % 2 ? 48 : -48), sc = .78 + (k % 3) * .1, col = k % 2 ? T.leaf : T.leaf2;
    br += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)}) scale(${sc})"><path d="${leaf}" fill="${col}"/><path d="${rib}" stroke="${dark(col, .35)}" stroke-width=".9" fill="none"/></g>`;
    if (k % 2) br += `<circle cx="${f1(x + 4)}" cy="${f1(y + (k % 4 ? 9 : -9))}" r="2.3" fill="${T.dot}"/>`;
    k++;
  }));
  br += `<g transform="translate(540 30) rotate(-30)"><path d="M0 0C4-8 12-9 16-4C14 2 6 4 0 0Z" fill="${T.fl}"/><circle cx="16" cy="-4" r="2.6" fill="${T.dot}"/></g>`;
  const bud = `<path d="M26 20C18 28 19 44 26 49C33 44 34 28 26 20Z" fill="${T.fl}"/><path d="M26 49C21 45 18 40 19 33C22 38 24 43 26 49Z" fill="${T.fl2}"/><path d="M26 49C31 45 34 40 33 33C30 38 28 43 26 49Z" fill="${T.fl2}"/><path d="M26 49v8" stroke="${T.leaf}" stroke-width="2"/><circle cx="26" cy="15" r="2.4" fill="${T.dot}"/>`;
  const cap = `<path d="M5 5H54C40 20 40 50 54 65H5Z" fill="${T.cap}"/>${bud}`;
  const flower = `<g><path d="M300 58C283 54 278 33 287 18C291 31 295 43 300 58Z" fill="${T.fl2}"/><path d="M300 58C317 54 322 33 313 18C309 31 305 43 300 58Z" fill="${T.fl2}"/><path d="M300 10C289 24 289 45 300 58C311 45 311 24 300 10Z" fill="${T.fl}"/><path d="M300 18C296 30 296 44 300 54" stroke="${dark(T.fl, .3)}" stroke-width="1.1" fill="none"/><path d="M300 58C292 64 284 64 279 60C285 57 292 57 300 58ZM300 58C308 64 316 64 321 60C315 57 308 57 300 58Z" fill="${T.leaf}"/></g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false"><rect width="${W}" height="${H}" rx="3" fill="${T.frame}"/><rect x="5" y="5" width="${W - 10}" height="${H - 10}" fill="${T.panel}"/><rect x="10" y="10" width="${W - 20}" height="${H - 20}" fill="none" stroke="${T.frame}" stroke-opacity=".3"/>${cap}<g transform="translate(${W} 0) scale(-1 1)">${cap}</g>${br}<g transform="translate(${W} 0) scale(-1 1)">${br}</g>${flower}</svg>`;
  return (floralCache[tone] = svg);
}

/* variabili grafiche, rigenerate al cambio di tema */
const DESKS = {
  rosso: { l: ['#D61C24', '#C2161D', '#DD2B2B', '#C9191F', '#D42228', '#BB141A'], d: ['#4A0A10', '#3F070C', '#520C13', '#43080E', '#4D0B11', '#3A060B'] },
  verde: { l: ['#1D5E21', '#1A5320', '#246A27', '#19511C', '#21652A', '#165019'], d: ['#0F2E12', '#0C270F', '#123516', '#0B240E', '#113114', '#0A220C'] },
  arlecchino: { l: [P.maroon, P.green, P.orange, P.pink, P.mustard, P.lilac], d: [P.maroon, P.green, P.orange, P.pink, P.mustard, P.lilac].map(c => dark(c, .55)) },
  granata: { l: ['#6B0D17', '#5E0A13', '#761019', '#640B15', '#701019', '#590912'], d: ['#2A070B', '#24060A', '#300810', '#27070B', '#2D080E', '#220509'] }
};
const isDark = () => { const t = document.documentElement.dataset.theme; return t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches) };
let themeKey = '';
function applyTheme(force) {
  const dk = isDark(), key = (dk ? 'd' : 'l') + UI.desk;
  if (key === themeKey && !force) return;
  themeKey = key;
  const st = document.documentElement.style, set = (k, v) => st.setProperty(k, v);
  if (!applyTheme.once) {
    applyTheme.once = 1;
    set('--strip', uri(stripSVG()));
    set('--quilt', uri(quiltSVG()));
    set('--grain', uri(grainSVG()));
    set('--orn', uri(SVG(24, 24, `<polygon points="${starPts(12, 12, 11.5, 4.8)}" fill="#E9B949"/>`)));
    COLORS.forEach(c => { set('--blk-' + c, uri(blockSVG(P[c]))); set('--ini-' + c, dark(P[c], .62)) });
  }
  const ink = dk ? '#F4E6CF' : '#6B0D17';
  set('--laurel', uri(laurelSVG(dk ? '#1A0407' : '#3A0710', dk ? '#CDB79F' : '#EBD3AE')));
  set('--tulip', uri(tulipSVG(dk ? '#1A0407' : '#6B0D17', dk ? '#9DB46A' : '#A9C072', dk ? '#E6387A' : '#F3B4CB')));
  set('--rule-c', uri(ruleSVG('#F3D9A8')));
  set('--rule-p', uri(ruleSVG(dk ? '#E9B949' : '#B3122E')));
  set('--orn3', uri(ornSVG(dk ? '#E9B949' : P.red, dk ? '#CDB79F' : P.maroon)));
  set('--motif-s', uri(stitch(SMALL, dk ? '#E9B94999' : '#B3122E', 4)));
  set('--motif-m', uri(stitch(motifGrid(), dk ? '#F4E6CF' : '#6B0D17', 6)));
  set('--tone-red', uri(patternSVG(dk ? DESKS.rosso.d : DESKS.rosso.l.map(c => mix(c, P.red, .55)))));
  set('--tone-green', uri(patternSVG((dk ? DESKS.verde.d : DESKS.verde.l).map(c => mix(c, dk ? '#0E2911' : P.green, .55)))));
  set('--tone-maroon', uri(patternSVG((dk ? DESKS.granata.d : DESKS.granata.l).map(c => mix(c, dk ? '#22060A' : P.maroon, .5)))));
  const D = DESKS[UI.desk];
  set('--desk', D ? `${uri(patternSVG(dk ? D.d : D.l))} 0 0/330px auto` : 'var(--fmaroon)');
  set('--ink-line', ink);
}

/* ================= stato ================= */
const S = { projects: {}, docs: {}, items: {}, maps: {}, devices: {}, versions: {} };
const COLS = Object.keys(S);
let mode = 'boot', db = null, uid = null, assets = null, downloads = null;
let lastSave = 0, syncErr = null, readyDone = false;
const UI = Object.assign({ view: 'archivio', project: null, doc: null, map: null, font: 'garamond', size: 19, lh: 1.7, width: 'normale', para: 'rientro', dropcap: true, desk: 'rosso', insp: true, itab: 'det', mv: {}, look: 'extra' }, LS.get('scrittoio.ui', {}));
let uiT = 0;
const saveUI = () => { clearTimeout(uiT); uiT = setTimeout(() => LS.set('scrittoio.ui', UI), 200) };
/* aspetto: extra (massimalista) o minimal (solo la palette di base) */
function setLook(l) {
  UI.look = l === 'min' ? 'min' : 'extra';
  document.documentElement.dataset.look = UI.look;
  const b = document.getElementById('b-look'); if (b) b.setAttribute('aria-checked', String(UI.look === 'min'));
}
setLook(UI.look);

const DEV = (() => {
  let d = LS.get('scrittoio.device', null);
  if (!d || !d.id) { d = { id: 'd' + nid(), first: now() }; LS.set('scrittoio.device', d) }
  const ua = navigator.userAgent;
  const tablet = /iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua)) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const kind = tablet ? 'tablet' : /iPhone|Android.*Mobile|Mobile/i.test(ua) ? 'phone' : 'computer';
  const os = /iPhone/.test(ua) ? 'iOS' : tablet && /Mac|iPad/.test(ua) ? 'iPadOS' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'macOS' : /Win/.test(ua) ? 'Windows' : /CrOS/.test(ua) ? 'ChromeOS' : /Linux/.test(ua) ? 'Linux' : '';
  const br = /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
  return { ...d, kind, os, br };
})();
const KIND_NAME = { computer: 'Computer', phone: 'Telefono', tablet: 'Tablet' };
const KIND_ICON = { computer: 'laptop', phone: 'phone', tablet: 'tablet' };

const curProject = () => S.projects[UI.project] || null;
const byOrder = (a, b) => (a.order || 0) - (b.order || 0) || (a.created || 0) - (b.created || 0);
const projects = () => Object.values(S.projects).sort((a, b) => (b.updated || 0) - (a.updated || 0));
const projDocs = pid => Object.values(S.docs).filter(d => d.project === pid).sort(byOrder);
const projItems = (pid, kind) => Object.values(S.items).filter(i => i.project === pid && (!kind || i.kind === kind)).sort(byOrder);
const projMaps = pid => Object.values(S.maps).filter(m => m.project === pid).sort((a, b) => (a.created || 0) - (b.created || 0));
const projWords = pid => projDocs(pid).filter(d => d.kind !== 'nota').reduce((a, d) => a + (d.words || 0), 0);
const projUpdated = p => Math.max(p.updated || 0, ...projDocs(p.id).map(d => d.updated || 0));

/* ================= salvataggio ================= */
const pend = {};
const ref = c => db.collection(`data/users/${uid}/lists/${c}`);
function put(c, rec, o = {}) { rec.updated = now(); rec.dev = DEV.id; S[c][rec.id] = rec; sched(c, rec.id, o.delay); if (!o.quiet) touch(c) }
function drop(c, id) { delete S[c][id]; sched(c, id, 0); touch(c) }
function sched(c, id, delay) {
  if (mode === 'local') return saveLocal();
  if (mode !== 'cloud') return;
  const k = c + '/' + id, p = pend[k] || (pend[k] = { busy: false, again: false, t: 0 });
  clearTimeout(p.t);
  p.t = setTimeout(() => { p.t = 0; flush(c, id) }, delay ?? (c === 'docs' ? 900 : 450));
  syncState();
}
const isPending = (c, id) => { const p = pend[c + '/' + id]; return !!p && (p.busy || !!p.t || !!p.retry) };
async function flush(c, id, retry) {
  const k = c + '/' + id, p = pend[k];
  if (!p) return;
  if (p.busy) { p.again = true; return }
  p.busy = true; p.retry = false; syncState();
  const rec = S[c][id];
  try {
    if (rec) await ref(c).doc(id).set(JSON.parse(JSON.stringify(rec)));
    else await ref(c).doc(id).delete();
    lastSave = now(); syncErr = null;
  } catch (e) {
    const code = e && e.code;
    if (code === 'unavailable' && !retry) { p.busy = false; p.retry = true; setTimeout(() => flush(c, id, true), 1200 + Math.random() * 1600); return }
    syncErr = code || 'error';
    if (code === 'quota_exceeded') toast("L'archivio è pieno: elimina qualche immagine o versione per continuare a salvare.");
    else if (code === 'invalid_argument') toast(c === 'docs' ? 'Questo documento è troppo lungo per essere salvato in un pezzo solo: dividilo in due capitoli.' : 'Salvataggio rifiutato dal server.');
    else toast('Non riesco a salvare adesso: riprovo alla prossima modifica.');
  }
  p.busy = false;
  if (p.again) { p.again = false; flush(c, id) }
  else if (!p.t) delete pend[k];
  syncState();
}
function flushAll() {
  if (mode === 'local') { clearTimeout(lsT); LS.set('scrittoio.local', S); return }
  for (const k in pend) { const p = pend[k]; if (p.t) { clearTimeout(p.t); p.t = 0; const i = k.indexOf('/'); flush(k.slice(0, i), k.slice(i + 1)) } }
}
let lsT = 0;
function saveLocal() {
  clearTimeout(lsT);
  lsT = setTimeout(() => {
    const ok = LS.set('scrittoio.local', S);
    lastSave = now(); syncErr = ok ? null : 'local';
    if (!ok) toast('Lo spazio di questo browser è pieno: alcune modifiche potrebbero non restare.');
    syncState();
  }, 350);
}

/* ================= avvio e sincronizzazione ================= */
let hotData = {};
const loaded = {};
let bootT = 0, abandoned = false;
function splashMsg(t, showLocal) { $('#sp-msg').textContent = t; $('#sp-local').hidden = !showLocal }
function hideSplash() { const s = $('#splash'); s.classList.add('out'); setTimeout(() => s.hidden = true, 400) }
async function boot() {
  applyTheme(true);
  const cl = window.claude;
  if (!cl || typeof cl.use !== 'function') return goLocal();
  bootT = setTimeout(() => splashMsg("L'archivio non risponde ancora: continuo a provare. Puoi intanto lavorare su questo dispositivo.", true), 10000);
  try {
    const [d, u] = await Promise.all([cl.use('db'), cl.use('user')]);
    if (abandoned) return;
    const id = d && u ? await u.id() : null;
    if (abandoned) return;
    if (!d || !id) { clearTimeout(bootT); return goLocal() }
    db = d; uid = id; mode = 'cloud';
    cl.use('assets').then(a => { assets = a }).catch(() => {});
    cl.use('downloads').then(x => { downloads = x }).catch(() => {});
    subscribe();
  } catch (e) { clearTimeout(bootT); if (!abandoned) goLocal() }
}
function goLocal() {
  mode = 'local';
  const saved = LS.get('scrittoio.local', null);
  if (saved) COLS.forEach(c => { if (saved[c]) S[c] = saved[c] });
  ready();
}
function subscribe() {
  COLS.forEach(c => ref(c).onSnapshot(snap => {
    let curRemote = null;
    for (const ch of snap.docChanges()) {
      const id = ch.doc.id;
      if (isPending(c, id)) continue;
      if (ch.type === 'removed') { delete S[c][id]; continue }
      const data = ch.doc.data(); if (!data) continue;
      const rec = JSON.parse(JSON.stringify(data)); rec.id = id;
      const old = S[c][id];
      if (old && rec.dev === DEV.id && (old.updated || 0) >= (rec.updated || 0)) continue;
      if (c === 'maps' && id === UI.map && (mdrag || editing)) { mpend = true; continue }
      S[c][id] = rec;
      if (readyDone && c === 'docs' && id === cur.doc && old && rec.html !== old.html && rec.dev !== DEV.id) curRemote = rec;
    }
    if (!snap.metadata.fromCache) loaded[c] = true;
    if (!readyDone) { if (COLS.every(k => loaded[k])) { clearTimeout(bootT); ready() } }
    else { touch(c); if (curRemote) remoteDoc(curRemote) }
  }, err => {
    syncErr = (err && err.code) || 'error'; syncState();
    if (!readyDone) { clearTimeout(bootT); splashMsg('Non riesco ad aprire il tuo archivio in questa visualizzazione.', true) }
    else toast('La sincronizzazione si è interrotta: le modifiche restano in questa pagina finché resta aperta.');
  }));
}
function ready() {
  if (readyDone) return;
  readyDone = true;
  hideSplash();
  if (mode === 'cloud') registerDevice();
  if (UI.project && !S.projects[UI.project]) UI.project = null;
  if (!UI.project) { const p = projects()[0]; if (p) UI.project = p.id }
  route();
  const dr = hotData && hotData.draft;
  if (dr && S.docs[dr.id]) {
    if (UI.view !== 'manoscritto') go('manoscritto');
    if (cur.doc !== dr.id) openDoc(dr.id);
    ed.innerHTML = clean(dr.html); cur.dirty = true; edChanged();
  }
}
function registerDevice() {
  const old = S.devices[DEV.id];
  put('devices', { ...(old || {}), id: DEV.id, name: (old && old.name) || `${KIND_NAME[DEV.kind]}${DEV.os ? ' · ' + DEV.os : ''}`, kind: DEV.kind, os: DEV.os, br: DEV.br, first: (old && old.first) || DEV.first, seen: now() }, { quiet: true });
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && readyDone && mode === 'cloud') { const d = S.devices[DEV.id]; if (!d || now() - (d.seen || 0) > 15 * 60e3) registerDevice() }
  if (document.visibilityState === 'hidden') { saveEditor(); flushAll() }
});
function syncState() {
  const el = $('#b-sync'); let t, st;
  if (mode === 'local') { t = 'Solo su questo dispositivo'; st = 'local' }
  else if (mode !== 'cloud') { t = "Apro l'archivio…"; st = 'wait' }
  else if (syncErr) { t = 'Sincronizzazione in pausa'; st = 'err' }
  else if (Object.keys(pend).length) { t = 'Salvataggio…'; st = 'saving' }
  else { const n = Object.keys(S.devices).length; t = n > 1 ? `Sincronizzato · ${n} dispositivi` : 'Sincronizzato'; st = 'ok' }
  el.dataset.st = st; el.querySelector('span').textContent = t;
  el.title = lastSave ? `Ultimo salvataggio alle ${hm(lastSave)} · dispositivi e sincronizzazione` : 'Dispositivi e sincronizzazione';
  const ss = $('#st-save');
  if (ss) ss.textContent = cur.dirty || st === 'saving' ? 'Salvataggio…' : lastSave ? `Salvato alle ${hm(lastSave)}${mode === 'cloud' ? ' · sincronizzato' : ' · su questo dispositivo'}` : '';
}

/* ================= ridisegno ================= */
let rq = new Set(), raf = 0;
function touch(...cs) { cs.forEach(c => rq.add(c)); if (!raf) raf = requestAnimationFrame(flushRender) }
function flushRender() {
  raf = 0; const c = rq; rq = new Set();
  if (!readyDone) return;
  renderHeader();
  const v = UI.view;
  if (v === 'archivio') renderArchivio();
  else if (v === 'manoscritto') { renderIndice(); renderInspector(true); if (c.has('docs') || c.has('projects')) renderPageHead() }
  else if (v === 'scheda') renderScheda(true);
  else if (v === 'mappa' && (c.has('maps') || c.has('items') || c.has('docs') || c.has('projects'))) renderMap();
}
const VIEWS = ['archivio', 'manoscritto', 'scheda', 'mappa'];
function route() { const h = location.hash.slice(1); show(VIEWS.includes(h) ? h : (VIEWS.includes(UI.view) ? UI.view : 'archivio')) }
function go(v) { if (location.hash !== '#' + v) location.hash = v; else show(v) }
window.addEventListener('hashchange', () => { if (readyDone) route() });
function show(v) {
  if (UI.view === 'manoscritto' && v !== 'manoscritto') saveEditor();
  closeMenu();
  UI.view = v; saveUI();
  VIEWS.forEach(k => { $('#v-' + k).hidden = k !== v });
  $$('#tabs a').forEach(a => a.setAttribute('aria-current', a.dataset.v === v ? 'page' : 'false'));
  renderHeader();
  if (v === 'archivio') renderArchivio();
  else if (v === 'manoscritto') renderManoscritto();
  else if (v === 'scheda') renderScheda();
  else renderMap();
}
function renderHeader() {
  const p = curProject();
  $('#b-proj .pt').textContent = p ? p.title : 'Scegli un progetto';
  $('#b-proj .sw').style.backgroundImage = `var(--blk-${p ? p.color || 'red' : 'cream'})`;
  syncState();
}
$('#b-look').onclick = () => { setLook(UI.look === 'min' ? 'extra' : 'min'); saveUI(); toast(UI.look === 'min' ? 'Aspetto minimal: solo la palette di base' : 'Aspetto extra: trapunte, stelle e ricami') };
function lockup(o) {
  const t = o.title || '', first = t.charAt(0), rest = t.slice(1), c = o.ini || 'red';
  return `<div class="lock${o.sm ? ' sm' : ''}">
    <div class="lk-band">${floral(o.tone || 'red')}</div>
    <p class="lk-kick"><i class="orn"></i><span>${esc(o.kick)}</span><i class="orn"></i></p>
    <h1 class="lk-title"><span class="ini" style="background-image:var(--blk-${c});color:var(--ini-${c})">${esc(first)}</span>${esc(rest)}</h1>
    ${o.script ? `<p class="lk-script">${esc(o.script)}</p>` : ''}
    ${o.meta ? `<p class="lk-meta">${esc(o.meta)}</p>` : ''}
    <div class="lk-rule" aria-hidden="true"></div></div>`;
}

/* ================= progetti ================= */
function setProject(id, view) {
  saveEditor();
  UI.project = id;
  const docs = projDocs(id);
  UI.doc = (docs.find(d => d.kind !== 'nota') || docs[0] || {}).id || null;
  UI.map = (projMaps(id)[0] || {}).id || null;
  cur.doc = null; saveUI();
  if (view) go(view); else show(UI.view);
}
function newProjectRec(o = {}) {
  const order = Object.keys(S.projects).length * 10;
  return { id: 'p' + nid(), title: 'Nuovo progetto', genre: '', logline: '', syn: '', pov: '', when: '', target: 80000, due: '', color: COLORS[order / 10 % 6], created: now(), order, ...o };
}
function projectDlg(p) {
  const isNew = !p;
  p = p || newProjectRec();
  const colors = COLORS.slice(0, 7).map(c => `<button type="button" class="swb" data-c="${c}" aria-label="${CNAME[c]}" aria-pressed="${p.color === c}" style="background-image:var(--blk-${c})"></button>`).join('');
  openDlg({
    kick: isNew ? 'Nuovo progetto' : 'Progetto', title: isNew ? 'Un nuovo inizio' : p.title,
    body: `<form class="dform noimg" id="pf"><div>
      <label class="fl">Titolo<input id="pf-t" value="${esc(isNew ? '' : p.title)}" placeholder="Il titolo, anche provvisorio" required></label>
      <div class="ov-row"><label class="fl">Genere<input id="pf-g" value="${esc(p.genre)}" placeholder="Romanzo, racconti, saggio…"></label>
      <label class="fl">Obiettivo di parole<input id="pf-n" type="number" min="0" step="1000" value="${p.target || ''}" inputmode="numeric"></label></div>
      <label class="fl">Logline<textarea id="pf-l" rows="2" placeholder="La storia in una frase">${esc(p.logline)}</textarea></label>
      <fieldset class="fl"><legend>Colore del progetto</legend><div class="ov-colors" id="pf-c">${colors}</div></fieldset>
    </div></form>`,
    onOpen: d => { $('#pf-c', d).onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; $$('[data-c]', d).forEach(x => x.setAttribute('aria-pressed', x === b)) }; setTimeout(() => $('#pf-t', d).focus(), 30) },
    actions: [
      ...(isNew ? [] : [{ label: 'Elimina progetto', danger: true, act: () => deleteProject(p) }]),
      { label: 'Annulla' },
      { label: isNew ? 'Crea progetto' : 'Salva', primary: true, act: d => {
        const t = $('#pf-t', d).value.trim(); if (!t) { $('#pf-t', d).focus(); return false }
        const sel = $('[data-c][aria-pressed=true]', d);
        const rec = { ...p, title: t, genre: $('#pf-g', d).value.trim(), target: +$('#pf-n', d).value || 0, logline: $('#pf-l', d).value.trim(), color: sel ? sel.dataset.c : p.color };
        put('projects', rec);
        if (isNew) { setProject(rec.id, 'manoscritto'); toast(`Progetto «${t}» creato`) }
      } }
    ]
  });
}
async function deleteProject(p) {
  const n = projDocs(p.id).length;
  if (!await ask(`Eliminare «${p.title}»?`, `Spariscono il progetto, ${n} documenti, la scheda e le mappe, su tutti i dispositivi. Non si può annullare.`)) return;
  projDocs(p.id).forEach(d => { Object.values(S.versions).filter(v => v.doc === d.id).forEach(v => drop('versions', v.id)); drop('docs', d.id) });
  projItems(p.id).forEach(i => drop('items', i.id));
  projMaps(p.id).forEach(m => drop('maps', m.id));
  drop('projects', p.id);
  if (UI.project === p.id) { UI.project = (projects()[0] || {}).id || null; UI.doc = null; cur.doc = null }
  go('archivio'); renderArchivio(); toast('Progetto eliminato');
}
$('#b-proj').onclick = e => {
  const items = projects().map(p => ({ label: p.title, sw: p.color || 'red', on: p.id === UI.project, act: () => setProject(p.id, UI.view === 'archivio' ? 'manoscritto' : null) }));
  menu(e.currentTarget, [...(items.length ? [{ head: 'I tuoi progetti' }, ...items, { sep: 1 }] : []),
    { label: 'Nuovo progetto', icon: 'plus', act: () => projectDlg() },
    ...(curProject() ? [{ label: 'Modifica progetto', icon: 'edit', act: () => projectDlg(curProject()) }] : []),
    { label: 'Archivio', icon: 'grid', act: () => go('archivio') }]);
};
$('#b-sync').onclick = () => { go('archivio'); setTimeout(() => $('#a-devices').scrollIntoView({ behavior: 'smooth' }), 60) };

/* ================= archivio ================= */
function coverSVG(p) {
  const main = P[p.color] || P.red;
  let h = 0; for (const ch of p.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const others = COLORS.filter(c => c !== p.color && c !== 'cream');
  const u = 80; let s = '';
  for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) {
    const x = i * u, y = j * u;
    if ((i + j) % 2 === 0) s += block(main, u, x, y);
    else { const c = P[others[(h >> ((i + j * 5) % 16)) % others.length]]; s += `<rect x="${x}" y="${y}" width="${u}" height="${u}" fill="${main}"/><polygon points="${starPts(x + u / 2, y + u / 2, u * .44, u * .19)}" fill="${c}"/>` }
  }
  return uri(SVG(5 * u, 2 * u, s));
}
const covers = {};
function renderArchivio() {
  const ps = projects(), docs = Object.values(S.docs);
  const words = ps.reduce((a, p) => a + projWords(p.id), 0);
  $('#a-lock').innerHTML = lockup({ kick: 'Theuth', title: 'Archivio', script: 'dei tuoi progetti', meta: ps.length ? `${ps.length} ${ps.length === 1 ? 'progetto' : 'progetti'} · ${docs.length} documenti · ${nf(words)} parole` : 'Nessun progetto, per ora', tone: 'green', ini: 'red' });
  const q = $('#a-q').value.trim().toLowerCase();
  const pr = $('#a-projects');
  if (!ps.length) {
    pr.innerHTML = `<div class="empty"><svg class="bigkey" viewBox="0 0 100 260" aria-hidden="true"><use href="#k-big"/></svg><div>
      <p class="k">Il primo progetto</p><h2>Theuth è pronto</h2>
      <p>Crea un progetto per cominciare: capitoli, scheda con personaggi e luoghi, e mappa delle idee vivono insieme e ti seguono su ogni dispositivo.</p>
      <div class="row"><button class="btn pri" data-act="new">${ic('plus')}Crea un progetto</button><button class="btn grn" data-act="sample">${ic('book')}Apri il progetto d'esempio</button><button class="btn" data-act="imp">${ic('up')}Importa un file</button></div></div></div>`;
  } else {
    const list = q ? ps.filter(p => (p.title + ' ' + p.genre + ' ' + p.logline).toLowerCase().includes(q)) : ps;
    pr.innerHTML = `<div class="sech"><h2>${q ? 'Progetti trovati' : 'I progetti'}</h2><p>${q ? `${list.length} su ${ps.length}` : 'tocca una copertina per riprendere a scrivere'}</p></div>
    <div class="pgrid">${list.map(p => {
      const w = projWords(p.id), pd = projDocs(p.id), ch = pd.filter(d => d.kind === 'capitolo').length;
      const pct = p.target ? clamp(w / p.target * 100, 0, 100) : 0;
      const ck = p.id + p.color; if (!covers[ck]) covers[ck] = coverSVG(p);
      const pc = ['lilac', 'mustard', 'orange', 'cream'].includes(p.color) ? dark(P[p.color], .4) : (P[p.color] || P.red);
      return `<article class="pcard" style="--pc:${pc}">
        <button class="pcover" data-open="${esc(p.id)}" aria-label="Apri ${esc(p.title)}" style="background-image:${covers[ck]}"><span class="pini" aria-hidden="true">${esc(p.title.charAt(0))}</span></button>
        <div class="pbody"><p class="pkick">${esc(p.genre || 'Progetto')}${p.sample ? '<span class="tag">esempio</span>' : ''}</p>
        <h3><button data-open="${esc(p.id)}">${esc(p.title)}</button></h3>
        ${p.logline ? `<p class="plog">${esc(p.logline)}</p>` : ''}
        <div class="bar" role="img" aria-label="${Math.round(pct)}% dell'obiettivo"><i style="width:${pct}%"></i></div>
        <p class="pmeta">${nf(w)}${p.target ? ` di ${nf(p.target)}` : ''} parole · ${ch} ${ch === 1 ? 'capitolo' : 'capitoli'} · ${ago(projUpdated(p))}</p></div>
        <button class="ib pmore" data-more="${esc(p.id)}" aria-label="Opzioni di ${esc(p.title)}">${ic('more')}</button></article>`;
    }).join('')}${q ? '' : `<button class="newcard" data-act="new">+ Nuovo progetto<small>oppure importa un file .docx, .txt o .md</small></button>`}</div>`;
  }
  // risultati nei documenti
  const rs = $('#a-results');
  if (q) {
    const hits = docs.map(d => { const t = textOf(d.html), i = t.toLowerCase().indexOf(q), ti = (d.title || '').toLowerCase().includes(q); return (i > -1 || ti) ? { d, t, i } : null }).filter(Boolean).slice(0, 30);
    rs.innerHTML = `<div class="sech"><h2>Nei documenti</h2><p>${hits.length ? `${hits.length} risultati` : 'nessun testo contiene questa ricerca'}</p></div><ul class="rlist" style="margin-bottom:40px">${hits.map(({ d, t, i }) => {
      let snip = '';
      if (i > -1) { const a = Math.max(0, i - 50), b = Math.min(t.length, i + q.length + 70); snip = `${a ? '…' : ''}${esc(t.slice(a, i))}<mark>${esc(t.slice(i, i + q.length))}</mark>${esc(t.slice(i + q.length, b))}…` }
      const p = S.projects[d.project];
      return `<li><button data-doc="${esc(d.id)}">${ic('star', 'fill')}<b>${esc(d.title || 'Senza titolo')}</b><em>${esc(p ? p.title : '')}</em>${snip ? `<small>${snip}</small>` : ''}</button></li>`;
    }).join('')}</ul>`;
  } else rs.innerHTML = '';
  // recenti
  const rec = docs.sort((a, b) => (b.updated || 0) - (a.updated || 0)).slice(0, 8);
  $('#a-recent-band').hidden = !rec.length;
  $('#a-recent').innerHTML = rec.map(d => { const p = S.projects[d.project]; return `<li><button data-doc="${esc(d.id)}"><svg class="ic fill st-${esc(d.status || 'bozza')}" style="color:${P[(p && p.color) || 'red']}" aria-hidden="true"><use href="#i-star"/></svg><b>${esc(d.title || 'Senza titolo')}</b><em>${ago(d.updated)}</em><small>${esc(p ? p.title : '')} · ${nf(d.words)} parole · ${esc(STATUS[d.status] || '')}</small></button></li>` }).join('');
  renderDevices();
}
function renderDevices() {
  $('#d-lock').innerHTML = lockup({ kick: 'Sincronizzazione', title: 'Dispositivi', script: 'le tue chiavi', tone: 'maroon', ini: 'mustard', sm: 1 });
  const devs = Object.values(S.devices).sort((a, b) => (b.seen || 0) - (a.seen || 0));
  if (mode === 'cloud') {
    $('#d-note').textContent = "Apri Theuth da claude.ai con il tuo account su telefono, tablet o computer: ogni modifica si salva da sola nel tuo archivio privato e compare sugli altri dispositivi in pochi secondi. Ogni dispositivo che lo apre riceve qui la sua chiave.";
  } else {
    $('#d-note').textContent = "In questa visualizzazione la sincronizzazione non è attiva: i documenti restano nel browser di questo dispositivo. Apri Theuth da claude.ai con il tuo account per ritrovarli ovunque.";
  }
  const list = mode === 'cloud' ? devs : [{ id: DEV.id, name: `${KIND_NAME[DEV.kind]}${DEV.os ? ' · ' + DEV.os : ''}`, kind: DEV.kind, os: DEV.os, br: DEV.br, seen: now() }];
  $('#d-grid').innerHTML = list.map(d => `<div class="dev"><h3>${ic(KIND_ICON[d.kind] || 'laptop')}<span>${esc(d.name)}</span></h3>
    ${d.id === DEV.id ? '<span class="here">Questo dispositivo</span>' : ''}
    <p>${esc([KIND_NAME[d.kind], d.os, d.br].filter(Boolean).join(' · '))}</p>
    <p>Ultimo accesso: ${d.id === DEV.id ? 'adesso' : esc(ago(d.seen))}</p>
    ${mode === 'cloud' ? `<div class="row">${d.id === DEV.id ? `<button class="btn" data-dren="${esc(d.id)}">Rinomina</button>` : `<button class="btn" data-dforget="${esc(d.id)}">Dimentica</button>`}</div>` : ''}</div>`).join('');
  const imgs = Object.values(S.items).filter(i => i.img).length;
  $('#d-stats').innerHTML = [[Object.keys(S.projects).length, 'progetti'], [Object.keys(S.docs).length, 'documenti'], [Object.keys(S.items).length, 'voci di scheda'], [imgs, 'immagini'], [Object.keys(S.versions).length, 'versioni salvate']].map(([n, l]) => `<div><b>${nf(n)}</b><span>${l}</span></div>`).join('');
}
$('#v-archivio').addEventListener('click', e => {
  const t = e.target.closest('[data-open],[data-more],[data-doc],[data-act],[data-dren],[data-dforget]');
  if (!t) return;
  if (t.dataset.open) return setProject(t.dataset.open, 'manoscritto');
  if (t.dataset.doc) return openDocAnywhere(t.dataset.doc);
  if (t.dataset.more) { const p = S.projects[t.dataset.more]; return menu(t, [{ label: 'Apri il manoscritto', icon: 'book', act: () => setProject(p.id, 'manoscritto') }, { label: 'Scheda progetto', icon: 'card', act: () => setProject(p.id, 'scheda') }, { label: 'Mappa delle idee', icon: 'map', act: () => setProject(p.id, 'mappa') }, { sep: 1 }, { label: 'Modifica', icon: 'edit', act: () => projectDlg(p) }, { label: 'Elimina', icon: 'trash', danger: true, act: () => deleteProject(p) }]) }
  if (t.dataset.dren) return renameDevice();
  if (t.dataset.dforget) { const d = S.devices[t.dataset.dforget]; ask(`Dimenticare «${d.name}»?`, 'Il dispositivo sparisce da questo elenco; se riapre Theuth riceverà di nuovo la sua chiave.', 'Dimentica').then(ok => ok && drop('devices', d.id)); return }
  const a = t.dataset.act;
  if (a === 'new') projectDlg();
  else if (a === 'sample') createSample();
  else if (a === 'imp') $('#f-imp').click();
});
function renameDevice() {
  const d = S.devices[DEV.id]; if (!d) return;
  openDlg({ kick: 'Dispositivo', title: 'Rinomina', body: `<label class="fl">Nome di questo dispositivo<input id="dv-n" value="${esc(d.name)}"></label>`, onOpen: x => setTimeout(() => $('#dv-n', x).select(), 30),
    actions: [{ label: 'Annulla' }, { label: 'Salva', primary: true, act: x => { const n = $('#dv-n', x).value.trim(); if (n) put('devices', { ...d, name: n }) } }] });
}
$('#a-q').addEventListener('input', () => renderArchivio());
$('#a-new').onclick = () => projectDlg();
$('#a-imp').onclick = () => $('#f-imp').click();
function openDocAnywhere(id) {
  const d = S.docs[id]; if (!d) return;
  saveEditor();
  if (UI.project !== d.project) { UI.project = d.project; UI.map = (projMaps(d.project)[0] || {}).id || null }
  UI.doc = id; saveUI(); cur.doc = null;
  go('manoscritto');
  if (UI.view === 'manoscritto') renderManoscritto();
}

/* ================= manoscritto ================= */
const ed = $('#ed'), dtitle = $('#dtitle');
const cur = { doc: null, dirty: false };
const sess = {}, autoV = {};
const STATUS = { idea: 'Idea', bozza: 'Bozza', revisione: 'In revisione', finito: 'Finito' };
const KINDS_DOC = { capitolo: 'Capitolo', scena: 'Scena', nota: 'Appunto' };
/* caratteri: i tre classici di Theuth e i quattro presi dalle immagini di riferimento */
const FONTS = {
  garamond: { l: 'Garamond', css: '"EB Garamond", Garamond, Georgia, serif', w: 'EB Garamond' },
  baskerville: { l: 'Baskerville', css: '"Libre Baskerville", Baskerville, Georgia, serif', w: 'Libre Baskerville' },
  courier: { l: 'Macchina da scrivere', css: '"Courier Prime", "Courier New", monospace', w: 'Courier Prime' },
  crimson: { l: 'Crimson', css: '"Crimson Pro", "Crimson Text", Georgia, serif', w: 'Crimson Pro', from: 'dal diagramma «northeastern gothic»' },
  work: { l: 'Work Sans', css: '"Work Sans", "Helvetica Neue", Arial, sans-serif', w: 'Work Sans', from: 'dal post di Tumblr (al posto di Favorit)' },
  montserrat: { l: 'Montserrat', css: 'Montserrat, Gotham, Arial, sans-serif', w: 'Montserrat', from: 'dal titolo del meme (al posto di Gotham)' },
  arimo: { l: 'Arial', css: 'Arimo, Arial, "Helvetica Neue", sans-serif', w: 'Arial', from: 'dal diagramma «PNW Gothic» e dall\'elenco del meme' }
};
const fontOf = k => FONTS[k] || FONTS.garamond;
try { document.execCommand('defaultParagraphSeparator', false, 'p') } catch {}

/* pulizia dell'HTML: DOMPurify, con un ripiego solo testo */
const SAFE = { ALLOWED_TAGS: ['p', 'br', 'b', 'strong', 'i', 'em', 'u', 's', 'strike', 'del', 'h1', 'h2', 'h3', 'blockquote', 'ul', 'ol', 'li', 'hr', 'span', 'div', 'font'], ALLOWED_ATTR: ['style', 'class', 'face'] };
let purifyHook = false;
function clean(html) {
  const DP = window.DOMPurify;
  if (DP && DP.sanitize) {
    if (!purifyHook) {
      purifyHook = true;
      DP.addHook('uponSanitizeAttribute', (node, data) => {
        if (data.attrName === 'face') { const m = /^ffx-([a-z]+)$/.exec(data.attrValue || ''); if (!(node.tagName === 'FONT' && m && (FONTS[m[1]] || m[1] === 'pagina'))) data.keepAttr = false; return }
        if (data.attrName === 'class') { data.attrValue = /\born\b/.test(data.attrValue) ? 'orn' : ''; if (!data.attrValue) data.keepAttr = false; return }
        if (data.attrName !== 'style') return;
        const st = node.style, keep = [];
        if (/^(left|right|center|justify)$/.test(st.textAlign)) keep.push('text-align:' + st.textAlign);
        if (/^rgba?\([\d\s,.]+\)$/.test(st.backgroundColor) && !/,\s*0\)$/.test(st.backgroundColor) && st.backgroundColor !== 'rgba(0, 0, 0, 0)') keep.push('background-color:' + st.backgroundColor);
        if (/^(bold|[6-9]00)$/.test(st.fontWeight)) keep.push('font-weight:700');
        if (st.fontStyle === 'italic') keep.push('font-style:italic');
        if (keep.length) data.attrValue = keep.join(';'); else data.keepAttr = false;
      });
    }
    return DP.sanitize(String(html || ''), SAFE);
  }
  return plainClean(html);
}
function plainClean(html) {
  const doc = new DOMParser().parseFromString(String(html || ''), 'text/html');
  const out = [];
  doc.body.querySelectorAll('p,h1,h2,h3,li,blockquote,div').forEach(el => { if (!el.querySelector('p,h1,h2,h3,li,blockquote,div')) { const t = el.textContent.trim(); if (t) out.push(`<p>${esc(t)}</p>`) } });
  if (!out.length) { const t = doc.body.textContent.trim(); if (t) t.split(/\n{2,}/).forEach(x => out.push(`<p>${esc(x)}</p>`)) }
  return out.join('');
}
const textToHtml = t => String(t || '').replace(/\r/g, '').split(/\n\s*\n|\n/).map(x => x.trim()).filter(Boolean).map(x => `<p>${esc(x)}</p>`).join('');

function renderManoscritto() {
  const p = curProject();
  const v = $('#v-manoscritto');
  v.classList.toggle('insp-on', !!UI.insp && innerWidth > 1180);
  applyType();
  renderIndice();
  const de = $('#d-empty'), pg = $('#page');
  if (!p) {
    pg.hidden = true; de.hidden = false;
    de.innerHTML = `<h2>Nessun progetto aperto</h2><p>Scegli un progetto dall'archivio o creane uno nuovo.</p><div class="row"><button class="btn pri" data-de="new">Nuovo progetto</button><button class="btn" data-de="arch">Vai all'archivio</button></div>`;
    renderInspector(); return;
  }
  const docs = projDocs(p.id);
  if (!UI.doc || !S.docs[UI.doc] || S.docs[UI.doc].project !== p.id) UI.doc = (docs.find(d => d.kind !== 'nota') || docs[0] || {}).id || null;
  if (!UI.doc) {
    pg.hidden = true; de.hidden = false; cur.doc = null;
    de.innerHTML = `<h2>La prima pagina</h2><p>Il progetto «${esc(p.title)}» non ha ancora capitoli.</p><div class="row"><button class="btn pri" data-de="cap">Scrivi il primo capitolo</button><button class="btn" data-de="imp">Importa un file</button></div>`;
    renderInspector(); return;
  }
  pg.hidden = false; de.hidden = true;
  if (cur.doc !== UI.doc) openDoc(UI.doc); else renderPageHead();
  renderInspector();
}
$('#d-empty').addEventListener('click', e => { const b = e.target.closest('[data-de]'); if (!b) return; const a = b.dataset.de; if (a === 'new') projectDlg(); else if (a === 'arch') go('archivio'); else if (a === 'cap') newDoc('capitolo'); else $('#f-imp').click() });
function applyType() {
  const pg = $('#page');
  pg.style.setProperty('--ef', fontOf(UI.font).css);
  const po = $('#t-font option[value=pagina]'); if (po) po.textContent = `Pagina · ${fontOf(UI.font).l}`;
  pg.style.setProperty('--es', UI.size + 'px');
  pg.style.setProperty('--elh', UI.lh);
  pg.dataset.w = UI.width; pg.dataset.para = UI.para;
  pg.classList.toggle('dropcap', !!UI.dropcap);
  $('#desk').dataset.desk = UI.desk;
}
function docLabel(d) {
  if (d.kind === 'nota') return 'Appunto di lavoro';
  let ch = 0, sc = 0;
  for (const x of projDocs(d.project).filter(x => x.kind !== 'nota')) { if (x.kind === 'capitolo') { ch++; sc = 0 } else sc++; if (x.id === d.id) break }
  return d.kind === 'capitolo' ? `Capitolo ${roman(ch)}` : ch ? `Capitolo ${roman(ch)} · scena ${sc}` : `Scena ${sc}`;
}
function renderPageHead() {
  const d = S.docs[cur.doc]; if (!d) return;
  const p = S.projects[d.project], tone = (p && p.color) || 'red';
  $('#ph-band').innerHTML = floral(tone);
  $('#ph-kick').innerHTML = `<i class="orn"></i><span>${esc(docLabel(d))}</span><i class="orn"></i>`;
  if (document.activeElement !== dtitle && dtitle.value !== (d.title || '')) { dtitle.value = d.title || ''; growTitle() }
  const pg = $('#page'), tc = tone === 'cream' || tone === 'lilac' ? 'maroon' : tone;
  pg.style.setProperty('--tc', isDark() ? light(P[tc], .35) : dark(P[tc], tc === 'mustard' ? .35 : .12));
  pg.style.setProperty('--dc', `var(--blk-${tone})`);
  pg.style.setProperty('--dc-ink', `var(--ini-${tone})`);
}
const growTitle = () => { dtitle.style.height = 'auto'; dtitle.style.height = dtitle.scrollHeight + 'px' };
function openDoc(id) {
  saveEditor();
  const d = S.docs[id]; if (!d) return;
  cur.doc = id; cur.dirty = false; UI.doc = id; saveUI();
  ed.innerHTML = clean(d.html) || '<p><br></p>';
  dtitle.value = d.title || ''; growTitle();
  if (!(id in sess)) sess[id] = d.words || 0;
  renderPageHead(); updCounts(); closeFind();
  $('#dscroll').scrollTop = 0;
  $('#v-manoscritto').classList.remove('ix-open');
  $$('#ix .ix-it').forEach(li => li.classList.toggle('on', li.dataset.id === id));
  renderInspector();
}
function edChanged() {
  if (!cur.doc) return;
  if (!cur.dirty) syncState();
  cur.dirty = true;
  if (!autoV[cur.doc]) { autoV[cur.doc] = 1; maybeAutoVersion(S.docs[cur.doc]) }
  clearTimeout(edChanged.t); edChanged.t = setTimeout(saveEditor, 800);
  clearTimeout(edChanged.c); edChanged.c = setTimeout(updCounts, 250);
}
function saveEditor() {
  clearTimeout(edChanged.t);
  if (!cur.doc || !cur.dirty || !S.docs[cur.doc]) return;
  const html = ed.innerHTML, words = wc(ed.innerText);
  cur.dirty = false;
  put('docs', { ...S.docs[cur.doc], html, words }, { quiet: true });
  if (html.length > 230000) toast('Questo capitolo sta diventando molto lungo: conviene dividerlo in due documenti.');
  touch('docs');
}
function remoteDoc(rec) {
  if (cur.dirty) {
    put('versions', { id: 'v' + nid(), doc: rec.id, project: rec.project, label: 'Da un altro dispositivo', html: rec.html, words: rec.words || 0, at: now() });
    toast('Questo documento è cambiato su un altro dispositivo: tengo la tua versione e conservo l\'altra tra le versioni.');
  } else {
    const st = $('#dscroll').scrollTop;
    ed.innerHTML = clean(rec.html) || '<p><br></p>';
    $('#dscroll').scrollTop = st; updCounts();
    toast('Aggiornato da un altro dispositivo');
  }
}
ed.addEventListener('input', edChanged);
ed.addEventListener('paste', e => {
  const cd = e.clipboardData; if (!cd) return;
  const h = cd.getData('text/html'), t = cd.getData('text/plain');
  e.preventDefault();
  if (h && window.DOMPurify) document.execCommand('insertHTML', false, clean(h));
  else if (/\n/.test(t)) document.execCommand('insertHTML', false, textToHtml(t));
  else document.execCommand('insertText', false, t);
});
ed.addEventListener('keydown', e => {
  if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.metaKey) { e.preventDefault(); document.execCommand('insertText', false, '\u2003') }
});
dtitle.addEventListener('input', () => { growTitle(); const d = S.docs[cur.doc]; if (!d) return; put('docs', { ...d, title: dtitle.value }, { quiet: true }); clearTimeout(dtitle.t); dtitle.t = setTimeout(() => { renderIndice() }, 250) });
dtitle.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ed.focus() } });
function updCounts() {
  const d = S.docs[cur.doc]; if (!d) return;
  const t = ed.innerText || '', w = wc(t), ch = t.replace(/\n/g, '').length;
  ed.classList.toggle('blank', !t.trim() && !ed.querySelector('hr,li'));
  $('#st-w').textContent = `${nf(w)} parole`;
  $('#st-c').textContent = `${nf(ch)} battute · ${Math.max(1, Math.ceil(ch / 1800))} cartelle`;
  $('#st-r').textContent = `${Math.max(1, Math.round(w / 230))} min di lettura`;
  const g = $('#st-goal');
  if (d.target) { g.hidden = false; $('#st-g').style.width = clamp(w / d.target * 100, 0, 100) + '%'; $('#st-gt').textContent = `${Math.round(w / d.target * 100)}% di ${nf(d.target)}` } else g.hidden = true;
  const sw = Object.entries(sess).reduce((a, [id, s]) => a + Math.max(0, ((id === cur.doc ? w : (S.docs[id] || {}).words) || 0) - s), 0);
  $('#st-s').textContent = sw ? `+${nf(sw)} in questa sessione` : '';
  const li = $(`#ix .ix-it[data-id="${CSS.escape(cur.doc)}"] .ix-w`); if (li) li.textContent = nf(w);
  syncState();
}

/* indice */
function renderIndice() {
  const p = curProject(), el = $('#ix');
  if (!p) { el.innerHTML = `<p class="ix-kick"><i class="orn"></i>Indice</p><p class="ix-none">Nessun progetto aperto.</p>`; return }
  const docs = projDocs(p.id), ms = docs.filter(d => d.kind !== 'nota'), notes = docs.filter(d => d.kind === 'nota');
  const words = ms.reduce((a, d) => a + (d.words || 0), 0), pct = p.target ? clamp(words / p.target * 100, 0, 100) : 0;
  let n = 0;
  const item = (d, num) => `<li class="ix-it k-${esc(d.kind)}${d.id === cur.doc ? ' on' : ''}" draggable="true" data-id="${esc(d.id)}"><button class="ix-b" data-doc="${esc(d.id)}"><svg class="ix-st st-${esc(d.status || 'bozza')}" aria-hidden="true"><use href="#i-star"/></svg><span class="ix-n">${num ? roman(num) + '. ' : ''}${esc(d.title || 'Senza titolo')}</span><span class="ix-w">${nf(d.words)}</span></button><button class="ib ix-more" data-more="${esc(d.id)}" aria-label="Opzioni di ${esc(d.title || 'documento')}">${ic('more')}</button></li>`;
  el.innerHTML = `<p class="ix-kick"><i class="orn"></i>Indice</p><h2 class="ix-title">${esc(p.title)}</h2>
    <div class="ix-goal"><div class="bar"><i style="width:${pct}%"></i></div><p>${nf(words)}${p.target ? ` / ${nf(p.target)}` : ''} parole${p.target ? ` · ${Math.round(pct)}%` : ''}</p></div>
    <div class="ix-add"><button class="chip" data-add="capitolo">+ Capitolo</button><button class="chip" data-add="scena">+ Scena</button><button class="chip" data-add="nota">+ Appunto</button></div>
    <p class="ix-sec">Manoscritto</p><ol class="ix-list" data-list="ms">${ms.map(d => item(d, d.kind === 'capitolo' ? ++n : 0)).join('') || '<li class="ix-none">Ancora nessun capitolo</li>'}</ol>
    <p class="ix-sec">Appunti di lavoro</p><ol class="ix-list" data-list="nota">${notes.map(d => item(d)).join('') || '<li class="ix-none">Nessun appunto</li>'}</ol>
    <div class="ix-legend">${Object.entries(STATUS).map(([k, l]) => `<span><svg class="ix-st st-${k}" aria-hidden="true"><use href="#i-star"/></svg>${l}</span>`).join('')}</div>`;
}
function newDoc(kind, title) {
  const p = curProject(); if (!p) return projectDlg();
  saveEditor();
  const same = projDocs(p.id).filter(x => (x.kind === 'nota') === (kind === 'nota'));
  let order = same.reduce((m, x) => Math.max(m, x.order || 0), 0) + 10;
  if (kind === 'scena' && cur.doc && S.docs[cur.doc] && S.docs[cur.doc].kind !== 'nota') {
    const i = same.findIndex(x => x.id === cur.doc), nx = same[i + 1];
    order = nx ? ((S.docs[cur.doc].order || 0) + (nx.order || 0)) / 2 : order;
  }
  const d = { id: 'c' + nid(), project: p.id, kind, title: title || (kind === 'capitolo' ? 'Nuovo capitolo' : kind === 'scena' ? 'Nuova scena' : 'Nuovo appunto'), html: '<p><br></p>', words: 0, status: 'idea', order, created: now(), syn: '', notes: '', chars: [], place: '', target: 0 };
  put('docs', d);
  if (UI.view !== 'manoscritto') go('manoscritto');
  openDoc(d.id); renderIndice();
  setTimeout(() => { dtitle.focus(); dtitle.select() }, 40);
}
let dragId = null;
const ixEl = $('#indice');
ixEl.addEventListener('click', e => {
  const a = e.target.closest('[data-add]'); if (a) return newDoc(a.dataset.add);
  const m = e.target.closest('[data-more]'); if (m) return docMenu(m, S.docs[m.dataset.more]);
  const b = e.target.closest('[data-doc]'); if (b) { if (UI.view !== 'manoscritto') go('manoscritto'); openDoc(b.dataset.doc) }
});
ixEl.addEventListener('dragstart', e => { const li = e.target.closest('.ix-it'); if (!li) return; dragId = li.dataset.id; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', dragId) } catch {} });
ixEl.addEventListener('dragover', e => {
  if (!dragId) return; const li = e.target.closest('.ix-it'); if (!li) return;
  e.preventDefault(); const r = li.getBoundingClientRect(), before = e.clientY < r.top + r.height / 2;
  $$('.ix-it', ixEl).forEach(x => x.classList.remove('drop-a', 'drop-b')); li.classList.add(before ? 'drop-b' : 'drop-a');
});
ixEl.addEventListener('dragend', () => { dragId = null; $$('.ix-it', ixEl).forEach(x => x.classList.remove('drop-a', 'drop-b')) });
ixEl.addEventListener('drop', e => {
  if (!dragId) return; const li = e.target.closest('.ix-it'); if (!li) return;
  e.preventDefault(); const r = li.getBoundingClientRect();
  moveDoc(dragId, li.dataset.id, e.clientY < r.top + r.height / 2); dragId = null;
});
function moveDoc(id, targetId, before) {
  if (id === targetId) return;
  const d = S.docs[id], t = S.docs[targetId]; if (!d || !t) return;
  const toNotes = t.kind === 'nota';
  const list = projDocs(d.project).filter(x => (x.kind === 'nota') === toNotes && x.id !== id);
  const i = list.findIndex(x => x.id === targetId);
  const moved = { ...d, kind: toNotes ? 'nota' : (d.kind === 'nota' ? 'capitolo' : d.kind) };
  list.splice(before ? i : i + 1, 0, moved);
  list.forEach((x, k) => { if (x === moved || x.order !== k * 10) put('docs', { ...(x === moved ? moved : S.docs[x.id]), order: k * 10 }, { quiet: true }) });
  touch('docs'); if (id === cur.doc) renderPageHead();
}
function docMenu(anchor, d) {
  if (!d) return;
  const list = projDocs(d.project).filter(x => (x.kind === 'nota') === (d.kind === 'nota')), i = list.findIndex(x => x.id === d.id);
  menu(anchor, [
    { label: 'Apri', icon: 'book', act: () => openDoc(d.id) },
    ...(i > 0 ? [{ label: 'Sposta su', icon: 'up', act: () => moveDoc(d.id, list[i - 1].id, true) }] : []),
    ...(i < list.length - 1 ? [{ label: 'Sposta giù', icon: 'down', act: () => moveDoc(d.id, list[i + 1].id, false) }] : []),
    { label: 'Duplica', icon: 'copy', act: () => { if (d.id === cur.doc) saveEditor(); const src = S.docs[d.id]; const c = { ...src, id: 'c' + nid(), title: src.title + ' (copia)', order: (src.order || 0) + 1, created: now() }; put('docs', c); openDoc(c.id) } },
    { sep: 1 },
    ...Object.entries(KINDS_DOC).filter(([k]) => k !== d.kind).map(([k, l]) => ({ label: `Trasforma in ${l.toLowerCase()}`, act: () => { put('docs', { ...S.docs[d.id], kind: k }); if (d.id === cur.doc) renderPageHead() } })),
    { sep: 1 },
    { label: 'Elimina', icon: 'trash', danger: true, act: async () => {
      if (!await ask(`Eliminare «${d.title || 'Senza titolo'}»?`, `${nf(d.words)} parole e le sue versioni spariranno su tutti i dispositivi.`)) return;
      Object.values(S.versions).filter(v => v.doc === d.id).forEach(v => drop('versions', v.id));
      if (cur.doc === d.id) { cur.dirty = false; cur.doc = null; UI.doc = null }
      drop('docs', d.id); renderManoscritto(); toast('Documento eliminato');
    } }
  ]);
}

/* barra degli strumenti */
let savedRange = null;
document.addEventListener('selectionchange', () => {
  const s = getSelection();
  if (s.rangeCount && ed.contains(s.anchorNode)) { savedRange = s.getRangeAt(0).cloneRange(); clearTimeout(refreshTb.t); refreshTb.t = setTimeout(refreshTb, 60) }
});
function restoreSel() { ed.focus({ preventScroll: true }); if (savedRange) { const s = getSelection(); s.removeAllRanges(); s.addRange(savedRange) } }
function refreshTb() {
  ['bold', 'italic', 'underline', 'strikeThrough', 'insertUnorderedList', 'insertOrderedList', 'justifyCenter', 'justifyRight', 'justifyFull'].forEach(c => { const b = $(`#tb [data-cmd=${c}]`); let on = false; try { on = document.queryCommandState(c) } catch {} if (b) b.classList.toggle('on', on) });
  const s = getSelection(); let n = s.anchorNode; while (n && n !== ed && !(n.nodeType === 1 && /^(P|H1|H2|H3|BLOCKQUOTE)$/.test(n.tagName))) n = n.parentNode;
  const tag = n && n !== ed ? n.tagName.toLowerCase() : 'p';
  $('#t-block').value = tag === 'h1' ? 'h2' : ['p', 'h2', 'h3', 'blockquote'].includes(tag) ? tag : 'p';
  let f = s.anchorNode; while (f && f !== ed && !(f.nodeType === 1 && f.tagName === 'FONT' && /^ffx-/.test(f.getAttribute('face') || ''))) f = f.parentNode;
  const fk = f && f !== ed ? f.getAttribute('face').slice(4) : 'pagina';
  $('#t-font').value = FONTS[fk] ? fk : 'pagina';
}
const tb = $('#tb');
tb.addEventListener('mousedown', e => { if (e.target.closest('button[data-cmd],#t-hl')) e.preventDefault() });
tb.addEventListener('click', e => {
  const b = e.target.closest('button[data-cmd]'); if (!b) return;
  if (!cur.doc) return;
  const c = b.dataset.cmd;
  if (document.activeElement !== ed) restoreSel();
  if (c === 'divider') document.execCommand('insertHTML', false, '<hr class="orn"><p><br></p>');
  else if (c === 'removeFormat') { document.execCommand('removeFormat'); document.execCommand('formatBlock', false, '<p>') }
  else document.execCommand(c, false, null);
  edChanged(); refreshTb();
});
$('#t-block').addEventListener('change', e => { restoreSel(); document.execCommand('formatBlock', false, '<' + e.target.value + '>'); edChanged(); ed.focus() });
const tFont = $('#t-font');
tFont.innerHTML = `<option value="pagina">Carattere della pagina</option>${Object.entries(FONTS).map(([k, f]) => `<option value="${k}" style="font-family:${esc(f.css)}">${esc(f.l)}</option>`).join('')}`;
tFont.addEventListener('change', e => {
  if (!cur.doc) return;
  restoreSel();
  try { document.execCommand('styleWithCSS', false, false) } catch {}
  document.execCommand('fontName', false, 'ffx-' + e.target.value);
  edChanged(); ed.focus(); refreshTb();
});
$('#t-hl').onclick = e => {
  const cols = [['Senape', '#F6DE8D'], ['Rosa', '#F7B9CF'], ['Lilla', '#E3C8E6'], ['Verde', '#CFE3B4']];
  menu(e.currentTarget, [{ head: 'Evidenzia' }, ...cols.map(([l, c]) => ({ label: l, swc: c, act: () => { restoreSel(); document.execCommand('styleWithCSS', false, true); document.execCommand('hiliteColor', false, c); document.execCommand('styleWithCSS', false, false); edChanged() } })),
    { label: 'Togli evidenziatura', icon: 'clear', act: () => { restoreSel(); document.execCommand('styleWithCSS', false, true); document.execCommand('hiliteColor', false, 'transparent'); document.execCommand('styleWithCSS', false, false); edChanged() } }]);
};
$('#t-ix').onclick = () => $('#v-manoscritto').classList.toggle('ix-open');
$('#t-insp').onclick = () => { const v = $('#v-manoscritto'), on = !v.classList.contains('insp-on'); v.classList.toggle('insp-on', on); if (innerWidth > 1180) { UI.insp = on; saveUI() } if (on) renderInspector() };
$('#in-close').onclick = () => { $('#v-manoscritto').classList.remove('insp-on'); if (innerWidth > 1180) { UI.insp = false; saveUI() } };
$('#t-focus').onclick = () => toggleFocus();
function toggleFocus(on) { const f = on ?? !document.body.classList.contains('focus'); document.body.classList.toggle('focus', f); $('#t-focus').classList.toggle('on', f); if (f) { toast('Concentrazione: premi Esc per uscire'); ed.focus() } }
$('#t-type').onclick = () => typeDlg();
function typeDlg() {
  const seg = (k, opts) => `<div class="seg" data-k="${k}">${opts.map(([v, l, st]) => `<button type="button" data-v="${v}" aria-pressed="${String(UI[k]) === String(v)}" ${st ? `style="${st}"` : ''}>${l}</button>`).join('')}</div>`;
  openDlg({ kick: 'Pagina', title: 'Aspetto della pagina', body: `<div class="ty">
    <p class="fl">Carattere della pagina</p><div class="seg fonts" data-k="font">${Object.entries(FONTS).map(([k, f]) => `<button type="button" data-v="${k}" aria-pressed="${UI.font === k}" style="font-family:${esc(f.css)}">${esc(f.l)}${f.from ? `<small>${esc(f.from)}</small>` : ''}</button>`).join('')}</div>
    <label class="fl">Dimensione del testo · <span id="ty-sv">${UI.size}px</span><input type="range" id="ty-s" min="15" max="26" step="1" value="${UI.size}"></label>
    <label class="fl">Interlinea · <span id="ty-lv">${UI.lh}</span><input type="range" id="ty-l" min="1.3" max="2.2" step="0.05" value="${UI.lh}"></label>
    <p class="fl">Larghezza della pagina</p>${seg('width', [['stretta', 'Stretta'], ['normale', 'Normale'], ['ampia', 'Ampia']])}
    <p class="fl">Paragrafi</p>${seg('para', [['rientro', 'Con rientro, da libro'], ['spazio', 'Separati da spazio']])}
    <p class="fl">Capolettera trapuntato</p>${seg('dropcap', [['true', 'Sì'], ['false', 'No']])}
    <p class="fl">Scrivania</p>${seg('desk', [['rosso', 'Trapunta rossa'], ['verde', 'Trapunta verde'], ['granata', 'Granata'], ['arlecchino', 'Arlecchino'], ['tinta', 'Tinta unita']])}
    <p class="in-p">Queste preferenze restano su questo dispositivo.</p></div>`,
    actions: [{ label: 'Fatto', primary: true }],
    onOpen: d => {
      d.addEventListener('click', e => { const b = e.target.closest('.seg [data-v]'); if (!b) return; const k = b.parentNode.dataset.k; let v = b.dataset.v; if (k === 'dropcap') v = v === 'true'; UI[k] = v; $$('[data-v]', b.parentNode).forEach(x => x.setAttribute('aria-pressed', x === b)); saveUI(); if (k === 'desk') applyTheme(); applyType() });
      $('#ty-s', d).oninput = e => { UI.size = +e.target.value; $('#ty-sv', d).textContent = UI.size + 'px'; saveUI(); applyType() };
      $('#ty-l', d).oninput = e => { UI.lh = +e.target.value; $('#ty-lv', d).textContent = UI.lh; saveUI(); applyType() };
    } });
}

/* trova e sostituisci */
let fm = [], fi = -1;
function openFind() { if (!cur.doc) return; $('#findbar').hidden = false; const s = getSelection().toString(); if (s && s.length < 60) $('#fq').value = s; $('#fq').focus(); $('#fq').select(); findRun() }
function closeFind() { $('#findbar').hidden = true; fm = []; fi = -1 }
function findRun() {
  const q = $('#fq').value; fm = []; fi = -1;
  if (q) { const ql = q.toLowerCase(), w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const t = n.nodeValue.toLowerCase(); let i = t.indexOf(ql); while (i > -1) { fm.push([n, i, q.length]); i = t.indexOf(ql, i + ql.length) } } }
  fcount();
}
const fcount = () => { $('#fcount').textContent = !$('#fq').value ? '' : fm.length ? `${fi + 1 > 0 ? fi + 1 : '–'} di ${fm.length}` : 'nessuno' };
function fgo(dir) {
  if (!fm.length) findRun(); if (!fm.length) return;
  fi = (fi + dir + fm.length) % fm.length;
  const [n, i, l] = fm[fi];
  if (!n.isConnected || i + l > n.nodeValue.length) { findRun(); return }
  const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + l);
  const s = getSelection(); s.removeAllRanges(); s.addRange(r); savedRange = r.cloneRange();
  const rc = r.getBoundingClientRect(), sc = $('#dscroll'), sr = sc.getBoundingClientRect();
  if (rc.top < sr.top + 60 || rc.bottom > sr.bottom - 40) sc.scrollTop += rc.top - sr.top - sr.height / 3;
  fcount();
}
function frep() {
  const q = $('#fq').value; if (!q) return;
  const s = getSelection();
  if (s.rangeCount && ed.contains(s.anchorNode) && s.toString().toLowerCase() === q.toLowerCase()) { ed.focus(); document.execCommand('insertText', false, $('#fr').value); edChanged() }
  findRun(); fgo(1);
}
function fall() {
  const q = $('#fq').value, r = $('#fr').value; if (!q) return;
  const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'); let cnt = 0;
  const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT), nodes = []; let n; while ((n = w.nextNode())) nodes.push(n);
  nodes.forEach(n => { const v = n.nodeValue.replace(re, () => { cnt++; return r }); if (v !== n.nodeValue) n.nodeValue = v });
  if (cnt) edChanged();
  toast(cnt ? `${cnt} ${cnt === 1 ? 'sostituzione' : 'sostituzioni'}` : 'Nessuna corrispondenza'); findRun();
}
$('#t-find').onclick = () => $('#findbar').hidden ? openFind() : closeFind();
$('#fq').addEventListener('input', () => { findRun(); if (fm.length) fgo(1) });
$('#fq').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); fgo(e.shiftKey ? -1 : 1) } if (e.key === 'Escape') { closeFind(); ed.focus() } });
$('#fnext').onclick = () => fgo(1); $('#fprev').onclick = () => fgo(-1);
$('#frep').onclick = frep; $('#fall').onclick = fall; $('#fclose').onclick = () => { closeFind(); ed.focus() };

/* pannello dettagli */
let inspKey = '', refQ = '';
function renderInspector(patch) {
  const v = $('#v-manoscritto'); if (!v.classList.contains('insp-on')) return;
  const d = S.docs[cur.doc], body = $('#in-body'), t = UI.itab || 'det';
  $$('.in-tabs [data-t]').forEach(b => b.setAttribute('aria-selected', b.dataset.t === t));
  if (!d) { body.innerHTML = '<p class="in-p">Apri un documento per vederne i dettagli.</p>'; inspKey = ''; return }
  const key = t + d.id;
  if (patch && key === inspKey && t === 'det') return patchDet(d);
  if (patch && key === inspKey && body.contains(document.activeElement)) return;
  inspKey = key;
  if (t === 'det') {
    const chars = projItems(d.project, 'personaggio'), places = projItems(d.project, 'luogo');
    body.innerHTML = `<h3 class="in-h">${esc(docLabel(d))}</h3>
      <div class="ov-row"><label class="fl">Tipo<select id="i-kind">${Object.entries(KINDS_DOC).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label>
      <label class="fl">Stato<select id="i-status">${Object.entries(STATUS).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label></div>
      <label class="fl">Obiettivo di parole<input id="i-target" type="number" min="0" step="100" inputmode="numeric" placeholder="Nessuno"></label>
      <label class="fl">Sinossi<textarea id="i-syn" rows="4" placeholder="Che cosa succede qui?"></textarea></label>
      <fieldset class="fl"><legend>Personaggi in scena</legend><div class="chips" id="i-chars">${chars.length ? chars.map(c => `<button type="button" class="chip" data-ch="${esc(c.id)}">${esc(c.name || 'Senza nome')}</button>`).join('') : '<span class="in-p">Aggiungili nella scheda progetto.</span>'}</div></fieldset>
      <label class="fl">Luogo<select id="i-place"><option value="">Nessuno</option>${places.map(l => `<option value="${esc(l.id)}">${esc(l.name || 'Senza nome')}</option>`).join('')}</select></label>
      <label class="fl">Note a margine<textarea id="i-notes" rows="6" placeholder="Dubbi, cose da controllare, idee per la revisione"></textarea></label>`;
    patchDet(d, true);
  } else if (t === 'ref') {
    body.innerHTML = `<label class="search" style="width:100%;box-shadow:none;border:1px solid var(--line);margin-bottom:10px">${ic('find')}<input id="i-q" type="search" placeholder="Cerca nella scheda" aria-label="Cerca nella scheda" value="${esc(refQ)}"></label><div id="i-ref"></div>`;
    renderRef();
  } else {
    const vs = Object.values(S.versions).filter(x => x.doc === d.id).sort((a, b) => b.at - a.at);
    body.innerHTML = `<h3 class="in-h">Versioni</h3><p class="in-p">Fissa una versione prima di una revisione importante. Theuth ne salva una anche da solo quando riprendi un documento dopo qualche ora.</p>
      <div class="vrow"><input id="v-label" placeholder="Nome della versione, per esempio «prima stesura»"><button class="btn pri" id="v-save">Salva</button></div>
      <ul class="vers">${vs.map(x => `<li><b>${esc(x.label || 'Versione')}</b><small>${new Date(x.at).toLocaleString('it-IT', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })} · ${nf(x.words)} parole</small><div class="row"><button class="btn" data-vprev="${esc(x.id)}">Leggi</button><button class="btn" data-vrest="${esc(x.id)}">Ripristina</button><button class="btn ghost" data-vdel="${esc(x.id)}">Elimina</button></div></li>`).join('') || '<li class="in-p">Nessuna versione ancora.</li>'}</ul>`;
  }
}
function patchDet(d, all) {
  const set = (id, val) => { const el = $('#' + id); if (el && (all || document.activeElement !== el) && String(el.value) !== String(val ?? '')) el.value = val ?? '' };
  set('i-kind', d.kind); set('i-status', d.status || 'idea'); set('i-target', d.target || ''); set('i-syn', d.syn); set('i-notes', d.notes); set('i-place', d.place || '');
  $$('#i-chars [data-ch]').forEach(b => b.classList.toggle('on', (d.chars || []).includes(b.dataset.ch)));
}
function renderRef() {
  const d = S.docs[cur.doc]; if (!d) return;
  const q = refQ.trim().toLowerCase();
  const its = projItems(d.project).filter(i => ['personaggio', 'luogo', 'parola'].includes(i.kind)).filter(i => !q || JSON.stringify(i).toLowerCase().includes(q));
  const order = { personaggio: 0, luogo: 1, parola: 2 };
  its.sort((a, b) => order[a.kind] - order[b.kind] || (a.name || '').localeCompare(b.name || ''));
  $('#i-ref').innerHTML = its.map(i => {
    const K = KINDS[i.kind];
    const rows = K.fields.filter(([k]) => k !== 'name' && i[k]).map(([k, l]) => `<dt>${esc(l)}</dt><dd>${esc(i[k])}</dd>`).join('');
    const av = i.img ? `<img src="${esc(imgSrc(i.img))}" alt="">` : `<span class="mono" style="background-image:var(--blk-${esc(i.color || K.ini)});color:var(--ini-${esc(i.color || K.ini)})">${esc((i.name || '?').charAt(0))}</span>`;
    return `<details class="ref"><summary>${av}<span>${esc(i.name || 'Senza nome')}</span><small>${esc(K.one)}</small></summary><dl>${rows || '<dd class="in-p">Nessun dettaglio ancora.</dd>'}</dl><button class="btn" data-iopen="${esc(i.id)}">Apri nella scheda</button></details>`;
  }).join('') || `<p class="in-p">${q ? 'Nessuna voce trovata.' : 'Personaggi, luoghi e parole della scheda appariranno qui, a portata di mano mentre scrivi.'}</p>`;
}
const insp = $('#insp');
insp.addEventListener('click', e => {
  const tb = e.target.closest('[data-t]'); if (tb) { UI.itab = tb.dataset.t; saveUI(); inspKey = ''; return renderInspector() }
  const d = S.docs[cur.doc]; if (!d) return;
  const ch = e.target.closest('[data-ch]');
  if (ch) { const set = new Set(d.chars || []); set.has(ch.dataset.ch) ? set.delete(ch.dataset.ch) : set.add(ch.dataset.ch); put('docs', { ...d, chars: [...set] }, { quiet: true }); ch.classList.toggle('on'); return }
  const io = e.target.closest('[data-iopen]'); if (io) { const it = S.items[io.dataset.iopen]; if (it) itemDlg(it.kind, it); return }
  if (e.target.closest('#v-save')) { saveEditor(); const doc = S.docs[cur.doc]; put('versions', { id: 'v' + nid(), doc: doc.id, project: doc.project, label: $('#v-label').value.trim() || 'Versione', html: doc.html, words: doc.words || 0, at: now() }); pruneVersions(doc.id); inspKey = ''; renderInspector(); toast('Versione salvata'); return }
  const vp = e.target.closest('[data-vprev]'); if (vp) { const x = S.versions[vp.dataset.vprev]; return openDlg({ kick: 'Versione', title: x.label || 'Versione', wide: 1, body: `<div class="page" style="box-shadow:none;padding:20px"><div class="ed" style="min-height:0">${clean(x.html)}</div></div>`, actions: [{ label: 'Chiudi', primary: true }] }) }
  const vr = e.target.closest('[data-vrest]'); if (vr) { const x = S.versions[vr.dataset.vrest]; ask('Ripristinare questa versione?', 'Il testo attuale viene conservato a sua volta tra le versioni, così puoi tornare indietro.', 'Ripristina').then(ok => { if (!ok) return; saveEditor(); const doc = S.docs[cur.doc]; put('versions', { id: 'v' + nid(), doc: doc.id, project: doc.project, label: 'Prima del ripristino', html: doc.html, words: doc.words || 0, at: now() }); put('docs', { ...doc, html: x.html, words: x.words }); ed.innerHTML = clean(x.html); updCounts(); inspKey = ''; renderInspector(); toast('Versione ripristinata') }); return }
  const vd = e.target.closest('[data-vdel]'); if (vd) { drop('versions', vd.dataset.vdel); inspKey = ''; renderInspector() }
});
insp.addEventListener('input', e => {
  const d = S.docs[cur.doc]; if (!d) return;
  const id = e.target.id;
  if (id === 'i-q') { refQ = e.target.value; return renderRef() }
  const map = { 'i-kind': 'kind', 'i-status': 'status', 'i-target': 'target', 'i-syn': 'syn', 'i-notes': 'notes', 'i-place': 'place' };
  if (!map[id]) return;
  let v = e.target.value; if (id === 'i-target') v = +v || 0;
  put('docs', { ...d, [map[id]]: v }, { quiet: true });
  if (id === 'i-kind' || id === 'i-status') { renderIndice(); renderPageHead() }
  if (id === 'i-target') updCounts();
});
function pruneVersions(docId) {
  const vs = Object.values(S.versions).filter(v => v.doc === docId).sort((a, b) => b.at - a.at);
  vs.slice(15).forEach(v => drop('versions', v.id));
}
function maybeAutoVersion(d) {
  if (!d || (d.words || 0) < 30) return;
  const last = Object.values(S.versions).filter(v => v.doc === d.id).sort((a, b) => b.at - a.at)[0];
  if (last && now() - last.at < 12 * 3600e3) return;
  if (last && last.html === d.html) return;
  put('versions', { id: 'v' + nid(), doc: d.id, project: d.project, label: 'Automatica', html: d.html, words: d.words || 0, at: now() }, { quiet: true });
  pruneVersions(d.id);
}

/* ================= esportazione e importazione ================= */
const LIBS = { jszip: 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js', mammoth: 'https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js' };
const libP = {};
const lib = n => libP[n] || (libP[n] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = LIBS[n]; s.onload = res; s.onerror = () => { delete libP[n]; rej(new Error('lib')) }; document.head.appendChild(s) }));
const slug = s => (String(s || 'documento').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'documento').slice(0, 60);
const parseHTML = h => new DOMParser().parseFromString(`<div>${clean(h)}</div>`, 'text/html').body.firstChild;
function htmlToText(h) {
  const out = [];
  parseHTML(h).childNodes.forEach(n => { if (n.nodeType === 3) { if (n.nodeValue.trim()) out.push(n.nodeValue.trim()) } else if (n.tagName === 'HR') out.push('*'); else if (/^(UL|OL)$/.test(n.tagName)) [...n.children].forEach((li, i) => out.push((n.tagName === 'UL' ? '• ' : `${i + 1}. `) + li.textContent.trim())); else out.push(n.textContent.replace(/\s+\n/g, '\n').trim()) });
  return out.filter((x, i) => x || i).join('\n\n');
}
function htmlToMd(h) {
  const inl = el => [...el.childNodes].map(n => { if (n.nodeType === 3) return n.nodeValue; if (n.tagName === 'BR') return '  \n'; const t = inl(n), st = n.getAttribute('style') || ''; if (/^(B|STRONG)$/.test(n.tagName) || /font-weight:700/.test(st)) return t.trim() ? `**${t}**` : t; if (/^(I|EM)$/.test(n.tagName) || /italic/.test(st)) return t.trim() ? `*${t}*` : t; if (/^(S|STRIKE|DEL)$/.test(n.tagName)) return `~~${t}~~`; return t }).join('');
  const out = [];
  parseHTML(h).childNodes.forEach(n => { if (n.nodeType === 3) { if (n.nodeValue.trim()) out.push(n.nodeValue.trim()); return } const t = n.tagName; if (t === 'H1' || t === 'H2') out.push('## ' + inl(n).trim()); else if (t === 'H3') out.push('### ' + inl(n).trim()); else if (t === 'BLOCKQUOTE') out.push('> ' + inl(n).trim().replace(/\n/g, '\n> ')); else if (t === 'HR') out.push('* * *'); else if (t === 'UL' || t === 'OL') out.push([...n.children].map((li, i) => (t === 'UL' ? '- ' : `${i + 1}. `) + inl(li).trim()).join('\n')); else out.push(inl(n).trim()) });
  return out.filter(Boolean).join('\n\n');
}
const xesc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
function docxBody(h) {
  const run = (t, f) => `<w:r>${f.f || f.b || f.i || f.s || f.u ? `<w:rPr>${f.f ? `<w:rFonts w:ascii="${xesc(f.f)}" w:hAnsi="${xesc(f.f)}" w:cs="${xesc(f.f)}"/>` : ''}${f.b ? '<w:b/>' : ''}${f.i ? '<w:i/>' : ''}${f.s ? '<w:strike/>' : ''}${f.u ? '<w:u w:val="single"/>' : ''}</w:rPr>` : ''}<w:t xml:space="preserve">${xesc(t)}</w:t></w:r>`;
  const inl = (el, f) => [...el.childNodes].map(n => {
    if (n.nodeType === 3) return n.nodeValue ? run(n.nodeValue, f) : '';
    if (n.nodeType !== 1) return '';
    if (n.tagName === 'BR') return '<w:r><w:br/></w:r>';
    const g = { ...f }, st = n.getAttribute('style') || '';
    if (/^(B|STRONG)$/.test(n.tagName) || /font-weight:\s*700/.test(st)) g.b = 1;
    if (/^(I|EM)$/.test(n.tagName) || /italic/.test(st)) g.i = 1;
    if (n.tagName === 'U') g.u = 1;
    if (n.tagName === 'FONT') { const m = /^ffx-([a-z]+)$/.exec(n.getAttribute('face') || ''); if (m) g.f = FONTS[m[1]] ? FONTS[m[1]].w : null }
    if (/^(S|STRIKE|DEL)$/.test(n.tagName)) g.s = 1;
    return inl(n, g);
  }).join('');
  const para = (runs, o = {}) => { let p = ''; if (o.style) p += `<w:pStyle w:val="${o.style}"/>`; if (o.pb) p += '<w:pageBreakBefore/>'; if (o.noind) p += '<w:ind w:firstLine="0"/>'; if (o.jc) p += `<w:jc w:val="${o.jc}"/>`; return `<w:p>${p ? `<w:pPr>${p}</w:pPr>` : ''}${runs}</w:p>` };
  const jcOf = el => ({ center: 'center', right: 'right', justify: 'both', left: 'left' })[(el.style && el.style.textAlign) || ''];
  let out = '';
  parseHTML(h).childNodes.forEach(n => {
    if (n.nodeType === 3) { if (n.nodeValue.trim()) out += para(run(n.nodeValue, {})); return }
    const t = n.tagName;
    if (t === 'H1' || t === 'H2') out += para(inl(n, {}), { style: 'Heading2', jc: jcOf(n) });
    else if (t === 'H3') out += para(inl(n, {}), { style: 'Heading3', jc: jcOf(n) });
    else if (t === 'BLOCKQUOTE') { const k = [...n.children].filter(c => /^(P|DIV)$/.test(c.tagName)); out += k.length ? k.map(c => para(inl(c, {}), { style: 'Quote' })).join('') : para(inl(n, {}), { style: 'Quote' }) }
    else if (t === 'UL' || t === 'OL') out += [...n.children].map((li, i) => para(run(t === 'UL' ? '•\t' : `${i + 1}.\t`, {}) + inl(li, {}), { noind: true })).join('');
    else if (t === 'HR') out += para(run('✦     ✦     ✦', {}), { jc: 'center', noind: true });
    else out += para(inl(n, {}), { jc: jcOf(n) });
  });
  return { out, para, run };
}
async function makeDocx(p, docs, whole) {
  await lib('jszip');
  const z = new window.JSZip();
  let body = '';
  const { para, run } = docxBody('');
  if (whole) body += para(run(p.title, {}), { style: 'Title' }) + (p.genre ? para(run(p.genre, { i: 1 }), { jc: 'center', noind: true }) : '');
  docs.forEach((d, i) => { body += para(run(d.title || 'Senza titolo', {}), { style: 'Heading1', pb: whole || i > 0 }) + docxBody(d.html).out });
  const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
  z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>');
  z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  z.file('word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
  const sty = (id, name, ppr, rpr, next) => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/>${next ? '<w:next w:val="Normal"/>' : ''}<w:pPr>${ppr}</w:pPr><w:rPr>${rpr}</w:rPr></w:style>`;
  z.file('word/styles.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${xesc(fontOf(UI.font).w)}" w:hAnsi="${xesc(fontOf(UI.font).w)}" w:cs="${xesc(fontOf(UI.font).w)}"/><w:sz w:val="24"/><w:lang w:val="it-IT"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="360" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:pPr><w:ind w:firstLine="425"/><w:jc w:val="both"/></w:pPr></w:style>${sty('Title', 'Title', '<w:spacing w:before="3600" w:after="360"/><w:ind w:firstLine="0"/><w:jc w:val="center"/>', '<w:sz w:val="64"/>')}${sty('Heading1', 'heading 1', '<w:keepNext/><w:spacing w:before="1440" w:after="480"/><w:ind w:firstLine="0"/><w:jc w:val="center"/><w:outlineLvl w:val="0"/>', '<w:sz w:val="40"/>', 1)}${sty('Heading2', 'heading 2', '<w:keepNext/><w:spacing w:before="480" w:after="240"/><w:ind w:firstLine="0"/><w:jc w:val="center"/><w:outlineLvl w:val="1"/>', '<w:b/><w:sz w:val="30"/>', 1)}${sty('Heading3', 'heading 3', '<w:keepNext/><w:spacing w:before="360" w:after="120"/><w:ind w:firstLine="0"/><w:outlineLvl w:val="2"/>', '<w:i/><w:sz w:val="26"/>', 1)}${sty('Quote', 'Quote', '<w:spacing w:before="120" w:after="120"/><w:ind w:left="720" w:right="720" w:firstLine="0"/>', '<w:i/>')}</w:styles>`);
  z.file('word/document.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${W}><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1418" w:right="1418" w:bottom="1418" w:left="1418" w:header="709" w:footer="709" w:gutter="0"/></w:sectPr></w:body></w:document>`);
  return z.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}
function htmlFile(p, docs) {
  return `<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><title>${esc(p.title)}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,700;1,400&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=Crimson+Pro:ital,wght@0,400;0,700;1,400&family=Work+Sans:ital,wght@0,400;0,700;1,400&family=Montserrat:ital,wght@0,400;0,700;1,400&family=Arimo:ital,wght@0,400;0,700;1,400&display=swap"><style>${Object.entries(FONTS).map(([k, f]) => `font[face="ffx-${k}"]{font-family:${f.css}}`).join('')}body{font:19px/1.7 ${fontOf(UI.font).css};max-width:680px;margin:60px auto;padding:0 20px;color:#2B0B10;background:#FBF3E5}h1{text-align:center;font-weight:600;margin:3em 0 1.2em}p{margin:0}p+p{text-indent:1.6em}hr{border:0;text-align:center;margin:1.2em 0}hr::after{content:"✦  ✦  ✦"}blockquote{font-style:italic;margin:1em 2em}</style></head><body>${docs.map(d => `<h1>${esc(d.title)}</h1>${clean(d.html)}`).join('')}</body></html>`;
}
async function exportAs(scope, fmt) {
  saveEditor();
  const p = curProject(), d = S.docs[cur.doc]; if (!p) return;
  const docs = scope === 'doc' ? (d ? [d] : []) : projDocs(p.id).filter(x => x.kind !== 'nota');
  if (!docs.length) return toast('Non c\'è ancora niente da esportare.');
  const name = slug(scope === 'doc' ? d.title : p.title) + '.' + fmt;
  let data;
  try {
    if (fmt === 'docx') data = await makeDocx(p, docs, scope !== 'doc');
    else if (fmt === 'md') data = (scope === 'doc' ? '' : `# ${p.title}\n\n`) + docs.map(x => `## ${x.title}\n\n${htmlToMd(x.html)}`).join('\n\n');
    else if (fmt === 'txt') data = (scope === 'doc' ? '' : `${p.title.toUpperCase()}\n\n\n`) + docs.map(x => `${(x.title || '').toUpperCase()}\n\n${htmlToText(x.html)}`).join('\n\n\n');
    else data = htmlFile(p, docs);
  } catch { return toast('Non riesco a preparare il file adesso: controlla la connessione e riprova.') }
  if (!downloads && !window.claude) { const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: 'text/plain;charset=utf-8' })), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); return toast(`${name} pronto`) }
  if (!downloads) { if (fmt === 'docx') return toast('Il download non è disponibile in questa visualizzazione: prova .txt o .md e copia il testo.'); return copyDlg(name, data) }
  try { await downloads.save({ filename: name, data }); toast(`${name} pronto`) }
  catch (e) { const c = e && e.code; if (c === 'declined') return; if (c === 'rate_limited') return toast('Un altro salvataggio è in corso: riprova tra un momento.'); if (typeof data === 'string') copyDlg(name, data); else toast('Il download non è riuscito.') }
}
function copyDlg(name, text) {
  openDlg({ kick: 'Esporta', title: name, wide: 1, body: `<p class="dl-p">Il download non è disponibile qui: copia il testo e incollalo dove ti serve.</p><textarea class="copybox" id="cp-t" readonly>${esc(text)}</textarea>`,
    actions: [{ label: 'Chiudi' }, { label: 'Copia', primary: true, act: async () => { try { await navigator.clipboard.writeText(text); toast('Copiato') } catch { $('#cp-t').select(); toast('Seleziona e copia con Ctrl+C') } return false } }] });
}
$('#t-exp').onclick = e => {
  const one = [['docx', 'Word (.docx)'], ['md', 'Markdown (.md)'], ['txt', 'Testo (.txt)'], ['html', 'Pagina web (.html)']];
  menu(e.currentTarget, [{ head: 'Questo documento' }, ...one.map(([f, l]) => ({ label: l, icon: 'down', act: () => exportAs('doc', f) })), { sep: 1 }, { head: 'Tutto il manoscritto' }, ...one.map(([f, l]) => ({ label: l, icon: 'book', act: () => exportAs('all', f) })), { sep: 1 },
    { label: 'Copia il testo', icon: 'copy', act: async () => { saveEditor(); try { await navigator.clipboard.writeText(htmlToText(ed.innerHTML)); toast('Testo copiato') } catch { toast('Copia non riuscita: seleziona il testo e usa Ctrl+C') } } },
    { label: 'Importa file nel progetto', icon: 'up', act: () => $('#f-imp').click() }]);
};
function mdToHtml(md) {
  const inl = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/__(.+?)__/g, '<b>$1</b>').replace(/(^|[^*])\*(?!\s)(.+?)\*/g, '$1<i>$2</i>').replace(/(^|\W)_(?!\s)(.+?)_(?=\W|$)/g, '$1<i>$2</i>').replace(/~~(.+?)~~/g, '<s>$1</s>');
  return md.replace(/\r/g, '').split(/\n\s*\n/).map(b => {
    b = b.trim(); if (!b) return '';
    if (/^(\*\s*){3,}$|^(-\s*){3,}$/.test(b)) return '<hr class="orn">';
    const h = /^(#{1,3})\s+(.*)$/.exec(b); if (h) return `<h${h[1].length}>${inl(h[2])}</h${h[1].length}>`;
    if (/^>/.test(b)) return `<blockquote><p>${inl(b.replace(/^>\s?/gm, ''))}</p></blockquote>`;
    if (/^[-*]\s/.test(b)) return `<ul>${b.split('\n').map(l => `<li>${inl(l.replace(/^[-*]\s+/, ''))}</li>`).join('')}</ul>`;
    if (/^\d+\.\s/.test(b)) return `<ol>${b.split('\n').map(l => `<li>${inl(l.replace(/^\d+\.\s+/, ''))}</li>`).join('')}</ol>`;
    return `<p>${inl(b).replace(/\n/g, '<br>')}</p>`;
  }).join('');
}
function splitImported(name, html) {
  const root = parseHTML(html), pieces = [];
  const hasH1 = root.querySelector('h1'), lvl = hasH1 ? 'H1' : root.querySelectorAll('h2').length > 1 ? 'H2' : null;
  let curP = { title: name, html: '' };
  root.childNodes.forEach(n => {
    if (lvl && n.tagName === lvl) { if (curP.html.replace(/<p><br><\/p>/g, '').trim() || curP.title !== name) pieces.push(curP); curP = { title: n.textContent.trim() || name, html: '' } }
    else curP.html += n.nodeType === 1 ? n.outerHTML : n.nodeType === 3 && n.nodeValue.trim() ? `<p>${esc(n.nodeValue.trim())}</p>` : '';
  });
  if (curP.html.trim() || curP.title !== name || !pieces.length) pieces.push(curP);
  const out = [];
  pieces.forEach(pc => {
    if (pc.html.length < 180000) return out.push(pc);
    const parts = parseHTML(pc.html).childNodes; let buf = '', k = 1;
    parts.forEach(n => { buf += n.outerHTML || ''; if (buf.length > 150000) { out.push({ title: `${pc.title} (${k++})`, html: buf }); buf = '' } });
    if (buf) out.push({ title: `${pc.title} (${k})`, html: buf });
  });
  return out;
}
$('#f-imp').addEventListener('change', async e => {
  const files = [...e.target.files]; e.target.value = '';
  if (!files.length) return;
  let p = curProject();
  let where = p && UI.view !== 'archivio' ? 0 : p ? await choose('Dove li metto?', `Posso aggiungere ${files.length === 1 ? 'il file' : 'i file'} al progetto «${p.title}» oppure creare un progetto nuovo.`, [`Aggiungi a «${p.title.length > 26 ? p.title.slice(0, 25) + '…' : p.title}»`, 'Nuovo progetto']) : 1;
  if (where < 0) return;
  if (where === 1) { const r = newProjectRec({ title: files[0].name.replace(/\.[^.]+$/, '') }); put('projects', r); UI.project = r.id; p = r }
  toast('Importo…');
  const pieces = [];
  for (const f of files) {
    const ext = f.name.split('.').pop().toLowerCase(), base = f.name.replace(/\.[^.]+$/, '');
    try {
      let html;
      if (ext === 'docx') { await lib('mammoth'); html = (await window.mammoth.convertToHtml({ arrayBuffer: await f.arrayBuffer() })).value }
      else { const t = await f.text(); html = ext === 'md' || ext === 'markdown' ? mdToHtml(t) : (ext === 'html' || ext === 'htm') ? t : textToHtml(t) }
      pieces.push(...splitImported(base, clean(html)));
    } catch { toast(`Non riesco a leggere ${f.name}`) }
  }
  if (!pieces.length) return;
  let order = projDocs(p.id).filter(x => x.kind !== 'nota').reduce((m, x) => Math.max(m, x.order || 0), 0);
  let first = null;
  pieces.forEach(pc => { const d = { id: 'c' + nid(), project: p.id, kind: 'capitolo', title: pc.title, html: pc.html || '<p><br></p>', words: wc(textOf(pc.html)), status: 'bozza', order: order += 10, created: now(), syn: '', notes: '', chars: [], place: '', target: 0 }; put('docs', d, { quiet: true }); first = first || d.id });
  touch('docs', 'projects');
  toast(`${pieces.length} ${pieces.length === 1 ? 'documento importato' : 'documenti importati'} in «${p.title}»`);
  saveEditor(); UI.doc = first; cur.doc = null; saveUI(); go('manoscritto'); if (UI.view === 'manoscritto') renderManoscritto();
});

/* ================= scheda progetto ================= */
const KINDS = {
  personaggio: { label: 'Personaggi', one: 'Personaggio', nuovo: 'Nuovo personaggio', field: 'f-pink', tone: 'pink', ini: 'maroon', img: 1, script: 'chi abita la storia', fields: [['name', 'Nome', 't'], ['role', 'Ruolo', 's', ['Protagonista', 'Antagonista', 'Coprotagonista', 'Secondario', 'Comparsa']], ['age', 'Età', 't'], ['look', 'Aspetto', 'a'], ['soul', 'Carattere', 'a'], ['want', 'Desiderio', 'a'], ['wound', 'Ferita o segreto', 'a'], ['arc', 'Arco narrativo', 'a'], ['notes', 'Note', 'a']] },
  luogo: { label: 'Luoghi', one: 'Luogo', nuovo: 'Nuovo luogo', field: 'f-green', tone: 'green', ini: 'mustard', img: 1, wide: 1, script: 'dove accade', fields: [['name', 'Nome', 't'], ['type', 'Che posto è', 't'], ['desc', 'Descrizione', 'a'], ['senses', 'Atmosfera e sensi', 'a'], ['story', 'Che cosa vi accade', 'a'], ['notes', 'Note', 'a']] },
  immagine: { label: 'Immagini', one: 'Immagine', nuovo: 'Nuova immagine', field: 'f-maroon', tone: 'maroon', ini: 'pink', img: 1, wide: 1, script: 'ispirazioni', fields: [['name', 'Didascalia', 't'], ['tags', 'Etichette', 't'], ['notes', 'Note', 'a']] },
  parola: { label: 'Parole', one: 'Parola', nuovo: 'Nuova parola', field: 'f-cream', tone: 'cream', ini: 'red', script: 'il lessico del libro', fields: [['name', 'Parola', 't'], ['type', 'Tipo', 's', ['Lessico', 'Neologismo', 'Nome proprio', 'Citazione', 'Dialetto', 'Da verificare']], ['def', 'Definizione o uso', 'a'], ['ex', 'Esempio', 'a']] },
  appunto: { label: 'Appunti', one: 'Appunto', nuovo: 'Nuovo appunto', field: 'f-orange', tone: 'orange', ini: 'green', script: 'pensieri sparsi', fields: [['name', 'Titolo', 't'], ['text', 'Testo', 'a']] }
};
const NOTE_TINT = { red: '#F9C9C0', green: '#D3E3B8', orange: '#FCD7B2', pink: '#F9C6D8', maroon: '#EBC3C3', mustard: '#F6E0A2', lilac: '#E8D2E8', cream: '#FFF3C4' };
const imgSrc = v => { v = String(v || ''); return v.startsWith('data:image/') ? v : '/_blob/' + (/^[\w.-]+$/.test(v) ? v : encodeURIComponent(v)) };
let schedaKey = '';
function renderScheda(patch) {
  const p = curProject(), root = $('#scheda');
  if (!p) { schedaKey = ''; root.innerHTML = `<div class="band f-green"><div class="wrap">${lockup({ kick: 'Scheda progetto', title: 'Nessun progetto', tone: 'green', ini: 'pink' })}<div class="a-tools"><button class="btn pri" data-sx="new">Nuovo progetto</button><button class="btn" data-sx="arch">Vai all'archivio</button></div></div></div>`; return }
  if (patch && schedaKey === p.id) { patchOverview(p); renderSections(p); return }
  schedaKey = p.id; sq = '';
  const tone = p.color || 'red', field = { red: 'f-red', green: 'f-green', maroon: 'f-maroon', orange: 'f-orange', pink: 'f-pink', mustard: 'f-mustard', lilac: 'f-lilac' }[tone] || 'f-red';
  const colors = COLORS.slice(0, 7).map(c => `<button type="button" class="swb" data-pc="${c}" aria-label="${CNAME[c]}" aria-pressed="${p.color === c}" style="background-image:var(--blk-${c})"></button>`).join('');
  root.innerHTML = `<div class="band ${field}"><div class="wrap">
    ${lockup({ kick: 'Scheda progetto', title: p.title, script: 'il mondo di', meta: [p.genre, p.when].filter(Boolean).join(' · '), tone: tone === 'red' ? 'mustard' : tone, ini: tone === 'red' ? 'mustard' : 'red' })}
    <div class="ov">
      <div>
        <label class="fl">Logline<textarea id="o-logline" rows="2" placeholder="La storia in una frase: chi, che cosa vuole, che cosa lo ostacola"></textarea></label>
        <label class="fl">Sinossi<textarea id="o-syn" rows="7" placeholder="La trama per intero, finale compreso"></textarea></label>
        <div class="ov-row"><label class="fl">Titolo<input id="o-title"></label><label class="fl">Genere<input id="o-genre" placeholder="Romanzo, giallo, memoir…"></label></div>
        <div class="ov-row"><label class="fl">Punto di vista<input id="o-pov" placeholder="Prima persona, terza limitata…"></label><label class="fl">Tempo e luogo<input id="o-when" placeholder="Dove e quando"></label></div>
        <fieldset class="fl"><legend>Colore del progetto</legend><div class="ov-colors">${colors}</div></fieldset>
      </div>
      <div class="ov-stats">
        <p class="ov-big" id="o-words"></p><p class="ov-lbl">parole scritte</p>
        <div class="bar"><i id="o-bar"></i></div><p class="ov-pct" id="o-pct"></p>
        <div class="ov-row"><label class="fl">Obiettivo<input id="o-target" type="number" min="0" step="1000" inputmode="numeric"></label><label class="fl">Consegna<input id="o-due" type="date"></label></div>
        <p class="ov-due" id="o-dueL"></p>
        <ul class="ov-cnt" id="o-cnt"></ul>
      </div>
    </div></div></div>
    <nav class="snav" aria-label="Sezioni della scheda" id="snav"></nav>
    <div id="s-secs"></div>`;
  patchOverview(p, true); renderSections(p);
}
function patchOverview(p, all) {
  const set = (id, v) => { const el = $('#' + id); if (el && (all || document.activeElement !== el) && el.value !== String(v ?? '')) el.value = v ?? '' };
  set('o-logline', p.logline); set('o-syn', p.syn); set('o-title', p.title); set('o-genre', p.genre); set('o-pov', p.pov); set('o-when', p.when); set('o-target', p.target || ''); set('o-due', p.due);
  const docs = projDocs(p.id), w = projWords(p.id), pct = p.target ? w / p.target * 100 : 0;
  $('#o-words').textContent = nf(w);
  $('#o-bar').style.width = clamp(pct, 0, 100) + '%';
  $('#o-pct').textContent = p.target ? `${Math.round(pct)}% dell'obiettivo di ${nf(p.target)} parole` : 'Nessun obiettivo fissato';
  const due = parseDay(p.due); let dl = '';
  if (due) { const t = new Date(); t.setHours(0, 0, 0, 0); const days = Math.round((due - t) / 864e5); dl = days > 1 ? `Mancano ${days} giorni alla consegna` : days === 1 ? 'La consegna è domani' : days === 0 ? 'La consegna è oggi' : `Consegna superata da ${-days} giorni`; if (days > 0 && p.target > w) dl += ` · ${nf(Math.ceil((p.target - w) / days))} parole al giorno` }
  $('#o-dueL').textContent = dl;
  const cnt = [[docs.filter(d => d.kind === 'capitolo').length, 'capitoli'], [docs.filter(d => d.kind === 'scena').length, 'scene'], [projItems(p.id, 'personaggio').length, 'personaggi'], [projItems(p.id, 'luogo').length, 'luoghi']];
  $('#o-cnt').innerHTML = cnt.map(([n, l]) => `<li><b>${n}</b><span>${l}</span></li>`).join('');
}
let sq = '';
function renderSections(p) {
  const q = sq.trim().toLowerCase();
  const match = i => !q || Object.values(i).some(v => typeof v === 'string' && v.toLowerCase().includes(q));
  const snav = $('#snav');
  if (!snav.querySelector('#s-q')) snav.innerHTML = `${Object.entries(KINDS).map(([k, K]) => `<a href="#scheda" data-jump="${k}">${K.label}<b data-cnt="${k}"></b></a>`).join('')}<label class="search">${ic('find')}<input id="s-q" type="search" placeholder="Filtra la scheda" aria-label="Filtra la scheda"></label>`;
  Object.keys(KINDS).forEach(k => { $(`[data-cnt=${k}]`, snav).textContent = projItems(p.id, k).length });
  $('#s-secs').innerHTML = Object.entries(KINDS).map(([k, K]) => {
    const its = projItems(p.id, k).filter(match);
    const list = k === 'parola' ? its.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'it')) : its;
    return `<section class="band ${K.field}" id="sec-${k}"><div class="wrap">
      <div class="sh"><div class="sh-band">${floral(K.tone)}</div><div class="sh-row"><h2 class="sh-t"><span class="ini" style="background-image:var(--blk-${K.ini});color:var(--ini-${K.ini})">${K.label.charAt(0)}</span>${K.label.slice(1)}</h2><span class="sh-n">${its.length}</span><p class="sh-s">${K.script}</p><span class="grow"></span><button class="btn" data-addk="${k}">${ic('plus')}${K.nuovo}</button></div></div>
      ${cards(k, list, q)}</div></section>`;
  }).join('');
}
function cards(k, its, q) {
  const K = KINDS[k];
  const add = (txt, sub) => `<button class="addcard" data-addk="${k}">+ ${txt}${sub ? `<small>${sub}</small>` : ''}</button>`;
  if (k === 'personaggio') return `<div class="cgrid">${its.map(i => { const c = i.color || 'pink'; return `<button class="ccard" data-item="${esc(i.id)}" style="--ccol:${P[c] || P.pink}"><span class="cport" style="background-image:var(--blk-${esc(c)});--ci:var(--ini-${esc(c)})">${i.img ? `<img src="${esc(imgSrc(i.img))}" alt="" loading="lazy">` : `<b>${esc((i.name || '?').charAt(0))}</b>`}</span><span class="cname">${esc(i.name || 'Senza nome')}</span><span class="crole">${esc([i.role, i.age].filter(Boolean).join(' · '))}</span><span class="cdesc">${esc(i.want || i.soul || i.look || '')}</span></button>` }).join('')}${q ? '' : add('Personaggio', 'ritratto, carattere, desideri')}</div>`;
  if (k === 'luogo') return `<div class="lgrid">${its.map(i => `<button class="lcard" data-item="${esc(i.id)}"><span class="lpic" style="--lp:var(--blk-${esc(i.color || 'green')})">${i.img ? `<img src="${esc(imgSrc(i.img))}" alt="" loading="lazy">` : ''}</span><span class="lb"><span class="lname">${esc(i.name || 'Senza nome')}</span><span class="ltype">${esc(i.type || '')}</span><span class="ldesc">${esc(i.desc || i.senses || '')}</span></span></button>`).join('')}${q ? '' : add('Luogo', 'descrizione, atmosfera, immagine')}</div>`;
  if (k === 'immagine') return `<div class="mood" id="moodzone">${its.filter(i => i.img).map(i => `<figure><button data-item="${esc(i.id)}" aria-label="${esc(i.name || 'Immagine')}"><img src="${esc(imgSrc(i.img))}" alt="${esc(i.name || '')}" loading="lazy"></button>${i.name ? `<figcaption>${esc(i.name)}</figcaption>` : ''}</figure>`).join('')}${q ? '' : `<button class="addcard drop" data-addimg="1">+ Aggiungi immagini<small>scegli dal dispositivo o trascinale qui</small></button>`}</div>`;
  if (k === 'parola') {
    if (!its.length) return q ? '<p class="none">Nessuna parola trovata.</p>' : `<div class="cgrid">${add('Parola', 'lessico, neologismi, nomi')}</div>`;
    const groups = {}; its.forEach(i => { const L = (i.name || '?').charAt(0).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); (groups[L] = groups[L] || []).push(i) });
    const cs = ['red', 'green', 'pink', 'mustard', 'orange', 'maroon', 'lilac'];
    return `<div class="gloss">${Object.entries(groups).map(([L, g], n) => `<div class="gl-l"><span class="ini" style="background-image:var(--blk-${cs[n % 7]});color:var(--ini-${cs[n % 7]})">${esc(L)}</span><dl>${g.map(i => `<div class="gl-it"><dt><button data-item="${esc(i.id)}">${esc(i.name || 'Senza nome')}</button><small>${esc(i.type || '')}</small></dt><dd>${esc(i.def || '')}${i.ex ? `<em>«${esc(i.ex)}»</em>` : ''}</dd></div>`).join('')}</dl></div>`).join('')}</div>${q ? '' : `<p style="margin:22px 0 0"><button class="btn" data-addk="parola">${ic('plus')}Aggiungi una parola</button></p>`}`;
  }
  return `<div class="ngrid">${its.map(i => `<button class="ncard" data-item="${esc(i.id)}" style="--nc:${NOTE_TINT[i.color] || NOTE_TINT.cream}"><b>${esc(i.name || 'Appunto')}</b><span>${esc(i.text || '')}</span></button>`).join('')}${q ? '' : add('Appunto', 'idee, dubbi, ricerche')}</div>`;
}
const schedaEl = $('#scheda');
schedaEl.addEventListener('click', e => {
  const t = e.target.closest('[data-item],[data-addk],[data-addimg],[data-jump],[data-pc],[data-sx]'); if (!t) return;
  if (t.dataset.sx) return t.dataset.sx === 'new' ? projectDlg() : go('archivio');
  if (t.dataset.jump) { e.preventDefault(); const s = $('#sec-' + t.dataset.jump); if (s) $('#v-scheda').scrollTo({ top: s.offsetTop - 56, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return }
  if (t.dataset.pc) { const p = curProject(); put('projects', { ...p, color: t.dataset.pc }, { quiet: true }); schedaKey = ''; renderScheda(); renderHeader(); return }
  if (t.dataset.item) { const it = S.items[t.dataset.item]; if (it) itemDlg(it.kind, it); return }
  if (t.dataset.addimg) return addImages();
  if (t.dataset.addk) itemDlg(t.dataset.addk);
});
schedaEl.addEventListener('input', e => {
  if (e.target.id === 's-q') { sq = e.target.value; renderSections(curProject()); return }
  const p = curProject(); if (!p) return;
  const map = { 'o-logline': 'logline', 'o-syn': 'syn', 'o-title': 'title', 'o-genre': 'genre', 'o-pov': 'pov', 'o-when': 'when', 'o-target': 'target', 'o-due': 'due' };
  const k = map[e.target.id]; if (!k) return;
  let v = e.target.value; if (k === 'target') v = +v || 0;
  if (k === 'title' && !v.trim()) return;
  put('projects', { ...p, [k]: v }, { quiet: true });
  patchOverview(S.projects[p.id]); if (k === 'title') renderHeader();
});
schedaEl.addEventListener('dragover', e => { const z = e.target.closest('#sec-immagine'); if (z && e.dataTransfer && [...e.dataTransfer.types].includes('Files')) { e.preventDefault(); z.classList.add('dragover') } });
schedaEl.addEventListener('dragleave', e => { const z = e.target.closest('#sec-immagine'); if (z && !z.contains(e.relatedTarget)) z.classList.remove('dragover') });
schedaEl.addEventListener('drop', e => { const z = e.target.closest('#sec-immagine'); if (!z) return; e.preventDefault(); z.classList.remove('dragover'); const fs = [...e.dataTransfer.files].filter(f => f.type.startsWith('image/')); if (fs.length) addImages(fs) });

/* immagini */
async function shrink(file, max, q) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  let bmp; try { bmp = await createImageBitmap(file) } catch { return file }
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  if (s === 1 && file.size < 1.2e6) return file;
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(b => r(b || file), 'image/webp', q));
}
const toDataURL = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b) });
async function storeImage(file) {
  if (mode === 'cloud') {
    if (!assets) throw new Error('noassets');
    const blob = await shrink(file, 1800, .86);
    const r = await assets.upload(blob);
    return r.id;
  }
  return toDataURL(await shrink(file, 760, .72));
}
function pickFiles(multi) { return new Promise(res => { const f = $('#f-img'); f.multiple = !!multi; f.value = ''; f.onchange = () => res([...f.files]); f.oncancel = () => res([]); f.click() }) }
async function addImages(files) {
  const p = curProject(); if (!p) return;
  files = files || await pickFiles(true); if (!files.length) return;
  if (mode === 'cloud' && !assets) return toast('Il caricamento di immagini non è disponibile in questa visualizzazione.');
  toast(`Carico ${files.length} ${files.length === 1 ? 'immagine' : 'immagini'}…`);
  let n = 0, order = projItems(p.id, 'immagine').reduce((m, x) => Math.max(m, x.order || 0), 0);
  for (const f of files) {
    try { const img = await storeImage(f); put('items', { id: 'i' + nid(), project: p.id, kind: 'immagine', name: f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '), img, order: order += 10, created: now() }, { quiet: true }); n++ }
    catch (e) { toast(e && e.code === 'unsupported_type' ? e.message : `Non riesco a caricare ${f.name}`) }
  }
  touch('items'); if (n) toast(`${n} ${n === 1 ? 'immagine aggiunta' : 'immagini aggiunte'}`);
}
function itemDlg(kind, it) {
  const K = KINDS[kind], isNew = !it, p = curProject();
  if (!p && isNew) return;
  const rec = it ? { ...it } : { id: 'i' + nid(), project: p.id, kind, created: now(), color: kind === 'personaggio' ? 'pink' : kind === 'appunto' ? 'cream' : kind === 'luogo' ? 'green' : '', order: projItems(p.id, kind).reduce((m, x) => Math.max(m, x.order || 0), 0) + 10 };
  let img = rec.img || '', busy = false;
  const fields = K.fields.map(([k, l, t, opts]) => t === 'a' ? `<label class="fl">${l}<textarea data-f="${k}" rows="${k === 'text' ? 8 : 3}">${esc(rec[k] || '')}</textarea></label>` : t === 's' ? `<label class="fl">${l}<select data-f="${k}">${opts.map(o => `<option${rec[k] === o ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select></label>` : `<label class="fl">${l}<input data-f="${k}" value="${esc(rec[k] || '')}"></label>`).join('');
  const hasColor = kind === 'personaggio' || kind === 'appunto' || kind === 'luogo';
  const colors = hasColor ? `<fieldset class="fl"><legend>Colore</legend><div class="ov-colors" id="it-col">${COLORS.map(c => `<button type="button" class="swb" data-c="${c}" aria-label="${CNAME[c]}" aria-pressed="${rec.color === c}" style="background-image:var(--blk-${c})"></button>`).join('')}</div></fieldset>` : '';
  const pv = () => img ? `<img src="${esc(imgSrc(img))}" alt="">` : kind === 'personaggio' ? esc((rec.name || '?').charAt(0)) : '';
  const imgBox = K.img ? `<div class="dimg"><div class="pv${K.wide ? ' wide' : ''}" id="it-pv" style="background-image:var(--blk-${esc(rec.color || K.ini)});color:var(--ini-${esc(rec.color || K.ini)})">${pv()}</div><div class="row"><button type="button" class="btn" id="it-img">${ic('img')}${img ? 'Cambia' : 'Scegli immagine'}</button>${img ? '<button type="button" class="btn ghost" id="it-noimg">Togli</button>' : ''}</div><p id="it-imgmsg">${mode === 'cloud' && !assets ? 'Il caricamento di immagini non è disponibile in questa visualizzazione.' : 'JPG, PNG o WebP. Le immagini grandi vengono ridotte.'}</p></div>` : '';
  openDlg({
    kick: K.one, title: isNew ? K.nuovo : (rec.name || K.one),
    body: `<form class="dform${K.img ? '' : ' noimg'}" id="itf">${imgBox}<div>${fields}${colors}</div></form>`,
    onOpen: d => {
      setTimeout(() => { const f = $('[data-f=name]', d); if (f && isNew) f.focus() }, 40);
      d.addEventListener('click', async e => {
        const c = e.target.closest('#it-col [data-c]');
        if (c) { $$('#it-col [data-c]', d).forEach(x => x.setAttribute('aria-pressed', x === c)); rec.color = c.dataset.c; const pvEl = $('#it-pv', d); if (pvEl) { pvEl.style.backgroundImage = `var(--blk-${c.dataset.c})`; pvEl.style.color = `var(--ini-${c.dataset.c})` } return }
        if (e.target.closest('#it-noimg')) { img = ''; $('#it-pv', d).innerHTML = pv(); e.target.closest('#it-noimg').remove(); return }
        if (e.target.closest('#it-img')) {
          const [f] = await pickFiles(false); if (!f) return;
          busy = true; $('#it-imgmsg', d).textContent = 'Carico…';
          try { img = await storeImage(f); $('#it-pv', d).innerHTML = pv(); $('#it-imgmsg', d).textContent = 'Immagine pronta.' }
          catch (err) { $('#it-imgmsg', d).textContent = err && err.code === 'unsupported_type' ? err.message : 'Caricamento non riuscito.' }
          busy = false;
        }
      });
    },
    actions: [
      ...(isNew ? [] : [{ label: 'Elimina', danger: true, act: async () => { if (await ask(`Eliminare «${rec.name || K.one}»?`, 'La voce sparisce dalla scheda su tutti i dispositivi.')) { drop('items', rec.id); toast('Eliminato') } } },
        { label: 'Metti sulla mappa', act: d => { save(d); addToMap({ t: 'item', id: rec.id }) } }]),
      { label: 'Annulla' },
      { label: 'Salva', primary: true, act: d => { if (busy) { toast('Aspetta che l\'immagine finisca di caricarsi'); return false } if (kind === 'immagine' && !img) { toast('Scegli prima un\'immagine'); return false } save(d) } }
    ]
  });
  function save(d) {
    $$('[data-f]', d).forEach(el => { rec[el.dataset.f] = el.value.trim() });
    rec.img = img;
    put('items', rec);
    if (UI.view === 'manoscritto') { inspKey = ''; renderInspector() }
  }
}

/* ================= mappa ================= */
const mwrap = $('#mwrap'), mworld = $('#mworld'), mnodes = $('#mnodes'), medg = $('#medg');
let selN = null, selE = null, mdrag = null, editing = null, tmpLine = '', mpend = false;
const undoS = [], redoS = [];
const pointers = new Map();
const curMap = () => { const m = S.maps[UI.map]; return m && m.project === UI.project ? m : null };
const view = () => { const v = UI.mv[UI.map]; if (v) return v; const r = mwrap.getBoundingClientRect(); return (UI.mv[UI.map] = { x: (r.width || 800) / 2, y: (r.height || 600) / 2, z: 1 }) };
function applyView() {
  const v = view();
  mworld.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.z})`;
  const big = 120 * v.z, sm = 12 * v.z;
  mwrap.style.backgroundSize = `${big}px ${big}px,${big}px ${big}px,${sm}px ${sm}px,${sm}px ${sm}px`;
  mwrap.style.backgroundPosition = `${v.x}px ${v.y}px`;
  $('#m-zoom').textContent = Math.round(v.z * 100) + '%';
}
let mvT = 0; const saveView = () => { clearTimeout(mvT); mvT = setTimeout(saveUI, 400) };
$('#mb-colors').innerHTML = COLORS.map(c => `<button class="sw" data-mc="${c}" aria-label="Colore ${CNAME[c]}" title="${CNAME[c]}" style="background-image:var(--blk-${c})"></button>`).join('');
function renderMap() {
  const p = curProject();
  $('#m-lock').innerHTML = `<span class="ini" style="background-image:var(--blk-pink);color:var(--ini-pink)">M</span><div><p>Mappa delle idee<span class="scr">di</span></p><h1>${esc(p ? p.title : 'nessun progetto')}</h1></div>`;
  const maps = p ? projMaps(p.id) : [];
  if (p && (!S.maps[UI.map] || S.maps[UI.map].project !== p.id)) UI.map = (maps[0] || {}).id || null;
  $('#m-sel').innerHTML = maps.map(m => `<option value="${esc(m.id)}"${m.id === UI.map ? ' selected' : ''}>${esc(m.title || 'Mappa')}</option>`).join('') || '<option>Nessuna mappa</option>';
  $('#m-sel').disabled = !maps.length; $('#m-ren').disabled = $('#m-del').disabled = !maps.length; $('#m-new').disabled = !p;
  const m = curMap(), em = $('#m-empty');
  $('#mbar').hidden = !m;
  if (!m) {
    mnodes.innerHTML = ''; medg.innerHTML = ''; em.hidden = false;
    em.innerHTML = p ? `<div><h2>Un foglio a quadretti</h2><p>Metti al centro il cuore della storia e lascia che le idee si ramifichino: personaggi, luoghi, domande, svolte.</p><button class="btn pri" data-me="new">${ic('star', 'fill')}Crea la mappa di «${esc(p.title)}»</button></div>`
      : `<div><h2>Nessun progetto aperto</h2><p>Scegli un progetto per disegnarne la mappa.</p><button class="btn pri" data-me="arch">Vai all'archivio</button></div>`;
    return;
  }
  em.hidden = true;
  if (mdrag || editing) { mpend = true; return }
  mpend = false;
  mnodes.innerHTML = m.nodes.map(nodeHTML).join('');
  drawEdges();
  if (!UI.mv[UI.map] && m.nodes.length > 1 && mwrap.getBoundingClientRect().width > 0) fitMap(); else applyView();
  markSel();
}
function linkInfo(l) {
  if (!l) return null;
  if (l.t === 'doc') { const d = S.docs[l.id]; return d ? { label: KINDS_DOC[d.kind] || 'Documento', icon: 'book' } : null }
  const it = S.items[l.id]; if (!it) return null;
  return { label: KINDS[it.kind].one, icon: { personaggio: 'user', luogo: 'pin', parola: 'word', appunto: 'note', immagine: 'img' }[it.kind], img: it.img };
}
function nodeHTML(n) {
  const c = n.c || 'cream', li = linkInfo(n.l), s = n.s || 'blocco';
  const star = s === 'stella' ? `<svg class="shape" viewBox="0 0 236 236" aria-hidden="true"><polygon points="${starPts(118, 118, 116, 50)}" fill="${P[c]}" stroke="${dark(P[c], .35)}" stroke-width="2"/><polygon points="${starPts(118, 118, 100, 43)}" fill="none" stroke="${inkFor(c)}" stroke-opacity=".5" stroke-width="1.5" stroke-dasharray="5 4"/></svg>` : '';
  return `<div class="node s-${s}${n.id === selN ? ' sel' : ''}" data-id="${esc(n.id)}" style="left:${n.x}px;top:${n.y}px;--nc:${P[c]};--nk:${s === 'nota' ? '#2B0B10' : inkFor(c)}">${star}${li && li.img && s !== 'stella' ? `<img class="nimg" src="${esc(imgSrc(li.img))}" alt="" draggable="false">` : ''}<span class="nt">${esc(n.t || '')}</span>${li ? `<button class="nl" data-nl="${esc(n.id)}" title="Apri">${ic(li.icon)}${esc(li.label)}</button>` : ''}<span class="knob" title="Trascina per collegare" aria-hidden="true"></span></div>`;
}
function edgePath(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  if (Math.abs(dx) > Math.abs(dy)) return `M${a.x} ${a.y}C${a.x + dx / 2} ${a.y},${b.x - dx / 2} ${b.y},${b.x} ${b.y}`;
  return `M${a.x} ${a.y}C${a.x} ${a.y + dy / 2},${b.x} ${b.y - dy / 2},${b.x} ${b.y}`;
}
function drawEdges() {
  const m = curMap(); if (!m) return;
  const N = {}; m.nodes.forEach(n => N[n.id] = n);
  medg.innerHTML = m.edges.map(e => { const a = N[e.a], b = N[e.b]; if (!a || !b) return ''; const d = edgePath(a, b); return `<g class="edge${selE === e.id ? ' sel' : ''}" data-e="${esc(e.id)}"><path class="hit" d="${d}"/><path class="ln" d="${d}"/></g>` }).join('') + (tmpLine ? `<path class="tmp" d="${tmpLine}"/>` : '');
}
function markSel() { $$('.node', mnodes).forEach(el => el.classList.toggle('sel', el.dataset.id === selN)) }
const snap = () => { const m = curMap(); return m ? JSON.stringify({ nodes: m.nodes, edges: m.edges }) : null };
function pushUndo(s) { if (!s) return; undoS.push(s); if (undoS.length > 60) undoS.shift(); redoS.length = 0 }
function commitMap() { const m = curMap(); if (m) put('maps', m, { quiet: true, delay: 600 }) }
function mapUndo(redo) {
  const m = curMap(); if (!m) return;
  const from = redo ? redoS : undoS, to = redo ? undoS : redoS;
  const s = from.pop(); if (!s) return;
  to.push(snap()); const o = JSON.parse(s); m.nodes = o.nodes; m.edges = o.edges;
  selN = selE = null; commitMap(); renderMap();
}
const toWorld = (cx, cy) => { const r = mwrap.getBoundingClientRect(), v = view(); return { x: (cx - r.left - v.x) / v.z, y: (cy - r.top - v.y) / v.z } };
function addNode(x, y, o = {}) {
  const m = curMap(); if (!m) return null;
  pushUndo(snap());
  const n = { id: 'n' + nid(), x: Math.round(x), y: Math.round(y), t: o.t ?? '', c: o.c || COLORS[m.nodes.length % 7], s: o.s || 'blocco', ...(o.l ? { l: o.l } : {}) };
  m.nodes.push(n);
  if (o.from) m.edges.push({ id: 'e' + nid(), a: o.from, b: n.id });
  selN = n.id; selE = null; commitMap(); renderMap();
  return n;
}
function startEdit(id) {
  const el = $(`.node[data-id="${CSS.escape(id)}"] .nt`, mnodes); if (!el) return;
  editing = id;
  try { el.contentEditable = 'plaintext-only' } catch { el.contentEditable = 'true' }
  if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true';
  el.focus();
  const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  const pre = snap();
  const done = cancel => {
    el.removeEventListener('blur', onBlur); el.removeEventListener('keydown', onKey);
    el.removeAttribute('contenteditable'); editing = null;
    const m = curMap(), n = m && m.nodes.find(x => x.id === id);
    if (n && !cancel) { const t = el.innerText.replace(/\n+$/, '').trim(); if (t !== n.t) { pushUndo(pre); n.t = t; commitMap() } }
    renderMap(); mwrap.focus({ preventScroll: true });
  };
  const onBlur = () => done(false);
  const onKey = e => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); el.blur() } else if (e.key === 'Escape') { e.preventDefault(); el.removeEventListener('blur', onBlur); done(true) } };
  el.addEventListener('blur', onBlur); el.addEventListener('keydown', onKey);
}
function deleteSel() {
  const m = curMap(); if (!m) return;
  if (selN) { pushUndo(snap()); m.nodes = m.nodes.filter(n => n.id !== selN); m.edges = m.edges.filter(e => e.a !== selN && e.b !== selN); selN = null; commitMap(); renderMap() }
  else if (selE) { pushUndo(snap()); m.edges = m.edges.filter(e => e.id !== selE); selE = null; commitMap(); renderMap() }
}
function zoomAt(cx, cy, f) {
  const v = view(), r = mwrap.getBoundingClientRect(), z = clamp(v.z * f, .25, 2.5), px = cx - r.left, py = cy - r.top;
  v.x = px - (px - v.x) * z / v.z; v.y = py - (py - v.y) * z / v.z; v.z = z; applyView(); saveView();
}
function fitMap() {
  const m = curMap(); if (!m || !m.nodes.length) return;
  const xs = m.nodes.map(n => n.x), ys = m.nodes.map(n => n.y), r = mwrap.getBoundingClientRect();
  const x0 = Math.min(...xs) - 150, x1 = Math.max(...xs) + 150, y0 = Math.min(...ys) - 130, y1 = Math.max(...ys) + 130;
  const z = clamp(Math.min(r.width / (x1 - x0), (r.height - 70) / (y1 - y0)), .2, 1.3);
  const v = view(); v.z = z; v.x = r.width / 2 - (x0 + x1) / 2 * z; v.y = (r.height + 50) / 2 - (y0 + y1) / 2 * z; applyView(); saveView();
}
mwrap.addEventListener('pointerdown', e => {
  if (e.target.closest('.mbar,.m-empty,.nl')) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  const m = curMap(); if (!m) return;
  if (editing) { const ed2 = e.target.closest('.node'); if (ed2 && ed2.dataset.id === editing) return; document.activeElement.blur(); return }
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; mdrag = { type: 'pinch', d0: Math.hypot(a.x - b.x, a.y - b.y), z0: view().z }; return }
  const knob = e.target.closest('.knob'), node = e.target.closest('.node'), edge = e.target.closest('.edge');
  if (knob && node) { mdrag = { type: 'link', from: node.dataset.id }; e.preventDefault(); return }
  if (node) { const n = m.nodes.find(x => x.id === node.dataset.id); selN = n.id; selE = null; markSel(); drawEdges(); mdrag = { type: 'node', n, el: node, sx: e.clientX, sy: e.clientY, ox: n.x, oy: n.y, moved: false, pre: snap() }; return }
  if (edge) { selE = edge.dataset.e; selN = null; markSel(); drawEdges(); return }
  selN = selE = null; markSel(); drawEdges();
  const v = view(); mdrag = { type: 'pan', sx: e.clientX, sy: e.clientY, ox: v.x, oy: v.y }; mwrap.classList.add('panning');
});
window.addEventListener('pointermove', e => {
  if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (!mdrag) return;
  if (mdrag.type === 'pinch') { if (pointers.size < 2) return; const [a, b] = [...pointers.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, (mdrag.z0 * d / mdrag.d0) / view().z); return }
  if (mdrag.type === 'pan') { const v = view(); v.x = mdrag.ox + e.clientX - mdrag.sx; v.y = mdrag.oy + e.clientY - mdrag.sy; applyView(); return }
  if (mdrag.type === 'node') {
    const z = view().z, dx = (e.clientX - mdrag.sx) / z, dy = (e.clientY - mdrag.sy) / z;
    if (!mdrag.moved && Math.hypot(dx, dy) < 3) return;
    mdrag.moved = true; mdrag.n.x = Math.round(mdrag.ox + dx); mdrag.n.y = Math.round(mdrag.oy + dy);
    mdrag.el.style.left = mdrag.n.x + 'px'; mdrag.el.style.top = mdrag.n.y + 'px'; drawEdges(); return;
  }
  if (mdrag.type === 'link') { const m = curMap(), a = m.nodes.find(n => n.id === mdrag.from), w = toWorld(e.clientX, e.clientY); tmpLine = edgePath(a, w); drawEdges() }
});
function endDrag(e) {
  pointers.delete(e.pointerId);
  const d = mdrag; if (!d) return;
  if (d.type === 'pinch') { if (pointers.size < 2) mdrag = null; saveView(); return }
  mdrag = null; mwrap.classList.remove('panning');
  if (d.type === 'pan') saveView();
  else if (d.type === 'node' && d.moved) { pushUndo(d.pre); commitMap() }
  else if (d.type === 'link') {
    tmpLine = '';
    const m = curMap(), tgt = document.elementFromPoint(e.clientX, e.clientY), tn = tgt && tgt.closest && tgt.closest('.node');
    if (tn && tn.dataset.id !== d.from) {
      if (!m.edges.some(x => (x.a === d.from && x.b === tn.dataset.id) || (x.b === d.from && x.a === tn.dataset.id))) { pushUndo(snap()); m.edges.push({ id: 'e' + nid(), a: d.from, b: tn.dataset.id }); commitMap() }
      drawEdges();
    } else if (!tn) { const w = toWorld(e.clientX, e.clientY), from = m.nodes.find(n => n.id === d.from); const n = addNode(w.x, w.y, { from: d.from, c: from.c }); if (n) setTimeout(() => startEdit(n.id), 20) }
    else drawEdges();
  }
  if (mpend) renderMap();
}
window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', endDrag);
mwrap.addEventListener('dblclick', e => {
  const m = curMap(); if (!m || e.target.closest('.mbar,.m-empty')) return;
  const node = e.target.closest('.node');
  if (node) { if (!e.target.closest('.nl')) startEdit(node.dataset.id); return }
  const w = toWorld(e.clientX, e.clientY); const n = addNode(w.x, w.y, { s: 'blocco' }); if (n) setTimeout(() => startEdit(n.id), 20);
});
mwrap.addEventListener('wheel', e => {
  if (!curMap()) return; e.preventDefault();
  if (e.ctrlKey || e.metaKey) zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * .01));
  else { const v = view(); v.x -= e.deltaX; v.y -= e.deltaY; applyView(); saveView() }
}, { passive: false });
mwrap.addEventListener('click', e => {
  const nl = e.target.closest('[data-nl]'); if (nl) { const m = curMap(), n = m.nodes.find(x => x.id === nl.dataset.nl); if (!n || !n.l) return; if (n.l.t === 'doc') openDocAnywhere(n.l.id); else { const it = S.items[n.l.id]; if (it) itemDlg(it.kind, it) } return }
  const me = e.target.closest('[data-me]'); if (me) { if (me.dataset.me === 'arch') go('archivio'); else newMap(); return }
  const mc = e.target.closest('[data-mc]'); if (mc) { const m = curMap(), n = m && m.nodes.find(x => x.id === selN); if (n) { pushUndo(snap()); n.c = mc.dataset.mc; commitMap(); renderMap() } else toast('Seleziona prima un\'idea'); return }
  const sh = e.target.closest('[data-shape]'); if (sh) { const m = curMap(), n = m && m.nodes.find(x => x.id === selN); if (n) { pushUndo(snap()); n.s = sh.dataset.shape; commitMap(); renderMap() } else toast('Seleziona prima un\'idea'); return }
});
mwrap.addEventListener('keydown', e => {
  if (editing || UI.view !== 'mappa') return;
  const m = curMap(); if (!m) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); mapUndo(e.shiftKey); return }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); mapUndo(true); return }
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSel(); return }
  const sel = m.nodes.find(n => n.id === selN);
  if (e.key === 'Tab' && sel) {
    e.preventDefault();
    const kids = m.edges.filter(x => x.a === sel.id).length;
    const n = addNode(sel.x + (sel.x >= 0 ? 260 : -260), sel.y + (kids % 2 ? 1 : -1) * Math.ceil(kids / 2) * 100, { from: sel.id, c: sel.c }); if (n) setTimeout(() => startEdit(n.id), 20);
  } else if (e.key === 'Enter' && sel) {
    e.preventDefault();
    const par = m.edges.find(x => x.b === sel.id);
    const n = addNode(sel.x, sel.y + 110, { from: par ? par.a : sel.id, c: sel.c }); if (n) setTimeout(() => startEdit(n.id), 20);
  } else if (e.key === 'F2' && sel) { e.preventDefault(); startEdit(sel.id) }
});
$('#mb-add').onclick = () => { const r = mwrap.getBoundingClientRect(), w = toWorld(r.left + r.width / 2 + (Math.random() * 120 - 60), r.top + r.height / 2 + (Math.random() * 100 - 50)); const n = addNode(w.x, w.y); if (n) setTimeout(() => startEdit(n.id), 20) };
$('#mb-del').onclick = deleteSel;
$('#mb-undo').onclick = () => mapUndo(false); $('#mb-redo').onclick = () => mapUndo(true);
$('#mb-zin').onclick = () => { const r = mwrap.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1.2) };
$('#mb-zout').onclick = () => { const r = mwrap.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1 / 1.2) };
$('#mb-fit').onclick = fitMap;
$('#mb-from').onclick = e => {
  const p = curProject(); if (!p) return;
  const its = projItems(p.id).filter(i => ['personaggio', 'luogo', 'parola', 'appunto'].includes(i.kind)), docs = projDocs(p.id);
  const groups = [['personaggio', 'Personaggi'], ['luogo', 'Luoghi'], ['parola', 'Parole'], ['appunto', 'Appunti']];
  const items = [];
  groups.forEach(([k, l]) => { const g = its.filter(i => i.kind === k); if (g.length) { items.push({ head: l }); g.forEach(i => items.push({ label: i.name || 'Senza nome', sw: i.color || KINDS[k].ini, act: () => addToMap({ t: 'item', id: i.id }) })) } });
  if (docs.length) { items.push({ head: 'Manoscritto' }); docs.forEach(d => items.push({ label: d.title || 'Senza titolo', icon: 'book', act: () => addToMap({ t: 'doc', id: d.id }) })) }
  menu(e.currentTarget, items.length ? items : [{ head: 'La scheda è vuota' }, { label: 'Vai alla scheda progetto', icon: 'card', act: () => go('scheda') }]);
};
function addToMap(l) {
  const p = curProject(); if (!p) return;
  if (!curMap()) { newMap(true) }
  if (UI.view !== 'mappa') go('mappa');
  setTimeout(() => {
    const m = curMap(); if (!m) return;
    const name = l.t === 'doc' ? (S.docs[l.id] || {}).title : (S.items[l.id] || {}).name;
    const color = l.t === 'doc' ? 'cream' : (S.items[l.id] || {}).color || KINDS[(S.items[l.id] || {}).kind || 'personaggio'].ini;
    const kind = l.t === 'item' && S.items[l.id] && S.items[l.id].kind;
    const r = mwrap.getBoundingClientRect(), w = toWorld(r.left + r.width / 2 + (Math.random() * 200 - 100), r.top + r.height / 2 + (Math.random() * 160 - 80));
    addNode(w.x, w.y, { t: name || '', l, c: color, s: kind === 'appunto' ? 'nota' : kind === 'luogo' ? 'ovale' : 'blocco' });
    toast('Aggiunto alla mappa');
  }, 60);
}
function newMap(silent) {
  const p = curProject(); if (!p) return;
  const first = !projMaps(p.id).length;
  const make = title => { const m = { id: 'm' + nid(), project: p.id, title, created: now(), nodes: [{ id: 'n' + nid(), x: 0, y: 0, t: first ? p.title : title, c: p.color || 'red', s: 'stella' }], edges: [] }; put('maps', m); UI.map = m.id; saveUI(); undoS.length = redoS.length = 0; selN = selE = null; renderMap(); setTimeout(fitMap, 30); return m };
  if (silent || first) return make(first ? 'Mappa principale' : 'Nuova mappa');
  openDlg({ kick: 'Mappa', title: 'Nuova mappa', body: `<label class="fl">Nome<input id="mn-t" placeholder="Per esempio: trama del secondo atto"></label>`, onOpen: d => setTimeout(() => $('#mn-t', d).focus(), 30),
    actions: [{ label: 'Annulla' }, { label: 'Crea', primary: true, act: d => { make($('#mn-t', d).value.trim() || 'Nuova mappa') } }] });
}
$('#m-new').onclick = () => newMap();
$('#m-sel').onchange = e => { UI.map = e.target.value; saveUI(); undoS.length = redoS.length = 0; selN = selE = null; renderMap() };
$('#m-ren').onclick = () => { const m = curMap(); if (!m) return; openDlg({ kick: 'Mappa', title: 'Rinomina', body: `<label class="fl">Nome<input id="mr-t" value="${esc(m.title)}"></label>`, actions: [{ label: 'Annulla' }, { label: 'Salva', primary: true, act: d => { const t = $('#mr-t', d).value.trim(); if (t) { m.title = t; put('maps', m) } } }] }) };
$('#m-del').onclick = async () => { const m = curMap(); if (!m) return; if (!await ask(`Eliminare «${m.title}»?`, `${m.nodes.length} idee e ${m.edges.length} collegamenti spariranno su tutti i dispositivi.`)) return; drop('maps', m.id); UI.map = null; renderMap() };
new ResizeObserver(() => { if (UI.view === 'mappa' && curMap()) applyView() }).observe(mwrap);

/* ================= dialoghi e menu ================= */
let dlgClose = null;
function openDlg({ kick, title, body, actions = [], onOpen, onClose, wide }) {
  const d = $('#dlg');
  if (d.open) { const c = dlgClose; dlgClose = null; d.close(); c && c() }
  d.style.width = wide ? 'min(980px,96vw)' : '';
  d.innerHTML = `<div class="dl-in"><header class="dl-h"><div><p class="dl-k"><i class="orn"></i>${esc(kick || '')}</p><h2 class="dl-t" id="dl-title">${esc(title)}</h2></div><button class="ib dl-x" data-x aria-label="Chiudi">${ic('x')}</button></header><div class="dl-b">${body}</div><footer class="dl-f">${actions.map((a, i) => `<button type="button" class="btn${a.primary ? ' pri' : ''}${a.danger ? ' dang' : ''}" data-a="${i}">${esc(a.label)}</button>`).join('')}</footer></div>`;
  dlgClose = onClose || null;
  d.onclick = async e => {
    if (e.target === d || e.target.closest('[data-x]')) return closeDlg();
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = actions[+b.dataset.a];
    if (a.act) { const r = await a.act(d); if (r === false) return }
    closeDlg(true);
  };
  const f = $('form', d); if (f) f.onsubmit = e => { e.preventDefault(); const pri = actions.findIndex(a => a.primary); if (pri > -1) $(`[data-a="${pri}"]`, d).click() };
  d.showModal();
  onOpen && onOpen(d);
}
function closeDlg(done) { const d = $('#dlg'); const c = dlgClose; dlgClose = null; if (d.open) d.close(); if (c && !done) c() }
$('#dlg').addEventListener('cancel', e => { e.preventDefault(); closeDlg() });
function ask(title, text, ok = 'Elimina') {
  return new Promise(res => openDlg({ kick: 'Conferma', title, body: `<p class="dl-p">${esc(text)}</p>`, onClose: () => res(false), actions: [{ label: 'Annulla', act: () => res(false) }, { label: ok, danger: ok === 'Elimina', primary: ok !== 'Elimina', act: () => res(true) }] }));
}
function choose(title, text, opts) {
  return new Promise(res => openDlg({ kick: 'Importa', title, body: `<p class="dl-p">${esc(text)}</p>`, onClose: () => res(-1), actions: [{ label: 'Annulla', act: () => res(-1) }, ...opts.map((o, i) => ({ label: o, primary: i === 0, act: () => res(i) }))] }));
}
function menu(anchor, items) {
  const m = $('#menu');
  m.innerHTML = items.map((it, i) => it.sep ? '<hr>' : it.head ? `<p class="mh">${esc(it.head)}</p>` : `<button role="menuitem" data-i="${i}" class="${it.danger ? 'dang' : ''}"${it.on ? ' aria-checked="true"' : ''}>${it.sw ? `<i class="sw" style="background-image:var(--blk-${esc(it.sw)})"></i>` : ''}${it.swc ? `<i class="sw" style="background:${esc(it.swc)}"></i>` : ''}${it.icon ? ic(it.icon) : ''}<span>${esc(it.label)}</span></button>`).join('');
  m.hidden = false;
  const r = anchor.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight;
  m.style.left = clamp(r.left, 8, innerWidth - w - 8) + 'px';
  m.style.top = (r.bottom + h + 8 > innerHeight && r.top - h - 6 > 0 ? r.top - h - 6 : Math.min(r.bottom + 6, innerHeight - h - 8)) + 'px';
  m.onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; closeMenu(); const it = items[+b.dataset.i]; it.act && it.act() };
  const f = $('button', m); f && f.focus({ preventScroll: true });
  setTimeout(() => document.addEventListener('pointerdown', outside, true), 0);
}
function outside(e) { if (!e.target.closest('#menu')) closeMenu() }
function closeMenu() { $('#menu').hidden = true; document.removeEventListener('pointerdown', outside, true) }

/* ================= tastiera globale ================= */
document.addEventListener('keydown', e => {
  const mod = e.ctrlKey || e.metaKey;
  if (e.key === 'Escape') { if (!$('#menu').hidden) return closeMenu(); if (document.body.classList.contains('focus')) return toggleFocus(false); if (!$('#findbar').hidden) return closeFind() }
  if (!$('#menu').hidden && /Arrow(Up|Down)/.test(e.key)) { const bs = $$('#menu button'), i = bs.indexOf(document.activeElement); bs[(i + (e.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length].focus(); e.preventDefault(); return }
  if (UI.view === 'manoscritto' && mod && !e.altKey) {
    const k = e.key.toLowerCase();
    if (k === 's') { e.preventDefault(); saveEditor(); toast(mode === 'cloud' ? 'Salvato e sincronizzato' : 'Salvato su questo dispositivo') }
    else if (k === 'f') { e.preventDefault(); openFind() }
    else if (k === 'y' && document.activeElement === ed) { e.preventDefault(); document.execCommand('redo') }
  }
});
addEventListener('pagehide', () => { saveEditor(); flushAll() });
addEventListener('resize', () => { if (UI.view === 'manoscritto' && innerWidth > 1180) $('#v-manoscritto').classList.toggle('insp-on', !!UI.insp) });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); if (cur.doc) renderPageHead() });
new MutationObserver(() => { applyTheme(); if (cur.doc) renderPageHead() }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
$('#sp-local').onclick = () => { abandoned = true; clearTimeout(bootT); goLocal() };

/* ================= progetto d'esempio ================= */
function createSample() {
  const due = new Date(); due.setMonth(due.getMonth() + 6);
  const p = newProjectRec({ title: 'La casa delle chiavi', genre: 'Romanzo gotico', color: 'red', sample: true, target: 80000, due: localISO(due),
    logline: 'Quando eredita la villa della prozia sulle colline di Fiesole, una restauratrice di tessuti trova trecentododici chiavi e soltanto quarantuno porte.',
    syn: 'Livia Sarti, restauratrice di tessuti a Firenze, eredita Villa Brandi dalla prozia Ada, che non ha mai conosciuto. Con la casa arrivano un custode reticente, Ottavio, e trecentododici chiavi catalogate con cura. Aprendo le stanze una alla volta, Livia ricostruisce la vita di Ada e la scomparsa di sua madre, fino alla chiave numero centoventi, che non apre nessuna porta.',
    pov: 'Terza persona, vicina a Livia', when: 'Fiesole, da novembre ad aprile' });
  put('projects', p, { quiet: true });
  const id = () => 'i' + nid();
  const ch = [
    { title: "L'eredità", kind: 'capitolo', status: 'revisione', syn: 'Livia riceve la lettera del notaio e arriva a Villa Brandi. Ottavio le consegna le chiavi.', html: `<p>La lettera del notaio arrivò un martedì di novembre, insieme alla pioggia. Livia la lesse in piedi, davanti alla finestra del laboratorio, con le dita ancora sporche di amido e un filo di seta rossa arrotolato intorno al polso.</p><p>«Villa Brandi, Fiesole. Con tutto il suo contenuto.» La prozia Ada era morta a novantasei anni senza mai averla invitata, e adesso le lasciava una casa che Livia conosceva soltanto da una fotografia sbiadita: una facciata ocra, sei finestre, un cipresso storto come un punto interrogativo.</p><p>Il custode la aspettava al cancello. Si chiamava Ottavio, aveva le mani grandi e un mazzo di chiavi così pesante che il cappotto gli pendeva da un lato.</p><p>«Sono trecentododici» disse, prima ancora di salutarla. «La signora le contava ogni domenica.»</p><p>«E le porte?»</p><p>Ottavio sorrise come si sorride a una domanda sbagliata. «Le porte sono quarantuno.»</p><hr class="orn"><p>Quella notte Livia dormì nella stanza azzurra, sotto una trapunta cucita a stelle: rosse, verdi, rosa, senape, ognuna chiusa nel suo quadrato come un segreto ben custodito. Prima di spegnere la luce le contò. Erano trecentododici anche quelle.</p>` },
    { title: 'Trecento chiavi', kind: 'capitolo', status: 'bozza', syn: 'Livia cataloga le chiavi. Scopre i cartellini scritti a mano.', html: `<p>Al mattino la cucina profumava di cenere e di mele. Livia rovesciò le chiavi sul tavolo di marmo e cominciò a dividerle: ferro, ottone, bronzo; ingegni semplici, ingegni a croce, ingegni a stella.</p><p>Alcune avevano un cartellino legato con lo spago. <i>Giardino d'inverno. Cassapanca del 1911. Non aprire prima di aprile.</i> Altre niente, solo un numero inciso a mano sull'anello.</p><p>Ottavio entrò senza bussare, guardò il tavolo e si tolse il berretto.</p><p>«La numero centoventi» disse. «Quella non apre niente. La signora diceva che apre <i>qualcuno</i>.»</p>` },
    { title: 'Il cartellino di aprile', kind: 'scena', status: 'idea', syn: 'Livia riconosce sul cartellino la calligrafia di sua madre.', html: '<p>Livia gira il cartellino. Sul retro, a matita, una calligrafia che conosce: quella delle liste della spesa attaccate al frigorifero, quando aveva nove anni.</p>' },
    { title: 'La stanza dei telai', kind: 'capitolo', status: 'idea', syn: 'La prima porta chiusa da trent\'anni. I telai di Ada, la trapunta incompiuta.', html: '<p><br></p>' },
    { title: 'Idee sparse', kind: 'nota', status: 'idea', html: '<ul><li>Ogni chiave corrisponde a un ricordo di Ada.</li><li>La trapunta come mappa della casa?</li><li>Finale: la porta che non c\'è.</li></ul>' }
  ];
  const docIds = [];
  ch.forEach((c, i) => { const d = { id: 'c' + nid(), project: p.id, order: (i + 1) * 10, created: now(), notes: '', chars: [], place: '', target: c.kind === 'capitolo' ? 3500 : 0, syn: '', ...c, words: wc(textOf(c.html)) }; docIds.push(d.id); put('docs', d, { quiet: true }) });
  const it = (kind, o, order) => { const r = { id: id(), project: p.id, kind, created: now(), order, ...o }; put('items', r, { quiet: true }); return r.id };
  const livia = it('personaggio', { name: 'Livia Sarti', role: 'Protagonista', age: '31 anni', color: 'pink', look: 'Capelli corti color rame, occhiali tenuti sulla testa, dita segnate dagli aghi.', soul: 'Precisa, testarda, ironica quando ha paura.', want: "Capire perché Ada ha scelto proprio lei.", wound: 'Sua madre se n\'è andata quando lei aveva nove anni, lasciandole solo un ditale.', arc: 'Dal restaurare le cose degli altri al ricucire la propria storia.' }, 10);
  const ottavio = it('personaggio', { name: 'Ottavio Brandi', role: 'Coprotagonista', age: '67 anni', color: 'green', look: 'Alto, cappotto di loden, un mazzo di chiavi sempre in tasca.', soul: 'Gentile e reticente: risponde alle domande con altre domande.', want: 'Mantenere la promessa fatta ad Ada.', wound: 'Ha perso una figlia in quella casa.' }, 20);
  it('personaggio', { name: 'Ada Brandi', role: 'Secondario', age: '96 anni, scomparsa', color: 'maroon', look: 'Nelle foto: cappelli enormi, mani sempre occupate.', soul: 'Collezionista di chiavi, trapuntatrice, bugiarda affettuosa.', want: 'Che qualcuno apra la porta giusta.' }, 30);
  it('personaggio', { name: 'Teo Galli', role: 'Secondario', age: '34 anni', color: 'orange', look: 'Grembiule da fabbro sopra la camicia buona.', soul: 'Allegro, impaziente, leale.', want: 'Riaprire la bottega del nonno.' }, 40);
  const villa = it('luogo', { name: 'Villa Brandi', type: 'Villa sulle colline di Fiesole', color: 'mustard', desc: 'Facciata ocra, sei finestre, un cipresso storto. Quarantuno porte, trecentododici chiavi.', senses: 'Odore di cera e mele cotogne, pavimenti che scricchiolano sempre sulla stessa nota.', story: 'Quasi tutto il romanzo.' }, 10);
  it('luogo', { name: 'La stanza dei telai', type: 'Secondo piano, chiusa da trent\'anni', color: 'pink', desc: 'Telai coperti da lenzuola, gomitoli induriti, una trapunta incompiuta sul pavimento.', senses: 'Polvere dorata nella luce, colori rimasti vivi sotto i teli.' }, 20);
  it('luogo', { name: 'La bottega di Teo', type: 'Via dei Serragli, Firenze', color: 'green', desc: 'Serrature smontate in barattoli di vetro, un tornio a pedale.', senses: 'Olio di macchina e caffè bruciato.' }, 30);
  [['Ingegno', 'Lessico', 'La parte della chiave che entra nella serratura e ne muove i meccanismi.', 'Un ingegno a stella, otto punte, nessuna uguale.'], ['Cartiglio', 'Lessico', 'Fascia decorativa che porta un\'iscrizione; Ada li disegna sui cartellini delle chiavi.', ''], ['Punto croce', 'Lessico', 'Ricamo a piccole x su tela a trama contata.', ''], ['Trapuntare', 'Lessico', 'Cucire insieme più strati di stoffa con impunture decorative.', ''], ['Chiavaiola', 'Neologismo', 'Nel lessico di famiglia: la donna che custodisce le chiavi. Così chiamavano Ada.', 'Era la chiavaiola, e nessuno le chiedeva mai perché.']].forEach(([name, type, def, ex], i) => it('parola', { name, type, def, ex }, (i + 1) * 10));
  it('appunto', { name: 'Struttura', text: 'Tre parti come tre giri di chiave:\nAprire · Cercare · Chiudere.', color: 'mustard' }, 10);
  it('appunto', { name: 'Tono', text: 'Gotico domestico, mai horror. La paura sta nelle cose ordinate troppo bene.', color: 'pink' }, 20);
  it('appunto', { name: 'Da verificare', text: 'Orari dell\'autobus 7 per Fiesole negli anni Novanta.\nCome si conservano le sete antiche.', color: 'lilac' }, 30);
  const n = (x, y, t, c, s, l) => ({ id: 'n' + nid(), x, y, t, c, s, ...(l ? { l } : {}) });
  const center = n(0, 0, 'La casa delle chiavi', 'red', 'stella'), nl = n(-330, -150, 'Livia Sarti', 'pink', 'blocco', { t: 'item', id: livia }), no = n(-330, 150, 'Ottavio Brandi', 'green', 'blocco', { t: 'item', id: ottavio }), nv = n(330, -150, 'Villa Brandi', 'mustard', 'ovale', { t: 'item', id: villa }), nt = n(330, 150, 'Chi ha cucito la trapunta?', 'lilac', 'nota'), nk = n(0, -250, '312 chiavi, 41 porte', 'orange', 'ovale'), nf2 = n(0, 260, 'Finale: la porta che non c\'è', 'maroon', 'blocco'), nc = n(-640, 150, 'La chiave n. 120 apre qualcuno', 'pink', 'nota'), nch = n(640, -150, "L'eredità", 'cream', 'blocco', { t: 'doc', id: docIds[0] });
  const nodes = [center, nl, no, nv, nt, nk, nf2, nc, nch];
  const e = (a, b) => ({ id: 'e' + nid(), a: a.id, b: b.id });
  const map = { id: 'm' + nid(), project: p.id, title: 'Mappa principale', created: now(), nodes, edges: [e(center, nl), e(center, no), e(center, nv), e(center, nt), e(center, nk), e(center, nf2), e(no, nc), e(nv, nch), e(nl, nt)] };
  put('maps', map, { quiet: true });
  touch(...COLS);
  setProject(p.id, 'manoscritto');
  toast('Ecco un progetto d\'esempio: modificalo o eliminalo quando vuoi');
}

/* ================= stato per gli aggiornamenti della pagina ================= */
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ draft: cur.doc && cur.dirty ? { id: cur.doc, html: ed.innerHTML } : null }));
const start = d => { hotData = d || {}; boot() };
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
})();
