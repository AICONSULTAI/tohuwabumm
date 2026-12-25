/* Reise, Kapitel 4: Staubflocke, Linker Pantoffel, Dicke Motte und Kunigunde, die Kuckucksuhr. Garn, Filz und Kreuzstich wie in
   welten/wohnzimmer.js, hier aber in Hundertstel-Feldern. Kunigunde trägt ihr Gesicht auf dem Zifferblatt, die Zeiger sind Stricknadeln.
   Wohin sie als Nächstes zeigen, kommt aus denselben Zahlen wie ihr Verhalten (kapitel/wohnzimmer.js). Offenes Türchen: Licht an, Feder
   heraus, Gesicht entsetzt. Dann ist sie verwundbar. */
import { VORLAUF, SCHLAEGE, takt, stunde, zweiter } from '../kapitel/wohnzimmer.js';

const TAU = Math.PI * 2, { sin, cos, abs, min, max } = Math;
const FADEN = '#2E1B2B', CREME = '#F8ECD4', GOLD = '#E0A63C', WEIN = '#6B3044', SALBEI = '#8DAA92', SALBEI_T = '#587560', ALTROSA = '#CF8E8C', ROSA_T = '#A15A62', PORZELLAN = '#FBF8F0', KOBALT = '#3C6FC0';
const HOLZ = '#8A5232', HOLZ_H = '#B87850', HOLZ_T = '#5C3323', DACH = '#A5643A', STAHL = '#C9D2DC', LICHT = '#FFD98A', VOGEL = '#5E80B5', VOGEL_H = '#8FB0DE', SCHNABEL = '#FFB52E';
const pfade = new Map(), P = d => { if (typeof d !== 'string') return d; let p = pfade.get(d); if (!p) pfade.set(d, p = new Path2D(d)); return p; };
const voll = (c, d, f) => { c.fillStyle = f; c.fill(P(d)); }, zug = (c, d, f, b) => { c.strokeStyle = f; c.lineWidth = b; c.stroke(P(d)); };
const form = (c, d, f, b = 7) => { zug(c, d, FADEN, b); voll(c, d, f); }, garn = (c, d, f, b, um = 5) => { zug(c, d, FADEN, b + um); zug(c, d, f, b); };
const naht = (c, d, f = CREME, b = 2.4, a = 5, l = 5) => { c.setLineDash([a, l]); zug(c, d, f, b); c.setLineDash([]); };
const oval = (x, y, a, b = a) => `M${x - a} ${y}A${a} ${b} 0 1 1 ${x + a} ${y}A${a} ${b} 0 1 1 ${x - a} ${y}Z`;
const kl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, glatt = u => u * u * (3 - 2 * u), auf = (v, a, b) => glatt(kl((v - a) / (b - a))), mi = (a, b, u) => a + (b - a) * u;
const zuf = (a, b = 0) => { const v = sin(a * 127.1 + b * 311.7 + 6.1) * 43758.5453; return v - Math.floor(v); };
const feder = (u, hz = 2.2, zaeh = 5) => u <= 0 ? 0 : 1 - Math.exp(-u * zaeh) * cos(u * hz * TAU);
const phase = (q, t, n) => ((q.x === undefined ? t * n * 1.1 : (q.x + q.y) * n + t * .25) % 1 + 1) % 1;
const mit = (c, x, y, w, k, h, mal) => { c.save(); c.translate(x, y); if (w) c.rotate(w); c.scale(k, h); mal(); c.restore(); };
const kringel = (c, x, y, r, t, b = 2.6) => { c.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU * 1.8 + t * 7, q = r * i / 16; c.lineTo(x + cos(a) * q, y + sin(a) * q); } c.strokeStyle = FADEN; c.lineWidth = b; c.stroke(); };
const STERN = 'M0-10L2.900-3.100L10-3L4.500 1.500L6.500 8.500L0 4.500L-6.500 8.500L-4.500 1.500L-10-3L-2.900-3.100Z', HERZ = 'M0 9C-14-1-9-11-3-10C-1 -9.500 0-8 0-6C0-8 1-9.500 3-10C9-11 14-1 0 9Z';
function duselig(c, x, y, r, t, n = 3, g = .8) { for (let i = 0; i < n; i++) { const a = t * 4.6 + i / n * TAU, k = g * (1 + .2 * sin(a)); mit(c, x + cos(a) * r, y + sin(a) * r * .32, a, k, k, () => form(c, STERN, '#FFD23E', 6)); } }
function bausch(c, l, f, b = 7) { for (const [m, k] of [[FADEN, b / 2], [f, 0]]) { c.fillStyle = m; c.beginPath(); for (const [x, y, r] of l) if (r > 1) { const R = r + min(k, r * .6); c.moveTo(x + R, y); c.arc(x, y, R, 0, TAU); } c.fill(); } }
/* Unbewegtes je Größe einmal malen, danach stempeln; grobe Stufen, sonst entstünde beim Federn jedes Bild neu. x0, y0, b, h: Ausschnitt */
const MAPPE = new Map(), korn = c => { const m = c.getTransform(); return Math.hypot(m.a, m.b); };
function teil(c, name, x0, y0, b, h, male) {
  const k = 1.12 ** Math.ceil(Math.log(korn(c) || .1) / Math.log(1.12) - .2), id = name + '|' + k; let v = MAPPE.get(id);
  if (!v) { if (MAPPE.size > 60) MAPPE.clear(); v = document.createElement('canvas'); v.width = Math.ceil(b * k); v.height = Math.ceil(h * k); const d = v.getContext('2d'); d.lineCap = d.lineJoin = 'round'; d.scale(k, k); d.translate(-x0, -y0); male(d); MAPPE.set(id, v); } c.drawImage(v, x0, y0, v.width / k, v.height / k);
}
const kreuze = (c, l, f, g) => { c.strokeStyle = f; c.lineWidth = g * .42; c.beginPath(); for (const [x, y] of l) { c.moveTo(x - g * .32, y - g * .32); c.lineTo(x + g * .32, y + g * .32); c.moveTo(x + g * .32, y - g * .32); c.lineTo(x - g * .32, y + g * .32); } c.stroke(); };

/* ---------- Staubflocke ---------- */
/* Flach und fusselig, damit sie niemand mit einer Wollmaus verwechselt. Alles, was unterm Sofa lag, steckt noch drin. */
const FLOCKE = [[-34, 4, 10], [-27, -7, 11], [-13, -13, 12], [4, -15, 13], [20, -11, 12], [32, -2, 11], [35, 8, 8], [20, 9, 11], [2, 10, 12], [-17, 9, 11], [-2, -2, 16]];
const FUSSELN = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = 3 + i * .46, x = cos(a) * 34, y = sin(a) * 20, k = i % 2 ? 1 : -1; return `M${x.toFixed(1)} ${y.toFixed(1)}q${(cos(a) * 9 + 7 * k).toFixed(1)} ${(sin(a) * 9 - 5).toFixed(1)} ${(cos(a) * 11).toFixed(1)} ${(sin(a) * 15 - 2).toFixed(1)}t${-7 * k} -2`; }).join('');
function flocke(c, s, q, t) {
  const fein = s >= 34, seite = q.r === 2 || q.r === 4, hinten = q.r === 1, dus = q.tat === 3; if (q.r === 4) c.scale(-1, 1); const p = phase(q, t + q.id * .3, 1), z = dus ? 0 : sin(p * TAU), k = 1 + z * .13;
  c.translate(z * 3, 24); c.scale(k, 1 / k + (dus ? -.12 : 0)); c.translate(0, -13);
  const w = sin(t * 4 + q.id) * .5; c.save(); c.transform(1, 0, w * .1, 1, 0, 0); zug(c, FUSSELN, FADEN, 7); zug(c, FUSSELN, '#D8D2CE', 2.8); c.restore();
  bausch(c, FLOCKE, '#C3BBBA', 7); for (const [x, y, k] of FLOCKE.slice(1, 5)) voll(c, oval(x - 2, y - 3, k * .62, k * .5), '#E6E1DB'); voll(c, 'M-33 10C-14 5 16 6 38 9C32 18 18 20 2 21C-14 21-28 18-33 10Z', '#90868E');
  zug(c, 'M-30 3C-20-14-6 10-2-6S16-20 20-4S34 0 30-8M-18 9C-8 2 6 14 14 6S26 6 28 3', '#857A84', 2.8); if (fein) zug(c, 'M-24-8C-16-20-10-4-4-15S10-16 12-9M-12 6C-4 0 2 8 8 1', '#F6F2EC', 2);
  if (fein) { zug(c, 'M-33 2l-9 7M-31 6l-8 8', FADEN, 4.5); zug(c, 'M-33 2l-9 7M-31 6l-8 8', STAHL, 1.8); }                                    // Haarnadel
  voll(c, oval(24, 7, 7.5, 6.5), FADEN); voll(c, oval(24, 6.500, 5.2, 4.4), KOBALT); if (fein) voll(c, oval(22.500, 5.500, 1) + oval(25.500, 7.200, 1), FADEN);   // Knopf
  if (hinten) return; const x0 = seite ? 13 : -2, y0 = -10;
  for (const [m, r] of [[-1, 9.5], [1, 7.5]]) { const x = x0 + m * 10, y = y0 + (m > 0 ? 2 : 0); voll(c, oval(x, y, r + 2.6), FADEN); voll(c, oval(x, y, r), '#FFFDF6'); if (dus) { kringel(c, x, y, r * .8, t * m, 2.2); continue; }
    voll(c, oval(x + (seite ? 2.6 : 0), y + 2, r * .42), FADEN); voll(c, `M${x - r - 1} ${y - r - 1}H${x + r + 1}V${y - 1.500}H${x - r - 1}Z`, '#A79EA2'); zug(c, `M${x - r} ${y - 1.500}H${x + r}`, FADEN, 2.8); }
  zug(c, dus ? `M${x0 - 5} 8Q${x0} 4 ${x0 + 5} 8` : `M${x0 - 5} 7.500Q${x0 + 1} 5 ${x0 + 6} 8`, FADEN, 3); if (dus) duselig(c, 0, -34, 24, t);
}

