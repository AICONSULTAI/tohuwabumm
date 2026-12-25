/* Bilder der Reise, Kapitel 8: Risografie wie welten/mond.js. Gezeichnet in Hundertstel-Feldern, der Mittelpunkt ist (0, 0). */
import { TAT } from '../../konfig.js';
import { FLADEN, KREIS } from '../kapitel/mond.js';
import { BENOMMEN } from '../kapitel/finanzamt.js';

const TAU = Math.PI * 2, { sin, cos, abs, min, max, floor } = Math;
const TINTE = '#2A1C73', NACHT = '#1A1150', GELB = '#FFC629', KORALLE = '#FF5546', PAPIER = '#F7F0E1', ROSA = '#FFAFA3', PFLAUME = '#7B2A6B', ORANGE = '#F28A2E', MILCH = '#FFFDF6', BLECH = '#C3B9E2', BLECHTIEF = '#8C7DC6', TEIG = '#A5583A', TEIGHELL = '#CC7F45', TEIGTIEF = '#6E3046', HOLZ = '#E9CFA0', HOLZTIEF = '#B98A6A';
const zuf = n => { const v = sin(n * 127.1 + 11.3) * 43758.5453; return v - floor(v); }, sanft = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u)), stufe = (u, a, b) => sanft((u - a) / (b - a)), misch = (a, b, u) => a + (b - a) * u, grenz = (v, a, b) => max(a, min(b, v));
const federn = (u, a, b) => { const k = grenz((u - a) / (b - a), 0, 1); return k >= 1 ? 1 : 1 - cos(k * 7.5) * (1 - k) * (1 - k); };
const el = (c, x, y, a, b, w = 0) => { c.moveTo(x + a * cos(w), y + a * sin(w)); c.ellipse(x, y, a, b, w, 0, TAU); }, ell = (c, x, y, a, b, farbe, w = 0) => { c.fillStyle = farbe; c.beginPath(); el(c, x, y, a, b, w); c.fill(); };
const hol = new Map(), n = d => { let p = hol.get(d); if (!p) hol.set(d, p = new Path2D(d)); return p; };
const strich = (c, farbe, b, mal) => { c.strokeStyle = farbe; c.lineWidth = b; c.beginPath(); mal(c); c.stroke(); };
/* Druckgang wie im Spielfeld: Farbe leicht verrutscht, Tusche genau. rand: weißer Papierrand um alles, was sich bewegt */
const druck = (c, p, farbe, lw = 4, v = 1.6, rand = 0) => { if (rand) { c.strokeStyle = PAPIER; c.lineWidth = lw + rand * 2; c.stroke(p); } c.fillStyle = farbe; c.translate(v, v * .8); c.fill(p); c.translate(-v, -v * .8); if (lw) { c.lineWidth = lw; c.strokeStyle = NACHT; c.stroke(p); } };
function raster(c, x, y, b, h, p, dichte) { c.beginPath(); for (let j = 0, yy = y + p / 4; yy < y + h; j++, yy += p / 2) for (let xx = x + (j % 2 ? p * .75 : p * .25); xx < x + b; xx += p) { const q = dichte((xx - x) / b, (yy - y) / h) * p * .5; if (q > p * .04) { c.moveTo(xx + q, yy); c.arc(xx, yy, q, 0, TAU); } } c.fill(); }
/* Welliger Rand eines Teigfladens */
function fladen(rx, ry, saat, wellen = .035, zahl = 26) { const q = [], p = new Path2D(); for (let i = 0; i < zahl; i++) { const a = i / zahl * TAU, k = 1 + (zuf(saat + i) - .5) * 2 * wellen; q.push([cos(a) * rx * k, sin(a) * ry * k]); } const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; p.moveTo(...m(q[zahl - 1], q[0])); q.forEach((a, i) => p.quadraticCurveTo(...a, ...m(a, q[(i + 1) % zahl]))); p.closePath(); return p; }

/* Unbewegtes je Größe einmal drucken */
const MAPPE = new Map(); let KORN = .6;
function teil(c, name, x0, y0, b, h, male) {
  const K = KORN * 1.2, id = name + '|' + floor(KORN * 200); let v = MAPPE.get(id);
  if (!v) { if (MAPPE.size > 160) MAPPE.clear(); v = document.createElement('canvas'); v.width = max(1, Math.ceil(b * K)); v.height = max(1, Math.ceil(h * K)); const d = v.getContext('2d'); d.lineCap = d.lineJoin = 'round'; d.scale(K, K); d.translate(-x0, -y0); male(d); MAPPE.set(id, v); }
  c.drawImage(v, x0, y0, v.width / K, v.height / K);
}
const korn = c => { const m = c.getTransform(); return Math.hypot(m.a, m.b); };
const auf = (c, cx, cy, s) => { KORN = max(.08, korn(c) * s / 100); c.translate(cx, cy); c.scale(s / 100, s / 100); c.lineCap = c.lineJoin = 'round'; };

/* ---------- Kleinkram ---------- */
const stern = (c, x, y, r, w, farbe, b = 0) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = w + i / 10 * TAU - 1.57, k = i % 2 ? r * .45 : r; c.lineTo(x + cos(a) * k, y + sin(a) * k); } c.closePath(); if (b) { c.strokeStyle = NACHT; c.lineWidth = b; c.stroke(); } c.fillStyle = farbe; c.fill(); };
function glocke(c, x, y, g, w, riss = 0) {
  c.save(); c.translate(x, y); c.rotate(w); c.scale(g, g); ell(c, sin(w * 3) * 3 - w * 6, 29, 6, 6, NACHT); ell(c, sin(w * 3) * 3 - w * 6, 28, 3.6, 3.6, KORALLE);
  teil(c, 'glocke' + riss, -24, -14, 48, 48, c => { strich(c, NACHT, 9, c => { c.moveTo(-6, 1); c.quadraticCurveTo(0, -12, 6, 1); }); strich(c, KORALLE, 4, c => { c.moveTo(-6, 1); c.quadraticCurveTo(0, -12, 6, 1); }); druck(c, n('M-9 1L9 1C12 8 13 15 18 23C19 26 17 27 14 27L-14 27C-17 27-19 26-18 23C-13 15-12 8-9 1Z'), GELB, 4.5); c.fillStyle = ORANGE; c.fill(n('M4 2L9 2C12 9 13 16 18 24L14 26L4 26C8 17 6 9 4 2Z')); c.fillStyle = MILCH; c.fill(n('M-7 5L-4 5C-5 12-7 17-10 21L-13 21C-9 15-8 10-7 5Z')); if (riss) strich(c, NACHT, 2.6, c => { c.moveTo(1, 26); c.lineTo(-2, 18); c.lineTo(4, 13); c.lineTo(0, 7); }); });
  c.restore();
}
function keil(c, x, y, g, w) { c.save(); c.translate(x, y); c.rotate(w); c.scale(g, g); teil(c, 'keil', -30, -26, 60, 52, c => { druck(c, n('M-24 2L16-18Q24-12 24-2L24 14L-24 18Z'), ORANGE, 4.5, 1.4, 2); c.fillStyle = GELB; c.fill(n('M-22 3L16-16Q22-11 22-2Z')); c.fillStyle = '#FFE08A'; c.fillRect(-22, 3, 44, 11); c.fillStyle = PFLAUME; c.beginPath(); el(c, -8, 9, 4, 3.4); el(c, 9, 7, 5, 4); el(c, 8, -7, 4, 2.6); c.fill(); }); c.restore(); }
function wolke(c, x, y, r, a, farbe = '247,240,225') { c.fillStyle = `rgba(${farbe},${a})`; c.beginPath(); for (const [i, j, k] of [[-.6, .1, .6], [.1, -.28, .78], [.68, .1, .55], [0, .28, .6]]) el(c, x + i * r, y + j * r, k * r, k * r * .85); c.fill(); }
/* Fliege: Trabant, und einer davon sitzt am Steuer */
function fliege(c, x, y, g, t, i, mitHelm = 0) {
  c.save(); c.translate(x, y); c.scale(g, g); const f = sin(t * 60 + i) * .35; const g1 = mitHelm ? 1.5 : 1; for (const v of [-1, 1]) { ell(c, v * 7 * g1 * (mitHelm ? 1.35 : 1), mitHelm ? 1 : -6, 8.8 * g1, 5.2 * g1, NACHT, v * (-.7 - f)); ell(c, v * 7 * g1 * (mitHelm ? 1.35 : 1), mitHelm ? 1 : -6, 7.2 * g1, 3.6 * g1, '#fff', v * (-.7 - f)); }
  c.fillStyle = PAPIER; c.beginPath(); el(c, 0, 1, 8.6, 10); el(c, 0, -7, 10.6, 7.6); c.fill(); ell(c, 0, 1, 7, 8.4, NACHT); strich(c, BLECHTIEF, 1.8, c => { c.moveTo(-5, 3); c.lineTo(5, 3); c.moveTo(-4, 6.4); c.lineTo(4, 6.4); }); ell(c, 0, -7, 7, 6, NACHT); ell(c, -4.4, -8, 4.6, 5, KORALLE); ell(c, 4.4, -8, 4.6, 5, KORALLE); ell(c, -5.6, -10, 1.6, 1.6, '#fff'); ell(c, 3.2, -10, 1.6, 1.6, '#fff');
  if (mitHelm) { strich(c, NACHT, 2.4, c => el(c, 0, -7, 13, 12)); ell(c, 0, -7, 12, 11, 'rgba(220,240,255,.16)'); strich(c, '#fff', 2, c => c.arc(0, -7, 8.5, 3.5, 4.5)); } c.restore();
}

