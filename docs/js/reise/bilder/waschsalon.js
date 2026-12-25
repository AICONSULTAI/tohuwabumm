/* Reise, Kapitel 5: Einzelsocke, Klammerkrabbe, Schaumblase und Trommel-Trude. Emaille, Chrom und Neon unter Wasser wie in
   welten/waschsalon.js, gezeichnet in Hundertstel-Feldern. Trude trägt ihr Gesicht auf dem Türglas: Tür zu = Gesicht vorn und
   rosa Neon, Tür auf = Gesicht schwenkt zur Seite, dahinter saugt die Trommel türkis. */
import W from '../../welten/waschsalon.js';

const TAU = Math.PI * 2;
const EISEN = '#0B2230', PINK = '#FF4FA3', TUERKIS = '#63F2E4', GELB = '#FFE16A', SCHAUM = '#F4FFFC', ROST = '#A9532F', KORALLE = '#F2674F', HOLZ = '#E8B26A', HOLZ2 = '#B4763A', LILA = '#7A56C2';
const kl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, glatt = u => u * u * (3 - 2 * u), auf = (v, a, b) => glatt(kl((v - a) / (b - a))), mi = (a, b, u) => a + (b - a) * u;
const zuf = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + 4.7) * 43758.5453; return v - Math.floor(v); };
const pfad = d => { let p; return () => p || (p = new Path2D(d)); };
const el = (c, x, y, a, b = a, w = 0) => { c.moveTo(x + a * Math.cos(w), y + a * Math.sin(w)); c.ellipse(x, y, a, b, w, 0, TAU); };
const ell = (c, x, y, a, b, farbe, w = 0) => { c.fillStyle = farbe; c.beginPath(); el(c, x, y, a, b, w); c.fill(); };
const verlauf = (c, x0, y0, x1, y1, ...f) => { const g = c.createLinearGradient(x0, y0, x1, y1); f.forEach((k, i) => g.addColorStop(i / (f.length - 1), k)); return g; };
const strich = (c, farbe, dick, ...p) => { c.strokeStyle = farbe; c.lineWidth = dick; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
const flaeche = (c, p, farbe, lw) => { if (lw) { c.strokeStyle = EISEN; c.lineWidth = lw * 2; c.stroke(p); } c.fillStyle = farbe; c.fill(p); };
/* Schwingt nach einem Stoß aus: u in Sekunden seit dem Stoß */
const feder = (u, hz = 3, zaeh = 4) => u < 0 ? 0 : Math.exp(-u * zaeh) * Math.cos(u * hz * TAU);
function neon(c, mal, farbe, b, schein = 1) {
  c.lineCap = c.lineJoin = 'round'; c.beginPath(); mal(); c.strokeStyle = farbe; const a0 = c.globalAlpha;
  for (const [f, a] of [[4.6, .1], [2.4, .26]]) { c.globalAlpha = a0 * a * schein; c.lineWidth = b * f; c.stroke(); }
  c.globalAlpha = a0; c.lineWidth = b; c.stroke(); c.strokeStyle = '#fff'; c.globalAlpha = a0 * .8 * schein; c.lineWidth = b * .34; c.stroke(); c.globalAlpha = a0;
}
/* Was sich nie ändert, wird je Größe einmal gezeichnet und danach nur noch kopiert */
const lager = new Map();
function fertig(c, name, x, y, b, h, k, mal) {
  const key = name + Math.round(k * 1e4); let l = lager.get(key);
  if (!l) { if (lager.size > 90) lager.clear(); l = document.createElement('canvas'); const v = k * 1.2; l.width = Math.max(1, Math.ceil(b * v)); l.height = Math.max(1, Math.ceil(h * v)); const q = l.getContext('2d'); q.scale(v, v); q.translate(-x, -y); mal(q); l.eB = l.width / v; l.eH = l.height / v; lager.set(key, l); }
  c.drawImage(l, x, y, l.eB, l.eH);
}
function platzer(c, x, y, r, saat) { for (const [f, k] of [[EISEN, 1], [ROST, .66]]) { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, q = r * k * (.6 + zuf(i, saat) * .7); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * .85); } c.closePath(); c.fill(); } }
/* Sternchen kreisen um einen benommenen Kopf */
function duselig(c, x, y, r, t, n, lw) { for (let i = 0; i < n; i++) { const a = t * 5 + i / n * TAU, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r * .34, g = r * (.2 + .05 * Math.sin(a)); c.beginPath(); for (let k = 0; k < 10; k++) { const w = k / 10 * TAU - Math.PI / 2 + t * 2, q = k % 2 ? g * .45 : g; c.lineTo(X + Math.cos(w) * q, Y + Math.sin(w) * q); } c.closePath(); c.fillStyle = GELB; c.strokeStyle = EISEN; c.lineWidth = lw * 2; c.stroke(); c.fill(); } }
const kringel = (c, x, y, r, t) => { c.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU * 1.9 + t * 7, q = r * i / 16; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.stroke(); };