/* ---------- Linker Pantoffel ---------- */
const FILZ = '#86ADB0', OBER_S = 'M-37 12C-41-4-41-20-36-24C-28-19-18-17-10-19C-3-27 9-27 20-21C35-13 43-2 42 12Z', SOHLE_S = 'M-40 0H40C47 0 47 11 40 11H-34C-43 11-46 0-40 0Z', OBER_V = 'M-29 12C-31-12-22-25 0-25C22-25 31-12 29 12Z';
function karo(c, d, seite) { c.save(); c.clip(P(d)); c.strokeStyle = 'rgba(107,48,68,.62)'; c.lineWidth = 6; c.beginPath(); for (let i = -4; i < 6; i++) { c.moveTo(i * 17 - 6, -40); c.lineTo(i * 17 + (seite ? 5 : -6), 20); } for (const y of [-22, -5, 12]) { c.moveTo(-50, y); c.lineTo(50, y); } c.stroke(); c.strokeStyle = 'rgba(248,236,212,.85)'; c.lineWidth = 2; c.beginPath(); for (let i = -4; i < 6; i++) { c.moveTo(i * 17 + 2, -40); c.lineTo(i * 17 + (seite ? 13 : 2), 20); } for (const y of [-14, 3]) { c.moveTo(-50, y); c.lineTo(50, y); } c.stroke(); c.restore(); }
function schuhauge(c, x, y, r, m, t, art, dx, fein) {
  voll(c, oval(x, y, r + 2.8), FADEN); voll(c, oval(x, y, r), '#FFFDF6'); if (art === 'dus') { kringel(c, x, y, r * .8, t * m, 2.3); return; }
  voll(c, oval(x + dx, y + 1.5, r * .48, r * .56), FADEN); if (fein) voll(c, oval(x + dx - 1.4, y - .6, r * .17), '#fff'); zug(c, `M${x - m * (r + 2)} ${y - r * .1 - (art === 'wut' ? 1 : 4)}L${x + m * (r + 3)} ${y - r - 3}`, FADEN, 4.4);
}
function pantoffel(c, s, q, t) {
  const fein = s >= 34, seite = q.r === 2 || q.r === 4, hinten = q.r === 1, { tat, uhr } = q; if (q.r === 4) c.scale(-1, 1); let hoch = 0, dreh = 0, maul = .12, sx = 1, sy = 1, art = 'ruhig';
  if (tat === 0) { const p = phase(q, t + q.id * .4, 1), f = abs(sin(p * TAU)); hoch = f * 13; dreh = cos(p * TAU) * (seite ? .17 : .08); maul = f * .5; sy = .92 + f * .1; sx = 1.06 - f * .08; }
  else if (tat === 1) { const e = auf(uhr, 0, 14); dreh = seite ? -.42 * e : 0; sy = seite ? 1 : 1 - .16 * e; hoch = seite ? 4 * e : 0; maul = .25 + abs(sin(t * 26)) * .75 * e; art = 'wut'; c.translate(-7 * e * (seite ? 1 : 0) + sin(t * 60) * e, 0); }   // klappert ungeduldig
  else if (tat === 2) { dreh = seite ? .05 : 0; maul = .85 + .15 * sin(t * 30); sx = seite ? 1.1 : 1; sy = seite ? .92 : 1.06; art = 'wut'; hoch = abs(sin(t * 32)) * 3; }
  else if (tat === 3) { dreh = -.1 + sin(t * 5) * .07; maul = .45; art = 'dus'; }
  if (tat === 2) { bausch(c, [0, 1, 2].map(i => { const v = (t * 3.2 + i / 3) % 1; return seite ? [-42 - v * 8 + i * 3, 28 - v * 16, 9 * (1 - v) + 1] : [(i - 1) * 22, (q.r === 3 ? -30 : 34) + (q.r === 3 ? -v : v) * 6, 9 * (1 - v) + 1]; }), '#D8D2CE', 5); }
  c.translate(0, 34 - hoch); c.scale(sx, sy);
  if (seite) {
    c.translate(-30, 0); c.rotate(dreh); c.translate(30, 0); const o = maul * .5; mit(c, -36, -9, 0, 1, 1, () => { c.translate(36, 0); form(c, SOHLE_S, '#F0DFB6', 7); if (fein) naht(c, 'M-36 5.500H40', '#A98B5C', 2, 4, 4); });
    if (maul > .2) { c.save(); c.translate(-36, -10); c.beginPath(); c.moveTo(0, 0); c.lineTo(76, 1); c.lineTo(cos(o) * 76, -sin(o) * 76); c.closePath(); c.fillStyle = FADEN; c.fill(); c.restore(); mit(c, 8, -9, -.06, 1, 1, () => voll(c, oval(0, 0, 20, 5), '#E0566A')); }
    c.translate(-36, -9); c.rotate(-o); c.translate(36, 9); c.translate(0, -21); form(c, 'M-41-21C-40-35-9-35-6-20C-4-8-36-8-41-21Z', CREME, 7); voll(c, 'M-34-21C-32-29-15-29-12-20C-14-14-30-14-34-21Z', '#5A3A3A');
    form(c, OBER_S, FILZ, 7.5); karo(c, OBER_S, 1); voll(c, 'M-37 11C-20 5 20 6 41 9V13H-37Z', 'rgba(46,27,43,.3)'); garn(c, 'M-37-22C-29-16-18-14-9-18', CREME, 7, 5.5);
    if (maul > .3 && fein) voll(c, 'M20 11.500l5 7 5-7zM31 11.500l4.500 6 4.500-6zM9 11.500l5 7 5-7z', '#fff');
    schuhauge(c, 9, -20, 8, -1, t, art, 3, fein); schuhauge(c, 25, -14, 9, 1, t, art, 3.2, fein); bausch(c, [[-5, -30, 6], [2, -34, 6.5], [-10, -36, 6], [-3, -40, 6]], ALTROSA, 6);
  } else {
    c.rotate(dreh); const o = maul * 16;
    if (hinten) { form(c, 'M-27-2H27C33-2 33 0 31 0H-31C-33 0-33-2-27-2Z', '#EAD9B2', 13); form(c, 'M-26-6C-29-30-18-44 0-44C18-44 29-30 26-6Z', FILZ, 7.5); karo(c, 'M-26-6C-29-30-18-44 0-44C18-44 29-30 26-6Z', 0); form(c, 'M-20-42C-18-52 18-52 20-42C16-32-16-32-20-42Z', CREME, 6.5); voll(c, oval(0, -42, 13, 5), '#7A4A3A'); form(c, 'M-9-28H9V-11H-9Z', CREME, 4.5); zug(c, 'M-3-24V-15H4', WEIN, 3.4); return; }   // das L steht für linker
    form(c, 'M-28-2H28C34-2 34 0 32 0H-32C-34 0-34-2-28-2Z', '#EAD9B2', 13); if (fein) naht(c, 'M-28 1H28', '#A98B5C', 2, 4, 4);
    if (o > 3) { voll(c, `M-29-4V${-8 - o}H29V-4Z`, FADEN); voll(c, oval(0, -5, 17, min(7, o * .5)), '#E0566A'); } c.translate(0, -20 - o);
    form(c, 'M-18-22C-17-38 17-38 18-22Z', CREME, 7); form(c, OBER_V, FILZ, 7.5); karo(c, OBER_V, 0); voll(c, 'M-29 11C-14 5 14 5 29 11V13H-29Z', 'rgba(46,27,43,.3)'); if (o > 4) voll(c, 'M-20 11l6 8 6-8zM-6 11l6 8 6-8zM8 11l6 8 6-8z', '#fff');
    schuhauge(c, -11, -8, 9.5, -1, t, art, 0, fein); schuhauge(c, 11, -8, 9.5, 1, t, art, 0, fein); bausch(c, [[-6, -27, 6], [5, -27, 6.5], [0, -33, 7]], ALTROSA, 6);
  }
  if (tat === 3) duselig(c, 0, -46, 24, t);
}