/* ---------- Viecher ---------- */
function haltung(c, q, t, farben) {
  const u = q.uhr;
  if (q.tat === TAT.STIRBT) { const k = min(1, u / 42); if (k < .14) { c.scale(1 + k * 2.4, 1 + k * 1.6); return true; } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + zuf(i + q.typ * 20) * .7, d = (1 - (1 - k) * (1 - k)) * (36 + zuf(i + 30) * 38), g = 1 - k * .7; if (i % 3) { ell(c, cos(a) * d, sin(a) * d * .8, 9 * g + 2.5, 9 * g + 2.5, NACHT); ell(c, cos(a) * d, sin(a) * d * .8, 9 * g, 9 * g, farben[i % farben.length]); } else stern(c, cos(a) * d, sin(a) * d * .8, 12 * g, k * 5 + i, GELB, 4); } return false; }
  if (q.tat === TAT.KOMMT) { const k = min(1, u / 72); if (k < .5) { const w = sin(t * 34) * 3 * k * 2; ell(c, 0, 26, 24 + k * 26, 11 + k * 10, 'rgba(26,17,80,.35)'); ell(c, 0, 24, 20 + k * 24, 9 + k * 9, NACHT); strich(c, BLECH, 4, c => el(c, w, 24, 22 + k * 24, 10 + k * 9)); for (let i = 0; i < 4; i++) { const h = abs(sin(t * 13 + i * 2)) * 18 * (k * 2); ell(c, (i - 1.5) * 13, 20 - h, 6, 5, NACHT); ell(c, (i - 1.5) * 13, 19.4 - h, 4, 3.2, BLECH); } return false; } const v = federn(k, .5, 1); c.translate(0, 34); c.scale(2 - max(.4, v), max(.15, v)); c.translate(0, -34); }
  if (q.tat === TAT.BETAEUBT) c.rotate(sin(t * 5) * .1);
  return true;
}
const kreisel = (c, q, t, y, r) => { if (q.tat !== TAT.BETAEUBT) return; for (let i = 0; i < 3; i++) { const a = t * 4.4 + i / 3 * TAU; stern(c, cos(a) * r, y + sin(a) * r * .32, 9, a, i ? GELB : MILCH, 4.5); } };
/* Augen: st 'auf' | 'boese' | 'kringel' | 'zu' */
function augen(c, x1, x2, y, r, px, py, st, t, lw = 3) {
  for (const x of [x1, x2]) {
    if (st === 'zu') { strich(c, NACHT, lw * 1.2, c => { c.moveTo(x - r * .8, y); c.quadraticCurveTo(x, y + r * .7, x + r * .8, y); }); continue; }
    ell(c, x, y, r + lw * .6, r + lw * .6, NACHT); ell(c, x, y, r, r, MILCH);
    if (st === 'kringel') strich(c, NACHT, lw * .8, c => { for (let i = 0; i <= 12; i++) { const a = i * .85 + t * 6, k = r * .85 * i / 12; i ? c.lineTo(x + cos(a) * k, y + sin(a) * k) : c.moveTo(x, y); } });
    else { ell(c, x + px, y + py, r * .52, r * .58, NACHT); ell(c, x + px - r * .18, y + py - r * .22, r * .18, r * .18, '#fff'); }
  }
  if (st === 'boese') { const m = (x1 + x2) / 2; strich(c, NACHT, lw * 1.5, c => { for (const x of [x1, x2]) { const v = x < m ? -1 : 1; c.moveTo(x + v * r * 1.2, y - r * 1.4); c.lineTo(x - v * r * .7, y - r * .5); } }); }
}
/* Mondmaus: riesige Ohren mit Kratern, ihr Schwanz ist ein Fahnenmast. Sie war zuerst hier. */
function maus(c, q, t, fein) {
  const g = t * 13 + q.id, lauf = q.tat === TAT.NORMAL ? sin(g) : 0, r = q.r, seite = r === 2 || r === 4, hinten = r === 1, benommen = q.tat === TAT.BETAEUBT, holt = q.tat === TAT.HOLTAUS, st = benommen ? 'kringel' : holt ? 'boese' : 'auf';
  if (r === 4) c.scale(-1, 1); c.translate(0, -abs(lauf) * 4); if (holt) c.scale(1.08, .88);
  const fahne = () => { const w = sin(t * 7 + q.id) * 3, x = seite ? -33 : 26; strich(c, PAPIER, 9, c => { c.moveTo(seite ? -20 : 12, 22); c.quadraticCurveTo(x - 4, 24, x, -34); }); strich(c, NACHT, 5, c => { c.moveTo(seite ? -20 : 12, 22); c.quadraticCurveTo(x - 4, 24, x, -34); }); const v = seite ? -1 : 1, p = [x, -35, x + v * 13, -33 + w, x + v * 21, -37 - w, x + v * 21, -21 - w, x + v * 13, -17 + w, x, -19]; c.beginPath(); for (let i = 0; i < 12; i += 2) c.lineTo(grenz(p[i], -46, 46), p[i + 1]); c.closePath(); c.strokeStyle = NACHT; c.lineWidth = 5; c.stroke(); c.fillStyle = KORALLE; c.fill(); ell(c, x + v * 9, -26, 3.4, 3.4, GELB); };
  if (!hinten) fahne(); strich(c, NACHT, 9, c => { for (const v of [-1, 1]) { c.moveTo(v * 10, 30); c.lineTo(v * 11 + (seite ? lauf * v * 8 : 0), 37 - max(0, lauf * v) * 6 + abs(lauf) * 4); } });
  teil(c, 'maus' + (hinten ? 'h' : seite ? 's' : 'v'), -50, -50, 100, 90, c => {
    const FELL = '#8577BE', HELL = '#B9AEE2';
    for (const v of seite ? [.35, -1] : [-1, 1]) { const x = v * (seite ? 14 : 23) - (seite ? 4 : 0), y = v > 0 && seite ? -26 : -22; ell(c, x, y, 21.5, 21.5, PAPIER); ell(c, x, y, 18.5, 18.5, NACHT); ell(c, x + 1, y + .8, 15, 15, FELL); if (!hinten) { ell(c, x + 1, y + 1.5, 10.5, 10.5, ROSA); ell(c, x - 3, y - 2, 3, 2.4, '#E98A86'); ell(c, x + 5, y + 4, 2.4, 2, '#E98A86'); } else { ell(c, x - 4, y - 3, 3.4, 2.8, '#5D4F99'); ell(c, x + 5, y + 3, 2.6, 2.2, '#5D4F99'); } }
    const leib = seite ? 'M-24 32C-32 8-18-14 4-14C20-14 30-4 42 8C44 12 41 15 36 16C32 28 24 33 14 34L-14 34C-20 34-23 33-24 32Z' : 'M-24 34C-34 12-22-14 0-14C22-14 34 12 24 34Q0 39-24 34Z'; druck(c, n(leib), FELL, 5, 1.6, 2.5); c.save(); c.clip(n(leib)); if (!hinten) ell(c, seite ? 6 : 0, 30, seite ? 20 : 15, 15, HELL); c.fillStyle = 'rgba(42,28,115,.5)'; raster(c, -34, -14, 70, 52, 7, (u, v) => max(0, (u + v) * .55 - .42)); c.restore();
    if (hinten) strich(c, NACHT, 3, c => { c.moveTo(-9, 20); c.quadraticCurveTo(0, 26, 9, 20); });
  });
  if (hinten) { fahne(); return; }
  if (seite) { augen(c, 6, 21, -1, 7.5, 2.4, 1, st, t); ell(c, 42, 9, 6, 5.4, NACHT); ell(c, 41.5, 8.4, 4.4, 3.8, KORALLE); c.fillStyle = MILCH; c.fillRect(28, 15, 5, 7); strich(c, NACHT, 2, c => { c.rect(28, 15, 5, 7); c.moveTo(28, 8); c.lineTo(16, 5); c.moveTo(28, 11); c.lineTo(16, 13); }); }
  else { augen(c, -10, 10, 0, 8.4, 0, 1.6, st, t); ell(c, 0, 12, 6.2, 5.2, NACHT); ell(c, -.4, 11.5, 4.6, 3.6, KORALLE); c.fillStyle = MILCH; c.fillRect(-4.5, 18, 9, 7); strich(c, NACHT, 2, c => { c.rect(-4.5, 18, 9, 7); c.moveTo(0, 18); c.lineTo(0, 25); }); if (fein) strich(c, NACHT, 1.8, c => { for (const v of [-1, 1]) { c.moveTo(v * 9, 12); c.lineTo(v * 24, 9); c.moveTo(v * 9, 15); c.lineTo(v * 23, 18); } }); }
}
/* Weltraumschrott: ausgemusterter Melkroboter mit einem Auge, einem halben Sonnensegel und zu viel Schub */
function schrott(c, q, t, fein) {
  const r = q.r || 3, [dx, dy] = [[0, 1], [0, -1], [1, 0], [0, 1], [-1, 0]][r], benommen = q.tat === TAT.BETAEUBT, holt = q.tat === TAT.HOLTAUS, wund = q.hp < q.max && q.max > 1, wackel = sin(t * 5 + q.id) * .07 + (holt ? sin(t * 50) * .06 : 0); c.translate(0, -4 + sin(t * 4 + q.id) * 2.5);
  if (!benommen && q.tat !== TAT.KOMMT) { const l = (holt ? 12 : 20) + sin(t * 40) * 5; c.save(); c.translate(-dx * 41, -dy * 24 + 2); c.rotate(Math.atan2(-dy, -dx)); for (const [f, k, b] of [[NACHT, l + 5, 15], [KORALLE, l, 11.5], [GELB, l * .6, 7]]) { c.fillStyle = f; c.beginPath(); c.moveTo(0, -b); c.quadraticCurveTo(k * .8, -b * .8, k, 0); c.quadraticCurveTo(k * .8, b * .8, 0, b); c.fill(); } c.restore(); }
  c.rotate(wackel); teil(c, 'schrott' + (wund ? 1 : 0), -50, -52, 100, 92, c => {
    /* Segel: links ganz, rechts abgebrochen */
    strich(c, NACHT, 8, c => { c.moveTo(-20, 0); c.lineTo(-34, -4); c.moveTo(20, 0); c.lineTo(33, -5); }); strich(c, BLECH, 3, c => { c.moveTo(-20, 0); c.lineTo(-34, -4); c.moveTo(20, 0); c.lineTo(33, -5); });
    druck(c, n('M-46-19L-29-22L-27 14L-44 17Z'), '#3F5BC0', 4.5, 1, 2); druck(c, n(wund ? 'M31-20L38-21L36-12L42-8L34-2L38 4L32 6Z' : 'M30-21L46-24L41-10L46-4L39 3L43 12L31 13Z'), '#3F5BC0', 4.5, 1, 2); strich(c, '#9FB4F2', 2, c => { c.moveTo(-45, -7); c.lineTo(-28, -9); c.moveTo(-44, 5); c.lineTo(-28, 3); c.moveTo(-37, -20); c.lineTo(-35, 15); });
    strich(c, NACHT, 7, c => { c.moveTo(8, -22); c.lineTo(15, -36); }); druck(c, n('M4-44C8-32 20-28 29-34C27-40 14-50 4-44Z'), PAPIER, 4.5, 1); ell(c, 17, -42, 3.6, 3.6, KORALLE);
    const leib = 'M-21-20C-21-27 21-27 21-20L23 22C23 32-23 32-23 22Z'; druck(c, n(leib), BLECH, 5, 1.6, 2.5); c.save(); c.clip(n(leib)); c.fillStyle = 'rgba(75,58,174,.6)'; raster(c, -24, -28, 50, 62, 7, (u, v) => max(0, u * 1.1 - .35)); c.fillStyle = KORALLE; c.fillRect(-26, 17, 54, 6); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(-16, -18, 5, 30); c.restore(); strich(c, NACHT, 3, c => { c.moveTo(-21, -17); c.quadraticCurveTo(0, -11, 21, -17); });
    if (wund) { c.fillStyle = NACHT; c.fill(n('M8 24L14 10L9 7L17-2L23 6L23 24Z')); strich(c, GELB, 2.4, c => { c.moveTo(14, 20); c.quadraticCurveTo(22, 10, 27, 17); c.moveTo(16, 14); c.quadraticCurveTo(24, 4, 30, 8); }); }
  });
  if (r === 1) { ell(c, 0, 2, 12, 12, NACHT); for (let i = 0; i < 4; i++) { c.fillStyle = BLECHTIEF; c.fillRect(-7, -5 + i * 4, 14, 1.8); } } else { ell(c, dx * 6, -1, 15.5, 15.5, NACHT); ell(c, dx * 6, -1, 13, 13, benommen ? MILCH : wund || holt ? '#FFE08A' : MILCH); if (benommen) strich(c, NACHT, 2.8, c => { for (let i = 0; i <= 12; i++) { const a = i * .85 + t * 6, k = 11 * i / 12; i ? c.lineTo(dx * 6 + cos(a) * k, -1 + sin(a) * k) : c.moveTo(dx * 6, -1); } }); else { ell(c, dx * 11, -1 + dy * 2, 7, 7.6, KORALLE); ell(c, dx * 11.5, -1 + dy * 2, 3.8, 4.6, NACHT); ell(c, dx * 9 - 2, -5, 2.4, 2.4, '#fff'); strich(c, NACHT, 5, c => { c.moveTo(dx * 6 - 15, dx < 0 ? -9 : -15); c.lineTo(dx * 6 + 15, dx > 0 ? -9 : dx < 0 ? -15 : -15); if (!dx) { c.moveTo(-14, -16); c.lineTo(0, -9); c.lineTo(14, -16); } }); } }
}
/* Schmelzkäsefledermaus: Flügel aus Lochkäsescheiben, alles tropft */
function fleder(c, q, t, fein) {
  const r = q.r || 3, dx = [0, 0, 1, 0, -1][r], benommen = q.tat === TAT.BETAEUBT, holt = q.tat === TAT.HOLTAUS, hinten = r === 1, schlag = benommen ? .25 : sin(t * 15 + q.id) * .5, wund = q.hp < q.max && q.max > 1; c.translate(0, -12 + cos(t * 15 + q.id) * 3.5); c.rotate(dx * .1);
  for (const v of [-1, 1]) { c.save(); c.translate(v * 9, -2); c.scale(v * (v * dx < 0 ? .86 : 1), 1); c.rotate(-schlag * .7 - (holt ? .5 : 0)); c.scale(1, 1 - abs(schlag) * .3); teil(c, 'fluegel' + (wund ? 1 : 0), -6, -30, 48, 62, c => { druck(c, n('M0-6C6-20 18-26 33-22C38-12 38 2 36 14C34 19 31 18 30 12C28 6 24 8 23 15C22 26 17 26 16 17C15 9 8 10 0 12Z'), GELB, 5, 1.4, 2.5); c.save(); c.clip(n('M0-6C6-20 18-26 33-22C38-12 38 2 36 14C34 19 31 18 30 12C28 6 24 8 23 15C22 26 17 26 16 17C15 9 8 10 0 12Z')); c.fillStyle = 'rgba(232,110,40,.7)'; raster(c, 0, -26, 40, 52, 7, (u, v) => max(0, v * 1.1 - .3)); c.restore(); c.fillStyle = PFLAUME; c.beginPath(); el(c, 14, -9, 4.6, 4); el(c, 27, -11, 3.4, 3); el(c, 24, 2, 3.6, 3); if (wund) { c.moveTo(38, -8); c.lineTo(26, -4); c.lineTo(38, 2); } c.fill(); }); c.restore(); }
  const k = (t * .9 + q.id * .37) % 1; ell(c, sin(q.id) * 7, 24 + k * 22, 4.6 * (1 - k * .5), 6 * (1 - k * .3), NACHT); ell(c, sin(q.id) * 7, 24 + k * 22, 2.8 * (1 - k * .5), 4.2 * (1 - k * .3), GELB);
  teil(c, 'flederleib', -26, -34, 52, 70, c => { druck(c, n('M-15-10L-17-28L-7-19Q0-22 7-19L17-28L15-10C21 0 20 10 15 15C14 22 11 24 9 18C7 14 3 16 2 24C1 32-4 32-5 24C-6 16-10 18-12 20C-16 20-18 14-17 8C-20 2-19-4-15-10Z'), ORANGE, 5, 1.4, 2.5); c.fillStyle = GELB; c.fill(n('M-13-9Q0-20 11-9C14 0 12 7 5 9C-4 12-13 9-15 3Q-16-4-13-9Z')); c.fillStyle = PFLAUME; c.beginPath(); el(c, -12, -21, 2.4, 3); el(c, 12, -21, 2.4, 3); c.fill(); });
  if (hinten) { c.fillStyle = PFLAUME; c.beginPath(); el(c, -5, -5, 3.6, 3); el(c, 6, 1, 2.8, 2.4); c.fill(); } else { augen(c, -7 + dx * 4, 7 + dx * 4, -5, 6.4, dx * 2.2, .8, benommen ? 'kringel' : 'boese', t, 2.8); c.fillStyle = NACHT; c.beginPath(); c.moveTo(-8 + dx * 4, 4); c.quadraticCurveTo(dx * 4, holt ? 18 : 10, 8 + dx * 4, 4); c.fill(); c.fillStyle = '#fff'; c.beginPath(); for (const v of [-4, 4]) { c.moveTo(v - 2.4 + dx * 4, 5); c.lineTo(v + dx * 4, 11.5); c.lineTo(v + 2.4 + dx * 4, 5); } c.fill(); }
}