/* ---------- Viecher ---------- */
/* Laufphase aus dem Ort, damit die Füße nicht rutschen */
const phase = (q, t, n) => ((q.x === undefined ? t * n * 1.1 : (q.x + q.y) * n + t * .3) % 1 + 1) % 1;
const SOCKE_S = pfad('M-25 -46 L13 -46 L13 -2 Q15 9 32 12 Q47 17 43 31 Q39 43 20 41 L-8 39 Q-31 36 -28 10 Z'), SOCKE_V = pfad('M-20 -46 L20 -46 L21 4 Q31 16 29 30 Q25 44 0 44 Q-25 44 -29 30 Q-31 16 -21 4 Z');
function socke(c, s, q, t) {
  const lw = Math.max(5, 150 / s), fein = s >= 34, seite = q.r === 2 || q.r === 4, hinten = q.r === 1, { tat, uhr } = q; let sx = 1, sy = 1, dreh = 0, hoch = 0, maul = 0;
  if (tat === 0) { const p = phase(q, t + q.id * .37, 1), f = Math.sin(p * Math.PI); hoch = f * 17; sy = .84 + f * .3; sx = 1.13 - f * .2; dreh = Math.cos(p * Math.PI) * -.13; maul = f; }
  else if (tat === 1) { const k = auf(uhr, 0, 16); sy = 1 - k * .3; sx = 1 + k * .22; dreh = -.24 * k; maul = .3 + k * .3 + Math.sin(t * 40) * .15; }
  else if (tat === 2) { const f = Math.abs(Math.sin(t * 17)); hoch = 4 + f * 9; sy = .86; sx = 1.24; dreh = .3; maul = 1; }
  else if (tat === 3) { dreh = Math.sin(t * 6) * .13; sy = .9; sx = 1.06; }
  c.translate(0, 40 - hoch); if (q.r === 4) c.scale(-1, 1); c.rotate(seite ? dreh : dreh * .3); c.scale(sx, sy); c.translate(0, -40); c.lineJoin = c.lineCap = 'round';
  const P = seite ? SOCKE_S() : SOCKE_V(), v = seite ? -6 : 0;
  flaeche(c, P, GELB, lw); c.save(); c.clip(P); c.fillStyle = LILA; for (const y of [-27, -3, 21]) c.fillRect(-50, y, 100, 11); if (hinten) ell(c, 0, 42, 24, 20, KORALLE); else { ell(c, seite ? 42 : 0, seite ? 34 : 46, seite ? 21 : 27, seite ? 22 : 18, KORALLE); if (seite) ell(c, -28, 34, 15, 15, KORALLE); }
  c.fillStyle = 'rgba(11,34,48,.22)'; c.beginPath(); seite ? el(c, -31, 0, 12, 50) : el(c, 27, 0, 13, 60); c.fill(); c.restore();
  // Bündchen klappt wie ein Maul
  const b = seite ? 21 : 22, o = 3 + maul * 9; c.beginPath(); c.roundRect(v - b - 2, -52, b * 2 + 4, 15, 6); c.fillStyle = KORALLE; c.strokeStyle = EISEN; c.lineWidth = lw; c.fill(); c.stroke(); c.beginPath(); el(c, v, -51 - maul * 2, b - 1, o); c.fillStyle = '#2A1238'; c.fill(); c.stroke();
  if (fein && maul > .35) { c.fillStyle = SCHAUM; c.beginPath(); for (const x of [-11, 0, 11]) { c.moveTo(v + x - 4.5, -51 - maul * 2 - o * .72); c.lineTo(v + x + 4.5, -51 - maul * 2 - o * .72); c.lineTo(v + x, -51 - maul * 2 + 1); } c.fill(); }
  if (hinten) { if (fein) { c.fillStyle = SCHAUM; c.lineWidth = lw * .5; c.beginPath(); c.rect(-7, -34, 14, 11); c.fill(); c.stroke(); } return; }
  // zwei Knöpfe, die nicht zusammenpassen
  const xs = seite ? [-10, 9] : [-11, 11], y = -15; [[11, SCHAUM], [8.5, TUERKIS]].forEach(([r, f], i) => {
    ell(c, xs[i], y, r + lw * .55, r + lw * .55, EISEN); ell(c, xs[i], y, r, r, f); c.strokeStyle = EISEN;
    if (tat === 3) { c.lineWidth = lw * .5; kringel(c, xs[i], y, r * .75, t); } else ell(c, xs[i] + (seite ? 2.6 : 0), y + 1, r * .45, r * .52, EISEN); });
  c.strokeStyle = EISEN; c.lineWidth = lw * .95; if (tat !== 3) { c.beginPath(); c.moveTo(xs[0] - 12, y - 15); c.lineTo(xs[0] + 7, y - 8); c.moveTo(xs[1] + 11, y - 14); c.lineTo(xs[1] - 6, y - 7); c.stroke(); }
  if (fein) { c.lineWidth = lw * .55; c.beginPath(); const m = seite ? 4 : 0; c.moveTo(m - 9, 8); for (let i = 1; i < 5; i++) c.lineTo(m - 9 + i * 4.6, 8 + (i % 2 ? 5 : 0)); c.stroke(); }
}
function zange(c, lw, weit, kaputt) {                    // Wäscheklammer, Gelenk im Ursprung, Maul nach oben
  for (const l of [-1, 1]) {
    if (kaputt && l > 0) { c.save(); c.rotate(.12); c.beginPath(); c.moveTo(1, 8); c.lineTo(12, 7); c.lineTo(13, -6); c.lineTo(8, -2); c.lineTo(5, -9); c.lineTo(1, -4); c.closePath(); c.fillStyle = HOLZ2; c.strokeStyle = EISEN; c.lineWidth = lw * 1.5; c.stroke(); c.fill(); c.restore(); continue; }
    c.save(); c.scale(l, 1); c.rotate(weit); c.beginPath(); c.moveTo(1, 9); c.lineTo(9, 12); c.lineTo(14, -10); c.lineTo(11, -31); c.quadraticCurveTo(6, -36, 1.5, -31); c.lineTo(4, -20); c.lineTo(1, -13); c.closePath(); c.strokeStyle = EISEN; c.lineWidth = lw * 1.6; c.stroke(); c.fillStyle = l < 0 ? HOLZ : HOLZ2; c.fill(); c.restore(); }
  c.fillStyle = '#C9DCDD'; c.strokeStyle = EISEN; c.lineWidth = lw * .8; c.beginPath(); c.roundRect(-10, -5, 20, 7, 3); c.stroke(); c.fill();
}
function krabbe(c, s, q, t) {
  const lw = Math.max(4.4, 140 / s), fein = s >= 34, seite = q.r === 2 || q.r === 4, hinten = q.r === 1, { tat, uhr } = q, wund = q.hp < q.max; c.translate(0, 4); c.scale(q.r === 4 ? -.84 : .84, .84); c.lineCap = c.lineJoin = 'round';
  const g = tat === 0 || tat === 2 ? phase(q, t + q.id * .3, 1.4) * TAU : 0, hol = tat === 1 ? auf(uhr, 0, 14) : 0, stoss = tat === 2 ? 1 : 0, matt = tat === 3 ? 1 : 0, wipp = tat === 0 ? Math.sin(g * 2) * 2.2 : matt ? 6 + Math.sin(t * 5) : hol * 5, schw = tat === 0 ? Math.sin(g) * .06 : matt ? Math.sin(t * 5) * .1 : 0;
  for (const l of [-1, 1]) for (let i = 0; i < 3; i++) { const p = g + i * 2.1 + (l > 0 ? Math.PI : 0), h = tat === 0 || tat === 2 ? Math.max(0, Math.sin(p)) * 7 : 0, v = Math.cos(p) * (tat === 0 ? 5 : 0), x = l * (17 + i * 6), X = l * (28 + i * 7 + matt * 4) + v; c.strokeStyle = EISEN; c.lineWidth = 7 + lw * 1.7; c.beginPath(); c.moveTo(x, 14); c.lineTo(X, 18 - i * 3 - h); c.lineTo(X + l * 3, 36 - i * 5 - h); c.stroke(); c.strokeStyle = i % 2 ? HOLZ2 : HOLZ; c.lineWidth = 7; c.stroke(); }
  c.translate(0, wipp); c.rotate(schw);
  const arm = l => { const vor = seite && l > 0, a = l * (.12 + hol * .42 + matt * 1.2) + (vor ? .5 + stoss * .5 : 0) + Math.sin(g + l) * .06, x = l * (vor ? 35 : 34), y = (hinten ? -8 : -3) + matt * 14 - stoss * 6; strich(c, EISEN, 9 + lw * 1.7, l * 20, 6, x, y); strich(c, HOLZ2, 9, l * 20, 6, x, y); c.save(); c.translate(x + Math.sin(a) * 12, y - Math.cos(a) * 12); c.rotate(a); zange(c, lw, tat === 0 ? .1 + Math.max(0, Math.sin(t * 7 + l)) * .16 : hol * .42 + matt * .05 + stoss * .02, wund && l < 0); c.restore(); };
  if (hinten) { arm(-1); arm(1); }
  // Rücken: ein Mantelknopf
  ell(c, 0, 12, 29 + lw, 20 + lw, EISEN); ell(c, 0, 12, 29, 20, '#A93A35'); ell(c, 0, 8, 29, 18, KORALLE); c.strokeStyle = '#FFB09E'; c.lineWidth = 3.4; c.beginPath(); c.ellipse(0, 8, 24, 13.5, 0, 3.4, 4.9); c.stroke();
  c.fillStyle = '#7E2530'; c.beginPath(); for (const x of [-6.5, 6.5]) for (const y of hinten ? [2, 11] : [5, 14]) el(c, x, y, 3.6, 3); c.fill(); if (fein) strich(c, SCHAUM, 2.4, -6.5, hinten ? 2 : 5, 6.5, hinten ? 11 : 14);
  if (wund) { c.strokeStyle = EISEN; c.lineWidth = lw * .7; c.beginPath(); c.moveTo(12, -8); c.lineTo(17, 0); c.lineTo(13, 6); c.lineTo(20, 13); c.stroke(); }
  const ax = seite ? 8 : 0, blick = seite ? 3 : 0; for (const l of [-1, 1]) { const x = ax + l * 11, y = -19 + (matt ? 6 * l : 0) - hol * 3; strich(c, EISEN, 5 + lw * 1.3, ax * .6 + l * 8, -4, x, y); strich(c, KORALLE, 5, ax * .6 + l * 8, -4, x, y); ell(c, x, y, 9.4 + lw * .6, 9.4 + lw * .6, EISEN); if (hinten) { ell(c, x, y, 9.4, 9.4, KORALLE); continue; } ell(c, x, y, 9.4, 9.4, '#fff'); if (matt) { c.strokeStyle = EISEN; c.lineWidth = lw * .5; kringel(c, x, y, 7, t); continue; } ell(c, x + blick - l * 1.5, y + 1.5, 4.2, 4.6, EISEN); strich(c, EISEN, lw * .95, x + l * 9, y - 9, x - l * 6, y - 4); }
  if (!hinten) { arm(-1); arm(1); }
}
const FUSSEL = []; for (let i = 0; i < 22; i++) FUSSEL.push(zuf(i, 71));
function blase(c, s, q, t) {
  const lw = Math.max(4.4, 140 / s), fein = s >= 34, seite = q.r === 2 ? 1 : q.r === 4 ? -1 : 0, hinten = q.r === 1, { tat, uhr } = q, T = t * 2.4 + q.id; let r = 37, y = -9 + Math.sin(T) * 4, sx = 1 + Math.sin(T * 1.7) * .035, sy = 2 - sx, dx = 0;
  if (tat === 1) { const k = auf(uhr, 0, 18); r += k * 7; sx = 1 + k * .08 + Math.sin(t * 50) * .02; sy = 1 - k * .06; } if (tat === 2) { sx = seite ? 1.2 : .9; sy = seite ? .84 : 1.1; } if (tat === 3) { y = 2 + Math.sin(t * 5) * 2; dx = Math.sin(t * 4) * 3; sy = .86; sx = 1.1; }
  c.translate(dx, y); c.scale(sx, sy); ell(c, 0, 0, r + lw * .7, r + lw * .7, EISEN); ell(c, 0, 0, r, r, '#8FD3DC');
  ell(c, 3, 4, r * .84, r * .84, '#5FAEBE'); c.lineCap = 'round'; c.lineWidth = 4.6; c.strokeStyle = '#FF9CCD'; c.beginPath(); c.arc(0, 0, r * .84, .15, 1.35); c.stroke(); c.strokeStyle = GELB; c.beginPath(); c.arc(0, 0, r * .84, 1.6, 2.2); c.stroke();
  // Im Cockpit: eine Fussel aus der Hosentasche
  const fx = seite * 6 + Math.sin(T * 1.3) * 2, fy = 6 + Math.sin(T * 1.9) * 1.5, fr = 20; c.fillStyle = '#4A2F63'; c.beginPath(); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + Math.sin(t * 3) * .06, k = fr * (i % 2 ? 1.22 + FUSSEL[i] * .2 : .86); c.lineTo(fx + Math.cos(a) * k, fy + Math.sin(a) * k); } c.closePath(); c.fill();
  if (!hinten) { for (const l of [-1, 1]) { const x = fx + seite * 5 + l * 8.4, Y = fy - 3; ell(c, x, Y, 8, 8.6, '#fff'); if (tat === 3) { c.strokeStyle = EISEN; c.lineWidth = 2.6; kringel(c, x, Y, 6.5, t); } else { ell(c, x + seite * 2.4 - l, Y + 1.4, 3.8, 4.4, EISEN); strich(c, '#4A2F63', 6, x + l * 9, Y - 11, x - l * 7, Y - 6); } } if (fein) { c.fillStyle = tat === 1 || tat === 2 ? '#fff' : PINK; c.beginPath(); c.roundRect(fx + seite * 5 - 7, fy + 8, 14, tat === 1 || tat === 2 ? 6 : 3.4, 1.6); c.fill(); } }
  else if (fein) strich(c, '#8A63A8', 3, fx - 8, fy - 4, fx, fy + 2, fx + 7, fy - 5);
  c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, r * .74, 3.5, 4.5); c.stroke(); ell(c, r * .42, -r * .52, 3.6, 3.6, '#fff');
  // Schaumhaube
  c.beginPath(); for (let i = 0; i < 5; i++) el(c, (i - 2) * 9.5, -r + 2 + Math.abs(i - 2) * 3.6 + Math.sin(t * 4 + i) * 1.2, 9.5 - Math.abs(i - 2) * 1.6); c.strokeStyle = EISEN; c.lineWidth = lw * 1.4; c.stroke(); c.fillStyle = SCHAUM; c.fill();
}
const VIECH = [socke, krabbe, blase], FETZEN = [[GELB, LILA, KORALLE], [HOLZ, KORALLE, HOLZ2], [SCHAUM, '#8FD3DC', '#4A2F63']];
function viech(c, typ, cx, cy, s, q, t) {
  const male = VIECH[typ] || socke; c.save(); c.translate(cx, cy); c.scale(s / 100, s / 100);
  if (q.tat === 5) {                                     // zerplatzt: kurz aufgebläht, dann Fetzen und Schaumring
    const u = kl(q.uhr / 42); if (u < .16) { const k = 1 + u * 2.2; c.scale(k, k); male(c, s, { ...q, tat: 3 }, t); c.restore(); return; }
    const v = (u - .16) / .84, w = 1 - (1 - v) ** 2.4, F = FETZEN[typ] || FETZEN[0]; c.globalAlpha = kl((1 - v) * 2.2);
    c.strokeStyle = SCHAUM; c.lineWidth = 9 * (1 - v); c.beginPath(); el(c, 0, 0, 20 + w * 34); c.stroke();
    c.lineJoin = 'round'; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + q.id, d = w * (30 + zuf(i, q.id) * 22), X = Math.cos(a) * d, Y = Math.sin(a) * d * .85 - Math.sin(v * Math.PI) * 14, g = (8 + zuf(i, 3) * 5) * (1 - v * .5); c.save(); c.translate(X, Y); c.rotate(a + v * 7 * (i % 2 ? 1 : -1)); c.beginPath(); if (typ === 2) el(c, 0, 0, g * .8); else if (typ === 1) c.rect(-g * 1.2, -g * .45, g * 2.4, g * .9); else { c.moveTo(-g, -g * .7); c.lineTo(g * .9, -g); c.lineTo(g * .6, g); c.lineTo(-g * .8, g * .5); c.closePath(); } c.strokeStyle = EISEN; c.lineWidth = Math.max(3, 90 / s); c.stroke(); c.fillStyle = F[i % 3]; c.fill(); c.restore(); }
    c.restore(); return;
  }
  if (q.tat === 4) {                                     // schlüpft aus einem Schaumhaufen
    const u = kl(q.uhr / 72), k = auf(u, .2, .8), sch = u < .75 ? auf(u, 0, .3) : 1 - auf(u, .75, 1); c.save(); c.beginPath(); c.rect(-70, -130, 140, 170); c.clip(); c.translate(Math.sin(u * 40) * 1.5 * (1 - k), 38 + (1 - k) * 30); c.scale(.7 + k * .3, .5 + k * .5 + Math.sin(k * Math.PI) * .16); c.translate(0, -38); if (k > 0) male(c, s, { ...q, tat: 0 }, t); c.restore();
    if (sch > .05) { c.beginPath(); for (let i = 0; i < 7; i++) el(c, (i - 3) * 11 * (.6 + sch * .4), 36 - (i % 2) * 7 + Math.sin(t * 9 + i) * 1.6, (12 - Math.abs(i - 3) * 1.4) * sch); c.strokeStyle = EISEN; c.lineWidth = Math.max(4, 130 / s) * sch; c.stroke(); c.fillStyle = SCHAUM; c.fill(); } c.restore(); return;
  }
  c.save(); if (q.immun > 0) c.translate(Math.sin(q.immun * 2) * 3.5, 0); male(c, s, q, t); c.restore();
  if (q.immun > 0 && q.immun % 10 > 4) { c.strokeStyle = '#fff'; c.lineWidth = 6; c.globalAlpha = .85; c.beginPath(); el(c, 0, 0, 45); c.stroke(); c.globalAlpha = 1; }
  if (q.tat === 3) duselig(c, 0, -46, 26, t, 3, Math.max(3, 80 / s)); c.restore();
}

