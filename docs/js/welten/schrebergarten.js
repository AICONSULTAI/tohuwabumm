/* Schrebergarten-Aufstand – ein Linolschnitt: Papier, Grün, Rot-Orange und die dunkle Linienplatte.
   Alles ist geschnitzt: gerade, leicht schiefe Kanten statt Kurven, Licht nur als ausgehobene Kerben.
   Einzelteile sind in Hundertstel-Feldern gezeichnet (100 = eine Feldbreite). */
import { hut } from '../huete.js';
import { FARBEN } from '../konfig.js';

const TINTE = '#1B2A20', PAPIER = '#F5EACD', ROT = '#D63B22', ORANGE = '#F0812A', GLUT = '#FFE08A', LAUB = '#C6CC55', LAUB_T = '#4F7F36', HAUT = '#F4C59A';
const pfade = new Map();
const P = d => { let p = pfade.get(d); if (!p) pfade.set(d, p = new Path2D(d)); return p; };
const voll = (c, d, f) => { c.fillStyle = f; c.fill(P(d)); };
const zug = (c, d, f, b) => { c.strokeStyle = f; c.lineWidth = b; c.stroke(P(d)); };
const zuf = (z, n) => { const v = Math.sin(z * 971.3 + n * 57.31) * 43758.5453; return v - Math.floor(v); };
const auf = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.lineJoin = 'miter'; c.miterLimit = 3; c.lineCap = 'butt'; };
const wort = (c, txt, x, y, gr, farbe, ausr = 'center', wie = '900') => { c.font = `${wie} ${gr}px "Arial Black","Helvetica Neue",Arial,sans-serif`; c.textAlign = ausr; c.textBaseline = 'middle'; c.fillStyle = farbe; c.fillText(txt, x, y); };
const f1 = v => +v.toFixed(1);
/* Vieleck mit unruhiger Schnittkante */
function roh(pkt, saat = 1, amp = 1.5, teil = 24) { let s = '', n = 0; for (let i = 0; i < pkt.length; i += 2) { const x = pkt[i], y = pkt[i + 1], X = pkt[(i + 2) % pkt.length], Y = pkt[(i + 3) % pkt.length], k = Math.max(1, Math.round(Math.hypot(X - x, Y - y) / teil)); for (let j = 0; j < k; j++, n++) s += (n ? 'L' : 'M') + f1(x + (X - x) * j / k + (zuf(saat, n * 2) - .5) * amp * 2) + ' ' + f1(y + (Y - y) * j / k + (zuf(saat, n * 2 + 1) - .5) * amp * 2); } return s + 'Z'; }
const kasten = (x, y, b, h, saat, amp) => roh([x, y, x + b, y, x + b, y + h, x, y + h], saat, amp);
/* Klumpen: Kreis, wie ihn ein Geißfuß schneidet */
function klumpen(x, y, a, b = a, n = 12, saat = 1, amp = .05) { let s = ''; for (let i = 0; i < n; i++) { const w = i / n * 6.2832 + saat, r = 1 + (zuf(saat, i) - .5) * amp * 2; s += (i ? 'L' : 'M') + f1(x + Math.cos(w) * a * r) + ' ' + f1(y + Math.sin(w) * b * r); } return s + 'Z'; }
/* Kerbe: breit angesetzt, spitz ausgelaufen */
const kerbe = (x, y, l, w, b) => { const cx = Math.cos(w), sy = Math.sin(w), q = b / 2; return `M${f1(x - sy * q)} ${f1(y + cx * q)}L${f1(x + cx * l)} ${f1(y + sy * l)}L${f1(x + sy * q)} ${f1(y - cx * q)}Z`; };
const reihe = (x0, y0, x1, y1, n, l, w, b, saat = 1) => { let s = ''; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0; s += kerbe(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, l * (.7 + .6 * zuf(saat, i)), w + (zuf(saat, i + 40) - .5) * .25, b); } return s; };
const kerb = (c, x, y, l, w, b) => { const cx = Math.cos(w), sy = Math.sin(w), q = b / 2; c.moveTo(x - sy * q, y + cx * q); c.lineTo(x + cx * l, y + sy * l); c.lineTo(x + sy * q, y - cx * q); };

/* ---------- Rasen mit Mähspur ---------- */
function boden(c, x, y, s, gx, gy, z) {
  auf(c, x, y, s); const q = (gx + gy) % 2;
  c.fillStyle = q ? '#B9C083' : '#ABB575'; c.fillRect(0, 0, 100.5, 100.5);
  if (s >= 22) {
    const n = s >= 34 ? 9 : 5; c.fillStyle = q ? 'rgba(250,240,205,.3)' : 'rgba(84,112,58,.22)'; c.beginPath();
    for (let i = 0; i < n; i++) { const a = zuf(z, i) * 84 + 6, b = (i + .5) / n * 100, l = 16 + zuf(z, i + 20) * 20; if (q) kerb(c, b, a, l, 1.5708, 5); else kerb(c, a, b, l, 0, 5); } c.fill();
  }
  c.restore();
}

/* ---------- Regentonne ---------- */
const TONNE = roh([13, 4, 6, 46, 13, 93, 32, 98, 68, 98, 87, 93, 94, 46, 87, 4, 70, -12, 30, -12], 3, 1.2), TONNE_OBEN = klumpen(50, 2, 38, 17, 16, 5, .03), WASSER = klumpen(50, 4, 30, 11.5, 14, 6, .04);
const DAUBEN = reihe(18, 26, 40, 30, 4, 60, 1.55, 6, 4) + reihe(24, 60, 32, 62, 2, 28, 1.55, 4, 9), REIFEN = roh([7, 38, 50, 47, 93, 38, 94, 45, 50, 55, 6, 45], 7, .8) + roh([9, 74, 50, 83, 91, 74, 90, 81, 50, 91, 10, 81], 8, .8);
function fest(c, x, y, s, gx, gy, z) {
  auf(c, x, y, s); const fein = s >= 34;
  zug(c, TONNE + TONNE_OBEN, TINTE, 9); voll(c, TONNE, '#27404C'); voll(c, 'M66 14L87 4L94 46L87 93L68 98L60 98Z', TINTE); if (fein) voll(c, DAUBEN, '#5C8090');
  voll(c, REIFEN, fein ? '#C2C6AC' : '#A9B09A'); voll(c, 'M70 43L93 38L94 45L70 51ZM70 79L91 74L90 81L70 87Z', '#5F6F6E');
  voll(c, TONNE_OBEN, '#A9B5A2'); zug(c, WASSER, TINTE, 5); voll(c, WASSER, '#3B6A78');
  voll(c, kerbe(28, 2, 26, .06, 5) + kerbe(38, 8, 22, .03, 3.5), PAPIER);
  if (fein) {                                                                   // was so in der Tonne schwimmt
    if (z < .2) { voll(c, klumpen(62, 5, 7, 4, 7, 3), ORANGE); voll(c, kerbe(58, 3, 9, .3, 2), TINTE); }
    else if (z > .8) { zug(c, 'M60 6L58-22', TINTE, 9); zug(c, 'M60 6L58-22', '#C78B4E', 3.5); }
    else if (z > .55) { voll(c, klumpen(64, 5, 6, 3.4, 6, 9), LAUB); }
  }
  c.restore();
}