/* ---------- Das Unbekannte Fladen-Objekt ---------- */
/* Drei Lagen Teig, vorn dick. schaden 0..2 bricht Stücke heraus */
const RISSE = [['M150 0', 'M150 0'], ['M96 104L104 84L118 88L124 66L150 60L150 120L96 124Z', 'M-150 30L-150 74L-126 70L-119 56L-132 46Z'], ['M78 118L86 88L102 92L108 66L128 62L118 40L150 30L150 124L78 130Z', 'M-150 6L-150 94L-112 100L-106 80L-120 72L-108 54L-126 40L-118 22Z']];
function leib(c, schaden, hinten) {
  teil(c, 'leib' + schaden + (hinten ? 'h' : ''), -156, -92, 312, 222, c => {
    const lagen = [[140, 52, 12, 46, 3], [106, 38, -22, 30, 40], [68, 25, -52, 24, 80]], seite = (rx, ry, y, d, saat) => { const p = new Path2D(), o = fladen(rx, ry, saat); p.addPath(o, new DOMMatrix([1, 0, 0, 1, 0, y])); p.addPath(o, new DOMMatrix([1.01, 0, 0, 1, 0, y + d])); p.rect(-rx * .985, y, rx * 1.97, d); return p; };
    if (schaden) { c.save(); c.globalCompositeOperation = 'source-over'; }
    for (const [i, L] of lagen.entries()) {
      const [rx, ry, y, d, saat] = L, S = seite(rx, ry, y, d, saat), O = fladen(rx, ry, saat); c.strokeStyle = PAPIER; if (!i) { c.lineWidth = 11; c.stroke(S); } c.strokeStyle = NACHT; c.lineWidth = 7; c.stroke(S); c.fillStyle = TEIG; c.fill(S);
      c.save(); c.clip(S); c.fillStyle = TEIGTIEF; c.fillRect(rx * .45, y - ry, rx, ry * 2 + d + 20); c.fillRect(-rx - 9, y + ry + d - 12, rx * 2 + 20, 30); c.fillStyle = 'rgba(82,28,74,.75)'; raster(c, -rx, y - 6, rx * 2, d + ry + 14, 9, (u, v) => max(0, u * .75 + v * .5 - .42)); for (let k = 0; k < 7; k++) { const x = -rx + (k + .5) * rx * 2 / 7 + (zuf(saat + k) - .5) * 16, yy = y + sin(Math.acos(grenz(x / rx, -1, 1))) * ry; strich(c, 'rgba(26,17,80,.55)', 3.4, c => { c.moveTo(x, yy + 8); c.quadraticCurveTo(x + 5, yy + d * .5, x - 2, yy + d - 4); }); } c.restore();
      c.save(); c.translate(0, y); c.fillStyle = TEIGHELL; c.fill(O); c.clip(O); c.fillStyle = 'rgba(150,64,60,.6)'; raster(c, -rx, -ry, rx * 2, ry * 2, 9, (u, v) => max(0, u * .7 + v * .45 - .42)); strich(c, 'rgba(255,224,160,.85)', 4, c => { c.ellipse(-3, 2, rx * .9, ry * .84, 0, 3.3, 4.6); }); if (!i) { c.fillStyle = GELB; for (let k = 0; k < 9; k++) { const a = zuf(k + 5) * TAU, x = cos(a) * rx * .88, yy = sin(a) * ry * .86; c.save(); c.translate(x, yy); c.rotate(zuf(k) * 3); c.fillRect(-9, -1.4, 18, 2.8); c.restore(); } } c.restore(); c.save(); c.translate(0, y); c.strokeStyle = NACHT; c.lineWidth = 4.5; c.stroke(O); c.restore();
    }
    if (schaden) {                                             // herausgesprengt, dahinter Stroh und Kabel
      c.globalCompositeOperation = 'destination-out'; for (const d of RISSE[schaden]) { c.fill(n(d)); } c.globalCompositeOperation = 'source-over'; c.restore();
      c.save(); c.globalCompositeOperation = 'source-atop'; for (const d of RISSE[schaden]) { c.strokeStyle = NACHT; c.lineWidth = 15; c.stroke(n(d)); c.strokeStyle = '#3A1C4E'; c.lineWidth = 6; c.stroke(n(d)); } c.restore();
      const rand = schaden === 1 ? [[100, 96, .4], [116, 84, 1], [-126, 64, 2.6]] : [[86, 104, .5], [102, 84, 1], [114, 60, .3], [-112, 88, 2.4], [-116, 62, 3.2], [-120, 34, 2.8]]; for (const [x, y, w] of rand) for (let k = 0; k < 3; k++) { const a = w + (k - 1) * .5, l = 14 + k * 5; strich(c, NACHT, 5.5, c => { c.moveTo(x, y); c.lineTo(x + cos(a) * l, y + sin(a) * l); }); strich(c, k % 2 ? KORALLE : GELB, 2.8, c => { c.moveTo(x, y); c.lineTo(x + cos(a) * l, y + sin(a) * l); }); }
      const pfl = (x, y, w) => { c.save(); c.translate(x, y); c.rotate(w); for (const a of [0, 1.57]) { c.save(); c.rotate(a); c.beginPath(); c.roundRect(-17, -6, 34, 12, 5); c.strokeStyle = NACHT; c.lineWidth = 4; c.stroke(); c.fillStyle = ROSA; c.fill(); c.restore(); } c.restore(); }; pfl(-84, -4, .5); if (schaden === 2) { pfl(70, -28, .2); strich(c, NACHT, 5, c => { c.moveTo(-30, -14); c.lineTo(-20, 4); c.lineTo(-34, 14); c.lineTo(-24, 30); c.moveTo(34, -44); c.lineTo(28, -28); c.lineTo(42, -20); }); }
    }
  });
}
/* Milchkanne als Kuppel. p: milch (Schräge), deckel (Höhe), wund, kocht */
function kanne(c, p, t, fein) {
  const K = 'M-46-58C-46-64-47-92-46-100C-44-112-28-112-27-122L-27-134L27-134L27-122C28-112 44-112 46-100C47-92 46-64 46-58C46-46-46-46-46-58Z';
  teil(c, 'kannehinten', -72, -150, 144, 110, c => { for (const v of [-1, 1]) { strich(c, NACHT, 15, c => { c.moveTo(v * 42, -102); c.bezierCurveTo(v * 74, -112, v * 72, -76, v * 45, -76); }); strich(c, BLECH, 7, c => { c.moveTo(v * 42, -102); c.bezierCurveTo(v * 74, -112, v * 72, -76, v * 45, -76); }); } c.strokeStyle = PAPIER; c.lineWidth = 11; c.stroke(n(K)); c.strokeStyle = NACHT; c.lineWidth = 7; c.stroke(n(K)); c.fillStyle = '#4B3AAE'; c.fill(n(K)); c.fillStyle = '#6F5FD0'; c.fill(n('M-40-60L-40-98C-38-108-22-110-21-122L-6-122L-6-52Z')); });
  /* Pilot */
  if (p.pilot !== 0) { const bl = p.blick || 0; fliege(c, bl * 8, -86 + sin(t * 7) * 1.6 + (p.pilot || 0), 1.75, p.panik ? t * 2 : t * .2, 0); }
  /* Milch mit Wellengang */
  c.save(); c.clip(n(K)); const h = p.kocht ? -88 : -74, m = p.milch; c.fillStyle = MILCH; c.beginPath(); c.moveTo(-50, -40); for (let i = 0; i <= 8; i++) { const x = -50 + i * 12.5; c.lineTo(x, h + m * x * .35 + sin(t * (p.kocht ? 19 : 5) + i * 1.3) * (p.kocht ? 5 : 2.2)); } c.lineTo(50, -40); c.fill(); if (p.kocht) for (let i = 0; i < 5; i++) { const k = (t * 1.9 + zuf(i)) % 1; ell(c, -34 + i * 17, h - k * 14, 6 * (1 - k * .4), 6 * (1 - k * .4), MILCH); strich(c, BLECHTIEF, 1.8, c => el(c, -34 + i * 17, h - k * 14, 6 * (1 - k * .4), 6 * (1 - k * .4))); } c.restore();
  teil(c, 'kannevorn' + p.wund, -56, -150, 112, 112, c => { c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(n('M-37-62L-38-96C-36-104-29-106-26-108C-31-98-30-84-30-62Z')); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-25, -64, 5, 6); ell(c, 34, -68, 4, 9, 'rgba(26,17,80,.18)'); strich(c, NACHT, 5, c => { c.moveTo(-46, -58); c.bezierCurveTo(-46, -46, 46, -46, 46, -58); }); druck(c, n('M-51-60C-51-44 51-44 51-60L51-52C51-36-51-36-51-52Z'), BLECH, 5, 1); c.fillStyle = NACHT; c.beginPath(); for (let i = -2; i <= 2; i++) el(c, i * 19, -44 + abs(i) * abs(i) * -1.4, 2.6, 2.6); c.fill(); if (p.wund) { strich(c, NACHT, 3.4, c => { c.moveTo(12, -112); c.lineTo(20, -98); c.lineTo(10, -90); c.lineTo(24, -76); c.moveTo(20, -98); c.lineTo(38, -96); if (p.wund > 1) { c.moveTo(-24, -106); c.lineTo(-18, -92); c.lineTo(-30, -82); c.moveTo(-18, -92); c.lineTo(-4, -96); } }); } if (p.wund > 1) { c.fillStyle = MILCH; c.strokeStyle = NACHT; c.lineWidth = 3.6; const q = n('M32-74C40-72 42-58 40-48C39-40 32-40 32-47C32-54 27-60 26-66Z'); c.stroke(q); c.fill(q); } });
  c.save(); c.translate(0, -134 - (p.deckel || 0)); c.rotate(p.deckelw || 0); teil(c, 'deckel', -44, -26, 88, 42, c => { druck(c, n('M-35-4C-35-11 35-11 35-4L35 3C35 10-35 10-35 3Z'), BLECH, 6, 1, 2); c.fillStyle = '#fff'; c.fillRect(-26, -5, 20, 3); druck(c, n('M-11-8C-11-20 11-20 11-8Z'), KORALLE, 5, 1); }); c.restore();
}
/* Gesicht: zwei Bullaugen und die Stallklappe. x: seitlicher Versatz beim Drehen, eng: Verkürzung */
function gesicht(c, p, t, fein) {
  c.save(); c.translate(p.gx || 0, 0); c.scale(p.eng ?? 1, 1);
  const k = p.klappe, bebt = p.saugt ? sin(t * 60) * 1.6 : 0;
  /* Schlund, Glut darin, dann die Bretterklappe mit Scharnier unten */
  c.save(); c.translate(0, 84 + bebt);
  if (k > .02) { druck(c, n('M-46-26C-46-30 46-30 46-26L44 14C44 24-44 24-44 14Z'), '#2B0F3D', 7, 0, 2.5); c.save(); c.clip(n('M-46-26C-46-30 46-30 46-26L44 14C44 24-44 24-44 14Z')); const g = .55 + .45 * sin(t * (p.saugt ? 26 : 7)); c.globalAlpha = k; ell(c, 0, 14, 44, 26, ORANGE); ell(c, 0, 17, 34, 19 + g * 4, GELB); ell(c, 0, 20, 22, 12 + g * 4, MILCH); c.globalAlpha = 1; if (p.saugt) strich(c, MILCH, 4, c => { for (let i = 0; i < 4; i++) { const v = (t * 2.6 + i / 4) % 1; c.moveTo(-30 + i * 20, 22 - v * 44); c.lineTo(-30 + i * 20, 14 - v * 44); } }); c.fillStyle = MILCH; c.beginPath(); for (let i = -1.5; i <= 1.5; i++) { c.moveTo(i * 21 - 7, -28); c.lineTo(i * 21 + 7, -28); c.lineTo(i * 21 + 5, -17); c.lineTo(i * 21 - 5, -17); c.closePath(); } c.strokeStyle = NACHT; c.lineWidth = 3; c.stroke(); c.fill(); c.restore(); }
  c.translate(0, 16); c.scale(1, 1 - 2 * k * (p.zunge ? .86 : .8) + (k > .5 ? sin(t * 8) * .03 : 0)); teil(c, 'klappe', -56, -52, 112, 62, c => { druck(c, n('M-49-42C-49-48 49-48 49-42L47 3C47 8-47 8-47 3Z'), HOLZ, 7, 1, 2.5); c.save(); c.clip(n('M-49-42C-49-48 49-48 49-42L47 3C47 8-47 8-47 3Z')); c.fillStyle = 'rgba(160,90,110,.55)'; raster(c, -48, -48, 98, 58, 8, (u, v) => max(0, u * .7 + v * .4 - .35)); c.restore(); strich(c, NACHT, 4, c => { for (const x of [-30, -11, 11, 30]) { c.moveTo(x, -45); c.lineTo(x, 5); } }); c.fillStyle = HOLZTIEF; c.fillRect(-48, -36, 96, 8); c.fillRect(-48, -7, 96, 8); strich(c, NACHT, 3, c => { c.moveTo(-48, -36); c.lineTo(48, -36); c.moveTo(-48, -28); c.lineTo(48, -28); c.moveTo(-48, -7); c.lineTo(48, -7); c.moveTo(-48, 1); c.lineTo(48, 1); }); const h = n('M0-9C-13-17-12-27-5-27C-2-27 0-25 0-22C0-25 2-27 5-27C12-27 13-17 0-9Z'); c.strokeStyle = HOLZ; c.lineWidth = 5; c.stroke(h); c.fillStyle = NACHT; c.fill(h); }); c.restore();
  if (p.zunge) { c.save(); c.translate(6, 98); c.rotate(sin(t * 4) * .08); druck(c, n('M-17-8L17-8L18 24C17 40-17 40-18 24Z'), KORALLE, 5.5, 1, 2); strich(c, '#B93A50', 4, c => { c.moveTo(0, -4); c.lineTo(0, 22); }); c.restore(); }
  /* Augen */
  for (const v of [-1, 1]) {
    const X = v * 54, Y = 24 + (p.augehoch || 0) * v; c.save(); c.translate(X, Y);
    teil(c, 'bullauge', -40, -40, 80, 80, c => { ell(c, 0, 0, 36.5, 35.5, PAPIER); ell(c, 0, 0, 33.5, 32.5, NACHT); ell(c, 0, 0, 29.5, 28.5, BLECHTIEF); c.fillStyle = BLECH; c.beginPath(); c.ellipse(-1, -1.5, 28, 27, 0, 0, TAU); c.fill(); ell(c, 0, 0, 23.5, 23, NACHT); ell(c, 0, 0, 21, 20.5, '#FFE9A8'); c.fillStyle = NACHT; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2; el(c, cos(a) * 26, sin(a) * 25.4, 1.9, 1.9); } c.fill(); });
    c.save(); c.beginPath(); c.arc(0, 0, 21, 0, TAU); c.clip(); if (p.zorn) { c.fillStyle = `rgba(255,85,70,${p.zorn * .75})`; c.fillRect(-22, -22, 44, 44); }
    if (p.augen === 'kringel') strich(c, NACHT, 4.4, c => { for (let i = 0; i <= 16; i++) { const a = i * .8 + t * 6 * v, r = 18 * i / 16; i ? c.lineTo(cos(a) * r, sin(a) * r) : c.moveTo(0, 0); } });
    else { const g = p.pupille ?? 1; ell(c, p.px * 8, p.py * 8, 10.5 * g, 11.5 * g, NACHT); ell(c, p.px * 8 - 3.6 * g, p.py * 8 - 4 * g, 3.6 * g, 3.6 * g, '#fff'); }
    if (p.licht) { c.globalAlpha = p.licht; ell(c, 0, 0, 22, 22, GELB); ell(c, 0, 0, 16 + sin(t * 40) * 1.5, 16 + sin(t * 40) * 1.5, '#fff'); c.globalAlpha = 1; }
    /* Lider aus Teig */
    const lid = p.lid ?? .3; c.save(); c.translate(0, -22 + lid * 44); c.rotate(v * (p.braue || 0) * .5); c.fillStyle = TEIG; c.fillRect(-34, -60, 68, 60); strich(c, NACHT, 5, c => { c.moveTo(-34, 0); c.lineTo(34, 0); }); c.restore(); if (p.unten) { c.fillStyle = TEIG; c.fillRect(-34, 22 - p.unten * 22, 68, 40); strich(c, NACHT, 5, c => { c.moveTo(-34, 22 - p.unten * 22); c.lineTo(34, 22 - p.unten * 22); }); } c.restore();
    if (p.schaden > 1 && v > 0) strich(c, NACHT, 3, c => { c.moveTo(-3, -4); c.lineTo(-14, -14); c.moveTo(-3, -4); c.lineTo(12, -13); c.moveTo(-3, -4); c.lineTo(4, 16); c.moveTo(-3, -4); c.lineTo(-16, 6); }); else strich(c, 'rgba(255,255,255,.9)', 3.4, c => c.arc(0, 0, 16, 3.5, 4.4)); c.restore();
  }
  c.restore();
}
const GLOCKEN = [[2.86, 0], [2.42, 1], [.72, 1], [.28, 0], [2.0, 2], [1.14, 2]];                                 // Winkel am Rand; je Schaden fallen die mit kleiner Zahl zuerst
/* Das ganze Gefährt. dreh: null oder Blickwinkel beim Kreiseln */
function objekt(c, p, t, fein) {
  c.save(); c.translate(p.x || 0, p.y || 0); c.rotate(p.neig || 0); c.scale(p.breit || 1, p.hoch || 1);
  const da = GLOCKEN.filter((_, i) => !(p.ab >> i & 1)), G = v => { for (const [w, nr] of da) { const a = w + (p.dreh != null ? p.dreh - Math.PI / 2 : 0), y = sin(a); if ((y > -.12) !== v) continue; const x = cos(a) * 137; glocke(c, x, 50 + y * 48 + 6, 1.12, (p.fliehkraft || 0) * -cos(a) * .8 + sin(t * 6 + w * 7) * (p.bimmel ?? .12) - (p.neig || 0), p.schaden && nr === 2 ? 1 : 0); } };
  G(false); if (p.vorKanne) p.vorKanne(c); leib(c, p.schaden, false); kanne(c, p, t, fein); G(true);
  if (p.dreh == null) gesicht(c, p, t, fein);
  else { const v = sin(p.dreh), x = cos(p.dreh); if (v > -.15) { p.gx = x * 78; p.eng = max(.25, sin(Math.acos(grenz(x, -1, 1))) * .75 + .25); gesicht(c, p, t, fein); } if (v < .45) { c.save(); c.translate(-x * 92, 74 - abs(x) * 14); c.scale(max(.12, -v * .8 + .3), 1); teil(c, 'schild', -42, -22, 84, 44, c => { c.beginPath(); c.roundRect(-36, -16, 72, 32, 5); c.strokeStyle = NACHT; c.lineWidth = 7; c.stroke(); c.fillStyle = PAPIER; c.fill(); c.fillStyle = '#3F5BC0'; c.fillRect(-35, -15, 11, 30); c.fillStyle = NACHT; c.font = '800 23px "Arial Narrow", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MUH 1', 6, 1, 54); }); c.restore(); } }
  c.restore();
}