/* ---------- Dicke Motte ---------- */
const FLUEGEL_O = 'M2 2C8-22 30-34 41-26C48-20 44 0 32 8C20 14 8 12 2 2Z', FLUEGEL_U = 'M2 2C12 4 28 8 29 18C29 28 14 30 7 22C2 16 1 8 2 2Z', MOTTE = 'M0-27C13-27 18-17 17-8C24 0 25 18 14 28C6 34-6 34-14 28C-25 18-24 0-17-8C-18-17-13-27 0-27Z';
function mottenfluegel(c, k, w, fein, loch, dunkel) {
  c.save(); c.scale(k * w, 1); form(c, FLUEGEL_U, dunkel ? '#8E6A4C' : '#A9764F', 7); form(c, FLUEGEL_O, dunkel ? '#A07B58' : '#C98F5C', 7); voll(c, oval(30, -13, 8.5, 9.5), CREME); voll(c, oval(30, -13, 5.4, 6), '#4E6F96'); voll(c, oval(30.5, -13, 2.4), FADEN); if (fein) { naht(c, 'M8-4C14-20 28-28 38-22M9 3C18 9 28 6 35-3', WEIN, 2.6, 3, 4); voll(c, oval(19, 19, 4), CREME); }
  if (loch) { voll(c, 'M12-8l6-5 4 6-3 7-8-1z', FADEN); garn(c, 'M36 4l7 8M29 9l3 9', '#CDA477', 2.2, 3.5); } c.restore();
}
function motte(c, s, q, t) {
  const fein = s >= 34, seite = q.r === 2 || q.r === 4, hinten = q.r === 1, dus = q.tat === 3, wund = q.hp < q.max; if (q.r === 4) c.scale(-1, 1); const T = t * 15 + q.id * 2, w = dus ? .55 + sin(t * 30) * .1 : .78 + .3 * sin(T), hub = dus ? 6 : -6 - cos(T) * 3 + sin(t * 3 + q.id) * 3;
  c.translate(0, hub); c.rotate(sin(t * 3.1 + q.id) * .07); if (seite) { c.rotate(.12); c.save(); c.translate(-2, -4); c.rotate(-.75); mottenfluegel(c, -1, w * .92, fein, 0, 1); c.restore(); } else for (const k of [-1, 1]) { c.save(); c.translate(k * 9, -4); c.rotate(k * (dus ? .5 : (1 - w) * -.5)); mottenfluegel(c, k, w, fein, wund && k > 0, 0); c.restore(); }
  const fz = 'M-9-25C-14-38-22-40-27-38M9-25C14-38 22-40 27-38'; if (!hinten || !seite) { c.save(); if (seite) c.translate(5, 0); zug(c, fz, FADEN, 8); zug(c, 'M-13-32l-3 5M-18-37l-4 5M13-32l3 5M18-37l4 5M-15-35l1-6M15-35l-1-6', FADEN, 6.5); zug(c, fz, '#EBCB98', 3.4); c.restore(); }
  /* Pelz: Zotten am Rand, dann der Leib */
  c.save(); if (seite) c.rotate(.16); const zotte = 'M-22 2l-6 3 5 3-6 5 7 2-4 6 8 0-2 6 8-3 1 6 6-4 5 5 5-5 6 4 1-6 8 3-2-6 8 0-4-6 7-2-6-5 5-3-6-3'; zug(c, zotte, FADEN, 7); voll(c, zotte + 'Z', '#DCC7A6'); form(c, MOTTE, '#DCC7A6', 7); voll(c, 'M-15-12C-20 2-18 16-10 25C-20 24-24 8-17-8Z', '#F6E9CF');
  zug(c, 'M-12 9l3 5 3-5M0 8l3 5 3-5M10 11l3 5 3-5M-7 18l3 5 3-5M4 18l3 5 3-5M-1 26l3 4 3-4', '#A98B68', 3); bausch(c, [[-15, -6, 6.5], [-6, -3, 7], [5, -3, 7], [15, -6, 6.5]], '#FFF3D8', 0); c.restore();
  if (hinten) { if (fein) zug(c, 'M0-20V-10M0 2V26', '#A9784E', 3); if (wund) mit(c, 6, 8, .6, 1, 1, () => { zug(c, 'M-8 0H8M0-8V8', FADEN, 10); zug(c, 'M-8 0H8M0-8V8', '#F3CDB0', 6); }); return; }
  const x0 = seite ? 7 : 0; if (seite) { c.save(); c.translate(-6, -2); c.rotate(-.35); mottenfluegel(c, -1, w, fein, wund, 0); c.restore(); }
  for (const m of [-1, 1]) { const x = x0 + m * 8.5, y = -17; voll(c, oval(x, y, 8.6, 9.4), FADEN); if (dus) { voll(c, oval(x, y, 6.4, 7), '#FFFDF6'); kringel(c, x, y, 5.6, t * m, 2.2); } else { voll(c, oval(x, y, 6.6, 7.4), '#5A2B52'); voll(c, oval(x - 2, y - 3, 2.8, 3.2), '#fff'); if (fein) voll(c, oval(x + 2.4, y + 3, 1.4), '#fff'); } }
  if (wund) mit(c, x0 - 3, -28, -.3, 1, 1, () => { zug(c, 'M-7 0H7M0-7V7', FADEN, 9.5); zug(c, 'M-7 0H7M0-7V7', '#F3CDB0', 5.6); });
  /* kaut an einem Wollfaden */
  const ka = abs(sin(t * 9 + q.id)); voll(c, oval(x0, -6, 4.6, 2.4 + ka * 2.4), FADEN); if (!dus) garn(c, new Path2D(`M${x0 + 1} -5C${x0 + 9} ${2 + ka * 3} ${x0 - 5} 10 ${x0 + 6} ${17 + sin(t * 5) * 3}`), KOBALT, 3.4, 4); if (dus) duselig(c, 0, -46, 22, t);
}

/* ---------- Schlüpfen und Zerplatzen ---------- */
const VIECHER = [flocke, pantoffel, motte];
function schluepft(c, s, q, t) {
  const u = kl(q.uhr / 60), Q = { ...q, tat: 0, r: 3 }; if (q.typ === 2) { const v = 1 - auf(u, 0, .8); mit(c, sin(u * 11) * 16 * v, -104 * v, 0, .5 + .5 * (1 - v), .5 + .5 * (1 - v), () => motte(c, s, Q, t)); return; }
  bausch(c, [-28, -14, 0, 14, 28].map((x, i) => [x * (1 + u * .3), 34 - abs(sin(t * 7 + i)) * 4 * (1 - u), (9 - abs(i - 2)) * (1 - auf(u, .6, 1))]).filter(k => k[2] > .5), '#D8D2CE', 6); if (u < .15) return; const h = max(.05, feder(u - .15, 1.6, 4.5));   // arbeitet sich aus dem Teppich
  c.save(); c.beginPath(); c.rect(-100, -130, 200, 168); c.clip(); mit(c, 0, 38 + (1 - min(1, h)) * 44, 0, 1 + (1 - h) * .25, max(.2, h), () => { c.translate(0, -38); VIECHER[q.typ](c, s, Q, t); }); c.restore();
}
function platzt(c, s, q, t) {
  const u = kl(q.uhr / 42), v = 1 - (1 - u) ** 2.4, wurf = (i, n, r, h) => { const w = i / n * TAU + zuf(i, q.typ) * .8; return [cos(w) * r * v, sin(w) * r * .55 * v - sin(u * Math.PI) * h]; }, fein = s >= 34, a = kl((1 - u) * 3);
  if (u < .4) { const k = u / .4; c.save(); c.scale(.5 + k, .5 + k); c.globalAlpha = 1 - k * k; c.beginPath(); for (let i = 0; i < 20; i++) { const w = i / 20 * TAU, r = i % 2 ? 30 : 52; c.lineTo(cos(w) * r, sin(w) * r); } c.closePath(); c.strokeStyle = FADEN; c.lineWidth = 8; c.stroke(); c.fillStyle = CREME; c.fill(); c.restore(); } c.globalAlpha = a;
  if (q.typ === 0) {                                        // es war dann doch nur Staub, und ein Knopf
    bausch(c, [0, 1, 2, 3, 4, 5, 6].map(i => { const [x, y] = wurf(i, 7, 56, 8); return [x, y + 8 - u * 14, 13 * (1 - u * .75)]; }), '#CFC8C6', 6); for (let i = 0; i < 6; i++) { const [x, y] = wurf(i + .5, 6, 50, 22); mit(c, x, y, i + u * 8, 1, 1, () => { zug(c, 'M-9 0q5-8 9 0t9 0', FADEN, 6); zug(c, 'M-9 0q5-8 9 0t9 0', '#E4DFD9', 2.6); }); }
    mit(c, u * 30, 10 - abs(sin(u * 7)) * 34 * (1 - u), u * 8, 1, 1, () => { form(c, oval(0, 0, 8), KOBALT, 6); voll(c, oval(-2.500, 0, 1.6) + oval(2.500, 0, 1.6), FADEN); });
  } else if (q.typ === 1) {
    mit(c, 0, 26 - sin(u * Math.PI) * 26, -u * 5, 1, 1, () => { form(c, SOHLE_S, '#EAD9B2', 7); if (fein) naht(c, 'M-36 5.500H40', '#A98B5C', 2, 4, 4); }); mit(c, u * 26, 4 - sin(u * Math.PI) * 60, u * 7, 1 - u * .25, 1 - u * .25, () => { form(c, OBER_S, FILZ, 7.5); karo(c, OBER_S, 1); });
    const [x, y] = [-20 - u * 22, 26 - abs(sin(u * 8)) * 40 * (1 - u)]; bausch(c, [[x - 5, y, 6], [x + 5, y, 6.5], [x, y - 6, 7]], ALTROSA, 6); for (let i = 0; i < 5; i++) { const [X, Y] = wurf(i, 5, 52, 18); bausch(c, [[X, Y, 6 * (1 - u * .6)]], CREME, 5); }
  } else {
    for (const k of [-1, 1]) mit(c, k * (10 + u * 34), -4 - sin(u * 2.4) * 24 + u * 26, k * u * 2.4, 1, 1, () => mottenfluegel(c, k, .5 + .5 * abs(cos(u * 9)), fein, 1, 0));
    bausch(c, [0, 1, 2, 3, 4, 5, 6].map(i => { const [x, y] = wurf(i, 7, 46, 12); return [x, y, 9 * (1 - u * .7)]; }), '#F0D3A2', 6); garn(c, new Path2D(`M-20 ${20 + u * 14}C-6 ${4 + u * 20} 6 ${34 + u * 8} 24 ${16 + u * 20}`), KOBALT, 3.6, 4);
  }
  c.globalAlpha = 1;
}

