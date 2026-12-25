/* Bilder der Reise, Kapitel 7: Tusche und Stempelfarbe wie welten/finanzamt.js. Gezeichnet in Feldeinheiten. */
import { TAT } from '../../konfig.js';
import { WUEHL, BENOMMEN } from '../kapitel/finanzamt.js';

const TAU = Math.PI * 2, { sin, cos, abs, min, max, floor } = Math;
const TUSCHE = '#1C2130', PAPIER = '#F6EFDC', ROT = '#C62F2A', BLAU = '#2B4A9B', MESSING = '#D2A544', DURCHSCHLAG = ['#F0DDA6', '#EFB4AE', '#BDD5AF', '#F6EFDC', '#B4C8E0'];
const FELL = '#6E5750', FELLTIEF = '#4C3B3C', FELLHELL = '#A08A7F', PFOTE = '#F2A08E', PFOTETIEF = '#CB7468', NASE = '#FF86A0', GLATZE = '#D9A595', GRAU = '#D8D0C0', ERDE = '#6A4F3E', ERDHELL = '#957255', ERDTIEF = '#33241F', WESTE = '#3F5A50', WESTETIEF = '#2A3F3A', SCHONER = '#2C3246';
const zuf = n => { const v = sin(n * 127.1 + 311.7) * 43758.5453; return v - floor(v); }, sanft = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u)), stufe = (u, a, b) => sanft((u - a) / (b - a)), misch = (a, b, u) => a + (b - a) * u;
const federn = (u, a, b) => { const k = min(1, max(0, (u - a) / (b - a))); return k >= 1 ? 1 : 1 - cos(k * 7.5) * (1 - k) * (1 - k); };   // schießt über und pendelt sich ein

/* Federstrich mit an- und abschwellender Breite, nur für Vorgemaltes */
function feder(c, p, b, farbe = TUSCHE, n = 1) {
  const q = []; for (let i = 0; i < p.length - 2; i += 2) { const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], l = Math.hypot(dx, dy) || 1e-6, k = max(l < .06 ? 1 : 2, min(14, Math.ceil(l / .09))); for (let j = i ? 1 : 0; j <= k; j++) { const u = j / k, w = (zuf(n + i * 7 + j * 3.3) - .5) * b * .5 * sin(u * Math.PI); q.push([p[i] + dx * u - dy / l * w, p[i + 1] + dy * u + dx / l * w]); } }
  const L = [], R = [], m = q.length - 1; for (let i = 0; i <= m; i++) { const a = q[max(0, i - 1)], e = q[min(m, i + 1)], dx = e[0] - a[0], dy = e[1] - a[1], l = Math.hypot(dx, dy) || 1e-6, d = b * .5 * (.45 + .65 * sin(Math.PI * (.12 + .76 * i / m)) + .16 * sin(i * .9 + n * 5)); L.push([q[i][0] - dy / l * d, q[i][1] + dx / l * d]); R.unshift([q[i][0] + dy / l * d, q[i][1] - dx / l * d]); }
  c.fillStyle = farbe; c.beginPath(); L.concat(R).forEach((o, i) => (i ? c.lineTo(o[0], o[1]) : c.moveTo(o[0], o[1]))); c.closePath(); c.fill();
}
const schraffur = (c, x, y, n, dx, dy, lx, ly, b, farbe, s0 = 1) => { for (let i = 0; i < n; i++) { const k = .7 + .5 * zuf(s0 + i); feder(c, [x + dx * i, y + dy * i, x + dx * i + lx * k, y + dy * i + ly * k], b, farbe, s0 + i * 5); } };
const oval = (c, x, y, rx, ry, farbe, w = 0) => { c.fillStyle = farbe; c.beginPath(); c.ellipse(x, y, rx, ry, w, 0, TAU); c.fill(); };
const vieleck = (c, p, farbe, b = 0) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[i], p[i + 1]); c.closePath(); if (b) { c.strokeStyle = TUSCHE; c.lineWidth = b; c.stroke(); } c.fillStyle = farbe; c.fill(); };
const tusch = (c, p, farbe, b = .05) => { c.strokeStyle = TUSCHE; c.lineWidth = b; c.translate(.01, .012); c.stroke(p); c.translate(-.01, -.012); c.fillStyle = farbe; c.fill(p); };
const strich = (c, farbe, b, mal) => { c.strokeStyle = farbe; c.lineWidth = b; c.beginPath(); mal(c); c.stroke(); };
function schrift(c, text, x, y, h, farbe, w = 0, b = 0, art = 'a') { c.save(); c.translate(x, y); c.rotate(w); c.scale(h / 20, h / 20); c.fillStyle = farbe; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = art === 'm' ? '700 20px "Courier New", ui-monospace, monospace' : '800 20px "Arial Narrow", "Helvetica Neue", Arial, sans-serif'; if (b) c.fillText(text, 0, 0, b / h * 20); else c.fillText(text, 0, 0); c.restore(); }
function abdruck(c, wort, x, y, b, h, w, farbe, a = .85) { c.save(); c.translate(x, y); c.rotate(w); c.globalAlpha *= a; c.strokeStyle = farbe; c.lineWidth = h * .11; c.strokeRect(-b / 2, -h / 2, b, h); c.lineWidth = h * .045; c.strokeRect(-b / 2 + h * .14, -h / 2 + h * .14, b - h * .28, h - h * .28); schrift(c, wort, 0, h * .03, h * .62, farbe, 0, b * .82); c.restore(); }
const blatt = (c, x, y, b, h, w, farbe, linien) => { c.save(); c.translate(x, y); c.rotate(w); c.fillStyle = TUSCHE; c.fillRect(-b / 2 - .012, -h / 2 - .01, b + .03, h + .03); c.fillStyle = farbe; c.fillRect(-b / 2, -h / 2, b, h); if (linien) { c.strokeStyle = BLAU; c.globalAlpha *= .55; c.lineWidth = .014; c.beginPath(); for (let i = 1; i < 4; i++) { c.moveTo(-b * .36, -h / 2 + h * i / 4); c.lineTo(b * (i === 3 ? .05 : .36), -h / 2 + h * i / 4); } c.stroke(); } c.restore(); };

/* Unbewegtes je Größe einmal malen, danach nur noch aufdrücken */
const MAPPE = new Map(); let KORN = 64;
function teil(c, name, x0, y0, b, h, male) {
  const K = KORN * 1.25, id = name + '|' + KORN; let v = MAPPE.get(id);
  if (!v) { if (MAPPE.size > 160) MAPPE.clear(); v = document.createElement('canvas'); v.width = max(1, Math.ceil(b * K)); v.height = max(1, Math.ceil(h * K)); const d = v.getContext('2d'); d.lineCap = d.lineJoin = 'round'; d.scale(K, K); d.translate(-x0, -y0); male(d); MAPPE.set(id, v); }
  c.drawImage(v, x0, y0, v.width / K, v.height / K);
}
const korn = c => { const m = c.getTransform(); return Math.hypot(m.a, m.b); }, hol = new Map(), n = d => { let p = hol.get(d); if (!p) hol.set(d, p = new Path2D(d)); return p; };
const auf = (c, cx, cy, s) => { KORN = max(8, Math.round(korn(c) * s)); c.translate(cx, cy); c.scale(s, s); c.lineCap = c.lineJoin = 'round'; };

