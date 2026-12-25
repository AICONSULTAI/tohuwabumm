/* Freibad 1987 – gemalt wie eine ausgeblichene Ansichtskarte: Airbrush, grobes Druckraster, Farben neben der Linie.
   Alle Einzelteile sind in Hundertstel-Feldern gezeichnet (100 = eine Feldbreite). */
import { hut } from '../huete.js';
import { FARBEN } from '../konfig.js';

const TINTE = '#28224A', PAPIER = '#FFF6E2', ORANGE = '#F47A20', ORANGE_T = '#B9480F';
const pfade = new Map();
const P = d => { let p = pfade.get(d); if (!p) pfade.set(d, p = new Path2D(d)); return p; };
const voll = (c, d, f) => { c.fillStyle = f; c.fill(P(d)); };
const zug = (c, d, f, b) => { c.strokeStyle = f; c.lineWidth = b; c.stroke(P(d)); };
const DRUCK = 'rgba(240,92,104,.6)';                                             // verrutschte Farbplatte
const zuf = (z, n) => { const v = Math.sin(z * 971.3 + n * 57.31) * 43758.5453; return v - Math.floor(v); };
const oval = (x, y, a, b = a) => `M${x - a} ${y}A${a} ${b} 0 1 1 ${x + a} ${y}A${a} ${b} 0 1 1 ${x - a} ${y}Z`;
const eck = (x, y, b, h, r = 0) => (r ? `M${x + r} ${y}h${b - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - b}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z` : `M${x} ${y}h${b}v${h}h${-b}Z`);
/* Schräg gestelltes Druckraster; groesse(x,y) liefert den Punktradius */
function raster(x0, y0, b, h, d, groesse) { let s = ''; for (let j = 0, y = y0; y <= y0 + h; j++, y += d * .5) for (let x = x0 + (j % 2) * d * .5; x <= x0 + b; x += d) { const r = groesse(x, y); if (r > .3) s += oval(+x.toFixed(1), +y.toFixed(1), +r.toFixed(2)); } return s; }
const auf = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.lineJoin = c.lineCap = 'round'; };
const wort = (c, txt, x, y, gr, farbe, wie = '900', ausr = 'center') => { c.font = `${wie} ${gr}px "Arial Black","Helvetica Neue",Arial,sans-serif`; c.textAlign = ausr; c.textBaseline = 'middle'; c.fillStyle = farbe; c.fillText(txt, x, y); };

/* ---------- Boden ---------- */
const FUGEN = 'M0 0H100M0 33.3H100M0 66.7H100M0 0V100M33.3 0V100M66.7 0V100';
function boden(c, x, y, s, gx, gy, z) {
  auf(c, x, y, s);
  const hell = .5 + .5 * Math.sin(gx * .62 + gy * .45 + 1), bahn = gy % 4 === 2;
  c.fillStyle = (gx + gy) % 2 ? '#A5D2D2' : '#9DCCCF'; c.fillRect(0, 0, 100.5, 100.5);
  for (let k = 0; k < 2; k++) { const n = (zuf(z, k) * 9) | 0; c.fillStyle = k ? 'rgba(255,250,228,.15)' : 'rgba(70,140,160,.13)'; c.fillRect((n % 3) * 33.3, ((n / 3) | 0) * 33.3, 33.3, 33.3); }
  if (bahn) { c.fillStyle = 'rgba(52,112,146,.34)'; c.fillRect(0, 39, 100.5, 22); }
  zug(c, FUGEN, 'rgba(236,248,238,.5)', 2);
  if (s >= 34) { c.fillStyle = 'rgba(58,128,150,.2)'; c.beginPath(); for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const px = i * 25 + (j % 2) * 12.5, r = 1.1 + 2.1 * hell; c.moveTo(px + r, j * 12.5); c.arc(px, j * 12.5, r, 0, 7); } c.fill(); }
  if (z > .55) { c.translate(50, 50); c.rotate(z * 9); zug(c, 'M-34 6C-20 -8-12 12 2 0C12-9 22 6 34-4', 'rgba(255,255,244,.4)', 4); }
  c.restore();
}

/* ---------- Startblock ---------- */
function fest(c, x, y, s, gx, gy, z) {
  auf(c, x, y, s); const fein = s >= 34;
  const umriss = 'M5 34L13-17Q14-22 19-22H81Q86-22 87-17L95 34V92Q95 97 90 97H10Q5 97 5 92Z';
  c.translate(3, -2.5); zug(c, umriss, DRUCK, 9); c.translate(-3, 2.5); zug(c, umriss, TINTE, 9); voll(c, umriss, '#4A5474');
  voll(c, 'M7 34L14.5-17Q15-20 19-20H81Q85-20 85.5-17L93 34Z', '#8C97AC');
  voll(c, 'M7 34L14.5-17Q15-20 19-20H26L18 34Z', '#B4BCC8');
  voll(c, 'M20 27L25-12H75L80 27Z', '#333B60');
  if (fein) zug(c, 'M24 21L76 21M25 13.500L75 13.500M26 6L74 6M27-1.500L73-1.500M28-8L72-8', '#5F6B92', 2.6);
  voll(c, 'M5 34H95V42H5Z', '#C9503F'); if (fein) voll(c, 'M5 34H95V36.500H5Z', '#EE8E75');
  voll(c, 'M80 42H95V92Q95 97 90 97H80Z', 'rgba(24,22,62,.32)');
  if (fein) { voll(c, RASTER_FEST, 'rgba(24,22,62,.38)'); }
  const nr = String(((gx * 2 + gy * 3 + ((z * 5) | 0)) % 9) + 1);
  if (fein) wort(c, nr, 51.5, 61.5, 33, '#E4694F'); wort(c, nr, 49, 60, 33, PAPIER);   // so hoch, dass die Reihe davor die Nummer nicht verdeckt
  c.restore();
}
const RASTER_FEST = raster(8, 46, 84, 48, 9, (x, y) => (y - 44) / 50 * 3.2);

/* ---------- Reservierte Liegen ---------- */
const TUCH = [
  ['#E98A4B', '#FFF1D2', '#9A4A33'], ['#EFC14E', '#FFF6DE', '#D0762E'], ['#E99AA6', '#FFF0E4', '#C2576E'],
  ['#D9694F', '#FFE9C4', '#F0B44A'], ['#C7A2C9', '#FFF3E2', '#875C94'], ['#C99A62', '#FBE7C2', '#7A4B34']];