/* ---------- Hecke ---------- */
const HECKE = roh([5, -20, 95, -20, 96, 94, 4, 94], 11, 2.4, 11), HECKE_OBEN = roh([7, -18, 93, -18, 94, 24, 6, 24], 12, 1.4, 12), WAAGE = kasten(18, -4, 64, 14, 5, .8);
const SCHNITTRAND = roh([7, -18, 93, -18, 93, -12, 60, -13, 14, -11, 13, 14, 7, 20], 4, .7, 14) + roh([6, 20, 30, 18, 64, 20, 94, 18, 94, 27, 66, 26, 34, 28, 6, 26], 9, .8, 14);
const BLUETEN = [[32, 8], [66, -3]].map(([x, y]) => [0, 1, 2, 3, 4].map(i => { const w = i * 1.2566 + x; return klumpen(x + Math.cos(w) * 6, y + Math.sin(w) * 5.4, 4, 3.8, 6, i, .04); }).join('')).join('');
const blatt = (c, x, y, g, w) => { const a = Math.cos(w) * g, b = Math.sin(w) * g; c.moveTo(x - a, y - b); c.lineTo(x - b * .42, y + a * .42); c.lineTo(x + a, y + b); c.lineTo(x + b * .42, y - a * .42); };
function weich(c, x, y, s, gx, gy, z) {
  auf(c, x, y, s); const fein = s >= 34, R = [[36, '#A2C24E'], [54, '#6FA23F'], [72, '#4F8536']];
  zug(c, HECKE, TINTE, 9); voll(c, HECKE, '#35632F');
  R.forEach(([ry, f], j) => { c.fillStyle = f; c.beginPath(); const n = fein ? 7 : 4; for (let i = 0; i < n; i++) { const w = i % 2 ? .9 : 2.2, k = j * 40 + i; blatt(c, 12 + (i + .5 * (j % 2) + .25) / n * 80, ry + (zuf(z, k) - .5) * 7, (fein ? 8 : 12) * (.85 + zuf(z, k + 9) * .4), w + (zuf(z, k + 5) - .5) * .5); } c.fill(); });
  voll(c, HECKE_OBEN, LAUB);
  c.beginPath(); for (let i = 0, n = fein ? 11 : 4; i < n; i++) blatt(c, 20 + (i + .5) / n * 66, -4 + (i * 7 % 3) * 9 + (zuf(z, i + 230) - .5) * 5, fein ? 5.5 : 9, i % 2 ? .7 : 2.3); c.fillStyle = '#96AE3C'; c.fill();
  voll(c, SCHNITTRAND, '#F1EDB0');                                               // frisch gestutzte Kante
  if (fein) {
    if (z < .13) { zug(c, WAAGE, TINTE, 7); voll(c, WAAGE, ROT); voll(c, kasten(40, -1, 20, 8, 3, .4), GLUT); zug(c, 'M47-1V7M53-1V7', TINTE, 2.2); }               // Wasserwaage: Ordnung muss sein
    else if (z > .9) { voll(c, klumpen(62, 2, 14, 9, 9, 4), TINTE); voll(c, klumpen(62, 0, 10, 5.5, 8, 5), '#8A5A34'); voll(c, klumpen(55, 0, 3.4, 3.8, 7, 6) + klumpen(62, -2, 3.4, 3.8, 7, 7) + klumpen(68, 1, 3.4, 3.8, 7, 8), PAPIER); }
    else if (z > .78) { zug(c, BLUETEN, TINTE, 5); voll(c, BLUETEN, '#FFF8E4'); voll(c, klumpen(32, 8, 3, 3, 6) + klumpen(66, -3, 3, 3, 6), ORANGE); }
  }
  c.restore();
}
function zerfall(c, x, y, s, u, z) {
  auf(c, x, y, s); const v = 1 - (1 - u) ** 2;
  if (u < .45) { c.save(); c.translate(50, 94); c.scale(1 + u * .25, 1 - u * 1.6); c.translate(-50, -94); c.globalAlpha = 1 - u * 1.2; zug(c, HECKE, TINTE, 9); voll(c, HECKE, '#35632F'); voll(c, HECKE_OBEN, u < .16 ? GLUT : LAUB); c.restore(); }
  c.globalAlpha = Math.min(1, (1 - u) * 2); c.lineWidth = 5; c.strokeStyle = TINTE;
  for (let i = 0; i < 11; i++) { const w = i / 11 * 6.283 + z * 5, d = 10 + v * (30 + zuf(z, i) * 26), g = (13 - (i % 3) * 3) * (1 - u * .5); c.save(); c.translate(50 + Math.cos(w) * d, 42 + Math.sin(w) * d * .85 - Math.sin(u * 3.14) * 24 + u * u * 20); c.rotate(w * 2 + u * 7); c.scale(g / 10, g / 10); zug(c, BLATT, TINTE, 5); voll(c, BLATT, [LAUB, '#7FAA45', '#2E5229'][i % 3]); c.restore(); }
  c.restore();
}
const BLATT = 'M-11 0L-4-6L5-5L12 1L4 5L-5 5Z';

/* ---------- Zündkürbis ---------- */
const KUERBIS = roh([-10, -30, 8, -31, 24, -26, 36, -12, 38, 6, 32, 23, 18, 33, -2, 34, -20, 32, -33, 22, -38, 5, -35, -13, -24, -26], 21, 1, 16), RIPPEN = kerbe(-14, -27, 24, 2.1, 7) + kerbe(14, -27, 24, 1.05, 7) + kerbe(0, -28, 13, 1.57, 7) + kerbe(-27, 27, 14, -2.2, 5) + kerbe(-9, 33, 9, -1.7, 5) + kerbe(12, 33, 9, -1.4, 5);
const K_LICHT = kerbe(-31, -8, 26, 1.65, 7) + kerbe(-24, -20, 14, 2.3, 5) + kerbe(-22, 18, 10, 1, 4), K_SCHATTEN = roh([24, -26, 36, -12, 38, 6, 32, 23, 18, 33, 26, 20, 30, 4, 28, -12], 5, 1);
const K_AUGEN = 'M-26-15L-6-5L-8 5L-20 5ZM26-15L6-5L8 5L20 5Z', K_MUND = 'M-23 28L-19 17L-9 11L8 10L18 16L23 27L16 24L11 28L5 22L-2 28L-8 23L-14 28Z', STIEL = roh([-8, -28, -5, -40, 5, -42, 9, -29], 5, .8);
const STRAHL = (() => { let s = ''; for (let i = 0; i < 16; i++) { const w = i / 16 * 6.2832, r = i % 2 ? 4 : i % 4 ? 11 : 15; s += (i ? 'L' : 'M') + f1(Math.cos(w) * r) + ' ' + f1(Math.sin(w) * r); } return s + 'Z'; })();
function bombe(c, cx, cy, s, t, u) {
  auf(c, cx, cy, s); const fein = s >= 34, eil = u > .55 ? (u - .55) / .45 : 0, p = 1 + .035 * Math.sin(t * 7) + u * .06 + eil * .05 * Math.sin(t * 34);
  c.translate(0, 35); c.scale(p * (1 + .025 * Math.sin(t * 7)), p); c.translate(0, -35); if (eil) c.rotate(Math.sin(t * 43) * .06 * eil);
  const L = 1 - u * .75, fx = 3 + 17 * L, fy = -41 - 9 * Math.sin(L * 2.6);
  zug(c, KUERBIS + STIEL, PAPIER, 15); zug(c, KUERBIS + STIEL, TINTE, 9); voll(c, KUERBIS, eil && Math.sin(t * 24) > .2 ? '#F4451C' : ORANGE);
  voll(c, K_SCHATTEN, ROT); voll(c, RIPPEN, TINTE); if (fein) voll(c, K_LICHT, GLUT); voll(c, STIEL, LAUB_T);
  c.lineCap = 'round'; c.beginPath(); c.moveTo(2, -39); c.quadraticCurveTo(6, -54, fx, fy); c.strokeStyle = TINTE; c.lineWidth = 7; c.stroke(); if (fein) { c.strokeStyle = PAPIER; c.lineWidth = 2.6; c.setLineDash([4, 3]); c.stroke(); c.setLineDash([]); } c.lineCap = 'butt';
  c.save(); c.translate(fx, fy); c.rotate(t * 6); const g = 1 + .3 * Math.sin(t * 29) + eil * .4; c.scale(g, g); zug(c, STRAHL, TINTE, 5); voll(c, STRAHL, GLUT); c.restore();
  const glut = Math.sin(t * (9 + eil * 22)) * .5 + .5; zug(c, K_AUGEN + K_MUND, TINTE, 6); voll(c, K_AUGEN + K_MUND, glut > .4 ? '#FFF3B8' : GLUT);
  voll(c, 'M-15-8L-9-4L-11 4L-15 3ZM15-8L9-4L11 4L15 3Z', TINTE); voll(c, 'M-29-22L-5-9L-6-4L-29-15ZM29-22L5-9L6-4L29-15Z', TINTE);                                          // Zornesbrauen
  c.restore();
}