/* ---------- Kleinkram: Stempel, Aktenstapel, Erdklumpen ---------- */
/* Amtsstempel, Druckfläche unten bei y = .3 */
function amtsstempel(c) {
  teil(c, 'stempel', -.42, -.52, .84, .92, c => {
    tusch(c, n('M-.09-.2C-.05-.05-.1.02-.13.1L.13.1C.1.02.05-.05.09-.2Z'), '#8C4A2B', .06); tusch(c, n('M0-.47C.12-.47.18-.39.18-.31C.18-.21.1-.16 0-.16C-.1-.16-.18-.21-.18-.31C-.18-.39-.12-.47 0-.47Z'), '#A85C36', .06);
    oval(c, -.06, -.36, .05, .035, '#E0A070', -.5); vieleck(c, [-.33, .08, .33, .08, .36, .24, -.36, .24], '#6E3820', .06); c.fillStyle = '#9A5533'; c.fillRect(-.32, .09, .64, .05); vieleck(c, [-.35, .24, .35, .24, .35, .32, -.35, .32], ROT, .045); c.fillStyle = '#F2604A'; c.fillRect(-.34, .245, .5, .025);
    schraffur(c, .16, .11, 5, .035, 0, -.03, .1, .014, 'rgba(28,20,26,.6)', 4);
  });
}
/* Stapel aus n Lagen, Mitte unten bei (0, 0), Breite etwa 1 */
function stapel(c, z, lagen = 5) {
  teil(c, 'stapel' + z + '_' + lagen, -.62, -lagen * .15 - .22, 1.24, lagen * .15 + .3, c => {
    for (let i = 0; i < lagen; i++) { const b = .86 + zuf(z + i) * .16, x = (zuf(z + i + 9) - .5) * .12, y = -i * .15, f = DURCHSCHLAG[(z + i * 2) % 5], k = (zuf(z + i + 4) - .5) * .04; vieleck(c, [x - b / 2, y - .15 + k, x + b / 2, y - .15 - k, x + b / 2, y - k, x - b / 2, y + k], f, .05); if (i % 2 === 0) { vieleck(c, [x - b / 2 + .04, y - .105, x + b / 2 - .015, y - .105, x + b / 2 - .015, y - .035, x - b / 2 + .04, y - .035], '#FBF6E8'); feder(c, [x - b / 2 + .06, y - .07, x + b / 2 - .04, y - .07], .012, 'rgba(60,54,70,.6)', i); } else { c.fillStyle = i % 4 === 1 ? ROT : BLAU; c.fillRect(x - .1, y - .095, .2, .05); } vieleck(c, [x + b / 2 - .1, y - .15 - k, x + b / 2, y - .15 - k, x + b / 2, y - k, x + b / 2 - .05, y - k], 'rgba(66,44,50,.22)'); }
    const o = -lagen * .15; blatt(c, -.12, o - .02, .5, .16, -.08, PAPIER); feder(c, [.12, o - .02, .14, o / 2, .12, .01], .075, TUSCHE, 2); feder(c, [.12, o - .02, .14, o / 2, .12, .01], .042, '#D8352C', 2); oval(c, .12, o - .03, .06, .05, TUSCHE); oval(c, .117, o - .034, .042, .034, '#F0574B');
  });
}
function klumpen(c, x, y, g, nr, w = 0) { c.save(); c.translate(x, y); c.rotate(w); c.scale(g, g); teil(c, 'klumpen' + nr % 4, -.2, -.18, .4, .36, c => { const p = []; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = .13 * (.8 + zuf(nr % 4 * 9 + i) * .4); p.push(cos(a) * r, sin(a) * r * .85); } vieleck(c, p, nr % 4 === 3 ? '#8C7B6C' : ERDE, .05); oval(c, -.035, -.035, .055, .035, nr % 4 === 3 ? '#B9AC9C' : ERDHELL, -.5); }); c.restore(); }
/* Fontäne: k 0..1, danach ist alles wieder unten */
function fontaene(c, k, breit, hoch, anzahl, saat, g = 1) { if (k <= 0 || k >= 1) return; for (let i = 0; i < anzahl; i++) { const v = ((i * .618 + zuf(saat)) % 1) * 2 - 1 + (zuf(saat + i * 3.7) - .5) * .3, h = .5 + zuf(saat * 1.3 + i * 5.1) * .7, y = -4 * hoch * h * k * (1 - k) + k * .2; klumpen(c, v * breit * (.35 + k * .9), y + .5, g * (.6 + zuf(saat + i + 80) * .9), i, k * 9 * v + i); } }
const staub = (c, x, y, r, a) => { c.fillStyle = `rgba(214,190,150,${a})`; c.beginPath(); for (const [i, j, k] of [[-.6, .1, .6], [.1, -.25, .75], [.65, .12, .55], [0, .25, .6]]) { c.moveTo(x + i * r + k * r, y + j * r); c.ellipse(x + i * r, y + j * r, k * r, k * r * .8, 0, 0, TAU); } c.fill(); };