/* Bodenteil: Schatten, Strahl, Drehsinn */
function strahlwinkel(q) { const v = q.tat === FLADEN.KREISEL_LINKS ? -1 : 1; return (q.r - 2) * Math.PI / 2 + v * TAU * max(0, q.uhr - KREIS.anlauf) / KREIS.runde; }
let bodenZeit = -1;
function unten(c, q, t) {
  const u = q.uhr, tat = q.tat, wut = 1 - q.hp / (q.max || 1); let hoehe = 1, k = 1;
  if (tat === TAT.KOMMT) { k = stufe(u, 10, 96); hoehe = 2 - k; } if (tat === TAT.STIRBT) { hoehe = u > 200 ? .7 : 1 + stufe(u, 150, 196) * .5; k = 1 - stufe(u, 352, 382); } if (tat === TAT.BETAEUBT) hoehe = .8;
  ell(c, 6, 92, 122 * k / hoehe, 40 * k / hoehe, `rgba(26,17,80,${.42 * k})`);
  if (tat === FLADEN.KLAPPE || tat === FLADEN.STRAHL) {
    const an = tat === FLADEN.STRAHL, R = wut >= .67 ? 290 : 250, v = an ? 1 : min(1, u / 60); c.save(); c.globalAlpha = an ? .5 : .16 + v * .2; ell(c, 0, 0, R * (an ? 1 + sin(t * 30) * .01 : .5 + v * .5), R * (an ? 1 : .5 + v * .5), an ? '#FFF3C0' : GELB); c.globalAlpha = 1;
    for (let i = 0; i < 4; i++) { const w = 1 - ((t * (an ? 1.5 : .8) + i / 4) % 1); strich(c, an ? `rgba(255,255,255,${.95 * (1 - w * .6)})` : `rgba(255,198,41,${.8 * v * (1 - w * .5)})`, an ? 9 : 6, c => el(c, 0, 0, R * w, R * w)); } if (an) strich(c, NACHT, 4, c => el(c, 0, 0, R, R)); c.restore();
    if (an) for (let i = 0; i < 14; i++) { const w = 1 - ((t * 1.3 + zuf(i)) % 1), a = i * 2.4 + w * 2.2; ell(c, cos(a) * R * w, sin(a) * R * w, 7, 5, NACHT, a); ell(c, cos(a) * R * w, sin(a) * R * w, 4.6, 3, i % 3 ? BLECH : GELB, a); }
  }
  if (tat === FLADEN.KREISEL || tat === FLADEN.KREISEL_LINKS) {
    const v = tat === FLADEN.KREISEL ? 1 : -1, w = strahlwinkel(q), an = u >= KREIS.anlauf && u < KREIS.anlauf + KREIS.runde, vor = u < KREIS.anlauf ? u / KREIS.anlauf : 0;
    for (let i = 0; i < 10; i++) { const a = (t * (.5 + vor) * v + i / 10) * TAU; c.save(); c.translate(cos(a) * 192, sin(a) * 192); c.rotate(a + v * 1.57); c.globalAlpha = .5 + .5 * sin(t * 12 - i * v); strich(c, NACHT, 15, c => { c.moveTo(-9, -13); c.lineTo(7, 0); c.lineTo(-9, 13); }); strich(c, GELB, 8, c => { c.moveTo(-9, -13); c.lineTo(7, 0); c.lineTo(-9, 13); }); c.restore(); }
    if (vor || an) { c.save(); if (q.x > 3 && q.y > 3) { const X = (q.x + .5) * 100, Y = (q.y + .5) * 100; c.beginPath(); c.rect(-X, -Y, X * 2, Y * 2); c.clip(); } c.rotate(w); const B = an ? 46 : 14 + vor * 26, L = 1700; for (const [f, b] of an ? [['rgba(255,198,41,.34)', B * 1.25], ['rgba(255,243,192,.5)', B * .7], ['rgba(255,255,255,.75)', B * .25]] : [[`rgba(255,85,70,${.3 + .35 * (floor(t * 10) % 2)})`, B * .5]]) { c.fillStyle = f; c.beginPath(); c.moveTo(60, -b * .5); c.lineTo(L, -b); c.lineTo(L, b); c.lineTo(60, b * .5); c.fill(); } c.restore(); }
  }
}