function muster(c, nr, x, y, b, h) {
  const [a, l, d] = TUCH[nr % 6]; c.save(); c.beginPath(); c.rect(x, y, b, h); c.clip(); c.fillStyle = l; c.fillRect(x, y, b, h);
  if (nr === 0) for (let k = 0; k * 22 < h; k++) { c.fillStyle = k % 2 ? d : a; c.fillRect(x, y + k * 22 + 4, b, k % 2 ? 6 : 14); }
  if (nr === 1) { c.fillStyle = a; c.fillRect(x, y, b, h); c.fillStyle = l; for (let j = 0; j * 17 < h; j++) for (let i = 0; i * 20 < b + 20; i++) { c.beginPath(); c.arc(x + 6 + i * 20 + (j % 2) * 10, y + 8 + j * 17, 5.5, 0, 7); c.fill(); } }
  if (nr === 2) { c.fillStyle = a; for (let j = 0; j * 15 < h; j++) for (let i = j % 2; i * 15 < b; i += 2) c.fillRect(x + i * 15, y + j * 15, 15, 15); }
  if (nr === 3) { c.fillStyle = a; c.fillRect(x, y, b, h); const mx = x + b / 2, my = y + h * .56; c.fillStyle = d; for (let k = 0; k < 14; k++) { const w = k / 14 * 6.283; c.beginPath(); c.moveTo(mx, my); c.lineTo(mx + Math.cos(w - .12) * 70, my + Math.sin(w - .12) * 70); c.lineTo(mx + Math.cos(w + .12) * 70, my + Math.sin(w + .12) * 70); c.fill(); } c.fillStyle = l; c.beginPath(); c.arc(mx, my, 14, 0, 7); c.fill(); }
  if (nr === 4) { c.fillStyle = a; for (let k = 0; k * 20 < b; k++) c.fillRect(x + k * 20, y, 11, h); c.strokeStyle = d; c.lineWidth = 2.4; for (let k = 0; k * 20 < b; k++) { c.beginPath(); c.moveTo(x + k * 20 + 5.5, y); c.lineTo(x + k * 20 + 5.5, y + h); c.stroke(); } }
  if (nr === 5) { c.lineWidth = 7; for (let k = -1; k * 24 < h; k++) { c.strokeStyle = k % 2 ? a : d; c.beginPath(); for (let i = 0; i <= 6; i++) c.lineTo(x + i * b / 6, y + k * 24 + (i % 2 ? 12 : 24)); c.stroke(); } }
  c.restore();
}
const LEHNE = 'M19 38L13-13Q13-24 24-24H76Q87-24 87-13L81 38Z', SITZ = 'M9 34H91V83Q91 94 80 94H20Q9 94 9 83Z', ARM = 'M9 18V58M91 18V58';
function weich(c, x, y, s, gx, gy, z) {
  auf(c, x, y, s); const fein = s >= 34, nr = (z * 6) | 0, d = TUCH[nr][2];
  c.fillStyle = 'rgba(30,72,104,.26)'; c.fillRect(0, 0, 100, 100); c.translate(6, 8); c.scale(.88, .88);          // rundum ein Streifen Wasser im Schatten, sonst verschmelzen Nachbarn
  c.translate(3, -2.5); zug(c, LEHNE + SITZ, DRUCK, 7); c.translate(-3, 2.5);
  zug(c, LEHNE + SITZ, TINTE, 8); voll(c, SITZ, '#E6D7B2'); voll(c, LEHNE, '#FFF8E4');
  voll(c, 'M9 82H91V83Q91 94 80 94H20Q9 94 9 83Z', '#BFA97F');
  if (fein) zug(c, 'M12 47H88M12 58H88M12 69H88', '#B49C74', 3);
  muster(c, nr, 24, -27, 52, 65); c.fillStyle = 'rgba(255,250,230,.34)'; c.fillRect(24, -27, 52, 58);   // Lehne: heller, weil sie zum Licht zeigt
  muster(c, nr, 22, 38, 56, 50); c.fillStyle = 'rgba(255,250,230,.24)'; c.fillRect(22, 38, 56, 50); c.fillStyle = 'rgba(70,24,60,.26)'; c.fillRect(22, 38, 56, 7); c.fillRect(22, 80, 56, 8);
  zug(c, 'M24-27H76V38H78V88H22V38H24Z', TINTE, 3.5); zug(c, 'M19 38H81', TINTE, 3.5);
  if (fein) {
    zug(c, 'M26 93V89M34 94V89M42 93V89M50 94V89M58 93V89M66 94V89M74 93V89', d, 3);
    voll(c, RASTER_LIEGE, 'rgba(60,30,70,.2)'); zug(c, 'M18-12L23 32', '#fff', 2.5);
    const bei = (z * 60) % 6 | 0;                                              // was so auf dem Handtuch vergessen wurde
    if (bei === 0) { voll(c, 'M32 56L60 50L64 70L36 76Z', '#FFF9E8'); zug(c, 'M32 56L60 50L64 70L36 76Z', TINTE, 3); zug(c, 'M39 60L55 56.500M41 66L58 62', '#D2573F', 3); }
    if (bei === 1) { zug(c, 'M30 58Q50 49 70 58', TINTE, 4); voll(c, oval(39, 62, 10, 8) + oval(61, 62, 10, 8), TINTE); zug(c, 'M34 60L38 57M56 60L60 57', '#FFE9A8', 2.6); }
    if (bei === 2) { zug(c, 'M36 52V44H64V52' + eck(29, 52, 42, 23, 4), TINTE, 7); voll(c, eck(29, 52, 42, 23, 4), '#D8573E'); voll(c, oval(39, 64, 6.5) + oval(61, 64, 6.5), '#2D2A52'); voll(c, eck(47, 57, 6, 13), '#FBE7B0'); }
    if (bei === 3) { zug(c, eck(31, -14, 38, 17, 2), TINTE, 6); voll(c, eck(31, -14, 38, 17, 2), '#FFF6E2'); wort(c, 'MEINS', 50, -5, 10.5, '#C23A2E'); }
  }
  zug(c, ARM, TINTE, 15); zug(c, ARM, '#FFF8E4', 8); if (fein) zug(c, 'M10.5 44V58M92.5 44V58', '#CDB994', 4);
  c.restore();
}
const RASTER_LIEGE = raster(22, 40, 56, 50, 8, (x, y) => ((x - 20) / 58 + (y - 40) / 50) * 1.5);
function zerfall(c, x, y, s, u, z) {
  auf(c, x, y, s); const nr = (z * 6) | 0, k = 1 - u, v = 1 - k * k;
  c.globalAlpha = Math.min(1, k * 2.2);
  for (let i = 0; i < 6; i++) {                                                // Latten fliegen
    const w = i / 6 * 6.283 + z * 6, d = 12 + v * 42; c.save(); c.translate(50 + Math.cos(w) * d, 44 + Math.sin(w) * d * .8 - Math.sin(u * 3.1) * 14); c.rotate(w + u * 5 * (i % 2 ? 1 : -1)); c.scale(1 - u * .4, 1 - u * .4);
    zug(c, 'M-20 0H20', TINTE, 14); zug(c, 'M-20 0H20', '#F6EBD0', 7); c.restore();
  }
  c.save(); c.translate(50, 40 - v * 46); c.rotate((z - .5) * u * 3); c.scale(1 - u * .35, (1 - u * .35) * (.55 + .45 * Math.cos(u * 9))); // das Handtuch segelt
  c.fillStyle = TINTE; c.fillRect(-32, -39, 64, 78); muster(c, nr, -28, -35, 56, 70); c.restore();
  c.restore();
}

