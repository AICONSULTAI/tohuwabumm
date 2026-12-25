/* Waschsalon Tiefsee. Material: Emaille und Neon unter Wasser – glänzende Tafeln mit dunkler Eisenkante und Rostplatzern,
   Neonröhren aus geschichteten Strichen (kein shadowBlur), Lichtnetze am Boden. Gezeichnet wird in Hundertstel-Feldern. */
import { hut } from '../huete.js';
import { FARBEN } from '../konfig.js';

const TAU = Math.PI * 2;
const EISEN = '#0B2230', TIEF = '#071827', PINK = '#FF4FA3', TUERKIS = '#63F2E4', GELB = '#FFE16A', SCHAUM = '#F4FFFC', ROST = '#A9532F', KORALLE = '#F2674F';
const zuf = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + 4.7) * 43758.5453; return v - Math.floor(v); };
const glatt = u => u * u * (3 - 2 * u), kl = (v, a, b) => v < a ? a : v > b ? b : v;
const pfad = d => { let p; return () => p || (p = new Path2D(d)); };
const el = (c, x, y, a, b = a, w = 0) => { c.moveTo(x + a * Math.cos(w), y + a * Math.sin(w)); c.ellipse(x, y, a, b, w, 0, TAU); };
const ell = (c, x, y, a, b, farbe, w = 0) => { c.fillStyle = farbe; c.beginPath(); el(c, x, y, a, b, w); c.fill(); };
const verlauf = (c, x0, y0, x1, y1, ...f) => { const g = c.createLinearGradient(x0, y0, x1, y1); f.forEach((k, i) => g.addColorStop(i / (f.length - 1), k)); return g; };

/* Neonröhre: Schein in Schichten, dann Röhre, dann weißer Faden. mal() legt den Pfad an. b = Röhrenstärke */
function neon(c, mal, farbe, b, schein = 1) {
  c.save(); c.lineCap = c.lineJoin = 'round'; c.beginPath(); mal(c); c.strokeStyle = farbe;
  for (const [f, a] of [[9, .05], [6, .08], [3.6, .14], [2.1, .28]]) { c.globalAlpha = a * schein; c.lineWidth = b * f; c.stroke(); }
  c.globalAlpha = 1; c.lineWidth = b; c.stroke(); c.strokeStyle = '#fff'; c.globalAlpha = .85; c.lineWidth = b * .36; c.stroke(); c.restore();
}
/* Abgeplatzte Emaille: Rostkern in dunklem Eisen */
function platzer(c, x, y, r, saat) {
  for (const [f, k] of [[EISEN, 1], [ROST, .62]]) { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, q = r * k * (.6 + zuf(i, saat) * .7); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * .85); } c.closePath(); c.fill(); }
}

/* Ruhender Teil der Karte, je Größe einmal gemalt */
const gruende = new Map();
function hintergrund(c, B, H, mal) {
  B = Math.ceil(B); H = Math.ceil(H); const k = B + 'x' + H; let g = gruende.get(k);
  if (!g) { if (gruende.size > 3) gruende.clear(); g = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(B, H) : Object.assign(document.createElement('canvas'), { width: B, height: H }); mal(g.getContext('2d')); gruende.set(k, g); }
  c.drawImage(g, 0, 0);
}

/* ---------- Waschmaschine ---------- */
const FRONT = pfad('M4 18 L96 18 L96 90 Q96 96 90 96 L10 96 Q4 96 4 90 Z'), DECKPLATTE = pfad('M10 -13 L90 -13 Q93 -13 94 -10 L98 14 Q99 20 93 20 L7 20 Q1 20 2 14 L6 -10 Q7 -13 10 -13 Z');
const FISCH = pfad('M-17 0 Q-6 -13 8 -8 Q14 -5 16 0 Q14 6 8 8 Q-6 13 -17 0 Z M-14 0 L-25 -9 Q-21 0 -25 9 Z');
const SOCKE = pfad('M-7 -17 L6 -17 L6 1 Q7 5 13 8 Q18 12 14 17 Q10 20 3 16 Q-8 11 -8 3 Z');

function ringelsocke(c, a, b, lw, mitRand = true) {      // Socke um den Ursprung, etwa 26 × 36
  c.fillStyle = a; c.fill(SOCKE()); c.save(); c.clip(SOCKE()); c.fillStyle = b; c.beginPath(); for (const y of [-12, -3, 6, 15]) c.rect(-12, y, 30, 4.6); c.fill(); c.restore();
  if (mitRand) { c.strokeStyle = EISEN; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(SOCKE()); }
}
function maschine(c, x, y, s, z) {
  const fein = s >= 34, lw = Math.max(3, 118 / s), art = Math.floor(z * 2.999), ton = zuf(z * 31, 2);
  c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.lineJoin = 'round';
  c.fillStyle = verlauf(c, 0, 18, 30, 96, '#A9CBC4', '#7FA9A8', '#4F7C82'); c.fill(FRONT());
  c.fillStyle = verlauf(c, 0, -13, 60, 20, '#E2F3E9', '#B9D8CE', '#93BAB4'); c.fill(DECKPLATTE());
  c.fillStyle = '#15394A'; c.fillRect(6, 87, 88, 8);
  c.strokeStyle = EISEN; c.lineWidth = lw; c.stroke(FRONT()); c.stroke(DECKPLATTE());
  if (fein) {                                          // Blende, Drehknopf, Lämpchen, Glanz
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(12, -8); c.lineTo(58, -8); c.moveTo(9, 24); c.lineTo(9, 60); c.stroke();
    c.fillStyle = '#15394A'; c.beginPath(); c.roundRect(12, 3, 26, 9, 3); c.fill(); ell(c, 82, 5, 6.5, 5.2, EISEN); ell(c, 81.4, 4, 4.6, 3.6, KORALLE);
    ell(c, 18, 7.5, 2, 2, [TUERKIS, GELB, PINK][art]); ell(c, 25, 7.5, 2, 2, '#3E6C78');
    if (ton > .3) platzer(c, ton > .65 ? 11 : 89, 82 - ton * 6, 5.4, z * 40); if (ton < .6) platzer(c, 56 + ton * 40, 14.5, 4.6, z * 17); if (ton > .8) platzer(c, 90, 27, 4, z * 9);
  }
  const mx = 50, my = 55;                              // Bullauge
  ell(c, mx, my, 34, 33, EISEN); c.fillStyle = verlauf(c, 25, 25, 75, 88, '#F2FBF7', '#7E9FA6', '#C9DDDB'); c.beginPath(); el(c, mx, my, 31, 30); c.fill(); ell(c, mx, my, 25.5, 24.5, EISEN);
  c.save(); c.beginPath(); el(c, mx, my, 24, 23); c.clip();
  c.fillStyle = ['#0F4A66', '#0E5A63', '#3A2B66'][art]; c.fillRect(20, 25, 60, 60);
  c.fillStyle = ['#1F7C97', '#1C8E90', '#6B4AA0'][art]; c.beginPath(); c.moveTo(20, 60); c.quadraticCurveTo(35, 48 + ton * 6, 50, 58); c.quadraticCurveTo(64, 67, 80, 54); c.lineTo(80, 90); c.lineTo(20, 90); c.fill();
  if (art === 0) { c.translate(mx - 2, my + 2); c.rotate(-.5 + ton); c.scale(1.05, 1.05); ringelsocke(c, SCHAUM, KORALLE, 3); }
  else if (art === 1) { c.translate(mx + 1, my + 3); if (ton > .5) c.scale(-1, 1); c.rotate(-.15); c.fillStyle = '#FF9A3D'; c.fill(FISCH()); c.strokeStyle = EISEN; c.lineWidth = 3; c.stroke(FISCH()); ell(c, 7, -2, 4.2, 4.4, '#fff'); ell(c, 8.2, -1.4, 2.1, 2.4, EISEN); if (fein) { c.lineWidth = 1.8; c.beginPath(); c.moveTo(-2, -6); c.quadraticCurveTo(2, 0, -2, 6); c.stroke(); } }
  else { c.fillStyle = '#BFE9EE'; c.beginPath(); for (const [a, b, r] of [[33, 62, 9], [46, 68, 12], [61, 66, 11], [70, 60, 7], [40, 74, 11], [58, 76, 12]]) el(c, a, b, r); c.fill(); c.fillStyle = SCHAUM; c.beginPath(); for (const [a, b, r] of [[32, 60, 7], [45, 66, 10], [60, 64, 9], [69, 58, 5]]) el(c, a, b, r); c.fill(); c.strokeStyle = SCHAUM; c.lineWidth = 2; c.beginPath(); el(c, 42, 44, 4); el(c, 57, 40, 5.5); el(c, 53, 51, 2.6); c.stroke(); }
  c.restore();
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineCap = 'round'; c.lineWidth = 4.5; c.beginPath(); c.arc(mx, my, 18.5, 3.5, 4.5); c.stroke();
  if (fein) { c.fillStyle = EISEN; c.beginPath(); c.roundRect(77, 49, 8, 14, 3); c.fill(); c.fillStyle = '#DCEBE8'; c.beginPath(); c.roundRect(78.5, 50.5, 4, 10, 2); c.fill(); }
  c.restore();
}