/* ---------- Trommel-Trude ---------- */
const KORPUS = pfad('M-124 -118 L124 -118 Q135 -118 135 -107 L130 106 Q129 124 112 124 L-112 124 Q-129 124 -130 106 L-135 -107 Q-135 -118 -124 -118 Z');
const DECK = pfad('M-110 -160 L110 -160 Q119 -160 123 -152 L138 -121 Q142 -108 130 -108 L-130 -108 Q-142 -108 -138 -121 L-123 -152 Q-119 -160 -110 -160 Z');
const FRONT_S = pfad('M-66 -118 L124 -118 Q135 -118 135 -107 L130 106 Q129 124 112 124 L-64 124 Q-72 124 -72 112 L-76 -106 Q-76 -118 -66 -118 Z');
const TURBAN = pfad('M-64 4 C-82 -16 -72 -40 -44 -42 C-20 -56 22 -56 44 -42 C72 -40 82 -16 64 4 Q0 20 -64 4 Z'), DUTT = pfad('M-36 -40 C-56 -62 -34 -88 -4 -84 C16 -98 50 -84 46 -58 C46 -48 40 -42 34 -38 Q0 -28 -36 -40 Z'), ZIPFEL = pfad('M30 -72 C52 -86 74 -72 72 -50 C72 -40 62 -38 60 -46 C60 -58 48 -62 36 -54 Z');
const RISS = pfad('M18 -58 L8 -40 L22 -30 L6 -8 M8 -40 L-10 -36 M22 -30 L40 -26'), RISS2 = pfad('M-56 14 L-38 20 L-32 38 L-12 44 M-38 20 L-30 6 M-32 38 L-42 50');
const mo = (a, b, u) => a.map((v, i) => mi(v, b[i], u));
/* Arme: Ellbogen x, y, Hand x, y, je rechts; links gespiegelt */
const POSE = { huefte: [186, 14, 134, 66], hoch: [190, -70, 158, -158], bauch: [182, 58, 78, 78], schlaff: [168, 40, 158, 122], stemm: [188, 20, 160, 116], weit: [190, -40, 196, 40] };
function schlauch(c, l, p, lw, wo) {
  const [ex, ey, hx, hy] = p, x0 = 124, y0 = -40; c.lineCap = 'round'; c.beginPath(); c.moveTo(l * x0, y0); c.quadraticCurveTo(l * ex, ey, l * hx, hy);
  c.strokeStyle = EISEN; c.lineWidth = 31 + lw * 2; c.stroke(); c.strokeStyle = '#8FAEB4'; c.lineWidth = 31; c.stroke(); c.lineCap = 'butt'; c.setLineDash([5, 9]); c.lineDashOffset = wo; c.strokeStyle = '#4A6B78'; c.stroke(); c.setLineDash([]); c.lineCap = 'round';
  c.save(); c.translate(-3, -5); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 6; c.stroke(); c.restore();
  c.save(); c.translate(l * hx, hy); c.rotate(Math.atan2(hy - ey, l * (hx - ex)) - Math.PI / 2); c.fillStyle = '#D9A33C'; c.strokeStyle = EISEN; c.lineWidth = lw; c.beginPath(); c.roundRect(-22, -12, 44, 17, 6); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-17, 4, 34, 21, 8); c.fill(); c.stroke(); ell(c, 0, 20, 10, 5, EISEN); strich(c, '#FFF0B8', 5, -13, -5, -4, -5); c.restore();
}
function turban(c, s, lw, dreh, nach, fein) {
  const k = s / 100;
  c.save(); c.translate(0, -138); c.rotate(dreh); c.lineJoin = c.lineCap = 'round';
  c.save(); c.translate(0, -36); c.rotate(nach); c.translate(0, 36); c.save(); c.translate(40, -62); c.rotate(nach * 1.8); c.translate(-40, 62); fertig(c, 'zipfel', 12, -94, 78, 70, k, c => { c.lineJoin = c.lineCap = 'round'; flaeche(c, ZIPFEL(), '#2B9A95', lw); }); c.restore();
  fertig(c, 'dutt', -60, -106, 124, 90, k, c => { c.lineJoin = c.lineCap = 'round'; flaeche(c, DUTT(), '#3DBDB2', lw); c.strokeStyle = '#1C7577'; c.lineWidth = 5; c.beginPath(); c.moveTo(-26, -50); c.quadraticCurveTo(-8, -76, 22, -74); c.moveTo(-6, -42); c.quadraticCurveTo(14, -52, 36, -54); c.stroke(); c.strokeStyle = '#B9FFF2'; c.lineWidth = 6; c.beginPath(); c.moveTo(-32, -60); c.quadraticCurveTo(-26, -76, -8, -76); c.stroke(); }); c.restore();
  fertig(c, 'turban' + fein, -90, -84, 184, 114, k, c => { c.lineJoin = c.lineCap = 'round'; flaeche(c, TURBAN(), '#45CCBF', lw); c.save(); c.clip(TURBAN()); ell(c, 46, 2, 56, 26, 'rgba(12,80,90,.35)'); c.restore();
  c.strokeStyle = '#1C7577'; c.lineWidth = 5; c.beginPath(); c.moveTo(-58, 0); c.quadraticCurveTo(-34, -40, 30, -44); c.moveTo(-30, 9); c.quadraticCurveTo(6, -28, 62, -24); c.stroke(); c.strokeStyle = '#B9FFF2'; c.lineWidth = 7; c.beginPath(); c.moveTo(-62, -14); c.quadraticCurveTo(-60, -30, -40, -34); c.stroke();
  if (fein) { c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); for (let i = 0; i < 12; i++) el(c, -44 + i * 8.4, -22 + (i % 3) * 8, 1.9); c.fill(); }
  c.translate(52, -34); c.rotate(.5); c.scale(1.05, 1.05); zange(c, lw * .7, .02); }); c.restore();
}
/* Die Anzeige steht immer auf 40 */
function anzeige(c, farbe) { c.strokeStyle = farbe; c.lineWidth = 5; c.lineCap = 'butt'; c.beginPath(); c.moveTo(-25, -10); c.lineTo(-25, 0); c.lineTo(-9, 0); c.moveTo(-9, -10); c.lineTo(-9, 10); c.rect(6, -9, 17, 18); c.stroke(); }