/* ---------- Viecher ---------- */
/* Taten für alle drei: Schlüpfen, Benommenheit, Zerplatzen. liefert false, wenn schon alles gemalt ist */
function haltung(c, q, t, farben) {
  const u = q.uhr;
  if (q.tat === TAT.STIRBT) { const k = min(1, u / 42); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + zuf(i + q.typ * 20) * .7, d = (1 - (1 - k) * (1 - k)) * (.35 + zuf(i + 30) * .4); blatt(c, cos(a) * d, sin(a) * d * .8 - sin(k * Math.PI) * .18 + k * k * .25, .2 * (1 - k * .5), .15 * (1 - k * .5) * (.35 + .65 * abs(cos(k * 9 + i))), a + k * 6 * (zuf(i) - .5), farben[i % farben.length], 0); } if (k < .14) { c.scale(1 + k * 2.4, 1 + k * 1.6); return true; } return false; }
  if (q.tat === TAT.KOMMT) { const k = min(1, u / 72); if (k < .5) { staub(c, 0, .3, .25 + k * .3, .5); const w = sin(t * 34) * .03 * k * 2; vieleck(c, [-.34 - w, .36, -.2, .22 - k * .2, .02, .12 - k * .25, .24, .2 - k * .2, .36 + w, .36], ERDE, .05); for (let i = 0; i < 3; i++) klumpen(c, (i - 1) * .2, .16 - k * .2 - abs(sin(t * 15 + i * 2)) * .12, .6, i, t + i); return false; } const v = federn(k, .5, 1); c.translate(0, (1 - v) * .3); c.translate(0, .35); c.scale(2 - max(.4, v), max(.15, v)); c.translate(0, -.35); }
  if (q.tat === TAT.BETAEUBT) c.rotate(sin(t * 5) * .1);
  return true;
}
const kreisel = (c, q, t, y, r) => { if (q.tat !== TAT.BETAEUBT) return; for (let i = 0; i < 3; i++) { const a = t * 4.4 + i / 3 * TAU; c.save(); c.translate(cos(a) * r, y + sin(a) * r * .32); c.rotate(a); strich(c, TUSCHE, .075, c => { c.moveTo(-.07, .03); c.lineTo(.05, .03); c.arc(.05, 0, .03, 1.57, -1.57, true); c.lineTo(-.05, -.03); }); strich(c, '#E7EDF0', .035, c => { c.moveTo(-.07, .03); c.lineTo(.05, .03); c.arc(.05, 0, .03, 1.57, -1.57, true); c.lineTo(-.05, -.03); }); c.restore(); } };
/* Ein Paar Augen: st 'auf' | 'zu' | 'kringel' | 'boese' */
function augen(c, x1, x2, y, r, px, py, st, t) {
  if (st === 'kringel') { for (const x of [x1, x2]) { oval(c, x, y, r + .02, r + .02, TUSCHE); oval(c, x, y, r, r, '#fff'); strich(c, TUSCHE, .026, c => { for (let i = 0; i <= 12; i++) { const a = i * .85 + t * 6, k = r * .85 * i / 12; i ? c.lineTo(x + cos(a) * k, y + sin(a) * k) : c.moveTo(x, y); } }); } return; }
  for (const x of [x1, x2]) { oval(c, x, y, r + .022, r + .022, TUSCHE); oval(c, x, y, r, r, '#FFFDF4'); oval(c, x + px, y + py, r * .5, r * .55, TUSCHE); }
  if (st === 'boese') { const m = (x1 + x2) / 2; strich(c, TUSCHE, .055, c => { for (const x of [x1, x2]) { const v = x < m ? -1 : 1; c.moveTo(x + v * r * 1.25, y - r * 1.35); c.lineTo(x - v * r * .8, y - r * .5); } }); }
}
/* Letzte Mahnung: Umschlag mit Fensterchen und einer Lasche, die beißt */
function mahnung(c, q, t, fein) {
  const g = t * 9 + q.id, lauf = q.tat === TAT.NORMAL ? sin(g) : 0, r = q.r, seite = r === 2 || r === 4, hinten = r === 1, holt = q.tat === TAT.HOLTAUS, benommen = q.tat === TAT.BETAEUBT, maul = benommen ? .25 : holt ? .95 : .45 + .35 * sin(t * 6 + q.id);
  if (r === 4) c.scale(-1, 1); c.translate(0, -abs(lauf) * .05); c.rotate(lauf * .06);
  strich(c, TUSCHE, .085, c => { for (const v of [-1, 1]) { c.moveTo(v * .15, .2); c.lineTo(v * .17 + (seite ? lauf * v * .1 : 0), .36 - max(0, lauf * v) * .07 + abs(lauf) * .05); c.lineTo(v * .17 + (seite ? lauf * v * .1 + .08 : v * .07), .37 - max(0, lauf * v) * .07 + abs(lauf) * .05); } });
  /* aufgerissene Lasche mit Zähnen */
  if (!hinten) { c.save(); c.translate(seite ? -.04 : 0, -.12); const h = .12 + maul * .3; vieleck(c, [-.4, .02, seite ? .1 : 0, -h - .1, .4, .02], '#7A1E22', .06); vieleck(c, [-.4, .02, seite ? .1 : 0, -h - .1, .4, .02, .3, .02, seite ? .08 : 0, -h + .02, -.3, .02], PAPIER); c.fillStyle = '#FFFDF4'; c.beginPath(); for (let i = 0; i < 4; i++) { const a = (i + .5) / 4, x = -.27 + a * .54, y = -(1 - abs(x - (seite ? .05 : 0)) / .33) * (h - .03); c.moveTo(x - .055, y); c.lineTo(x, y + .11); c.lineTo(x + .055, y); } c.fill(); c.restore(); }
  teil(c, 'mahn' + (hinten ? 1 : 0), -.5, -.2, 1, .52, c => {
    vieleck(c, [-.42, -.12, .42, -.14, .41, .26, -.41, .27], PAPIER, .065); vieleck(c, [.3, -.13, .42, -.14, .41, .26, -.2, .265, .22, .16], 'rgba(120,96,80,.2)');
    if (hinten) { feder(c, [-.41, -.11, 0, .1, .41, -.13], .035, TUSCHE, 3); feder(c, [-.4, .25, -.09, .06], .026, TUSCHE, 4); feder(c, [.4, .25, .09, .06], .026, TUSCHE, 5); oval(c, 0, .08, .085, .08, TUSCHE); oval(c, -.005, .075, .065, .06, ROT); return; }
    c.fillStyle = ROT; c.beginPath(); for (let i = 0; i < 7; i++) { const x = -.42 + i * .12; c.moveTo(x, .27); c.lineTo(x + .055, .27); c.lineTo(x + .095, .2); c.lineTo(x + .04, .2); } c.fill();
    c.fillStyle = '#FFFDF4'; c.beginPath(); for (let i = 0; i < 6; i++) { const x = -.32 + i * .125; c.moveTo(x - .05, -.13); c.lineTo(x, -.22); c.lineTo(x + .05, -.13); } c.strokeStyle = TUSCHE; c.lineWidth = .03; c.stroke(); c.fill(); c.fillStyle = PAPIER; c.fillRect(-.38, -.135, .76, .05);
    if (KORN >= 34) { c.fillStyle = TUSCHE; c.fillRect(.18, -.05, .17, .13); c.fillStyle = '#C9DCE8'; c.fillRect(.19, -.04, .15, .11); }
  });
  if (!hinten) { augen(c, seite ? -.02 : -.14, seite ? .2 : .14, .02, .085, seite ? .03 : 0, .015, benommen ? 'kringel' : 'boese', t); if (fein && !benommen) { if (r === 4) c.scale(-1, 1); abdruck(c, 'MAHNUNG', -.02, .165, .46, .1, -.05, ROT, .9); if (r === 4) c.scale(-1, 1); } }
}
/* Papierflieger, gefaltet aus Formular 08/15; Nase in Flugrichtung */
function flieger(c, q, t, fein) {
  const r = q.r || 3, holt = q.tat === TAT.HOLTAUS, benommen = q.tat === TAT.BETAEUBT, w = sin(t * 3.4 + q.id) * .1; c.translate(0, -.12 + sin(t * 4 + q.id) * .035);
  if (!benommen && q.tat !== TAT.KOMMT) { c.save(); c.globalAlpha = .75; strich(c, TUSCHE, .035, c => { const [dx, dy] = [[0, 1], [0, 1], [-1, 0], [0, -1], [1, 0]][r]; for (const v of [-.14, .14]) { const k = (t * 2.2 + v) % 1; c.moveTo(dx * (.42 + k * .05) + (dy ? v : 0), dy * (.42 + k * .05) + (dx ? v + .1 : 0)); c.lineTo(dx * (.5 + k * .06) + (dy ? v : 0), dy * (.5 + k * .06) + (dx ? v + .1 : 0)); } }); c.restore(); }
  if (r === 2 || r === 4) { if (r === 4) c.scale(-1, 1); c.rotate(w * .8 + (holt ? -.35 : 0));
    teil(c, 'flug2' + (r === 4 ? 'l' : ''), -.52, -.42, 1.04, .84, c => { vieleck(c, [-.42, -.3, .47, .06, -.3, .02], '#D9D2BE', .06); vieleck(c, [-.44, .04, .47, .06, -.12, .3, -.2, .12], '#B9C6CF', .06); vieleck(c, [-.47, -.12, .47, .06, -.2, .13], PAPIER, .06); feder(c, [-.47, -.12, .47, .06], .03, TUSCHE, 3); c.fillStyle = ROT; c.beginPath(); c.moveTo(.47, .06); c.lineTo(.24, -.03); c.lineTo(.26, .08); c.fill(); schraffur(c, -.1, .12, 5, .05, 0, -.02, .1, .016, 'rgba(28,33,48,.5)', 8); if (KORN >= 34) { c.translate(-.2, .02); if (r === 4) c.scale(-1, 1); schrift(c, '08/15', 0, 0, .1, BLAU, r === 4 ? -.16 : .16, .26, 'm'); } });
    augen(c, .08, .17, -.01, .068, .025, .01, benommen ? 'kringel' : 'boese', t);
  } else if (r === 3) { c.rotate(w); c.scale(1, holt ? .8 : 1);
    teil(c, 'flug3', -.54, -.42, 1.08, .88, c => { vieleck(c, [-.47, -.2, 0, -.32, 0, .4], PAPIER, .06); vieleck(c, [.47, -.2, 0, -.32, 0, .4], '#D9D2BE', .06); vieleck(c, [-.13, -.28, .13, -.28, 0, .42], '#F0DDA6', .05); c.fillStyle = ROT; c.beginPath(); c.moveTo(0, .42); c.lineTo(-.06, .22); c.lineTo(.06, .22); c.fill(); feder(c, [-.36, -.17, -.14, -.16], .02, BLAU, 2); feder(c, [-.3, -.1, -.13, -.08], .02, BLAU, 3); schraffur(c, .2, -.2, 5, .05, .015, -.05, .09, .016, 'rgba(28,33,48,.45)', 5); });
    augen(c, -.1, .1, -.08, .078, 0, .025, benommen ? 'kringel' : 'boese', t);
  } else { c.rotate(w); teil(c, 'flug1', -.54, -.46, 1.08, .88, c => { vieleck(c, [-.47, .26, 0, .1, 0, -.4], '#D9D2BE', .06); vieleck(c, [.47, .26, 0, .1, 0, -.4], '#C4BDA9', .06); vieleck(c, [-.47, .26, -.1, .3, 0, -.4], PAPIER, .06); vieleck(c, [.47, .26, .1, .3, 0, -.4], '#E9E0C8', .06); vieleck(c, [-.05, .32, .05, .32, 0, -.3], TUSCHE); if (KORN >= 34) { schrift(c, '08', -.17, .16, .1, BLAU, -.5, 0, 'm'); schrift(c, '15', .17, .16, .1, BLAU, .5, 0, 'm'); } }); }
}
/* Stempelkissen: Blechdose auf Stummelbeinen, der Deckel ist der Oberkiefer, das Kissen die Zunge */
function kissen(c, q, t, fein) {
  const g = t * 6 + q.id, lauf = q.tat === TAT.NORMAL ? sin(g) : 0, r = q.r, seite = r === 2 || r === 4, hinten = r === 1, benommen = q.tat === TAT.BETAEUBT, holt = q.tat === TAT.HOLTAUS, wund = q.hp < q.max && q.max > 1, auf = benommen ? .2 : holt ? 1 : .42 + .22 * sin(t * 3.4 + q.id);
  if (r === 4) c.scale(-1, 1); c.translate(0, -abs(lauf) * .03); c.rotate(lauf * .05);
  c.fillStyle = TUSCHE; c.beginPath(); for (const v of [-1, 1]) c.ellipse(v * .23 + (seite ? lauf * v * .06 : 0), .33 - max(0, lauf * v) * .06, .11, .07, 0, 0, TAU); c.fill();
  const deckel = () => { c.save(); c.translate(0, -.04); c.translate(seite ? -.36 : 0, 0); c.rotate(seite ? -auf * .55 : 0); c.translate(seite ? .36 : 0, seite ? 0 : -auf * .12);
    teil(c, 'deckel' + (hinten ? 1 : 0) + (wund ? 'w' : ''), -.5, -.4, 1, .5, c => { tusch(c, n('M-.42.02L-.4-.2C-.4-.28-.35-.32-.27-.32L.27-.32C.35-.32.4-.28.4-.2L.42.02Z'), '#7F98A6', .065); vieleck(c, [.24, -.31, .33, -.3, .39, -.2, .41, .01, .2, .01], '#5B7280'); c.fillStyle = '#B9CBD3'; c.fillRect(-.31, -.285, .4, .04); if (hinten) { c.fillStyle = TUSCHE; for (const x of [-.24, .24]) c.fillRect(x - .06, -.06, .12, .08); } if (wund) { feder(c, [-.3, -.3, -.2, -.18, -.27, -.1, -.14, .01], .035, TUSCHE, 5); vieleck(c, [.08, -.3, .2, -.31, .16, -.24], TUSCHE); } });
    if (!hinten) augen(c, seite ? .0 : -.15, seite ? .24 : .15, -.13, .095, seite ? .035 : 0, .02, benommen ? 'kringel' : holt || wund ? 'boese' : 'auf', t); else if (fein) { c.fillStyle = PAPIER; c.fillRect(-.16, -.24, .32, .12); schrift(c, 'AMT', 0, -.178, .1, TUSCHE); } c.restore(); };
  if (!hinten) { vieleck(c, [-.38, -.08 - auf * .1, .38, -.08 - auf * .1, .39, .06, -.39, .06], '#241A2E'); if (seite) vieleck(c, [-.38, -.04, .1, -.2 * auf - .06, .38, -.3 * auf - .02, .39, .06], '#241A2E'); }
  teil(c, 'dose' + (hinten ? 1 : 0), -.5, -.1, 1, .46, c => { if (!hinten) { tusch(c, n('M-.36.02C-.3-.07.3-.07.36.02L.36.1L-.36.1Z'), BLAU, .05); c.fillStyle = '#5B7FD6'; c.beginPath(); c.ellipse(-.1, -.005, .16, .022, 0, 0, TAU); c.fill(); } tusch(c, n('M-.43.05L.43.05L.4.27C.4.31.37.33.33.33L-.33.33C-.37.33-.4.31-.4.27Z'), '#7F98A6', .065); vieleck(c, [.2, .055, .42, .055, .39, .3, .1, .32], '#5B7280'); c.fillStyle = '#B9CBD3'; c.fillRect(-.38, .075, .5, .035); c.fillStyle = BLAU; c.beginPath(); c.moveTo(-.24, .05); c.lineTo(-.1, .05); c.lineTo(-.11, .17); c.arc(-.14, .17, .03, 0, Math.PI); c.lineTo(-.18, .1); c.arc(-.21, .13, .025, 0, Math.PI); c.fill(); schraffur(c, .2, .27, 5, .035, -.005, .02, -.11, .016, 'rgba(18,22,34,.65)', 3); });
  deckel();
}