/* ---------- Kunigunde, die Kuckucksuhr ---------- */
const HAUS = 'M-112-104H112L106 92C106 102 100 106 92 106H-92C-100 106-106 102-106 92Z', GIEBEL = 'M-118-90L0-212L118-90Z', BLATT = 'M0 0C-3-12 4-26 20-30C26-16 20-3 0 0Z', TUER = 'M-27 32V-6C-27-24-15-33 0-33C15-33 27-24 27-6V32Z', ZAPFEN = 'M0-30C12-28 18-14 17 0C16 14 9 26 0 32C-9 26-16 14-17 0C-18-14-12-28 0-30Z';
const DACH_L = 'M4-248L-176-88L-150-58L4-196Z', DACH_R = 'M-4-248L176-88L150-58L-4-196Z', RY0 = -4, RB = 84;        // RY0: Mitte des Zifferblatts
const blatt = (c, x, y, w, k, f) => mit(c, x, y, w, k, k, () => { form(c, BLATT, f, 6 / k); zug(c, 'M4-5Q12-12 16-24', SALBEI_T, 2.6); });
function gehaeuse(c, fein, schaden) {
  for (const k of [-1, 1]) { form(c, `M${k * 88} 100C${k * 98} 116 ${k * 100} 128 ${k * 88} 134H${k * 56}C${k * 50} 126 ${k * 58} 112 ${k * 58} 100Z`, HOLZ_T, 9); voll(c, oval(k * 74, 124, 12, 5), HOLZ_H); }
  const g = c.createLinearGradient(-110, 0, 110, 0); g.addColorStop(0, '#A9683F'); g.addColorStop(.5, HOLZ); g.addColorStop(1, '#6C3D28'); form(c, HAUS, g, 11);
  c.save(); c.clip(P(HAUS)); c.strokeStyle = 'rgba(46,27,43,.4)'; c.lineWidth = 3.4; c.beginPath(); for (let x = -78; x < 100; x += 39) { c.moveTo(x, -110); c.lineTo(x * .97, 110); } c.stroke(); if (fein) { c.strokeStyle = 'rgba(240,190,140,.35)'; c.lineWidth = 2.4; c.beginPath(); for (let i = 0; i < 12; i++) { const x = -100 + i * 18, y = -84 + zuf(i) * 150; c.moveTo(x, y); c.quadraticCurveTo(x + 5, y + 14, x, y + 26); } c.stroke(); }
  c.fillStyle = WEIN; c.fillRect(-120, 74, 240, 22); const l = [], m = []; for (let i = 0; i < 25; i++) { const x = -108 + i * 9; (i % 4 === 2 ? m : l).push([x, 85 + (i % 4 === 2 ? 0 : i % 2 ? 5 : -5)]); } kreuze(c, l, CREME, 8); kreuze(c, m, GOLD, 9); c.restore(); if (fein) naht(c, 'M-103-88L-98 66M103-88L98 66', '#E8C498', 3, 7, 7);
  form(c, GIEBEL, '#6E3E28', 9); if (fein) kreuze(c, [[-76, -104], [-64, -112], [-52, -104], [76, -104], [64, -112], [52, -104], [-64, -96], [64, -96]], GOLD, 9);
  for (const [d, k] of [[DACH_L, -1], [DACH_R, 1]]) { form(c, d, k < 0 ? '#C27C4C' : DACH, 11); c.save(); c.clip(P(d)); c.strokeStyle = HOLZ_T; c.lineWidth = 4; c.beginPath(); for (let i = 0; i < 9; i++) { const x = k * (10 + i * 20), y = -242 + i * 17.8; c.moveTo(x, y); c.quadraticCurveTo(x + k * 6, y + 26, x - k * 16, y + 44); } c.stroke(); if (fein) { c.strokeStyle = 'rgba(255,214,160,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(k * 6, -238); c.lineTo(k * 168, -92); c.stroke(); } c.restore(); }
  if (schaden > 1) { voll(c, 'M70-176L96-152L84-140L98-122L76-124L66-142L52-150Z', FADEN); voll(c, 'M72-168L88-152L78-142L86-130L78-130L70-146L60-152Z', '#4A2A22'); }
  const L = [[-158, -76, -1.9, 1.25], [-140, -92, -.9, 1], [-112, -118, -.7, .95], [158, -76, .2, 1.25], [140, -92, -.75, 1], [112, -118, -.9, .95]]; L.forEach(([x, y, w, k], i) => { if (!(schaden && i === 5) && !(schaden > 1 && i === 0)) blatt(c, x, y, w, k, i % 2 ? '#A9C3AC' : SALBEI); }); for (const [x, y] of [[-150, -74], [150, -74], [-134, -84], [134, -84]]) form(c, oval(x, y, 7), '#C4424E', 6);
  if (schaden) { zug(c, 'M-96 20l14 10-8 12 16 14M-84 30l-10 8', FADEN, 5); mit(c, 84, 40, .5, 1.3, 1.3, () => { form(c, 'M-15-13H15V13H-15Z', ALTROSA, 5); naht(c, 'M-11-9H11V9H-11Z', CREME, 2.6, 4, 3.5); }); }
}
function blattrund(c, fein, schaden) {
  form(c, oval(0, 0, RB + 9), HOLZ_T, 9); form(c, oval(0, 0, RB + 2), GOLD, 4); form(c, oval(0, 0, RB - 6), PORZELLAN, 5); voll(c, `M${-RB + 10} 8A${RB - 10} ${RB - 10} 0 0 0 ${RB - 12} 14C${RB - 34} ${RB - 26} ${-RB + 40} ${RB - 22} ${-RB + 10} 8Z`, 'rgba(116,150,184,.2)');
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x = sin(a) * 65, y = -cos(a) * 65; if (!i) { mit(c, 0, -64, 0, 1.05, 1.05, () => form(c, HERZ, '#D2424E', 4)); continue; } if (schaden > 1 && i === 4) continue; mit(c, x, y, a, 1, 1, () => { if (i % 3) zug(c, 'M0-6V5', KOBALT, 5); else kreuze(c, [[-4, -4], [4, -4], [0, 0], [-4, 4], [4, 4]], KOBALT, 7); }); }
  if (fein) { c.strokeStyle = 'rgba(60,111,192,.5)'; c.lineWidth = 1.8; c.beginPath(); c.arc(0, 0, 54, 0, TAU); c.stroke(); }
}
/* Stricknadel als Zeiger: std in Stunden, l Länge ab Mitte */
function nadel(c, std, l, b, f, hell) { c.save(); c.rotate(std / 12 * TAU); const d = new Path2D(`M${-b} 16L${-b} ${-l + b * 3}L0 ${-l}L${b} ${-l + b * 3}L${b} 16Z`); zug(c, d, FADEN, 8); voll(c, d, f); c.fillStyle = hell; c.fillRect(-b * .55, -l + b * 3.4, b * .6, l); form(c, oval(0, 20, b * 1.35), hell, 6.5); c.restore(); }
function spirale(c, x0, y0, x1, y1, bauch, n, r, t) { const m = []; for (let i = 0; i <= n * 8; i++) { const v = i / (n * 8), a = v * n * TAU, w = 1 - v, x = w * w * x0 + 2 * w * v * (x0 + x1) / 2 + v * v * x1 + bauch * 2 * w * v, y = w * w * y0 + 2 * w * v * min(y0, y1) + v * v * y1; m.push(x + cos(a) * r * (.6 + .4 * v), y + sin(a) * r * .8); } const p = new Path2D(); p.moveTo(m[0], m[1]); for (let i = 2; i < m.length; i += 2) p.lineTo(m[i], m[i + 1]); zug(c, p, FADEN, 8); zug(c, p, STAHL, 3.6); return [x1, y1]; }
function kuckuckskopf(c, x, y, k, t, auf) { mit(c, x, y, 0, k, k, () => { zug(c, 'M-4-19Q-8-30-14-30M1-20Q2-31-3-35', FADEN, 6.5); form(c, oval(0, 0, 20, 20), VOGEL, 7); voll(c, oval(0, 7, 13, 11), VOGEL_H); form(c, `M-9 0L0 ${-6 - auf * 5}L9 0L0 3Z`, SCHNABEL, 5); form(c, `M-7 4L0 ${7 + auf * 11}L7 4Z`, '#E08A1E', 5); for (const m of [-1, 1]) { voll(c, oval(m * 9, -7, 6.6), FADEN); voll(c, oval(m * 9, -7, 4.6), '#fff'); voll(c, oval(m * 8, -6.500, 2.2), FADEN); } }); }
function uhrgesicht(c, s, p) {
  const { auge, mund, bl, schaden, t } = p, fein = s >= 34, zu = auge === 'wach' && (t * .41) % 1 < .04; voll(c, oval(-46, 24, 12, 9) + oval(46, 24, 12, 9), 'rgba(207,142,140,.75)');
  for (const m of [-1, 1]) {
    const x = m * 26, y = -21, g = auge === 'gross' ? 1.16 : 1; voll(c, oval(x, y, 24.5, 24.5), FADEN); voll(c, oval(x, y, 21, 21), GOLD); voll(c, oval(x, y, 17.5, 17.5), FADEN); voll(c, oval(x, y, 15, 15), auge === 'zu' || zu ? '#F0D9C4' : '#fff');
    if (auge === 'dus') kringel(c, x, y, 13, t * m * .8, 3.6); else if (auge === 'raus') zug(c, `M${x - 8} ${y - 8}l16 16m0-16l-16 16`, FADEN, 6); else if (auge === 'zu' || zu) zug(c, `M${x - 11} ${y + 1}Q${x} ${y + 9} ${x + 11} ${y + 1}`, FADEN, 5);
    else { const r = auge === 'gross' ? 4.5 : 7.5; voll(c, oval(x + bl[0] * 6, y + bl[1] * 6, r, r * 1.15), FADEN); voll(c, oval(x + bl[0] * 6 - 2, y + bl[1] * 6 - 3, r * .3), '#fff'); if (auge !== 'gross') { c.save(); c.clip(P(oval(x, y, 16, 16))); const n = auge === 'boese' ? m * 5 : m * -2, Y = y - (auge === 'boese' ? 5 : 6.5); voll(c, new Path2D(`M${x - 18} ${y - 20}H${x + 18}V${Y - n}L${x - 18} ${Y + n}Z`), ALTROSA); zug(c, new Path2D(`M${x - 18} ${Y + n}L${x + 18} ${Y - n}`), FADEN, 4.4); c.restore(); } }
    if (schaden > 1 && m > 0) zug(c, `M${x - 4} ${y - 15}l5 10-9 6 12 5-4 9`, FADEN, 2.8);
    if (auge !== 'dus' && auge !== 'raus') { const n = auge === 'boese' ? 7 : auge === 'gross' ? -7 : -1; zug(c, new Path2D(`M${x + m * 20} ${y - 27 - n}Q${x} ${y - 36} ${x - m * 14} ${y - 27 + n}`), '#8C828A', 7); }
  }
  zug(c, 'M-9-24Q0-30 9-24', FADEN, 8.5); zug(c, 'M-9-24Q0-30 9-24', GOLD, 4); const Y = 38;
  if (mund === 'streng') { zug(c, `M-17 ${Y + 2}Q-6 ${Y - 5} 0 ${Y - 1}T17 ${Y + 2}`, FADEN, 11); zug(c, `M-17 ${Y + 2}Q-6 ${Y - 5} 0 ${Y - 1}T17 ${Y + 2}`, '#C4424E', 5.5); if (fein) zug(c, `M-24 ${Y - 6}Q-28 ${Y + 2}-23 ${Y + 8}M24 ${Y - 6}Q28 ${Y + 2} 23 ${Y + 8}`, ALTROSA, 3); }
  else if (mund === 'zaehne') { form(c, `M-24 ${Y - 8}H24Q27 ${Y + 10} 18 ${Y + 11}H-18Q-27 ${Y + 10}-24 ${Y - 8}Z`, '#fff', 7); zug(c, `M-24 ${Y + 1}H24M-12 ${Y - 7}V${Y + 10}M0 ${Y - 7}V${Y + 10}M12 ${Y - 7}V${Y + 10}`, FADEN, 2.8); }
  else if (mund === 'schlapp') { zug(c, `M-16 ${Y}Q-8 ${Y - 6} 0 ${Y}T16 ${Y}`, FADEN, 6); form(c, `M3 ${Y + 2}h11v9a5.500 5.500 0 0 1-11 0z`, '#E88A92', 4.5); }
  else { const h = mund === 'schrei' ? 17 + sin(t * 26) * 2 : 12; form(c, oval(0, Y + 1, mund === 'schrei' ? 19 : 11, h), '#7A2338', 7.5); voll(c, oval(0, Y + h * .6, mund === 'schrei' ? 11 : 6, h * .3), '#E88A92'); }
}
/* p: dy dreh sx sy Haltung, nadeln [[Stunde, Länge, klein?]], tuer 0..1, feder, vogel, licht, auge mund bl Gesicht, gew [links, rechts] 0..1 hochgezogen, pendel, schaden, t */
let SCHEIN = null;
function figurUhr(c, s, p) {
  const fein = s >= 34, { t, schaden } = p; c.translate(0, 134 + (p.dy || 0)); c.rotate(p.dreh); c.scale(p.sx, p.sy); c.translate(0, -134);
  if (p.schein) { const d = SCHEIN || (SCHEIN = (() => { const l = new Path2D(HAUS); for (const v of [DACH_L, DACH_R]) l.addPath(P(v)); return l; })()), k = .5 + .5 * sin(t * 8); c.globalAlpha = .35 + .25 * k; zug(c, d, '#FFC94A', 46 + 14 * k); c.globalAlpha = .95; zug(c, d, '#FFF0B8', 21); c.globalAlpha = 1; }
  mit(c, 0, 92, sin(p.pendel) * .42, 1, 1, () => { zug(c, 'M0 0V34', FADEN, 10); zug(c, 'M0 0V34', GOLD, 4.500); form(c, oval(0, 42, 15), GOLD, 7); voll(c, oval(-4, 38, 5, 4), '#FFE9A8'); });
  const kette = k => { const hoch = p.gew[k < 0 ? 0 : 1], y1 = 62 - hoch * 92 + sin(t * 2.2 + k) * 3, x1 = k * 140 + sin(t * 1.7 + k * 2) * 4 - sin(p.dreh) * 60, d = new Path2D(`M${k * 138} -70L${x1} ${y1 - 30}`); zug(c, d, FADEN, 8); c.setLineDash([5, 5]); zug(c, d, GOLD, 4.4); c.setLineDash([]); mit(c, x1, y1, sin(t * 1.7 + k * 2) * .06, 1.1, 1.1, () => { form(c, ZAPFEN, '#8B5A33', 8); c.save(); c.clip(P(ZAPFEN)); c.strokeStyle = '#D09A60'; c.lineWidth = 4.4; c.beginPath(); for (let j = 0; j < 5; j++) for (let i = -2; i < 3; i++) { const x = i * 12 + (j % 2) * 6, y = -20 + j * 11; c.moveTo(x - 5, y); c.quadraticCurveTo(x, y + 7, x + 5, y); } c.stroke(); c.restore(); }); }; kette(-1); kette(1);
  /* Dutt aus Wolle, mit zwei Nadeln festgesteckt */
  const zit = p.zittern || 0; mit(c, sin(t * 47) * zit * 5, -256 - (p.dutt || 0), sin(t * 2.1) * .05 + sin(t * 53) * zit * .1, 1, 1, () => { for (const m of [-1, 1]) mit(c, 0, 4, m * .85, 1, 1, () => { zug(c, 'M0 30V-46', FADEN, 9); zug(c, 'M0 30V-46', CREME, 4.4); form(c, oval(0, -49, 6.500), m < 0 ? KOBALT : GOLD, 6); }); teil(c, 'dutt' + (schaden > 1), -42, -40, 84, 80, d => { form(d, oval(0, 0, 32, 28), ALTROSA, 8); zug(d, 'M-26-10C-10-22 14-20 26-4M-29 2C-12-10 14-8 28 8M-24 14C-10 4 8 6 20 18', ROSA_T, 3.6); zug(d, 'M-18-18C-26-4-20 12-8 22M4-26C-8-12-6 10 6 26M20-18C10-6 12 10 20 14', '#F0C0B8', 3); if (schaden > 1) { zug(d, 'M22 12q14 4 10 16', FADEN, 6.5); zug(d, 'M22 12q14 4 10 16', ALTROSA, 3); } }); });
  teil(c, 'haus' + schaden, -200, -262, 400, 408, d => gehaeuse(d, fein, schaden));
  /* Türchen im Giebel */
  c.save(); c.translate(0, -137); c.scale(1.22, 1.22); zug(c, TUER, FADEN, 12); voll(c, TUER, '#2A1520');
  if (p.tuer > .02) { const g = c.createRadialGradient(0, 4, 2, 0, 4, 40); g.addColorStop(0, '#FFF3C4'); g.addColorStop(.5, GOLD); g.addColorStop(1, '#7A3A22'); c.globalAlpha = kl(p.tuer * 1.3); voll(c, TUER, g); c.globalAlpha = 1; if (p.vogel) { c.save(); c.clip(P('M-60-90H60V32H-60Z')); kuckuckskopf(c, 0, 12 + (1 - p.vogel) * 46, 1.25, t, .5 + .5 * sin(t * 20)); c.restore(); } }
  zug(c, TUER, HOLZ_H, 5); const w = cos(p.tuer * 2.5); mit(c, -27, 0, 0, abs(w) < .06 ? .06 : w, 1, () => { c.translate(27, 0); if (p.tuer > .5) c.transform(1, -.16, 0, 1, 0, -4); form(c, TUER, p.tuer > .62 ? HOLZ : '#C27C4C', 7); if (p.tuer < .62) { mit(c, 0, -2, 0, 1.3, 1.3, () => form(c, HERZ, '#D2424E', 4)); voll(c, oval(19, 14, 3.4), GOLD); } }); c.restore();
  if (p.licht) { c.save(); c.translate(0, -130); c.globalAlpha = p.licht * (.62 + .12 * sin(t * 7)); c.fillStyle = LICHT; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * .7, R = 122 + 16 * sin(i * 3 + t * 6); c.moveTo(cos(a) * 24, sin(a) * 24); c.lineTo(cos(a - .13) * R, sin(a - .13) * R); c.lineTo(cos(a + .13) * R, sin(a + .13) * R); } c.fill(); c.restore(); }
  mit(c, 0, RY0, 0, 1, 1, () => { teil(c, 'blatt' + schaden, -102, -102, 204, 204, d => blattrund(d, fein, schaden)); uhrgesicht(c, s, p); for (const [h, l, klein] of p.nadeln) nadel(c, h, l, klein ? 5 : 6.5, klein ? '#C98A2C' : KOBALT, klein ? '#FFD98A' : '#8FB4F0'); form(c, oval(0, 0, 9.5), GOLD, 6); voll(c, oval(-3, -3, 3, 2.4), '#FFF3C4'); if (schaden) zug(c, 'M-74 30L-52 22L-46 38L-30 34M-52 22L-56 8', 'rgba(46,27,43,.75)', 3.4); });
  if (p.feder) { const [fx, fy] = p.feder; spirale(c, 0, -124, fx, fy, fx * .5, 6, 14, t); mit(c, fx, fy, sin(t * 6) * .25, 1, 1, () => { form(c, 'M-17-4H17L12 6H-12Z', HOLZ_H, 7); mit(c, -2, -6, .5, .7, .7, () => form(c, 'M0 0C-4-14 4-26 12-28C14-14 10-4 0 0Z', VOGEL_H, 7)); }); }
  if (schaden > 1) { mit(c, 118, 20, .35 + sin(t * 9) * .12, 1, 1, () => { zug(c, 'M0 0q12-10 12 0t12 0t12 0t10-6', FADEN, 9); zug(c, 'M0 0q12-10 12 0t12 0t12 0t10-6', STAHL, 4); }); }
}
/* Gewichte sausen hoch, sobald ihre Zonen erscheinen, und fallen, wenn es kracht */
const gezogen = (u, t0) => auf(u, t0, t0 + 14) * (1 - auf(u, t0 + 74, t0 + 80));
const ZAHNRAD = (() => { let s = ''; for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, r = i % 4 < 2 ? 21 : 15; s += `${i ? 'L' : 'M'}${(cos(a) * r).toFixed(1)} ${(sin(a) * r).toFixed(1)}`; } return s + 'Z' + oval(0, 0, 5); })();
function boss(c, cx, cy, s, q, t) {
  c.save(); c.translate(cx, cy); c.scale(s / 100, s / 100); c.lineCap = c.lineJoin = 'round';
  const { tat, uhr } = q, r = q.r || 3, dx = r === 2 ? 1 : r === 4 ? -1 : 0, dy = r === 3 ? 1 : r === 1 ? -1 : 0, rest = q.hp / max(1, q.max), wut = 1 - rest, schaden = rest <= .34 ? 2 : rest <= .67 ? 1 : 0;
  const p = { t, dy: 0, dreh: 0, sx: 1, sy: 1, nadeln: [[-.35, 44, 1], [0, 62]], tuer: 0, feder: null, vogel: 0, licht: 0, auge: rest < .5 ? 'boese' : 'wach', mund: 'streng', bl: [0, .2], gew: [0, 0], pendel: t * 4, schaden };
  if (tat === 0) {
    const T = takt(q), Q = { ...q, r: q.r === 4 ? 4 : 2 }, x = (uhr - VORLAUF) / T, k = kl(Math.floor(x), 0, SCHLAEGE), v = kl(x - k), h0 = stunde(Q, k), h1 = stunde(Q, min(SCHLAEGE, k + 1)), u = kl((v - .16) / .34), h = x < 0 ? h0 + sin(uhr) * .04 : mi(h0, h1, u ? kl(feder(u * .8, 1.1, 5.5), 0, 1.2) : 0) + (v > .5 && v < .85 ? sin(t * 50) * .05 : 0);   // springt vor und zittert, zieht sich ein, sticht zu
    const stich = x < 1 && k < 1 ? 0 : Math.exp(-v * 9) * (k >= 1 ? 1 : 0), ein = k < SCHLAEGE && x > 0 ? auf(v, .72, .96) : 0, L = 66 + stich * 112 - ein * 26, zw = zweiter(q);
    p.nadeln = [zw ? [h + 6, 48 + stich * 84 - ein * 14, 1] : [mi(-1.6, 0, kl(x / SCHLAEGE)), 44, 1], [h, L]]; const a = h / 12 * TAU; p.bl = [sin(a) * .9, -cos(a) * .9]; p.mund = stich > .25 ? 'oh' : 'streng'; if (stich > .3) p.auge = 'boese'; p.dreh = (k % 2 ? 1 : -1) * Math.exp(-v * 7) * .035 - sin(a) * ein * .05; p.sx = 1 + stich * .05; p.sy = 1 - stich * .05; p.pendel = x * Math.PI;
    let g = 0; for (let i = 1; i < SCHLAEGE; i++) if (i % 2 === 0 || wut > .6) g = max(g, gezogen(uhr, VORLAUF + i * T - 60)); p.gew = [g, g]; if (x > SCHLAEGE - 1.2) { p.zittern = .5; p.auge = 'gross'; p.bl = [0, -.9]; }
  } else if (tat === 3) { p.dreh = sin(t * 3.2) * .1; p.auge = 'dus'; p.mund = 'schlapp'; p.nadeln = [[5 + sin(t * 3.2) * .6, 44, 1], [6.6 + sin(t * 3.2) * .8, 62]]; p.tuer = .9; p.licht = .6; p.schein = true; p.feder = [54 + sin(t * 5) * 8, -66 + abs(sin(t * 5)) * 10]; }
  else if (tat === 4) {                                     // fällt vom Haken, federt aus, stellt sich selbst
    const f = kl(uhr / 34), n = (uhr - 34) / 60; if (f < 1) { p.dy = -720 * (1 - f * f); p.dreh = sin(uhr * .3) * .06; p.auge = 'gross'; p.mund = 'schrei'; p.gew = [.9, .9]; p.nadeln = [[4 + uhr * .3, 44, 1], [uhr * .7, 62]]; }
    else { const w = Math.exp(-n * 4.5) * cos(n * 15); p.sy = 1 - w * .26; p.sx = 1 + w * .2; p.gew = [abs(w) * .4, abs(w) * .4]; p.dutt = max(0, w) * -20 + max(0, -w) * 30; p.auge = n < .5 ? 'zu' : 'wach'; const d = auf(uhr, 66, 104); p.nadeln = [[mi(7, 11, d), 44, 1], [mi(9, 23.6, d), 62]]; p.dreh = -.02 * sin(d * 9); p.tuer = auf(uhr, 104, 110) * (1 - auf(uhr, 132, 137)); p.vogel = p.tuer; p.licht = p.tuer * .6; if (uhr > 104) { p.auge = 'boese'; p.mund = uhr < 134 ? 'schrei' : 'streng'; }
      if (n < .5) bausch(c, [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const k = i % 2 ? 1 : -1, v = n / .5; return [k * (90 + v * 110 * (.5 + zuf(i) * .5)), 128 - zuf(i, 2) * 40 * v, 24 * (1 - v)]; }), '#D8D2CE', 8); }
  } else if (tat === 5) {                                   // läuft heiß, springt aus den Fugen, bleibt als Häufchen liegen
    const u = kl(uhr / 132), z = kl((uhr - 84) / 40), e = kl((uhr - 96) / 36); p.zittern = 1 - z; p.dreh = sin(t * 23) * .05 * (1 - z); p.nadeln = [[uhr * .55, 44, 1], [-uhr * .9, 62]]; p.auge = uhr < 70 ? 'gross' : 'raus'; p.mund = uhr < 70 ? 'schrei' : 'schlapp'; p.tuer = min(1, uhr / 14); p.licht = 1 - z; p.dutt = auf(uhr, 20, 40) * 24 + e * 40; p.gew = [abs(sin(uhr * .2)), abs(cos(uhr * .23))]; p.schaden = 2; p.sy = 1 - glatt(z) * .5; p.sx = 1 + glatt(z) * .2; p.feder = z < 1 ? [90 * sin(uhr * .13), -190 - 70 * abs(sin(uhr * .11)) * (1 - z)] : null;
    c.save(); figurUhr(c, s, p); c.restore(); for (let i = 0; i < 9; i++) { const v = kl((uhr - 10 - i * 9) / 52); if (!v || v >= 1) continue; const k = i % 2 ? 1 : -1; mit(c, k * v * (90 + zuf(i) * 110), -60 - sin(v * 2.7) * (120 + zuf(i, 1) * 90) + v * v * 190, v * 9 * k, 1, 1, () => { if (i % 3 === 2) { zug(c, 'M-20 0q7-12 10 0t10 0t10 0t10 0', FADEN, 10); zug(c, 'M-20 0q7-12 10 0t10 0t10 0t10 0', STAHL, 4.5); } else { zug(c, ZAHNRAD, FADEN, 8); c.fillStyle = i % 3 ? GOLD : STAHL; c.fill(P(ZAHNRAD), 'evenodd'); } }); }
    if (e > 0) mit(c, 0, -90 + 40 * glatt(e) - sin(e * Math.PI) * 60, 0, 1, 1, () => { kuckuckskopf(c, 0, 0, 1.3 * min(1, e * 3), t, e > .5 ? .3 : 1); }); c.restore(); return;
  } else if (tat === 6) {                                   // alle Zeiger auf zwölf, innen rumpelt es dreimal, dann platzt das Türchen auf
    const u = kl(uhr / 69), g = u * 3.2 % 1, sch = Math.exp(-g * 5), vor = auf(u, .8, 1); p.nadeln = [[0, 44, 1], [0, 66 + sch * 12]]; p.zittern = .4 + u; p.sy = 1 - sch * .07 + vor * .09; p.sx = 1 + sch * .07 - vor * .05; p.dreh = -dx * .09 * auf(u, .5, 1) + sin(t * 44) * .012 * u; p.auge = u < .75 ? 'zu' : 'gross'; p.mund = u < .8 ? 'zaehne' : 'schrei'; p.bl = [dx, dy]; p.tuer = max(sch * .16 * u, auf(uhr, 63, 69) * .7); p.licht = u * .7; p.dutt = sch * 12;
  } else if (tat === 9) {
    const a = min(1.05, feder(uhr / 60 + .05, 2.6, 6)), h = kl(uhr / 20), w = sin(t * 7), zieh = max(gezogen(uhr, 54), gezogen(uhr, 162)) * (wut > .3 ? 1 : 0); p.tuer = a; p.licht = 1; p.schein = true; p.feder = [dx * 34 + 62 * (dx || 1) + w * 9, mi(-190, -46, auf(h, 0, 1)) + abs(sin(t * 7)) * 16]; p.auge = 'gross'; p.bl = [dx + sin(t * 9) * .15, dy || -.2]; p.mund = 'schrei'; p.nadeln = [[5.3 + sin(t * 2.6) * .25, 44, 1], [6.5 + sin(t * 2.6) * .3, 60]]; p.sy = .95 + sin(t * 5) * .02; p.sx = 1.03 - sin(t * 5) * .015; p.dreh = dx * .05 + sin(t * 2.6) * .02; p.pendel = 0; p.gew = [zieh, zieh]; p.dutt = -6;
  } else if (tat === 10) {
    const zu = auf(uhr, 9, 15), n = max(0, (uhr - 15) / 60), k = uhr > 15 ? Math.exp(-n * 8) * cos(n * 22) : 0; p.tuer = 1 - zu; p.vogel = uhr < 15 ? min(1, uhr / 6) : 0; p.licht = 1 - zu; p.sy = 1 - k * .1; p.sx = 1 + k * .08; p.auge = uhr < 15 ? 'zu' : 'boese'; p.mund = uhr < 15 ? 'oh' : 'zaehne'; const d = auf(uhr, 16, 40); p.nadeln = [[mi(5.3, 11, d), 44, 1], [mi(6.5, q.r === 4 ? 8 : 4, d), 62]]; p.dutt = max(0, k) * 16;
  } else if (tat === 7) {                                   // Wecker: vier Nadeln im Kreuz, dann schräg, dann wieder im Kreuz
    const lauf = kl(Math.floor((uhr - 1) / 66), 0, 2), v = uhr - 1 - lauf * 66, ab = lauf === 1 ? 1.5 : 0, st = v >= 60 ? Math.exp(-(v - 60) / 5) : lauf ? Math.exp(-(v + 6) / 5) : 0, dreh = mi(3, 0, feder(kl(v / 60 - .02), 1.2, 5)) * (v < 60 ? 1 : 0), L = 58 + st * 118 - (v < 60 ? auf(v, 40, 58) * 22 : 0); p.nadeln = [0, 3, 6, 9].map(h => [h + ab + dreh, L, h % 6 ? 1 : 0]); p.zittern = 1.2; p.dreh = sin(t * 58) * .022; p.auge = 'boese'; p.mund = 'zaehne'; p.bl = [sin(t * 30) * .4, 0]; p.sx = 1 + st * .06; p.sy = 1 - st * .06; p.dutt = abs(sin(t * 40)) * 5;
    c.lineWidth = 7; for (let i = 0; i < 3; i++) for (const k of [-1, 1]) { const R = 150 + ((t * 2.4 + i / 3) % 1) * 60; c.globalAlpha = .9 * (1 - (R - 150) / 60); c.strokeStyle = CREME; c.beginPath(); c.arc(0, -150, R, k > 0 ? -.75 : Math.PI - .15, k > 0 ? .15 : Math.PI + .75); c.stroke(); } c.globalAlpha = 1;
  }
  figurUhr(c, s, p); c.restore();
}