/* ---------- Arschbombe ---------- */
const BALL = oval(0, -2, 37), BAHN_M = 'M0-39C-27-26-27 18 0 35C27 18 27-26 0-39Z', BAHN_A = 'M-8-38C-34-32-41 12-25 25A37 37 0 0 1-8-38ZM8-38C34-32 41 12 25 25A37 37 0 0 0 8-38Z', HOSE = 'M-36 9C-18 17 18 17 36 9A37 37 0 0 1 9 34L0 26L-9 34A37 37 0 0 1-36 9Z', PUNKTE_HOSE = [[-24, 19], [-9, 21], [8, 21], [23, 19], [-16, 28], [16, 28]].map(([x, y]) => oval(x, y, 3)).join('');
const FUNKE = 'M0-11L3-3L11 0L3 3L0 11L-3 3L-11 0L-3-3Z', FUESSE = oval(-15, 36, 10, 6) + oval(15, 36, 10, 6);
function bombe(c, cx, cy, s, t, u) {
  auf(c, cx, cy, s); const fein = s >= 34, eil = u > .55 ? (u - .55) / .45 : 0;
  voll(c, oval(3, 38, 36, 9), 'rgba(24,50,86,.35)');
  const p = 1 + .035 * Math.sin(t * 7) + u * .07 + eil * .05 * Math.sin(t * 34); c.translate(0, 36); c.scale(p * (1 + .02 * Math.sin(t * 7)), p); c.translate(0, -36);
  if (eil) c.rotate(Math.sin(t * 41) * .05 * eil);
  zug(c, BALL, PAPIER, 15); zug(c, FUESSE, TINTE, 8); voll(c, FUESSE, '#F7D2A6');
  zug(c, 'M-33-8Q-46-14-42-29', TINTE, 15); zug(c, 'M-33-8Q-46-14-42-29', '#F7D2A6', 7.5);                     // ein Arm winkt
  zug(c, 'M4-38Q6-50 17-49', PAPIER, 14); zug(c, 'M4-38Q6-50 17-49', TINTE, 7); if (fein) zug(c, 'M5-40Q8-49 15-49', '#F7D2A6', 2.4);                                      // Lunte im Ventil
  c.save(); c.translate(19, -49); c.rotate(t * 5); const fu = 1 + .3 * Math.sin(t * 31); c.scale(fu, fu); zug(c, FUNKE, TINTE, 5); voll(c, FUNKE, '#FFC20E'); c.restore();
  zug(c, BALL, TINTE, 9); voll(c, BALL, '#E8402B'); voll(c, BAHN_A, '#FFC02E'); voll(c, BAHN_M, '#FFF4DA');
  const rot = Math.max(u * .45, eil * (.5 + .5 * Math.sin(t * 24))); if (rot > .02) { c.globalAlpha = rot * .8; voll(c, BALL, '#F0220E'); c.globalAlpha = 1; }
  if (fein) voll(c, RASTER_BALL, 'rgba(90,16,60,.3)');
  voll(c, HOSE, '#31306E'); if (fein) voll(c, PUNKTE_HOSE, PAPIER); zug(c, 'M-36 8C-18 17 18 17 36 8', TINTE, 3);
  voll(c, oval(-21, -1, 9, 8) + oval(21, -1, 9, 8), '#FF9C86');                                                  // Backen
  zug(c, 'M-21-24L-7-16L-21-10M21-24L7-16L21-10', TINTE, 5.5);                                                      // zugekniffen
  zug(c, 'M35 2Q24 16 7 5', TINTE, 14); zug(c, 'M35 2Q24 16 7 5', '#F7D2A6', 7);
  voll(c, oval(0, -3, 10, 9), TINTE); voll(c, oval(0, -3, 7, 6), '#F7D2A6');
  if (fein) { zug(c, 'M0-8V0', TINTE, 2.2); zug(c, 'M-26-22Q-20-31-11-34', '#fff', 4); }
  if (eil) { c.globalAlpha = eil; for (let k = 0; k < 2; k++) { const q = (t * 2.2 + k * .5) % 1, sx = k ? 1 : -1; c.beginPath(); c.arc(sx * (24 + q * 14), -40 - q * 18, 4 + q * 5, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = TINTE; c.stroke(); } c.globalAlpha = 1; }
  c.restore();
}
const RASTER_BALL = raster(-34, -30, 70, 44, 8, (x, y) => { const d = Math.hypot(x, y + 2); return d > 33 ? 0 : Math.max(0, (x + y * .8 + 8) / 40) * 3; });

/* ---------- Wassersäulen ---------- */
const ARME = [[1, 0, -1], [2, 1, 0], [4, 0, 1], [8, -1, 0]];
/* Eine Farbschicht der Wassersäule. ueber: innere Schichten reichen weiter ins Nachbarfeld, damit keine Naht bleibt. */
function schaum(c, form, r, g0, t, farbe, ueber, takt) {
  c.fillStyle = farbe; c.beginPath(); c.arc(0, 0, r, 0, 7); const tief = r - g0 * .42;
  for (const [bit, dx, dy] of ARME) {
    if (!(form & bit)) { for (let k = -1; k <= 1; k++) { const w = Math.atan2(dy, dx) + k * .62, q = g0 * (.95 + .2 * Math.sin(t * 26 + k * 2 + bit)), x = Math.cos(w) * tief, y = Math.sin(w) * tief; c.moveTo(x + q, y); c.arc(x, y, q, 0, 7); } continue; }
    const l = 50 + ueber; if (dx) c.rect(dx > 0 ? 0 : -l, -r, l, r * 2); else c.rect(-r, dy > 0 ? 0 : -l, r * 2, l);
    for (let k = 0; k < 2; k++) for (const q of [-1, 1]) { const o = 13 + k * 22 + takt * q, g = g0 * (1 + .22 * Math.sin(t * 23 + k * 3 + q * 2 + bit + takt)), x = dx * o + dy * q * tief, y = dy * o + dx * q * tief; c.moveTo(x + g, y); c.arc(x, y, g, 0, 7); }
  }
  c.fill();
}
const KLATSCH = (() => { let s = ''; for (let i = 0; i < 22; i++) { const w = i / 22 * 6.2832 - 1.5708, hoch = Math.max(0, -Math.sin(w)), r = i % 2 ? 25 : 41 + hoch * 4 + (i % 4 ? 3 : 0); s += (i ? 'L' : 'M') + (Math.cos(w) * r).toFixed(1) + ' ' + (Math.sin(w) * r).toFixed(1); } return s + 'Z'; })();
function flamme(c, cx, cy, s, form, u, t) {
  auf(c, cx, cy, s); const k = u < .12 ? .55 + u / .12 * .45 : u > .62 ? 1 - (u - .62) / .38 * .7 : 1, heiss = u > .6 ? 1 - (u - .6) / .4 : 1, NACHT = '#1A2A78';
  schaum(c, form, 39 * k, 11 * k, t, NACHT, 0, 0); schaum(c, form, 34 * k, 11 * k, t, '#FFFFFF', 1, 0);
  if (s >= 34) {                                                                // Spritzer quer zur Richtung
    c.strokeStyle = '#3FA7DA'; c.lineWidth = 4 * k; c.beginPath();
    for (const [bit, dx, dy] of ARME) if (form & bit) for (let i = 0; i < 3; i++) for (const q of [-1, 1]) { const o = 6 + i * 16 + 4 * Math.sin(i * 5 + q), a = 29 * k, b = 36 * k; c.moveTo(dx * o + dy * q * a, dy * o + dx * q * a); c.lineTo(dx * (o + 5) + dy * q * b, dy * (o + 5) + dx * q * b); }
    c.stroke();
  }
  if (heiss > .05) { const m = k * heiss; schaum(c, form, 23 * m, 8 * m, t * .8, '#F03A17', 1.5, 5); schaum(c, form, 18.5 * m, 7.5 * m, t * .8, '#FFC20E', 2, 5); schaum(c, form, 5 * m, 5.5 * m, t, '#FFFBD6', 2.5, -4); }
  const n = (form & 1) + (form >> 1 & 1) + (form >> 2 & 1) + (form >> 3 & 1), e = Math.sin(Math.min(1, u * 1.1 + .06) * Math.PI);
  if (n > 2 && e > .05) {                                                       // in der Mitte klatscht es
    c.save(); c.rotate(Math.sin(t * 9) * .04); c.scale(e, e); zug(c, KLATSCH, NACHT, 13); voll(c, KLATSCH, '#fff'); c.scale(.7, .7); zug(c, KLATSCH, '#F03A17', 8); voll(c, KLATSCH, '#FFC20E'); c.scale(.5, .5); voll(c, KLATSCH, '#FFFBD6'); c.restore();
  }
  c.lineWidth = 3; c.strokeStyle = NACHT; c.fillStyle = '#fff'; c.beginPath();
  for (let i = 0; i < 3; i++) { const w = i * 2.1 + form, x = Math.cos(w) * (16 + u * 26), y = -6 - e * (24 + i * 10) + Math.sin(w) * 12, r = (6 - i) * (1 - u * .6); c.moveTo(x + r * .8, y); c.ellipse(x, y, r * .8, r * 1.2, 0, 0, 7); }
  c.stroke(); c.fill(); c.restore();
}

/* ---------- Quietscheenten ---------- */
const RUMPF = 'M0 35C-25 35-37 23-36 7C-35-9-22-17 0-17C22-17 35-9 36 7C37 23 25 35 0 35Z', KOPF = 'M-28-28C-28-45-16-54 0-54C16-54 28-45 28-28C28-12 15-3 0-3C-15-3-28-12-28-28Z';
const VORN = RUMPF + KOPF, FUSS = 'M-6 0C-13 0-15 5-10 6L10 6C15 5 13 0 6 0Z';
const SEITE_R = 'M-37-6C-46-14-47-24-41-27C-34-20-26-14-16-13C0-12 12-15 22-9C35-2 37 14 28 25C18 36-12 37-25 31C-38 25-40 8-37-6Z', SEITE_K = 'M-17-29C-17-45-6-54 8-54C22-54 32-44 32-29C32-14 21-5 8-5C-6-5-17-14-17-29Z', SEITE = SEITE_R + SEITE_K;
const SCHNABEL = 'M-14-21C-14-28-7-30 0-30C7-30 14-28 14-21C19-15 11-9 0-9C-11-9-19-15-14-21Z', SCHNABEL_S = 'M29-36C36-37 41-31 49-29C52-25 47-20 41-19C36-17 30-18 27-22Z';
const FLUEGEL = 'M-9-9C-1-13 9-8 10 2C11 12 7 20 0 21C-8 20-12 8-9-9Z', BAND = 'M-13-7C-14-13-8-15 0-14C8-15 14-13 13-7C15-1 10 3 0 2C-10 3-15-1-13-7Z';
const GLANZ_V = 'M-20-40C-16-48-8-50-3-49C-10-45-15-39-17-32C-21-33-22-36-20-40Z', GLANZ_S = 'M-10-41C-6-48 1-50 6-49C0-45-5-39-7-32C-11-33-12-36-10-41Z';
const LICHT_V = 'M-30 8C-31-4-20-11-8-12C-20-4-25 8-22 22C-27 19-30 14-30 8Z', LICHT_S = 'M-31 6C-32-3-26-7-18-7C-25 0-26 12-20 24C-27 21-31 14-31 6Z';
const RASTER_V = raster(-34, -6, 70, 42, 9, (x, y) => ((x / 34) ** 2 + ((y - 9) / 25) ** 2 > .86 ? 0 : Math.max(0, (x + (y - 9) * 1.3 + 6) / 46) * 3.7));
const BUERZEL = 'M0-7C6-3 18 5 16 17C14 27 6 29 0 25C-6 29-14 27-16 17C-18 5-6-3 0-7Z', SCHOPF = 'M-9-45C-6-52-2-50 0-46C2-52 7-52 9-45M-5-39C-3-44 3-44 5-39';

function fluegel(c, x, y, w, seite, F, fein) {
  c.save(); c.translate(x, y); c.scale(seite, 1); c.rotate(w); if (!F) { zug(c, FLUEGEL + BAND, PAPIER, 13); c.restore(); return; } zug(c, FLUEGEL, TINTE, 7); voll(c, FLUEGEL, F.voll); zug(c, BAND, TINTE, 7); voll(c, BAND, ORANGE);
  if (fein) { zug(c, 'M-8-9C-4-11 2-11 6-10', '#FFD9A0', 3); zug(c, 'M-9-1C-4 1 4 1 9-1', ORANGE_T, 2.4); } c.restore();
}
function auge(c, x, y, st, blinz, fein) {
  if (st === 'jubel') { c.strokeStyle = TINTE; c.lineWidth = 9; c.beginPath(); c.moveTo(x - 6, y + 2); c.quadraticCurveTo(x, y - 8, x + 6, y + 2); c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = 4.5; c.strokeStyle = TINTE; c.stroke(); return; }
  if (st === 'raus') { c.beginPath(); c.moveTo(x - 5, y - 5); c.lineTo(x + 5, y + 5); c.moveTo(x + 5, y - 5); c.lineTo(x - 5, y + 5); c.lineWidth = 10; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = 4.5; c.strokeStyle = TINTE; c.stroke(); return; }
  const g = st === 'angst' ? 1.35 : 1; c.beginPath(); c.ellipse(x, y, 8.5 * g, 10 * g * blinz, 0, 0, 7); c.fillStyle = TINTE; c.fill(); c.beginPath(); c.ellipse(x, y, 6.3 * g, 7.8 * g * blinz, 0, 0, 7); c.fillStyle = '#fff'; c.fill();
  c.beginPath(); c.ellipse(x + (st === 'angst' ? 0 : 1), y + 1, st === 'angst' ? 2.4 : 4, (st === 'angst' ? 2.8 : 5.4) * blinz, 0, 0, 7); c.fillStyle = TINTE; c.fill();
  if (fein && st !== 'angst' && blinz > .5) { c.beginPath(); c.arc(x - .8, y - 1.6, 1.6, 0, 7); c.fillStyle = '#fff'; c.fill(); }
}
function ente(c, s, f, st) {
  const F = f.farbe, fein = s >= 34, g = f.gang, geht = g >= 0, w = geht ? Math.sin(g * 6.283) : 0, seite = f.blick === 2 || f.blick === 4, atem = geht ? 0 : Math.sin(f.t * 2.4 + f.z * 6) * .014;
  const blinz = ((f.t * .31 + f.z) % 1) < .035 ? .15 : 1, hoch = st === 'jubel' ? -3 + Math.sin(f.t * 16) * .3 : st === 'angst' ? -1.7 + Math.sin(f.t * 45) * .1 : 0;
  if (f.blick === 4) c.scale(-1, 1);
  const dl = .32 + hoch * .9 + w * .15, dr = .32 + hoch * .9 - w * .15, fl = st === 'jubel' ? 34 : hoch ? 33 : 37, fh = st === 'jubel' ? -9 : 2, fy = st === 'raus' ? 37 : 31;
  /* Füße bleiben am Boden, der Rest watschelt darüber */
  const fuss = (x, h, dx = 0) => { c.save(); c.translate(x + dx, fy - h); zug(c, FUSS, TINTE, 7); voll(c, FUSS, ORANGE); c.restore(); };
  const kontur = seite ? SEITE : VORN;
  c.save(); c.translate(0, 34); c.rotate(w * (seite ? .07 : .13)); c.scale(1 - atem, 1 + atem); c.translate(0, -34 - Math.abs(w) * 3);
  zug(c, kontur, PAPIER, 15); if (!seite) { fluegel(c, -fl, fh, dl, -1); fluegel(c, fl, fh, dr, 1); } c.translate(2.5, -2); zug(c, kontur, DRUCK, 9); c.restore();
  if (seite) { fuss(-10, Math.max(0, w) * 7, w * 9); fuss(8, Math.max(0, -w) * 7, -w * 9); } else { fuss(-15, Math.max(0, w) * 8); fuss(15, Math.max(0, -w) * 8); }
  c.translate(0, 34); c.rotate(w * (seite ? .07 : .13)); c.scale(1 - atem, 1 + atem); c.translate(0, -34 - Math.abs(w) * 3);
  zug(c, kontur, TINTE, 9); voll(c, kontur, F.voll);
  if (seite) {
    voll(c, LICHT_S, F.hell); if (fein) { voll(c, RASTER_V, F.dunkel); zug(c, 'M-9-9C-2-3 14-2 26-8', F.dunkel, 3); }
    voll(c, GLANZ_S, F.hell); if (fein) voll(c, oval(-2, -42, 3, 2.2), '#fff');
    fluegel(c, -6, 6, (hoch ? hoch * .8 : .25 - w * .3), 1, F, fein);
    zug(c, SCHNABEL_S, TINTE, 7); voll(c, SCHNABEL_S, ORANGE); if (fein) zug(c, 'M31-25C37-25 42-26 48-26', ORANGE_T, 2.6);
    auge(c, 17, -34, st, blinz, fein);
  } else {
    voll(c, LICHT_V, F.hell); if (fein) { voll(c, RASTER_V, F.dunkel); zug(c, 'M-17-8C-8-1 8-1 17-8', F.dunkel, 3); }
    voll(c, GLANZ_V, F.hell); if (fein) voll(c, oval(-11, -43, 3.2, 2.2), '#fff');
    if (f.blick === 1) { zug(c, BUERZEL, TINTE, 7); voll(c, BUERZEL, F.hell); if (fein) { zug(c, 'M-7 8C-8 14-7 19-5 22M7 8C8 14 7 19 5 22', F.dunkel, 2.6); zug(c, SCHOPF, F.dunkel, 3.4); } }
    fluegel(c, -fl, fh, dl, -1, F, fein); fluegel(c, fl, fh, dr, 1, F, fein);
    if (f.blick !== 1) {
      auge(c, -13, -35, st, blinz, fein); auge(c, 13, -35, st, blinz, fein);
      if (st === 'jubel') { zug(c, 'M-13-24C-6-30 6-30 13-24C15-10 8-3 0-3C-8-3-15-10-13-24Z', TINTE, 6); voll(c, 'M-13-24C-6-30 6-30 13-24C15-10 8-3 0-3C-8-3-15-10-13-24Z', ORANGE); voll(c, 'M-8-18C-3-20 3-20 8-18C9-11 5-7 0-7C-5-7-9-11-8-18Z', '#8E1F2E'); }
      else { zug(c, SCHNABEL, TINTE, 6.5); voll(c, SCHNABEL, ORANGE); if (fein) { zug(c, st === 'angst' ? 'M-10-15L-5-18L0-15L5-18L10-15' : 'M-13-18C-6-13 6-13 13-18', ORANGE_T, 2.8); voll(c, 'M-7-26L-3-25L-6-23.500ZM7-26L3-25L6-23.500Z', ORANGE_T); } }
    }
  }
  if (f.hut >= 0) { c.save(); c.translate(seite ? 7 : 0, -46); if (f.blick === 4) c.scale(-1, 1); c.scale(100 / s, 100 / s); hut(c, f.hut, 0, 0, .55 * s, f.blick, F); c.restore(); }
}
function figur(c, cx, cy, s, f) {
  auf(c, cx, cy, s); const st = f.stimmung || 'normal', u = f.u || 0, t = f.t;
  if (st === 'raus') {                                                          // Bauch nach oben, treibt ab, Luft geht aus
    const k = Math.min(1, u / .22), dreh = k * k * (3 - 2 * k), weg = Math.max(0, u - .2) / .8, gr = 1 - weg * .45;
    c.globalAlpha = Math.min(1, (1 - u) * 5); c.strokeStyle = 'rgba(255,255,255,.95)';
    if (u > .12) for (let i = 0; i < 2; i++) { const q = (weg * 2.2 + i * .5) % 1; c.lineWidth = 5 * (1 - q); c.beginPath(); c.ellipse(weg * 26, 20, 24 + q * 34, 9 + q * 13, 0, 0, 7); c.stroke(); }
    c.save(); c.translate(weg * 26, -Math.sin(k * Math.PI) * 30 - dreh * 20 + Math.sin(t * 5) * 2.5); c.rotate(dreh * Math.PI + Math.sin(t * 4) * .1 * dreh); c.scale(gr * (1 + .06 * Math.sin(u * 60)), gr); ente(c, s, { ...f, blick: 3, gang: -1 }, 'raus'); c.restore();
    if (weg > .05) { c.fillStyle = '#fff'; c.strokeStyle = TINTE; c.lineWidth = 2.6; for (let i = 0; i < 3; i++) { const q = (weg * 3 + i / 3) % 1; c.beginPath(); c.arc(weg * 26 - 26 - q * 30, 14 - q * 20 + i * 5, 3 + q * 6, 0, 7); c.stroke(); c.fill(); } }
    c.restore(); return;
  }
  const hopp = st === 'jubel' ? Math.abs(Math.sin(t * 6.5 + f.z * 3)) * 17 : 0, zitter = st === 'angst' ? Math.sin(t * 48) * 1.8 : 0;
  c.save(); c.translate(zitter, -hopp); ente(c, s, f, st); c.restore();
  if (st === 'angst') { const q = (t * 1.6) % 1; c.fillStyle = '#EAF8FF'; c.strokeStyle = TINTE; c.lineWidth = 3; c.beginPath(); c.ellipse(33, -46 + q * 16, 4, 6.5, .3, 0, 7); c.stroke(); c.fill(); }
  c.restore();
}

/* ---------- Welle ---------- */
function welle(c, x0, y0, w, h, s, r, u, t) {
  const waag = r === 2 || r === 4, vor = r === 2 || r === 3, L = waag ? w : h, Q = waag ? h : w, a = u * (L + 5) - 2.5, p = ((vor ? a : L - 1 - a) + .5) * s, d = vor ? 1 : -1;
  c.save(); c.beginPath(); c.rect(x0, y0, w * s, h * s); c.clip();
  if (waag) c.transform(d, 0, 0, 1, x0 + p, y0); else c.transform(0, d, 1, 0, x0, y0 + p);           // ab hier: +x ist die Laufrichtung, y quer
  c.scale(s / 100, s / 100); const q = Q * 100, front = v => 148 + 12 * Math.sin(v * .023 + t * 5) + 7 * Math.sin(v * .051 - t * 7);
  const kante = (ab, hin) => { c.beginPath(); c.moveTo(hin, -20); for (let v = -20; v <= q + 30; v += 25) c.lineTo(front(v) + ab, v); c.lineTo(hin, q + 30); c.closePath(); };
  const g = c.createLinearGradient(-160, 0, 160, 0); g.addColorStop(0, 'rgba(40,130,170,0)'); g.addColorStop(.45, 'rgba(30,118,168,.45)'); g.addColorStop(1, 'rgba(18,74,146,.86)');
  kante(9, -160); c.fillStyle = 'rgba(28,34,100,.9)'; c.save(); c.beginPath(); for (let v = -20; v <= q + 30; v += 25) c.lineTo(front(v) + 10, v); for (let v = q + 30; v >= -20; v -= 25) c.lineTo(front(v) - 20, v); c.closePath(); c.fill(); c.restore();
  kante(0, -160); c.fillStyle = g; c.fill();
  c.fillStyle = '#fff'; c.beginPath();                                                                 // Schaumkrone
  for (let v = -10, i = 0; v <= q + 20; v += 27, i++) { const x = front(v) - 20, k = 19 + 5 * Math.sin(i * 2.1 + t * 9); c.moveTo(x + k, v); c.arc(x, v, k, 0, 7); } c.fill();
  c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); for (let v = 0, i = 0; v <= q; v += 34, i++) { const x = front(v) - 62 - 14 * Math.sin(i * 1.7 + t * 4), k = 8 + 4 * Math.sin(i * 3.3); c.moveTo(x + k, v); c.arc(x, v, k, 0, 7); } c.fill();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 5; for (let i = 1; i < 4; i++) { c.beginPath(); for (let v = -20; v <= q + 30; v += 25) c.lineTo(front(v + i * 40) - 62 - i * 52, v); c.stroke(); }
  c.restore();
}