/* ---------- Oberfinanzrat Dr. Wühl ---------- */
const W = {
  leib: 'M-.42-.22C-.78-.16-.98.2-1 .95L1 .95C.98.2.78-.16.42-.22Z', weste: 'M-.46-.2C-.74-.12-.84.3-.86.95L.86.95C.84.3.74-.12.46-.2L.02.42Z', hemd: 'M-.34-.2L.34-.2L.02.46Z',
  kopf: 'M0-1.2C.4-1.2.62-.95.68-.62C.76-.2.46.1 0 .1C-.46.1-.76-.2-.68-.62C-.62-.95-.4-1.2 0-1.2Z', kopfschatten: 'M.36-1.1C.54-1 .65-.82.68-.62C.76-.2.46.1 0 .1C-.26.1-.48 0-.6-.16C-.3-.02.14-.02.38-.26C.6-.48.56-.86.36-1.1Z', glatze: 'M-.46-.9C-.34-1.1-.18-1.18 0-1.18C.2-1.18.36-1.08.47-.88C.3-.78.14-.75 0-.75C-.16-.75-.32-.79-.46-.9Z',
  bart: 'M0-.2C-.1-.29-.3-.3-.42-.16C-.47-.1-.5-.04-.56-.02C-.42.08-.2.07-.06-.05L0-.09L.06-.05C.2.07.42.08.56-.02C.5-.04.47-.1.42-.16C.3-.3.1-.29 0-.2Z', schlips: 'M-.09-.14L.09-.14L.06-.02L.15.36L0 .54L-.15.36L-.06-.02Z',
  pranke: 'M-.2-.16C-.3-.02-.3.12-.2.2C-.08.28.12.28.22.2C.31.1.3-.04.2-.16C.1-.26-.1-.26-.2-.16Z',
};
const KRALLEN = [[-.22, .12, -.5], [-.12, .22, -.25], [.0, .25, 0], [.12, .22, .25], [.22, .12, .5]];
function pranke(c, x, y, w, g = 1) { c.save(); c.translate(x, y); c.rotate(w); c.scale(g, g); teil(c, 'pranke', -.42, -.32, .84, .92, c => { for (const [a, b, d] of KRALLEN) { c.save(); c.translate(a, b); c.rotate(-d); vieleck(c, [-.05, 0, .05, 0, .015, .19, -.015, .19], PAPIER, .045); c.restore(); } tusch(c, n(W.pranke), PFOTE, .065); c.fillStyle = PFOTETIEF; c.beginPath(); c.ellipse(.02, .06, .13, .09, 0, 0, TAU); c.fill(); for (const [a, b] of KRALLEN) oval(c, a * .82, b * .72 + .02, .05, .045, PFOTE); feder(c, [-.17, -.1, -.1, -.17], .03, '#FFC9BC', 2); }); c.restore(); }
/* Hemdsärmel, darüber der schwarze Ärmelschoner mit Gummizug */
function arm(c, x0, y0, x1, y1, bauch = .12) {
  const mx = (x0 + x1) / 2 + (y1 - y0) * bauch * (x0 < 0 ? 1 : -1), my = (y0 + y1) / 2 - (x1 - x0) * bauch * (x0 < 0 ? 1 : -1) + .05, q = u => [(1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * my + u * u * y1];
  const zug = (a, b) => { c.beginPath(); for (let i = 0; i <= 6; i++) { const p = q(a + (b - a) * i / 6); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } };
  zug(0, 1); c.strokeStyle = TUSCHE; c.lineWidth = .44; c.stroke(); c.strokeStyle = '#F4EFE2'; c.lineWidth = .35; c.stroke(); zug(.1, .4); c.strokeStyle = 'rgba(120,130,160,.35)'; c.lineWidth = .1; c.stroke();
  c.lineCap = 'butt'; zug(.42, .97); c.strokeStyle = TUSCHE; c.lineWidth = .47; c.stroke(); c.strokeStyle = SCHONER; c.lineWidth = .38; c.stroke(); zug(.46, .9); c.save(); c.translate(-.07, -.07); c.strokeStyle = '#525C7C'; c.lineWidth = .07; c.stroke(); c.restore(); for (const u of [.43, .93]) { zug(u, u + .06); c.strokeStyle = '#8D95AE'; c.lineWidth = .4; c.stroke(); } c.lineCap = 'round';
}
/* p: dreh -1..1, hinten, neig, augen, braue 0..1 Zorn, mund 0..1, zittern; schaden 0..2 */
function kopf(c, p, schaden, t, fein) {
  const d = p.dreh, x = d * .24;
  teil(c, 'kopf', -.86, -1.3, 1.72, 1.5, c => { tusch(c, n(W.kopf), FELL, .085); c.fillStyle = FELLTIEF; c.fill(n(W.kopfschatten)); c.save(); c.clip(n(W.kopf)); c.fillStyle = GLATZE; c.fill(n(W.glatze)); c.fillStyle = 'rgba(255,240,226,.6)'; c.beginPath(); c.ellipse(-.16, -1.06, .13, .05, -.35, 0, TAU); c.fill(); c.restore(); for (let i = 0; i < 9; i++) feder(c, [-.6 + (i % 3) * .06, -.66 + i * .07, -.5 + (i % 3) * .06, -.74 + i * .07], .03, FELLHELL, i); schraffur(c, .6, -.5, 7, -.015, .06, -.16, .05, .022, 'rgba(24,16,22,.6)', 6); });
  /* Übergekämmte Strähnen: je mehr Schaden, desto mehr stehen sie */
  strich(c, TUSCHE, .045, c => { for (let i = 0; i < 5; i++) { const y = -.84 - i * .062, w = schaden === 2 ? .32 + sin(t * 5 + i) * .05 : schaden * .07; if (schaden === 2 && i % 2) { c.moveTo(-.44 + i * .06, y); c.quadraticCurveTo(-.4 + i * .1, y - .3, -.2 + i * .16 + sin(t * 4 + i) * .03, y - .36); } else { c.moveTo(-.5 + i * .05, y); c.bezierCurveTo(-.2, y - .16 - w, .1, y - .17 - w, .46 - i * .04, y + .03 - w * .4); } } });
  if (p.hinten) { strich(c, FELLHELL, .035, c => { for (let i = 0; i < 6; i++) { const X = -.36 + i * .14; c.moveTo(X, -.42 + (i % 2) * .1); c.lineTo(X + .03, -.54 + (i % 2) * .1); } }); strich(c, TUSCHE, .035, c => { c.moveTo(-.34, -.08); c.quadraticCurveTo(0, .02, .34, -.08); c.moveTo(-.68, -.5); c.lineTo(-.54, -.45); c.moveTo(.68, -.5); c.lineTo(.54, -.45); }); return; }
  if (d) { c.save(); c.translate(d * .5, -.26); c.scale(d, 1); tusch(c, n('M-.3-.2C-.05-.24.22-.16.3-.04C.32.08.1.2-.3.2Z'), FELL, .085); c.restore(); }
  oval(c, x * 1.7, -.17, .4, .2, FELLHELL);
  /* Mund unter dem Schnauzer */
  if (p.mund > .02) { oval(c, x * 1.8, .02, .2 + p.mund * .05, .03 + p.mund * .15, TUSCHE); oval(c, x * 1.8, .04 + p.mund * .05, .13, p.mund * .08, '#C6444A'); c.fillStyle = '#FFFDF4'; if (p.mund > .3) { c.fillRect(x * 1.8 - .1, -.09 + (1 - p.mund) * .08, .085, .09); c.fillRect(x * 1.8 + .015, -.09 + (1 - p.mund) * .08, .085, .09); } if (p.zunge) { c.save(); c.translate(x * 1.8 + .06, .1); c.rotate(-.2 + sin(t * 5) * .1); tusch(c, n('M-.07-.05L.07-.05L.075.14C.07.21-.07.21-.075.14Z'), '#F0707C', .035); c.restore(); } }
  c.save(); c.translate(x * 1.8, -.04 - p.mund * .05); c.scale(1 + p.mund * .06, 1 - p.mund * .1); teil(c, 'bart', -.64, -.36, 1.28, .5, c => { tusch(c, n(W.bart), GRAU, .06); for (const v of [-1, 1]) for (let i = 0; i < 5; i++) feder(c, [v * (.1 + i * .07), -.19 + i * .015, v * (.16 + i * .08), -.04 + i * .008], .02, '#9A9080', i + (v > 0 ? 9 : 0)); }); c.restore();
  /* Hornbrille, dahinter halb geschlossene Lider */
  const y = -.53, r1 = d > 0 ? .19 : .215, r2 = d < 0 ? .19 : .215, a = x * 1.35 - .25, b = x * 1.35 + .25, zuU = p.augen === 'zu' || p.augen === 'jubel', weit = p.augen === 'weit';
  if (p.augen !== 'nackt') { c.save(); c.translate(0, p.brille || 0); strich(c, TUSCHE, .06, c => { c.moveTo(a - r1, y - .03); c.lineTo(-.68, y - .1); c.moveTo(b + r2, y - .03); c.lineTo(.68, y - .1); c.moveTo(a + r1, y - .02); c.quadraticCurveTo((a + b) / 2, y - .09, b - r2, y - .02); }); }
  for (const [X, r] of [[a, r1], [b, r2]]) {
    const v = X === a ? -1 : 1; c.beginPath(); c.roundRect(X - r, y - .16, r * 2, .33, .09); c.fillStyle = '#F8FBF4'; c.fill();
    if (p.augen === 'kringel') strich(c, TUSCHE, .035, c => { for (let i = 0; i <= 14; i++) { const w = i * .8 + t * 7 * v, k = .125 * i / 14; i ? c.lineTo(X + cos(w) * k * 1.1, y + sin(w) * k) : c.moveTo(X, y); } });
    else if (zuU) strich(c, TUSCHE, .05, c => { c.moveTo(X - .1, y + .03); c.quadraticCurveTo(X, y - .03, X + .1, y + .03); });
    else { oval(c, X + d * .06 + (p.blickx || 0), y + .035 + (p.blicky || 0), weit ? .042 : .062, weit ? .042 : .07, TUSCHE); if (fein && !weit) oval(c, X + d * .06 + (p.blickx || 0) - .02, y + .012 + (p.blicky || 0), .018, .018, '#fff'); if (!weit) { c.save(); c.beginPath(); c.roundRect(X - r, y - .16, r * 2, .33, .09); c.clip(); c.translate(X, y - .06 + (p.lid || 0)); c.rotate(v * (-.08 - p.braue * .3) * -1); c.fillStyle = FELL; c.fillRect(-.3, -.3, .6, .3); c.strokeStyle = TUSCHE; c.lineWidth = .035; c.beginPath(); c.moveTo(-.3, 0); c.lineTo(.3, 0); c.stroke(); c.restore(); } }
    if (p.augen !== 'nackt') { c.beginPath(); c.roundRect(X - r, y - .16, r * 2, .33, .09); c.strokeStyle = TUSCHE; c.lineWidth = .085; c.stroke(); c.strokeStyle = '#6B4A38'; c.lineWidth = .035; c.stroke(); if (fein) strich(c, 'rgba(255,255,255,.9)', .025, c => { c.moveTo(X - r * .6, y - .06); c.lineTo(X - r * .3, y - .1); }); }
    if (schaden && v < 0 && p.augen !== 'nackt') strich(c, TUSCHE, .025, c => { c.moveTo(X - .02, y - .02); c.lineTo(X - .16, y - .13); c.moveTo(X - .02, y - .02); c.lineTo(X + .13, y - .1); c.moveTo(X - .02, y - .02); c.lineTo(X - .08, y + .14); c.moveTo(X - .02, y - .02); c.lineTo(X + .12, y + .1); });
  }
  if (p.augen !== 'nackt') c.restore();
  /* Buschige Brauen */
  for (const v of [-1, 1]) { const X = v < 0 ? a : b; c.save(); c.translate(X, y - .235 - (weit ? .07 : 0) + p.braue * .03); c.rotate(v * (.1 - p.braue * .5) * -1 * -1); c.scale(v, 1); teil(c, 'braue', -.28, -.14, .56, .26, c => tusch(c, n('M-.2.02C-.14-.07.1-.1.22-.03C.16-.01.2.03.14.05C.02.02-.12.07-.2.02Z'), GRAU, .05)); c.restore(); }
  /* Nase */
  const nx = d ? d * .82 : 0, ny = d ? -.32 : -.3; oval(c, nx + .01, ny + .012, .165, .14, TUSCHE); oval(c, nx, ny, .135, .112, p.rot ? '#FF5B6E' : NASE); if (fein) oval(c, nx - .045, ny - .045, .04, .026, '#fff');
  if (schaden) { c.save(); c.translate(.34, -.86); c.rotate(.5); teil(c, 'pflaster', -.2, -.1, .4, .2, c => { c.beginPath(); c.roundRect(-.16, -.055, .32, .11, .05); c.strokeStyle = TUSCHE; c.lineWidth = .04; c.stroke(); c.fillStyle = '#F2CFA8'; c.fill(); c.fillStyle = '#FBF3E4'; c.fillRect(-.06, -.05, .12, .1); }); c.restore(); }
  if (schaden === 2) { oval(c, -.5, -.24, .11, .08, 'rgba(20,18,28,.45)', .4); oval(c, .46, -.12, .08, .06, 'rgba(20,18,28,.45)'); }
}
/* Alles, was im Loch steckt. tief: so weit (in Feldern) sitzt er noch im Boden */
function wuehl(c, p, schaden, t, fein) {
  c.save(); c.beginPath(); c.moveTo(-3, -4); c.lineTo(3, -4); c.lineTo(3, .62); c.lineTo(1.02, .62); c.bezierCurveTo(.9, .98, -.9, .98, -1.02, .62); c.lineTo(-3, .62); c.closePath(); c.clip();
  c.translate(p.x || 0, p.tief); c.translate(0, .9); c.rotate(p.neig); c.scale(2 - p.hoch, p.hoch); c.translate(0, -.9); const L = p.L, R = p.R, hintenArm = p.hinten;
  const arme = vorn => { for (const [v, q] of [[-1, L], [1, R]]) if (!!q[3] === !!vorn) { arm(c, v * .66, .06, q[0], q[1], q[4] ?? .14); if (q[5] === 'stempel') { c.save(); c.translate(q[0], q[1]); c.rotate(q[2] + (q[6] || 0)); c.translate(0, -.34); c.scale(1.25, 1.25); amtsstempel(c); c.restore(); } pranke(c, q[0], q[1], q[2], 1.05); } };
  arme(false);
  teil(c, 'leib' + (p.hinten ? 1 : 0), -1.12, -.34, 2.24, 1.4, c => {
    tusch(c, n(W.leib), '#F4EFE2', .085); strich(c, 'rgba(90,110,160,.35)', .02, c => { for (let i = 0; i < 5; i++) for (const v of [-1, 1]) { c.moveTo(v * (.58 + i * .09), -.05 + i * .07); c.lineTo(v * (.7 + i * .07), .95); } });
    if (p.hinten) { tusch(c, n('M-.46-.2C-.74-.12-.84.3-.86.95L.86.95C.84.3.74-.12.46-.2C.2-.12-.2-.12-.46-.2Z'), WESTE, .06); vieleck(c, [.5, -.1, .72, .2, .84, .95, .3, .95], WESTETIEF); feder(c, [0, -.12, .01, .95], .035, TUSCHE, 3); c.fillStyle = TUSCHE; c.fillRect(-.42, .68, .84, .08); blatt(c, -.02, .4, .66, .34, -.06, '#FFE98A'); schrift(c, 'BIN GLEICH', -.02, .34, .13, BLAU, -.06, .58, 'm'); schrift(c, 'ZURÜCK', -.02, .47, .13, BLAU, -.06, .5, 'm'); return; }
    c.fillStyle = '#FFFDF4'; c.fill(n(W.hemd)); tusch(c, n(W.weste), WESTE, .06); vieleck(c, [.5, -.1, .72, .2, .84, .95, .34, .95, .3, .4], WESTETIEF); feder(c, [.02, .42, .03, .95], .035, TUSCHE, 3); for (const y of [.56, .76]) { oval(c, .1, y, .05, .05, TUSCHE); oval(c, .095, y - .005, .034, .034, MESSING); } schraffur(c, .7, .15, 9, .012, .08, -.16, .07, .02, 'rgba(14,20,22,.6)', 3);
    strich(c, TUSCHE, .05, c => { c.moveTo(-.44, .52); c.quadraticCurveTo(-.2, .7, .08, .56); }); strich(c, MESSING, .028, c => { c.moveTo(-.44, .52); c.quadraticCurveTo(-.2, .7, .08, .56); });   // Uhrkette
    /* Orden für besondere Langsamkeit */ vieleck(c, [-.62, .1, -.44, .1, -.47, .3, -.59, .3], ROT, .035); c.fillStyle = PAPIER; c.fillRect(-.55, .11, .045, .18); oval(c, -.53, .37, .1, .1, TUSCHE); oval(c, -.535, .365, .075, .075, MESSING); oval(c, -.55, .35, .025, .02, '#F9E4A4');
  });
  if (!p.hinten) { c.save(); c.translate(p.dreh * .06, 0); c.rotate(schaden ? .18 + schaden * .12 : 0); tusch(c, n(W.schlips), ROT, .05); strich(c, '#F2604A', .035, c => { c.moveTo(-.04, .1); c.lineTo(.07, .02); c.moveTo(-.08, .26); c.lineTo(.09, .13); c.moveTo(-.06, .4); c.lineTo(.1, .28); }); c.restore(); }
  c.save(); c.translate(p.dreh * .05 + (p.kopfx || 0), p.kopfy || 0); c.rotate(p.kopfneig || 0); kopf(c, p, schaden, t, fein); c.restore();
  arme(true); c.restore();
}
/* Hinterer und vorderer Rand des Erdhaufens */
function loch(c, vorn, k = 1) {
  c.save(); c.translate(0, .62); c.scale(k, k); c.translate(0, -.62);
  if (!vorn) teil(c, 'loch', -1.3, .2, 2.6, .85, c => { const p = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + i / 16 * Math.PI, r = 1.14 + (zuf(i) - .5) * .1; p.push(cos(a) * r, .64 + sin(a) * (.36 + zuf(i + 3) * .06)); } vieleck(c, p, ERDE, .07); oval(c, 0, .66, 1, .27, ERDTIEF); });
  else teil(c, 'wall', -1.34, .4, 2.68, .72, c => { const p = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI, r = 1.18 + (zuf(i + 30) - .5) * .12; p.push(cos(a) * r, .64 + sin(a) * (.36 + zuf(i + 33) * .07)); } for (let i = 0; i <= 14; i++) { const a = Math.PI - i / 14 * Math.PI, r = .98 + (zuf(i + 60) - .5) * .06; p.push(cos(a) * r, .62 + sin(a) * (.2 + zuf(i + 63) * .05)); } vieleck(c, p, ERDE, .07); for (let i = 0; i < 13; i++) { const a = .2 + i / 12 * 2.74, x = cos(a) * 1.08, y = .64 + sin(a) * .3; if (i % 3) feder(c, [x - .06, y, x + .06, y - .02], .035, i % 2 ? ERDHELL : ERDTIEF, i); else { oval(c, x, y, .075, .055, TUSCHE); oval(c, x - .005, y - .006, .055, .038, i % 2 ? '#9A8B7C' : ERDHELL); } } });
  c.restore();
}
/* Bebender Erdhügel, unter dem er steckt. k 0..1: wie nah er am Durchbruch ist */
function huegel(c, k, t, bebt) {
  const w = bebt ? sin(t * 47) * .03 * (.4 + k) : 0, h = .3 + k * .28 + abs(sin(t * 13)) * .05; c.save(); c.translate(w, 0);
  c.save(); c.translate(0, .62); c.scale(1 + k * .12, h / .45); teil(c, 'huegel', -1.12, -.62, 2.24, 1, c => { const p = []; for (let i = 0; i <= 18; i++) { const a = Math.PI + i / 18 * Math.PI, r = 1 + (zuf(i + 7) - .5) * .13; p.push(cos(a) * .98 * r, sin(a) * .5 * r); } for (let i = 1; i < 9; i++) { const a = i / 9 * Math.PI; p.push(cos(a) * .98, sin(a) * .22); } vieleck(c, p, ERDE, .07); vieleck(c, [-.8, -.18, -.5, -.42, -.1, -.5, -.3, -.3, -.6, -.1], ERDHELL); for (let i = 0; i < 9; i++) feder(c, [-.7 + i * .17, -.1 - zuf(i) * .16, -.58 + i * .17, -.14 - zuf(i) * .16], .035, i % 2 ? ERDTIEF : ERDHELL, i); }); c.restore();
  strich(c, ERDTIEF, .05 + k * .05, c => { for (let i = 0; i < 5; i++) { const a = Math.PI * (1.12 + i * .19), l = .35 + k * .5; c.moveTo(0, .45); c.lineTo(cos(a) * l * .5 + (i % 2 ? .06 : -.05), .45 + sin(a) * l * .35); c.lineTo(cos(a) * l, .45 + sin(a) * l * .55); } });
  c.restore();
}