/* ---------- Explosion: Holzschnittstrahlen ---------- */
const ARME = [[1, 0, -1], [2, 1, 0], [4, 0, 1], [8, -1, 0]];
function zacken(c, form, r, z, farbe, ueber, v) {
  c.fillStyle = farbe; c.beginPath(); for (let i = 0; i < 12; i++) { const w = i / 12 * 6.2832; c.lineTo(Math.cos(w) * r, Math.sin(w) * r); } c.closePath();
  for (const [bit, dx, dy] of ARME) {
    const X = (o, q) => dx * o - dy * q, Y = (o, q) => dy * o + dx * q;
    if (!(form & bit)) { c.moveTo(X(0, -r), Y(0, -r)); for (let i = 0; i <= 8; i++) { const w = -1.5708 + i / 8 * 3.1416, q = i % 2 ? r + z * (i === 3 || i === 5 ? 1.1 : .7) : r * .96; c.lineTo(X(Math.cos(w) * q, Math.sin(w) * q), Y(Math.cos(w) * q, Math.sin(w) * q)); } c.closePath(); continue; }
    c.moveTo(X(0, -r), Y(0, -r)); const l = 50 + ueber;
    for (let i = 1; i <= 6; i++) { const o = i === 6 ? l : i * 8.33 + (i % 2 ? v : 0); c.lineTo(X(o, -r - (i % 2 ? z * (.7 + .5 * zuf(i + v, 1)) : 0)), Y(o, -r - (i % 2 ? z * (.7 + .5 * zuf(i + v, 1)) : 0))); }
    for (let i = 6; i >= 0; i--) { const o = i === 6 ? l : i * 8.33 + (i % 2 ? v : 0); c.lineTo(X(o, r + (i % 2 ? z * (.7 + .5 * zuf(i + v, 2)) : 0)), Y(o, r + (i % 2 ? z * (.7 + .5 * zuf(i + v, 2)) : 0))); }
    c.closePath();
  }
  c.fill();
}
const SAMEN = 'M-6 0L0-4L7 0L0 4Z';
function flamme(c, cx, cy, s, form, u, t) {
  auf(c, cx, cy, s); const k = u < .12 ? .55 + u / .12 * .45 : u > .62 ? 1 - (u - .62) / .38 * .68 : 1, m = u > .6 ? Math.max(.05, 1 - (u - .6) / .36) : 1, v = Math.sin(t * 20) * 1.5;
  zacken(c, form, 37 * k, 10 * k, TINTE, 0, v); zacken(c, form, 32 * k, 9.5 * k, u > .7 ? '#A8431F' : ROT, 1, v);
  zacken(c, form, 21 * k * m, 9 * k * m, ORANGE, 1.6, v + 2); zacken(c, form, 11 * k * m, 7 * k * m, '#FFD25A', 2, v - 2); zacken(c, form, 4 * k * m, 4 * k * m, '#FFFBE0', 2.4, v);
  if (s >= 34) {                                                                // Schnittkerben quer zum Strahl
    c.fillStyle = TINTE; c.beginPath(); for (const [bit, dx, dy] of ARME) if (form & bit) for (let i = 0; i < 3; i++) for (const q of [-1, 1]) { const o = 8 + i * 16.6; kerb(c, dx * o - dy * q * 38 * k, dy * o + dx * q * 38 * k, 17 * k, Math.atan2(-dx * q, dy * q) + (dx + dy) * q * .35, 5 * k); } c.fill();
  }
  const e = Math.sin(Math.min(1, u * 1.1 + .05) * Math.PI);                     // Kürbiskerne und Rauch
  for (let i = 0; i < 4; i++) { const w = i * 1.7 + form * .8, d = 14 + u * 34; c.save(); c.translate(Math.cos(w) * d, Math.sin(w) * d - e * 14); c.rotate(w * 3 + u * 8); zug(c, SAMEN, TINTE, 5); voll(c, SAMEN, PAPIER); c.restore(); }
  if (u > .5) { const q = (u - .5) * 2; c.globalAlpha = Math.min(1, (1 - u) * 5); for (let i = 0; i < 2; i++) { const n = i ? 1 : -1; c.save(); c.translate(n * (9 + form % 3 * 5), n * 14 - q * 26); c.scale(n * (.35 + q * .75), .35 + q * .75); zug(c, RAUCH, TINTE, 5); voll(c, RAUCH, '#CFC5A6'); voll(c, RAUCH_K, TINTE); c.restore(); } }
  c.restore();
}
const RAUCH = klumpen(-11, 4, 13, 10, 8, 7, .1) + klumpen(9, 5, 15, 11, 8, 3, .1) + klumpen(-1, -6, 14, 11, 9, 2, .1), RAUCH_K = 'M-14 9L-4 11L4 7L8 0L2-6L-5-5L-7 1L-2 4L-1 1L-3 0L-2-2L2-2L4 1L1 5L-5 7Z';

/* ---------- Gartenzwerge ---------- */
const JACKE = roh([-23, -17, 23, -17, 32, -2, 37, 24, 0, 28, -37, 24, -32, -2], 31, .9, 20), J_LICHT = kerbe(-27, -9, 30, 1.74, 9) + kerbe(-18, -4, 14, 1.65, 5) + kerbe(-31, 22, 11, -1.45, 5), J_SCHATTEN = roh([23, -15, 31, -2, 36, 23, 19, 26, 25, 4], 6, .8) + kerbe(14, 26, 13, -1.5, 5);
const HOSE = roh([-25, 18, 25, 18, 24, 31, 2, 31, 0, 27, -2, 31, -24, 31], 8, .6), STIEFEL = roh([-10, -8, 7, -8, 8, 0, 12, 3, 12, 7, -11, 7], 9, .5);
const SCHAEDEL = roh([-15, -50, 0, -55, 15, -50, 21, -37, 19, -20, 0, -14, -19, -20, -21, -37], 14, .7, 16), S_LICHT = kerbe(-13, -47, 14, -.3, 5);
const KRANZ = roh([-18, -39, -27, -40, -24, -33, -31, -29, -24, -25, -26, -19, -17, -20], 15, .5, 30) + roh([18, -39, 27, -40, 24, -33, 31, -29, 24, -25, 26, -19, 17, -20], 16, .5, 30);
const BART = roh([-21, -26, -10, -18, 0, -21, 10, -18, 21, -26, 20, -9, 14, -5, 14, 4, 8, 5, 4, 19, -1, 9, -6, 15, -8, 4, -14, 4, -14, -5, -20, -10], 17, .5, 40), BART_K = kerbe(-12, -12, 13, 1.4, 3.4) + kerbe(-4, -9, 15, 1.5, 3.4) + kerbe(4, -10, 20, 1.6, 3.4) + kerbe(11, -12, 13, 1.7, 3.4);
const SCHNAUZ = roh([0, -23, 13, -25, 21, -16, 9, -15, 0, -18, -9, -15, -21, -16, -13, -25], 18, .4, 30), NASE = klumpen(0, -26, 7.5, 6.5, 8, 3, .06), BRAUEN = 'M-18-43L-5-46L-4-41L-17-39ZM18-43L5-46L4-41L17-39Z';
const AERMEL = roh([-9, -10, 8, -10, 11, 14, -9, 14], 19, .6, 30), HAND = klumpen(1, 17, 7.5, 7, 8, 2, .07), STIELH = 'M0 19V-38', ZINKEN = 'M-10-38H10M-9-38V-48M-3-38V-48M3-38V-48M9-38V-48';
/* von der Seite, nach rechts */
const S_JACKE = roh([-17, -17, 10, -17, 24, -2, 29, 22, 2, 28, -26, 25, -24, 0], 32, .9, 20), S_KOPF = roh([-14, -49, 0, -55, 13, -50, 19, -37, 17, -18, -6, -15, -16, -22, -18, -37], 33, .7, 16), S_BART = roh([-2, -27, 6, -20, 21, -23, 31, -11, 28, -3, 31, 5, 22, 5, 19, 16, 13, 6, 7, 6, 6, -4, -2, -5, -6, -16], 34, .5, 40), S_BART_K = kerbe(5, -15, 13, 1, 3.4) + kerbe(13, -16, 18, 1.1, 3.4) + kerbe(21, -16, 14, 1.2, 3.4);
const S_NASE = klumpen(22, -29, 8, 6.5, 8, 5, .06), S_KRANZ = roh([-3, -42, -16, -47, -15, -39, -24, -37, -17, -31, -23, -24, -13, -25, -11, -17, -2, -23], 35, .5, 40), S_LICHT_J = kerbe(-16, -9, 31, 1.75, 9) + kerbe(-19, 23, 12, -1.5, 5), S_SCHATTEN = roh([15, -10, 23, -2, 28, 21, 12, 25, 18, 6], 37, .7);
/* von hinten */
const H_KRANZ = roh([-19, -40, -28, -40, -23, -33, -30, -28, -24, -24, -25, -16, -16, -18, -12, -11, -6, -16, 0, -10, 6, -16, 12, -11, 16, -18, 25, -16, 24, -24, 30, -28, 23, -33, 28, -40, 19, -40, 11, -34, 0, -32, -11, -34], 36, .5, 40), H_KRANZ_K = kerbe(-15, -30, 12, 1.7, 3.4) + kerbe(-5, -28, 12, 1.6, 3.4) + kerbe(5, -28, 12, 1.5, 3.4) + kerbe(15, -30, 12, 1.4, 3.4), TRAEGER = 'M-17-9L15 14M17-9L-15 14';
const FARBIG = { haut: HAUT, haar: '#FFF8E4', nase: '#EE7352', stiefel: '#4B3524', holz: '#C78B4E', schnalle: GLUT };
const KERAMIK = { haut: '#E3D6BC', haar: '#F6EFDD', nase: '#D9C6A6', stiefel: '#BBA988', holz: '#CFBE9C', schnalle: '#F6EFDD', F: { hell: '#FFFBEF', voll: '#DDCEAF', dunkel: '#A48F6C' } };

