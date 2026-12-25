/* Omas Wohnzimmer: alles aus Garn. Boden gestrickt, Vitrinen im Kreuzstich, Kissen gehäkelt, Figuren gewickelt.
   Gezeichnet wird in Feldeinheiten (1 = Feldbreite); nur hut() rechnet in Pixeln. */
import { hut } from '../huete.js';

const TAU = Math.PI * 2, { sin, cos, abs, min, max, floor, sqrt } = Math;
const FADEN = '#2E1B2B', CREME = '#F8ECD4', GOLD = '#E0A63C', WEIN = '#6B3044', SALBEI = '#8DAA92', TAUBE = '#7496B8', ALTROSA = '#CF8E8C', PORZELLAN = '#FBF8F0', KOBALT = '#3C6FC0';
const zuf = n => { const v = sin(n * 127.1 + 311.7) * 43758.5453; return v - floor(v); };
const sanft = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const stufe = (u, a, b) => sanft((u - a) / (b - a));
const oval = (c, x, y, rx, ry, farbe, w = 0) => { c.fillStyle = farbe; c.beginPath(); c.ellipse(x, y, rx, ry, w, 0, TAU); c.fill(); };
const vieleck = (c, p, farbe) => { c.fillStyle = farbe; c.beginPath(); for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
/* Garn: dunkle Kontur, darauf der Faden */
function garn(c, male, b, farbe, kontur = FADEN, um = .035) { c.beginPath(); male(c); c.strokeStyle = kontur; c.lineWidth = b + um; c.stroke(); c.strokeStyle = farbe; c.lineWidth = b; c.stroke(); }

/* Kreuzstichbild: jede Zelle ein Stich. fein=false malt nur Kästchen (Handy). */
function stickbild(c, zeilen, farben, x0, y0, g, fein) {
  const nach = {}; zeilen.forEach((z, j) => { for (let i = 0; i < z.length; i++) if (z[i] !== '.' && z[i] !== ' ') (nach[z[i]] ||= []).push(i, j); });
  for (const k in nach) { const [grund, stich] = farben[k], l = nach[k]; c.fillStyle = fein ? grund : stich; c.beginPath(); for (let i = 0; i < l.length; i += 2) c.rect(x0 + l[i] * g - g * .04, y0 + l[i + 1] * g - g * .04, g * 1.08, g * 1.08); c.fill(); }
  if (fein) for (const k in nach) { const l = nach[k]; c.strokeStyle = farben[k][1]; c.lineWidth = g * .4; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < l.length; i += 2) { const x = x0 + l[i] * g, y = y0 + l[i + 1] * g; c.moveTo(x + g * .24, y + g * .76); c.lineTo(x + g * .76, y + g * .24); c.moveTo(x + g * .24, y + g * .24); c.lineTo(x + g * .76, y + g * .76); } c.stroke(); }
}
const ABC = { A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'], E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'], F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'], H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], I: ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '###'], N: ['#...#', '##..#', '##..#', '#.#.#', '#..##', '#..##', '#...#'], S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'], T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'], U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'], '*': ['.#.#.', '#####', '#####', '#####', '.###.', '..#..', '.....'], ' ': ['..', '..', '..', '..', '..', '..', '..'] };
const wort = t => { const z = ['', '', '', '', '', '', '']; for (const b of t) ABC[b].forEach((r, i) => (z[i] += r + '.')); return z; };
const ROSE = ['..##..', '.#oo#.', '#o##o#', '#o#oo#', '.#oo#.', 'g.##.g', '.gggg.', '...g..'];

/* Porzellanvitrine, 16 Stiche breit. Fächer 1–4 werden je Feld anders eingeräumt, damit nichts nach Gesicht aussieht. */
const VITRINE = ['..oooooooooooo..', '.oLLLLLLLLLLLLo.', '.oLLLddddddLLLo.', 'oLLLddddddddLLLo', 'oLLdddddddddddLo', 'oWWWdWddWddWdWwo', 'oooooooooooooooo', 'oW11111WW22222wo', 'oW11111WW22222wo', 'oW11111WW22222wo', 'oW11111mW22222wo', 'oW11111mW22222wo', 'oWWWWWWWwwwwwwwo', 'oW33333WW44444wo', 'oW33333WW44444wo', 'oW33333WW44444wo', 'oW33333WW44444wo', 'oWWWWWWwwwwwwwwo', 'oooooooooooooooo', '.oo..........oo.'];
const OBEN = [['.ppp.', 'pbbbp', 'pbpbp', 'pbbbp', '.ppp.'], ['..b..', '.ppp.', 'ppbpb', 'pbbpb', '.ppp.'], ['.ppp.', 'ppbpp', 'pbbbp', 'ppbpp', '.ppp.'], ['..p..', '..p..', '.bbb.', 'ppppp', '.ppp.']];
const UNTEN = [['.....', 'pp.pp', 'bb.bb', 'pp.pp'], ['.....', '.ppp.', 'bbbbb', 'ppppp'], ['..pp.', 'p.pbp', 'pppp.', 'p..p.'], ['.....', 'ppppp', 'pbpbp', '.ppp.'], ['.....', '.....', '.....', '..b..']];
const einraeumen = n => { const q = [OBEN[floor(zuf(n) * 4)], OBEN[floor(zuf(n) * 4 + 1 + zuf(n + 1) * 2.99) % 4], UNTEN[floor(zuf(n + 2) * 5)], UNTEN[floor(zuf(n + 3) * 4)]]; const lauf = {}; return VITRINE.map((z, j) => z.replace(/([1-4])\1{4}/g, (_, k) => { const i = (lauf[k] = (lauf[k] ?? -1) + 1); return q[k - 1][i].replace(/\./g, 'g'); })); };
const HOLZ = { o: ['#1D0F17', '#2F1A22'], w: ['#3A1D1D', '#532C26'], W: ['#4C2A22', '#6E4230'], L: ['#6E432F', '#9A6847'], d: ['#AE9A7E', '#DCCBAB'], g: ['#14283E', '#22405E'], p: ['#B9C2D2', PORZELLAN], b: ['#2B5096', '#4B83D8'], m: ['#8A5F1C', '#F0C052'] };

/* Unbewegtes je Größe (und Farbe) nur einmal malen, danach stempeln */
const MAPPE = new Map(); let KORN = 64;                          // KORN: Gerätepixel je Feld für die bewegten Teile
function gemerkt(id, b, h, male) {
  let v = MAPPE.get(id); if (v) return v; if (MAPPE.size > 240) MAPPE.clear();
  v = document.createElement('canvas'); v.width = max(1, Math.ceil(b)); v.height = max(1, Math.ceil(h)); const d = v.getContext('2d'); d.lineCap = d.lineJoin = 'round'; male(d); MAPPE.set(id, v); return v;
}
const korn = c => { const m = c.getTransform(); return Math.hypot(m.a, m.b); };
/* Feldbild mit 0.4 Überstand nach oben */
function kachel(c, name, x, y, s, male) { const K = max(8, Math.round(korn(c) * s)), o = Math.ceil(K * .4), v = gemerkt(name + '|' + K, K, K + o, d => { d.translate(0, o); male(d, K); }); c.drawImage(v, x, y - o * s / K, s, (K + o) * s / K); }
/* Figurenteil in Feldeinheiten, Ausschnitt x0,y0,b,h */
function teil(c, name, x0, y0, b, h, male) { const K = KORN * 1.5, v = gemerkt(name + '|' + KORN, b * K, h * K, d => { d.scale(K, K); d.translate(-x0, -y0); male(d); }); c.drawImage(v, x0, y0, v.width / K, v.height / K); }
/* Schicht der Karte, gemalt in Einheiten der Höhe */
function vorgemalt(c, B, H, name, male) { const k = korn(c) || 1; c.drawImage(gemerkt(name + '|' + Math.round(B * k) + 'x' + Math.round(H * k), B * k, H * k, d => { d.scale(H * k, H * k); male(d); }), 0, 0, B, H); }

/* Umrisse der bewegten Teile, einmal gebaut */
let _P; const pfade = () => {
  if (_P) return _P; const n = d => new Path2D(d), haar = new Path2D(), fell = new Path2D(), ei = [], unten = new Path2D(), oben = new Path2D(), ganz = new Path2D();
  for (let i = 0; i < 25; i++) { const w = i / 25 * TAU + zuf(i) * .16, l = .39 + zuf(i + 9) * .075, k = (zuf(i + 3) - .5) * .5; haar.moveTo(cos(w) * .27, sin(w) * .26); haar.quadraticCurveTo(cos(w + k * .3) * .36, sin(w + k * .3) * .34, cos(w + k) * l, sin(w + k) * l * .96); }
  for (let i = 0; i <= 26; i++) { const w = i / 26 * TAU, r = i % 2 ? .345 : .322; i ? fell.quadraticCurveTo(cos(w - .12) * .35, sin(w - .12) * .34, cos(w) * r, sin(w) * r * .97) : fell.moveTo(r, 0); } fell.closePath();
  for (let i = 0; i < 40; i++) { const w = i / 40 * TAU; ei.push([cos(w) * .315 * (1 + .17 * sin(w)), sin(w) * .375 - .045]); }
  const S = -.13, zack = []; for (let i = 0; i <= 8; i++) zack.push([-.275 + i * .06875, S + (i % 2 ? .05 : -.03)]);
  ei.forEach(([x, y], i) => (i ? ganz.lineTo(x, y) : ganz.moveTo(x, y))); ganz.closePath();
  zack.forEach(([x, y], i) => (i ? unten.lineTo(x, y) : unten.moveTo(x, y))); ei.filter(([, y]) => y > S).sort((a, b) => Math.atan2(a[1] + .1, a[0]) - Math.atan2(b[1] + .1, b[0])).forEach(([x, y]) => unten.lineTo(x, y)); unten.closePath();
  zack.forEach(([x, y], i) => (i ? oben.lineTo(x, y) : oben.moveTo(x, y))); ei.filter(([, y]) => y <= S).sort((a, b) => b[0] - a[0]).forEach(([x, y]) => oben.lineTo(x, y)); oben.closePath();
  return _P = {
    haar, fell, unten, oben, ganz,
    wickelDunkel: n('M-.3-.08C-.16-.02.1.06.24.2M-.31.06C-.2.12-.04.2.06.31M-.2-.25C-.02-.2.2-.08.31.06M.26-.18C.12-.02-.02.16-.1.3M.32-.02C.24.1.14.22.06.3'),
    wickelHell: n('M-.26-.19C-.1-.12.14 0 .28.12M-.32-.0C-.18.05.02.14.14.27M-.1-.31C.06-.26.2-.18.28-.08M-.22-.22C-.24-.1-.26.04-.22.18'),
    bauch: n('M.2-.26C.33-.1.35.1.22.24C.08.37-.14.35-.25.2C-.12.27.08.26.17.12C.24.0.25-.14.2-.26Z'),
    feder: n('M0-.13C.07-.09.075.02.02.1L0 .15L-.02.1C-.075.02-.07-.09 0-.13Z'),
  };
};

const knopf = (c, x, y, r, st, px, py, zu, fein) => {
  oval(c, x + .006, y + .008, r + .026, r + .026, FADEN); oval(c, x, y, r, r, '#FFF8E6');
  if (zu) { c.strokeStyle = FADEN; c.lineWidth = .034; c.beginPath(); st === 'jubel' ? c.arc(x, y + r * .3, r * .55, Math.PI * 1.1, Math.PI * 1.9) : c.arc(x, y - r * .3, r * .55, Math.PI * .1, Math.PI * .9); c.stroke(); return; }
  if (fein) { c.strokeStyle = '#D8C29A'; c.lineWidth = .014; c.beginPath(); c.arc(x, y, r * .78, 0, TAU); c.stroke(); }
  const p = r * (st === 'angst' ? .34 : .52); oval(c, x + px, y + py, p, p, FADEN);
  if (fein) { c.fillStyle = '#FFF8E6'; c.beginPath(); c.arc(x + px - p * .36, y + py - p * .3, p * .26, 0, TAU); c.arc(x + px + p * .36, y + py + p * .3, p * .2, 0, TAU); c.fill(); }
};
const faeustling = (c, x0, y0, x1, y1, F) => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + (y1 - y0) * .25, (y0 + y1) / 2 + .03, x1, y1); c.strokeStyle = FADEN; c.lineWidth = .05; c.stroke(); oval(c, x1 + .004, y1 + .005, .073, .068, FADEN); oval(c, x1, y1, .05, .046, F.hell); };