/* ---------- Wäscheberg ---------- */
const STOFF = [['#C98A9D', '#9A5C74'], ['#D2AA66', '#A07839'], ['#9B8EC4', '#6A5C94'], ['#D9D0BC', '#A3998A']];
/* Breit und flach gestapelt: ein aufrechter Haufen sähe auf dem Handy aus wie eine Figur */
const LAGEN = [
  pfad('M3 95 Q-3 78 9 69 Q30 60 52 64 Q78 58 91 69 Q102 80 97 95 Q84 99 72 94 Q58 99 44 95 Q28 99 16 95 Z'),
  pfad('M7 74 Q-1 56 13 47 Q34 38 56 42 Q80 36 91 49 Q100 61 91 73 Q80 80 70 72 Q58 81 46 74 Q32 81 22 74 Q14 80 7 74 Z'),
  pfad('M12 53 Q5 37 19 28 Q40 19 61 23 Q80 18 88 32 Q94 45 85 53 Q74 60 63 52 Q50 60 38 53 Q24 60 12 53 Z'),
  pfad('M17 34 Q9 20 25 11 Q42 1 58 4 Q72 -3 86 7 L80 13 Q88 22 80 32 Q70 38 60 31 Q48 40 37 33 Q26 41 17 34 Z')];
const STREIFEN = pfad('M0 88 Q28 82 52 87 Q78 81 100 88 M0 78 Q28 71 52 76 Q78 70 100 78'), RINGEL = pfad('M14 28 Q46 17 86 25 M20 18 Q50 6 86 15');
const NAEHTE = pfad('M10 42 Q40 30 90 40'), FALTEN = pfad('M24 52 Q30 60 28 70 M64 46 Q60 56 66 66 M30 28 Q26 38 32 46 M70 26 Q76 36 70 46 M40 68 Q36 80 42 90');
function berg(c, s, z, u = 0) {                          // u > 0: fliegt auseinander
  const fein = s >= 34, lw = Math.max(3, 118 / s), v = Math.floor(z * 3.999), l = z * 4 % 1 > .5 ? 1 : -1, bunt = [KORALLE, '#2F9C93', '#7A56C2', KORALLE][v];
  const teil = (i, mx, my, w, extra) => {
    const f = STOFF[(i * 3 + v) % 4], p = LAGEN[i]();
    c.save(); if (u) { c.translate(mx + Math.cos(w) * u * 48, my + Math.sin(w) * u * 42 - Math.sin(u * Math.PI) * 10); c.rotate((i % 2 ? 1 : -1) * u * (1.1 + i * .3)); c.scale((1 - u * .35) * (1 - u * .3), (1 - u * .35) * (1 + u * .25 * Math.sin(u * 20 + i))); c.translate(-mx, -my); } else { c.translate(50, my); c.rotate((zuf(i, z * 9) - .5) * .12); c.translate(-50 + (i ? (zuf(i, z * 5) - .5) * 6 : 0), -my); }
    c.strokeStyle = EISEN; c.lineWidth = lw * 1.7; c.stroke(p); c.fillStyle = fein && !u ? verlauf(c, 15, my - 22, 85, my + 18, f[0], f[0], f[1]) : f[0]; c.fill(p); if (extra) { c.save(); c.clip(p); extra(f); c.restore(); } c.restore();
  };
  c.lineJoin = c.lineCap = 'round'; c.save(); if (l > 0) { c.translate(100, 0); c.scale(-1, 1); }
  teil(0, 50, 80, 2.2, f => { c.strokeStyle = f[1]; c.lineWidth = 4; c.stroke(STREIFEN()); });
  teil(1, 50, 60, .3, f => { if (!fein) return; c.fillStyle = 'rgba(255,255,255,.38)'; c.beginPath(); for (let j = 0; j < 6; j++) for (let i = 0; i < 10; i++) el(c, i * 11 + (j % 2) * 5.5, 40 + j * 8, 2.1); c.fill(); });
  teil(2, 50, 40, 3.6, f => { if (!fein) return; c.strokeStyle = f[1]; c.lineWidth = 2.4; c.setLineDash([4, 3.4]); c.stroke(NAEHTE()); c.setLineDash([]); });
  if (fein && !u) { c.strokeStyle = 'rgba(11,34,48,.3)'; c.lineWidth = 2; c.stroke(FALTEN()); }
  teil(3, 50, 19, 5, f => { c.strokeStyle = f[1]; c.lineWidth = 4.4; c.stroke(RINGEL()); if (fein) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(22, 21); c.quadraticCurveTo(28, 12, 42, 9); c.stroke(); } });
  c.translate(33, 44 - u * 50); c.rotate(.3 - u * 5); c.scale(-1.4, 1.4); ringelsocke(c, SCHAUM, bunt, lw * .75); c.restore();
}

/* ---------- Krake ---------- */
const KOPF = pfad('M-25 -6 C-31 -18 -39 -30 -37 -46 C-35 -66 -18 -75 0 -75 C18 -75 35 -66 37 -46 C39 -30 31 -18 25 -6 Q14 4 0 4 Q-14 4 -25 -6 Z');
const KOPFS = pfad('M-17 -4 C-30 -14 -46 -26 -45 -46 C-43 -66 -24 -75 -6 -74 C16 -73 30 -58 31 -40 C32 -26 30 -14 24 -5 Q14 5 2 4 Q-10 4 -17 -4 Z');
const GLANZ = pfad('M-27 -46 C-27 -60 -17 -68 -6 -69 Q-12 -62 -17 -54 Q-20 -46 -21 -37 Q-27 -38 -27 -46 Z');
const SCHATTEN = pfad('M37 -46 C39 -30 31 -18 25 -6 Q14 4 0 4 Q-12 4 -22 -3 Q8 0 19 -16 Q30 -32 26 -62 Q36 -56 37 -46 Z');
const RUESSEL = pfad('M22 -20 Q32 -21 39 -25 Q45 -25 45 -17 Q45 -9 39 -10 Q31 -8 22 -7 Z');
const P = [];                                           // Zwischenspeicher für Armpunkte, damit im Bildtakt nichts anfällt
for (let i = 0; i < 40; i++) P.push(0);
const N = 6;
/* Ein Fangarm als sich verjüngende Fläche entlang einer Kurve. Legt nur den Pfad an. von/bis: Abschnitt 0..1 */
function arm(c, a, dicke, spitze, von = 0, bis = 1) {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = a;
  for (let i = 0; i <= N; i++) {
    const u = von + (bis - von) * i / N, v = 1 - u, A = v * v * v, B = 3 * v * v * u, C = 3 * v * u * u, D = u * u * u;
    const x = A * x0 + B * x1 + C * x2 + D * x3, y = A * y0 + B * y1 + C * y2 + D * y3, tx = v * v * (x1 - x0) + 2 * v * u * (x2 - x1) + u * u * (x3 - x2), ty = v * v * (y1 - y0) + 2 * v * u * (y2 - y1) + u * u * (y3 - y2), l = Math.hypot(tx, ty) || 1, w = dicke + (spitze - dicke) * u;
    P[i * 4] = x - ty / l * w; P[i * 4 + 1] = y + tx / l * w; P[i * 4 + 2] = x + ty / l * w; P[i * 4 + 3] = y - tx / l * w;
  }
  c.moveTo(P[0], P[1]); for (let i = 1; i <= N; i++) c.lineTo(P[i * 4], P[i * 4 + 1]);
  const ex = (P[N * 4] + P[N * 4 + 2]) / 2, ey = (P[N * 4 + 1] + P[N * 4 + 3]) / 2, r = dicke + (spitze - dicke) * bis, w0 = Math.atan2(P[N * 4 + 1] - ey, P[N * 4] - ex);
  c.arc(ex, ey, r, w0, w0 - Math.PI, true); for (let i = N; i >= 0; i--) c.lineTo(P[i * 4 + 2], P[i * 4 + 3]); c.closePath();
}
const punkt = (a, u) => { const v = 1 - u; return [v * v * v * a[0] + 3 * v * v * u * a[2] + 3 * v * u * u * a[4] + u * u * u * a[6], v * v * v * a[1] + 3 * v * v * u * a[3] + 3 * v * u * u * a[5] + u * u * u * a[7]]; };