const RECHEN = STIELH + ZINKEN;
function harke(c, x, y, w, K) { c.save(); c.translate(x, y); c.rotate(w); zug(c, RECHEN, PAPIER, 12); zug(c, RECHEN, TINTE, 7.6); zug(c, STIELH, K.holz, 3.4); zug(c, ZINKEN, '#B9C4B0', 2.6); c.restore(); }
function arm(c, x, y, w, seite, F, K, fein, mitHarke) {
  c.save(); c.translate(x, y); c.scale(seite, 1); c.rotate(w); if (mitHarke) harke(c, 5, 17, -w * .88 + .06, K);
  zug(c, HAND + AERMEL, TINTE, 7); voll(c, HAND, K.haut); zug(c, AERMEL, TINTE, 5); voll(c, AERMEL, F.voll); if (fein) voll(c, 'M-7-7L-2-7L-4 9Z', F.hell); voll(c, 'M-9 9H10.5V14H-9Z', F.dunkel); c.restore();
}
function auge(c, x, y, st, blinz) {
  c.lineCap = 'round'; c.strokeStyle = TINTE; c.lineWidth = 4.5; c.beginPath();
  if (st === 'jubel') { c.moveTo(x - 5, y + 2); c.lineTo(x, y - 3); c.lineTo(x + 5, y + 2); c.stroke(); }
  else if (st === 'raus') { c.moveTo(x - 4, y - 4); c.lineTo(x + 4, y + 4); c.moveTo(x + 4, y - 4); c.lineTo(x - 4, y + 4); c.stroke(); }
  else if (st === 'angst') { c.arc(x, y - 2, 7.8, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3.5; c.stroke(); c.beginPath(); c.arc(x, y - 2, 2.4, 0, 7); c.fillStyle = TINTE; c.fill(); }
  else { c.ellipse(x, y, 4.2, 5.6 * blinz, 0, 0, 7); c.fillStyle = TINTE; c.fill(); c.beginPath(); c.arc(x - 1.2, y - 2 * blinz, 1.5 * blinz, 0, 7); c.fillStyle = '#fff'; c.fill(); }
  c.lineCap = 'butt';
}
function zwerg(c, s, f, st, K = FARBIG) {
  const F = K.F || f.farbe, fein = s >= 34, g = f.gang, geht = g >= 0, w = geht ? Math.sin(g * 6.283) : 0, seite = f.blick === 2 || f.blick === 4, starr = K !== FARBIG, atem = geht || starr ? 0 : Math.sin(f.t * 2.2 + f.z * 6) * .012, blinz = ((f.t * .27 + f.z) % 1) < .035 ? .15 : 1;
  c.save(); if (f.blick === 4) c.scale(-1, 1);
  const kipp = w * (seite ? .05 : .09), bein = (x, h, dx = 0) => { c.save(); c.translate(x + dx, 30 - h); if (!seite) c.scale(x < 0 ? -1 : 1, 1); zug(c, STIEFEL, TINTE, 7); voll(c, STIEFEL, K.stiefel); c.restore(); };
  const korpus = seite ? S_JACKE + S_KOPF : JACKE + SCHAEDEL, jub = st === 'jubel', aw = jub ? -2.7 + Math.sin(f.t * 15) * .22 : st === 'angst' ? -2.2 + Math.sin(f.t * 44) * .1 : 0;
  c.save(); c.translate(0, 34); c.rotate(kipp); c.translate(0, -34 - Math.abs(w) * 3); zug(c, korpus, PAPIER, 17); if (f.blick !== 1 && !seite) zug(c, KRANZ, PAPIER, 13); c.restore();   // freigeschnittener Papierrand
  if (seite) { bein(-9, Math.max(0, w) * 7, w * 11); bein(7, Math.max(0, -w) * 7, -w * 11); } else { bein(-13, Math.max(0, w) * 8); bein(13, Math.max(0, -w) * 8); }
  c.translate(0, 34); c.rotate(kipp); c.scale(1 - atem, 1 + atem); c.translate(0, -34 - Math.abs(w) * 3);
  zug(c, HOSE, TINTE, 7); voll(c, HOSE, F.dunkel);
  if (seite) {
    harke(c, 1, 14, aw ? -.25 : -.5 - w * .12, K);
    zug(c, S_JACKE, TINTE, 8); voll(c, S_JACKE, F.voll); if (fein) voll(c, S_LICHT_J, F.hell); voll(c, S_SCHATTEN, F.dunkel); voll(c, 'M-26 14L28 13L29 20L-26 21Z', TINTE); if (fein) voll(c, 'M16 14H23V20H16Z', K.schnalle);
    zug(c, S_KOPF, TINTE, 8); voll(c, S_KOPF, K.haut); if (fein) voll(c, kerbe(-5, -49, 13, .1, 4), '#FFE9CC');
    zug(c, S_KRANZ, TINTE, 6); voll(c, S_KRANZ, K.haar); zug(c, S_BART, TINTE, 7); voll(c, S_BART, K.haar); if (fein) voll(c, S_BART_K, TINTE);
    auge(c, 9, -35, st, blinz); if (st !== 'angst') voll(c, 'M3-45L16-44L15-40L3-40Z', K.haar); zug(c, S_NASE, TINTE, 6); voll(c, S_NASE, K.nase);
    arm(c, -3, -3, aw || -.1 - w * .5, 1, F, K, fein, false);
  } else if (f.blick === 1) {
    arm(c, -33, -4, aw || .16 + w * .3, -1, F, K, fein, true); arm(c, 33, -4, aw || .16 - w * .3, 1, F, K, fein, false);
    zug(c, JACKE, TINTE, 8); voll(c, JACKE, F.voll); if (fein) voll(c, J_LICHT, F.hell); voll(c, J_SCHATTEN, F.dunkel); zug(c, TRAEGER, F.dunkel, 6); voll(c, 'M-35 14L35 14L36 21L-36 21Z', TINTE);
    zug(c, SCHAEDEL, TINTE, 8); voll(c, SCHAEDEL, K.haut); if (fein) voll(c, S_LICHT, '#FFE9CC'); zug(c, H_KRANZ, TINTE, 7); voll(c, H_KRANZ, K.haar); if (fein) voll(c, H_KRANZ_K, TINTE);
  } else {
    zug(c, JACKE, TINTE, 8); voll(c, JACKE, F.voll); if (fein) voll(c, J_LICHT, F.hell); voll(c, J_SCHATTEN, F.dunkel); voll(c, 'M-35 14L35 14L36 21L-36 21Z', TINTE); if (fein) voll(c, 'M-5 14.5H5V20.5H-5Z', K.schnalle);
    arm(c, -33, -4, aw || .16 + w * .3, -1, F, K, fein, false); arm(c, 33, -4, aw || .16 - w * .3, 1, F, K, fein, true);
    zug(c, KRANZ, TINTE, 7); voll(c, KRANZ, K.haar); zug(c, SCHAEDEL, TINTE, 8); voll(c, SCHAEDEL, K.haut); if (fein) voll(c, S_LICHT, '#FFE9CC');
    zug(c, BART, TINTE, 7); voll(c, BART, K.haar); if (fein) voll(c, BART_K, TINTE);
    if (jub) { voll(c, 'M-8-19H8L5-8L0-5L-5-8Z', TINTE); voll(c, 'M-4-10L0-12L4-10L0-7Z', ROT); }
    zug(c, SCHNAUZ, TINTE, 5.5); voll(c, SCHNAUZ, K.haar); auge(c, -9.5, -34, st, blinz); auge(c, 9.5, -34, st, blinz);
    if (st !== 'angst') voll(c, BRAUEN, K.haar); zug(c, NASE, TINTE, 6); voll(c, NASE, K.nase); if (fein) voll(c, kerbe(-4, -28, 6, -.3, 2.6), PAPIER);
  }
  if (f.hut > 0) { c.save(); c.translate(seite ? -1 : 0, -45); if (f.blick === 4) c.scale(-1, 1); c.lineCap = c.lineJoin = 'round'; c.scale(100 / s, 100 / s); hut(c, f.hut, 0, 0, .56 * s, f.blick, F); c.restore(); }
  c.restore();
}
const SPRUENGE = 'M-12-10L-4 0L-10 8L0 18M14-8L6 2L12 10M-14-46L-6-40L-9-34';
function figur(c, cx, cy, s, f) {
  auf(c, cx, cy, s); const st = f.stimmung || 'normal', u = f.u || 0, t = f.t;
  if (st === 'raus') {                                                          // erstarrt zu Keramik, wackelt, kippt um
    c.globalAlpha = Math.min(1, (1 - u) * 6);
    if (u < .16) { c.translate(Math.sin(t * 60) * 2.5, 0); zwerg(c, s, { ...f, blick: 3, gang: -1 }, 'angst'); }
    else {
      const q = Math.min(1, Math.max(0, (u - .34) / .26)), prall = u > .6 ? Math.abs(Math.sin((u - .6) * 24)) * Math.exp(-(u - .6) * 14) : 0, wank = u < .34 ? Math.sin((u - .16) * 62) * .1 * (u - .1) * 5 : 0, w = q * q * 1.5 - prall * .3 + wank;
      c.save(); c.translate(-34 * q, 33); c.rotate(w); c.translate(-26 * q, -33); zwerg(c, s, { ...f, blick: 3, gang: -1, t: 0, z: .5 }, 'raus', KERAMIK); if (u > .6) zug(c, SPRUENGE, TINTE, 3); c.restore();
      if (u < .3) { c.save(); c.translate(-16, -34); c.rotate(u * 9); const g = Math.sin((u - .16) / .14 * 3.14) * 1.3; c.scale(g, g); voll(c, STRAHL, '#FFFFFF'); c.restore(); }
      if (u > .6 && u < .85) { c.strokeStyle = TINTE; c.lineWidth = 4; const e = (u - .6) * 60; c.beginPath(); for (let i = 0; i < 6; i++) { const v = -2.9 + i * .52; c.moveTo(Math.cos(v) * (36 + e), 26 + Math.sin(v) * (30 + e)); c.lineTo(Math.cos(v) * (46 + e), 26 + Math.sin(v) * (40 + e)); } c.stroke(); }
    }
    c.restore(); return;
  }
  c.translate(st === 'angst' ? Math.sin(t * 48) * 1.8 : 0, st === 'jubel' ? -Math.abs(Math.sin(t * 6.5 + f.z * 3)) * 17 : 0); zwerg(c, s, f, st); c.restore();
}

/* ---------- Nachwachsen ---------- */
const TRIEB = 'M0 0C-3-14 4-22 0-34', TRIEB_B = 'M0-34L-9-46L-2-50L3-40ZM0-34L10-44L13-36L4-30ZM-1-16L-14-22L-13-14Z';
function spross(c, x, y, s, u, t) {
  auf(c, x, y, s); const w = Math.sin(t * 9) * .04;
  if (u < .5) { const q = Math.min(1, u / .3); for (let i = 0; i < 4; i++) { c.save(); c.translate(20 + i * 20, 88 - (i % 2) * 18); c.rotate(w * 2 * (i % 2 ? 1 : -1)); c.scale(q, q * (.8 + i % 3 * .2)); zug(c, TRIEB, TINTE, 9); zug(c, TRIEB, LAUB_T, 4); zug(c, TRIEB_B, TINTE, 5); voll(c, TRIEB_B, LAUB); c.restore(); } }
  if (u > .4) { const q = (u - .4) / .6, h = q * (1.18 - .18 * q); c.translate(50, 94); c.rotate(w * (1 - q)); c.scale(.7 + .3 * q, h); weich(c, -50, -94, 100, 0, 0, .3); }
  c.restore();
}

/* ---------- Umgebung ---------- */
const FERN = '#3A4B38';                                                         // weichere Linienplatte für alles, was nicht mitspielt
const hin = (c, x, y, mal, k = 1, w = 0) => { c.save(); c.translate(x, y); if (w) c.rotate(w); c.scale(k, k); mal(c); c.restore(); };
const druck = (c, d, f, b = 6) => { zug(c, d, FERN, b); voll(c, d, f); };
const SCHLAG = 'rgba(40,62,40,.3)';
const L_WAND = roh([-92, 4, -92, -84, 92, -84, 92, 4], 41, 1), L_DACH = roh([-112, -78, -76, -142, 80, -142, 114, -78], 42, 1.4), L_BRETT = reihe(-84, -78, 84, -78, 11, 72, 1.57, 5, 3), L_SCHINDEL = [0, 1, 2].map(j => reihe(-88 + j * 9, -92 - j * 16, 92 - j * 9, -92 - j * 16, 13 - j, 12, -1.57, 9, j + 2)).join('');
function laube(c, dach, wand, nr) {
  voll(c, 'M-94 4H96L130 26H-60Z', SCHLAG); druck(c, L_WAND, wand); voll(c, L_BRETT, 'rgba(27,42,32,.35)'); druck(c, L_DACH, dach); voll(c, L_SCHINDEL, 'rgba(27,42,32,.55)'); druck(c, kasten(48, -168, 18, 34, 5), '#8A5A44', 5);
  druck(c, kasten(-66, -62, 52, 40, 6, .8), GLUT); zug(c, 'M-40-62V-22M-66-42H-14', FERN, 5); voll(c, 'M-66-62L-46-62L-66-34ZM-14-62L-34-62L-14-34Z', '#E8D9D0'); druck(c, kasten(-72, -22, 64, 13, 7, .8), ROT, 5); for (let i = 0; i < 4; i++) druck(c, klumpen(-64 + i * 16, -26, 7, 7, 7, i + 1, .12), i % 2 ? PAPIER : ORANGE, 3.5);
  druck(c, kasten(18, -66, 46, 70, 8, .8), LAUB_T); voll(c, 'M41-52L50-44L41-34L32-44Z', PAPIER); voll(c, klumpen(56, -28, 3.5, 3.5, 6), GLUT); wort(c, nr, 41, -14, 17, PAPIER);
}
const ZAUN = (() => { let k = ''; for (let i = 0; i < 4; i++) { const x = i * 25; k += `M${x} 0L${x + 25}-46M${x + 25} 0L${x}-46`; } return k; })();
function zaun(c, n) { for (let i = 0; i < n; i++) hin(c, i * 100, 0, () => { voll(c, 'M0 2H100L112 12H12Z', 'rgba(40,62,40,.2)'); zug(c, ZAUN, FERN, 13); zug(c, ZAUN, '#C99B62', 6); zug(c, 'M0-9H100M0-37H100', FERN, 4); druck(c, 'M-6 4L-5-56L0-62L6-56L6 4Z', '#A97443', 5); }); }
function sonnenblume(c, k) {
  zug(c, 'M0 0L-3-60', FERN, 11); zug(c, 'M0 0L-3-60', LAUB_T, 5); druck(c, 'M-2-20L-26-34L-20-14ZM-2-34L22-50L18-28Z', '#7FAA45', 4); let d = ''; for (let i = 0; i < 12; i++) { const w = i / 12 * 6.283; d += `M${f1(-3 + Math.cos(w - .24) * 13)} ${f1(-76 + Math.sin(w - .24) * 13)}L${f1(-3 + Math.cos(w) * 32)} ${f1(-76 + Math.sin(w) * 30)}L${f1(-3 + Math.cos(w + .24) * 13)} ${f1(-76 + Math.sin(w + .24) * 13)}Z`; }
  zug(c, d, FERN, 6); voll(c, d, k % 2 ? '#F3B63A' : ORANGE); druck(c, klumpen(-3, -76, 14, 13, 9, k + 2), '#6B3F24', 4); voll(c, kerbe(-11, -80, 12, .2, 3) + kerbe(-9, -73, 10, .1, 3), GLUT);
}
const KOHL = klumpen(0, 0, 21, 18, 9, 3, .12), KOHL_I = klumpen(-1, -2, 12, 10, 8, 5, .1), KOHL_R = kerbe(-17, 2, 14, -.2, 3.5) + kerbe(16, 5, 14, 3.4, 3.5) + kerbe(0, 15, 13, -1.6, 3.5) + kerbe(-9, -14, 11, 1, 3.5);
function beet(c, b, art, z) {
  druck(c, kasten(0, 0, b, 92, 7, 1.6), '#7A4E33', 8); voll(c, reihe(8, 14, b - 24, 16, Math.round(b / 26), 20, .05, 4, 3) + reihe(14, 48, b - 20, 50, Math.round(b / 26), 20, .05, 4, 5) + reihe(8, 80, b - 24, 80, Math.round(b / 26), 20, .05, 4, 6), 'rgba(27,42,32,.6)');
  const n = Math.floor(b / 46); for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const x = 25 + i * (b - 50) / Math.max(1, n - 1), y = 26 + j * 42; hin(c, x, y, () => { if (art === 0) { druck(c, KOHL, '#8FB553', 5); voll(c, KOHL_R, '#4F7F36'); druck(c, KOHL_I, LAUB, 3.5); } else if (art === 1) { druck(c, 'M-12 6L0-4L12 6L6 14H-6Z', ORANGE, 4); druck(c, 'M0-2L-14-22L-4-14L0-28L5-14L15-21Z', '#5C8E3A', 4); } else { druck(c, 'M-15 8Q0-20 15 8Z', ROT, 5); voll(c, klumpen(-5, 0, 3, 3, 6) + klumpen(5, 2, 2.6, 2.6, 6), PAPIER); druck(c, 'M-10-6L0-18L10-6L0-9Z', '#5C8E3A', 4); } }, .85 + zuf(z, i + j * 9) * .25); }
}
function obstbaum(c, frucht) {
  voll(c, klumpen(22, 6, 74, 15, 14, 2, .04), SCHLAG); druck(c, 'M-10 6L-7-46H8L12 6Z', '#7A4E33', 6); druck(c, B_KRONE, '#5F9040', 7); voll(c, B_TIEF, '#33592F'); voll(c, B_LICHT, LAUB); for (let i = 0; i < 6; i++) { const w = i * 1.13 + .4; druck(c, klumpen(Math.cos(w) * (26 + i * 5), -92 + Math.sin(w) * (22 + i * 3), 8, 8, 7, i + 2, .06), frucht, 4); }
}
const B_KRONE = klumpen(0, -92, 66, 56, 15, 4, .09), B_LICHT = reihe(-50, -100, -14, -136, 6, 24, .9, 9, 4) + reihe(-34, -74, 6, -110, 5, 20, .9, 7, 8), B_TIEF = roh([58, -118, 66, -90, 52, -56, 16, -38, -18, -40, 14, -52, 38, -72, 50, -98], 6, 2, 16);
function grill(c) {
  voll(c, 'M-40 4H46L74 20H-14Z', SCHLAG); zug(c, 'M-26 4L-10-46M26 4L10-46M0-46V-10M-20-16H20', FERN, 11); zug(c, 'M-26 4L-10-46M26 4L10-46M-20-16H20', '#9AA692', 4.5); druck(c, 'M-48-72L48-72L36-44L18-34H-18L-36-44Z', '#2B3A31', 6); voll(c, kerbe(-38, -64, 24, .7, 6), '#7C8C7C'); druck(c, klumpen(0, -74, 49, 12, 14, 3, .03), '#4A2A1C', 5); voll(c, reihe(-34, -72, 26, -72, 6, 12, .1, 5, 2), ORANGE);
  for (let i = 0; i < 3; i++) { const d = `M${-28 + i * 20}-68L${-14 + i * 20}-82`; c.lineCap = 'round'; zug(c, d, FERN, 13); zug(c, d, '#C4562F', 8); c.lineCap = 'butt'; }
  c.save(); c.globalAlpha = .85; for (let i = 0; i < 3; i++) hin(c, -6 + i * 12, -108 - i * 34, () => { zug(c, RAUCH, FERN, 6); voll(c, RAUCH, '#E9DFC2'); }, .8 + i * .3); c.restore();
}
function fahne(c) {
  voll(c, 'M-8 4H10L90 16H20Z', SCHLAG); zug(c, 'M0 6V-300', FERN, 13); zug(c, 'M0 6V-300', PAPIER, 6); druck(c, klumpen(0, -304, 9, 9, 8, 2), GLUT, 5);
  const T = roh([5, -292, 60, -300, 110, -286, 166, -296, 162, -206, 108, -196, 60, -210, 5, -202], 44, 1, 22); druck(c, T, LAUB_T, 7); voll(c, 'M6-262L60-270L110-256L165-266L163-236L108-226L60-240L6-232Z', PAPIER); voll(c, reihe(12, -284, 150, -286, 7, 14, .1, 4, 3) + reihe(16, -214, 150, -210, 7, 14, .1, 4, 5), 'rgba(27,42,32,.5)');
  c.save(); c.translate(84, -249); c.rotate(-.03); wort(c, 'FRIEDEN e. V.', 0, 0, 19, ROT); c.restore();
}
function ordnung(c) {
  zug(c, 'M-96 6V-60M96 6V-60', FERN, 17); zug(c, 'M-96 6V-60M96 6V-60', '#A97443', 8); druck(c, O_TAFEL, '#22362A', 8); voll(c, O_RAND, PAPIER); voll(c, kasten(-132, -204, 264, 156, 5, .8), '#22362A');
  wort(c, 'GARTENORDNUNG', 0, -182, 25, GLUT); zug(c, 'M-116-164H116', ROT, 4);
  ['Hecke: 1,25 m. Wir messen.', 'Unkraut bitte anmelden.', 'Zwerge grüßen zuerst.', 'Lachen nur bis 13 Uhr.'].forEach((z, k) => { wort(c, '§' + (k + 1), -108, -145 + k * 26, 17, ORANGE); wort(c, z, -90, -145 + k * 26, 14.5, PAPIER, 'left', '700'); });
}
const O_TAFEL = kasten(-142, -214, 284, 176, 45, 1.6), O_RAND = kasten(-137, -209, 274, 166, 46, 1.2);
const SONNE = klumpen(0, 0, 18, 18, 20, 3, .025), SONNE_L = reihe(-13, -7, -8, 9, 5, 13, .05, 1.7, 4), SONNE_Z = (() => { let s = ''; for (let i = 0; i < 26; i++) { const w = i / 26 * 6.2832; s += kerbe(Math.cos(w) * 20.5, Math.sin(w) * 20.5, i % 2 ? 3 : 5, w, 2); } return s; })();
function sonne(c) { voll(c, SONNE, '#F3B63A'); voll(c, SONNE_Z, '#F3B63A'); voll(c, SONNE_L, PAPIER); }
const KRAEHE = 'M-46-14L-20-22L-4-4L6-6L26-26L50-22L28-12L10 6L-6 8L-24-10Z';
function karre(c) { voll(c, 'M-60 8H50L70 20H-40Z', SCHLAG); zug(c, 'M-20-12L-78-40M-30 4L-24-14', FERN, 11); zug(c, 'M-20-12L-78-40', '#A97443', 5); druck(c, klumpen(34, -2, 15, 15, 10, 3, .03), '#2B3A31', 5); voll(c, klumpen(34, -2, 5, 5, 6), PAPIER); druck(c, 'M-34-46L52-50L34-14L-18-12Z', ROT, 6); druck(c, 'M-26-48L-10-68L8-60L24-72L44-50Z', '#7A4E33', 5); voll(c, kerbe(-24, -38, 30, .2, 5), '#F39A78'); }
function kanne(c) { zug(c, 'M-4-46Q18-70 28-40', FERN, 11); zug(c, 'M-4-46Q18-70 28-40', '#8FA48A', 5); druck(c, 'M-26-40L-52-62L-60-54L-26-14Z', '#8FA48A', 5); druck(c, kasten(-26, -46, 50, 50, 4), '#8FA48A', 6); voll(c, reihe(-16, -38, 14, -38, 3, 34, 1.57, 5, 3), PAPIER); }