/* Gesicht auf dem Türglas, Mitte (0,0), Radius 63 */
function gesicht(c, o, t, lw) {
  const { augen, mund, bx, by, schaden, panik } = o; ell(c, 0, 0, 64, 64, '#0A2E45'); c.save(); c.beginPath(); el(c, 0, 0, 63); c.clip();
  ell(c, -10, -14, 58, 56, '#15607A'); ell(c, -18, -26, 38, 34, '#1E7F96');
  // Wäsche im Wasser, bei Tempo ein Strudel
  if (o.tempo > .15) { c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = o.trommel + i / 6 * TAU; c.strokeStyle = [KORALLE, SCHAUM, GELB][i % 3]; c.globalAlpha = .5; c.lineWidth = 9; c.beginPath(); c.arc(0, 4, 50 - (i % 2) * 9, a, a + .3 + o.tempo * .5); c.stroke(); } c.globalAlpha = 1; }
  else { c.save(); c.translate(38, 34); c.rotate(o.trommel); c.globalAlpha = .55; c.fillStyle = KORALLE; c.fillRect(-9, -15, 13, 26); c.fillStyle = SCHAUM; c.fillRect(-9, -8, 13, 6); c.restore(); }
  c.fillStyle = SCHAUM; c.beginPath(); for (let i = 0; i < 7; i++) el(c, -54 + i * 18, 58 + Math.sin(t * 4 + i * 1.7) * 2.4, 12 + (i % 2) * 4); c.fill();
  if (o.glut) { const a = c.globalAlpha; c.globalAlpha = a * o.glut; ell(c, 0, 24, 62, 50, '#FFB03A'); ell(c, 0, 30, 34, 26, '#FFF6C9'); c.globalAlpha = a; }
  // Augen mit Lidschatten und Wimpern
  const ay = -10; for (const l of [-1, 1]) {
    const x = l * 24, zug = l < 0 && schaden > .55 ? .3 : 0, lid = kl(o.lid + zug, 0, 1), r = 21 + panik * 4; c.save(); ell(c, x, ay, r + lw * .7, r + lw * .7, EISEN); ell(c, x, ay, r, r, '#fff');
    if (augen === 'wirr') { c.strokeStyle = EISEN; c.lineWidth = 5; kringel(c, x, ay, r * .8, t * l); } else if (augen === 'kreuz') { c.strokeStyle = EISEN; c.lineWidth = 7; c.beginPath(); c.moveTo(x - 10, ay - 10); c.lineTo(x + 10, ay + 10); c.moveTo(x + 10, ay - 10); c.lineTo(x - 10, ay + 10); c.stroke(); }
    else { const p = panik ? 5.5 : 10.5; ell(c, x + bx * 9 - l * 1.6 * (1 - Math.abs(bx)), ay + by * 8 + 3, p, p * 1.08, EISEN); if (!panik) ell(c, x + bx * 9 - 4 - l, ay + by * 8 - 1, 3.4, 3.4, '#fff'); }
    if (lid > .02 && augen === 'offen') { c.beginPath(); el(c, x, ay, r); c.clip(); const y = ay - r + lid * r * 2, neig = o.zorn * 9 * l; c.fillStyle = '#E86FA6'; c.beginPath(); c.moveTo(x - r - 2, ay - r - 6); c.lineTo(x + r + 2, ay - r - 6); c.lineTo(x + r + 2, y - neig * .9); c.lineTo(x - r - 2, y + neig * .9); c.closePath(); c.fill(); c.strokeStyle = EISEN; c.lineWidth = lw; c.beginPath(); c.moveTo(x - r - 2, y + neig * .9); c.lineTo(x + r + 2, y - neig * .9); c.stroke(); }
    c.restore(); if (augen === 'offen') { c.strokeStyle = EISEN; c.lineWidth = lw * .9; c.lineCap = 'round'; c.beginPath(); for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + l * (.35 + k * .42), d = r + lw * .5; c.moveTo(x + Math.cos(a) * d, ay + Math.sin(a) * d); c.lineTo(x + Math.cos(a) * (d + 10) + l * 2, ay + Math.sin(a) * (d + 10)); } c.stroke(); }
  }
  // Mund mit Lippenstift, daneben der Schönheitsfleck
  const my = 32; c.lineJoin = 'round'; ell(c, 36, 22, 3.6, 3.6, EISEN);
  if (mund === 'schmal') { c.fillStyle = PINK; c.strokeStyle = EISEN; c.lineWidth = lw * 1.4; c.beginPath(); c.moveTo(-19, my + 4); c.quadraticCurveTo(-10, my - 9, 0, my - 3); c.quadraticCurveTo(10, my - 9, 19, my + 4); c.quadraticCurveTo(0, my + 11, -19, my + 4); c.stroke(); c.fill(); c.lineWidth = lw * .6; c.beginPath(); c.moveTo(-17, my + 5); c.quadraticCurveTo(0, my - 2, 17, my + 5); c.stroke(); }
  else { const [b, h] = mund === 'gross' ? [25, 17] : mund === 'zahn' ? [27, 11] : [10, 12]; c.beginPath(); el(c, 0, my + 3, b, h); c.strokeStyle = EISEN; c.lineWidth = 11 + lw; c.stroke(); c.strokeStyle = PINK; c.lineWidth = 9; c.stroke(); c.fillStyle = '#3A0F2C'; c.fill(); if (mund !== 'oh') { c.fillStyle = SCHAUM; c.beginPath(); c.rect(-b * .8, my + 3 - h * .82, b * 1.6, mund === 'zahn' ? h * 1.64 : h * .5); c.fill(); c.strokeStyle = EISEN; c.lineWidth = lw * .5; c.beginPath(); for (let i = -2; i < 3; i++) { c.moveTo(i * b * .3, my + 3 - h * .82); c.lineTo(i * b * .3, my + 3 + (mund === 'zahn' ? h * .82 : -h * .32)); } c.stroke(); } }
  c.restore(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineCap = 'round'; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 52, 3.5, 4.35); c.stroke(); c.beginPath(); c.arc(0, 0, 52, 4.55, 4.62); c.stroke();
  if (schaden > .3) { c.strokeStyle = '#EAFBFF'; c.lineWidth = 4; c.stroke(RISS()); if (schaden > .6) c.stroke(RISS2()); }
}
/* Neonreif, das Flackern in fünf Stufen; um die Tür herum mitsamt Chromring */
function reif(c, s, r, farbe, b, schein, lw) {
  const k = Math.round(kl(schein) * 5); fertig(c, 'reif' + r + farbe + k + '/', -99, -99, 198, 198, s / 100, c => {
    if (lw) { ell(c, 0, 0, 87 + lw * .5, 87 + lw * .5, EISEN); c.fillStyle = verlauf(c, -70, -80, 60, 80, '#FFFFFF', '#A9C4CB', '#6A8B98', '#E4F0F0'); c.beginPath(); el(c, 0, 0, 86); c.fill(); ell(c, 0, 0, 68, 68, EISEN); } neon(c, () => el(c, 0, 0, r), farbe, b, k / 5);
  });
}
function tuerblatt(c, s, o, t, lw) { reif(c, s, 77, o.neon, 7, o.schein, lw); gesicht(c, o, t, lw); }   // Mitte (0,0)
function trommelloch(c, s, o, t, lw) {                      // das offene Maul
  ell(c, 0, 0, 84, 84, EISEN); ell(c, 0, 0, 79, 79, '#C6D8DA'); ell(c, 0, 0, 70, 70, '#23323E'); c.save(); c.beginPath(); el(c, 0, 2, 62, 61); c.clip(); c.fillStyle = '#0A3B4C'; c.fillRect(-70, -70, 140, 140);
  c.fillStyle = 'rgba(160,230,235,.35)'; c.beginPath(); for (let k = 0; k < 2; k++) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + o.trommel * .6 + k * .26, r = 54 - k * 15; el(c, Math.cos(a) * r, 2 + Math.sin(a) * r, 4.2 - k); } c.fill();
  ell(c, 0, 4, 34, 33, '#041620'); if (o.sog > 0) { c.lineCap = 'round'; for (let i = 0; i < 5; i++) { const a0 = o.trommel * 1.6 + i / 5 * TAU; c.strokeStyle = i % 2 ? SCHAUM : TUERKIS; c.globalAlpha = .9 * o.sog; c.lineWidth = 7; c.beginPath(); for (let k = 0; k <= 9; k++) { const v = k / 9, a = a0 + v * 2.5, r = 60 * (1 - v) + 5; c.lineTo(Math.cos(a) * r, 3 + Math.sin(a) * r); } c.stroke(); } c.globalAlpha = 1; }
  if (o.qualm) { ell(c, 0, 26, 46, 30, '#4A5B66'); ell(c, -18, 16, 22, 18, '#71848E'); } c.restore();
  reif(c, s, 74, o.neon, 6, o.schein);
  if (o.zunge) { c.save(); c.translate(6, 44); c.rotate(.1 + Math.sin(t * 5) * .06); c.lineJoin = 'round'; c.beginPath(); c.moveTo(-20, -8); c.lineTo(18, -8); c.lineTo(16, 38); c.quadraticCurveTo(34, 46, 30, 60); c.quadraticCurveTo(8, 72, -16, 58); c.closePath(); c.strokeStyle = EISEN; c.lineWidth = lw * 2; c.stroke(); c.fillStyle = GELB; c.fill(); c.save(); c.clip(); c.fillStyle = LILA; for (const y of [2, 22, 42]) c.fillRect(-30, y, 70, 10); c.restore(); c.restore(); }
}
/* Was der Körper in welcher Tat tut. Alles aus tat, uhr und Restkraft, damit es bei allen gleich aussieht. */
const LAGE = { x: 0, y: 0, dreh: 0, sx: 1, sy: 1, tuer: 0, sog: 0, arm: POSE.huefte, bx: 0, by: 0, lid: .42, zorn: .5, panik: 0, augen: 'offen', mund: 'schmal', tempo: 0, trommel: 0, neon: PINK, schein: 1, turban: 0, nach: 0, glut: 0, qualm: 0, zunge: 0, fuss: 0, schaden: 0, luken: 0, dick: 1, an: 1 };
function lage(q, t) {
  const { tat, uhr } = q, z = uhr / 60, o = { ...LAGE, schaden: 1 - q.hp / q.max, trommel: t * 1.2 }, wut = o.schaden;
  if (tat === 0 || tat === 1 || tat === 2) { const p = t * (7 + wut * 4); o.dreh = Math.sin(p) * .035; o.y = -Math.abs(Math.sin(p)) * 6; o.x = Math.sin(p) * 3; o.fuss = Math.sin(p); o.turban = -Math.sin(p - .5) * .05; o.nach = -Math.sin(p - 1.1) * .13; o.arm = mo(POSE.huefte, [190, 6, 140, 60], .5 + .5 * Math.sin(p * 2)); o.bx = q.r === 2 ? .8 : q.r === 4 ? -.8 : Math.sin(t * .9) * .4; o.by = .3; o.lid = (t * .27 + q.id) % 1 < .04 ? 1 : .42 - wut * .12; if (tat) { o.mund = 'zahn'; o.lid = .25; } }
  else if (tat === 3) { const a = feder(z, 1.6, 1.6); o.tuer = 1 + a * .12; o.neon = '#9FE8FF'; o.schein = (t * 9 % 1) > .4 ? 1 : .35; o.augen = 'wirr'; o.mund = 'oh'; o.qualm = 1; o.zunge = 1; o.dreh = Math.sin(t * 3.4) * .06 + a * .05; o.sy = .97 + Math.sin(t * 6.8) * .012; o.arm = POSE.schlaff; o.turban = Math.sin(t * 3.4 - .7) * .1 + .06; o.nach = Math.sin(t * 3.4 - 1.4) * .24; o.lid = 0; }
  else if (tat === 4) {                                  // fällt in den Salon, wacht auf, plustert sich auf
    const f = kl(uhr / 34), n = (uhr - 34) / 60, a = feder(n, 3.2, 5); o.y = -(1 - f * f) * 520; if (n >= 0) { o.sy = 1 - a * .2; o.sx = 1 + a * .14; o.nach = a * .5; o.turban = a * .12; o.dreh = a * .03; } o.an = uhr > 70 ? (uhr < 90 && uhr % 8 < 4 ? 0 : 1) : 0; o.schein = o.an; o.lid = 1 - auf(uhr, 84, 100) * .72; const g = auf(uhr, 98, 114) - auf(uhr, 134, 144); o.arm = mo(mo(POSE.schlaff, POSE.huefte, auf(uhr, 76, 96)), POSE.hoch, g); if (g > .4) { o.mund = 'gross'; o.zorn = 1; o.lid = .22; o.x = Math.sin(t * 60) * 3; } o.by = .2; }
  else if (tat === 5) {                                  // läuft über und geht im eigenen Schaum unter
    const u = kl(uhr / 132), v = auf(u, .36, .46), r = 1 - v; o.x = Math.sin(t * 66) * 7 * r; o.dreh = Math.sin(t * 41) * .05 * r + v * .13; o.augen = 'kreuz'; o.mund = 'gross'; o.arm = mo(POSE.hoch, POSE.schlaff, v); o.tuer = 0; o.neon = u < .4 && uhr % 10 < 5 ? GELB : '#3E6C78'; o.schein = .4; o.sy = 1 - auf(u, .44, .86) * .55; o.sx = 1 + auf(u, .44, .86) * .1; o.glut = auf(u, .05, .36) * (1 - v); o.dick = 1 + auf(u, .1, .36) * .13 * r; o.schaden = 1; o.tempo = r; o.trommel = t * 12; o.nach = -v * .5; o.qualm = v; o.weg = u > .38; }
  else if (tat === 6 || tat === 7) {                     // spult hoch, dann fliegen Socken aus den Luken
    const k = auf(uhr, 4, 50), nach = uhr - 60, a = feder(nach / 60, 4, 6); o.x = Math.sin(t * 70) * 4 * k * (nach < 0 ? 1 : .3); o.sx = 1 - k * .06 * (nach < 0) + a * .1; o.sy = 1 + k * .05 * (nach < 0) - a * .09; o.tempo = nach < 0 ? k : .5; o.trommel = t * (3 + k * 13); o.luken = nach < 0 ? auf(uhr, 0, 12) : 1 - auf(nach, 10, 26); o.arm = mo(POSE.huefte, POSE.bauch, k); if (nach >= 0) o.arm = mo(POSE.weit, POSE.huefte, auf(nach, 14, 34)); o.lid = nach < 0 ? .3 + k * .3 : 0; o.panik = nach >= 0 && nach < 20 ? .6 : 0; o.zorn = 1; o.mund = nach < 0 ? 'zahn' : 'gross'; o.nach = -a * .3 + Math.sin(t * 50) * .04 * k; o.neon = nach < 0 && uhr % 12 > 6 ? GELB : PINK; }
  else if (tat === 8) {                                  // Schleudergang: ducken, abheben, bei uhr 80 aufschlagen, dann rütteln
    const d = auf(uhr, 0, 26), h = uhr < 80 ? Math.sin(kl((uhr - 26) / 54) ** .8 * Math.PI * .62) : 0, f = uhr >= 66 && uhr < 80 ? 1 - ((uhr - 66) / 14) ** 2 : 1, n = (uhr - 80) / 60, a = feder(n, 4, 6); o.y = -h * f * 74; o.sy = 1 - d * .16 * (1 - auf(uhr, 26, 34)) + (uhr > 30 && uhr < 80 ? .05 : 0) - (n >= 0 ? a * .2 : 0); o.sx = 2 - o.sy; o.arm = mo(mo(POSE.huefte, POSE.stemm, d), POSE.hoch, auf(uhr, 26, 44)); o.zorn = 1; o.lid = .22; o.mund = 'zahn'; o.tempo = .4 + d * .6; o.trommel = t * 14; o.nach = uhr < 80 ? h * .25 : a * .5; o.neon = uhr < 80 && uhr % 12 > 6 ? GELB : PINK; if (n >= 0) { o.x = Math.sin(t * 72) * 6 * kl(1.2 - n); o.dreh = Math.sin(t * 51) * .03 * kl(1.2 - n); o.arm = mo(POSE.hoch, POSE.stemm, auf(n, 0, .12)); o.mund = 'gross'; } }
  else if (tat === 9) {                                  // Tür auf, alles her
    const k = kl((uhr - 14) / 20), a = feder((uhr - 34) / 60, 3, 5); o.tuer = uhr < 14 ? 0 : glatt(k) + (uhr >= 34 ? a * .1 - .1 * Math.exp(-(uhr - 34) / 12) : 0); o.x = uhr < 14 ? Math.sin(t * 60) * 3 : 0; o.sog = auf(uhr, 26, 44); o.neon = TUERKIS; o.trommel = t * 5; o.arm = mo(POSE.huefte, POSE.weit, k); o.lid = .1; o.zorn = .2; o.mund = 'oh'; o.bx = .9; const p = Math.sin(t * 9) * o.sog; o.sx = 1 + p * .018; o.sy = 1 - p * .018; o.nach = -.16 * o.sog + p * .05; o.turban = -.03 * o.sog; }
  else if (tat === 10) {                                 // verschluckt: Tür knallt zu, der Bauch glüht
    const k = auf(uhr, 6, 45), a = feder((uhr - 8) / 60, 5, 8); o.tuer = 1 - auf(uhr, 0, 8); o.neon = uhr % 10 < 5 ? GELB : KORALLE; o.glut = k * (.6 + .35 * Math.sin(uhr * .9)); o.dick = 1 + k * .16 + Math.sin(uhr * .8) * .02 * k; o.panik = 1; o.lid = 0; o.mund = 'zahn'; o.arm = mo(POSE.weit, POSE.bauch, auf(uhr, 4, 18)); o.x = Math.sin(t * 80) * 5 * k; o.sx = 1 + a * .05; o.sy = 1 - a * .05; o.nach = Math.sin(t * 60) * .08 * k; }
  else if (tat === 11) { const k = auf(uhr, 0, 12), a = feder((uhr - 12) / 60, 5, 7); o.tuer = 1 - k; o.neon = k < 1 ? TUERKIS : PINK; o.x = uhr > 12 ? a * 7 : 0; o.dreh = uhr > 12 ? a * .03 : 0; o.nach = uhr > 12 ? a * .3 : -.16; o.arm = mo(POSE.weit, POSE.huefte, k); o.zorn = 1; o.lid = .35; }
  if (q.immun > 30 && tat !== 10 && tat !== 5 && tat !== 3) { o.augen = 'offen'; o.panik = 1; o.lid = 0; }
  else if (q.immun > 0 && o.tuer < .02 && tat !== 5) { const a = feder((30 - q.immun) / 60, 7, 9); o.x += a * 5; o.turban += a * .06; o.nach += a * .2; }
  return o;
}
function trude(c, s, q, t) {
  const o = lage(q, t), lw = Math.max(5, 150 / s), fein = s >= 34, d = q.tat === 0 ? (q.r === 2 ? 1 : q.r === 4 ? -1 : 0) : 0, hinten = q.r === 1 && q.tat === 0, sch = o.schaden; c.lineJoin = c.lineCap = 'round';
  // Gummifüße bleiben auf dem Boden, wenn sie nur rumpelt
  for (const l of [-1, 1]) { const h = (o.y < -20 ? o.y : 0) - Math.max(0, o.fuss * l) * 9; c.fillStyle = '#223A47'; c.strokeStyle = EISEN; c.lineWidth = lw; c.beginPath(); c.roundRect(l * 88 - 24 + o.x * .4, 112 + h, 48, 30, 9); c.fill(); c.stroke(); strich(c, '#5F8390', 5, l * 88 - 12 + o.x * .4, 134 + h, l * 88 + 10 + o.x * .4, 134 + h); }
  c.translate(o.x, 128 + o.y); c.rotate(o.dreh); c.scale(o.sx, o.sy); c.translate(0, -128);
  const welle = Math.sin(t * 4) * 4, vorn = q.tat !== 3 && q.tat !== 5 && q.tat !== 9; if (!vorn) { schlauch(c, -1, o.arm, lw, welle); schlauch(c, 1, o.arm, lw, welle); }
  if (o.dick !== 1) { c.translate(0, 20); c.scale(o.dick, 1 + (o.dick - 1) * .5); c.translate(0, -20); }
  // Korpus: oben Rahm, unten Koralle, dazwischen eine Chromleiste
  c.save(); if (d < 0) c.scale(-1, 1); fertig(c, 'korpus' + !!d, -152, -174, 304, 310, s / 100, c => {
  c.strokeStyle = EISEN; c.lineWidth = lw * 2.2; c.stroke(KORPUS()); c.stroke(DECK()); c.fillStyle = '#7E2530'; c.fill(KORPUS());
  const front = d ? FRONT_S() : KORPUS();
  if (d) { c.save(); c.clip(KORPUS()); c.fillStyle = '#C2AE86'; c.fillRect(-140, -120, 80, 62); c.fillStyle = '#93302F'; c.fillRect(-140, -58, 80, 190); c.strokeStyle = '#5E1C28'; c.lineWidth = 7; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(-116, -20 + i * 17); c.lineTo(-90, -20 + i * 17); } c.stroke(); platzer(c, -112, 84, 13, 3); c.restore(); }
  c.save(); c.clip(front); c.fillStyle = verlauf(c, -100, -110, 60, 130, '#FF8B6E', KORALLE, '#B93E36', '#8F2C33'); c.fillRect(-140, -120, 280, 250); c.fillStyle = verlauf(c, 0, -120, 0, -58, '#FFFBEC', '#EFDDB2'); c.fillRect(-140, -122, 280, 64);
  c.fillStyle = '#2A1420'; c.fillRect(-140, 106, 280, 20); c.fillStyle = '#EAF6F4'; c.fillRect(-140, -62, 280, 9); c.fillStyle = '#7F9FA6'; c.fillRect(-140, -55, 280, 4);
  c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 8; const lx = d ? -64 : -122; c.beginPath(); c.moveTo(lx, -40); c.lineTo(lx + 1, 34); c.moveTo(lx + 1, 52); c.lineTo(lx + 1, 56); c.stroke(); c.restore();
  c.strokeStyle = EISEN; c.lineWidth = lw; c.stroke(front);
  }); if (d) { c.translate(30, 0); c.scale(.8, 1); }
  if (hinten) rueckseite(c, lw, sch); else {
    // Blende: Schublade, Anzeige, Programmwähler. Bei d < 0 zurückspiegeln, sonst stünde die 40 verkehrt herum.
    c.save(); if (d < 0) c.scale(-1, 1); c.fillStyle = '#F8ECCB'; c.strokeStyle = EISEN; c.lineWidth = lw * .8; c.beginPath(); c.roundRect(-116, -107, 58, 38, 6); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-103, -92, 32, 9, 4); c.fillStyle = EISEN; c.fill();
    c.fillStyle = '#102733'; c.beginPath(); c.roundRect(-44, -107, 72, 38, 6); c.fill(); c.stroke(); if (o.an) { c.save(); c.translate(-8, -88); anzeige(c, sch > .7 && t * 7 % 1 > .7 ? '#5E2A46' : PINK); c.restore(); }
    ell(c, 58, -88, 19, 19, EISEN); ell(c, 58, -88, 15, 15, '#D9E8E8'); c.save(); c.translate(58, -88); c.rotate(q.tat * .7 + o.tempo * t * 4); strich(c, KORALLE, 7, 0, 0, 0, -11); c.restore(); if (fein) [[TUERKIS, o.sog > 0 || q.tat === 3], [GELB, q.tat === 8 || q.tat === 6 || q.tat === 7 || q.tat === 10], [PINK, !o.tuer]].forEach(([f, an], i) => { ell(c, 96, -102 + i * 14, 6, 6, EISEN); ell(c, 96, -102 + i * 14, 4, 4, an && o.an ? f : '#3E5C68'); });
    if (sch > .2) { c.beginPath(); for (let i = 0; i < 5; i++) el(c, -108 + i * 11, -66 + (i % 2) * 6 + Math.sin(t * 5 + i) * 2, 8 + (i * 7 % 3) * 2); c.strokeStyle = EISEN; c.lineWidth = lw; c.stroke(); c.fillStyle = SCHAUM; c.fill(); }
    if (sch > .12) platzer(c, -112, 88, 13, 5); if (sch > .4) { platzer(c, 112, -30, 15, 8); platzer(c, 104, 92, 11, 2); } if (sch > .5) { c.save(); c.translate(-106, -22); c.rotate(-.5); for (const w of [0, 1.5]) { c.save(); c.rotate(w); c.fillStyle = '#F3D9A8'; c.strokeStyle = EISEN; c.lineWidth = lw * .6; c.beginPath(); c.roundRect(-22, -7, 44, 14, 6); c.fill(); c.stroke(); c.restore(); } c.restore(); } c.restore();
    // Riegel rechts, Tür mit Gesicht
    c.save(); c.translate(0, 26); const kx = Math.cos(o.tuer * 2.02), offen = o.tuer > .02 || o.weg; if (offen) trommelloch(c, s, o, t, lw);
    c.fillStyle = '#5F7F8C'; c.strokeStyle = EISEN; c.lineWidth = lw; c.beginPath(); c.roundRect(82, -17, 30, 34, 7); c.fill(); c.stroke(); ell(c, 98, 0, 7, 7, offen ? TUERKIS : PINK);
    if (!o.weg) { c.translate(-84, 0); if (offen) c.rotate(-.05 - sch * .1); c.scale(Math.abs(kx) < .07 ? .07 : kx, 1); c.translate(84, 0); if (kx < 0) ell(c, 14, 0, 88, 88, EISEN); c.save(); if (d < 0) c.scale(-1, 1); tuerblatt(c, s, o, t, lw); c.restore(); }
    if (!offen) { c.fillStyle = '#EAF6F4'; c.strokeStyle = EISEN; c.lineWidth = lw; c.beginPath(); c.roundRect(72, -10, 34, 20, 6); c.fill(); c.stroke(); } c.restore();
  }
  c.restore();
  // Deckplatte mit Handtuchturban
  fertig(c, 'deck', -149, -172, 298, 76, s / 100, c => { c.lineCap = c.lineJoin = 'round'; c.fillStyle = verlauf(c, -90, -160, 90, -108, '#FFFFFF', '#FFF4D8', '#D8C08A'); c.fill(DECK()); c.strokeStyle = EISEN; c.lineWidth = lw; c.stroke(DECK()); c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.moveTo(-112, -146); c.lineTo(-78, -146); c.stroke(); });
  turban(c, s, lw, o.turban, o.nach, fein); if (vorn) { schlauch(c, -1, o.arm, lw, welle); schlauch(c, 1, o.arm, lw, welle); }
  if (o.luken > 0) luken(c, q.tat === 7, o.luken, q.uhr, lw);
  if (q.tat === 3) { qualm(c, t); duselig(c, 0, -206, 74, t, 5, lw * .6); } else if (sch > .6 && q.tat !== 5 && q.tat !== 4) for (let i = 0; i < 2; i++) { const v = (t * .9 + i * .5) % 1; c.globalAlpha = (1 - v) * .6; ell(c, 118 + v * 22, -128 - v * 60, 10 + v * 16, 9 + v * 14, SCHAUM); c.globalAlpha = 1; }
}
function rueckseite(c, lw, sch) {
  c.fillStyle = '#B93E36'; c.strokeStyle = EISEN; c.lineWidth = lw; c.beginPath(); c.roundRect(-92, -40, 184, 134, 16); c.fill(); c.stroke(); ell(c, 0, 26, 52, 52, '#7E2530'); c.beginPath(); el(c, 0, 26, 52); c.stroke(); c.strokeStyle = '#E8705C'; c.lineWidth = 7; c.beginPath(); for (let i = 0; i < 5; i++) { const x = -32 + i * 16; c.moveTo(x, 6); c.lineTo(x, 46); } c.stroke();
  c.fillStyle = '#D9E8E8'; c.beginPath(); for (const [x, y] of [[-80, -28], [80, -28], [-80, 82], [80, 82]]) el(c, x, y, 6); c.fill(); for (const [x, f] of [[-60, TUERKIS], [60, PINK]]) { strich(c, EISEN, 22, x, -120, x, -66); strich(c, f, 12, x, -118, x, -68); } c.fillStyle = GELB; c.strokeStyle = EISEN; c.lineWidth = lw * .7; c.beginPath(); c.moveTo(0, -106); c.lineTo(22, -70); c.lineTo(-22, -70); c.closePath(); c.fill(); c.stroke(); strich(c, EISEN, 6, 0, -94, 0, -84); if (sch > .4) platzer(c, 104, 40, 14, 8);
}
/* Klappen rundherum zeigen, wohin gleich Socken fliegen: vier Winkel, bei acht auch die Ecken */
function luken(c, acht, k, uhr, lw) {
  const an = uhr % 12 > 5 || uhr > 48, m = () => { c.moveTo(-15, -28); c.lineTo(13, 0); c.lineTo(-15, 28); }; for (let i = 0; i < (acht ? 8 : 4); i++) { const a = acht ? i * Math.PI / 4 : i * Math.PI / 2, e = acht && i % 2, r = (e ? 176 : i === (acht ? 6 : 3) ? 178 : 152) + k * 16 + (uhr < 60 ? Math.sin(uhr * .5) * 5 : 10); c.save(); c.translate(Math.cos(a) * r, Math.sin(a) * r - 2); c.rotate(a); c.globalAlpha = k; c.lineCap = c.lineJoin = 'round'; c.beginPath(); m(); c.strokeStyle = EISEN; c.lineWidth = 19 + lw; c.stroke(); neon(c, m, an ? GELB : KORALLE, 13); c.restore(); }
}
function qualm(c, t) { for (let i = 0; i < 4; i++) { const v = (t * .55 + i * .25) % 1; c.globalAlpha = (1 - v) * .75; ell(c, 26 + Math.sin(i * 3 + t) * 26 + v * 20, -4 - v * 150, 16 + v * 26, 14 + v * 22, i % 2 ? '#8CA0A8' : '#5E727C'); } c.globalAlpha = 1; }
function schaumberg(c, u, t, lw) {                       // beim Abtritt: der Schaum steigt, begräbt sie und fällt zusammen
  const h = auf(u, .1, .5) * (1 - auf(u, .72, 1) * .75), b = .55 + auf(u, .1, .55) * .55; if (h <= .02) return; const f = .4 + h * .6, g = Math.min(1, h * 1.3), W = i => Math.sin(t * 5 + i * 2) * 4; c.save(); c.translate(0, 134);
  const huelle = (plus, dx, dy) => { c.beginPath(); for (let i = 0; i < 13; i++) { const a = i / 12 * Math.PI; el(c, -Math.cos(a) * 124 * b + dx, -Math.sin(a) * 172 * h + dy, (36 + zuf(i, 5) * 22 + W(i)) * f + plus); } for (let i = 0; i < 6; i++) el(c, (i - 2.5) * 44 * b + dx, 4 + dy, (30 + zuf(i, 7) * 10 + W(i + 9)) * f + plus); c.moveTo(-124 * b + dx, dy); c.lineTo(-100 * b + dx, -120 * g + dy); c.lineTo(dx, -165 * g + dy); c.lineTo(100 * b + dx, -120 * g + dy); c.lineTo(124 * b + dx, dy); c.closePath(); };
  huelle(lw, 0, 0); c.fillStyle = EISEN; c.fill(); huelle(0, 0, 0); c.fillStyle = '#A9E3E4'; c.fill(); c.save(); c.clip(); huelle(-7, -11, -13); c.fillStyle = SCHAUM; c.fill(); c.restore();
  c.lineWidth = 7; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = ((i % 3) - 1) * 74 * b + (zuf(i, 21) - .5) * 26, y = -24 - ((i / 3) | 0) * 58 * h - zuf(i, 22) * 14, r = (13 + zuf(i, 23) * 12) * f; c.strokeStyle = '#8FD9DC'; c.beginPath(); c.arc(x, y, r, .2, 2.4); c.stroke(); } for (let i = 0; i < 5; i++) { const v = (t * .5 + i / 5) % 1, x = (i - 2) * 58 * b + Math.sin(t * 3 + i) * 8, y = -150 * h - v * 110, r = 8 + i % 3 * 5; c.strokeStyle = EISEN; c.lineWidth = lw * .7; c.fillStyle = 'rgba(214,250,250,.75)'; c.beginPath(); el(c, x, y, r * (1 - v * .4)); c.stroke(); c.fill(); }
  c.restore();
}
function boss(c, cx, cy, s, q, t) {
  c.save(); c.translate(cx, cy); const k = s / 100 * q.gross / 3; c.scale(k, k);
  if (q.tat === 5) {
    const u = kl(q.uhr / 132), lw = Math.max(5, 150 / s); if (u > .88) c.globalAlpha = (1 - u) / .12; c.save(); if (u < .8) trude(c, s, q, t); c.restore(); schaumberg(c, u, t, lw);
    if (u > .38 && u < .9) { const v = (u - .38) / .52; c.save(); c.translate(-90 - v * 120, -60 - Math.sin(v * Math.PI * .9) * 210 + v * 150); c.rotate(-v * 9); c.scale(.6, .6 * (.35 + .65 * Math.abs(Math.cos(v * 12)))); ell(c, 0, 0, 92, 92, EISEN); ell(c, 0, 0, 84, 84, '#C6D8DA'); ell(c, 0, 0, 62, 62, '#15607A'); c.strokeStyle = '#EAFBFF'; c.lineWidth = 6; c.stroke(RISS()); c.stroke(RISS2()); c.restore(); }
    c.restore(); return;
  }
  c.save(); trude(c, s, q, t); c.restore();
  if (q.immun > 0 && q.immun <= 30 && q.tat !== 10 && q.tat !== 3 && q.tat !== 9) {   // abgeprallt: Funken an der geschlossenen Tür, den Schirm malt die Bühne
    const v = 1 - q.immun / 30; c.globalAlpha = 1 - v; c.strokeStyle = GELB; c.lineCap = 'round'; c.lineWidth = 9; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .2, r = 104 + v * 60, R = r + 26 * (1 - v); c.moveTo(Math.cos(a) * r, 26 + Math.sin(a) * r); c.lineTo(Math.cos(a) * R, 26 + Math.sin(a) * R); } c.stroke(); c.globalAlpha = 1;
  }
  c.restore();
}
/* Schatten und der Sog in den drei Reihen und Spalten vor ihr */
function boden(c, cx, cy, s, q, t) {
  c.save(); c.translate(cx, cy); c.scale(s / 100, s / 100); const o = q.tat === 5 ? LAGE : lage(q, t), h = kl(-o.y / 520); c.globalAlpha = 1 - h * .5; ell(c, 8, 132, 150 * (1 - h * .4), 34 * (1 - h * .4), 'rgba(3,14,24,.5)'); c.globalAlpha = 1;
  if (o.sog > 0) { c.lineCap = c.lineJoin = 'round'; for (let r = 0; r < 4; r++) { const weit = Math.min(500, r === 2 ? q.x * 100 : r === 3 ? q.y * 100 : 500); c.save(); c.rotate(r * Math.PI / 2); for (let b = -1; b < 2; b++) for (let i = 0; i < 4; i++) { const v = (t * 1.5 + i / 4 + (b & 1) * .12) % 1, x = 160 + (weit - 160) * (1 - v); if (weit < 230) continue; c.globalAlpha = Math.sin(v * Math.PI) * o.sog * .9; c.strokeStyle = i % 2 ? SCHAUM : TUERKIS; c.lineWidth = 9; c.beginPath(); c.moveTo(x + 24, b * 100 - 19); c.lineTo(x, b * 100); c.lineTo(x + 24, b * 100 + 19); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(x + 34, b * 100); c.lineTo(x + 78, b * 100 + Math.sin(t * 9 + i) * 6); c.stroke(); } c.restore(); } }
  c.restore();
}