/* ---------- Geschoss: der Kuckuck auf Ausflug ---------- */
function geschoss(c, typ, cx, cy, s, q, t) {
  c.save(); c.translate(cx, cy - .06 * s); c.scale(s / 100, s / 100); c.lineCap = c.lineJoin = 'round'; const fl = sin(t * 34), r = q.r || 2, fein = s >= 34, w = (v, k) => mit(c, k * 14, -6, k * v * -.75, k, 1, () => { form(c, 'M0-8C16-18 34-14 42 0C34 2 32 8 24 8C16 14 4 12 0 6Z', '#4A6A9C', 7); if (fein) zug(c, 'M14 4C20 2 26 0 32-2', VOGEL_H, 3); });
  c.scale(1.12, 1.12);
  if (r === 2 || r === 4) {
    if (r === 4) c.scale(-1, 1); spirale(c, -70, 8 + sin(t * 20) * 6, -24, 2, 0, 5, 9, t); form(c, 'M-22-6L-44-14L-38-2L-46 8L-20 8Z', '#4A6A9C', 7); form(c, 'M-28 2C-26-16-6-20 8-18C12-30 34-30 36-14C38 2 24 18 2 18C-14 18-27 12-28 2Z', VOGEL, 7.5); voll(c, 'M-20 8C-8 0 14 2 24-4C20 10 10 15-2 15C-11 15-17 12-20 8Z', VOGEL_H);
    zug(c, 'M14-26Q8-36 0-36M20-28Q18-39 11-41', FADEN, 6); form(c, 'M34-20L58-26L36-12Z', SCHNABEL, 5.5); form(c, 'M35-11L54-2L32-5Z', '#E08A1E', 5.5); voll(c, oval(24, -18, 7.6), FADEN); voll(c, oval(24, -18, 5.4), '#fff'); voll(c, oval(26, -17.500, 2.6), FADEN); zug(c, 'M17-26L30-23', FADEN, 4); mit(c, -4, -4, -.3 - fl * .8, -1, 1, () => { form(c, 'M0-8C16-18 34-14 42 0C34 2 32 8 24 8C16 14 4 12 0 6Z', '#4A6A9C', 7); if (fein) zug(c, 'M14 4C20 2 26 0 32-2', VOGEL_H, 3); });
  } else {
    const v = r === 3; if (v) spirale(c, sin(t * 20) * 5, -66, 0, -16, 0, 5, 9, t); w(fl, -1); w(fl, 1); if (!v) form(c, 'M-10 10L-15 34L0 28L15 34L10 10Z', '#4A6A9C', 7); form(c, 'M0-28C18-28 23-14 22 0C21 14 12 22 0 22C-12 22-21 14-22 0C-23-14-18-28 0-28Z', VOGEL, 7.5);
    zug(c, 'M-3-27Q-6-37-13-38M3-28Q3-39-2-42', FADEN, 6); if (v) { voll(c, oval(0, 10, 14, 10), VOGEL_H); form(c, 'M-10-2L0-10L10-2L0 2Z', SCHNABEL, 5.5); form(c, 'M-8 3L0 17L8 3Z', '#E08A1E', 5.5); for (const m of [-1, 1]) { voll(c, oval(m * 9.5, -12, 7.4), FADEN); voll(c, oval(m * 9.5, -12, 5.2), '#fff'); voll(c, oval(m * 8.5, -10.500, 2.5), FADEN); zug(c, `M${m * 17}-21L${m * 5}-17`, FADEN, 4); } } else spirale(c, 0, 14, sin(t * 20) * 5, 62, 0, 5, 9, t);
  }
  c.restore();
}