/* Wo er zuletzt war: nur fürs Bild gemerkt, damit die Spur hinter ihm liegen bleibt */
const FURCHE = 46, furche = { id: -1, n: 0, x: new Float32Array(FURCHE), y: new Float32Array(FURCHE), t: new Float32Array(FURCHE) }; let untenGemalt = -1;
function spur(c, q, t) {
  const f = furche, N = FURCHE; if (!Number.isFinite(q.x)) return; const l = (f.n - 1 + N) % N; if (f.id !== q.id || !f.n || t < f.t[l] || t - f.t[l] > 3) { f.id = q.id; f.n = 0; }
  if (q.tat === WUEHL.SPUR && (!f.n || Math.hypot(q.x - f.x[l], q.y - f.y[l]) > .28)) { const k = f.n++ % N; f.x[k] = q.x; f.y[k] = q.y; f.t[k] = t; }
  for (let i = max(0, f.n - N); i < f.n; i++) { const k = i % N, alt = t - f.t[k]; if (alt > 3.2 || alt < 0) continue; const x = f.x[k] - q.x, y = f.y[k] - q.y + .3, a = 1 - max(0, alt - 1.8) / 1.4; c.globalAlpha = a; oval(c, x, y, .4, .26, 'rgba(51,36,31,.55)'); klumpen(c, x - .3, y + (zuf(k) - .5) * .2, .95, k, k); klumpen(c, x + .28, y + (zuf(k + 5) - .5) * .2, .85, k + 1, k * 2); klumpen(c, x + (zuf(k + 9) - .5) * .3, y - .08, .7, k + 2, k); } c.globalAlpha = 1;
}
function unten(c, s, q, t) { spur(c, q, t); if (q.tat === WUEHL.SPUR) huegel(c, .12, t, true); else if (q.tat === WUEHL.BEBEN) huegel(c, min(1, q.uhr / 60), t, true); }