/* ---------- Umgebung ---------- */
const FERN = '#4A4468';                                                         // weichere Linie als bei allem, was mitspielt
const kasten = (c, d, f, b = 6) => { zug(c, d, FERN, b); voll(c, d, f); };
const hin = (c, x, y, mal, k = 1, w = 0) => { c.save(); c.translate(x, y); if (w) c.rotate(w); c.scale(k, k); mal(c); c.restore(); };
const BAUM = oval(-34, -72, 34, 30) + oval(32, -70, 36, 32) + oval(0, -108, 40, 38) + oval(0, -66, 34, 28);
const RASTER_BAUM = raster(-62, -140, 124, 100, 11, (x, y) => (Math.min(Math.hypot((x + 34) / 32, (y + 72) / 28), Math.hypot((x - 32) / 34, (y + 70) / 30), Math.hypot(x / 38, (y + 108) / 36)) > .92 ? 0 : Math.max(0, (x + (y + 90) * 1.1 + 24) / 90) * 4.6));
function baum(c) {
  voll(c, oval(16, 4, 70, 14), 'rgba(40,60,70,.25)'); kasten(c, 'M-9 4L-7-44H7L10 4Z', '#8A6550');
  const g = c.createRadialGradient(-26, -118, 8, 0, -88, 82); g.addColorStop(0, '#D6DF9C'); g.addColorStop(.5, '#8FB27A'); g.addColorStop(1, '#4C7C6C');
  kasten(c, BAUM, g, 7); voll(c, RASTER_BAUM, 'rgba(30,74,84,.42)');
}
function schirm(c, a, b) {
  voll(c, oval(34, 30, 72, 30), 'rgba(40,60,70,.22)'); const e = k => [Math.cos(k / 8 * 6.283) * 72, Math.sin(k / 8 * 6.283) * 60];
  c.beginPath(); for (let k = 0; k < 8; k++) c.lineTo(...e(k)); c.closePath(); c.strokeStyle = FERN; c.lineWidth = 8; c.stroke();
  for (let k = 0; k < 8; k++) { c.beginPath(); c.moveTo(-6, -8); c.lineTo(...e(k)); c.lineTo(...e(k + 1)); c.closePath(); c.fillStyle = k % 2 ? a : b; c.fill(); if (k < 3) { c.fillStyle = 'rgba(60,20,70,.16)'; c.fill(); } }
  kasten(c, oval(-6, -8, 7), '#fff', 4);
}
function tuch(c, nr) { voll(c, 'M-42-62H50V74H-34Z', 'rgba(40,60,70,.2)'); c.fillStyle = FERN; c.fillRect(-45, -69, 90, 138); muster(c, nr, -41, -65, 82, 130); c.fillStyle = 'rgba(255,248,224,.18)'; c.fillRect(-41, -65, 82, 130); }
const RASTER_TURM = raster(-50, -320, 22, 320, 9, () => 2.2);
function sprungturm(c) {
  voll(c, 'M-86 4H110L140 26H-60Z', 'rgba(40,60,70,.26)');
  kasten(c, 'M-84 4L-70-330H-30L-26 4Z', '#C9C2B4'); voll(c, 'M-48 4L-46-330H-30L-26 4Z', '#8E8C98'); voll(c, RASTER_TURM, 'rgba(70,60,100,.3)');
  for (const [y, l, f] of [[-318, 96, '#4E9DB2'], [-206, 76, '#E2B04A'], [-96, 112, '#D9654E']]) { zug(c, `M-92 ${y - 34}H${l - 44}V${y - 4}M-92 ${y - 34}V${y - 4}M-34 ${y - 34}V${y - 4}`, FERN, 5); kasten(c, eck(-98, y, l + 98, 17, 5), '#F3E9D0'); voll(c, eck(-96, y + 10, l + 94, 6, 2), f); }
  zug(c, 'M-112 6L-100-318M-88 6L-80-318', FERN, 9); zug(c, 'M-112 6L-100-318M-88 6L-80-318', '#EDEBE0', 3.5); for (let k = 0; k < 14; k++) zug(c, `M-${(111 - k * .8).toFixed(1)}-${k * 23 + 6}H-${(88 - k * .6).toFixed(1)}`, FERN, 4);
  kasten(c, oval(-51, -256, 17), '#FFF6E2', 5); wort(c, '5', -51, -254, 24, '#C9503F'); kasten(c, oval(-52, -146, 17), '#FFF6E2', 5); wort(c, '3', -52, -144, 24, '#C9503F');
}
function pommesbude(c) {
  voll(c, 'M-104 4H112L138 24H-84Z', 'rgba(40,60,70,.26)');
  kasten(c, eck(-100, -118, 200, 124, 6), '#F0DDB6'); voll(c, 'M60-118H100V6H60Z', 'rgba(110,70,90,.2)'); kasten(c, eck(-82, -84, 164, 46, 3), '#4C3F62', 5);
  voll(c, 'M-70-40V-62H-50V-40ZM-40-40V-70H-28V-40Z', '#D9654E'); voll(c, 'M-18-40V-58H8V-40Z', '#EFC14E'); voll(c, oval(42, -50, 14), '#E9B48A'); voll(c, 'M26-58Q42-80 58-58Z', '#fff');
  kasten(c, eck(-92, -42, 184, 13, 4), '#FFF6E2', 5); wort(c, 'POMMES', -28, -10, 28, '#C9503F'); wort(c, '1,20', 68, -10, 20, FERN);
  for (let k = 0; k < 8; k++) kasten(c, `M${-112 + k * 28}-122h28v26a14 13 0 0 1-28 0Z`, k % 2 ? '#FFF3DC' : '#DB5B47', 5);
  c.save(); c.translate(0, -124); c.rotate(-.05); for (let k = 0; k < 7; k++) { c.save(); c.translate(-27 + k * 9, -48); c.rotate((k - 3) * .11); kasten(c, eck(-4.5, -52 + (k * 17 % 13), 9, 60, 1), k % 2 ? '#F6CE59' : '#EDB53E', 4.5); c.restore(); }
  kasten(c, 'M-40-56Q0-40 40-56L29 0H-29Z', '#DB5B47'); voll(c, 'M-22-50Q-14-47-8-47L-9 0H-19ZM8-47Q16-47 24-50L19 0H9Z', '#FFF3DC'); c.restore();
}
function badewart(c) {                                                          // der Stuhl ist leer: gerade Pommes holen
  const G = 'M-46 6L-28-150M46 6L28-150M-40-46H40M-35-90H35'; voll(c, 'M-50 4H60L96 22H-20Z', 'rgba(40,60,70,.24)'); zug(c, G, FERN, 13); zug(c, G, '#F8EED6', 6);
  zug(c, 'M0-150V-262', FERN, 9); zug(c, 'M0-150V-262', '#F8EED6', 3); kasten(c, eck(-32, -198, 64, 50, 6), '#D9654E'); kasten(c, eck(-40, -156, 80, 15, 5), '#F8EED6');
  kasten(c, 'M-78-232Q-62-292 0-296Q62-292 78-232Q52-246 27-232Q0-246-27-232Q-52-246-78-232Z', '#FFF3DC'); voll(c, 'M0-294Q-26-280-27-232Q-52-246-78-232Q-62-292 0-294ZM27-232Q22-284 0-294Q62-290 78-232Q52-246 27-232Z', '#4E9DB2');
  zug(c, oval(36, -124, 13), FERN, 13); zug(c, oval(36, -124, 13), '#F0785A', 7); zug(c, 'M27-133L30-130M45-115L42-118', '#fff', 7);
}
function regelschild(c) {
  zug(c, 'M-84 6V-60M84 6V-60', FERN, 15); zug(c, 'M-84 6V-60M84 6V-60', '#F8EED6', 7); voll(c, 'M-132-206H150V-28H-118Z', 'rgba(40,60,70,.22)'); kasten(c, eck(-140, -216, 280, 178, 9), '#FFF8E6', 8); voll(c, eck(-134, -210, 268, 38, 5), '#3E86A4'); wort(c, 'BADEORDNUNG', 0, -190, 27, '#FFF8E6');
  ['Nass werden nur im Wasser.', 'Quietschen ab 22 Uhr leiser.', 'Handtuch schlägt Gesetzbuch.', 'Springen: ja. Landen: nein.'].forEach((z, k) => { wort(c, k + 1 + '', -119, -152 + k * 29, 21, '#D9654E'); wort(c, z, -102, -152 + k * 29, 14.8, FERN, '700', 'left'); });
}
function reklame(c) {                                                           // Flieger mit Banner, nur hochkant zu sehen
  zug(c, 'M-170 2L-196-26V32L-170 6M196 0H262', FERN, 5); const F = 'M-170-30Q-90-44 10-28T196-30V32Q110 46 10 32T-170 32Z'; kasten(c, F, CREME, 7); wort(c, 'HEUTE: WASSER', 12, 3, 38, ROT);
  kasten(c, 'M262-6L286-14L380-22Q412-20 416 0Q412 18 380 18L290 10Z', ROT, 7); kasten(c, 'M262-6L254-42L276-42L294-12Z', CREME, 6); kasten(c, 'M318-2H372L352 40H322Z', CREME, 6); kasten(c, 'M340-20Q352-42 376-22Z', '#CFE6E2', 5); zug(c, 'M424-30V30', FERN, 6);
}
function planschbecken(c) {
  voll(c, oval(16, 18, 350, 172), 'rgba(40,60,70,.24)'); kasten(c, oval(0, 0, 350, 168), '#F2E6C9', 9); kasten(c, oval(0, 4, 304, 136), '#9DCCCF', 6); zug(c, oval(0, 10, 250, 100), 'rgba(236,248,238,.55)', 5); zug(c, oval(20, 14, 150, 54), 'rgba(236,248,238,.45)', 5); wort(c, '0,08 m', 0, -152, 22, 'rgba(62,118,146,.75)');
  hin(c, -110, 10, () => { kasten(c, oval(0, 0, 62, 44), ROT, 7); voll(c, 'M-20-42A62 44 0 0 1 20-42L10-20A34 22 0 0 0-10-20ZM-20 42A62 44 0 0 0 20 42L10 20A34 22 0 0 1-10 20ZM-61-8L-61 8L-32 5L-32-5ZM61-8L61 8L32 5L32-5Z', CREME); kasten(c, oval(0, 0, 32, 20), '#9DCCCF', 5); });
  hin(c, 130, 30, () => { kasten(c, 'M-44 0H48L34 24H-32Z', GELB, 6); zug(c, 'M0 0V-62', FERN, 6); kasten(c, 'M4-60L40-10H4Z', CREME, 5); });
}
function kabinen(c, n) {
  voll(c, `M-6 4H${n * 74 + 8}L${n * 74 + 34} 22H20Z`, 'rgba(40,60,70,.24)');
  for (let k = 0; k < n; k++) { const f = ['#D9654E', '#4E9DB2', '#E2B04A', '#9C7CA8'][k % 4], x = k * 74; kasten(c, `M${x} 4V-128L${x + 37}-164L${x + 74}-128V4Z`, '#FFF3DC'); for (let i = 0; i < 4; i++) voll(c, eck(x + 4 + i * 19, -124, 9.5, 126), f); kasten(c, eck(x + 17, -96, 40, 100, 3), '#F0DDB6', 5); kasten(c, oval(x + 37, -70, 8, 11), f, 4); voll(c, oval(x + 49, -42, 3), FERN); kasten(c, `M${x - 5}-124L${x + 37}-166L${x + 79}-124L${x + 74}-116L${x + 37}-151L${x}-116Z`, f, 5); }
}
const TAPSEN = 'M0 8C-3 2-6-6-14-15L-6-14L0-22L6-14L14-15C6-6 3 2 0 8Z', ROT = '#D9654E', GELB = '#E2B04A', PETROL = '#4E9DB2', CREME = '#FFF3DC';
function rand(c, x0, y0, w, h, s) {
  auf(c, x0, y0, s); const W = w * 100, H = h * 100, X = -1500, Y = -2900, B = W + 3000, T = H + 5800;       // hochkant sieht man bis 26 Felder weit
  const M = c.getTransform(), oben = -M.f / M.d - 60, unten = (c.canvas.height - M.f) / M.d + 60, links = -M.e / M.a - 60, rechts = (c.canvas.width - M.e) / M.a + 60;   // was die Leinwand nicht zeigt, wird nicht gemalt
  const da = (x, y) => x > links - 400 && x < rechts + 200 && y > oben - 100 && y < unten + 300;
  let g = c.createLinearGradient(0, -440, 0, H + 900); g.addColorStop(0, '#CFCF97'); g.addColorStop(.35, '#B4C68A'); g.addColorStop(.75, '#9DB981'); g.addColorStop(1, '#7E9C6C'); c.fillStyle = g; c.fillRect(X, Y, B, T);
  for (let k = 0; k < B / 345; k++) { c.fillStyle = k % 2 ? 'rgba(255,248,200,.13)' : 'rgba(70,120,90,.1)'; c.fillRect(X + k * 345, -430, 345, H + 3330); }
  c.fillStyle = 'rgba(64,112,92,.3)';                                          // Raster über der Wiese, unten dichter
  for (let y = -420, j = 0; y < H + 2900; y += 14, j++) { if (y < oben || y > unten) continue; c.beginPath(); const r = 1.6 + 2.2 * Math.min(1, Math.max(0, (y + 300) / (H + 1200))); for (let x = X + (j % 2) * 14; x < X + B; x += 28) { if (x > -90 && x < W + 90 && y > -90 && y < H + 90) continue; c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); } c.fill(); }
  /* Himmel wie mit der Spritzpistole */
  g = c.createLinearGradient(0, -2900, 0, -470); g.addColorStop(0, '#2C7497'); g.addColorStop(.76, '#4F9DB6'); g.addColorStop(.9, '#A9D3C9'); g.addColorStop(.965, '#F7DDAA'); g.addColorStop(1, '#F3B48E'); c.fillStyle = g; c.fillRect(X, Y, B, 2440);
  c.fillStyle = 'rgba(255,240,205,.16)'; for (let y = -2890, j = 0; y < -900; y += 20, j++) { if (y < oben || y > unten) continue; c.beginPath(); const r = 2 + 5 * (y + 2900) / 2000; for (let x = X + (j % 2) * 20; x < X + B; x += 40) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); } c.fill(); }
  c.fillStyle = 'rgba(255,248,226,.5)'; for (let k = 0; k < 34; k++) { c.beginPath(); c.ellipse(X + zuf(k, 1) * B, k < 14 ? -830 + zuf(k, 2) * 220 : -2800 + zuf(k, 2) * 1900, 120 + zuf(k, 3) * 150, 9 + zuf(k, 4) * 12, 0, 0, 7); c.fill(); }
  hin(c, W * .5 - 60, -800, reklame);
  c.fillStyle = '#A9A9B8'; c.beginPath(); c.moveTo(X, -440); for (let x = 0; x <= B; x += 60) c.lineTo(X + x, -510 - 34 * Math.sin(x * .0041) - 22 * Math.sin(x * .0127 + 2)); c.lineTo(X + B, -440); c.fill();
  for (let k = 0; k < B / 105; k++) hin(c, X + k * 105 + zuf(k, 7) * 40, -418 + zuf(k, 8) * 26, baum, .75 + zuf(k, 9) * .35);
  /* Gänseblümchen und Halme */
  c.strokeStyle = 'rgba(66,110,84,.6)'; c.lineWidth = 3;
  for (let k = 0; k < 900; k++) { const x = X + zuf(k, 11) * B | 0, y = -390 + zuf(k, 12) * (H + 3290) | 0; if (!da(x, y)) continue; if (x > -120 && x < W + 120 && y > -120 && y < H + 120) continue; c.beginPath(); if (k % 3) { c.moveTo(x, y); c.lineTo(x - 6, y - 13); c.moveTo(x, y); c.lineTo(x + 1, y - 17); c.moveTo(x, y); c.lineTo(x + 8, y - 12); c.stroke(); } else { c.arc(x, y, 5.5, 0, 7); c.fillStyle = '#FFFBEA'; c.fill(); c.beginPath(); c.arc(x, y, 2, 0, 7); c.fillStyle = '#EDB53E'; c.fill(); } }
  const S = (x, y, a, b, k) => hin(c, x, y, () => schirm(c, a, b), k), L = (x, y, nr, k, dreh) => hin(c, x, y, () => tuch(c, nr), k, dreh);
  /* oben */
  hin(c, W * .5 - 185, -166, () => kabinen(c, 5)); S(60, -190, GELB, CREME); L(175, -178, 2, .85, .25); S(W - 60, -185, ROT, CREME); L(W * .5 + 330, -180, 3, .85, -.3);
  /* links: Sprungturm */
  hin(c, -190, H * .5 - 290, baum, 1.1); hin(c, -450, H * .5 - 110, baum, 1.3); hin(c, -480, H * .5 + 330, baum, 1.2);
  hin(c, -236, H * .5 + 120, sprungturm); L(-205, H * .5 + 250, 0, 1, .18); L(-345, H * .5 + 232, 1, 1, -.12); S(-272, H - 20, PETROL, CREME, 1.05); L(-540, H * .5 + 40, 4, 1, .3);
  /* rechts: Futter, Aufsicht, Vorschriften */
  hin(c, W + 420, 60, baum, 1.3); hin(c, W + 480, H * .62, baum, 1.35); hin(c, W + 236, 176, pommesbude); hin(c, W + 176, H * .5 + 62, badewart); L(W + 330, H * .5 + 40, 5, 1, .2); hin(c, W + 262, H * .5 + 335, regelschild); S(W + 480, H * .5 + 260, '#9C7CA8', CREME);
  /* unten */
  for (let k = 0; k < Math.ceil(w / 2.2); k++) { const x = 60 + k * 230, y = H + 215 + zuf(k, 21) * 60; if (k % 3 === 1) S(x, y, k > 3 ? PETROL : ROT, CREME); else L(x, y, (k * 2 + 1) % 6, 1, zuf(k, 22) - .5); }
  for (let k = 0; k < Math.ceil(w / 2.6); k++) { const x = -120 + k * 300 + zuf(k, 23) * 60, y = H + 520 + zuf(k, 24) * 90; if (k % 2) hin(c, x, y, baum, 1.2); else S(x, y, GELB, ROT, 1.2); }
  hin(c, W * .5, H + 960, planschbecken);
  for (let j = 0; j < 7; j++) for (let k = 0; k < B / 330; k++) {                // weiter hinten auf der Wiese
    const n = j * 40 + k, x = X + k * 330 + (j % 2) * 165 + zuf(n, 25) * 90, y = H + 860 + j * 300 + zuf(n, 26) * 110, q = zuf(n, 27); if (!da(x, y) || (Math.abs(x - W * .5) < 430 && y > H + 740 && y < H + 1230)) continue;
    if (q < .4) hin(c, x, y, baum, 1.1 + q); else if (q < .68) S(x, y, [GELB, ROT, PETROL, '#9C7CA8'][n % 4], CREME, 1.1); else L(x, y, n % 6, 1, q * 4 - 3.3);
  }
  /* alles draußen etwas ausbleichen, damit die Arena vorn steht */
  c.fillStyle = 'rgba(255,241,212,.2)'; c.fillRect(X, Y, B, T);
  /* Beckenrand: hier laufen die Geister */
  voll(c, eck(-96, -90, W + 206, H + 208, 34), 'rgba(40,60,70,.3)');
  const ring = eck(-100, -100, W + 200, H + 200, 34); zug(c, ring, FERN, 9); voll(c, ring, '#F2E6C9'); c.save(); c.clip(P(ring));
  c.beginPath(); for (let k = -100; k <= W + 100; k += 50) { c.moveTo(k, -100); c.lineTo(k, H + 100); } for (let k = -100; k <= H + 100; k += 50) { c.moveTo(-100, k); c.lineTo(W + 100, k); } c.strokeStyle = 'rgba(176,148,110,.38)'; c.lineWidth = 3; c.stroke();
  c.fillStyle = 'rgba(200,120,100,.2)'; for (let y = -96, j = 0; y < H + 100; y += 10, j++) { c.beginPath(); for (let x = -96 + (j % 2) * 10; x < W + 100; x += 20) { if (x > 0 && x < W && y > 0 && y < H) continue; const r = 3.4 * Math.max(0, Math.max(-x, x - W, -y, y - H) / 100 - .45); if (r > .3) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); } } c.fill(); }
  c.fillStyle = '#FFF8E4'; c.fillRect(-26, -26, W + 52, H + 52); c.save(); c.beginPath(); c.rect(-24, -24, W + 48, H + 48); c.clip(); c.fillStyle = '#4C93AB';
  for (let k = -24; k < W + 24; k += 48) for (const y of [-24, H + 2]) { c.fillRect(k, y, 24, 11); c.fillRect(k + 24, y + 11, 24, 11); }
  for (let k = 0; k < H; k += 48) for (const x of [-24, W + 2]) { c.fillRect(x, k, 11, 24); c.fillRect(x + 11, k + 24, 11, 24); }
  c.restore(); const blau = 'rgba(62,118,146,.62)'; for (const [txt, x, y] of [['NICHT RENNEN', W * .5, -58], ['WER SPRINGT, FLIEGT', W * .5, H + 62], ['1,35 m', 90, -58], ['0,30 m', W - 90, -58], ['1,35 m', 90, H + 62], ['0,30 m', W - 90, H + 62]]) wort(c, txt, x, y, 26, blau);
  for (let k = 0; k < 9; k++) hin(c, -62 + Math.sin(k * .9) * 7 + (k % 2 ? 9 : -9), H - 40 - k * 52, () => voll(c, TAPSEN, 'rgba(84,140,160,.55)'), 1.05, .1 * Math.sin(k));   // nasse Entenfüße
  for (let k = 0; k < 6; k++) hin(c, W + 62 + (k % 2 ? 9 : -9), 70 + k * 52, () => voll(c, TAPSEN, 'rgba(84,140,160,.5)'), 1.05, 3.1);
  c.restore(); zug(c, eck(-3, -3, W + 6, H + 6), FERN, 7);
  for (const [x, q] of [[-4, 1], [W + 4, -1]]) for (const v of [-24, 24]) { const y = H * .5 + v, d = `M${x + 22 * q} ${y}Q${x - 6 * q} ${y - 26} ${x - 40 * q} ${y}`; zug(c, d, FERN, 11); zug(c, d, '#FFFDF2', 5); }   // Leitern
  c.restore();
}