function krake(c, s, f) {
  const { farbe, stimmung, t, z, blick } = f, fein = s >= 34, lw = Math.max(2.8, 118 / s), jubel = stimmung === 'jubel', angst = stimmung === 'angst', raus = stimmung === 'raus';
  const seite = blick === 2 || blick === 4, hinten = blick === 1, g = f.gang >= 0 && !raus ? f.gang * TAU : -1, hell = farbe.hell, voll = farbe.voll, tief = farbe.dunkel;
  const eile = angst ? 26 : g < 0 ? 2.6 : 0, wu = i => g < 0 ? Math.sin(t * eile + i * 1.7 + z * 6) * (angst ? 1.6 : 3) : Math.sin(g + i * 2.1) * 6, heb = i => g < 0 ? 0 : Math.max(0, Math.cos(g + i * 2.1)) * 7;
  // vier hintere, vier vordere Arme; der letzte vordere trägt die Socke
  const sockig = seite || f.winkt || z <= .5 ? 4 : 7, arme = [], lage = seite ? [-40, -22, 6, 26, -30, -8, 14, 36] : [-42, -20, 20, 42, -32, -11, 11, 33];
  for (let i = 0; i < 8; i++) {
    const vorn = i > 3, bx = (seite ? -2 : 0) + lage[i] * .46, l = Math.sign(lage[i]) || 1;
    let x = lage[i] * (angst ? .72 : 1) + wu(i), y = (vorn ? 34 : 25) - heb(i), k = 9;
    if (jubel && (i === 0 || i === 3 || i === 4 || i === 7)) { x = l * (i < 4 ? 45 : 41) + Math.sin(t * 13 + i) * 4; y = (i < 4 ? -52 : -16) + Math.cos(t * 13 + i) * 4; arme.push([bx, -4, l * 34, 18, l * (i < 4 ? 52 : 50), i < 4 ? -18 : 14, x, y]); continue; }
    if (f.winkt && i === 7) { arme.push([bx, -4, 34, 20, 56, -2, 44 + Math.sin(t * 7) * 5, -26 + Math.cos(t * 7) * 2]); continue; }
    if (raus) { x *= 1.05; y -= 4; }
    if (i === sockig) { arme.push([bx, -6, bx + (x - bx) * .2, 16, x - l * 14, y - 1, x + l * 5, y - 5]); continue; }   // Sockenarm liegt flacher, sonst knickt der Strumpf
    arme.push([bx, -6, bx + (x - bx) * .2, 14, x - l * 5, y + 9, x + l * 3, y - k]);
  }
  c.lineJoin = c.lineCap = 'round';
  const kopf = seite ? KOPFS() : KOPF();
  // heller Wassersaum, damit sich auch Kohle und Minze vom Petrol lösen
  c.strokeStyle = '#A9E3DE'; c.lineWidth = 13 + lw * 2 + 3; c.beginPath(); for (const a of arme) { c.moveTo(a[0], a[1]); c.bezierCurveTo(a[2], a[3], a[4], a[5], a[6], a[7]); } c.stroke(); c.lineWidth = lw + 5; c.stroke(kopf);
  // hintere Arme
  c.beginPath(); for (let i = 0; i < 4; i++) arm(c, arme[i], 7, 3.4); c.strokeStyle = EISEN; c.lineWidth = lw * 2; c.stroke(); c.fillStyle = voll; c.fill(); c.fillStyle = tief; c.globalAlpha = .45; c.fill(); c.globalAlpha = 1;
  // Kopf
  const maleKopf = () => {
    c.fillStyle = voll; c.fill(kopf);
    if (!seite) { c.fillStyle = tief; c.globalAlpha = .3; c.fill(SCHATTEN()); c.globalAlpha = 1; }
    c.fillStyle = hell; c.globalAlpha = .85; c.beginPath(); if (hinten) { el(c, 13, -58, 6, 5); el(c, 22, -44, 4.4, 5); el(c, 8, -46, 3.4, 3); } else if (seite) { el(c, -30, -40, 5, 6.4); el(c, -20, -28, 3.4, 4); el(c, -33, -53, 3, 3.4); } else { el(c, 15, -62, 5.4, 4); el(c, 25, -53, 3.4, 4.4); el(c, 5, -66, 2.6, 2); } c.fill(); c.globalAlpha = 1;
    c.fillStyle = '#fff'; c.globalAlpha = .78; c.fill(GLANZ()); c.globalAlpha = 1;
    c.strokeStyle = EISEN; c.lineWidth = lw; c.stroke(kopf);
  };
  if (seite && !jubel) { c.fillStyle = voll; c.strokeStyle = EISEN; c.lineWidth = lw; c.fill(RUESSEL()); c.stroke(RUESSEL()); }
  maleKopf();
  if (hinten) {                                         // Pflegeetikett im Nacken
    c.save(); c.translate(0, -24); c.rotate(.06); c.fillStyle = SCHAUM; c.strokeStyle = EISEN; c.lineWidth = lw * .7; c.beginPath(); c.roundRect(-11, -9, 22, 17, 1.5); c.fill(); c.stroke();
    if (fein) { c.lineWidth = 1.9; c.beginPath(); c.moveTo(-7, -4); c.lineTo(-5, 4); c.lineTo(5, 4); c.lineTo(7, -4); c.moveTo(-7, -3); c.quadraticCurveTo(-3.5, -6, 0, -3); c.quadraticCurveTo(3.5, 0, 7, -3); c.stroke(); } c.restore();
  } else augen(c, f, seite, lw, fein);
  // vordere Arme mit Saugnäpfen
  for (const i of [4, 7, 5, 6]) { c.beginPath(); arm(c, arme[i], 6.8, 3.4); c.strokeStyle = EISEN; c.lineWidth = lw * 1.7; c.stroke(); c.fillStyle = voll; c.fill(); }
  c.beginPath(); c.ellipse(seite ? 1 : 0, -7.5, 20, 7.5, 0, 0, TAU); c.fill();
  if (!hinten) { c.fillStyle = hell; c.beginPath(); for (let i = 4; i < 8; i++) for (let k = 0; k < (fein ? 4 : 2); k++) { const [x, y] = punkt(arme[i], fein ? .36 + k * .17 : .45 + k * .3); el(c, x, y, fein ? 2.7 - k * .3 : 3); } c.fill(); }
  // die eine Socke
  c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 7; i++) c.lineTo(...punkt(arme[sockig], .42 + i / 7 * .58)); c.strokeStyle = EISEN; c.lineWidth = 16 + lw * 1.8; c.stroke(); c.strokeStyle = SCHAUM; c.lineWidth = 16; c.stroke();
  c.lineCap = 'butt'; c.setLineDash([4.6, 4.6]); c.strokeStyle = farbe.id === 'tomate' || farbe.id === 'rosa' ? '#1D9C92' : KORALLE; c.stroke(); c.setLineDash([]); c.lineCap = 'round';
}
function augen(c, f, seite, lw, fein) {
  const { stimmung, t, z } = f, xs = seite ? [15] : [-13, 13], y = -27; c.strokeStyle = EISEN; c.lineCap = 'round';
  if (stimmung === 'jubel') { c.lineWidth = Math.max(4, lw * 1.1); c.beginPath(); for (const x of xs) { c.moveTo(x - 7, y + 3); c.quadraticCurveTo(x, y - 9, x + 7, y + 3); } c.stroke(); mund(c, seite ? 24 : 0, -13, 5.5, 4.6); return; }
  const angst = stimmung === 'angst', raus = stimmung === 'raus', zu = !angst && !raus && (t * .31 + z * 7) % 1 < .035, r = angst ? 12 : 9.6;
  if (zu) { c.lineWidth = Math.max(3.4, lw); c.beginPath(); for (const x of xs) { c.moveTo(x - 7, y); c.lineTo(x + 7, y); } c.stroke(); return; }
  c.fillStyle = '#fff'; c.beginPath(); for (const x of xs) el(c, x, y, r, r * 1.08); c.fill(); c.lineWidth = lw * .8; c.stroke();
  c.fillStyle = EISEN; c.beginPath();                    // Krakenaugen haben liegende Pupillen
  for (const x of xs) { const px = x + (seite ? 2.6 : 0); if (angst) el(c, px, y, 2.6, 2.6); else if (raus) { el(c, px, y, 5.5, 5.5); } else { c.moveTo(px - 6, y - 1.5); c.roundRect(px - 6.4, y - 3, 12.8, 8.4, 4); } } c.fill();
  if (raus) { c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.beginPath(); for (const x of xs) { c.moveTo(x + 3, y); c.arc(x, y, 3, 0, 4.6); } c.stroke(); }
  else if (!angst && fein) { c.fillStyle = '#fff'; c.beginPath(); for (const x of xs) el(c, x + (seite ? 0 : -2.6), y - .6, 2); c.fill(); }
  if (angst || raus) mund(c, seite ? 24 : 0, -12, 3.4, 4.6); else if (fein && !seite) { c.strokeStyle = EISEN; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-4, -14); c.quadraticCurveTo(0, -11, 4, -14); c.stroke(); }
}
function mund(c, x, y, a, b) { c.fillStyle = EISEN; c.beginPath(); el(c, x, y, a, b); c.fill(); }