function rand(c, x0, y0, w, h, s) {
  auf(c, x0, y0, s); const W = w * 100, H = h * 100, X = -1500, Y = -2900, B = W + 3000, T = H + 5800;       // hochkant sieht man bis 26 Felder weit
  const M = c.getTransform(), oben = -M.f / M.d - 60, unten = (c.canvas.height - M.f) / M.d + 60, links = -M.e / M.a - 60, rechts = (c.canvas.width - M.e) / M.a + 60;   // was die Leinwand nicht zeigt, wird nicht gemalt
  const da = (x, y) => x > links - 400 && x < rechts + 200 && y > oben - 100 && y < unten + 300;
  c.fillStyle = '#93A862'; c.fillRect(X, Y, B, T);
  for (let j = 0; j < 2; j++) { c.beginPath(); for (let k = 0; k < B * (H + 3380) / 26000; k++) { const x = X + zuf(k, 31 + j) * B, y = -480 + zuf(k, 37 + j) * (H + 3380); if (!da(x, y)) continue; if (x > -90 && x < W + 90 && y > -90 && y < H + 90) continue; kerb(c, x, y, 24 + zuf(k, 41) * 26, zuf(k, 43) < .5 ? .04 : 3.1, 6); } c.fillStyle = j ? 'rgba(246,236,200,.36)' : 'rgba(47,82,45,.36)'; c.fill(); }
  /* Himmel: Papier mit geschnittener Sonne */
  c.fillStyle = '#F2E3BB'; c.fillRect(X, Y, B, 2420); const sx = W * .5 + 330, sy = -640;
  c.beginPath(); for (let i = 0; i < B / 16; i++) { const q = zuf(i, 61) ** .6; kerb(c, X + zuf(i, 62) * B, -900 + q * 400, 90 + zuf(i, 63) * 150, i % 2 ? 0 : 3.1416, 4 + q * 9); } for (let i = 0; i < B / 13; i++) { const q = zuf(i, 64) ** .7; kerb(c, X + zuf(i, 65) * B, -2890 + q * 1990, 80 + zuf(i, 66) * 170, i % 2 ? 0 : 3.1416, 3 + q * 5); } c.fillStyle = 'rgba(240,145,62,.55)'; c.fill();
  hin(c, sx, sy, () => sonne(c), 5); for (let i = 0; i < 16; i++) hin(c, W * .5 - 420 + zuf(i, 67) * 760, -760 - i * 110 - zuf(i, 68) * 60, () => voll(c, KRAEHE, FERN), .7 + zuf(i, 69) * .7, zuf(i, 70) * .5 - .25);
  c.fillStyle = '#5F8450'; c.beginPath(); c.moveTo(X, -470); for (let x = 0; x <= B; x += 70) c.lineTo(X + x, -540 - 40 * Math.sin(x * .0037 + 1) - 16 * Math.sin(x * .013)); c.lineTo(X + B, -470); c.fill(); c.strokeStyle = FERN; c.lineWidth = 7; c.stroke();
  c.beginPath(); for (let k = 0; k < B / 34; k++) kerb(c, X + k * 34, -520 + 26 * Math.sin(k * 1.7), 40, 1.2, 6); c.fillStyle = '#A9BE6C'; c.fill();
  const O = (x, y, f, k) => hin(c, x, y, () => obstbaum(c, f), k), BB = (x, y, b, a) => hin(c, x, y, () => beet(c, b, a, b * .013)), SO = (x, y, n) => { for (let i = 0; i < n; i++) hin(c, x + i * 44, y + (i % 2) * 8, () => sonnenblume(c, i), .85 + zuf(i, 3) * .25); };
  for (let k = 0; k < B / 420; k++) hin(c, X + 160 + k * 420, -430 + zuf(k, 5) * 24, () => (k % 2 ? obstbaum(c, k % 4 === 1 ? ROT : GLUT) : laube(c, ['#C4562F', '#4F6B4A', '#A8743F'][k % 3], ['#E9D9AE', '#D9B27C', '#C9CBA0'][k % 3], k + 11 + '')), .95);
  hin(c, X, -392, () => zaun(c, Math.ceil(B / 100)));
  /* oben am Weg */
  BB(-60, -330, 330, 0); BB(W - 270, -330, 330, 1); SO(W * .5 - 120, -200, 6); hin(c, W * .5 + 250, -190, karre); BB(310, -330, 150, 2); hin(c, 380, -140, kanne);
  /* links */
  O(-215, H * .5 - 245, ROT, 1); O(-470, 90, GLUT, 1.2); hin(c, -236, H * .5 - 20, () => laube(c, '#C4562F', '#E9D9AE', '7')); hin(c, -318, H * .5 + 330, fahne); SO(-196, H * .5 + 250, 2); BB(-262, H * .5 + 290, 140, 0); O(-520, H * .5 + 200, ROT, 1.2); BB(-600, H * .5 + 300, 190, 1); hin(c, -165, H + 20, kanne, .8);
  /* rechts */
  hin(c, W + 246, 128, () => laube(c, '#4F6B4A', '#D9B27C', '8')); SO(W + 370, 150, 3); hin(c, W + 196, H * .5 - 40, grill, 1.05); O(W + 370, H * .5 + 30, GLUT, 1.1); hin(c, W + 268, H * .5 + 300, ordnung); BB(W + 140, H * .5 + 334, 250, 2); O(W + 540, H * .62 + 120, ROT, 1.3); hin(c, W + 480, H * .5 + 330, karre);
  /* unten */
  BB(-40, H + 170, 300, 1); SO(300, H + 262, 6); BB(W * .5 - 20, H + 170, 260, 0); hin(c, W - 330, H + 250, karre); BB(W - 220, H + 170, 300, 2); hin(c, W * .5 - 90, H + 250, kanne); hin(c, X, H + 350, () => zaun(c, Math.ceil(B / 100)));
  for (let k = 0; k < B / 320; k++) O(X + 90 + k * 320, H + 560 + zuf(k, 6) * 90, k % 2 ? ROT : GLUT, 1.15);
  for (let j = 0; j < 4; j++) {                                                 // die nächsten Parzellen, eine Reihe hinter der anderen
    const y = H + 960 + j * 560; if (y - 200 > unten) break; for (let k = 0; k < B / 350; k++) { const n = j * 30 + k, x = X + 60 + k * 350 + (j % 2) * 170, q = zuf(n, 81); if (!da(x, y)) continue; if (q < .42) BB(x, y - 120, 230, n % 3); else if (q < .62) SO(x, y, 4); else if (q < .8) hin(c, x + 90, y - 10, () => laube(c, ['#C4562F', '#4F6B4A', '#A8743F'][n % 3], ['#E9D9AE', '#D9B27C', '#C9CBA0'][n % 3], n % 40 + 21 + '')); else O(x + 80, y - 10, n % 2 ? ROT : GLUT, 1.1); }
    hin(c, X, y + 90, () => zaun(c, Math.ceil(B / 100))); for (let k = 0; k < B / 380; k++) O(X + 150 + k * 380 + zuf(k + j * 9, 82) * 120, y + 290, (k + j) % 2 ? ROT : GLUT, 1.1);
  }
  c.fillStyle = 'rgba(245,234,205,.2)'; c.fillRect(X, Y, B, T);                 // Farbe zurücknehmen, damit die Arena vorn steht
  /* Kiesweg: hier laufen die Geister */
  voll(c, kasten(-92, -84, W + 200, H + 200, 3, 3), 'rgba(40,62,40,.3)'); const weg = kasten(-100, -100, W + 200, H + 200, 48, 3.5); zug(c, weg, FERN, 10); voll(c, weg, '#EADFBE');
  c.save(); c.clip(P(weg)); const drin = (x, y) => x > -30 && x < W + 30 && y > -30 && y < H + 30;
  for (const [f, n, m] of [['rgba(120,104,72,.42)', 7, 0], ['rgba(255,252,236,.9)', 5, 1]]) { c.fillStyle = f; c.beginPath(); for (let k = 0; k < (W + H) * 2 / 100 * n; k++) { const u = zuf(k, 51 + m) * 2 * (W + H + 240), a = 32 + zuf(k, 53 + m) * 60; let x, y; if (u < W + 200) { x = u - 100; y = k % 2 ? -a : H + a; } else { y = (u - W - 200) % (H + 200) - 100; x = k % 2 ? -a : W + a; } if (drin(x, y)) continue; const g = 4 + zuf(k, 57) * 6; blatt(c, x, y, g, zuf(k, 59) * 3); } c.fill(); }
  /* Beetkante aus schräg gestellten Ziegeln */
  c.fillStyle = FERN; c.fillRect(-27, -27, W + 54, H + 54); c.beginPath();
  for (let k = -24; k < W + 14; k += 21) for (const y of [-22, H + 5]) { c.moveTo(k + 6, y); c.lineTo(k + 22, y); c.lineTo(k + 16, y + 17); c.lineTo(k, y + 17); }
  for (let k = 0; k < H - 4; k += 21) for (const x of [-22, W + 5]) { c.moveTo(x, k + 6); c.lineTo(x, k + 22); c.lineTo(x + 17, k + 16); c.lineTo(x + 17, k); } c.fillStyle = '#CF7650'; c.fill();
  c.restore(); c.restore();
}