/* ---------- Luft ---------- */
const STERN = 'M0-15L.9-.9L9 0L.9.9L0 15L-.9.9L-9 0L-.9-.9Z' + oval(0, 0, 2.2);                    // Sternfilter vorm Objektiv
function moewe(c, x, y, k, t) {
  c.save(); c.translate(x, y); c.scale(k, k); const f = Math.sin(t * 3.2) * 9; c.lineCap = c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-44, -6 - f); c.quadraticCurveTo(-24, -20 - f * .4, 0, 0); c.quadraticCurveTo(24, -20 - f * .4, 44, -6 - f); c.quadraticCurveTo(22, -8, 6, 9); c.lineTo(0, 17); c.lineTo(-6, 9); c.quadraticCurveTo(-22, -8, -44, -6 - f); c.closePath(); c.strokeStyle = FERN; c.lineWidth = 5; c.stroke(); c.fillStyle = '#FFFDF4'; c.fill();
  c.fillStyle = FERN; c.beginPath(); for (const q of [-1, 1]) { c.moveTo(44 * q, -6 - f); c.lineTo(30 * q, -12 - f * .7); c.lineTo(31 * q, -6 - f * .6); c.closePath(); } c.fill(); c.fillStyle = ORANGE; c.beginPath(); c.arc(0, -4, 3.5, 0, 7); c.fill(); c.restore();
}
function stimmung(c, B, H, t) {
  const m = Math.min(B, H) / 1000; c.save(); c.fillStyle = '#fff';
  for (let k = 0; k < 9; k++) { const p = t / 2.1 + k / 9, n = Math.floor(p), a = Math.sin((p - n) * Math.PI); c.globalAlpha = a * .75; c.save(); c.translate(zuf(n * .137 + k, 1) * B, zuf(n * .211 + k, 2) * H); c.rotate(.35); c.scale(m * (.6 + a), m * (.6 + a)); c.fill(P(STERN)); c.restore(); }
  const p = (t % 17) / 9; if (p < 1) { const x = (p * 1.3 - .15) * B, y = H * (.2 + .12 * Math.sin(p * 5) + .35 * p); c.globalAlpha = .16; c.fillStyle = '#1C2F5E'; c.beginPath(); c.ellipse(x + 50 * m, y + 110 * m, 34 * m, 9 * m, 0, 0, 7); c.fill(); c.globalAlpha = 1; moewe(c, x, y, m * .85, t); }
  c.restore();
}