function boss(c, cx, cy, s, q, t) {
  const fein = s >= 34, u = q.uhr, tat = q.tat, m = q.max || 1, schaden = q.hp <= m * .34 ? 2 : q.hp <= m * .67 ? 1 : 0; c.save(); auf(c, cx, cy, s);
  if (untenGemalt !== t) unten(c, s, q, t);
  if (tat === WUEHL.SPUR) { fontaene(c, (t * 1.9) % 1, .7, .55, 5, floor(t * 1.9) * 7, .8); fontaene(c, (t * 1.9 + .5) % 1, .7, .4, 4, floor(t * 1.9 + .5) * 11, .7); c.restore(); return; }
  if (tat === WUEHL.BEBEN) { const k = min(1, u / 60); for (const v of [-1, 1]) { const a = stufe(k, v < 0 ? .3 : .5, v < 0 ? .5 : .7); if (a > 0) { c.save(); c.beginPath(); c.rect(-2, -2, 4, 2.42); c.clip(); pranke(c, v * .46 + sin(t * 40 + v) * .02, .62 - a * .5, Math.PI + v * -.2 + sin(t * 9 + v) * .15, 1.05); c.restore(); } } fontaene(c, (t * 2.4) % 1, .9, .5 + k * .5, 6, floor(t * 2.4) * 7, .9); for (const v of [-1, 1]) staub(c, v * (1 + k * .1), .78, .16 + k * .14, .55); c.restore(); return; }
  const r = q.r, atem = sin(t * 2.2), dreh = r === 2 ? 1 : r === 4 ? -1 : 0, p = { dreh, hinten: r === 1, tief: 0, hoch: 1 + atem * .012, neig: 0, augen: 'auf', braue: .35 + schaden * .25, mund: 0, lid: 0, L: [-.92, .6 + atem * .015, .12], R: [.92, .6 - atem * .015, -.12] };
  const blinzelt = (t * .29) % 1 < .03, getroffen = q.immun > 74 && tat < 20; let klatsch = 0;
  if (tat === TAT.NORMAL) { const tipp = max(0, sin(t * 11)) * .05; p.L[1] -= tipp; p.L[3] = 1; p.R[3] = 1; p.R = [.84, .5, -.06, 1, .2, 'stempel', .1]; if (blinzelt) p.augen = 'zu'; p.kopfneig = sin(t * 1.1) * .025; }
  else if (tat === WUEHL.WURF) {                             // holt mit dem Stempel aus, zittert, bis es losgeht
    const k = stufe(u, 0, 26), z = stufe(u, 24, 48); p.R = [misch(.84, .92, k), misch(.5, -.92, k) - z * .06, misch(-.06, -2.5, k) + sin(t * 40) * .05 * z, 1, .1, 'stempel']; p.L = [-.96, .56 - k * .12, .2, 1]; p.neig = -.09 * k - z * .03; p.hoch = 1 + k * .05; p.mund = k * .35; p.braue = 1; p.lid = -.03; p.kopfneig = -.08 * k; p.x = sin(t * 52) * .012 * z;
  } else if (tat === WUEHL.AKTEN) {                          // stemmt einen Stapel
    const k = stufe(u, 0, 30), z = stufe(u, 26, 48), y = misch(.5, -1.06, k); p.L = [-.62, y, misch(0, Math.PI, k) + .2, 1, .3]; p.R = [.62, y + .02, misch(0, Math.PI, k) - .2, 1, .3]; p.hoch = 1 - sin(min(1, u / 14) * Math.PI) * .08 + k * .03; p.mund = .25 + z * .2; p.braue = .9; p.augen = 'auf'; p.blicky = -.03; p.stapel = [k, z]; p.x = sin(t * 30) * .015 * z;
  } else if (tat === TAT.ANGRIFF) {                          // Nachschwung: beide Pranken krachen herunter
    const k = min(1, u / 5), f = federn(u, 3, 24); klatsch = 1 - k; p.L = [misch(-.8, -.98, k), misch(-.6, .66, k), .15, 1]; p.R = [misch(.95, 1.02, k), misch(-.9, .62, k), -.3, 1]; p.neig = .07 * (1 - f) + .02; p.hoch = 1 - .14 * (1 - f) * k; p.mund = 1 - stufe(u, 10, 24) * .8; p.braue = 1; if (u < 14) staub(c, 1.05, .75, .25 + u * .02, .55 - u * .035);
  } else if (tat === WUEHL.GRAEBT) {                         // zwei Schwimmzüge, dann ist er weg
    const k = stufe(u, 12, 46), w = u * .42; p.tief = k * 2.1 - sin(min(1, u / 12) * Math.PI) * .14; p.L = [-.62 + cos(w) * .24, .42 - k * .5 + sin(w) * .24, .5, 1]; p.R = [.62 - cos(w + 3) * .24, .42 - k * .5 + sin(w + 3) * .24, -.5, 1]; p.augen = k > .2 ? 'zu' : 'weit'; p.braue = .6; p.neig = sin(w) * .05;
  } else if (tat === WUEHL.KOMMTHOCH) {                      // schießt heraus, mit allem, was über ihm lag
    const f = federn(u, 0, 26), a = 1 - stufe(u, 14, 30); p.tief = max(-.12, (1 - f) * 1.9 - .12 * a); p.hoch = 1 + a * .14 + max(0, f - 1) * .5; p.L = [misch(-.92, -1.02, a), misch(.6, -.75, a), misch(.12, Math.PI - .5, a), 1]; p.R = [misch(.92, 1.02, a), misch(.6, -.75, a), misch(-.12, Math.PI + .5, a), 1]; p.mund = a; p.braue = 1; p.augen = a > .5 ? 'weit' : 'auf'; p.hinten = false; p.dreh = 0;
  } else if (tat === TAT.KOMMT) {                            // Auftritt: erst bebt es, dann die Pranken, dann rückt er die Brille zurecht
    if (u < 62) { huegel(c, u / 62, t, true); if (u > 26) { c.save(); c.beginPath(); c.rect(-2, -2, 4, 2.42); c.clip(); for (const v of [-1, 1]) pranke(c, v * .46, .62 - stufe(u, v < 0 ? 26 : 38, v < 0 ? 38 : 50) * .52, Math.PI - v * .2 + sin(t * 10 + v) * .15, 1.05); c.restore(); } fontaene(c, (t * 2) % 1, .8, .5, 5, floor(t * 2) * 7, .8); c.restore(); return; }
    const f = federn(u, 62, 98), b = stufe(u, 100, 114) * (1 - stufe(u, 128, 140)); p.tief = max(-.12, (1 - f) * 2); p.hoch = 1 + max(0, f - 1) * .6; p.hinten = false; p.dreh = 0; p.mund = (1 - stufe(u, 84, 98)) * .8; p.R = [misch(.92, .5, b), misch(.6, -.42, b), misch(-.12, 2.2, b), 1]; p.L[3] = 1; p.braue = .3 + (1 - b) * .4; p.augen = u < 88 ? 'zu' : 'auf'; p.brille = .06 * (1 - stufe(u, 112, 120)); p.kopfneig = b * -.06;
  } else if (tat === TAT.BETAEUBT) {                         // zum Schluss schüttelt er sich wach
    const wach = stufe(u, BENOMMEN - 50, BENOMMEN - 30), auf_ = stufe(u, 0, 8); p.tief = .22 * auf_ * (1 - wach * .6) - (u < 8 ? sin(u / 8 * Math.PI) * .2 : 0); p.neig = sin(t * 2.6) * .05 * (1 - wach) + wach * sin(t * 38) * .03; p.kopfneig = sin(t * 2.6 + 1) * .16 * (1 - wach) + wach * sin(t * 38) * .08; p.kopfy = .06; p.augen = wach > .6 ? 'zu' : 'kringel'; p.braue = 0; p.mund = .5 * (1 - wach); p.zunge = wach < .3; p.L = [-1.02, .7, .5, 1]; p.R = [1.02, .7, -.5, 1]; p.hinten = false; p.dreh = 0; p.schwindel = 1 - wach;
  } else if (tat === TAT.STIRBT) { abgang(c, s, q, t, fein); c.restore(); return; }
  if (getroffen && tat !== TAT.BETAEUBT) { p.augen = 'zu'; p.mund = max(p.mund, .7); p.x = sin(t * 60) * .04; p.kopfneig = (p.kopfneig || 0) + .1; p.hinten = false; }
  loch(c, false); wuehl(c, p, schaden, t, fein); if (p.stapel) { const [k, z] = p.stapel; c.save(); c.translate(p.x || 0, misch(.7, -1.18, k) - .06); c.rotate(sin(t * 7) * .05 * z); for (let i = 0; i < 2; i++) { c.save(); c.translate(sin(t * 7 + i) * .02 * z, -i * .6); c.scale(1.25, .85); stapel(c, 3 + i * 4, 4); c.restore(); } c.restore(); pranke(c, p.L[0], p.L[1], p.L[2], 1.05); pranke(c, p.R[0], p.R[1], p.R[2], 1.05); }
  loch(c, true);
  if (tat === WUEHL.GRAEBT) { fontaene(c, (u / 24) % 1, 1.1, 1.1, 9, floor(u / 24) * 9, 1.1); for (const v of [-1, 1]) staub(c, v * 1.1, .78, .2 + (u / 24 % 1) * .12, .55 * (1 - u / 24 % 1)); }
  if (tat === WUEHL.KOMMTHOCH) { fontaene(c, u / 30, 2.3, 1.8, 14, 5, .95); staub(c, -1, .7, .3 + u * .012, max(0, .7 - u * .024)); staub(c, 1, .7, .3 + u * .012, max(0, .7 - u * .024)); }
  if (tat === TAT.KOMMT) fontaene(c, (u - 62) / 34, 2.2, 1.7, 13, 9, .95);
  if (p.schwindel > .05) { c.globalAlpha = p.schwindel; for (let i = 0; i < 5; i++) { const a = t * 3.6 + i / 5 * TAU, x = cos(a) * .82, y = -1.12 + sin(a) * .22; if (i % 2) blatt(c, x, y, .24, .3 * (.4 + .6 * abs(cos(t * 5 + i))), a, DURCHSCHLAG[i % 5], fein); else { c.save(); c.translate(x, y); c.rotate(a); c.scale(.5, .5); amtsstempel(c); c.restore(); } } c.globalAlpha = 1; }
  if (schaden === 2 && tat === TAT.NORMAL) { for (let i = 0; i < 2; i++) { const k = (t * .8 + i * .5) % 1; oval(c, (i ? .62 : -.62) + (i ? 1 : -1) * k * .2, -.9 + k * k * .7 - k * .3, .05, .07, '#9CC9E8', 0); } }
  c.restore();
}
/* 3,6 Sekunden: Die eigene Ablage fällt auf ihn, jemand stempelt GENEHMIGT, und er wird zu den Akten genommen */
function abgang(c, s, q, t, fein) {
  const u = q.uhr, weg = min(1, max(0, (u - 172) / 42)), sink = stufe(u, 174, 208) * 3.1, zu = stufe(u, 44, 92);
  if (u < 100) { const w = u < 40; loch(c, false); wuehl(c, { dreh: 0, hinten: false, tief: zu * .7 - sin(min(1, u / 16) * Math.PI) * .25, hoch: 1 - zu * .12, neig: sin(t * 9) * .05, augen: w ? 'weit' : 'zu', braue: 0, mund: w ? 1 : .6, L: [-.95, w ? -.2 + sin(t * 17) * .2 : -.55, Math.PI - .6, 1], R: [.95, w ? -.2 - sin(t * 17) * .2 : -.55, Math.PI + .6, 1], kopfneig: sin(t * 13) * .1, brille: 0 }, 2, t, fein); loch(c, true); }
  const rand = 1 - stufe(u, 203, 216) * .98; if (u >= 100) loch(c, false, rand);
  c.save(); c.beginPath(); c.moveTo(-3, -6); c.lineTo(3, -6); c.lineTo(3, .5); c.lineTo(1.12, .6); c.bezierCurveTo(1, 1.06, -1, 1.06, -1.12, .6); c.lineTo(-3, .5); c.closePath(); c.clip(); c.translate(0, sink);
  const fall = (a, x, y, z, w, n_ = 5) => { if (u < a) return; const k = min(1, (u - a) / 13), h = (1 - k * k) * 4, f = federn(u, a + 13, a + 32); c.save(); c.translate(x, y - h); c.rotate(w * k); c.scale(1.5 * (1 + (1 - f) * .12 * (k >= 1 ? 1 : 0)), 1.5 * (1 - (1 - f) * .14 * (k >= 1 ? 1 : 0))); stapel(c, z, n_); c.restore(); };
  fall(42, -.52, .84, 1, -.04); fall(56, .56, .88, 7, .05); fall(70, .02, .92, 4, .02, 6); fall(88, -.06, -.2, 2, -.06, 4);
  if (u > 100) for (const v of [-1, 1]) { const a = stufe(u, 102, 112); c.save(); c.globalAlpha = a; pranke(c, v * .98, .2 + sin(t * 6 + v) * .03, v * -.9, .95); c.restore(); }
  if (u > 128) abdruck(c, 'GENEHMIGT', 0, -.02, 1.75, .5, -.13, ROT, .95);
  if (u > 108 && u < 150) { const y = u < 128 ? misch(-3.2, -.62, stufe(u, 112, 128) ** 2) : misch(-.62, -3.4, stufe(u, 134, 150)); c.save(); c.translate(0, y); c.rotate(-.13); c.scale(2.5, 2.1); amtsstempel(c); c.restore(); }
  if (u > 150) { const k = federn(u, 150, 166); c.save(); c.translate(.2, -.84); c.rotate(sin(t * 8) * .12); c.scale(k, k); strich(c, TUSCHE, .075, c => { c.moveTo(0, .1); c.lineTo(0, -.75); }); strich(c, '#A98561', .035, c => { c.moveTo(0, .1); c.lineTo(0, -.75); }); const w = sin(t * 9) * .05; vieleck(c, [0, -.74, .32, -.72 + w, .56, -.78 - w, .55, -.4 - w, .3, -.36 + w, 0, -.4], '#FFFDF4', .055); c.restore(); pranke(c, .2, -.8, Math.PI, .7); }
  c.restore(); if (u > 40) loch(c, true, rand); if (weg > 0 && weg < 1) { fontaene(c, weg, 1.5, .9, 10, 3, 1.1); for (const v of [-1, 1]) staub(c, v * 1.1, .78, .3 - weg * .1, .6 * (1 - weg)); } if (u < 70) for (let i = 0; i < 7; i++) { const k = ((u + i * 9) % 60) / 60; blatt(c, (zuf(i) - .5) * 3 + sin(k * 7 + i) * .2, -2.4 + k * 3, .26, .34 * (.35 + .65 * abs(cos(k * 9 + i))), k * 5 + i, DURCHSCHLAG[i % 5], fein); }
}