/* Fell: abstehende Fäden, Schlaufenohren, dann der gewickelte Knäuel */
function fell(c, F, art, angst) {
  const P = pfade(); c.save(); if (angst) c.scale(1.09, 1.09); c.strokeStyle = FADEN; c.lineWidth = .075; c.stroke(P.haar); c.strokeStyle = F.voll; c.lineWidth = .038; c.stroke(P.haar); c.restore();
  const ohr = (x, y, d, k) => { c.save(); c.translate(x, y); c.rotate(d); c.beginPath(); c.ellipse(0, -.055 * k, .068 * k, .1 * k, 0, 0, TAU); c.strokeStyle = FADEN; c.lineWidth = .085; c.stroke(); c.strokeStyle = F.voll; c.lineWidth = .05; c.stroke(); c.fillStyle = F.dunkel; c.fill(); c.restore(); };
  if (art === 2) { ohr(.1, -.3, .25, .85); ohr(-.12, -.31, -.25, 1); } if (art === 3) { ohr(-.22, -.27, -.5, 1); ohr(.22, -.27, .5, 1); }
  c.strokeStyle = FADEN; c.lineWidth = .06; c.stroke(P.fell); c.fillStyle = F.voll; c.fill(P.fell); c.globalAlpha = .5; c.fillStyle = F.dunkel; c.fill(P.bauch); c.globalAlpha = 1;
  c.save(); if (art === 2) c.rotate(-.4); if (art === 1) c.scale(-1, 1); c.strokeStyle = F.dunkel; c.lineWidth = .02; c.stroke(P.wickelDunkel); c.strokeStyle = F.hell; c.lineWidth = .028; c.stroke(P.wickelHell); c.restore();
  if (art === 1) { ohr(-.2, -.25, -.45, 1); ohr(.2, -.25, .45, 1); }
}
function wollmaus(c, s, f) {
  const F = f.farbe, st = f.stimmung, t = f.t, z = f.z || 0, fein = s >= 34, geht = f.gang >= 0, g = geht ? sin(f.gang * TAU) : 0;
  const seite = f.blick === 2 || f.blick === 4, hinten = f.blick === 1, jubel = st === 'jubel', angst = st === 'angst', takt = t * 6.5 + z * 6;
  c.lineCap = c.lineJoin = 'round'; const huepf = jubel ? abs(sin(takt)) * .18 : geht ? abs(g) * .04 : 0;
  if (angst) c.translate(sin(t * 63 + z * 9) * .015, 0); if (f.blick === 4) c.scale(-1, 1);
  /* Beinchen */
  const h1 = max(0, g) * .07, h2 = max(0, -g) * .07, w = seite ? g * .11 : 0; c.strokeStyle = FADEN; c.lineWidth = .05; c.beginPath(); c.moveTo(-.1, .1 - huepf); c.lineTo(-.11 + w, .32 - h1 - huepf * .8); c.moveTo(.1, .1 - huepf); c.lineTo(.11 - w, .32 - h2 - huepf * .8); c.stroke();
  c.fillStyle = FADEN; c.beginPath(); const v = seite ? .03 : 0; c.ellipse(-.12 + w + v, .325 - h1 - huepf * .8, .085, .05, 0, 0, TAU); c.ellipse(.12 - w + v, .325 - h2 - huepf * .8, .085, .05, 0, 0, TAU); c.fill();
  c.translate(0, -.1 - huepf); const a = geht ? 0 : sin(t * 2.4 + z * 6) * .015; c.scale(1 - a, 1 + a);
  /* Schwanzfaden */
  const sw = sin(t * 3 + z * 5) * .04; if (seite || hinten) garn(c, seite ? () => { c.moveTo(-.28, .14); c.bezierCurveTo(-.4, .2, -.47, .06, -.4, -.03 + sw); c.bezierCurveTo(-.35, -.09, -.31, -.01, -.37, .03); } : () => { c.moveTo(0, .24); c.bezierCurveTo(.05 + sw, .4, .22, .36, .2 + sw, .27); }, .04, F.voll, F.dunkel);
  c.rotate(g * .06 + sin(t * 1.7 + z * 4) * .018); const art = hinten ? 1 : seite ? 2 : 3; teil(c, 'maus' + art + angst + F.voll, -.56, -.56, 1.12, 1.08, c => fell(c, F, art, angst));
  const zu = jubel || (!angst && (t * .29 + z) % 1 < .025);
  if (hinten) {
    if (fein) { c.save(); c.translate(.11, .08); c.rotate(.12); c.fillStyle = FADEN; c.fillRect(-.075, -.075, .165, .13); c.fillStyle = PORZELLAN; c.fillRect(-.07, -.075, .145, .11); c.strokeStyle = KOBALT; c.lineWidth = .016; c.beginPath(); c.moveTo(-.045, -.045); c.lineTo(-.03, .008); c.lineTo(.02, .008); c.lineTo(.035, -.045); c.moveTo(-.04, -.022); c.quadraticCurveTo(-.005, -.045, .03, -.022); c.stroke(); c.restore(); }
    const y = jubel ? -.32 : .1; faeustling(c, -.3, .03, -.42, y - g * .06, F); faeustling(c, .3, .03, .42, y + g * .06, F); hutauf(c, s, f, 0, -.31); return;
  }
  const mund = (x, k) => { c.strokeStyle = FADEN; c.lineWidth = .026; c.beginPath(); if (jubel) { c.moveTo(x - .07 * k, .095); c.quadraticCurveTo(x, .24, x + .07 * k, .095); c.closePath(); c.fillStyle = '#8A2B45'; c.fill(); } else if (angst) { c.moveTo(x - .06 * k, .135); c.lineTo(x - .02 * k, .115); c.lineTo(x + .02 * k, .135); c.lineTo(x + .06 * k, .115); } else { c.moveTo(x - .075 * k, .1); c.quadraticCurveTo(x, .165, x + .075 * k, .1); if (fein) { c.moveTo(x - .03 * k, .115); c.lineTo(x - .03 * k, .155); c.moveTo(x + .03 * k, .115); c.lineTo(x + .03 * k, .155); } } c.stroke(); };
  if (seite) {
    oval(c, .335, .045, .1, .085, FADEN); oval(c, .325, .04, .08, .068, F.voll); oval(c, .41, .02, .048, .042, FADEN); oval(c, .407, .017, .032, .028, '#FF9DB0');
    knopf(c, .295, -.085, .072, st, .018, .005, zu, 0); knopf(c, .11, -.085, angst ? .135 : .12, st, .035, .008, zu, fein); mund(.23, .7);
    if (jubel) { faeustling(c, .24, .12, .44, -.02 - abs(sin(takt * 2)) * .08, F); faeustling(c, -.14, .06, -.28, -.28, F); } else if (angst) faeustling(c, 0, .12, .24, .16, F); else faeustling(c, -.03, .08, -.03 + g * .17, .2, F);
    hutauf(c, s, f, -.02, -.31); return;
  }
  const gr = angst ? .02 : 0; knopf(c, -.125, -.09, .115 + gr, st, .012, .012, zu, fein); knopf(c, .13, -.095, .1 + gr, st, -.008, .012, zu, fein);
  oval(c, .002, .045, .058, .046, FADEN); oval(c, 0, .042, .04, .03, '#FF9DB0'); mund(0, 1);
  if (fein) { c.save(); c.translate(-.19, .16); c.rotate(-.3); c.fillStyle = F.hell; c.fillRect(-.05, -.045, .1, .09); c.strokeStyle = FADEN; c.lineWidth = .016; c.setLineDash([.022, .02]); c.strokeRect(-.05, -.045, .1, .09); c.setLineDash([]); c.restore(); }
  if (jubel) { const q = sin(takt * 2) * .04; faeustling(c, -.29, .02, -.4 + q, -.32, F); faeustling(c, .29, .02, .4 + q, -.32, F); }
  else if (angst) { faeustling(c, -.28, .1, -.12, .17, F); faeustling(c, .28, .1, .12, .17, F); }
  else { faeustling(c, -.3, .04, -.42, .13 + g * .06, F); faeustling(c, .3, .04, .42, .13 - g * .06, F); }
  hutauf(c, s, f, 0, -.31);
}
const hutauf = (c, s, f, x, y) => { if (!f.hut) return; c.save(); if (f.blick === 4) c.scale(-1, 1); c.scale(1 / s, 1 / s); hut(c, f.hut, (f.blick === 4 ? -x : x) * s, y * s, .55 * s, f.blick, f.farbe); c.restore(); };

/* Ausgeschieden: Der Knäuel rollt sich auf, übrig bleiben Faden und Knöpfe */
function aufgeribbelt(c, s, f) {
  const u = f.u, F = f.farbe, ab = stufe(u, .12, .72), weg = stufe(u, .82, 1); c.lineCap = c.lineJoin = 'round'; c.globalAlpha *= 1 - weg;
  if (u < .12) { c.scale(1 + sin(u * 26) * .08, 1 - sin(u * 26) * .08); wollmaus(c, s, { ...f, stimmung: 'angst', blick: 3, gang: -1 }); return; }
  /* liegengebliebene Schlingen */
  const n = 72, m = floor(n * ab), X = i => -.34 + .68 * (i / n) + sin(i * .5) * .085, Y = i => .25 + cos(i * .5) * .075; garn(c, () => { c.moveTo(X(0), Y(0)); for (let i = 1; i <= m; i++) c.lineTo(X(i), Y(i)); }, .036, F.voll, FADEN);
  const r = 1 - ab * .93, x = X(m) * min(1, ab * 4), y = .24 - .33 * r - abs(sin(ab * 9)) * .07 * r;
  if (r > .1) { c.save(); c.translate(x, y); c.scale(r, r); c.rotate(ab * 9); teil(c, 'maus0false' + F.voll, -.56, -.56, 1.12, 1.08, c => fell(c, F, 0, false)); c.restore(); }
  /* Knöpfe hüpfen davon */
  for (const [v, d] of [[-1, 0], [1, .1]]) { const q = min(1, max(0, (u - .14 - d * .5) / .45)), h = abs(cos(q * 3 * Math.PI)) * (1 - q) * .45; c.save(); c.translate(v * (.12 + q * .22), .3 - h - (q < .02 ? .1 : 0)); c.scale(1, 1 - q * .35); c.rotate(v * q * 7); knopf(c, 0, 0, .1, '', 0, 0, 0, s >= 34); c.restore(); }
  if (f.hut) { const q = stufe(u, .12, .35); c.save(); c.translate(0, -.41 + q * .62); c.scale(1 / s, 1 / s); hut(c, f.hut, 0, 0, .55 * s * (1 - weg * .3), 3, F); c.restore(); }
}