function boss(c, cx, cy, s, q, t) {
  const fein = s >= 34, u = q.uhr, tat = q.tat, m = q.max || 1, schaden = q.hp <= m * .34 ? 2 : q.hp <= m * .67 ? 1 : 0; c.save(); auf(c, cx, cy, s); if (bodenZeit !== t) unten(c, q, t);
  const schweb = sin(t * 2.3), d = [0, 0, 1, 0, -1][q.r] || 0, hoch = q.r === 1 ? -1 : q.r === 3 ? .35 : 0, blinzelt = (t * .31) % 1 < .035;
  const p = { schaden, wund: schaden, ab: schaden === 2 ? 0b11001 : schaden ? 0b1000 : 0, x: 0, y: -26 + schweb * 5, neig: d * .07 + sin(t * 1.7) * .02, klappe: 0, lid: blinzelt ? 1 : .3, braue: -.25 - schaden * .25, px: d, py: hoch, milch: -d * .5 - cos(t * 1.7) * .25, blick: d, pupille: 1 };
  let vorn = null;
  if (tat === FLADEN.KLAPPE) { const k = federn(u, 14, 46), an = stufe(u, 0, 16); p.klappe = grenz(k, 0, 1.12) * .98; p.y += -12 * an + sin(min(1, u / 14) * Math.PI) * 14; p.hoch = 1 + sin(min(1, u / 14) * Math.PI) * -.1; p.lid = .12; p.braue = -.5; p.py = .7; p.px = sin(t * 3) * .3; p.bimmel = .35; }
  else if (tat === FLADEN.STRAHL) { p.klappe = 1; p.saugt = true; p.x = sin(t * 57) * 2.4; p.y = -38 + sin(t * 43) * 2; p.lid = .5; p.unten = .35; p.braue = .1; p.py = .6; p.bimmel = .5; p.panik = true; }
  else if (tat === FLADEN.OFFEN) { const h = sin(t * 9); p.klappe = 1; p.zunge = true; p.y = -10 + h * 3; p.hoch = 1 + h * .022; p.breit = 1 - h * .015; p.lid = .48; p.braue = .5; p.py = .5; p.bimmel = .1; vorn = c => { for (let i = 0; i < 3; i++) { const k = (t * .9 + i / 3) % 1; wolke(c, (i - 1) * 26 + sin(k * 5 + i) * 8, 82 - k * 60 + p.y, 8 + k * 14, .55 * (1 - k)); } for (const v of [-1, 1]) { const k = (t * .8 + (v > 0 ? .5 : 0)) % 1, X = v * (96 + k * 14), Y = -30 + k * k * 70 + p.y; ell(c, X, Y, 7, 9.5, NACHT); ell(c, X, Y, 4.6, 7, '#BFE3F5'); } }; }
  else if (tat === FLADEN.METEORE) {                         // drückt sich zusammen und schießt Käse aus der Kanne
    const w = u - 51, k = w < 0 ? stufe(u, 0, 40) : 1 - federn(((w % 48) + 48) % 48, 0, 26) * .75, rest = ((w % 48) + 48) % 48; p.hoch = 1 - .2 * k; p.breit = 1 + .12 * k; p.y = -26 + 26 * k; p.lid = .2; p.braue = -.75; p.py = -.8; p.kocht = true; p.deckel = w < 0 ? sin(u * 1.4) * 3 * k + 4 * k : (1 - rest / 48) * 46; p.deckelw = w < 0 ? sin(u * 1.7) * .1 * k : (1 - rest / 48) * .9; p.x = w < 0 ? sin(t * 50) * 2.4 * k : 0; p.panik = true; p.pilot = 6;
    if (w >= 0) vorn = c => { for (let i = 0; i < 5; i++) { const v = i - 2, h = rest * 13 + i * 14, X = v * (10 + rest * 3.2), Y = -150 - h; if (rest < 34) { strich(c, `rgba(255,198,41,${.8 * (1 - rest / 34)})`, 9, c => { c.moveTo(X, Y + 18); c.lineTo(X - v * 5, Y + 62); }); keil(c, X, Y, 1.05, t * 9 + i); } } if (rest < 16) wolke(c, 0, -156 - rest * 2, 20 + rest * 1.6, .85 * (1 - rest / 16)); };
  } else if (tat === FLADEN.MAEUSE) {                        // schüttelt die blinden Passagiere heraus
    const k = min(1, u / 50), v = u < 54 ? 1 : 0; p.neig = sin(t * 27) * .1 * k * v; p.x = sin(t * 27 + 1) * 8 * k * v; p.y += -12 * k; p.lid = .25; p.braue = -.5; p.py = .9; p.klappe = abs(sin(t * 20)) * .1 * k * v; p.bimmel = .7; vorn = c => { for (let i = 0; i < 3; i++) { const a = [.75, 1.62, 2.5][i], X = cos(a) * 128 + p.x, Y = 70 + sin(a) * 38 + p.y + 14, h = sin(t * 9 + i * 2) * 5; if (i === 1) continue; for (const w of [-1, 1]) { ell(c, X + w * 10, Y - 9 + h, 10.5, 10.5, NACHT); ell(c, X + w * 10, Y - 9 + h, 7.6, 7.6, ROSA); } ell(c, X, Y + 3 + h, 13, 11, NACHT); ell(c, X, Y + 2.4 + h, 10.4, 8.6, '#8577BE'); ell(c, X - 4, Y + h, 2, 2.6, NACHT); ell(c, X + 4, Y + h, 2, 2.6, NACHT); ell(c, X, Y + 5 + h, 2.6, 2, KORALLE); } };
  } else if (tat === FLADEN.KREISEL || tat === FLADEN.KREISEL_LINKS) {
    const v = tat === FLADEN.KREISEL ? 1 : -1, an = u >= KREIS.anlauf, nach = u - KREIS.anlauf - KREIS.runde; p.dreh = strahlwinkel(q); if (nach > 0) p.dreh = strahlwinkel({ ...q, uhr: KREIS.anlauf + KREIS.runde }) + v * nach * .02; const k = stufe(u, 0, KREIS.anlauf); p.licht = an ? 1 : k * (.5 + .5 * sin(u * u * .004)); p.fliehkraft = .3 + k * .9; p.y = -34 + sin(t * 9) * 3; p.neig = sin(t * 2.6) * .03; p.x = an ? sin(t * 53) * 1.6 : sin(t * 47) * 2.4 * k; p.lid = .16; p.braue = -.7; p.zorn = .5 + .3 * sin(t * 9); p.px = 0; p.py = .3; p.panik = true;
  } else if (tat === FLADEN.TOBT) {                          // Wutanfall: kocht über
    const k = stufe(u, 0, 30) * (1 - stufe(u, 122, 144)), sp = abs(sin(u * .131)) * 34 * k; p.y = -20 - sp; p.hoch = 1 + (sp > 5 ? .05 : -.12 * k); p.breit = 2 - p.hoch; p.x = sin(t * 61) * 5 * k; p.neig = sin(t * 11) * .08 * k; p.zorn = k; p.lid = .16; p.braue = -.9; p.pupille = 1 - .4 * k; p.klappe = abs(sin(t * 17)) * .12 * k; p.kocht = true; p.deckel = 12 + abs(sin(t * 21)) * 16 * k; p.deckelw = sin(t * 23) * .3 * k; p.bimmel = .9; p.panik = true; vorn = c => { for (let i = 0; i < 5; i++) { const w = (t * 1.5 + i / 5) % 1, v = i % 2 ? 1 : -1; wolke(c, p.x + v * (36 + w * 62), -140 - w * 56 + p.y, 10 + w * 20, .85 * (1 - w) * k); } };
  } else if (tat === TAT.BETAEUBT) {
    const wach = stufe(u, BENOMMEN - 50, BENOMMEN - 26), f = u < 26 ? 1 - federn(u, 0, 26) : 0; p.klappe = 1 - stufe(u, BENOMMEN - 16, BENOMMEN); p.zunge = wach < .4; p.augen = wach > .6 ? 'auf' : 'kringel'; p.lid = wach > .6 ? .5 : 0; p.y = misch(10, -20, wach) + f * 16; p.neig = (.13 + sin(t * 1.9) * .05) * (1 - wach) + wach * sin(t * 40) * .05; p.hoch = 1 - f * .16; p.breit = 1 + f * .1; p.x = wach * sin(t * 47) * 4; p.milch = .8 * (1 - wach); p.deckelw = .5 * (1 - wach); p.deckel = 5 * (1 - wach); p.bimmel = .25; p.pilot = 8; p.braue = 0;
    vorn = c => { c.globalAlpha = 1 - wach; for (let i = 0; i < 6; i++) { const a = t * 3 + i / 6 * TAU, X = cos(a) * 104 - 8, Y = -150 + sin(a) * 26; if (i % 3 === 0) keil(c, X, Y, .72, a); else stern(c, X, Y, 15, a, i % 2 ? GELB : MILCH, 6); } for (let i = 0; i < 3; i++) { const k = (t * .7 + i / 3) % 1; wolke(c, 12 + sin(k * 6 + i * 2) * 14, 86 - k * 90, 10 + k * 17, .8 * (1 - k), '58,28,78'); } c.globalAlpha = 1; };
  } else if (tat === TAT.KOMMT) {                            // sinkt aus dem All herab, bremst zu spät, sieht sich um
    const f = u < 96 ? stufe(u, 0, 96) : 1, l = u >= 92 ? 1 - federn(u, 92, 128) : 0; p.y = -26 - (1 - f) * (1 - f) * 760 + l * 24; p.hoch = 1 - l * .16; p.breit = 1 + l * .12; p.neig = sin(u * .11) * .12 * (1 - f); p.lid = u > 112 && u < 118 ? 1 : .3; p.px = u > 118 ? sin((u - 118) * .16) : 0; p.py = u < 100 ? .9 : 0; p.blick = p.px; p.bimmel = .4; p.braue = -.1; p.klappe = u > 122 ? abs(sin((u - 122) * .3)) * .14 : 0; p.panik = u < 100; if (u > 90 && u < 116) for (const v of [-1, 1]) wolke(c, v * (90 + (u - 90) * 3.4), 96, 18 + (u - 90) * .9, .8 * (1 - (u - 90) / 26));
  } else if (tat === TAT.STIRBT) { abgang(c, q, t, fein); c.restore(); return; }
  if (q.immun > 74 && tat !== TAT.BETAEUBT) { p.augen = 'kringel'; p.lid = 0; p.x = (p.x || 0) + sin(t * 60) * 6; p.neig = (p.neig || 0) + sin(t * 31) * .07; p.panik = true; }
  const flieg = v => { for (let i = 0; i < 3 + schaden; i++) { const a = t * (1.5 + i * .23) + i * 2.1, Y = sin(a * 1.3); if ((Y > 0) !== v) continue; fliege(c, cos(a) * (126 + i * 9), -62 + Y * 34 + sin(t * 9 + i) * 5 + (p.y || 0), .95, t, i); } };
  if (tat !== TAT.KOMMT) flieg(false); objekt(c, p, t, fein); if (schaden === 2 && tat !== TAT.BETAEUBT) for (let i = 0; i < 3; i++) { const k = (t * .6 + i / 3) % 1; wolke(c, 112 + k * 12 + p.x, 20 - k * 90 + p.y, 8 + k * 17, .6 * (1 - k), '58,28,78'); } vorn?.(c); if (tat !== TAT.KOMMT) flieg(true); c.restore();
}
/* Abgang, 6,4 Sekunden: Glocken fallen ab, es spuckt alles wieder aus, wird endgültig ein Fladen, und der Pilot kündigt */
const LADUNG = [[84, -1, 'keil'], [98, 1, 'kiste'], [112, -1, 'glocke'], [124, 1, 'keil'], [136, -1, 'kiste'], [146, 1, 'keil']];
function abgang(c, q, t, fein) {
  const u = q.uhr, tempo = u / 60;
  if (u < 208) {
    let ab = 0b11001; for (let i = 0; i < 6; i++) if (u > 14 + i * 9) ab |= 1 << i; const bla = stufe(u, 150, 194), fall = u > 196 ? (u - 196) / 12 : 0, spuck = LADUNG.reduce((a, [w]) => (u >= w && u < w + 10 ? 1 - (u - w) / 10 : a), 0), rock = 1 - stufe(u, 60, 80);
    const p = { schaden: 2, wund: 2, ab, x: sin(tempo * 47) * (4 + bla * 5), y: -26 + sin(tempo * 9) * 8 * rock - spuck * 26 - bla * 74 + fall * fall * 150, neig: sin(tempo * 7) * .24 * rock + sin(tempo * 40) * .02, hoch: 1 + spuck * .12 + bla * .22, breit: 1 - spuck * .06 + bla * .1, klappe: u < 78 ? abs(sin(tempo * 11)) * .5 : u < 156 ? .5 + spuck * .5 : (1 - bla) * .5, augen: u < 78 ? 'kringel' : 'auf', lid: u < 78 ? 0 : u < 150 ? .35 - spuck * .35 : 0, braue: .5, px: 0, py: u > 150 ? -.3 + fall : 0, pupille: 1 - bla * .55, milch: sin(tempo * 9), panik: true, pilot: 0 + sin(tempo * 30) * 3, kocht: true, deckel: 8 + abs(sin(tempo * 25)) * 12, deckelw: sin(tempo * 21) * .3 };
    objekt(c, p, t, fein); for (let i = 0; i < 4; i++) { const k = (tempo * 1.3 + i / 4) % 1; wolke(c, (i - 1.5) * 70, -20 - k * 110, 12 + k * 22, .8 * (1 - k), i % 2 ? '58,28,78' : '247,240,225'); }
  } else {
    const k = federn(u, 208, 246), schrumpf = 1 - stufe(u, 356, 384); c.save(); c.translate(0, 92); c.scale(schrumpf, schrumpf);
    /* Was übrig bleibt, ist ein Fladen */
    c.save(); c.scale(misch(.75, 1, k) * (1 + (1 - k) * .3), misch(1.6, 1, k)); teil(c, 'platt', -186, -74, 372, 150, c => { const P = fladen(150, 48, 9, .11, 22); for (const [x, y, r] of [[-168, 18, 11], [166, -10, 13], [150, 40, 9], [-140, -40, 8]]) { ell(c, x, y, r + 4, r * .7 + 4, NACHT); ell(c, x, y, r, r * .7, TEIG); } c.strokeStyle = PAPIER; c.lineWidth = 12; c.stroke(P); c.strokeStyle = NACHT; c.lineWidth = 8; c.stroke(P); c.fillStyle = TEIG; c.fill(P); c.save(); c.clip(P); c.fillStyle = 'rgba(82,28,74,.7)'; raster(c, -156, -54, 312, 110, 10, (a, b) => max(0, a * .6 + b * .6 - .5)); c.restore(); for (const [r, h, y] of [[108, 32, -7], [64, 19, -14]]) { const Q = fladen(r, h, r, .08, 18); c.save(); c.translate(0, y); c.fillStyle = r > 90 ? '#B8683E' : TEIGHELL; c.fill(Q); c.strokeStyle = NACHT; c.lineWidth = 4.5; c.stroke(Q); c.restore(); } strich(c, 'rgba(255,224,160,.9)', 4.5, c => c.ellipse(-4, -14, 52, 13, 0, 3.4, 4.7)); }); c.restore();
    if (u < 240) for (let i = 0; i < 12; i++) { const w = (u - 208) / 32, a = i / 12 * TAU, X = cos(a) * (120 + w * 130), Y = sin(a) * (40 + w * 46) - sin(w * Math.PI) * 60 * zuf(i); ell(c, X, Y, 12 * (1 - w) + 4, 10 * (1 - w) + 4, NACHT); ell(c, X, Y, 12 * (1 - w), 10 * (1 - w), TEIG); }
    const bl = u > 262 && (u - 262) % 46 > 5; for (const v of [-1, 1]) { const o = stufe(u, 244, 256); if (o > 0 && u < 350) { c.save(); c.translate(v * 74, 8); c.scale(1, bl ? o : .12); ell(c, 0, 0, 17, 15, NACHT); ell(c, 0, 0, 13, 11, '#FFE9A8'); ell(c, u > 270 ? 0 : v * 2, u > 270 ? -5 : 0, 6, 6, NACHT); c.restore(); } }
    /* Auf gutem Boden wächst sogar hier etwas */
    const b = federn(u, 296, 336); if (u > 296) { c.save(); c.translate(-112, -8); c.rotate(sin(t * 3) * .08); c.scale(b, b); strich(c, NACHT, 11, c => { c.moveTo(0, 0); c.quadraticCurveTo(-7, -26, 0, -52); }); strich(c, '#4FA05A', 5.5, c => { c.moveTo(0, 0); c.quadraticCurveTo(-7, -26, 0, -52); }); ell(c, 10, -22, 13, 7.5, NACHT, -.5); ell(c, 10, -22, 9.5, 4.6, '#4FA05A', -.5); for (const [f, r] of [[NACHT, 14], [MILCH, 10.5]]) { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; el(c, cos(a) * 16, -58 + sin(a) * 16, r, r * .7, a); } c.fill(); } ell(c, 0, -58, 11, 11, NACHT); ell(c, 0, -58, 8, 8, GELB); c.restore(); }
    c.restore();
    /* Kanne purzelt, Deckel springt auf, die Fliege kündigt */
    const h = u < 236 ? -abs(sin((u - 208) / 28 * Math.PI)) * 70 : 0, raus = stufe(u, 262, 288), fl = max(0, u - 312) / 60, weg = stufe(u, 356, 384); c.save(); c.translate(0, 134 + h); c.rotate(sin((u - 208) * .3) * .12 * (1 - stufe(u, 208, 256))); c.scale(1 - weg, 1 - weg); const de = federn(u, 256, 282); kanne(c, { wund: 2, milch: 0, pilot: 0, deckel: u > 256 ? de * 6 : 0, deckelw: u > 256 ? de * -.9 : 0 }, t, fein); c.restore();
    if (u > 262) { const X = fl > 0 ? sin(fl * 5) * 70 * min(1, fl * 2) : 0, Y = -4 - raus * 62 - fl * fl * 420 + sin(t * 9) * 3; c.save(); c.translate(X, Y); c.rotate(fl > 0 ? cos(fl * 5) * .3 : 0); if (u > 282) { const w = sin(t * 10) * 6; strich(c, NACHT, 8, c => { c.moveTo(24, 6); c.lineTo(38, -46); }); strich(c, HOLZ, 3.6, c => { c.moveTo(24, 6); c.lineTo(38, -46); }); c.beginPath(); c.moveTo(38, -46); c.lineTo(58, -42 + w); c.lineTo(74, -48 - w); c.lineTo(68, -22 - w); c.lineTo(52, -16 + w); c.lineTo(32, -20); c.closePath(); c.strokeStyle = NACHT; c.lineWidth = 7; c.stroke(); c.fillStyle = MILCH; c.fill(); } fliege(c, 0, 0, 2.3, t, 0, 1); if (fl > 0) { c.save(); c.translate(-26, 22); c.rotate(sin(t * 7) * .15); c.beginPath(); c.roundRect(-15, -9, 30, 21, 3); c.strokeStyle = NACHT; c.lineWidth = 6; c.stroke(); c.fillStyle = KORALLE; c.fill(); strich(c, NACHT, 4, c => c.arc(0, -9, 6, Math.PI, 0)); c.fillStyle = GELB; c.fillRect(-15, -1, 30, 4); c.restore(); } c.restore(); }
  }
  GLOCKEN.forEach(([w], i) => { const v = (u - 14 - i * 9) / 60; if (v < 0 || v > 1.5) return; const X = cos(w) * (137 + v * 60), b = v < .55 ? v / .55 : 1, Y = v < .55 ? misch(70 + sin(w) * 48, 112, b * b) : 112 - abs(sin((v - .55) * 8)) * 34 * max(0, 1 - (v - .55) * 1.6); c.globalAlpha = 1 - stufe(v, 1.15, 1.5); glocke(c, X, Y - 10, 1.12, v * 7 * (i % 2 ? 1 : -1) * (v < 1 ? 1 : 1 / v), 1); c.globalAlpha = 1; });
  for (const [w, v, was] of LADUNG) { const k = (u - w) / 46; if (k < 0 || k > 1.6) continue; const f = min(1, k), X = v * (30 + f * (150 + zuf(w) * 70)), Y = 60 - 4 * 120 * f * (1 - f) + f * 40, a = f * 8 * v; c.globalAlpha = 1 - stufe(k, 1.2, 1.6); if (was === 'keil') keil(c, X, Y, 1.4, a); else if (was === 'glocke') glocke(c, X, Y, 1.6, a, 1); else { c.save(); c.translate(X, Y); c.rotate(a); teil(c, 'kistchen', -34, -34, 68, 68, c => { druck(c, n('M-25-25L25-25L25 25L-25 25Z'), HOLZ, 6, 1.2, 2.5); c.fillStyle = KORALLE; c.fillRect(-7, -23, 14, 46); strich(c, NACHT, 3, c => { c.moveTo(-7, -24); c.lineTo(-7, 24); c.moveTo(7, -24); c.lineTo(7, 24); c.moveTo(-24, -8); c.lineTo(24, -8); c.moveTo(-24, 9); c.lineTo(24, 9); }); }); c.restore(); } c.globalAlpha = 1; }
}