/* ---------- Schaum ---------- */
/* Strahl aus Blasenlappen. Die Lappen bleiben im Feld, nur das Band läuft bis zur Kante – so schließen Nachbarn nahtlos an. */
function schaumkreuz(c, s, form, w, kern, lapp, t, ueber, vx = 0, vy = 0) {   // vx, vy: Lichtversatz nur für die Lappen
  const kante = .5 * s + ueber; c.beginPath(); el(c, vx, vy, kern * s);
  if (lapp) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3; el(c, vx + Math.cos(a) * kern * s * .82, vy + Math.sin(a) * kern * s * .82, s * lapp * (1 + .22 * Math.sin(i * 2.4 + t * 9))); }
  for (let r = 0; r < 4; r++) if (form >> r & 1) {
    const dx = [0, 1, 0, -1][r], dy = [-1, 0, 1, 0][r], q = w * s, L = (a, b) => c.lineTo(dx * a - dy * b, dy * a + dx * b);
    c.moveTo(dy * q, -dx * q); L(0, -q); L(kante, -q); L(kante, q); L(0, q); c.closePath();
    if (lapp) for (let i = 0; i < 6; i++) { const a = (.12 + (i >> 1) * .125) * s, b = (i & 1 ? 1 : -1) * w * s * (.84 + .1 * Math.sin(i * 3 + t * 11 + r)), R = Math.min(s * lapp * (.95 + .3 * Math.sin(i * 1.9 + r * 2.2 + t * 8)), kante - ueber - a); el(c, dx * a - dy * b + vx, dy * a + dx * b + vy, R); }
  }
}

/* ---------- Umgebung ---------- */
/* Einlinige Leuchtschrift, Buchstaben im Raster 4 × 6 */
const SCHRIFT = { W: [[0, 0, 1, 6, 2, 2, 3, 6, 4, 0]], A: [[0, 6, 2, 0, 4, 6], [.8, 4, 3.2, 4]], S: [[4, .8, 3, 0, 1, 0, 0, 1, 0, 2, 1, 3, 3, 3, 4, 4, 4, 5, 3, 6, 1, 6, 0, 5.2]], C: [[4, .8, 3, 0, 1, 0, 0, 1, 0, 5, 1, 6, 3, 6, 4, 5.2]], H: [[0, 0, 0, 6], [4, 0, 4, 6], [0, 3, 4, 3]], L: [[0, 0, 0, 6, 3.6, 6]], O: [[1, 0, 3, 0, 4, 1, 4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0]], N: [[0, 6, 0, 0, 4, 6, 4, 0]], T: [[0, 0, 4, 0], [2, 0, 2, 6]], I: [[2, 0, 2, 6]], E: [[4, 0, 0, 0, 0, 6, 4, 6], [0, 3, 3, 3]], F: [[4, 0, 0, 0, 0, 6], [0, 3, 3, 3]] };
function leuchtschrift(c, wort, x, y, h, farbe) {       // x = Mitte, y = Oberkante
  const e = h / 6, b = wort.length * 5.4 * e - 1.4 * e;
  neon(c, () => { [...wort].forEach((l, i) => { for (const z of SCHRIFT[l]) for (let k = 0; k < z.length; k += 2) c[k ? 'lineTo' : 'moveTo'](x - b / 2 + (i * 5.4 + z[k]) * e, y + z[k + 1] * e); }); }, farbe, h * .085);
}
function trommel(c, x, y, r, saat) {                    // großer Trockner
  const b = r * 1.24; c.save(); c.translate(x, y);
  c.fillStyle = verlauf(c, -b, -b, b, b, '#6FA0A6', '#3D6C7C', '#1F4657'); c.strokeStyle = EISEN; c.lineWidth = r * .07; c.beginPath(); c.roundRect(-b, -b * 1.12, b * 2, b * 2.24, r * .14); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(230,255,250,.55)'; c.lineWidth = r * .035; c.beginPath(); c.moveTo(-b * .86, b * .7); c.lineTo(-b * .86, -b * .98); c.lineTo(b * .5, -b * .98); c.stroke();
  ell(c, 0, r * .08, r, r, EISEN); c.fillStyle = verlauf(c, -r, -r, r, r, '#EFFBF6', '#7898A0', '#B9D0D0'); c.beginPath(); el(c, 0, r * .08, r * .94); c.fill(); ell(c, 0, r * .08, r * .76, r * .76, EISEN);
  c.save(); c.beginPath(); el(c, 0, r * .08, r * .72); c.clip(); const g = c.createRadialGradient(0, r * .1, r * .05, 0, r * .1, r * .8); g.addColorStop(0, '#FFB45E'); g.addColorStop(.5, '#B4492F'); g.addColorStop(1, '#3A1530'); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2.2);
  c.strokeStyle = 'rgba(40,10,30,.35)'; c.lineWidth = r * .05; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + saat; c.moveTo(0, r * .08); c.quadraticCurveTo(Math.cos(a) * r * .4, Math.sin(a) * r * .4, Math.cos(a + .6) * r * .8, r * .08 + Math.sin(a + .6) * r * .8); } c.stroke();
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + saat * 2; c.save(); c.translate(Math.cos(a) * r * .42, r * .1 + Math.sin(a) * r * .42); c.rotate(a * 1.7); c.scale(r / 62, r / 62); if (i % 2) ringelsocke(c, SCHAUM, [KORALLE, '#2F9C93'][i >> 1], 3); else { c.fillStyle = STOFF[i >> 1][0]; c.strokeStyle = EISEN; c.lineWidth = 3; c.beginPath(); c.moveTo(-14, -12); c.lineTo(-5, -14); c.quadraticCurveTo(0, -9, 5, -14); c.lineTo(14, -12); c.lineTo(18, -2); c.lineTo(10, 0); c.lineTo(10, 16); c.lineTo(-10, 16); c.lineTo(-10, 0); c.lineTo(-18, -2); c.closePath(); c.fill(); c.stroke(); } c.restore(); }
  c.restore(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineCap = 'round'; c.lineWidth = r * .08; c.beginPath(); c.arc(0, r * .08, r * .58, 3.5, 4.4); c.stroke();
  ell(c, b * .72, -b * .9, r * .1, r * .1, EISEN); ell(c, b * .72, -b * .9, r * .065, r * .065, GELB); c.restore();
}
function tang(c, x, y, h, farbe, saat) {
  c.fillStyle = farbe; c.beginPath(); for (let i = 0; i < 5; i++) { const x0 = x + (i - 2) * h * .11, hh = h * (.55 + zuf(i, saat) * .5), n = (zuf(i, saat + 3) - .5) * h * .35, b = h * .045; c.moveTo(x0 - b, y); c.bezierCurveTo(x0 - b + n, y - hh * .35, x0 - b - n, y - hh * .7, x0 + n * .5, y - hh); c.bezierCurveTo(x0 + b - n, y - hh * .7, x0 + b + n, y - hh * .35, x0 + b, y); } c.fill();
}
function leine(c, x0, y0, x1, y1, s, saat) {             // Wäscheleine mit lauter Einzelsocken
  const my = y0 + s * .55, p = u => [(1 - u) ** 2 * x0 + 2 * u * (1 - u) * (x0 + x1) / 2 + u * u * x1, (1 - u) ** 2 * y0 + 2 * u * (1 - u) * my + u * u * y1], n = Math.max(3, Math.round((x1 - x0) / s / .95));
  c.strokeStyle = '#7FB9BC'; c.lineWidth = s * .045; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, my, x1, y1); c.stroke();
  for (let i = 0; i < n; i++) {
    const [x, y] = p((i + .5) / n), q = zuf(i, saat); c.save(); c.translate(x, y + s * .38); c.rotate((q - .5) * .4); c.scale(s / 48, s / 48);
    if (q < .72) { if (q > .36) c.scale(-1, 1); ringelsocke(c, SCHAUM, [KORALLE, '#2F9C93', '#7A56C2', '#D69A2E', PINK][i % 5], 2.4); } else { c.fillStyle = STOFF[i % 4][0]; c.strokeStyle = EISEN; c.lineWidth = 2.4; c.beginPath(); c.roundRect(-14, -17, 28, 30, 2); c.fill(); c.stroke(); c.strokeStyle = STOFF[i % 4][1]; c.beginPath(); c.moveTo(-14, -9); c.lineTo(14, -9); c.moveTo(-14, 6); c.lineTo(14, 6); c.stroke(); }
    c.fillStyle = GELB; c.strokeStyle = EISEN; c.lineWidth = 1.6; c.beginPath(); c.roundRect(-3, -23, 5, 10, 1.5); c.fill(); c.stroke(); c.restore();
  }
}
/* Pflegezeichen als Emailleschild, art 0..3 */
function schild(c, x, y, b, art) {
  c.save(); c.translate(x, y); c.scale(b / 100, b / 100); c.lineJoin = c.lineCap = 'round';
  c.fillStyle = verlauf(c, -40, -45, 40, 45, '#F1FBF5', '#C4DFD6', '#8FB7B3'); c.strokeStyle = EISEN; c.lineWidth = 6; c.beginPath(); c.roundRect(-45, -45, 90, 90, 16); c.fill(); c.stroke();
  c.strokeStyle = '#1C5566'; c.lineWidth = 6.5; c.beginPath();
  if (art === 0) { c.moveTo(-29, -14); c.lineTo(-22, 24); c.lineTo(22, 24); c.lineTo(29, -14); c.moveTo(-28, -10); c.quadraticCurveTo(-14, -20, 0, -9); c.quadraticCurveTo(14, 2, 28, -10); }
  else if (art === 1) { c.rect(-25, -25, 50, 50); c.moveTo(17, 0); c.arc(0, 0, 17, 0, TAU); }
  else if (art === 2) { c.moveTo(-29, 20); c.quadraticCurveTo(-26, -6, 2, -8); c.lineTo(20, -8); c.lineTo(28, 20); c.closePath(); c.moveTo(-6, -22); c.lineTo(22, -22); c.lineTo(22, -9); }
  else { c.moveTo(0, -27); c.lineTo(28, 22); c.lineTo(-28, 22); c.closePath(); c.moveTo(-26, -24); c.lineTo(26, 28); c.moveTo(26, -24); c.lineTo(-26, 28); }
  c.stroke(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-36, -14); c.quadraticCurveTo(-36, -36, -14, -36); c.stroke(); platzer(c, 39, 34, 9, art); platzer(c, -40, 38, 6, art + 5); c.restore();
}