/* Vereinigter Umriss eines Flammenfelds, Kanten wellig wie Garn, an der Feldgrenze immer gleich breit */
function arme(c, form, d, welle, ph) {
  c.beginPath(); const m = [[1, 0, -1], [2, 1, 0], [4, 0, 1], [8, -1, 0]].filter(([b]) => form & b), r = d * (m.length === 1 ? 1 : 1.1); c.moveTo(r, 0); c.arc(0, 0, r, 0, TAU); c.closePath();
  for (const [, x, y] of m) { const p = []; for (let i = 0; i <= 10; i++) { const l = i / 20; p.push([l, -d - sin(l * TAU * 2) * welle * d * ph]); } for (let i = 10; i >= 0; i--) { const l = i / 20; p.push([l, d - sin(l * TAU * 2) * welle * d]); } p.forEach(([l, q], i) => { const X = x * l - y * q, Y = y * l + x * q; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); }
  return m;
}

/* Runde Quadratform eines Kissens: v läuft einmal außen herum (0..4) */
const kissenrand = (v, r, cx, cy, k = .9) => { const q = floor(v) % 4, a = (v % 1) * 2 - 1; let [x, y] = [[a, -1], [1, a], [-a, 1], [-1, -a]][q]; const X = x * sqrt(1 - y * y * .5), Y = y * sqrt(1 - x * x * .5), m = .5; return [cx + (X * m + x * (1 - m) * (1 - .06 * abs(y) * (1 - x * x))) * r, cy + (Y * m + y * (1 - m)) * r * k]; };
const WOLLE = '#EFE0C4', RUNDEN = [[GOLD, WOLLE, SALBEI, WOLLE, WOLLE], [ALTROSA, WOLLE, TAUBE, WOLLE, WOLLE], [SALBEI, WOLLE, ALTROSA, WOLLE, WOLLE]];
const dunkler = { [GOLD]: '#A8742A', [WOLLE]: '#C3AD8C', [SALBEI]: '#66826E', [TAUBE]: '#54749A', [ALTROSA]: '#A5666A' };

/* Glatt rechts gestrickter Teppich, a: die beiden Musterfelder im Wechsel */
function maschen(c, s, a) {
  c.fillStyle = a ? '#89707A' : '#7F6670'; c.fillRect(0, 0, s, s); c.scale(s, s); const fein = s >= 34, n = fein ? 8 : 5, g = 1 / n, ton = [[], [], []];
  for (let j = -1; j < n; j++) for (let i = 0; i < n; i++) { const d = abs(i - (n - 1) / 2) + abs(j - (n - 1) / 2); ton[!fein ? 0 : a ? (d === 4 ? 1 : d < 1.5 ? 2 : 0) : ((i === 0 || i === 7) && (j === 0 || j === 7 || j === -1)) || d < 1.5 ? 1 : 0].push(i, j); }
  const farbe = a ? ['#9B8189', '#A78E94', '#8D727C'] : ['#92777F', '#9E848B', '#856A74'];
  ton.forEach((l, k) => { c.strokeStyle = farbe[k]; c.lineWidth = g * .37; c.beginPath(); for (let i = 0; i < l.length; i += 2) { const X = l[i] * g, Y = l[i + 1] * g; c.moveTo(X + g * .2, Y + g * .3); c.lineTo(X + g * .4, Y + g * 1.05); c.moveTo(X + g * .8, Y + g * .3); c.lineTo(X + g * .6, Y + g * 1.05); } c.stroke(); });
}
/* Vitrine im Kreuzstich */
function vitrine(c, s, z) {
  c.save(); c.scale(s, s); const g = 1 / 16, fein = s >= 34; c.fillStyle = '#1D0F17'; c.fillRect(.01, .02, .98, .9);
  stickbild(c, einraeumen(floor(z * 499)), HOLZ, 0, 1 - 20 * g, g, fein);
  if (fein) {
    /* Spiegelung im Glas als lange Schrägstiche */
    c.strokeStyle = 'rgba(210,232,255,.3)'; c.lineWidth = .022; c.lineCap = 'round'; c.beginPath(); for (const X of [.14, .58]) { c.moveTo(X, .4); c.lineTo(X + .17, .21); c.moveTo(X + .07, .43); c.lineTo(X + .26, .23); } c.stroke();
    if (z > .8) { const Y = -.08; oval(c, .5, Y + .04, .13, .035, 'rgba(46,27,43,.4)'); c.lineJoin = 'round'; c.beginPath(); c.moveTo(.42, Y + .03); c.bezierCurveTo(.36, Y - .08, .46, Y - .08, .46, Y - .15); c.lineTo(.54, Y - .15); c.bezierCurveTo(.54, Y - .08, .64, Y - .08, .58, Y + .03); c.closePath(); c.strokeStyle = FADEN; c.lineWidth = .045; c.stroke(); c.fillStyle = PORZELLAN; c.fill(); c.strokeStyle = KOBALT; c.lineWidth = .02; c.beginPath(); c.moveTo(.42, Y - .04); c.lineTo(.58, Y - .04); c.moveTo(.46, Y - .0); c.lineTo(.54, Y - .0); c.stroke(); }
    else if (z > .62) { c.lineJoin = 'round'; oval(c, .36, -.02, .13, .035, FADEN); oval(c, .36, -.03, .11, .024, PORZELLAN); c.strokeStyle = FADEN; c.lineWidth = .055; c.beginPath(); c.arc(.45, -.09, .035, -1.4, 1.5); c.stroke(); c.strokeStyle = PORZELLAN; c.lineWidth = .022; c.stroke(); c.beginPath(); c.moveTo(.27, -.14); c.lineTo(.45, -.14); c.quadraticCurveTo(.44, -.03, .36, -.03); c.quadraticCurveTo(.28, -.03, .27, -.14); c.closePath(); c.strokeStyle = FADEN; c.lineWidth = .045; c.stroke(); c.fillStyle = PORZELLAN; c.fill(); c.fillStyle = KOBALT; c.fillRect(.29, -.105, .14, .022); oval(c, .36, -.14, .08, .018, '#8A4B2C'); }
  }
  c.restore();
}

/* Gleiche Farbwahl fürs heile und fürs platzende Kissen */
const garnfarbe = z => floor(z * 12) % 3;
/* Häkelkissen */
function kissen(c, s, z) {
  c.save(); c.scale(s, s); c.lineCap = c.lineJoin = 'round'; const fein = s >= 34, farb = RUNDEN[garnfarbe(z)], X = .5, Y = .335, k = .96; const dreh = (z - .5) * .1; c.translate(.5, .5); c.rotate(dreh); c.translate(-.5, -.5);
  const umriss = (r, y0) => { c.beginPath(); for (let i = 0; i <= 48; i++) { const [a, b] = kissenrand(i / 12, r, X, Y + y0, k); i ? c.lineTo(a, b) : c.moveTo(a, b); } c.closePath(); };
  /* Dicke: untere Hälfte schaut hervor */
  umriss(.43, .2); c.fillStyle = FADEN; c.fill(); c.strokeStyle = FADEN; c.lineWidth = .05; c.stroke(); umriss(.42, .195); c.fillStyle = dunkler[farb[2]]; c.fill();
  if (fein) { c.strokeStyle = farb[2]; c.lineWidth = .026; c.beginPath(); for (let j = 0; j < 2; j++) for (let i = 0; i < 17; i++) { const a = .1 + i * .049, b = .835 + j * .055 - .004 * abs(i - 8); c.moveTo(a, b); c.lineTo(a + .012, b + .035); c.moveTo(a + .025, b); c.lineTo(a + .014, b + .035); } c.stroke(); }
  /* Muschelkante */
  const N = fein ? 28 : 20; c.fillStyle = FADEN; c.beginPath(); for (let i = 0; i < N; i++) { const [a, b] = kissenrand(i / N * 4, .425, X, Y, k); c.moveTo(a + .07, b); c.arc(a, b, .07, 0, TAU); } c.fill(); c.fillStyle = CREME; c.beginPath(); for (let i = 0; i < N; i++) { const [a, b] = kissenrand(i / N * 4, .42, X, Y, k); c.moveTo(a + .045, b); c.arc(a, b, .045, 0, TAU); } c.fill();
  if (fein) { c.fillStyle = '#A98F70'; c.beginPath(); for (let i = 0; i < N; i++) { const [a, b] = kissenrand(i / N * 4, .425, X, Y, k); c.moveTo(a + .013, b); c.arc(a, b, .013, 0, TAU); } c.fill(); }
  /* Runde um Runde */
  for (let r = 4; r >= 0; r--) { const R = .06 + r * .083, f = farb[r]; umriss(R + .04, 0); c.fillStyle = dunkler[f]; c.fill(); if (!fein) { umriss(R + .02, 0); c.fillStyle = f; c.fill(); continue; }
    const m = 4 + r * 8, l = R * 7.4 / m; c.strokeStyle = f; c.lineWidth = l * .42; c.beginPath(); for (let i = 0; i < m; i++) { const [a, b] = kissenrand((i + .5) / m * 4, R - .026, X, Y, k), [d, e] = kissenrand((i + .5) / m * 4, R + .022, X, Y, k), q = Math.atan2(e - b, d - a) + Math.PI / 2, ux = cos(q) * l * .24, uy = sin(q) * l * .24; c.moveTo(a, b); c.lineTo(d - ux, e - uy); c.moveTo(a, b); c.lineTo(d + ux, e + uy); } c.stroke(); }
  oval(c, X, Y, .035, .034, FADEN); oval(c, X - .003, Y - .003, .022, .021, CREME);
  /* Licht von links oben, Wölbung */
  if (fein) { const g = c.createRadialGradient(.36, .22, .05, .5, .42, .56); g.addColorStop(0, 'rgba(255,250,232,.3)'); g.addColorStop(.5, 'rgba(255,250,232,0)'); g.addColorStop(1, 'rgba(60,28,48,.38)'); umriss(.43, 0); c.fillStyle = g; c.fill(); }
  /* Bommeln */
  for (const v of [0, 1, 2, 3]) { const [a, b] = kissenrand(v, .43, X, Y, k); c.strokeStyle = FADEN; c.lineWidth = .05; c.beginPath(); for (let i = 0; i < 9; i++) { const w = i / 9 * TAU + v; c.moveTo(a, b); c.lineTo(a + cos(w) * .068, b + sin(w) * .068); } c.stroke(); c.strokeStyle = farb[2]; c.lineWidth = .026; c.stroke(); }
  c.restore();
}

export default {
  id: 'wohnzimmer', schrift: '#FFF6E4',
  farben: { boden: '#9A8088', boden2: '#8F757E', rand: '#5C3F35', rand2: '#1E1016', akzent: GOLD, licht: CREME, tief: FADEN },
  flammenfarben: ['#FFF7D6', '#FFB52E', '#C2460E'],

  boden(c, x, y, s, gx, gy, z) {
    const a = (gx + gy) % 2, fein = s >= 34; c.save(); c.beginPath(); c.rect(x, y, s + .6, s + .6); c.clip(); kachel(c, 'boden' + a, x, y, s, (d, K) => maschen(d, K, a)); c.translate(x, y); c.scale(s, s);
    /* Schein der Stehlampe von links, hier eingebacken statt je Bild */ const hell = g => .17 * max(0, 1 - g / 9) ** 1.6, L = c.createLinearGradient(0, 0, 1, 0); L.addColorStop(0, `rgba(255,214,130,${hell(gx)})`); L.addColorStop(1, `rgba(255,214,130,${hell(gx + 1)})`); c.fillStyle = L; c.fillRect(0, 0, 1.01, 1.01);
    if (fein && z > .955) { oval(c, .33, .66, .075, .07, 'rgba(46,27,43,.5)'); oval(c, .325, .65, .06, .057, z > .98 ? '#B7A48C' : '#A58A7C'); for (const v of [-.02, .02]) oval(c, .325 + v, .65, .011, .011, FADEN); }
    if (fein && z < .05) { c.strokeStyle = 'rgba(248,236,212,.4)'; c.lineWidth = .02; c.beginPath(); c.moveTo(.6, .3); c.bezierCurveTo(.75, .2, .8, .45, .68, .42); c.bezierCurveTo(.56, .4, .7, .25, .86, .36); c.stroke(); }
    c.restore();
  },

  fest(c, x, y, s, gx, gy, z) { const nr = floor(z * 22); kachel(c, 'fest' + nr, x, y, s, (d, K) => vitrine(d, K, (nr + .5) / 22)); },
  weich(c, x, y, s, gx, gy, z) { const nr = floor(z * 12); kachel(c, 'weich' + nr, x, y, s, (d, K) => kissen(d, K, (nr + .5) / 12)); },
  zerfall(c, x, y, s, u, z) {
    c.save(); c.translate(x + s / 2, y + s * .4); c.scale(s, s); c.lineCap = 'round'; const farb = RUNDEN[garnfarbe(z)], P = pfade(), a = 1 - stufe(u, .6, 1), q = 1 - (1 - u) * (1 - u); c.globalAlpha *= a;
    if (u < .45) { const k = 1 + u * .5; c.save(); c.globalAlpha *= 1 - stufe(u, .15, .45); c.scale(k * .42, k * .42); for (let r = 4; r >= 0; r--) { c.beginPath(); for (let i = 0; i < 24; i++) { const [X, Y] = kissenrand(i / 6, (.2 + r * .2) * (i % 2 ? 1 + u * .5 : 1), 0, 0); i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.closePath(); c.fillStyle = farb[r]; c.fill(); c.strokeStyle = FADEN; c.lineWidth = r === 4 ? .1 : .03; c.stroke(); } c.restore(); }
    /* Füllung und Fäden springen heraus */
    for (let i = 0; i < 7; i++) { const w = zuf(z * 50 + i) * TAU, l = q * (.18 + zuf(i + 7) * .4), r = .13 * (1 - u * .45), X = cos(w) * l, Y = sin(w) * l * .85 - q * .12 + u * u * .2; c.fillStyle = FADEN; c.beginPath(); c.arc(X, Y, r * .8 + .016, 0, TAU); c.arc(X + r * .6, Y + r * .3, r * .6 + .016, 0, TAU); c.arc(X - r * .5, Y + r * .35, r * .55 + .016, 0, TAU); c.fill(); c.fillStyle = PORZELLAN; c.beginPath(); c.arc(X, Y, r * .8, 0, TAU); c.arc(X + r * .6, Y + r * .3, r * .6, 0, TAU); c.arc(X - r * .5, Y + r * .35, r * .55, 0, TAU); c.fill(); }
    for (let i = 0; i < 5; i++) { const w = i / 5 * TAU + z * 6, l = .1 + q * .5; garn(c, () => { c.moveTo(cos(w) * .05, sin(w) * .05); for (let j = 1; j < 12; j++) { const m = j / 11, d = sin(m * 11 + i) * .06 * (1 - u * .4); c.lineTo(cos(w) * l * m - sin(w) * d, sin(w) * l * m * .9 + cos(w) * d); } }, .032, farb[i], FADEN); }
    for (let i = 0; i < 4; i++) { const w = zuf(z * 30 + i * 3) * TAU; c.save(); c.translate(cos(w) * q * .55, sin(w) * q * .35 - q * .25 + u * u * .4); c.rotate(w + u * 3); c.strokeStyle = FADEN; c.lineWidth = .03; c.stroke(P.feder); c.fillStyle = PORZELLAN; c.fill(P.feder); c.restore(); }
    c.restore();
  },

  extra() {},

  bombe(c, cx, cy, s, t, u) {
    const P = pfade(), fein = s >= 34, e = u * u, puls = sin(t * 7 + e * e * 40), heiss = max(0, (u - .74) / .26), auf = stufe(u, .76, .84), blink = heiss > 0 && sin(t * 30) > 0;
    KORN = Math.round(korn(c) * s); c.save(); c.translate(cx, cy); c.scale(s, s); c.lineCap = c.lineJoin = 'round';
    /* Nest aus Garnresten */
    const nest = (c, y, vorn) => ['#8F5A36', '#C98A3E', '#A8683C', '#E2AC58'].forEach((f, i) => { if (i > 1 && !vorn) return; garn(c, () => { c.ellipse(0, y + i * .032, .385 - i * .022, .1, (i % 2 ? .1 : -.1), vorn ? .02 : Math.PI, vorn ? Math.PI - .02 : TAU); }, .03, f, FADEN); });
    teil(c, 'nest0', -.52, 0, 1.04, .42, c => { oval(c, 0, .24, .4, .13, FADEN); oval(c, 0, .22, .35, .09, '#6A3C22'); nest(c, .19, 0); if (fein) garn(c, () => { c.moveTo(-.36, .2); c.lineTo(-.47, .1); c.moveTo(.35, .2); c.quadraticCurveTo(.47, .16, .46, .05); }, .022, '#E2AC58'); });
    c.save(); c.translate(heiss * sin(t * 66) * .018, .3); c.rotate(puls * (.045 + heiss * .05)); const k = 1 + puls * .025 + e * .08; c.scale(k * (1 - puls * .025), k * (1 + puls * .03)); c.translate(0, -.3);
    if (heiss) { c.strokeStyle = blink ? '#FF5A36' : '#FFF3C4'; c.lineWidth = .14; c.stroke(P.ganz); }
    const schale = blink ? '#FFD9A0' : '#CFE6EE';
    if (auf > 0) {                                                // der Kuckuck lugt heraus und ruft
      c.strokeStyle = FADEN; c.lineWidth = .06; c.stroke(P.unten); vieleck(c, [-.27, -.13, .27, -.13, .2, .0, -.2, .0], '#5A2E3C');
      const y = -.1 - auf * .13, ruf = abs(sin(t * 13)); oval(c, 0, y, .19, .185, FADEN); oval(c, -.004, y - .005, .162, .158, '#5E80B5'); oval(c, -.05, y - .06, .07, .05, '#8FB0DE'); c.strokeStyle = FADEN; c.lineWidth = .03; c.beginPath(); c.moveTo(-.02, y - .17); c.lineTo(-.05, y - .24); c.moveTo(.01, y - .175); c.lineTo(.02, y - .26); c.stroke();
      oval(c, -.075, y - .015, .052, .054, FADEN); oval(c, .075, y - .015, .052, .054, FADEN); oval(c, -.075, y - .015, .038, .04, '#fff'); oval(c, .075, y - .015, .038, .04, '#fff'); oval(c, -.068, y - .01, .018, .02, FADEN); oval(c, .068, y - .01, .018, .02, FADEN);
      c.beginPath(); c.moveTo(-.05, y + .035); c.lineTo(0, y + .0); c.lineTo(.05, y + .035); c.lineTo(0, y + .06 + ruf * .07); c.closePath(); c.strokeStyle = FADEN; c.lineWidth = .03; c.stroke(); c.fillStyle = '#FFB52E'; c.fill(); if (ruf > .4) oval(c, 0, y + .05, .022, .02, '#8A2B45');
      c.fillStyle = schale; c.fill(P.unten); c.save(); c.translate(.03, -auf * .16); c.rotate(auf * .28); c.strokeStyle = FADEN; c.lineWidth = .055; c.stroke(P.oben); c.fillStyle = schale; c.fill(P.oben); oval(c, -.07, -.3, .05, .03, '#fff', -.5); c.restore();
      c.strokeStyle = FADEN; c.lineWidth = .025; c.stroke(P.unten);
    }
    const flecken = c => { c.fillStyle = '#A86A4C'; c.beginPath(); for (const [x, y, r] of [[.19, -.02, .03], [-.22, .02, .035], [-.2, .17, .025], [.23, .13, .03], [.07, .27, .025], [-.09, .28, .02], ...(auf ? [] : [[.12, -.24, .03], [.02, -.33, .022], [-.05, -.19, .022]])]) { c.moveTo(x + r, y); c.ellipse(x, y, r, r * .8, x * 9, 0, TAU); } c.fill(); };
    if (auf) flecken(c); else teil(c, 'ei' + blink, -.4, -.47, .8, .86, c => { c.translate(.01, .012); c.strokeStyle = FADEN; c.lineWidth = .06; c.stroke(P.ganz); c.translate(-.01, -.012); c.fillStyle = schale; c.fill(P.ganz); oval(c, -.12, -.26, .055, .085, '#F6FCFF', .5); flecken(c); });
    /* Zifferblatt und geschnitzte Zeiger */
    const Y = .055; c.save(); c.translate(0, Y); c.scale(1.22, 1.22); c.translate(0, -Y); oval(c, 0, Y, .17, .17, FADEN); oval(c, 0, Y, .148, .148, '#FFF9EA'); c.fillStyle = '#F39A4A'; c.beginPath(); c.moveTo(0, Y); c.arc(0, Y, .148, -TAU / 4, -TAU / 4 + TAU * min(1, max(.01, u))); c.closePath(); c.fill(); if (fein) { c.strokeStyle = '#8A4B2C'; c.lineWidth = .02; c.beginPath(); for (let i = 0; i < 12; i++) { const w = i / 12 * TAU; c.moveTo(cos(w) * .115, Y + sin(w) * .115); c.lineTo(cos(w) * .135, Y + sin(w) * .135); } c.stroke(); }
    const w = TAU * u; c.save(); c.translate(0, Y); c.save(); c.rotate(w / 6 - .6); c.fillStyle = '#8A4B2C'; c.beginPath(); c.moveTo(-.015, .02); c.quadraticCurveTo(-.045, -.05, 0, -.085); c.quadraticCurveTo(.045, -.05, .015, .02); c.fill(); c.restore(); c.rotate(w); c.fillStyle = FADEN; c.beginPath(); c.moveTo(-.016, .03); c.lineTo(-.014, -.05); c.quadraticCurveTo(-.045, -.08, 0, -.135); c.quadraticCurveTo(.045, -.08, .014, -.05); c.lineTo(.016, .03); c.fill(); c.restore(); oval(c, 0, Y, .025, .025, GOLD); c.restore();
    if (!auf && u > .42) { const q = stufe(u, .42, .74), m = floor(2 + q * 7); c.strokeStyle = FADEN; c.lineWidth = .028; c.beginPath(); for (let i = 0; i < m; i++) { const x = -.275 + i * .06875, y = -.13 + (i % 2 ? .05 : -.03); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    c.restore(); teil(c, 'nest1', -.46, .1, .92, .34, c => nest(c, .215, 1)); c.restore();
  },

  flamme(c, cx, cy, s, form, u, t) {
    const auf = stufe(u, -.15, .1), zu = stufe(u, .5, 1), d = .38 * auf * (1 - zu * .78), P = pfade(), fein = s >= 34, n = ((cx * 3 + cy) | 0) % 7;
    c.save(); c.translate(cx, cy); c.scale(s, s); c.lineCap = c.lineJoin = 'round'; c.globalAlpha *= 1 - stufe(u, .8, 1) * .8;
    arme(c, form, d + .035, .1, 1); c.fillStyle = '#8F2F0C'; c.fill(); arme(c, form, d, .12, 1); c.fillStyle = '#F2761B'; c.fill(); arme(c, form, d * .74, .16, -1); c.fillStyle = '#FFBE33'; c.fill(); const m = arme(c, form, d * .44, .24, 1); c.fillStyle = '#FFF7D6'; c.fill();
    /* Garn springt auf: Schlingen laufen den Arm entlang */
    c.beginPath(); for (const [, x, y] of m) for (const v of [-1, 1]) { for (let i = 0; i <= 16; i++) { const l = i / 32, w = l * TAU * 4, q = v * d * (.62 + .3 * sin(w * 1 + v)), L = l + cos(w + v) * .035 * (l < .5 ? 1 : 0), X = x * L - y * q, Y = y * L + x * q; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } } c.strokeStyle = '#B23C0C'; c.lineWidth = .05; c.stroke(); c.strokeStyle = '#FFE28A'; c.lineWidth = .024; c.stroke();
    if (fein) c.save(), m.forEach(([b, x, y], j) => [-1, 1].forEach(v => { const l = .16 + zuf(b + v + n) * .2, o = d * .8, h = (.1 + zuf(b * 3 + v) * .08) * min(1, u * 2.2 + .35) * (1 - zu * .4), P2 = (a, q) => [x * a - y * q * v, y * a + x * q * v]; garn(c, () => { c.moveTo(...P2(l, o)); c.bezierCurveTo(...P2(l + .02, o + h), ...P2(l + .16, o + h * 1.5), ...P2(l + .15, o + h * .75)); c.bezierCurveTo(...P2(l + .14, o + h * .35), ...P2(l + .06, o + h * .5), ...P2(l + .085, o + h * .85)); }, .03, j % 2 ? '#FFD766' : '#FFF1B8', '#8F2F0C', .03); })), c.restore();
    /* Federn */
    const K = fein ? 5 : 3; for (let i = 0; i < K; i++) { const [, x, y] = m[(i + n) % m.length] || [0, 0, 0], l = ((zuf(i + n) * .7 + u * .5) % 1) * .46, q = (i % 2 ? 1 : -1) * (.1 + zuf(i + 4) * .16 + u * .16); c.save(); c.translate(x * l - y * q, y * l + x * q); c.rotate(zuf(i + n + 2) * TAU + u * 3); const k = .8 + zuf(i) * .4; c.scale(k, k); c.strokeStyle = '#8F2F0C'; c.lineWidth = .04; c.stroke(P.feder); c.fillStyle = i % 2 ? '#FFFDF2' : '#FFD766'; c.fill(P.feder); c.strokeStyle = '#D9772A'; c.lineWidth = .016; c.beginPath(); c.moveTo(0, -.09); c.lineTo(0, .13); c.stroke(); c.restore(); }
    c.restore();
  },

  figur(c, cx, cy, s, f) { KORN = Math.round(korn(c) * s); c.save(); c.translate(cx, cy); c.scale(s, s); f.stimmung === 'raus' ? aufgeribbelt(c, s, f) : wollmaus(c, s, f); c.restore(); },

  /* Saugroboter mit Spitzendeckchen und Porzellanpudel. r: Fahrtrichtung 1..4 */
  sauger(c, cx, cy, s, r = 3, t = 0, kaputt = false) {
    const fein = s >= 34, zick = kaputt ? sin(t * 23) * .012 : 0; c.save(); c.translate(cx + zick * s, cy); c.scale(s, s); c.lineCap = c.lineJoin = 'round'; if (r === 4) c.scale(-1, 1); const seite = r === 2 || r === 4, hoch = r === 1;
    oval(c, .02, .27, .47, .15, 'rgba(46,27,43,.32)');
    /* kreiselnde Bürsten */
    if (!kaputt || sin(t * 9) > 0) { c.strokeStyle = FADEN; c.lineWidth = .03; c.beginPath(); for (const [x, y] of seite ? [[.36, .28], [.4, .02]] : hoch ? [[-.36, -.1], [.36, -.1]] : [[-.32, .3], [.32, .3]]) for (let i = 0; i < 5; i++) { const w = t * 17 + i / 5 * TAU; c.moveTo(x, y); c.lineTo(x + cos(w) * .13, y + sin(w) * .075); } c.stroke(); }
    /* Wanne */
    c.fillStyle = FADEN; c.beginPath(); c.ellipse(0, .16, .465, .235, 0, 0, Math.PI); c.lineTo(-.465, .02); c.ellipse(0, .02, .465, .3, 0, Math.PI, TAU); c.closePath(); c.fill();
    c.fillStyle = '#3F5A62'; c.beginPath(); c.ellipse(0, .14, .435, .225, 0, 0, Math.PI); c.lineTo(-.435, .02); c.lineTo(.435, .02); c.closePath(); c.fill(); c.fillStyle = '#2A3F48'; c.beginPath(); c.ellipse(0, .16, .435, .205, 0, .1, Math.PI - .1); c.ellipse(0, .09, .435, .205, 0, Math.PI - .1, .1, true); c.fill();
    oval(c, 0, .015, .435, .275, '#5F8089'); c.strokeStyle = '#93B4B8'; c.lineWidth = .025; c.beginPath(); c.ellipse(0, .02, .41, .25, 0, 3.3, 4.9); c.stroke();
    /* Gesicht an der Stoßstange */
    if (hoch) { c.strokeStyle = '#1C2C34'; c.lineWidth = .028; c.beginPath(); for (let i = -2; i < 3; i++) { c.moveTo(i * .07, .27 - abs(i) * .012); c.lineTo(i * .07, .33 - abs(i) * .012); } c.stroke(); }
    else { const X = seite ? .24 : 0, k = seite ? .7 : 1; for (const v of [-1, 1]) { const x = X + v * .13 * k, y = .235 - (seite && v > 0 ? .035 : 0); oval(c, x, y, .078 * k, .08, FADEN); oval(c, x, y, .056 * k, .058, kaputt ? '#FFF3C4' : '#BFFBE6'); const px = kaputt ? -v * .03 : seite ? .02 : 0, py = kaputt ? v * .02 : 0; oval(c, x + px * k, y + py, .026, .032, FADEN); } c.strokeStyle = FADEN; c.lineWidth = .026; c.beginPath(); kaputt ? (c.moveTo(X - .07, .345), c.lineTo(X - .03, .325), c.lineTo(X + .01, .345), c.lineTo(X + .05, .325)) : (c.moveTo(X - .05, .325), c.quadraticCurveTo(X, .36, X + .05, .325)); c.stroke(); }
    /* Deckchen */
    const N = 14; c.fillStyle = FADEN; c.beginPath(); for (let i = 0; i < N; i++) { const w = i / N * TAU, x = cos(w) * .27, y = -.02 + sin(w) * .15; c.moveTo(x + .07, y); c.ellipse(x, y, .07, .05, 0, 0, TAU); } c.fill(); c.fillStyle = kaputt ? '#CDBBA0' : CREME; c.beginPath(); for (let i = 0; i < N; i++) { const w = i / N * TAU, x = cos(w) * .27, y = -.025 + sin(w) * .15; c.moveTo(x + .055, y); c.ellipse(x, y, .055, .037, 0, 0, TAU); } c.fill(); oval(c, 0, -.025, .27, .15, kaputt ? '#CDBBA0' : CREME);
    if (fein) { c.fillStyle = '#5F8089'; c.beginPath(); for (let i = 0; i < N; i++) { const w = i / N * TAU; for (const [q, g] of [[.285, .014], [.21, .017]]) { const x = cos(w + (g > .015 ? .2 : 0)) * q, y = -.025 + sin(w + (g > .015 ? .2 : 0)) * q * .55; c.moveTo(x + g, y); c.ellipse(x, y, g, g * .7, 0, 0, TAU); } } c.fill(); }
    /* Porzellanpudel */
    c.translate(0, -.05); c.rotate(kaputt ? .32 + sin(t * 5) * .06 : sin(t * 6) * .035); const teile = () => { c.beginPath(); for (const [x, y, a, b] of [[0, -.02, .13, .05], [-.02, -.12, .115, .085], [.07, -.255, .08, .075], [.03, -.33, .06, .05], [.145, -.235, .055, .035], [-.145, -.19, .045, .045], [.015, -.235, .035, .065]]) { c.moveTo(x + a, y); c.ellipse(x, y, a, b, 0, 0, TAU); } };
    if (hoch) c.scale(-1, 1); teile(); c.strokeStyle = FADEN; c.lineWidth = .05; c.stroke(); c.fillStyle = PORZELLAN; c.fill(); c.fillStyle = KOBALT; c.beginPath(); for (const [x, y, q] of [[-.07, -.13, .024], [.03, -.1, .02], [-.02, -.17, .015], [0, -.02, .02], [-.08, -.02, .016], [.08, -.02, .016]]) { c.moveTo(x + q, y); c.arc(x, y, q, 0, TAU); } c.fill(); oval(c, .19, -.24, .02, .017, FADEN);
    c.strokeStyle = FADEN; c.lineWidth = .02; c.beginPath(); if (kaputt) { c.moveTo(.06, -.28); c.lineTo(.1, -.25); c.moveTo(.1, -.28); c.lineTo(.06, -.25); c.moveTo(-.1, -.17); c.lineTo(-.05, -.13); c.lineTo(-.07, -.09); } else { c.moveTo(.06, -.262); c.quadraticCurveTo(.08, -.245, .1, -.262); } c.stroke();
    if (kaputt) { c.setTransform(c.getTransform().scale(1)); c.rotate(-.32); for (let i = 0; i < 4; i++) { const u = (t * .55 + i / 4) % 1; c.globalAlpha = .75 * (1 - u); oval(c, -.22 + sin(u * 6 + i) * .06, -.02 - u * .62, .06 + u * .1, .055 + u * .09, FADEN); oval(c, -.225 + sin(u * 6 + i) * .06, -.03 - u * .62, .04 + u * .09, .036 + u * .08, '#B9AEB4'); } }
    c.restore();
  },

  rand(c, x0, y0, w, h, s) {
    /* T: hochkant am Handy sieht man sehr weit nach oben und unten */ const M = 14, T = 30, fein = s >= 34; c.save(); c.translate(x0, y0); c.scale(s, s); c.lineCap = c.lineJoin = 'round';
    /* Fischgrätparkett */
    c.fillStyle = '#5C3F35'; c.fillRect(-M - 2, -T, w + 2 * M + 4, h + 2 * T);
    const q = .42, l = 1.68, tne = ['#6B4A3C', '#634336', '#71503F', '#5E3F33']; for (let j = -3; j < (h + 2 * T) / q + 1; j++) for (let i = 0; i < (w + 2 * M) / l + 2; i++) { const v = i % 2, X = -M - 1 + i * l, Y = -T + j * q; c.fillStyle = tne[floor(zuf(i * 31 + j) * 4)]; c.beginPath(); c.moveTo(X, Y + (v ? 0 : l * .5)); c.lineTo(X + l, Y + (v ? l * .5 : 0)); c.lineTo(X + l, Y + (v ? l * .5 : 0) + q - .03); c.lineTo(X, Y + (v ? 0 : l * .5) + q - .03); c.closePath(); c.fill(); if (fein && zuf(i + j * 7) > .55) { c.strokeStyle = 'rgba(40,20,22,.3)'; c.lineWidth = .018; c.beginPath(); c.moveTo(X + .2, Y + (v ? .22 : l * .5 - .02)); c.lineTo(X + 1.1, Y + (v ? .49 : l * .5 - .29)); c.stroke(); } }
    moebel(c, w, h, fein);
    /* Teppichschatten, Fransen links und rechts, Häkelspitze oben und unten */
    c.fillStyle = 'rgba(30,14,22,.4)'; c.fillRect(-.6, -.55, w + 1.35, h + 1.32);
    c.lineCap = 'round'; for (const [f, b] of [[FADEN, .1], [CREME, .055]]) { c.strokeStyle = f; c.lineWidth = b; c.beginPath(); for (let i = 0; i < (h + 1.1) / .115; i++) { const y = -.5 + i * .115, d = (zuf(i) - .5) * .12, L = .3 + zuf(i + 5) * .1; c.moveTo(-.55, y); c.quadraticCurveTo(-.55 - L * .5, y + d, -.55 - L, y + d * .6); c.moveTo(w + .55, y); c.quadraticCurveTo(w + .55 + L * .5, y - d, w + .55 + L, y + d * .6); } c.stroke(); }
    for (const [y, v] of [[-.55, -1], [h + .55, 1]]) for (const [f, k] of [[FADEN, .035], [CREME, 0]]) { c.fillStyle = f; c.beginPath(); for (let i = 0; i < (w + 1.1) / .3; i++) { const x = -.42 + i * .3; c.moveTo(x + .16 + k, y); c.arc(x, y, .16 + k, 0, TAU); c.moveTo(x + .05 + k, y + v * .2); c.arc(x, y + v * .19, .05 + k, 0, TAU); } c.fill(); if (!k && fein) { c.fillStyle = '#7A5A50'; c.beginPath(); for (let i = 0; i < (w + 1.1) / .3; i++) { const x = -.42 + i * .3; for (const o of [-.075, 0, .075]) { c.moveTo(x + o + .025, y + v * (.1 - abs(o) * .5)); c.arc(x + o, y + v * (.1 - abs(o) * .5), .025, 0, TAU); } } c.fill(); } }
    /* bestickte Bordüre */
    c.fillStyle = FADEN; c.fillRect(-.58, -.58, w + 1.16, h + 1.16); c.fillStyle = '#5C2A3C'; c.fillRect(-.55, -.55, w + 1.1, h + 1.1);
    const g = fein ? .05 : .07, F = { '#': ['#8A5A1E', GOLD], o: ['#A08A6A', CREME], g: ['#3F5A4C', SALBEI], r: ['#8C4A50', '#DE8E8A'] };
    const reihe = (text, X, Y, f = '#') => stickbild(c, wort(text).map(z => z.replace(/#/g, f)), F, X, Y, g, fein);
    const band = (x, y, L, senk) => { const n = floor(L / g), z = []; for (let j = 0; j < 7; j++) { let r = ''; for (let i = 0; i < n; i++) { const k = i % 12, a = abs(k - 6); r += j === a || j === a - 6 ? '#' : (k === 0 && j === 1) || (k === 6 && j === 5) ? 'r' : '.'; } z.push(r); } if (senk) { const d = []; for (let i = 0; i < n; i++) d.push(z.map(r => r[i]).join('')); stickbild(c, d, F, x, y, g, fein); } else stickbild(c, z, F, x, y, g, fein); };
    const by = .275 - g * 3.5; band(-.4, -.55 + by, w + .8); band(-.55 + by, .1, h - .1, 1); band(w + by, .1, h - .1, 1);
    if (fein) { const T = ['SCHUHE AUS', 'NICHTS ANFASSEN'], B = T.map(o => wort(o)[0].length * g), luecke = (w - B[0] - B[1]) / 3; reihe(T[0], luecke, h + by, 'o'); reihe(T[1], luecke * 2 + B[0], h + by, 'o'); for (const x of [luecke * .5, luecke * 1.5 + B[0], w - luecke * .5]) reihe('*', x - g * 2.5, h + by, 'r'); } else band(-.4, h + by, w + .8);
    dackel(c, w * .14 - .1); c.strokeStyle = FADEN; c.lineWidth = .05; c.strokeRect(0, 0, w, h); c.strokeStyle = CREME; c.lineWidth = .025; c.setLineDash([.07, .06]); c.strokeRect(-.05, -.05, w + .1, h + .1); c.setLineDash([]);
    c.restore();
  },

  /* Staub im Lampenlicht */
  stimmung(c, B, H, t) {
    c.save();
    const m = min(B, H) * .004; for (let i = 0; i < 12; i++) { const u = (t * (.012 + zuf(i) * .012) + zuf(i + 3)) % 1, x = B * ((zuf(i + 6) + u * .25 + sin(t * .4 + i) * .02) % 1), y = H * ((zuf(i + 11) + sin(t * .23 + i * 2) * .06 + u * .3) % 1), r = m * (.6 + zuf(i + 8) * .9); c.globalAlpha = sin(u * Math.PI) * .6 * (1 - x / B * .6); c.fillStyle = '#FFF0C8'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); if (i % 3 === 0) { c.strokeStyle = '#FFF0C8'; c.lineWidth = max(.6, m * .35); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + m * 3, y - m * 2 * sin(t + i), x + m * 5, y + m * cos(t * .8 + i)); c.stroke(); } }
    c.restore();
  },

  karte(c, B, H, t) {
    const b = B / H, m = b / 2, ich = this, einheit = f => { c.save(); c.scale(H, H); c.lineCap = c.lineJoin = 'round'; f(); c.restore(); }, px = (c, f) => { const k = c.getTransform().a || 1; c.save(); c.scale(1 / k, 1 / k); f(k); c.restore(); };
    const UX = m - .5, UY = .27;                                  // Kuckucksuhr
    vorgemalt(c, B, H, 'hinten', c => {
      c.fillStyle = '#41626A'; c.fillRect(0, 0, b, .8); for (let i = 0; i < 20; i++) { c.fillStyle = i % 2 ? '#4A6D74' : '#3C5B63'; c.fillRect(m - 1.6 + i * .16, 0, .08, .8); } const R = { '#': ['#5C5A62', '#A8787C'], o: ['#6A6A6E', '#D9B8A8'], g: ['#3C5650', '#6E9484'] }; for (let i = -6; i < 7; i++) for (let j = 0; j < 4; j++) stickbild(c, ROSE, R, m + i * .32 + (j % 2) * .16 - .04, .03 + j * .19, .0125, true);
      c.fillStyle = FADEN; c.fillRect(0, .755, b, .06); c.fillStyle = '#8A5A3E'; c.fillRect(0, .765, b, .035); c.fillStyle = '#5C3F35'; c.fillRect(0, .8, b, .2); for (let i = 0; i < 9; i++) { c.strokeStyle = 'rgba(30,14,22,.6)'; c.lineWidth = .008; c.beginPath(); c.moveTo(m + (i - 4) * .2, .8); c.lineTo(m + (i - 4) * .34, 1); c.stroke(); }
      /* Dackelbild */ c.save(); c.translate(m + .385, .15); c.scale(.72, .72); oval(c, .012, .018, .135, .165, 'rgba(20,8,16,.45)'); oval(c, 0, 0, .137, .167, FADEN); oval(c, 0, 0, .125, .155, GOLD); oval(c, 0, 0, .1, .13, '#D9C9A4'); oval(c, 0, .02, .062, .08, '#9A5A34'); for (const v of [-1, 1]) { oval(c, v * .06, .03, .024, .062, '#6E3A22', v * -.2); oval(c, v * .026, -.005, .011, .013, FADEN); } oval(c, 0, .06, .038, .038, '#C98A5C'); oval(c, 0, .045, .019, .014, FADEN); c.restore();
      /* Ohrensessel */ const k = (x, y, B, H, r, f) => { c.fillStyle = FADEN; c.beginPath(); c.roundRect(x - .014, y - .014, B + .028, H + .028, r + .012); c.fill(); c.fillStyle = f; c.beginPath(); c.roundRect(x, y, B, H, r); c.fill(); };
      oval(c, m, .92, .5, .07, 'rgba(20,8,16,.5)'); k(m - .27, .17, .54, .6, .13, '#8E3F52'); k(m - .345, .26, .13, .4, .06, '#7A3446'); k(m + .215, .26, .13, .4, .06, '#7A3446'); k(m - .29, .74, .58, .16, .04, '#7A3446'); for (const [x, y] of [[-.13, .34], [.13, .34], [0, .3], [-.2, .46], [.2, .46]]) oval(c, m + x, y, .012, .012, '#5C2536');
      spitze(c, m, .235, .16, .062, 16, '#8E3F52', .009); k(m - .24, .655, .48, .11, .05, '#A65468'); k(m - .4, .56, .15, .35, .07, '#8E3F52'); k(m + .25, .56, .15, .35, .07, '#8E3F52'); spitze(c, m - .325, .59, .058, .03, 11, '#8E3F52', .009); spitze(c, m + .325, .59, .058, .03, 11, '#8E3F52', .009);
      /* Kuckucksuhr */ k(UX - .1, UY - .08, .2, .2, .015, '#7A4A2E'); c.beginPath(); c.moveTo(UX - .165, UY - .06); c.lineTo(UX, UY - .2); c.lineTo(UX + .165, UY - .06); c.lineTo(UX + .13, UY - .035); c.lineTo(UX, UY - .145); c.lineTo(UX - .13, UY - .035); c.closePath(); c.strokeStyle = FADEN; c.lineWidth = .024; c.stroke(); c.fillStyle = '#A5643A'; c.fill(); for (const v of [-1, 1]) for (let i = 0; i < 3; i++) oval(c, UX + v * (.045 + i * .042), UY - .15 + i * .035, .022, .014, '#8DAA92', v * .7);
    });
    /* Lampe rechts: Lichtkegel, dann Schirm */
    const LX = m + .62;
    einheit(() => { const g = c.createRadialGradient(LX - .02, .42, .02, LX - .1, .48, .8); g.addColorStop(0, `rgba(255,222,140,${.75 + sin(t * 1.3) * .03})`); g.addColorStop(1, 'rgba(255,210,130,0)'); c.fillStyle = g; c.fillRect(0, 0, b, 1);
      const p = sin(t * 3.1) * .32, ruf = (t % 6) < 1.4 ? min(1, sin((t % 6) / 1.4 * Math.PI) * 2) : 0; c.save(); c.translate(UX, UY + .11); c.rotate(p); c.strokeStyle = FADEN; c.lineWidth = .012; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, .15); c.stroke(); oval(c, 0, .165, .034, .034, FADEN); oval(c, 0, .165, .024, .024, GOLD); c.restore();
      for (const v of [-1, 1]) { const y = UY + .2 + v * .025; c.strokeStyle = FADEN; c.lineWidth = .008; c.beginPath(); c.moveTo(UX + v * .06, UY + .12); c.lineTo(UX + v * .06, y); c.stroke(); oval(c, UX + v * .06, y + .025, .017, .032, FADEN); oval(c, UX + v * .06, y + .025, .01, .024, '#8A5636'); }
      oval(c, UX, UY + .045, .062, .062, FADEN); oval(c, UX, UY + .045, .05, .05, CREME); c.strokeStyle = FADEN; c.lineWidth = .009; c.beginPath(); c.moveTo(UX, UY + .045); c.lineTo(UX + cos(t * .4) * .038, UY + .045 + sin(t * .4) * .038); c.moveTo(UX, UY + .045); c.lineTo(UX + .015, UY + .025); c.stroke();
      c.fillStyle = FADEN; c.beginPath(); c.roundRect(UX - .035, UY - .095, .07, .065, .02); c.fill(); if (ruf) { const y = UY - .055 + ruf * .012, k = .6 + ruf * .5; oval(c, UX, y, .034 * k, .034 * k, FADEN); oval(c, UX, y, .026 * k, .026 * k, '#6E93C8'); vieleck(c, [UX - .01, y + .004, UX + .01, y + .004, UX, y + .03 * k], '#FFB52E'); oval(c, UX - .011, y - .006, .005, .006, FADEN); oval(c, UX + .011, y - .006, .005, .006, FADEN); } });
    /* Die Wollmaus strickt */
    const S = H * .5, takt = sin(t * 7); c.save(); c.translate(m * H, .52 * H); c.scale(S, S); KORN = Math.round(korn(c)); wollmaus(c, S, { farbe: { hell: '#FFE27A', voll: '#F5B80F', dunkel: '#8A5F00' }, hut: 2, blick: 3, gang: -1, t, z: .37, stimmung: 'normal', u: 0 }); c.restore();
    einheit(() => { const x = m, y = .6; for (const [f, q] of [[FADEN, .016], ['', 0]]) { c.beginPath(); c.moveTo(x - .075 - q, y); c.lineTo(x + .075 + q, y); c.lineTo(x + .085 + q, .87 + q); c.lineTo(x - .055 - q, .87 + q); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } else { c.save(); c.clip(); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#F4E4C8' : '#C94F45'; c.fillRect(x - .1, y + i * .036, .22, .037); } c.strokeStyle = 'rgba(46,27,43,.28)'; c.lineWidth = .006; c.beginPath(); for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++) { const X = x - .08 + i * .02, Y = y + j * .02; c.moveTo(X, Y); c.lineTo(X + .01, Y + .012); c.lineTo(X + .02, Y); } c.stroke(); c.restore(); } }
      for (const v of [-1, 1]) garn(c, () => { c.moveTo(x + v * .15, y - .075 - v * takt * .012); c.lineTo(x - v * .07, y + .02 + v * takt * .012); }, .014, '#DCE4EA', FADEN, .014); for (const v of [-1, 1]) { oval(c, x + v * .15, y - .075 - v * takt * .012, .02, .02, FADEN); oval(c, x + v * .15, y - .075 - v * takt * .012, .013, .013, ALTROSA); oval(c, x + v * .1, y - .035 - v * takt * .01, .034, .032, FADEN); oval(c, x + v * .1, y - .035 - v * takt * .01, .024, .022, '#FFE27A'); }
      garn(c, () => { c.moveTo(x - .07, y + .01); c.bezierCurveTo(x - .3, .7, x - .2, .98, x - .42, .9); }, .012, '#C94F45', FADEN, .013); });
    vorgemalt(c, B, H, 'vorn', c => {
      /* Stehlampe */ c.fillStyle = FADEN; c.fillRect(LX - .016, .34, .032, .56); c.fillStyle = '#D9AC50'; c.fillRect(LX - .009, .34, .018, .55); c.strokeStyle = FADEN; c.lineWidth = .02; c.beginPath(); for (let i = 0; i <= 14; i++) { const X = LX - .182 + i * .026; c.moveTo(X, .37); c.lineTo(X, .425); } c.stroke(); c.strokeStyle = '#F0C870'; c.lineWidth = .011; c.stroke(); c.beginPath(); c.moveTo(LX - .09, .12); c.quadraticCurveTo(LX - .11, .28, LX - .195, .37); c.quadraticCurveTo(LX, .405, LX + .195, .37); c.quadraticCurveTo(LX + .11, .28, LX + .09, .12); c.closePath(); c.strokeStyle = FADEN; c.lineWidth = .026; c.stroke(); c.fillStyle = '#FFD982'; c.fill(); c.strokeStyle = 'rgba(190,104,36,.6)'; c.lineWidth = .009; c.beginPath(); for (const v of [-.5, 0, .5]) { c.moveTo(LX + v * .13, .125); c.quadraticCurveTo(LX + v * .16, .28, LX + v * .27, .385); } c.stroke();
      /* Beistelltisch */ const TX = m + .6; c.fillStyle = FADEN; c.fillRect(TX - .025, .84, .05, .2); oval(c, TX, .84, .24, .062, FADEN); oval(c, TX, .83, .225, .05, '#A5643A'); spitze(c, TX, .827, .15, .033, 16, '#A5643A', .009);
      px(c, k => { ich.fest(c, (m - 1.04) * k, .53 * k, .4 * k, 3, 3, .42); ich.weich(c, (m - .77) * k, .74 * k, .3 * k, 1, 1, .56); }); knaeuel(c, m - .43, .9, .075, '#C94F45', '#7E2A28');
      /* Häkelborte als Vorhangkante */ for (const [f, q] of [[FADEN, .012], [CREME, 0]]) { c.fillStyle = f; c.beginPath(); c.rect(0, 0, b, .025 + q); for (let i = 0; i < (b - m + 1.17) / .09 + 1; i++) { const x = m - 1.17 + i * .09; c.moveTo(x + .047 + q, .025); c.arc(x, .025, .047 + q, 0, TAU); c.moveTo(x + .014 + q, .083); c.arc(x, .081, .014 + q, 0, TAU); } c.fill(); } c.fillStyle = '#41626A'; c.beginPath(); for (let i = 0; i < (b - m + 1.17) / .09 + 1; i++) for (const o of [-.021, 0, .021]) { const x = m - 1.17 + i * .09 + o, y = .05 - abs(o) * .5; c.moveTo(x + .007, y); c.arc(x, y, .007, 0, TAU); } c.fill();
    });
    this.bombe(c, (m + .6) * H, .73 * H, .27 * H, t, (t * .14) % 1);
    c.save(); for (let i = 0; i < 7; i++) { const u = (t * (.03 + zuf(i) * .02) + zuf(i + 3)) % 1; c.globalAlpha = sin(u * Math.PI) * .8; oval(c, (LX - .55 * zuf(i + 6) + sin(t * .5 + i) * .03) * H, (.75 - u * .4 + zuf(i + 9) * .1) * H, .006 * H, .006 * H, '#FFF0C8'); } c.restore();
  },
};

/* Unterm Sofa liegt der Dackel: Kopf auf der Teppichkante, der Schwanz kommt am anderen Sofaende heraus */
function dackel(c, x) {
  const f = '#9A5A34'; oval(c, x + .05, -.6, .36, .3, 'rgba(20,8,16,.4)'); oval(c, x, -.93, .44, .36, FADEN); oval(c, x, -.94, .39, .31, f);
  for (const v of [-1, 1]) { oval(c, x + v * .43, -.76, .17, .32, FADEN, v * -.3); oval(c, x + v * .43, -.77, .12, .27, '#6E3A22', v * -.3); }
  oval(c, x, -.6, .235, .33, FADEN); oval(c, x, -.61, .19, .285, '#BE7C50'); oval(c, x - .06, -.68, .05, .14, '#D99F70');
  oval(c, x, -.35, .115, .085, FADEN); oval(c, x - .035, -.38, .035, .022, '#D9C4CC');
  for (const v of [-1, 1]) { oval(c, x + v * .17, -.86, .078, .07, FADEN); oval(c, x + v * .17, -.865, .055, .048, '#FFF8E6'); oval(c, x + v * .17 - .012, -.845, .03, .03, FADEN); c.strokeStyle = FADEN; c.lineWidth = .035; c.beginPath(); c.moveTo(x + v * .1, -.99); c.lineTo(x + v * .22, -.96); c.stroke(); }
}
/* Keksdose: Es sind nie Kekse drin */
function keksdose(c, x, y, fein) {
  oval(c, x + .08, y + .1, 1.0, .62, 'rgba(20,8,16,.45)'); oval(c, x, y, .95, .6, FADEN); oval(c, x, y, .89, .54, '#2F5C9C'); oval(c, x, y - .03, .76, .43, FADEN); oval(c, x, y - .02, .72, .39, '#D9C7A4');
  for (const [a, b, r, f, d] of [[-.38, -.08, .2, ALTROSA, '#8C5054'], [-.02, -.16, .18, SALBEI, '#557060'], [.36, -.06, .2, GOLD, '#8E5F1B']]) knaeuel(c, x + a, y + b, r, f, d); for (const [a, b, f] of [[-.12, .16, '#E2574A'], [.12, .2, TAUBE], [.3, .2, CREME], [-.36, .2, KOBALT]]) { oval(c, x + a, y + b, .085, .07, FADEN); oval(c, x + a, y + b, .062, .05, f); oval(c, x + a - .02, y + b, .012, .012, FADEN); oval(c, x + a + .02, y + b, .012, .012, FADEN); }
  const X = x + 1.5, Y = y - .25; oval(c, X + .06, Y + .08, .84, .56, 'rgba(20,8,16,.4)'); oval(c, X, Y, .82, .56, FADEN); oval(c, X, Y - .02, .77, .51, '#3A6CB2'); oval(c, X, Y - .02, .62, .39, CREME); oval(c, X, Y - .02, .57, .35, '#3A6CB2'); if (fein) { druck(c, 'KEKSE', X, Y - .1, .27, CREME, .9); druck(c, 'ehrlich!', X, Y + .13, .15, '#FFD98A', .7); }
}
function druck(c, t, x, y, g, f, b, w = 0) { c.save(); c.translate(x, y); c.rotate(w); c.scale(g / 20, g / 20); c.font = '800 20px Georgia, "Times New Roman", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = f; c.fillText(t, 0, 0, b / g * 20); c.restore(); }
/* Dem Korb ist ein Knäuel entwischt: Faden einmal durchs Zimmer */
function ausreisser(c, w, h) { const x = w * .62, y = h + 8.6; garn(c, () => { c.moveTo(w + 1.5, h * .3 + 1.7); c.bezierCurveTo(w + 4.2, h * .6, w + 1.2, h + 1, w + 1.3, h + 3); c.bezierCurveTo(w + 1.4, h + 5.4, w * .8, h + 4.2, w * .76, h + 5.6); c.bezierCurveTo(w * .7, h + 7.4, w * .92, h + 7.6, w * .84, h + 6.4); c.bezierCurveTo(w * .76, h + 5.4, w * .5, h + 6.4, x, y); }, .05, SALBEI); oval(c, x + .1, y + .12, .62, .56, 'rgba(20,8,16,.4)'); knaeuel(c, x, y, .55, SALBEI, '#557060'); }
/* Kreuzworträtsel mit Lesebrille */
function raetsel(c, x, y, fein) {
  c.save(); c.translate(x, y); c.rotate(-.16); c.fillStyle = 'rgba(20,8,16,.4)'; c.fillRect(-.95, -.68, 2.1, 1.6); c.fillStyle = FADEN; c.fillRect(-1.05, -.8, 2.1, 1.6); c.fillStyle = '#F2E4C4'; c.fillRect(-1, -.75, 2, 1.5); const Z = ['OMA..W', '.K.KEK', 'KEKSO.', '.I.ELL', 'PST!.E'];
  for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) { const b = Z[j][i], X = -.9 + i * .22, Y = -.62 + j * .25; c.fillStyle = FADEN; c.fillRect(X, Y, .215, .245); if (b !== '.') { c.fillStyle = '#FFFBF0'; c.fillRect(X + .015, Y + .015, .185, .215); if (fein) druck(c, b, X + .107, Y + .13, .16, KOBALT, .16); } }
  c.fillStyle = 'rgba(46,27,43,.45)'; for (let i = 0; i < 7; i++) c.fillRect(.5, -.6 + i * .17, .4 - zuf(i) * .16, .05); c.restore();
  c.save(); c.translate(x + .55, y + .62); c.rotate(.3); garn(c, () => { c.ellipse(-.3, 0, .24, .2, 0, 0, TAU); c.moveTo(.54, 0); c.ellipse(.3, 0, .24, .2, 0, 0, TAU); c.moveTo(-.06, -.02); c.quadraticCurveTo(0, -.08, .06, -.02); c.moveTo(-.53, -.04); c.lineTo(-.62, -.62); c.moveTo(.53, -.04); c.lineTo(.62, -.62); }, .05, '#B9402F'); c.fillStyle = 'rgba(226,240,248,.35)'; c.beginPath(); c.ellipse(-.3, 0, .22, .18, 0, 0, TAU); c.ellipse(.3, 0, .22, .18, 0, 0, TAU); c.fill(); c.restore();
}
function schallplatte(c, x, y, fein) {
  c.save(); c.translate(x, y); c.rotate(.12); c.fillStyle = FADEN; c.fillRect(-1.05, -1.02, 2.1, 2.1); c.fillStyle = '#B7793F'; c.fillRect(-1, -.97, 2, 2); c.fillStyle = '#E0A63C'; c.fillRect(-.9, -.87, 1.8, .34); if (fein) { druck(c, 'Schunkeln im Sitzen', 0, -.7, .22, FADEN, 1.66); druck(c, 'Folge 43', 0, .85, .16, CREME, 1); } oval(c, .5, .1, .72, .72, FADEN); for (const r of [.62, .52, .42]) { c.strokeStyle = 'rgba(207,142,140,.35)'; c.lineWidth = .02; c.beginPath(); c.arc(.5, .1, r, 0, TAU); c.stroke(); } oval(c, .5, .1, .25, .25, '#C9534A'); oval(c, .5, .1, .04, .04, CREME); c.restore();
}
/* Fernbedienung, selbstverständlich noch in der Folie */
function fernbedienung(c, x, y) {
  c.save(); c.translate(x, y); c.rotate(.5); c.fillStyle = 'rgba(20,8,16,.4)'; c.fillRect(-.2, -.7, .6, 1.6); c.fillStyle = FADEN; c.beginPath(); c.roundRect(-.29, -.82, .58, 1.6, .12); c.fill(); c.fillStyle = '#4A4550'; c.beginPath(); c.roundRect(-.24, -.77, .48, 1.5, .09); c.fill(); for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) oval(c, -.13 + i * .13, -.34 + j * .19, .042, .042, j ? '#CFC6C0' : ['#E2574A', '#8DAA92', '#F0C052'][i]); c.fillStyle = 'rgba(224,240,248,.24)'; c.beginPath(); c.moveTo(-.4, -.92); c.lineTo(.38, -.88); c.lineTo(.42, .88); c.lineTo(-.36, .92); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = .03; c.beginPath(); c.moveTo(-.33, -.7); c.lineTo(-.1, -.5); c.moveTo(-.3, .1); c.lineTo(.0, .4); c.moveTo(.3, .3); c.lineTo(.36, .8); c.stroke(); c.restore();
}
/* Rund um den Teppich: Sofa mit sehr langem Dackel, Stehlampe, Pantoffeln, Wollkorb, Illustrierte */
function moebel(c, w, h, fein) {
  const m = w / 2;
  /* Licht der Stehlampe auf dem Parkett, zum Rand hin Dunkel */
  const LX = -2.5, LY = h * .42; let g = c.createRadialGradient(w / 2, h / 2, min(w, h) * .5, w / 2, h / 2, max(w, h) * .5 + 6.5); g.addColorStop(0, 'rgba(26,12,20,0)'); g.addColorStop(1, 'rgba(26,12,20,.72)'); c.fillStyle = g; c.fillRect(-16, -30, w + 32, h + 60);
  for (const v of [0, 1]) { g = c.createLinearGradient(0, v ? h + 9 : -9, 0, v ? h + 28 : -28); g.addColorStop(0, 'rgba(30,16,22,0)'); g.addColorStop(1, 'rgba(30,16,22,.92)'); c.fillStyle = g; c.fillRect(-16, v ? h + 9 : -30, w + 32, 21); }
  g = c.createRadialGradient(LX, LY, .2, LX, LY, 4.6); g.addColorStop(0, 'rgba(255,214,130,.55)'); g.addColorStop(1, 'rgba(255,214,130,0)'); c.fillStyle = g; c.fillRect(LX - 5, LY - 5, 10, 10);
  sofa(c, m, w * .36); lampe(c, LX, LY, fein); pantoffeln(c, -2.3, h * .78); korb(c, w + 2.5, h * .3); ausreisser(c, w, h); illustrierte(c, w + 2.4, h * .74, fein); keksdose(c, w * .2, h + 2.7, fein); fernbedienung(c, w * .74, h + 2.6); raetsel(c, w * .28, h + 7.6, fein); schallplatte(c, w * .72, h + 13.5, fein); pantoffeln(c, w * .3, h + 18); knaeuel(c, w * .24, -8.4, .55, TAUBE, '#456280'); raetsel(c, w * .76, -9.4, fein);
}
/* Rundes Häkeldeckchen */
function spitze(c, x, y, a, b, n, loch = '#8B4353', um = .035) { for (const [f, d] of [[FADEN, um], [CREME, 0]]) { c.fillStyle = f; c.beginPath(); for (let i = 0; i < n; i++) { const w = i / n * TAU, X = x + cos(w) * a, Y = y + sin(w) * b, q = a * 2.6 / n; c.moveTo(X + q + d, Y); c.ellipse(X, Y, q + d, q * .85 + d, 0, 0, TAU); } c.fill(); } oval(c, x, y, a, b, CREME); c.fillStyle = loch; c.beginPath(); for (const [k, g] of [[1, .032], [.72, .045], [.42, .036]]) for (let i = 0; i < n * k; i++) { const w = i / floor(n * k + .99) * TAU, X = x + cos(w) * a * k, Y = y + sin(w) * b * k; c.moveTo(X + g * a, Y); c.ellipse(X, Y, g * a, g * a * .8, 0, 0, TAU); } c.fill(); }
function sofa(c, m, b) {
  const unten = -1.12; c.fillStyle = 'rgba(20,8,16,.6)'; c.fillRect(m - b - .4, unten - .2, b * 2 + .8, .75);
  garn(c, () => { c.moveTo(m + b + .1, -.95); c.quadraticCurveTo(m + b + .7, -.9, m + b + .95, -1.35); }, .15, '#9A5A34');
  for (const v of [-1, 1]) for (const o of [.12, .5]) { const x = m + v * (b - o * b * .9); if (o === .5) continue; c.fillStyle = FADEN; c.beginPath(); c.moveTo(x - .17, unten); c.lineTo(x + .17, unten); c.lineTo(x + .1, -.62); c.lineTo(x - .1, -.62); c.fill(); c.fillStyle = '#8A5636'; c.beginPath(); c.moveTo(x - .13, unten); c.lineTo(x + .1, unten); c.lineTo(x + .05, -.65); c.lineTo(x - .07, -.65); c.fill(); oval(c, x, -.92, .14, .06, FADEN); oval(c, x - .01, -.925, .11, .04, '#A9714A'); }
  const rot = '#7F3B4C', hell = '#9A5060'; const klotz = (x, y, B, H, r, f) => { c.fillStyle = FADEN; c.beginPath(); c.roundRect(x - .05, y - .05, B + .1, H + .1, r + .04); c.fill(); c.fillStyle = f; c.beginPath(); c.roundRect(x, y, B, H, r); c.fill(); };
  klotz(m - b, -5.2, b * 2, 3.2, .6, rot); for (const v of [0, 1]) klotz(m - b + .5 + v * (b - .5), -3.2, b - .55, 1.5, .3, hell); klotz(m - b, -1.95, b * 2, .85, .16, rot); for (const v of [-1, 1]) klotz(v < 0 ? m - b - .45 : m + b - .55, -3.7, 1, 2.62, .45, '#8B4353');
  for (let i = 0; i < b * 1.7; i++) for (const [y, o] of [[-1.78, 0], [-4.4, .6]]) stickbild(c, ROSE, { '#': ['#A35A62', '#D98F8C'], o: ['#B9908A', '#F1CDB9'], g: ['#4B5E4C', '#84A287'] }, m - b + .75 + i * 1.12 + o, y, .068, true);
  for (const [x, y, k] of [[m - b * .5, -4.6, 1], [m + b * .5, -4.6, 1], [m - b + .05, -3.0, .55], [m + b - .05, -3.0, .55]]) spitze(c, x, y, .95 * k, .62 * (k < 1 ? .85 : 1), 18);
  /* Fransenkante des Sofas */
  c.strokeStyle = FADEN; c.lineWidth = .09; c.beginPath(); for (let i = 0; i < b * 2 / .11; i++) { const x = m - b + .06 + i * .11; c.moveTo(x, -1.1); c.lineTo(x + (zuf(i) - .5) * .05, -.86); } c.stroke(); c.strokeStyle = GOLD; c.lineWidth = .05; c.stroke(); c.fillStyle = FADEN; c.fillRect(m - b, -1.18, b * 2, .13); c.fillStyle = '#F0C870'; c.fillRect(m - b, -1.155, b * 2, .07);
}
function lampe(c, x, y, fein) {
  oval(c, x + .1, y + .1, .62, .34, 'rgba(20,8,16,.45)'); oval(c, x, y, .58, .32, FADEN); oval(c, x, y - .04, .53, .27, '#A87B2E'); oval(c, x - .05, y - .09, .4, .18, '#D9AC50'); oval(c, x, y - .12, .16, .08, FADEN); c.fillStyle = FADEN; c.fillRect(x - .08, y - 3, .16, 2.9); c.fillStyle = '#C9973C'; c.fillRect(x - .05, y - 3, .1, 2.88); c.fillStyle = '#F4D68C'; c.fillRect(x - .035, y - 3, .03, 2.88);
  const o = y - 2.35, u = y - 1.15; c.strokeStyle = FADEN; c.lineWidth = .1; c.beginPath(); for (let i = 0; i <= 22; i++) { const X = x - 1.02 + i * .0927; c.moveTo(X, u); c.lineTo(X, u + .3 - abs(i - 11) * .006); } c.stroke(); c.strokeStyle = '#F0C870'; c.lineWidth = .055; c.stroke();
  c.beginPath(); c.moveTo(x - .5, o); c.quadraticCurveTo(x - .62, u - .5, x - 1.1, u); c.quadraticCurveTo(x, u + .22, x + 1.1, u); c.quadraticCurveTo(x + .62, u - .5, x + .5, o); c.quadraticCurveTo(x, o - .14, x - .5, o); c.closePath(); c.strokeStyle = FADEN; c.lineWidth = .1; c.stroke(); c.fillStyle = '#F6C765'; c.fill();
  c.strokeStyle = 'rgba(178,92,30,.6)'; c.lineWidth = .035; c.beginPath(); for (const v of [-.66, -.33, 0, .33, .66]) { c.moveTo(x + v * .76, o - .04); c.quadraticCurveTo(x + v * .95, u - .5, x + v * 1.64, u + .1 - abs(v) * .1); } c.stroke(); if (fein) stickbild(c, ROSE, { '#': ['#C9743C', '#D9663C'], o: ['#E0A050', '#FFF0C8'], g: ['#7A7A3C', '#8C9A4C'] }, x - .2, o + .42, .065, true); c.fillStyle = 'rgba(255,248,214,.4)'; c.beginPath(); c.ellipse(x - .3, u - .4, .16, .42, .35, 0, TAU); c.fill();
}
function pantoffeln(c, x, y) { for (const [dx, dy, w] of [[-.42, 0, -.12], [.34, .12, .22]]) { c.save(); c.translate(x + dx, y + dy); c.rotate(w); oval(c, .06, .08, .33, .66, 'rgba(20,8,16,.4)'); oval(c, 0, 0, .33, .66, FADEN); oval(c, 0, 0, .28, .61, '#C9B08C'); oval(c, 0, .22, .19, .3, '#6A3A30'); c.save(); c.beginPath(); c.ellipse(0, -.02, .28, .59, 0, Math.PI, TAU); c.quadraticCurveTo(0, .22, -.28, -.02); c.clip(); for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { c.fillStyle = (i + j) % 2 ? '#4F7168' : '#C9A24B'; c.fillRect(-.3 + i * .1, -.64 + j * .11, .1, .11); } c.restore(); c.strokeStyle = FADEN; c.lineWidth = .045; c.beginPath(); c.moveTo(-.28, -.04); c.quadraticCurveTo(0, .17, .28, -.04); c.stroke(); oval(c, 0, -.12, .11, .1, FADEN); oval(c, -.01, -.13, .085, .075, '#E2574A'); c.restore(); } }
function knaeuel(c, x, y, r, f, d) { oval(c, x + r * .04, y + r * .05, r * 1.06, r * 1.06, FADEN); oval(c, x, y, r, r, f); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); for (const [w, k] of [[.5, d], [-.7, 'rgba(255,255,255,.35)'], [1.7, d]]) { c.save(); c.translate(x, y); c.rotate(w); c.strokeStyle = k; c.lineWidth = r * .07; c.beginPath(); for (let i = -2; i < 3; i++) { c.moveTo(-r * 1.1, i * r * .24); c.quadraticCurveTo(0, i * r * .24 - r * .35, r * 1.1, i * r * .24); } c.stroke(); c.restore(); } c.restore(); }
function korb(c, x, y) {
  oval(c, x + .1, y + .5, 1.0, .42, 'rgba(20,8,16,.45)'); garn(c, () => { c.moveTo(x - .55, y - .45); c.lineTo(x + .35, y - 1.5); }, .06, '#C9D3DA'); garn(c, () => { c.moveTo(x + .5, y - .4); c.lineTo(x - .15, y - 1.55); }, .06, '#C9D3DA'); oval(c, x + .37, y - 1.53, .1, .1, FADEN); oval(c, x + .37, y - 1.53, .07, .07, ALTROSA); oval(c, x - .17, y - 1.58, .1, .1, FADEN); oval(c, x - .17, y - 1.58, .07, .07, ALTROSA);
  knaeuel(c, x - .42, y - .35, .42, SALBEI, '#557060'); knaeuel(c, x + .42, y - .33, .4, GOLD, '#8E5F1B'); knaeuel(c, x, y - .5, .4, TAUBE, '#456280');
  c.beginPath(); c.moveTo(x - .92, y - .2); c.lineTo(x + .92, y - .2); c.lineTo(x + .7, y + .6); c.quadraticCurveTo(x, y + .78, x - .7, y + .6); c.closePath(); c.strokeStyle = FADEN; c.lineWidth = .1; c.stroke(); c.fillStyle = '#7E5230'; c.fill(); for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) { const X = x - .8 + i * .2 + (j % 2) * .1 - 0, Y = y - .08 + j * .18; if (abs(X - x) > .84 - j * .06) continue; oval(c, X, Y, .095, .07, j % 2 ? '#C08A50' : '#D29C5E'); }
  garn(c, () => { c.moveTo(x - .9, y + .1); c.bezierCurveTo(x - 1.5, y + .6, x - 1.0, y + .9, x - 1.3, y + 1.3); c.bezierCurveTo(x - 1.5, y + 1.6, x - 1.0, y + 1.7, x - 1.05, y + 1.4); }, .05, SALBEI);
}
function illustrierte(c, x, y, fein) {
  c.save(); c.translate(x, y); c.rotate(.14); c.fillStyle = 'rgba(20,8,16,.4)'; c.fillRect(-.66, -.85, 1.5, 1.95); c.fillStyle = FADEN; c.fillRect(-.79, -.99, 1.56, 2.0); c.fillStyle = '#F2E4C4'; c.fillRect(-.74, -.94, 1.46, 1.9); c.fillStyle = '#B9402F'; c.fillRect(-.74, -.94, 1.46, .46); c.fillStyle = '#7FA6B4'; c.fillRect(-.64, -.4, 1.26, .92);
  /* Titelbild: der Dackel, stolz */ c.save(); c.beginPath(); c.rect(-.64, -.4, 1.26, .92); c.clip(); oval(c, -.02, .3, .46, .42, FADEN); oval(c, -.02, .3, .42, .38, '#9A5A34'); oval(c, -.36, .22, .12, .26, '#6E3A22', .2); oval(c, .33, .22, .12, .26, '#6E3A22', -.2); oval(c, -.02, .26, .18, .13, '#C98A5C'); oval(c, -.02, .2, .08, .06, FADEN); oval(c, -.18, .06, .04, .05, FADEN); oval(c, .14, .06, .04, .05, FADEN); c.restore();
  if (fein) { druck(c, 'Dackel & Deckchen', -.01, -.71, .25, '#FFF6DC', 1.36); druck(c, '12 Seiten Rätsel,', -.01, .65, .15, FADEN, 1.3); druck(c, '11 davon gelöst', -.01, .83, .15, '#B9402F', 1.3); }
  c.restore();
}