export default {
  schatten: false,
  viech(c, typ, cx, cy, s, q, t) { c.save(); auf(c, cx, cy, s); if (haltung(c, q, t, [['#8577BE', ROSA, '#B9AEE2'], [BLECH, '#3F5BC0', KORALLE], [GELB, ORANGE, '#FFE08A']][typ] || [PAPIER])) { [maus, schrott, fleder][typ]?.(c, q, t, s >= 34); kreisel(c, q, t, -42, 30); } c.restore(); },
  boden(c, cx, cy, s, q, t) { bodenZeit = t; c.save(); auf(c, cx, cy, s); unten(c, q, t); c.restore(); },
  boss,
  geschoss(c, typ, cx, cy, s, q, t) { c.save(); auf(c, cx, cy, s); keil(c, 0, 0, 1.2, t * 9); c.restore(); },
  zone(c, x, y, s, art, u, heiss, t) {
    c.save(); auf(c, x, y, s);
    if (art === 1) {                                         // Käsemeteor: erst der Schatten, dann der Aufschlag
      if (!heiss) { c.fillStyle = `rgba(255,85,70,${.12 + u * .22})`; c.fillRect(0, 0, 100, 100); ell(c, 50, 56, 12 + u * 28, 8 + u * 20, `rgba(26,17,80,${.3 + u * .45})`); strich(c, KORALLE, 5, c => { const r = 46 - u * 10; for (let i = 0; i < 4; i++) { const a = i * 1.571 + t * 2; c.moveTo(50 + cos(a) * r, 54 + sin(a) * r * .8); c.ellipse(50, 54, r, r * .8, 0, a, a + .8); } }); if (u > .55) { const k = (u - .55) / .45; keil(c, 50, -30 + k * k * 76, 1.15 + k * .35, t * 8); } }
      else { c.fillStyle = PFLAUME; c.fillRect(0, 0, 100, 100); for (const [f, r, i] of [[NACHT, 51, 0], [ORANGE, 46, 0], [GELB, 35, 1], [MILCH, 18, 2]]) { c.fillStyle = f; c.beginPath(); for (let k = 0; k < 20; k++) { const a = k / 20 * TAU + i * .2, d = r * (k % 2 ? .66 : 1) + sin(t * 23 + k * 2) * 2; c.lineTo(50 + cos(a) * d, 50 + sin(a) * d); } c.fill(); } c.fillStyle = PFLAUME; c.beginPath(); el(c, 30, 40, 5, 4); el(c, 68, 36, 6, 5); el(c, 62, 68, 5, 4); el(c, 36, 66, 4, 3); c.fill(); }
    } else if (art === 2) {                                  // kreisender Strahl
      if (!heiss) { c.fillStyle = `rgba(255,198,41,${.1 + u * .38})`; c.fillRect(0, 0, 100, 100); c.fillStyle = `rgba(255,120,60,${.35 + u * .5})`; raster(c, 0, 0, 100, 100, 25, () => .2 + u * .42); }
      else { c.fillStyle = GELB; c.fillRect(0, 0, 100, 100); c.fillStyle = MILCH; c.fillRect(8, 8, 84, 84); c.fillStyle = ORANGE; raster(c, 0, 0, 100, 100, 25, (a, b) => .12 + .1 * sin(t * 30 + a * 9 + b * 7)); }
    } else {                                                 // Hebestrahl: alles zieht nach oben
      if (!heiss) { c.fillStyle = `rgba(255,198,41,${.14 + u * .3})`; c.fillRect(0, 0, 100, 100); for (let i = 0; i < 2; i++) { const k = (t * .9 + i / 2) % 1, Y = 112 - k * 124; c.globalAlpha = (.35 + u * .6) * sin(k * Math.PI); strich(c, NACHT, 14, c => { c.moveTo(32, Y + 12); c.lineTo(50, Y - 4); c.lineTo(68, Y + 12); }); strich(c, GELB, 7.5, c => { c.moveTo(32, Y + 12); c.lineTo(50, Y - 4); c.lineTo(68, Y + 12); }); } c.globalAlpha = 1; }
      else { c.fillStyle = '#FFE384'; c.fillRect(0, 0, 100, 100); c.fillStyle = MILCH; for (let i = 0; i < 4; i++) c.fillRect(6 + i * 25, 0, 12, 100); for (let i = 0; i < 6; i++) { const k = (t * 1.9 + zuf(i)) % 1, X = 10 + i * 16; strich(c, i % 2 ? ORANGE : KORALLE, 5, c => { c.moveTo(X, 118 - k * 140); c.lineTo(X, 96 - k * 140); }); } }
    }
    c.restore();
  },
  portraet(c, B, H, t) {
    c.save(); c.scale(H / 100, H / 100); c.lineCap = c.lineJoin = 'round'; const b = B / H * 100, m = b / 2, k0 = korn(c);
    c.fillStyle = NACHT; c.fillRect(0, 0, b, 100); c.fillStyle = '#33217F'; raster(c, 0, 0, b, 100, 3.4, (u, v) => .15 + v * .7); for (let i = 0; i < 46; i++) { const x = zuf(i) * b, y = zuf(i + 70) * 72, r = .25 + zuf(i + 9) * .55; ell(c, x, y, r, r, i % 5 ? MILCH : GELB); if (i % 9 === 0) stern(c, x, y, 1.7, i, GELB); }
    /* Die Erde sieht zu, im Lichtkegel schweben Käse, Kiste und Bombe */
    ell(c, b * .13, 20, 11.6, 11.6, PAPIER); ell(c, b * .13, 20, 10.8, 10.8, NACHT); ell(c, b * .13 + .3, 20.2, 10, 10, '#4E78D8'); c.save(); c.beginPath(); c.arc(b * .13, 20, 10, 0, TAU); c.clip(); c.fillStyle = GELB; c.fill(n('M0 0')); c.beginPath(); el(c, b * .13 - 4, 16, 5.6, 3.6, .5); el(c, b * .13 + 5, 23, 4.4, 5.4, .3); el(c, b * .13 - 3, 27, 3, 2); c.fill(); c.fillStyle = 'rgba(26,17,80,.6)'; raster(c, b * .13 - 10, 9, 21, 22, 2.6, (u, v) => max(0, u + v - .8)); c.restore();
    ell(c, m, 118, b * .72, 36, NACHT); ell(c, m, 119, b * .72, 36, '#B9AECF'); c.fillStyle = 'rgba(75,58,174,.45)'; raster(c, 0, 82, b, 20, 3, (u, v) => .1 + v * .5); for (const [x, y, r] of [[.12, 94, 5], [.86, 92, 6], [.72, 97, 3]]) { ell(c, b * x, y, r, r * .42, '#8C7DC6'); ell(c, b * x + .4, y + .5, r * .8, r * .3, '#A99CE6'); }
    c.fillStyle = 'rgba(255,227,132,.5)'; c.beginPath(); c.moveTo(m - 10, 62); c.lineTo(m + 10, 62); c.lineTo(m + 38, 93); c.quadraticCurveTo(m, 103, m - 38, 93); c.fill(); c.fillStyle = 'rgba(255,253,246,.6)'; c.beginPath(); c.moveTo(m - 5, 62); c.lineTo(m + 5, 62); c.lineTo(m + 21, 95); c.quadraticCurveTo(m, 100, m - 21, 95); c.fill();
    c.save(); c.translate(m, 43); c.scale(.245, .245); KORN = max(.08, k0 * .245); keil(c, -74, 168 + sin(t * 2) * 5, 1.4, .5 + sin(t) * .2); glocke(c, 88, 158 + sin(t * 2 + 1) * 6, 1.5, .6); c.save(); c.translate(6, 184 + sin(t * 2 + 2) * 5); c.rotate(-.3 + sin(t * 1.3) * .1); druck(c, n('M-20-10C-20-16-11-18-10-24L10-24C11-18 20-16 20-10L18 20C18 26-18 26-18 20Z'), '#4B3AAE', 6, 1, 2.5); druck(c, n('M-13-30L13-30L13-23L-13-23Z'), BLECH, 5, 1); strich(c, KORALLE, 5, c => { c.moveTo(0, -31); c.quadraticCurveTo(4, -40, 12, -40); }); stern(c, 14, -42, 11, t * 5, GELB, 4); c.restore();
    objekt(c, { schaden: 0, wund: 0, ab: 0, y: sin(t * 2.3) * 4, neig: -.05 + sin(t * 1.7) * .015, klappe: 1, saugt: true, lid: .2, braue: -.6, px: 0, py: .7, milch: .25, pupille: 1, blick: .2, bimmel: .16 }, t, true); for (let i = 0; i < 3; i++) { const a = t * (1.2 + i * .2) + i * 2.2; fliege(c, cos(a) * 30 + [-210, 205, 120][i], [-60, -70, -160][i] + sin(a * 1.3) * 34, 1.5, t, i); } c.restore(); c.restore();
  },
};