export default {
  id: 'waschsalon', schrift: '#F4FFFC',
  farben: { boden: '#2D6873', boden2: '#29616C', rand: '#1A4658', rand2: TIEF, akzent: PINK, licht: SCHAUM, tief: TIEF },
  flammenfarben: [SCHAUM, '#FF8CC6', PINK],

  boden(c, x, y, s, gx, gy, z) {
    const fein = s >= 34, n = 4, e = s / n, dunkel = (gx + gy) % 2;
    c.save(); c.beginPath(); c.rect(x, y, s + .6, s + .6); c.clip();
    c.fillStyle = dunkel ? '#29616C' : '#2F6B76'; c.fillRect(x, y, s + 1, s + 1);
    if (fein) for (let i = 0; i < n * n; i++) { const q = zuf(gx * 4 + i % n, gy * 4 + (i / n | 0)); if (q > .62) { c.fillStyle = q > .82 ? 'rgba(255,255,255,.035)' : 'rgba(5,30,45,.07)'; c.fillRect(x + (i % n) * e, y + (i / n | 0) * e, e, e); } }
    c.strokeStyle = 'rgba(8,38,52,.30)'; c.lineWidth = Math.max(1, s * .018); c.beginPath(); for (let i = 0; i < n; i++) { c.moveTo(x + i * e, y); c.lineTo(x + i * e, y + s); c.moveTo(x, y + i * e); c.lineTo(x + s, y + i * e); } c.stroke();
    // Lichtnetz: jede Zelle wirft einen weichen Kringel, der über Feldgrenzen weiterläuft
    c.lineJoin = 'round'; c.beginPath();
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
      const a = gx + i, b = gy + j, mx = x + (i + .5 + (zuf(a, b) - .5) * .5) * s, my = y + (j + .5 + (zuf(b, a + 9) - .5) * .5) * s, r = k => { const w = k / 7 * TAU, q = s * (.42 + zuf(a * 7 + k % 7, b) * .26); return [mx + Math.cos(w) * q, my + Math.sin(w) * q * .82]; };
      let v = r(6), p = r(0); c.moveTo((v[0] + p[0]) / 2, (v[1] + p[1]) / 2); for (let k = 1; k <= 7; k++) { const d = r(k); c.quadraticCurveTo(p[0], p[1], (p[0] + d[0]) / 2, (p[1] + d[1]) / 2); p = d; }
    }
    for (const [b, a] of fein ? [[.17, .03], [.1, .035], [.045, .045]] : [[.09, .06]]) { c.strokeStyle = `rgba(170,250,238,${a})`; c.lineWidth = s * b; c.stroke(); }
    c.restore();
  },
  fest(c, x, y, s, gx, gy, z) { maschine(c, x, y, s, z); },
  weich(c, x, y, s, gx, gy, z) { c.save(); c.translate(x, y); c.scale(s / 100, s / 100); berg(c, s, z); c.restore(); },
  zerfall(c, x, y, s, u, z) {
    const w = glatt(Math.min(1, u * 1.1)); c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.globalAlpha = u < .6 ? 1 : Math.max(0, (1 - u) / .4);
    berg(c, s, z, Math.max(.001, w));
    c.strokeStyle = SCHAUM; c.lineWidth = 2.6; c.fillStyle = 'rgba(244,255,252,.35)'; c.beginPath(); for (let i = 0; i < 9; i++) { const a = zuf(i, z * 9) * TAU, r = 14 + w * (28 + zuf(i, 4) * 28); el(c, 50 + Math.cos(a) * r, 54 + Math.sin(a) * r - w * 16, 3 + zuf(i, 6) * 5); } c.fill(); c.stroke(); c.restore();
  },
  extra() {},

  rand(c, x0, y0, w, h, s) {
    const X = f => x0 + f * s, Y = f => y0 + f * s, m = 9, n = 13, B = w + m * 2, H = h + n * 2;
    c.fillStyle = verlauf(c, 0, Y(-n), 0, Y(h + n), '#0B3248', '#0D3A50', '#0A2A3E', TIEF); c.fillRect(X(-m), Y(-n), B * s, H * s);
    // Lichtbahnen von oben, Schwebeteilchen
    for (let i = 0; i < 9; i++) { const a = -m + zuf(i, 3) * B, b = .5 + zuf(i, 5) * 1.6; c.fillStyle = verlauf(c, 0, Y(-n), 0, Y(h + 5), 'rgba(140,240,235,.13)', 'rgba(140,240,235,0)'); c.beginPath(); c.moveTo(X(a), Y(-n)); c.lineTo(X(a + b), Y(-n)); c.lineTo(X(a + b * 1.8 - 4), Y(h + 5)); c.lineTo(X(a - 5), Y(h + 5)); c.fill(); }
    c.fillStyle = 'rgba(190,255,246,.35)'; c.beginPath(); for (let i = 0; i < 240; i++) el(c, X(-m + zuf(i, 1) * B), Y(-n + zuf(i, 8) * H), s * (.012 + zuf(i, 2) ** 3 * .03)); c.fill();
    // Ferne Fischschwärme und Quallen aus Wäschenetzen
    c.fillStyle = 'rgba(99,200,205,.16)'; for (let i = 0; i < 16; i++) { c.save(); c.translate(X(-m + zuf(i, 13) * B), Y(-n + zuf(i, 17) * H * .9)); c.scale(s / 60 * (zuf(i, 7) > .5 ? 1 : -1), s / 60); c.fill(FISCH()); c.restore(); }
    // Boden unten: Sand, Tang, Wäschekörbe
    for (let i = 0; i < 15; i++) tang(c, X(-m + .5 + i * (B - 1) / 14 + zuf(i, 2) * .6), Y(h + 5.2), s * (2.2 + zuf(i, 4) * 2), i % 2 ? '#0F4A50' : '#0C3E4A', i);
    c.fillStyle = '#0C2F40'; c.beginPath(); c.moveTo(X(-m), Y(h + 5.4)); for (let i = 0; i <= 12; i++) c.quadraticCurveTo(X(-m + (i - .5) * B / 12), Y(h + 4.6 + zuf(i, 6) * .5), X(-m + i * B / 12), Y(h + 5)); c.lineTo(X(w + m), Y(h + n)); c.lineTo(X(-m), Y(h + n)); c.fill();
    c.save(); c.translate(X(w * .72), Y(h + 5.6)); c.rotate(.28); maschine(c, -s, -s * 1.1, s * 2, .5); c.restore();
    c.fillStyle = '#0C2F40'; c.beginPath(); c.ellipse(X(w * .72), Y(h + 7), s * 2.2, s * .95, 0, 0, TAU); c.fill();
    for (let i = 0; i < 9; i++) { c.save(); c.translate(X(-1 + zuf(i, 71) * (w + 2)), Y(h + 6 + i * .55)); c.rotate(zuf(i, 73) * 6); c.scale(s / 60, s / 60); ringelsocke(c, '#8FB9BC', ['#7A4A52', '#1E6E70', '#4F4384'][i % 3], 3); c.restore(); }
    leine(c, X(w / 2 - 6), Y(h + 2), X(w / 2 + 6), Y(h + 2.1), s, 3);
    // Links die Trockner
    const tr = Math.min(1.62, h / 6); trommel(c, X(-3.5), Y(h * .5 - tr * 1.45), s * tr, .4); trommel(c, X(-3.5), Y(h * .5 + tr * 1.45), s * tr, 1.9);
    tang(c, X(-6.3), Y(h + 1.4), s * 3.4, '#14606A', 4); tang(c, X(-7.8), Y(h + 1.4), s * 4.4, '#0F4F5B', 6);
    // Rechts Leuchtreklame, Leine, gestapelte Waschmittelkartons
    this.sockenschild(c, X(w + 3.45), Y(h * .27), s * Math.min(2.15, h * .25)); leine(c, X(w + 1.4), Y(h * .56), X(w + 6.4), Y(h * .53), s * .9, 8);
    c.fillStyle = '#4F7C82'; c.strokeStyle = EISEN; c.lineWidth = s * .05; c.beginPath(); c.roundRect(X(w + 1.45), Y(h + .63), s * 4.1, s * .2, s * .05); c.fill(); c.stroke();
    [[2.05, .75], [3.15, .75], [4.4, .75], [2.6, 1.8], [3.8, 1.8]].forEach(([a, b], i) => this.karton(c, X(w + a), Y(h + .9 - b), s, i)); tang(c, X(w + 6.4), Y(h + 1), s * 3.6, '#14606A', 9); tang(c, X(w + 7.8), Y(h + 1), s * 4.6, '#0F4F5B', 12);
    // Oben Leuchtschrift
    leine(c, X(w / 2 - 6.2), Y(-6.9), X(w / 2 + 6.2), Y(-7), s, 21); leuchtschrift(c, 'WASCHSALON', X(w / 2), Y(-4.9), s * 1.15, PINK); leuchtschrift(c, 'TIEFSEE', X(w / 2), Y(-3.1), s * .78, TUERKIS);
    // Steg aus Emailletafeln
    c.fillStyle = 'rgba(3,14,24,.6)'; c.beginPath(); c.roundRect(X(-1.1), Y(-1.0), (w + 2.5) * s, (h + 2.45) * s, s * .3); c.fill();
    c.fillStyle = EISEN; c.beginPath(); c.roundRect(X(-1.2), Y(-1.2), (w + 2.4) * s, (h + 2.4) * s, s * .24); c.fill();
    const tafel = (gx, gy) => {
      const x = X(gx) + s * .035, y = Y(gy) + s * .035, b = s * .93, q = zuf(gx + 3, gy + 5); c.fillStyle = verlauf(c, x, y, x + b, y + b, '#2B6377', '#1D4C60', '#173F52'); c.beginPath(); c.roundRect(x, y, b, b, s * .1); c.fill();
      c.strokeStyle = 'rgba(190,240,240,.38)'; c.lineWidth = s * .03; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + s * .06, y + b * .6); c.lineTo(x + s * .06, y + s * .12); c.quadraticCurveTo(x + s * .06, y + s * .06, x + s * .12, y + s * .06); c.lineTo(x + b * .55, y + s * .06); c.stroke();
      c.fillStyle = '#0F3041'; c.beginPath(); for (const [a, d] of [[.13, .13], [.87, .13], [.13, .87], [.87, .87]]) el(c, x + b * a, y + b * d, s * .03); c.fill();
      if (q > .7) { const ax = x + b * (q > .85 ? .9 : .25 + (q - .7) * 3), ay = y + b * (q > .85 ? .3 + (q - .85) * 3 : .9); platzer(c, ax, ay, s * .085, q * 60); platzer(c, ax - s * .11, ay + s * .03, s * .04, q * 30); }
    };
    for (let i = -1; i <= w; i++) { tafel(i, -1); tafel(i, h); } for (let j = 0; j < h; j++) { tafel(-1, j); tafel(w, j); }
    [[-.5, -.5, 0], [w + .5, -.5, 1], [-.5, h + .5, 2], [w + .5, h + .5, 3]].forEach(([a, b, k]) => schild(c, X(a), Y(b), s * .84, k));
    c.fillStyle = EISEN; c.fillRect(X(-.09), Y(-.09), (w + .18) * s, (h + .18) * s);
    neon(c, () => c.roundRect(X(-.05), Y(-.05), (w + .1) * s, (h + .1) * s, s * .06), PINK, s * .055, .9);
  },
  sockenschild(c, x, y, r) {
    c.save(); c.translate(x, y); c.fillStyle = 'rgba(4,18,30,.75)'; c.strokeStyle = '#1C5566'; c.lineWidth = r * .05; c.beginPath(); c.roundRect(-r * .95, -r * .95, r * 1.9, r * 1.9, r * .2); c.fill(); c.stroke();
    const k = r / 24, q = (a, b) => [a * k, b * k];
    neon(c, () => { c.moveTo(...q(-9, -16)); c.lineTo(...q(5, -16)); c.lineTo(...q(5, 1)); c.quadraticCurveTo(...q(7, 5), ...q(12, 7)); c.quadraticCurveTo(...q(18, 11), ...q(13, 16)); c.quadraticCurveTo(...q(8, 19), ...q(1, 15)); c.quadraticCurveTo(...q(-9, 11), ...q(-9, 3)); c.closePath(); }, PINK, r * .06);
    neon(c, () => { for (const b of [-10, -4]) { c.moveTo(...q(-5.5, b)); c.lineTo(...q(1.5, b)); } c.moveTo(...q(-5, 4)); c.quadraticCurveTo(...q(0, 7), ...q(2, 5)); }, GELB, r * .045);
    neon(c, () => { el(c, 14 * k, -12 * k, 3.4 * k); el(c, 10.5 * k, -4 * k, 1.8 * k); el(c, 17 * k, -2 * k, 1.4 * k); el(c, -16 * k, 13 * k, 2.4 * k); el(c, -17 * k, 4 * k, 1.4 * k); }, TUERKIS, r * .04); c.restore();
  },
  karton(c, x, y, s, i) {
    const f = [KORALLE, '#2F9C93', '#D69A2E', '#7A56C2', '#C7899B'][i % 5]; c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.lineJoin = 'round'; c.strokeStyle = EISEN; c.lineWidth = 4;
    c.fillStyle = f; c.beginPath(); c.rect(-42, -44, 84, 92); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.moveTo(-42, -44); c.lineTo(-34, -56); c.lineTo(50, -56); c.lineTo(42, -44); c.closePath(); c.fill(); c.stroke();
    ell(c, 0, 0, 27, 27, SCHAUM); c.fillStyle = f; c.beginPath(); el(c, -7, 5, 10); el(c, 8, 7, 8); el(c, 5, -8, 7); el(c, -9, -10, 4); c.fill(); c.fillStyle = SCHAUM; c.fillRect(-34, 34, 68, 6); c.restore();
  },

  bombe(c, cx, cy, s, t, u) {
    const fein = s >= 34, lw = Math.max(3.2, 126 / s), hz = u < .5 ? 6 : u < .8 ? 11 : 21, puls = Math.sin(t * hz), heiss = Math.max(0, (u - .35) / .65), blitz = u > .72 && puls > .2, R = 31.5, my = 2.5;
    c.save(); c.translate(cx, cy); c.scale(s / 100, s / 100); ell(c, 2, 33, 28, 8, 'rgba(4,20,32,.45)');
    const g = 1 + (.035 + heiss * .06) * puls; c.translate(0, 34); c.scale(g, 2 - g); c.translate(0, -34); if (u > .6) c.rotate(Math.sin(t * 43) * .05 * heiss);
    c.lineJoin = c.lineCap = 'round'; ell(c, 0, my, R + lw + 1.6, R + lw + 1.6, 'rgba(214,255,248,.85)'); ell(c, 0, my, R + lw * .8, R + lw * .8, EISEN);
    ell(c, 0, my, R, R, blitz ? '#FFF6C9' : '#D9F6F4');
    // Waschmittel steigt an der Messskala hoch wie die Zeit
    c.save(); c.beginPath(); el(c, 0, my, R - 2.5); c.clip(); const st = my + R - 2.5 - (.22 + u * .74) * (R * 2 - 5), we = 2.2 + heiss * 2.4; c.fillStyle = blitz ? '#FFB03A' : PINK; c.beginPath(); c.moveTo(-32, st); c.quadraticCurveTo(-16, st - we * Math.sin(t * 6) * 2, 0, st); c.quadraticCurveTo(16, st + we * Math.sin(t * 6) * 2, 32, st); c.lineTo(32, 40); c.lineTo(-32, 40); c.fill();
    if (fein) { c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); for (let i = 0; i < 5; i++) { const q = (t * (.6 + heiss) + i * .23) % 1, y = my + R - q * (my + R - st); if (y > st + 3) el(c, (i - 2) * 9 + Math.sin(t * 4 + i) * 2, y, 2 + (i % 3) * .7); } c.fill(); }
    c.fillStyle = 'rgba(80,20,90,.28)'; c.beginPath(); c.arc(0, my, R, -.5, 2.3); c.arc(-7, my - 7, R, 1.9, -.2, true); c.fill(); c.restore();
    c.strokeStyle = EISEN; c.lineWidth = fein ? 2.6 : 4; c.beginPath(); for (let i = 0; i < (fein ? 5 : 3); i++) { const y = my + 17 - i * (fein ? 8 : 14); c.moveTo(20 - (i % 2 ? 0 : 5), y); c.lineTo(fein ? 26 - Math.abs(i - 2) * .8 : 24, y); } c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.arc(0, my, 21.5, 3.45, 4.35); c.stroke(); if (fein) { c.strokeStyle = TUERKIS; c.lineWidth = 2.6; c.beginPath(); c.arc(0, my, 26, 2.2, 3.1); c.stroke(); c.strokeStyle = GELB; c.beginPath(); c.arc(0, my, 26, 3.2, 3.5); c.stroke(); }
    // Einfüllring, darüber der Schaum
    c.fillStyle = GELB; c.strokeStyle = EISEN; c.lineWidth = lw * .9; c.beginPath(); c.ellipse(0, -24, 19, 6.4, 0, 0, TAU); c.fill(); c.stroke(); if (fein) ell(c, 0, -25, 13, 3.6, '#B98A1E');
    const sch = .5 + u * .75; c.beginPath(); for (let i = 0; i < 5; i++) { const r = (7 + 1.8 * Math.sin(t * 8 + i * 2)) * sch; el(c, (i - 2) * 6.6 * (.75 + u * .6), -28 - (i % 2) * 5 * sch - (i === 2 ? 3 : 0) * sch, r); } if (u > .45) { const l = (u - .45) * 34; el(c, -20, -22 + l, 6 * sch); el(c, 21, -21 + l * .7, 5.2 * sch); }
    c.lineWidth = lw * 1.4; c.stroke(); c.fillStyle = SCHAUM; c.fill();
    if (fein) { c.strokeStyle = SCHAUM; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 3; i++) { const q = (t * (.7 + heiss * .8) + i * .34) % 1; el(c, (i - 1) * 13 + Math.sin(t * 3 + i) * 3, -38 - q * 18, 3.4 * (1 - q * .5)); } c.stroke(); }
    c.restore();
  },

  flamme(c, cx, cy, s, form, u, t) {
    const e = u < .12 ? .6 + u / .12 * .4 : u > .55 ? Math.max(.14, 1 - (u - .55) / .45 * .86) : 1, arme = (form & 1) + (form >> 1 & 1) + (form >> 2 & 1) + (form >> 3 & 1), gerade = form === 5 || form === 10, k = gerade ? .82 : 1;
    c.save(); c.translate(cx, cy); if (u > .85) c.globalAlpha = (1 - u) / .15;
    c.fillStyle = EISEN; schaumkreuz(c, s, form, .335 * e, .36 * e * k, .125 * e, t, 0); c.fill();
    c.fillStyle = '#8FE3E2'; schaumkreuz(c, s, form, .31 * e, .335 * e * k, .118 * e, t, .3); c.fill();
    c.fillStyle = SCHAUM; schaumkreuz(c, s, form, .285 * e, .315 * e * k, .1 * e, t, .3, -s * .012 * e, -s * .02 * e); c.fill();
    c.fillStyle = '#FF9CCD'; schaumkreuz(c, s, form, .165 * e, .21 * e * k, .07 * e, t + 1, .5); c.fill();
    c.fillStyle = PINK; schaumkreuz(c, s, form, .11 * e, .155 * e * k, .055 * e, t + 2, .7); c.fill();
    c.fillStyle = '#FFF3B8'; c.beginPath(); el(c, 0, 0, s * .075 * e * k);
    for (let r = 0; r < 4; r++) if (form >> r & 1) for (let i = 0; i < 3; i++) { const a = (.14 + i * .125) * s, b = Math.sin(i * 2.3 + r + t * 6) * s * .045 * e; el(c, [0, 1, 0, -1][r] * a + [1, 0, 1, 0][r] * b, [-1, 0, 1, 0][r] * a + [0, 1, 0, 1][r] * b, s * (.024 + .016 * Math.sin(i * 1.7 + r * 2 + t * 9)) * e + s * .008); } c.fill();
    if (s >= 34 && e > .35) {                            // schillernde Einzelblasen
      const g = s * .035; c.lineWidth = s * .02; c.strokeStyle = '#3BB7BE'; c.beginPath();
      for (let r = 0; r < 4; r++) if (form >> r & 1) for (let i = 0; i < 2; i++) { const a = (.17 + i * .19) * s, b = (i ^ r & 1 ? 1 : -1) * .27 * s * e, dx = [0, 1, 0, -1][r], dy = [-1, 0, 1, 0][r]; el(c, dx * a - dy * b, dy * a + dx * b, g * (1 + i * .3)); } c.stroke();
      if (!gerade) { c.strokeStyle = SCHAUM; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .5, r = s * (.44 + u * .17); el(c, Math.cos(a) * r, Math.sin(a) * r, s * (.03 + i % 3 * .012)); } c.stroke(); }
    }
    c.restore();
  },

  figur(c, cx, cy, s, f) {
    const { t, z, stimmung, u } = f, spiegel = f.blick === 4; let hoch = 0, dreh = 0, sx = 1, sy = 1, dx = 0;
    c.save(); c.translate(cx, cy); c.scale(s / 100, s / 100);
    if (stimmung === 'raus') return this.eingelaufen(c, cx, cy, s, f);
    const p = f.gang >= 0 ? f.gang * TAU : t * 2.6 + z * 9; sy = 1 + Math.sin(p * (f.gang >= 0 ? 2 : 1)) * (f.gang >= 0 ? .035 : .018); sx = 2 - sy; if (f.gang >= 0) dreh = Math.sin(p) * .045;
    if (stimmung === 'jubel') { const q = Math.abs(Math.sin(t * 5 + z * 6)); hoch = q * 22; sy = .92 + q * .13; sx = 2 - sy; dreh = Math.sin(t * 5 + z * 6) * .1; }
    if (stimmung === 'angst') { dx = Math.sin(t * 49) * 1.9; sy = .93; sx = 1.04; }
    c.translate(dx, 36 - hoch); c.rotate(dreh); c.scale(sx * (spiegel ? -1 : 1), sy); c.translate(0, -36); krake(c, s, f); if (spiegel) c.scale(-1, 1);
    c.scale(100 / s, 100 / s); hut(c, f.hut, (f.blick === 2 ? -.06 : spiegel ? .06 : 0) * s, -.66 * s, .52 * s, f.blick, f.farbe); c.restore();
  },
  /* Zu heiß gewaschen: läuft ruckweise ein, wird zur Masche und landet an der Leine */
  eingelaufen(c, cx, cy, s, f) {                         // schließt das save() aus figur()
    const { u, t, farbe } = f, ruck = Math.min(1, u / .55), stufe = (Math.floor(ruck * 4) + glatt(Math.min(1, (ruck * 4 % 1) * 2.2))) / 4, k = u >= .55 ? .4 : 1 - Math.min(1, stufe) * .6, zieh = glatt(kl((u - .62) / .38, 0, 1)), wab = u < .55 ? Math.sin(u * 90) * .06 * (1 - ruck * .5) : 0;
    if (u > .82) c.globalAlpha = (1 - u) / .18;
    const hy = 36 - zieh * 95, pendel = zieh > 0 ? Math.sin(u * 26) * .2 : 0;
    if (u > .56) { const o = hy - 48; c.strokeStyle = SCHAUM; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-46, o - 5); c.quadraticCurveTo(0, o + 5, 46, o - 5); c.stroke(); c.translate(0, o); c.rotate(pendel); c.translate(0, -o); }
    c.save(); c.translate(0, hy); c.scale(k * (1 + wab), k * (1 - wab)); c.translate(0, -36); krake(c, s, f);
    c.globalAlpha *= kl(ruck * 1.4, 0, 1); c.save(); c.clip(KOPF()); c.strokeStyle = farbe.dunkel; c.lineWidth = 2.6; c.beginPath(); for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) { const x = -36 + i * 9, y = -72 + j * 11; if (Math.abs(y + 28) < 14 && Math.abs(x + 2) < 28) continue; c.moveTo(x - 4, y); c.lineTo(x, y + 6); c.lineTo(x + 4, y); } c.stroke(); c.restore(); c.restore();
    if (u <= .56) { const y = hy - 102 * k + 3; c.save(); c.scale(100 / s, 100 / s); hut(c, f.hut, 0, y / 100 * s, .52 * s, f.blick, farbe); c.restore(); }
    if (u > .56) { c.fillStyle = GELB; c.strokeStyle = EISEN; c.lineWidth = 2; for (const l of [-1, 1]) { c.beginPath(); c.roundRect(l * 8 - 2.5, hy - 53, 5, 13, 1.6); c.fill(); c.stroke(); } }
    else { c.fillStyle = 'rgba(244,255,252,.75)'; c.beginPath(); for (let i = 0; i < 7; i++) { const q = (u * 3.2 + i * .31) % 1; el(c, (i - 3) * 12 + Math.sin(i * 5) * 5, 20 - q * 92, 4 + q * 8 * (1 - q)); } c.fill(); }
    c.restore(); if (u > .56) { const w = glatt(kl((u - .56) / .16, 0, 1)); c.save(); c.translate(cx, cy); if (u > .82) c.globalAlpha = (1 - u) / .18; c.translate(w * .2 * s, (-.02 + w * .34) * s); c.rotate(w * .3); hut(c, f.hut, 0, 0, .5 * s, f.blick, farbe); c.restore(); }
  },

  stimmung(c, B, H, t) {                                 // aufsteigende Blasen
    const e = Math.min(B, H); c.lineCap = 'round';
    for (let i = 0; i < 11; i++) {
      const y = 1.06 - (zuf(i, 3) + t * (.03 + zuf(i, 2) * .035)) % 1.12, x = zuf(i, 1) + Math.sin(t * 1.1 + i * 2) * .008, r = e * (.005 + zuf(i, 4) * .009);
      c.globalAlpha = .55; c.strokeStyle = SCHAUM; c.lineWidth = Math.max(1, r * .22); c.beginPath(); c.arc(x * B, y * H, r, 0, TAU); c.stroke(); c.globalAlpha = .8; c.lineWidth = Math.max(1, r * .34); c.beginPath(); c.arc(x * B, y * H, r * .58, 3.4, 4.5); c.stroke();
    }
    c.globalAlpha = 1;
  },
  /* Schleudergang: Blasenstreifen sausen in Richtung r über die Arena, u 0..1 */
  schleudern(c, x0, y0, w, h, s, r, u, t) {
    const dx = [0, 0, 1, 0, -1][r], dy = [0, -1, 0, 1, 0][r], quer = dx ? h : w, lang = dx ? w : h, a = Math.sin(kl(u, 0, 1) * Math.PI); if (!r || a <= 0) return;
    c.save(); c.beginPath(); c.rect(x0, y0, w * s, h * s); c.clip(); c.lineCap = 'round'; const n = Math.round(quer * 3);
    const lage = (i, zurueck) => { const l = ((zuf(i, 5) + u * (1.5 + zuf(i, 6) * .9)) % 1.3 - .15) * lang - zurueck, q = (i + .5) / n * quer + Math.sin(l * 1.4 + i + t * 3) * .1; return dx ? [x0 + (dx > 0 ? l : lang - l) * s, y0 + q * s] : [x0 + q * s, y0 + (dy > 0 ? l : lang - l) * s]; };
    for (const [b, al, len] of [[.2, .2, 2.8], [.07, .62, 1.9]]) { c.globalAlpha = al * a; c.strokeStyle = SCHAUM; c.lineWidth = s * b; c.beginPath(); for (let i = 0; i < n; i++) { const L = len * (.6 + zuf(i, 9) * .7), p = lage(i, 0), q = lage(i, L * .5), e = lage(i, L); c.moveTo(...p); c.quadraticCurveTo(...q, ...e); } c.stroke(); }
    c.globalAlpha = a; c.lineWidth = s * .035; c.fillStyle = 'rgba(244,255,252,.4)'; c.beginPath(); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const p = lage(i, k * .42 - .1); el(c, p[0] + (dy ? Math.sin(i + k * 2) * s * .1 : 0), p[1] + (dx ? Math.sin(i + k * 2) * s * .1 : 0), s * (.11 - k * .028)); } c.fill(); c.strokeStyle = SCHAUM; c.stroke();
    c.restore();
  },

  karte(c, B, H, t) {
    const e = Math.min(B, H * 1.25), by = H * .72, m = B * .5; c.save();
    hintergrund(c, B, H, c => {
      c.fillStyle = verlauf(c, 0, 0, 0, H, '#0E4A60', '#0B3348', TIEF); c.fillRect(0, 0, B, H);
      c.fillStyle = '#2B6570'; c.fillRect(0, by - e * .06, B, H); c.strokeStyle = 'rgba(8,38,52,.4)'; c.lineWidth = e * .006; c.beginPath(); for (let i = -9; i < 10; i++) { c.moveTo(m + i * e * .09, by - e * .06); c.lineTo(m + i * e * .19, H); } for (let i = 1; i < 5; i++) { const y = by - e * .06 + i * i * e * .022; c.moveTo(0, y); c.lineTo(B, y); } c.stroke();
      const q = e * .27, k = Math.ceil(m / q) + 1; for (let i = -k; i < k; i++) maschine(c, m + i * q * 1.02, by - q, q, [.1, .5, .9][((i * 2 + 9) % 3 + 3) % 3]);
      this.sockenschild(c, m + Math.min(e * .4, B * .36), H * .235, e * .145); leine(c, -e * .02, H * .1, m + e * .16, H * .13, e * .16, 5);
      c.save(); c.translate(m - e * .55, H * .72); c.scale(e * .0028, e * .0028); berg(c, e * .28, .3); c.restore();
    });
    c.fillStyle = 'rgba(150,245,238,.07)'; c.beginPath(); for (let i = 0; i < 4; i++) { const x = B * (.12 + i * .27) + Math.sin(t * .4 + i * 2) * B * .03; c.moveTo(x, 0); c.lineTo(x + e * .12, 0); c.lineTo(x - e * .02, H); c.lineTo(x - e * .28, H); c.closePath(); } c.fill();
    ell(c, m - e * .03, H * .69 + e * .2, e * .25, e * .045, 'rgba(4,20,32,.5)');
    this.figur(c, m - e * .03, H * .69, e * .57, { farbe: FARBEN[0], hut: 0, blick: 3, gang: -1, t, z: .3, stimmung: 'normal', u: 0, winkt: true });
    this.bombe(c, m + e * .33, H * .83, e * .27, t, .2 + (t * .17) % .7);
    c.strokeStyle = SCHAUM; c.lineWidth = e * .007; c.beginPath(); for (let i = 0; i < 9; i++) { const y = 1.05 - (zuf(i, 3) + t * (.05 + zuf(i, 2) * .05)) % 1.1; el(c, zuf(i, 1) * B + Math.sin(t * 2 + i) * e * .01, y * H, e * (.008 + zuf(i, 4) * .016)); } c.stroke(); c.restore();
  },
};