/* ---------- Geschosse und Zonen ---------- */
function geschoss(c, typ, cx, cy, s, q, t) {             // nasser Sockenknäuel, dreht sich und spritzt
  const lw = Math.max(4.4, 140 / s), a = t * 13 + (q.id || 0), [f1, f2] = [[SCHAUM, KORALLE], [GELB, LILA], [TUERKIS, '#fff']][typ] || [SCHAUM, KORALLE]; c.save(); c.translate(cx, cy); c.scale(s / 100, s / 100); c.rotate(a); c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = 'rgba(214,255,248,.85)'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i < 3; i++) { const w = i / 3 * TAU; c.moveTo(Math.cos(w) * 46, Math.sin(w) * 46); c.arc(0, 0, 46, w, w + .75); } c.stroke();
  ell(c, 0, 0, 32 + lw, 32 + lw, EISEN); ell(c, 0, 0, 32, 32, f1); c.strokeStyle = f2; c.lineWidth = 8.5; c.beginPath(); for (let k = 0; k <= 22; k++) { const w = k / 22 * TAU * 1.75, r = 3 + k / 22 * 27; c.lineTo(Math.cos(w) * r, Math.sin(w) * r); } c.stroke();
  c.beginPath(); c.moveTo(22, -20); c.lineTo(50, -28); c.lineTo(53, -6); c.lineTo(30, -2); c.closePath(); c.strokeStyle = EISEN; c.lineWidth = lw * 1.8; c.stroke(); c.fillStyle = f2; c.fill(); c.restore();
}
/* Kochwäsche: das Feld heizt sich auf, dann kocht es über. Rahmen und schrumpfende Blende malt die Bühne. */
function zone(c, x, y, s, art, u, heiss, t) {
  c.save(); c.translate(x + s / 2, y + s / 2); c.scale(s / 100, s / 100); c.lineCap = c.lineJoin = 'round'; const fein = s >= 34;
  if (!heiss) {
    c.globalAlpha = .28 + u * .42; c.fillStyle = '#E0562F'; c.fillRect(-50, -50, 100, 100); c.fillStyle = '#FFB03A'; c.globalAlpha = u * .45; c.beginPath(); el(c, 0, 0, 20 + u * 34); c.fill(); c.globalAlpha = 1;
    c.fillStyle = SCHAUM; c.beginPath(); const n = fein ? 7 : 5; for (let i = 0; i < n; i++) { const v = (t * (1 + u * 1.6) + i / n) % 1; el(c, ((i * 3 % n + .5) / n - .5) * 84, 40 - v * 76, (4 + u * 6) * Math.sin(v * Math.PI)); } c.fill();
  } else {
    const p = t * 9; c.fillStyle = '#C43B22'; c.fillRect(-50, -50, 100, 100); c.fillStyle = '#FFB03A'; c.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; el(c, Math.cos(a) * 30, Math.sin(a) * 30, 15 + Math.sin(p + i * 2.1) * 3); } el(c, 0, 0, 34); c.fill();
    c.fillStyle = SCHAUM; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .4; el(c, Math.cos(a) * 21, Math.sin(a) * 21, 12 + Math.sin(p * 1.2 + i * 1.7) * 3); } el(c, 0, 0, 18); c.fill(); c.fillStyle = KORALLE; c.beginPath(); for (let i = 0; i < 4; i++) { const v = (t * 2.6 + i / 4) % 1; el(c, (i - 1.5) * 15, 26 - v * 54, 8 * Math.sin(v * Math.PI)); } c.fill();
  }
  c.restore();
}