/* ---------- Luft ---------- */
function stimmung(c, B, H, t) {
  const m = Math.min(B, H) / 1000; c.save(); c.lineCap = 'round';
  for (let k = 0; k < 7; k++) {                                                 // Pusteblumen
    const p = (t * (.035 + zuf(k, 1) * .02) + zuf(k, 2)) % 1, x = (p * 1.2 - .1) * B, y = (zuf(k, 3) * .8 + .1) * H + Math.sin(t * .7 + k * 2) * 30 * m - p * 60 * m, g = m * (.65 + zuf(k, 4) * .4);
    c.save(); c.globalAlpha = .9 * Math.sin(p * Math.PI); c.translate(x, y); c.rotate(Math.sin(t * .9 + k) * .35 + .3); c.scale(g, g); zug(c, PUSTE, '#FFFBEC', 1.5); voll(c, PUSTE_P, '#FFFBEC'); voll(c, 'M-2.5 14L2.5 14L0 24Z', TINTE); c.restore();
  }
  const q = t * .23, x = B * (.5 + .46 * Math.sin(q * 1.3) * Math.cos(q * .31)), y = H * (.45 + .38 * Math.sin(q * 1.9 + 1)), r = Math.cos(q * 1.3) * Math.cos(q * .31) < 0 ? -1 : 1;   // Hummel
  c.globalAlpha = 1; c.translate(x, y + Math.sin(t * 7) * 6 * m); c.scale(m * .68 * r, m * .68); c.globalAlpha = .16; voll(c, 'M-14 52H14L10 58H-10Z', TINTE); c.globalAlpha = .8; const f = Math.sin(t * 70) * .5; c.save(); c.translate(0, -9); c.rotate(-.6 + f); zug(c, FLUG, TINTE, 4); voll(c, FLUG, '#FFFDF2'); c.restore(); c.globalAlpha = 1;
  zug(c, HUMMEL, TINTE, 5); voll(c, HUMMEL, '#F3B63A'); voll(c, 'M-9-12L-2-13L-2 12L-9 11ZM6-12L16-7L17 5L6 12Z', TINTE); voll(c, 'M-19-6L-13-10L-13 9L-19 5Z', PAPIER); c.restore();
}
const PUSTE = (() => { let s = 'M0 16V-2'; for (let i = 0; i < 9; i++) { const w = -2.85 + i * .323 - .02; s += `M0-2L${f1(Math.cos(w) * 15)} ${f1(-2 + Math.sin(w) * 15)}`; } return s; })(), PUSTE_P = (() => { let s = ''; for (let i = 0; i < 9; i++) { const w = -2.85 + i * .323 - .02; s += klumpen(Math.cos(w) * 15, -2 + Math.sin(w) * 15, 2.6, 2.6, 6, i); } return s; })(), FLUG = klumpen(0, -12, 8, 13, 8, 2, .05), HUMMEL = klumpen(0, 0, 19, 13, 10, 3, .05);