/* ---------- Zonen ---------- */
/* 0 Zeiger: eine kleine Uhr läuft ab. 1 Gewicht: der Schatten wächst. 2 Kuckuck: Federn. */
function zone(c, x, y, s, art, u, heiss, t) {
  c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.beginPath(); c.rect(0, 0, 100, 100); c.clip(); c.lineCap = c.lineJoin = 'round'; c.translate(50, 50);
  if (art === 0) {
    if (heiss) { c.fillStyle = KOBALT; c.fillRect(-52, -52, 104, 104); const l = []; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if ((i + j) % 2 === 0) l.push([i * 14, j * 14]); kreuze(c, l, '#7FA6EC', 11); const g = 1 + .07 * sin(t * 38); mit(c, 0, 0, t * 5, g, g, () => { for (let i = 0; i < 4; i++) mit(c, 0, 0, i * Math.PI / 2, 1, 1, () => { form(c, 'M-7 0L0-45L7 0Z', i % 2 ? GOLD : '#fff', 7); }); form(c, oval(0, 0, 11), '#D2424E', 7); }); }
    else { c.fillStyle = `rgba(60,111,192,${.18 + u * .22})`; c.fillRect(-52, -52, 104, 104); c.globalAlpha = .55 + .45 * u; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 30, -Math.PI / 2, -Math.PI / 2 + max(.01, u) * TAU); c.closePath(); c.fillStyle = 'rgba(248,236,212,.85)'; c.fill(); for (const [f, b] of [[FADEN, 9], [CREME, 4]]) { c.strokeStyle = f; c.lineWidth = b; c.beginPath(); c.arc(0, 0, 33, 0, TAU); c.stroke(); } const a = u * TAU; zug(c, new Path2D(`M0 0L${sin(a) * 25} ${-cos(a) * 25}`), FADEN, 8); voll(c, oval(0, 0, 6), '#D2424E'); c.globalAlpha = 1; }
  } else if (art === 1) {
    if (heiss) { c.fillStyle = '#7A3B26'; c.fillRect(-52, -52, 104, 104); c.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = (i % 2 ? 27 : 47) * (1 + .05 * sin(t * 36)); c.lineTo(cos(a) * r, sin(a) * r); } c.closePath(); c.strokeStyle = FADEN; c.lineWidth = 8; c.stroke(); c.fillStyle = CREME; c.fill(); mit(c, 0, -2, .2, .9, .9, () => { form(c, ZAPFEN, '#8B5A33', 8); c.save(); c.clip(P(ZAPFEN)); c.strokeStyle = '#D09A60'; c.lineWidth = 4.4; c.beginPath(); for (let j = 0; j < 5; j++) for (let i = -2; i < 3; i++) { const X = i * 12 + (j % 2) * 6, Y = -20 + j * 11; c.moveTo(X - 5, Y); c.quadraticCurveTo(X, Y + 7, X + 5, Y); } c.stroke(); c.restore(); }); }
    else { c.fillStyle = `rgba(122,59,38,${.16 + u * .22})`; c.fillRect(-52, -52, 104, 104); c.globalAlpha = .3 + u * .5; voll(c, oval(0, 4, 12 + u * 24, 8 + u * 17), FADEN); c.globalAlpha = .5 + .5 * u; const v = (t * 1.8) % 1; for (const X of [-34, 34]) { const d = new Path2D(`M${X - 8} ${-24 + v * 18}l8 9 8-9`); zug(c, d, FADEN, 10); zug(c, d, CREME, 5); } c.globalAlpha = 1; }
  } else if (heiss) {
    c.fillStyle = VOGEL; c.fillRect(-52, -52, 104, 104); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 6; mit(c, cos(a) * 27, sin(a) * 27, a + 1.2, 1, 1, () => { form(c, 'M0 16C-11 4-7-12 0-19C7-12 11 4 0 16Z', i % 2 ? '#fff' : VOGEL_H, 6); zug(c, 'M0 16V-6', FADEN, 2.6); }); } form(c, 'M-11 0L0-10L11 0L0 10Z', SCHNABEL, 6);
  } else {
    c.fillStyle = `rgba(94,128,181,${.18 + u * .24})`; c.fillRect(-52, -52, 104, 104); c.globalAlpha = .5 + .5 * u; for (const [X, Y, k] of [[-20, 16, 0], [18, -14, .5]]) { const g = 1 + .12 * sin(t * 8 + k * 6); mit(c, X, Y, k - .2, g, g, () => { const d = 'M0 16V-2M0-2L-13-17M0-2V-21M0-2L13-17'; zug(c, d, FADEN, 13); zug(c, d, SCHNABEL, 6.5); }); } c.globalAlpha = 1;
  }
  c.restore();
}