/* ---------- Ansichtskarte ---------- */
function portraet(c, B, H, t) {
  const e = Math.min(B / 1.5, H), m = B / 2, by = H * .8; c.save(); c.beginPath(); c.rect(0, 0, B, H); c.clip(); c.fillStyle = verlauf(c, 0, 0, 0, H, '#0E4A60', '#0B3348', '#071827'); c.fillRect(0, 0, B, H);
  c.save(); c.translate(m, H * .44); c.fillStyle = 'rgba(255,79,163,.16)'; c.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * .05; c.moveTo(0, 0); c.arc(0, 0, B, a, a + TAU / 28); } c.fill(); c.restore();
  c.fillStyle = '#2B6570'; c.fillRect(0, by - e * .1, B, H); c.strokeStyle = 'rgba(8,38,52,.45)'; c.lineWidth = e * .008; c.beginPath(); for (let i = -9; i < 10; i++) { c.moveTo(m + i * e * .12, by - e * .1); c.lineTo(m + i * e * .3, H); } for (let i = 1; i < 4; i++) { const y = by - e * .1 + i * i * e * .035; c.moveTo(0, y); c.lineTo(B, y); } c.stroke();
  const q = e * .21; for (const l of [-1, 1]) for (let i = 0; i < 4; i++) W.fest(c, m + l * (e * .56 + i * q) - q / 2, by - e * .1 - q, q, 0, 0, [.1, .5, .9, .3][i]); W.sockenschild(c, m + Math.min(e * .6, B * .39), H * .24, e * .12);
  W.weich(c, m - e * .74, by - e * .07, e * .26, 0, 0, .3); W.weich(c, m + e * .5, by - e * .02, e * .26, 0, 0, .7);
  ell(c, m, by + e * .015, e * .4, e * .06, 'rgba(3,14,24,.55)'); c.save(); c.translate(m, by - e * .3); c.scale(e * .00222, e * .00222); trude(c, e * .222, { id: 1, r: 3, tat: 4, uhr: 122, hp: 8, max: 8, gross: 3, immun: 0 }, t % 60 + .01); c.restore();
  [[-.62, .2, 0, 1], [.36, .13, 1, 2], [-.36, .1, 2, 3]].forEach(([x, y, a, i]) => geschoss(c, a, m + x * e + Math.sin(t + i) * e * .01, H * y + Math.cos(t * 1.3 + i) * e * .015, e * .15, { id: i }, t * .12));
  c.strokeStyle = SCHAUM; c.lineWidth = e * .007; c.beginPath(); for (let i = 0; i < 9; i++) { const y = 1.05 - (zuf(i, 3) + t * (.05 + zuf(i, 2) * .05)) % 1.1; el(c, zuf(i, 1) * B, y * H, e * (.008 + zuf(i, 4) * .016)); } c.stroke(); c.restore();
}
export default { viech, boss, boden, schatten: false, geschoss, zone, portraet };