/* ---------- Karte für die Auswahl ---------- */
function karte(c, B, H, t) {
  const k = H / 100, W = B / k; c.save(); c.scale(k, k); c.lineJoin = 'miter'; c.miterLimit = 3;
  c.fillStyle = '#F4E6BF'; c.fillRect(0, 0, W, 100); const sx = W * .43, sy = 27;
  c.beginPath(); for (let i = 0; i < W * .55; i++) { const q = zuf(i, 71) ** .55; kerb(c, zuf(i, 72) * (W + 20) - 10 + Math.sin(t * .15 + i) * 1.5, q * 52, 9 + zuf(i, 73) * 20, i % 2 ? 0 : 3.1416, .5 + q * 1.7); } c.fillStyle = 'rgba(238,130,48,.75)'; c.fill();
  hin(c, sx, sy, () => sonne(c), .95);
  c.fillStyle = '#6E9355'; c.strokeStyle = TINTE; c.lineWidth = 1; c.beginPath(); c.moveTo(-2, 70); for (let x = -2; x <= W + 8; x += 7) c.lineTo(x, 51 - 5 * Math.sin(x * .045 + 2) - 1.2 * Math.sin(x * .3)); c.lineTo(W + 8, 70); c.fill(); c.stroke();
  c.beginPath(); for (let x = 0; x < W; x += 5) kerb(c, x, 54 + 3 * Math.sin(x), 7, 1.2, 1.1); c.fillStyle = '#BFCB6E'; c.fill();
  hin(c, W * .84, 62, () => laube(c, '#C4562F', '#E9D9AE', '7'), .165); hin(c, W * .52, 60, () => obstbaum(c, ROT), .14); hin(c, W * .1, 61, () => laube(c, '#4F6B4A', '#D9B27C', '8'), .13); hin(c, W * .64, 62, fahne, .11); for (let i = 0; i < W / 14 + 1; i++) hin(c, i * 14, 66, () => zaun(c, 1), .14);
  c.fillStyle = '#AEB876'; c.fillRect(0, 65, W, 36); c.beginPath(); for (let i = 0; i < 46; i++) { const y = 67 + zuf(i, 1) * 33; kerb(c, zuf(i, 2) * W, y, 3 + (y - 60) * .16, zuf(i, 3) < .5 ? 0 : 3.14, .6 + (y - 60) * .03); } c.fillStyle = 'rgba(47,82,45,.4)'; c.fill();
  /* Die Hecke hat eigene Pläne */
  const hb = Math.max(24, Math.min(31, W * .19)), hx = hb * .72 + 9; for (let i = 1; i >= 0; i--) weich(c, hx - hb * .5 + i * hb * .97, 82 - hb * .95 - i * 1.5, hb, 0, 0, i ? .85 : .5);
  const zx = hx - hb * .72; c.fillStyle = TINTE; c.fillRect(zx - 2.6, 36, 5.2, 48); c.fillStyle = GLUT; c.fillRect(zx - 1.7, 37, 3.4, 46); c.fillStyle = TINTE; for (let i = 0; i < 11; i++) c.fillRect(zx - 1.7, 39 + i * 4, i % 5 ? 1.5 : 3.4, .7);
  for (let i = 0; i < 3; i++) hin(c, hx + hb * (-.25 + i * .5), 82 - hb * 1.1, () => { zug(c, TRIEB, TINTE, 9); zug(c, TRIEB, LAUB_T, 4); zug(c, TRIEB_B, TINTE, 5); voll(c, TRIEB_B, LAUB); }, .17 + .05 * i + .02 * Math.sin(t * 2 + i), Math.sin(t * 1.4 + i) * .12);
  bombe(c, W * .45, 84, 25, t, (t * .28) % 1);
  const gr = Math.min(57, W * .38), gx = W * .76; c.fillStyle = 'rgba(27,42,32,.3)'; c.beginPath(); c.ellipse(gx + 2, 94, gr * .42, 2.8, 0, 0, 7); c.fill();
  figur(c, gx, 94 - gr * .36, gr, { farbe: FARBEN[0], hut: 6, blick: 3, gang: -1, t, z: .4, stimmung: t % 7 > 5.4 ? 'jubel' : 'normal', u: 0 });
  hin(c, W * .97, 110, () => sonnenblume(c, 1), .32, Math.sin(t) * .04); c.restore();
}

export default {
  id: 'schrebergarten', schrift: '#1B2A20',
  farben: { boden: '#B2BA7C', boden2: '#A3AE6E', rand: '#8FA35C', rand2: '#5F7A45', akzent: '#D63B22', licht: '#F5EACD', tief: '#1B2A20' },
  flammenfarben: ['#FFE08A', '#F0812A', '#D63B22'],
  boden, fest, weich, zerfall, extra() {}, rand, bombe, flamme, figur, spross, stimmung, karte,
};