/* ---------- Porträt für die Postkarte ---------- */
function portraet(c, B, H, t) {
  c.save(); c.scale(H / 100, H / 100); c.lineCap = c.lineJoin = 'round'; const b = B / H * 100, m = b * .5;
  teil(c, 'wand' + Math.round(b), 0, 0, b, 100, d => { const g = d.createRadialGradient(m, 30, 6, m, 46, b * .62); g.addColorStop(0, '#7E9C86'); g.addColorStop(.5, '#4B6E66'); g.addColorStop(1, '#22383E'); d.fillStyle = g; d.fillRect(0, 0, b, 100); d.globalAlpha = .4; for (let j = 0; j < 7; j++) for (let i = 0; i < b / 13 + 1; i++) { const x = i * 13 + (j % 2) * 6.5, y = 4 + j * 13; kreuze(d, [[x, y], [x - 1.700, y + 1.700], [x + 1.700, y + 1.700], [x, y + 3.400], [x, y + 5.400], [x - 1.700, y + 7]], '#B9CDB0', 1.7); } d.globalAlpha = 1;
    d.fillStyle = '#4A2A22'; d.fillRect(0, 88, b, 12); d.fillStyle = '#7A4A2E'; d.fillRect(0, 88, b, 2.4); d.fillStyle = CREME; d.beginPath(); for (let x = 0; x <= b + 4; x += 5) { d.moveTo(x + 3, 0); d.arc(x, 0, 3, 0, Math.PI); } d.fill();
    for (const [x, y, w, h] of [[b * .09, 20, 17, 22], [b * .83, 48, 15, 18]]) { d.fillStyle = FADEN; d.fillRect(x - 1, y - 1, w + 2, h + 2); d.fillStyle = GOLD; d.fillRect(x, y, w, h); d.fillStyle = '#E9D9B8'; d.fillRect(x + 2.4, y + 2.4, w - 4.8, h - 4.8); d.fillStyle = '#8A6A54'; d.beginPath(); d.arc(x + w / 2, y + h * .46, w * .17, 0, TAU); d.ellipse(x + w / 2, y + h * .84, w * .3, h * .17, 0, Math.PI, 0); d.fill(); } });
  c.save(); c.translate(m, 75); c.scale(.24, .24); const k = sin(t * 3); figurUhr(c, 60, { t, dy: 0, dreh: k * .02, sx: 1, sy: 1, nadeln: [[-.4, 44, 1], [-1.02 + (Math.floor(t * 1.5) % 2) * .06, 62]], tuer: .92, feder: null, vogel: 1, licht: .9, auge: 'boese', mund: 'zaehne', bl: [k * .5, .3], gew: [0, .25], pendel: t * 4, schaden: 0 }); c.restore();
  c.fillStyle = 'rgba(255,217,138,.8)'; for (let i = 0; i < 16; i++) { const v = (t * .06 + zuf(i)) % 1, x = m + (zuf(i, 2) - .5) * b * .9 + sin(t + i) * 2; c.globalAlpha = sin(v * Math.PI) * .7; c.beginPath(); c.arc(x, 92 - v * 80, .5 + zuf(i, 3) * .5, 0, TAU); c.fill(); } c.globalAlpha = 1; c.restore();
}

export default {
  viech(c, typ, cx, cy, s, q, t) {
    c.save(); c.translate(cx, cy); c.scale(s / 100, s / 100); c.lineCap = c.lineJoin = 'round';
    if (q.tat === 5) platzt(c, s, { ...q, typ }, t); else if (q.tat === 4) schluepft(c, s, { ...q, typ }, t); else VIECHER[typ](c, s, q, t); c.restore();
  },
  boss, geschoss, zone, portraet,
};