/* ---------- Ansichtskarte ---------- */
const RASTER_KARTE = raster(0, 0, 320, 58, 4.2, (x, y) => .25 + Math.max(0, (y - 14) / 44) * 1.25);
function karte(c, B, H, t) {
  const k = H / 100, W = B / k; c.save(); c.scale(k, k); c.lineJoin = c.lineCap = 'round';
  c.fillStyle = '#FFF8E6'; c.fillRect(0, 0, W, 100); c.save(); c.beginPath(); c.rect(3.5, 3.5, W - 7, 93); c.clip();
  let g = c.createLinearGradient(0, 0, 0, 50); g.addColorStop(0, '#3D96B4'); g.addColorStop(.55, '#B5DAC9'); g.addColorStop(.85, '#FBDDA2'); g.addColorStop(1, '#F4A982'); c.fillStyle = g; c.fillRect(0, 0, W, 52);
  for (const [r, f] of [[24, 'rgba(255,240,190,.3)'], [18, 'rgba(255,236,170,.5)'], [12, '#FFF6D2']]) { c.fillStyle = f; c.beginPath(); c.arc(W * .66, 31, r, 0, 7); c.fill(); }
  voll(c, RASTER_KARTE, 'rgba(238,110,96,.34)');
  c.fillStyle = 'rgba(255,252,238,.75)'; for (const [x, y, a] of [[.2, 13, 20], [.5, 9, 13], [.88, 17, 17]]) { const q = W * x + Math.sin(t * .13 + x * 9) * 3; c.beginPath(); c.ellipse(q, y, a, 2.2, 0, 0, 7); c.ellipse(q + a * .3, y - 2, a * .5, 2.4, 0, 0, 7); c.fill(); }
  c.fillStyle = '#8E9FAE'; c.beginPath(); c.moveTo(0, 52); for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, 41 - 4 * Math.sin(x * .05 + 1) - 2.5 * Math.sin(x * .13)); c.lineTo(W, 52); c.fill();
  for (let i = 0; i < W / 13 + 1; i++) hin(c, i * 13, 52, baum, .085 + zuf(i, 5) * .045);
  hin(c, W * .5, 53, () => kabinen(c, 4), .085); hin(c, W * .87, 54, pommesbude, .115);
  /* Becken in der Flucht */
  const O = q => W * (.3 + .63 * q), U = q => W * (-.1 + 1.3 * q);
  g = c.createLinearGradient(0, 52, 0, 100); g.addColorStop(0, '#BFE3DA'); g.addColorStop(.3, '#74BFCB'); g.addColorStop(1, '#2E86A8'); c.fillStyle = '#F2E6C9'; c.fillRect(0, 51.5, W, 50); c.fillStyle = g; c.beginPath(); c.moveTo(O(0), 55); c.lineTo(O(1), 55); c.lineTo(U(1), 100); c.lineTo(U(0), 100); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = .8; c.stroke();
  for (let i = 1; i < 5; i++) for (let j = 0; j < 7; j++) { const a = j / 7, A = a * a, E = (a + .07) ** 2, o = O(i / 5), u = U(i / 5); c.strokeStyle = (j + i) % 2 ? '#E8502F' : '#FFF8E6'; c.lineWidth = .6 + a * 2.4; c.beginPath(); c.moveTo(o + (u - o) * A, 55 + 45 * A); c.lineTo(o + (u - o) * E, 55 + 45 * E); c.stroke(); }   // Schwimmleinen
  c.strokeStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 9; i++) { const y = 59 + i * i * .5, x = W * (.2 + .7 * zuf(i, 3)) + Math.sin(t * 1.3 + i) * 2, l = 2 + i * .7; c.lineWidth = .5 + i * .09; c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x, y - 1.2, x + l, y); c.stroke(); }
  /* Turm, und jemand springt */
  const tx = Math.max(24, W * .17); hin(c, tx, 73, sprungturm, .178); const p = (t % 3.4) / 3.4, ax = tx + 16, lx = Math.min(W * .45, ax + 26), ly = 71;
  if (p < .55) { const q = p / .55; c.save(); c.translate(ax + (lx - ax) * q, 11 - 30 * q * (1 - q) + (ly - 11) * q * q); c.rotate(q * 6.283); bombe(c, 0, 0, 13, t, .2); c.restore(); }
  else { const q = (p - .55) / .45, e = Math.sin(Math.min(1, q * 1.6) * Math.PI); c.globalAlpha = 1 - q; c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(lx, ly, 5 + q * 17, 1.6 + q * 4.5, 0, 0, 7); c.stroke(); c.globalAlpha = 1; if (q < .62) { c.save(); c.translate(lx, ly - e * 8); c.scale(.17 * e + .02, .32 * e + .02); zug(c, KLATSCH, '#1A2A78', 10); voll(c, KLATSCH, '#fff'); c.restore(); } }
  /* vorn am Rand */
  c.fillStyle = 'rgba(30,60,96,.35)'; c.fillRect(0, 87, W, 3); c.fillStyle = '#F6EBD0'; c.fillRect(0, 89, W, 12); c.fillStyle = '#4C93AB'; for (let x = 0; x < W; x += 6) { c.fillRect(x, 89, 3, 1.8); c.fillRect(x + 3, 90.8, 3, 1.8); }
  const gr = Math.min(56, W * .42); c.fillStyle = 'rgba(40,50,90,.3)'; c.beginPath(); c.ellipse(W * .7 + 1, 93.5, gr * .38, 2.4, 0, 0, 7); c.fill();
  figur(c, W * .7, 93 - gr * .36, gr, { farbe: FARBEN[2], hut: 8, blick: 3, gang: -1, t, z: .4, stimmung: t % 6 > 4.6 ? 'jubel' : 'normal', u: 0 });
  if (W > 105) { c.save(); c.translate(W * .5, 15); c.rotate(-.045); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'italic 900 13px Georgia,"Times New Roman",serif'; const T = 'Gruß vom Beckenrand', b = Math.min(W * .84, c.measureText(T).width); c.lineWidth = 3.4; c.strokeStyle = TINTE; c.strokeText(T, .9, .9, b); c.fillStyle = '#F2602B'; c.fillText(T, .9, .8, b); c.fillStyle = '#FFF8E6'; c.fillText(T, 0, 0, b); c.restore(); }
  c.fillStyle = 'rgba(255,214,160,.13)'; c.fillRect(0, 0, W, 100); c.restore();
  c.strokeStyle = 'rgba(120,90,80,.35)'; c.lineWidth = .5; c.strokeRect(3.5, 3.5, W - 7, 93); c.restore();
}

export default {
  id: 'freibad', schrift: '#28224A',
  farben: { boden: '#A1CFD0', boden2: '#93C4CB', rand: '#A9BE85', rand2: '#7E9C6C', akzent: '#F2602B', licht: '#FFF6E2', tief: '#28224A' },
  flammenfarben: ['#FFFFFF', '#FFC414', '#1C2F7E'],
  boden, fest, weich, zerfall, extra() {}, rand, bombe, flamme, figur, welle, stimmung, karte,
};