export default {
  schatten: false,
  viech(c, typ, cx, cy, s, q, t) { c.save(); auf(c, cx, cy, s); if (haltung(c, q, t, [[PAPIER, '#F2B8B0', PAPIER], [PAPIER, '#E9E0C8', '#F0DDA6'], ['#7F98A6', BLAU, '#5B7280']][typ] || [PAPIER])) { [mahnung, flieger, kissen][typ]?.(c, q, t, s >= 34); if (typ && q.r === 4) c.scale(-1, 1); kreisel(c, q, t, -.42, .3); } c.restore(); },
  boden(c, cx, cy, s, q, t) { untenGemalt = t; c.save(); auf(c, cx, cy, s); unten(c, s, q, t); c.restore(); },
  boss,
  /* Fliegender Stempel, Druckfläche voran */
  geschoss(c, typ, cx, cy, s, q, t) { const w = q.winkel ?? [0, -1.571, 0, 1.571, 3.1416][q.r || 2]; c.save(); auf(c, cx, cy, s); c.rotate(w - Math.PI / 2 + sin(t * 26 + q.id) * .12); c.globalAlpha = .5; strich(c, ROT, .05, c => { for (const x of [-.2, 0, .2]) { c.moveTo(x, -.52); c.lineTo(x, -.7 - abs(sin(t * 20 + x * 9)) * .16); } }); c.globalAlpha = 1; c.scale(1.06, 1.06); amtsstempel(c); c.restore(); },
  /* Aufbrechender Boden */
  zone(c, x, y, s, art, u, heiss, t) {
    c.save(); auf(c, x + s / 2, y + s / 2, s);
    if (!heiss) { c.fillStyle = `rgba(84,58,42,${.16 + u * .34})`; c.fillRect(-.5, -.5, 1, 1); const w = sin(t * 50) * .012 * u; c.translate(w, 0); const l = .14 + u * .4; for (const [f, b] of [['rgba(246,226,186,.55)', .1], [ERDTIEF, .055]]) strich(c, f, b * (.5 + u * .7), c => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .5; c.moveTo(0, 0); c.lineTo(cos(a + .25) * l * .5, sin(a + .25) * l * .5); c.lineTo(cos(a) * l, sin(a) * l); if (u > .4) { c.moveTo(cos(a + .25) * l * .5, sin(a + .25) * l * .5); c.lineTo(cos(a + .7) * l * .8, sin(a + .7) * l * .8); } } }); for (let i = 0; i < 4; i++) klumpen(c, (zuf(i) - .5) * .7, (zuf(i + 7) - .5) * .7 - abs(sin(t * 16 + i * 2)) * .16 * u, .35 + u * .4, i, i + t); }
    else { c.fillStyle = ERDTIEF; c.fillRect(-.5, -.5, 1, 1); const p = []; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = (i % 2 ? .3 : .52) + sin(t * 21 + i) * .03; p.push(cos(a) * r, sin(a) * r); } vieleck(c, p, '#B0522E', .06); const k = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + .2, r = (i % 2 ? .18 : .34) + sin(t * 25 + i) * .03; k.push(cos(a) * r, sin(a) * r); } vieleck(c, k, '#F0C27A'); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + t * 2; klumpen(c, cos(a) * .36, sin(a) * .36, .9, i, a); } }
    c.restore();
  },
  portraet(c, B, H, t) {
    c.save(); c.scale(H, H); c.lineCap = c.lineJoin = 'round'; const b = B / H, m = b * .5; KORN = max(8, Math.round(korn(c) * .36));
    c.fillStyle = '#C9B78C'; c.fillRect(0, 0, b, 1); c.fillStyle = '#B7A276'; for (let i = 0; i < 9; i++) c.fillRect(i * b / 9, 0, b / 18, 1);
    /* Aktenwand hinter ihm, über dem Kopf die Lampe */
    for (let r = 0; r < 3; r++) { const y = .3 + r * .27; c.fillStyle = TUSCHE; c.fillRect(0, y - .245, b, .24); let x = -.02 - r * .03; for (let i = 0; x < b; i++) { const w = .05 + zuf(r * 40 + i) * .035, h = .17 + zuf(r * 40 + i + 7) * .05; c.fillStyle = [ROT, '#3C5E4E', BLAU, '#A8823C', '#5A4746', '#8C6A9A'][floor(zuf(r * 40 + i + 3) * 6)]; c.fillRect(x, y - h, w - .008, h); c.fillStyle = PAPIER; c.fillRect(x + .01, y - h * .8, w - .028, h * .3); c.fillStyle = 'rgba(20,20,34,.28)'; c.fillRect(x + w * .6, y - h, w * .4 - .008, h); x += w; } c.fillStyle = TUSCHE; c.fillRect(0, y - .008, b, .042); c.fillStyle = '#A9764A'; c.fillRect(0, y, b, .026); }
    c.fillStyle = 'rgba(28,22,40,.38)'; c.fillRect(0, 0, b, 1); const g = c.createRadialGradient(m, .36, .05, m, .42, .72); g.addColorStop(0, 'rgba(255,232,170,.85)'); g.addColorStop(1, 'rgba(255,232,170,0)'); c.fillStyle = g; c.fillRect(0, 0, b, 1);
    c.save(); c.translate(m, .6); c.scale(.37, .37); const heb = sin(t * 1.7), k = heb > .9 ? 1 : 0; wuehl(c, { dreh: 0, tief: 0, hoch: 1 + sin(t * 2.2) * .01, neig: -.04, augen: k ? 'zu' : 'auf', braue: .85, mund: .22, kopfneig: -.05 + sin(t * 1.1) * .02, L: [-.78, .52, .2, 1], R: [1.0, -.72 + heb * .05, -2.55 + heb * .06, 1, .1, 'stempel'] }, 0, t, true); c.restore();
    /* Schalter mit Schild, Aktenstapeln und dem Abdruck, vor dem sich alle fürchten */
    c.fillStyle = TUSCHE; c.fillRect(0, .79, b, .21); c.fillStyle = '#8A5A34'; c.fillRect(0, .8, b, .2); c.fillStyle = '#B67E4C'; c.fillRect(0, .8, b, .045); c.fillStyle = 'rgba(28,20,26,.35)'; c.fillRect(0, .85, b, .012); for (let i = 0; i < 9; i++) feder(c, [b * zuf(i), .88 + i * .013, b * zuf(i) + .16, .882 + i * .013], .006, '#6B4226', i);
    c.save(); c.translate(b * .13, .82); c.scale(.27, .27); stapel(c, 3, 6); c.restore(); c.save(); c.translate(b * .885, .82); c.scale(.25, .25); stapel(c, 8, 4); c.restore();
    c.save(); c.translate(m - .02, .905); c.rotate(-.015); c.fillStyle = TUSCHE; c.fillRect(-.306, -.062, .62, .134); c.fillStyle = MESSING; c.fillRect(-.3, -.06, .6, .12); c.fillStyle = '#F2D486'; c.fillRect(-.3, -.06, .6, .014); schrift(c, 'DR. WÜHL', 0, -.018, .062, TUSCHE, 0, .5); schrift(c, 'HEUTE KEINE SPRECHZEIT', 0, .034, .03, TUSCHE, 0, .5, 'm'); c.restore();
    abdruck(c, 'ABGELEHNT', b * .17, .17, .44, .115, -.12, ROT, .95); c.restore();
  },
};
