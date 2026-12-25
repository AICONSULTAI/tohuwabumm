/* Kühlschrank um Mitternacht – dicke, glänzende Gouache bei kaltem Innenlicht. In Feldeinheiten gezeichnet, Licht von links oben.
   Schatten von Blöcken und Figuren malt die Bühne. */
import { FARBEN, klemme } from '../konfig.js';
import { hut } from '../huete.js';

const TAU = Math.PI * 2, KONTUR = '#131A48', SCHATTEN = 'rgba(12,18,66,.36)';
const zu = (z, n) => { const v = Math.sin(z * 83.17 + n * 51.73 + 2.3) * 43758.5453; return v - Math.floor(v); };
const F = { boden: '#87A3D0', boden2: '#7E9ACA', rand: '#33478F', rand2: '#0C1336', akzent: '#FFB83D', licht: '#EAF6FF', tief: '#0B1033' };

/* ---------- Werkzeug ---------- */
const kasten = (c, x, y, b, h, r) => { c.beginPath(); c.roundRect(x, y, b, h, r); };
const oval = (c, x, y, rx, ry, dreh = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, dreh, 0, TAU); };
const mal = (c, farbe, kontur, dick = .04) => { if (kontur) { c.strokeStyle = kontur; c.lineWidth = dick * 2; c.lineJoin = 'round'; c.stroke(); } if (farbe) { c.fillStyle = farbe; c.fill(); } };
const strich = (c, farbe, dick, ...p) => { c.strokeStyle = farbe; c.lineWidth = dick; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
/* Pinselglanz: ein dicker weißer Strich mit Punkt darunter */
const glanz = (c, x, y, l, d, a = .85) => { c.save(); c.globalAlpha *= a; strich(c, '#fff', d, x, y, x, y + l); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y + l + d * 1.7, d * .5, 0, TAU); c.fill(); c.restore(); };
const verlauf = (c, y0, y1, ...f) => { const g = c.createLinearGradient(0, y0, 0, y1); f.forEach((k, i) => g.addColorStop(i / (f.length - 1), k)); return g; };

/* ---------- Boden: gerippte Glasablage ---------- */
function boden(c, x, y, s, gx, gy, z) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = (gx + gy) % 2 ? F.boden2 : F.boden; c.fillRect(-.005, -.005, 1.01, 1.01);
  const n = s >= 34 ? 4 : 2; for (let i = 0; i < n; i++) { const u = (i + .5) / n; c.fillStyle = 'rgba(214,234,255,.17)'; c.fillRect(u - .03, -.005, .035, 1.01); c.fillStyle = 'rgba(30,48,120,.10)'; c.fillRect(u + .005, -.005, .03, 1.01); }
  if (z > .8) { c.fillStyle = 'rgba(230,244,255,.12)'; c.beginPath(); c.moveTo(.2, 1); c.lineTo(.72, 0); c.lineTo(.96, 0); c.lineTo(.44, 1); c.fill(); }
  else if (z < .05 && s >= 34) { c.strokeStyle = 'rgba(70,54,130,.13)'; c.lineWidth = .035; const a = z * 125; c.beginPath(); c.ellipse(.46 + z * 2, .52, .26, .25, 0, a, a + 3.6); c.moveTo(.46 + z * 2 + Math.cos(a + 4) * .26, .52 + Math.sin(a + 4) * .25); c.ellipse(.46 + z * 2, .52, .26, .25, 0, a + 4, a + 5.4); c.stroke(); }
  c.restore();
}

/* ---------- Eiswürfel mit Krimskrams ---------- */
const KRAM = [
  c => { /* Garnele */ c.strokeStyle = '#FF9E80'; c.lineWidth = .15; c.lineCap = 'round'; c.beginPath(); c.arc(0, .02, .17, 2.6, 6.6); c.stroke(); c.strokeStyle = '#E0644E'; c.lineWidth = .02; c.beginPath(); for (let a = 3.1; a < 6.5; a += .55) { c.moveTo(Math.cos(a) * .1, .02 + Math.sin(a) * .1); c.lineTo(Math.cos(a) * .24, .02 + Math.sin(a) * .24); } c.stroke(); c.fillStyle = '#E0644E'; c.beginPath(); c.moveTo(-.15, .1); c.lineTo(-.27, .2); c.lineTo(-.08, .22); c.fill(); c.fillStyle = KONTUR; c.beginPath(); c.arc(.19, .02, .025, 0, TAU); c.fill(); },
  c => { /* Schlüssel */ c.rotate(-.6); c.strokeStyle = '#FFCF55'; c.lineWidth = .06; c.beginPath(); c.arc(-.17, 0, .09, 0, TAU); c.moveTo(-.08, 0); c.lineTo(.26, 0); c.moveTo(.14, 0); c.lineTo(.14, .1); c.moveTo(.23, 0); c.lineTo(.23, .12); c.stroke(); },
  c => { /* Fischgräte */ c.rotate(.35); c.strokeStyle = '#F4F8FF'; c.lineWidth = .035; c.lineCap = 'round'; c.beginPath(); c.moveTo(-.24, 0); c.lineTo(.14, 0); for (let i = 0; i < 4; i++) { const h = .06 + i * .022; c.moveTo(-.16 + i * .08, -h); c.lineTo(-.13 + i * .08, 0); c.lineTo(-.16 + i * .08, h); } c.stroke(); c.fillStyle = '#F4F8FF'; c.beginPath(); c.moveTo(.12, -.12); c.quadraticCurveTo(.32, -.06, .32, .03); c.quadraticCurveTo(.24, .12, .12, .12); c.fill(); c.beginPath(); c.moveTo(-.22, 0); c.lineTo(-.33, -.1); c.lineTo(-.33, .1); c.fill(); c.fillStyle = KONTUR; c.beginPath(); c.arc(.22, -.01, .025, 0, TAU); c.fill(); },
  c => { /* Erbsen und Möhre */ c.fillStyle = '#FF9A3D'; c.beginPath(); c.arc(.08, .06, .12, 0, TAU); c.fill(); c.strokeStyle = '#FFC27A'; c.lineWidth = .025; c.beginPath(); c.arc(.08, .06, .07, 0, TAU); c.stroke(); for (const [x, y] of [[-.16, -.08], [-.05, -.14], [-.17, .08], [.15, -.12], [.24, .14]]) { c.fillStyle = '#9ED654'; c.beginPath(); c.arc(x, y, .062, 0, TAU); c.fill(); c.fillStyle = '#E2F7A6'; c.beginPath(); c.arc(x - .02, y - .02, .02, 0, TAU); c.fill(); } },
  c => { /* einzelne Socke */ c.fillStyle = '#F4F0E6'; c.beginPath(); c.moveTo(-.12, -.24); c.lineTo(.08, -.24); c.lineTo(.08, .02); c.quadraticCurveTo(.26, .06, .25, .16); c.quadraticCurveTo(.2, .24, -.02, .2); c.quadraticCurveTo(-.14, .16, -.12, .02); c.fill(); c.fillStyle = '#F2684E'; c.fillRect(-.12, -.2, .2, .045); c.fillRect(-.12, -.11, .2, .045); c.beginPath(); c.arc(.2, .15, .065, 0, TAU); c.fill(); },
  c => { /* Gebiss */ c.fillStyle = '#F08C9E'; c.beginPath(); c.ellipse(0, -.05, .25, .13, 0, Math.PI, 0); c.lineTo(.25, .02); c.lineTo(-.25, .02); c.fill(); c.beginPath(); c.ellipse(0, .1, .23, .12, 0, 0, Math.PI); c.fill(); c.fillStyle = '#FFFDF2'; for (let i = 0; i < 6; i++) { c.beginPath(); c.roundRect(-.22 + i * .074, -.06, .066, .1, .02); c.roundRect(-.2 + i * .067, .055, .06, .085, .02); c.fill(); } },
];
function fest(c, x, y, s, gx, gy, z) {
  c.save(); c.translate(x, y); c.scale(s, s); const fein = s >= 34, e = n => (zu(z, n) - .5) * .03, L = .1 + e(1), R = .9 + e(2), O = -.17 + e(3), K = .27 + e(4);
  const umriss = () => { c.beginPath(); c.moveTo(L + .06, O); c.lineTo(R - .06, O); c.quadraticCurveTo(R, O, R + .012, O + .06); c.lineTo(.955, K); c.lineTo(.955, .86); c.quadraticCurveTo(.955, .95, .86, .95); c.lineTo(.14, .95); c.quadraticCurveTo(.045, .95, .045, .86); c.lineTo(.045, K); c.lineTo(L - .012, O + .06); c.quadraticCurveTo(L, O, L + .06, O); c.closePath(); };
  umriss(); mal(c, verlauf(c, K, .95, '#2C5FB2', '#17357F'), '#0D1850', .035);
  c.save(); umriss(); c.clip();
  /* helle Oberseite, dunkle Front: so steht der Würfel */
  c.fillStyle = verlauf(c, O, K, '#A5DCF5', '#6FB2E4'); c.fillRect(0, O - .05, 1, K - O + .05);
  c.fillStyle = 'rgba(150,206,255,.20)'; c.beginPath(); c.moveTo(.06, .95); c.lineTo(.42, K); c.lineTo(.62, K); c.lineTo(.26, .95); c.fill();
  c.fillStyle = 'rgba(160,214,255,.30)'; c.beginPath(); c.ellipse(.5, .6, .35, .29, 0, 0, TAU); c.fill();
  c.save(); c.translate(.5, .6); c.scale(1.1, 1.1); c.rotate((zu(z, 4) - .5) * .7); KRAM[(zu(z, 7) * 5.99) | 0](c); c.restore();
  c.fillStyle = 'rgba(48,104,190,.26)'; c.fillRect(0, K, 1, 1 - K);
  /* Kanten: dicker weißer Reif */
  c.strokeStyle = '#E9F8FF'; c.lineWidth = .045; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(.1, K + .01); c.quadraticCurveTo(.5, K + .03, .9, K + .01); c.stroke();
  c.strokeStyle = 'rgba(20,60,140,.35)'; c.lineWidth = .03; c.beginPath(); c.moveTo(.1, K + .05); c.quadraticCurveTo(.5, K + .07, .9, K + .05); c.stroke();
  if (fein) { c.strokeStyle = 'rgba(232,248,255,.6)'; c.lineWidth = .016; c.beginPath(); const b = .66 + zu(z, 9) * .16; c.moveTo(b, .95); c.lineTo(b - .04, .84); c.lineTo(b + .05, .76); c.moveTo(b - .04, .84); c.lineTo(b - .11, .79); c.stroke(); c.fillStyle = 'rgba(240,250,255,.7)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(.14 + zu(z, i + 20) * .72, .42 + zu(z, i + 30) * .46, .012 + zu(z, i + 40) * .016, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.moveTo(.56, O); c.lineTo(.7, O); c.lineTo(.62, K); c.lineTo(.46, K); c.fill(); }
  c.restore();
  c.strokeStyle = '#fff'; c.lineWidth = .05; c.beginPath(); c.moveTo(L + .07, O + .15); c.lineTo(L + .09, O + .08); c.lineTo(.42, O + .08); c.moveTo(.13, .42); c.lineTo(.13, .62); c.moveTo(.13, .71); c.lineTo(.13, .715); c.stroke();
  c.strokeStyle = 'rgba(140,196,255,.6)'; c.lineWidth = .03; c.beginPath(); c.moveTo(.9, .62); c.lineTo(.9, .82); c.quadraticCurveTo(.89, .89, .8, .895); c.stroke();
  c.restore();
}

/* ---------- Joghurtbecher ---------- */
const SORTEN = [['#F9B27C', '#D9743F', 'GLIBB'], ['#F6D47A', '#CE9430', 'PLÖRR'], ['#C9DC8C', '#7E9F42', 'MUFF'], ['#F9B27C', '#D9743F', 'QUARGL'], ['#F6D47A', '#CE9430', 'SCHLOTZ']];
function weich(c, x, y, s, gx, gy, z) {
  c.save(); c.translate(x, y); c.scale(s, s); const fein = s >= 34, [hell, dunkel, marke] = SORTEN[(zu(z, 3) * 4.99) | 0], schief = (zu(z, 5) - .5) * .06;
  const becher = () => { c.beginPath(); c.moveTo(.1, .16); c.lineTo(.2, .85); c.quadraticCurveTo(.22, .95, .5, .955); c.quadraticCurveTo(.78, .95, .8, .85); c.lineTo(.9, .16); c.closePath(); };
  becher(); mal(c, hell, KONTUR, .032);
  c.save(); becher(); c.clip();
  c.fillStyle = dunkel; c.globalAlpha = .38; c.fillRect(.68, 0, .3, 1); c.globalAlpha = .22; c.fillRect(.58, 0, .1, 1); c.globalAlpha = 1;
  if (fein) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .02; c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(.27 + i * .12, .84); c.lineTo(.27 + i * .12, .97); } c.stroke(); }
  c.fillStyle = 'rgba(40,20,60,.28)'; c.beginPath(); c.ellipse(.52, .22, .46, .15, 0, 0, TAU); c.fill(); c.restore();
  c.save(); c.translate(.5, .58); c.rotate(-.05); oval(c, 0, 0, .3, .155); mal(c, '#FFFDF4', dunkel, .014);
  if (fein) { c.fillStyle = dunkel; c.font = '900 .17px "Trebuchet MS", "Segoe UI", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(marke, 0, .012, .48); } else { c.fillStyle = dunkel; c.fillRect(-.16, -.03, .32, .07); }
  c.restore(); glanz(c, .2, .34, .3, .045, .7);
  /* Aludeckel, vom Gären gewölbt, Lasche hängt */
  c.save(); c.translate(.5, .13); c.rotate(schief);
  c.beginPath(); c.moveTo(.3, .02); c.quadraticCurveTo(.47, .1, .43, .24); c.quadraticCurveTo(.34, .28, .3, .2); c.quadraticCurveTo(.3, .12, .16, .1); c.closePath(); mal(c, '#A9B7D0', KONTUR, .026);
  c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, k = 1 + (i % 2 ? .012 : -.018); c.lineTo(Math.cos(a) * .45 * k, .015 + Math.sin(a) * .16 * k); } c.closePath(); mal(c, '#A9B7D0', KONTUR, .03);
  oval(c, -.005, -.02, .395, .135); c.fillStyle = verlauf(c, -.16, .12, '#FFFFFF', '#C3D0E6', '#8D9DC0'); c.fill();
  if (fein) { c.strokeStyle = 'rgba(90,108,160,.55)'; c.lineWidth = .015; c.beginPath(); for (let i = 0; i < 9; i++) { const a = zu(z, i) * .5 + i * .7; c.moveTo(Math.cos(a) * .37, -.01 + Math.sin(a) * .12); c.lineTo(Math.cos(a) * .24, -.02 + Math.sin(a) * .07); } c.stroke(); }
  c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-.15, -.075, .13, .032, -.18, 0, TAU); c.fill(); c.restore();
  c.restore();
}
function zerfall(c, x, y, s, u, z) {
  c.save(); c.translate(x + s * .5, y + s * .5); c.scale(s, s); const [hell, dunkel] = SORTEN[(zu(z, 3) * 4.99) | 0], a = 1 - Math.pow(1 - u, 2.5); c.globalAlpha = klemme((1 - u) * 2.4, 0, 1);
  c.beginPath(); for (let i = 0; i <= 20; i++) { const w = i / 20 * TAU, k = (.2 + a * .24) * (i % 2 ? 1 : .68 + zu(z, i % 20) * .2); c.lineTo(Math.cos(w) * k * 1.1, .22 + Math.sin(w) * k * .6); } c.closePath(); mal(c, '#FFF8EA', 'rgba(60,50,110,.35)', .02);
  for (let i = 0; i < 7; i++) { const w = i / 7 * TAU + z * 4, k = .15 + a * (.3 + zu(z, i) * .2); oval(c, Math.cos(w) * k, .05 + Math.sin(w) * k * .8 - Math.sin(u * Math.PI) * .16, .07 * (1.2 - u), .055 * (1.2 - u)); mal(c, i % 3 ? '#FFF8EA' : hell, 'rgba(60,50,110,.45)', .018); }
  for (let i = 0; i < 3; i++) { const w = [3.6, 5.6, 1.2][i]; c.save(); c.translate(Math.cos(w) * a * .42, Math.sin(w) * a * .3 - Math.sin(u * Math.PI) * .15); c.rotate(a * (i - 1) * 3 + i); c.beginPath(); c.moveTo(-.17, -.16); c.lineTo(.16, -.12); c.lineTo(.1, .16); c.lineTo(-.08, .13); c.closePath(); mal(c, i === 1 ? dunkel : hell, KONTUR, .022); c.restore(); }
  c.save(); c.translate(.12 * a, -.3 - Math.sin(Math.min(1, u * 1.1) * Math.PI) * .4); c.rotate(a * 5); c.scale(1, .3 + .7 * Math.abs(Math.cos(a * 8))); oval(c, 0, 0, .3 * (1 - u * .3), .26 * (1 - u * .3)); mal(c, '#C3D0E6', KONTUR, .025); oval(c, -.06, -.06, .13, .09); mal(c, '#fff'); c.restore();
  c.restore();
}

/* ---------- Glatteis ---------- */
function extra(c, x, y, s, code, t) {
  if (code !== 5) return;
  c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.rect(0, 0, 1, 1); c.clip();
  const z = zu(Math.round(x / s * 2) * .185 + Math.round(y / s * 2) * .365, 1);
  c.fillStyle = '#C9ECF8'; c.fillRect(-.01, -.01, 1.02, 1.02);
  /* breite Spiegelstreifen laufen über alle Eisfelder hinweg */
  let p = ((x + y) / s * .5 - t * .22) % 1; if (p < 0) p += 1; c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath();
  for (let i = -1; i < 2; i++) { const a = (i - p) * 2 + 1; c.moveTo(a, 0); c.lineTo(a + .42, 0); c.lineTo(a - .58, 1); c.lineTo(a - 1, 1); c.closePath(); c.moveTo(a + .52, 0); c.lineTo(a + .62, 0); c.lineTo(a - .38, 1); c.lineTo(a - .48, 1); c.closePath(); } c.fill();
  /* Schlitterspuren */
  c.strokeStyle = 'rgba(66,140,190,.55)'; c.lineWidth = .028; c.lineCap = 'round'; c.beginPath(); const v = z * .3; c.moveTo(.12, .3 + v); c.quadraticCurveTo(.45, .1 + v, .84, .38 + v); c.moveTo(.2, .42 + v); c.quadraticCurveTo(.5, .24 + v, .78, .47 + v); c.stroke();
  if (s >= 34) { const X = .2 + z * .6, Y = .78, l = .085 + .035 * Math.sin(t * 2.2 + z * 20); c.strokeStyle = '#fff'; c.lineWidth = .035; c.beginPath(); c.moveTo(X - l, Y); c.lineTo(X + l, Y); c.moveTo(X, Y - l); c.lineTo(X, Y + l); c.stroke(); }
  c.restore();
}

/* ---------- Umgebung ---------- */
function rand(c, x0, y0, w, h, s) {
  c.save(); c.translate(x0, y0); c.scale(s, s); const A = 14, fein = s >= 34;
  c.fillStyle = verlauf(c, -8, h + 8, '#16225C', '#111A4A', '#0A1034'); c.fillRect(-A, -A, w + 2 * A, h + 2 * A);
  c.fillStyle = 'rgba(120,160,235,.07)'; for (let i = -14; i < w + 14; i += 1.6) c.fillRect(i, -A, .8, A);
  /* Ablageböden laufen links und rechts weiter */
  for (const y of [-3.9]) { c.fillStyle = 'rgba(130,176,240,.16)'; c.fillRect(-A, y, w + 2 * A, .5); c.fillStyle = 'rgba(214,236,255,.35)'; c.fillRect(-A, y, w + 2 * A, .07); }
  const lx = w * .3, g = c.createRadialGradient(lx, -3, 0, lx, -3, w * .85); g.addColorStop(0, 'rgba(205,236,255,.62)'); g.addColorStop(.35, 'rgba(130,180,245,.26)'); g.addColorStop(1, 'rgba(80,120,220,0)'); c.fillStyle = g; c.fillRect(-A, -A, w + 2 * A, h + 2 * A);
  /* Nachbarn auf der Ablage: gedämpft, damit die Arena leuchtet */
  const st = (x, y, k, fn, i) => { c.save(); c.translate(x, y); c.scale(k, k); fn(c, zu(.3, i)); c.restore(); }, reihe = [flasche, karton, eier, kaese, flasche, zitrone, topf, karton, flasche, eier];
  for (let i = -3; i < w / 1.75 + 3; i++) st(i * 1.75 + .4 + zu(.8, i + 9) * .3, -1.2, .95 + zu(.2, i + 5) * .2, reihe[(i + 13) % 10], i + 4);
  const links = [topf, flasche, zitrone, karton, kaese, eier], rechts = [karton, zitrone, flasche, eier, topf, kaese];
  for (let i = 0; i * 2.3 < h + 1.5; i++) { const y = 1.35 + i * 2.3; for (const d of [-1, 1]) { const X = d < 0 ? 0 : w; for (let k = 0; k < 5; k++) st(X + d * (2.05 + k * 1.65 + zu(.5, i * 5 + k) * .2), y, .95, (d < 0 ? links : rechts)[(i * 2 + k) % 6], i * 5 + k + 30 + d); c.fillStyle = 'rgba(214,236,255,.62)'; c.fillRect(d < 0 ? -A : w + 1.14, y, A - 1.14, .07); c.fillStyle = 'rgba(90,130,210,.40)'; c.fillRect(d < 0 ? -A : w + 1.14, y + .07, A - 1.14, .16); } }
  /* Gemüsefächer unter der Ablage */
  for (let i = -2; i < w / 4.6 + 2; i++) { const X = i * 4.6 - .9, Y = h + 2.05; for (let k = 0; k < 5; k++) gemuese(c, X + .6 + k * .8, Y + .5 + zu(.4, i * 5 + k + 20) * .25, zu(.6, i * 5 + k + 20)); kasten(c, X, Y + .62, 4.3, 3.4, .28); mal(c, '#24377F', KONTUR, .04); kasten(c, X + .12, Y + .74, 4.06, .16, .08); mal(c, 'rgba(190,218,255,.38)'); kasten(c, X + 1.35, Y + 1.35, 1.6, .34, .17); mal(c, '#15225C'); kasten(c, X + 1.4, Y + 1.32, 1.5, .2, .1); mal(c, '#8FAADF', KONTUR, .025); }
  c.fillStyle = 'rgba(10,16,56,.34)'; c.fillRect(-A, h + 1.1, w + 2 * A, A); c.fillRect(-A, -1.1, A - 1.1, h + 2.2); c.fillRect(w + 1.1, -1.1, A, h + 2.2);
  /* Rahmen der Ablage: Ring für die Geister */
  c.fillStyle = 'rgba(6,10,40,.5)'; kasten(c, -1.02, -.92, w + 2.2, h + 2.3, .55); c.fill();
  kasten(c, -1.14, -1.14, w + 2.28, h + 2.28, .55); c.fillStyle = verlauf(c, -1.1, h + 1.1, '#5870BC', '#3B5099', '#2C3D80'); c.fill(); c.strokeStyle = '#0E1748'; c.lineWidth = .07; c.stroke();
  c.strokeStyle = 'rgba(200,226,255,.13)'; c.lineWidth = .05; c.beginPath(); for (let i = 0; i < w; i += .25) { c.moveTo(i + .1, -.9); c.lineTo(i + .1, -.24); c.moveTo(i + .1, h + .24); c.lineTo(i + .1, h + .9); } for (let i = 0; i < h; i += .25) { c.moveTo(-.9, i + .1); c.lineTo(-.24, i + .1); c.moveTo(w + .24, i + .1); c.lineTo(w + .9, i + .1); } c.stroke();
  c.strokeStyle = 'rgba(226,242,255,.9)'; c.lineWidth = .055; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.03, h * .45); c.lineTo(-1.03, -.62); c.quadraticCurveTo(-1.03, -1.03, -.62, -1.03); c.lineTo(w * .62, -1.03); c.moveTo(w * .66, -1.03); c.lineTo(w * .7, -1.03); c.stroke();
  /* Glaskante um die Arena */
  kasten(c, -.13, -.13, w + .26, h + .26, .1); c.fillStyle = '#0F1A52'; c.fill(); kasten(c, -.09, -.09, w + .18, h + .18, .07); c.fillStyle = '#D9EEFF'; c.fill(); kasten(c, -.03, -.03, w + .06, h + .06, .03); c.fillStyle = '#5B77B6'; c.fill();
  if (fein) { /* Drehknopf und Zettel */
    c.save(); c.translate(w - .75, -.62); oval(c, .03, .05, .33, .33); mal(c, 'rgba(8,12,44,.45)'); oval(c, 0, 0, .31, .31); mal(c, '#DCE7F7', KONTUR, .03); c.strokeStyle = '#8FA2C9'; c.lineWidth = .025; c.beginPath(); for (let i = 0; i < 9; i++) { const a = 2.4 + i * .58; c.moveTo(Math.cos(a) * .25, Math.sin(a) * .25); c.lineTo(Math.cos(a) * .29, Math.sin(a) * .29); } c.stroke(); c.rotate(.9); kasten(c, -.06, -.2, .12, .4, .05); mal(c, '#F2684E', KONTUR, .02); c.restore();
    kasten(c, w - 3.35, -.82, 2.2, .4, .08); mal(c, '#22306E'); c.fillStyle = '#DCEEFF'; c.font = '700 .19px "Trebuchet MS", "Segoe UI", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('kalt · kälter · egal', w - 2.25, -.61, 2);
    c.save(); c.translate(1.9, h + .62); c.rotate(-.06); c.fillStyle = 'rgba(8,12,44,.4)'; c.fillRect(-.93, -.2, 1.9, .5); c.fillStyle = '#FFE07A'; c.fillRect(-.98, -.25, 1.9, .48); c.fillStyle = '#3A2E6B'; c.font = '700 italic .22px "Trebuchet MS", "Segoe UI", sans-serif'; c.fillText('Meins! Nicht essen.', -.03, 0, 1.75); c.restore();
  }
  c.restore();
}
/* Lebensmittel im Dämmerlicht: Fußpunkt (0,0), etwa 1.4 hoch */
const FARN = ['#5E6FB8', '#7A5FA8', '#3F7F9A', '#A8697A', '#A88A5A'];
const flasche = (c, z) => { const f = FARN[(z * 5) | 0]; c.beginPath(); c.moveTo(-.3, 0); c.lineTo(-.32, -.95); c.quadraticCurveTo(-.3, -1.25, -.12, -1.4); c.lineTo(-.11, -1.75); c.lineTo(.11, -1.75); c.lineTo(.12, -1.4); c.quadraticCurveTo(.3, -1.25, .32, -.95); c.lineTo(.3, 0); c.closePath(); mal(c, f, KONTUR, .04); kasten(c, -.15, -1.9, .3, .2, .05); mal(c, '#C9785A', KONTUR, .03); c.fillStyle = 'rgba(236,244,255,.7)'; c.fillRect(-.3, -.8, .6, .45); c.fillStyle = f; c.fillRect(-.2, -.66, .4, .06); c.fillRect(-.2, -.54, .26, .05); glanz(c, -.2, -1.15, .22, .06, .6); };
const karton = (c, z) => { const f = z > .5 ? '#6F9BD0' : '#C47F78'; c.beginPath(); c.moveTo(-.42, 0); c.lineTo(-.42, -1.05); c.lineTo(-.26, -1.4); c.lineTo(.3, -1.4); c.lineTo(.42, -1.05); c.lineTo(.42, 0); c.closePath(); mal(c, '#C5D3EA', KONTUR, .04); c.fillStyle = f; c.beginPath(); c.moveTo(-.42, -.62); c.quadraticCurveTo(-.05, -.86, .42, -.56); c.lineTo(.42, 0); c.lineTo(-.42, 0); c.fill(); kasten(c, -.28, -1.58, .6, .2, .03); mal(c, '#DDE8F8', KONTUR, .035); c.strokeStyle = 'rgba(40,56,120,.4)'; c.lineWidth = .03; c.beginPath(); c.moveTo(-.42, -1.05); c.lineTo(.42, -1.05); c.stroke(); glanz(c, -.3, -.92, .2, .05, .6); };
const eier = c => { for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(-.5 + i * .5, -.42, .2, .27, 0, 0, TAU); mal(c, i === 1 ? '#D9B49A' : '#D6DCEC', KONTUR, .035); glanz(c, -.57 + i * .5, -.56, .05, .05, .8); } kasten(c, -.8, -.36, 1.6, .36, .1); mal(c, '#7C8FC8', KONTUR, .04); };
const kaese = c => { c.beginPath(); c.moveTo(-.65, 0); c.lineTo(-.65, -.45); c.lineTo(.5, -.85); c.quadraticCurveTo(.72, -.7, .7, -.45); c.lineTo(.7, 0); c.closePath(); mal(c, '#C9A052', KONTUR, .04); c.fillStyle = '#E3C27A'; c.beginPath(); c.moveTo(-.62, -.45); c.lineTo(.5, -.83); c.quadraticCurveTo(.69, -.7, .69, -.45); c.fill(); c.fillStyle = '#94703A'; for (const [x, y, r] of [[-.3, -.2, .1], [.15, -.28, .07], [.42, -.14, .11]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } };
const zitrone = c => { c.beginPath(); c.ellipse(0, -.4, .46, .42, -.15, 0, TAU); mal(c, '#BFA94A', KONTUR, .04); c.beginPath(); c.ellipse(0, -.42, .36, .33, -.15, 0, TAU); c.fillStyle = '#E8DFA0'; c.fill(); c.strokeStyle = '#BFA94A'; c.lineWidth = .04; c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * .785 - .15; c.moveTo(-Math.cos(a) * .3, -.42 - Math.sin(a) * .28); c.lineTo(Math.cos(a) * .3, -.42 + Math.sin(a) * .28); } c.stroke(); };
const gemuese = (c, x, y, z) => { c.save(); c.translate(x, y); c.rotate((z - .5) * .9); if (z < .36) { c.beginPath(); c.moveTo(-.17, .3); c.lineTo(-.2, -.3); c.quadraticCurveTo(0, -.46, .2, -.3); c.lineTo(.17, .3); c.closePath(); mal(c, '#D98A4E', KONTUR, .035); for (const d of [-.5, 0, .5]) strich(c, '#5F9A55', .09, 0, -.38, d * .4, -.78); } else if (z < .68) { oval(c, 0, 0, .36, .34); mal(c, '#7FA857', KONTUR, .035); c.strokeStyle = '#B7D08A'; c.lineWidth = .035; c.beginPath(); c.arc(-.05, .1, .24, 3.6, 5.6); c.moveTo(.02, .2); c.lineTo(.02, -.26); c.stroke(); } else { oval(c, 0, 0, .3, .28); mal(c, '#B4525A', KONTUR, .035); strich(c, '#5F9A55', .07, -.12, -.27, 0, -.3, .13, -.26); glanz(c, -.14, -.1, .08, .05, .7); } c.restore(); };
const topf = c => { kasten(c, -.6, -.72, 1.2, .72, .14); mal(c, '#8C6A9E', KONTUR, .04); strich(c, KONTUR, .14, -.62, -.45, -.8, -.45); strich(c, KONTUR, .14, .62, -.45, .8, -.45); c.beginPath(); c.ellipse(0, -.74, .64, .17, 0, 0, TAU); mal(c, '#A98ABB', KONTUR, .04); oval(c, 0, -.93, .1, .07); mal(c, '#E0B25A', KONTUR, .03); glanz(c, -.44, -.52, .2, .06, .5); };

/* ---------- Gärendes Einmachglas ---------- */
function bombe(c, cx, cy, s, t, u) {
  const p = Math.sin(t * 6 + u * u * 34), k = 1 + p * (.03 + u * .05) + u * .05, not = u > .72 && Math.sin(u * 150) > 0, wolb = .02 + u * .16 + p * (.004 + u * .012), fein = s >= 34;
  c.save(); c.translate(cx, cy + s * .02); c.scale(s, s);
  oval(c, .04, .33, .35, .09); mal(c, SCHATTEN); c.translate(0, .34); c.scale(k, 1 + (k - 1) * .5); c.translate(0, -.34); if (u > .6) c.rotate(Math.sin(t * 47) * .05 * (u - .5) * 2);
  const B = .33 + .02 * u; c.beginPath(); c.moveTo(-.24, -.18); c.quadraticCurveTo(-B, -.12, -B, 0); c.lineTo(-.32, .24); c.quadraticCurveTo(-.31, .34, -.2, .34); c.lineTo(.2, .34); c.quadraticCurveTo(.31, .34, .32, .24); c.lineTo(B, 0); c.quadraticCurveTo(B, -.12, .24, -.18); c.closePath(); mal(c, '#E6F6C8', KONTUR, .042);
  /* Gebräu */
  c.beginPath(); c.moveTo(-.3, -.07); c.quadraticCurveTo(-.15, -.11 + p * .015, 0, -.075); c.quadraticCurveTo(.15, -.04 - p * .015, .3, -.08); c.lineTo(.285, .22); c.quadraticCurveTo(.28, .305, .19, .305); c.lineTo(-.19, .305); c.quadraticCurveTo(-.28, .305, -.285, .22); c.closePath(); c.fillStyle = not ? '#FF8A2E' : '#A9CC1C'; c.fill();
  c.fillStyle = not ? '#FFD94A' : '#D5EC3A'; c.beginPath(); c.ellipse(-.05, .06, .17, .17, 0, 0, TAU); c.fill();
  oval(c, .13, .17, .085, .075, .3); mal(c, '#5F8F2A'); oval(c, .13, .17, .05, .042, .3); mal(c, '#CDE98A'); oval(c, -.13, .2, .07, .055, -.3); mal(c, '#F2684E'); if (fein) { oval(c, .06, .02, .055, .045); mal(c, '#F2684E'); }
  /* Blasen steigen, je später desto wilder */
  c.fillStyle = '#FBFFE0'; c.beginPath(); for (let i = 0; i < 5; i++) { const v = (t * (.5 + i * .09) + u * 2 + i * .37) % 1, X = -.2 + i * .1 + Math.sin(t * 4 + i) * .015, r = .02 + (i % 3) * .008 + u * .012; c.moveTo(X + r, .28 - v * .36); c.arc(X, .28 - v * .36, r, 0, TAU); } c.fill();
  glanz(c, -.225, -.03, .16, .055, .95);
  /* Schaum quillt unter dem Gummi hervor */
  if (u > .4) { const q = (u - .4) / .6; c.beginPath(); for (let i = 0; i < 6; i++) { const X = -.25 + i * .1, r = (.035 + (i * 7 % 5) * .008) * (.6 + q) + p * .004, Y = -.15 + (i % 2) * .05 * q; c.moveTo(X + r, Y); c.arc(X, Y, r, 0, TAU); } mal(c, '#F7FFD0', KONTUR, .02); }
  /* Gummiring mit Lasche, gewölbter Deckel, Bügel */
  kasten(c, -.275, -.245, .55, .085, .04); mal(c, '#F2553F', KONTUR, .034); c.beginPath(); c.ellipse(.31, -.18, .05, .035, .5, 0, TAU); mal(c, '#F2553F', KONTUR, .024);
  c.beginPath(); c.moveTo(-.25, -.245); c.quadraticCurveTo(-.23, -.26 - wolb, -.05, -.28 - wolb); c.quadraticCurveTo(.23, -.27 - wolb, .25, -.245); c.closePath(); mal(c, not ? '#FFF1B0' : '#CFDCF0', KONTUR, .034);
  c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-.09, -.262 - wolb * .62, .085, .012 + wolb * .12, -.16, 0, TAU); c.fill();
  c.strokeStyle = '#5A6796'; c.lineWidth = .03; c.beginPath(); c.moveTo(-.29, -.1); c.quadraticCurveTo(-.33, -.24, -.2, -.27 - wolb * .8); c.stroke();
  if (u > .55) { c.strokeStyle = '#FBFFE0'; c.lineWidth = .035; c.lineCap = 'round'; const v = (t * 3) % 1; c.beginPath(); for (const d of [-1, 1]) { c.moveTo(d * (.33 + v * .05), -.26 - v * .04); c.lineTo(d * (.4 + v * .07), -.32 - v * .07); } c.stroke(); }
  c.restore();
}

/* ---------- Gärschwall ---------- */
const SCHAUM = [[1, '#47690F'], [.89, '#8FBF1A'], [.66, '#D9F03C'], [.4, '#FFFFEE']];
function flamme(c, cx, cy, s, bits, u, t) {
  const e = u < .12 ? .55 + u / .12 * .45 : u < .55 ? 1 : 1 - (u - .55) / .45 * .72, ein = bits === 1 || bits === 2 || bits === 4 || bits === 8;
  c.save(); c.translate(cx, cy); c.scale(s, s); if (u > .85) c.globalAlpha = (1 - u) / .15;
  const lo = bits & 8 ? .5 : .75, ro = bits & 2 ? .5 : .75, oo = bits & 1 ? .5 : .75, uo = bits & 4 ? .5 : .75; c.beginPath(); c.rect(-lo, -oo, lo + ro, oo + uo); c.clip();
  for (let l = 0; l < 4; l++) {
    const [k, farbe] = SCHAUM[l], w = .335 * e * k, r0 = .1 * e * (.55 + k * .45);
    c.beginPath(); c.rect(-w, -w, 2 * w, 2 * w);
    const blub = (x, y, i) => { const r = r0 * (1 + .28 * Math.sin(t * 9 + i * 2.4 + u * 5)); c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); };
    for (let d = 0; d < 4; d++) {
      const nx = d === 1 ? 1 : d === 3 ? -1 : 0, ny = d === 0 ? -1 : d === 2 ? 1 : 0, qx = -ny, qy = nx;
      if (bits & (1 << d)) {
        if (nx) c.rect(nx > 0 ? 0 : -.51, -w, .51, 2 * w); else c.rect(-w, ny > 0 ? 0 : -.51, 2 * w, .51);
        /* die Blase auf der Feldkante hat überall dieselbe Phase, sonst reißt die Naht auf */
        for (let i = 0; i < 2; i++) { const a = .36 + i * .14; blub(nx * a + qx * w, ny * a + qy * w, i ? 7 : d * 5 + 1); blub(nx * a - qx * w, ny * a - qy * w, i ? 7 : d * 5 + 2); }
      } else { const aus = ein && bits & (1 << ((d + 2) % 4)) ? .08 * e * k : 0; if (aus) { if (nx) c.rect(nx > 0 ? 0 : -w - aus, -w * .7, w + aus, w * 1.4); else c.rect(-w * .7, ny > 0 ? 0 : -w - aus, w * 1.4, w + aus); } for (let i = 0; i < 4; i++) { const b = -w + 2 * w * i / 3, a = w + aus * (i % 3 ? 1 : .25) - r0 * .12; blub(nx * a + qx * b, ny * a + qy * b, d * 7 + i); } }
    }
    c.fillStyle = farbe; c.fill();
  }
  /* einzelne Blasen mit Glanzpunkt */
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + .6 + zu(.4, i) * .6, q = .2 + ((t * .7 + i * .29) % 1) * .16, r = (.045 + .02 * (i % 2)) * e; c.fillStyle = i % 2 ? '#F6FFB8' : '#C6E22E'; c.beginPath(); c.arc(Math.cos(a) * q, Math.sin(a) * q, r, 0, TAU); c.fill(); c.strokeStyle = '#5F8A12'; c.lineWidth = .016; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(Math.cos(a) * q - r * .3, Math.sin(a) * q - r * .35, r * .32, 0, TAU); c.fill(); }
  c.restore();
}

/* ---------- Essensreste ---------- */
const REST = { kaese: ['#FFD04A', '#C98A17', '#7A4A08'], gurke: ['#86C64C', '#4E8A2C', '#26501A'], nudel: ['#F8E2A4', '#D8A850', '#8A5A22'], ei: ['#FFFDF6', '#D5DCEC', '#5F6A92'], russ: ['#4A4552', '#2A2632', '#121018'] };
const ARTEN = ['kaese', 'gurke', 'nudel', 'ei'];
/* Kopf des Rests, Ursprung an der Dosenkante, wächst nach oben bis etwa -0.32 */
function rest(c, art, sicht, farben, fein) {
  const [hell, mittel, tief] = farben, russ = farben === REST.russ;
  if (art === 'kaese') {
    c.beginPath(); c.moveTo(-.29, .08); c.lineTo(-.29, -.13); c.lineTo(.19, -.33); c.quadraticCurveTo(.29, -.26, .29, -.13); c.lineTo(.29, .08); c.closePath(); mal(c, hell, tief, .026);
    c.fillStyle = mittel; c.beginPath(); c.arc(-.2, -.02, .05, 0, TAU); c.moveTo(.234, -.23); c.arc(.2, -.23, .034, 0, TAU); if (sicht === 1) { c.moveTo(.11, -.06); c.arc(.05, -.06, .06, 0, TAU); c.moveTo(-.04, -.16); c.arc(-.08, -.16, .04, 0, TAU); } c.fill();
    if (fein && sicht !== 1) strich(c, 'rgba(255,255,255,.75)', .03, -.2, -.13, .06, -.24);
  } else if (art === 'gurke') {
    c.beginPath(); c.moveTo(-.2, .08); c.lineTo(-.21, -.12); c.bezierCurveTo(-.2, -.4, .2, -.4, .21, -.12); c.lineTo(.2, .08); c.closePath(); mal(c, hell, tief, .026);
    c.fillStyle = mittel; c.beginPath(); const w = (x, y) => { c.moveTo(x + .022, y); c.arc(x, y, .022, 0, TAU); }; w(-.15, -.05); w(.15, -.02); w(-.1, -.27); w(.09, -.29); w(.16, -.18); w(-.17, -.17); if (sicht === 1) { w(0, -.15); w(-.05, -.04); w(.06, -.08); } c.fill(); c.strokeStyle = '#E8F7B0'; c.lineWidth = .03; c.lineCap = 'round'; c.beginPath(); c.moveTo(-.13, -.2); c.quadraticCurveTo(-.11, -.3, -.02, -.31); c.stroke();
  } else if (art === 'nudel') {
    c.beginPath(); c.moveTo(-.29, .08); c.bezierCurveTo(-.36, -.14, -.24, -.33, 0, -.33); c.bezierCurveTo(.24, -.33, .36, -.14, .29, .08); c.closePath(); mal(c, hell, tief, .026);
    c.strokeStyle = mittel; c.lineWidth = .02; c.beginPath(); c.arc(-.16, -.12, .1, .5, 4.4); c.moveTo(.27, -.12); c.arc(.17, -.12, .1, 0, 3.6); c.moveTo(-.25, .02); c.quadraticCurveTo(0, -.08, .26, .02); c.moveTo(-.13, -.28); c.quadraticCurveTo(.02, -.2, .18, -.27); if (sicht === 1) { c.moveTo(.1, -.12); c.arc(0, -.12, .1, 0, 5); } c.stroke();
    c.fillStyle = russ ? tief : '#E8442E'; c.beginPath(); c.moveTo(-.18, -.28); c.quadraticCurveTo(0, -.38, .19, -.27); c.quadraticCurveTo(.17, -.2, .1, -.24); c.quadraticCurveTo(.06, -.17, 0, -.23); c.quadraticCurveTo(-.08, -.19, -.1, -.24); c.quadraticCurveTo(-.16, -.21, -.18, -.28); c.fill();
  } else {
    c.beginPath(); c.moveTo(-.28, .08); c.bezierCurveTo(-.4, -.04, -.3, -.15, -.25, -.2); c.bezierCurveTo(-.2, -.36, -.02, -.28, .06, -.33); c.bezierCurveTo(.2, -.38, .3, -.24, .27, -.15); c.bezierCurveTo(.38, -.06, .32, .04, .28, .08); c.closePath(); mal(c, hell, tief, .026);
    c.fillStyle = russ ? mittel : '#FFB21E'; c.beginPath(); c.ellipse(.0, -.13, .185, .145, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-.09, -.22, .05, .022, -.5, 0, TAU); c.fill();
  }
}
/* x2 = null: nur ein Auge (Seitenansicht) */
function augen(c, x1, x2, y, o, tief) {
  const r = o.angst ? .082 : .07, pr = o.angst ? .022 : .035, zwei = x2 !== null;
  if (o.zwinker) { strich(c, tief, .032, x1 - .05, y, x1 + .05, y + .01); if (zwei) strich(c, tief, .032, x2 - .05, y + .01, x2 + .05, y); return; }
  c.fillStyle = '#fff'; c.strokeStyle = tief; c.lineWidth = .024; c.beginPath(); c.arc(x1, y, r, 0, TAU); if (zwei) { c.moveTo(x2 + r, y); c.arc(x2, y, r, 0, TAU); } c.stroke(); c.fill();
  c.fillStyle = '#161228'; c.beginPath(); c.arc(x1 + o.px, y + .014, pr, 0, TAU); if (zwei) { c.moveTo(x2 + o.px + pr, y + .014); c.arc(x2 + o.px, y + .014, pr, 0, TAU); } c.fill();
  if (o.angst) { strich(c, tief, .03, x1 - .06, y - .1, x1 + .04, y - .125); if (zwei) strich(c, tief, .03, x2 - .04, y - .125, x2 + .06, y - .1); }
  else if (!o.froh) { strich(c, tief, .045, x1 - .075, y - .075, x1 + .06, y - .03); if (zwei) strich(c, tief, .045, x2 - .06, y - .03, x2 + .075, y - .075); }
}
const deckel = (c, f, b) => { kasten(c, -b, -.05, b * 2, .095, .045); mal(c, f.voll, f.dunkel, .026); c.fillStyle = f.hell; c.beginPath(); c.roundRect(-b + .03, -.04, b * 2 - .06, .035, .017); c.fill(); };

function dose(c, s, f, o = {}) {
  const { t, z, farbe: fb } = f, lauf = f.gang >= 0, froh = f.stimmung === 'jubel', angst = f.stimmung === 'angst', fein = s >= 34, art = ARTEN[(z * 3.999) | 0], farben = o.russ ? REST.russ : REST[art];
  const w = lauf ? Math.sin(f.gang * TAU) : 0, w2 = lauf ? Math.cos(f.gang * TAU) : 0, sprung = froh ? Math.abs(Math.sin(t * 7 + z * 6)) * .22 : 0, wipp = lauf ? Math.abs(w) * .045 : 0, atem = lauf || froh || angst ? 0 : Math.sin(t * 2.2 + z * 9) * .012;
  const seite = f.blick === 2 || f.blick === 4, hinten = f.blick === 1, au = { angst, froh, px: seite ? .02 : 0, zwinker: !angst && !froh && Math.sin(t * 1.2 + z * 50) > .985 };
  if (angst) c.translate(Math.sin(t * 58 + z * 9) * .015, 0); if (f.blick === 4) c.scale(-1, 1); c.translate(0, -sprung);
  const fuss = (x, hoch, vor) => { const y = .32 - hoch; strich(c, fb.dunkel, .1, x * .9, .16, x + vor, y - .02); oval(c, x + vor + (seite ? .035 : 0), y, .1, .052); mal(c, fb.dunkel); c.fillStyle = fb.voll; c.beginPath(); c.ellipse(x + vor + (seite ? .03 : 0), y - .012, .072, .026, 0, 0, TAU); c.fill(); };
  if (seite) { fuss(.12, Math.max(0, w2) * .06, w * .12); fuss(-.12, Math.max(0, -w2) * .06, -w * .12); } else { fuss(-.18, Math.max(0, w) * .08, 0); fuss(.18, Math.max(0, -w) * .08, 0); }
  c.translate(0, .15 - wipp); c.rotate(w * (seite ? .03 : .055)); c.translate(0, -.2);
  const arm = (x, d) => { const y = .03, hx = x + d * (froh ? .07 : angst ? -.06 : .06), hy = froh ? -.26 + Math.sin(t * 14 + d) * .03 : angst ? -.1 : .15 + w * .03 * d; strich(c, fb.dunkel, .075, x, y, x + d * .07, (y + hy) / 2, hx, hy); c.fillStyle = fb.hell; c.strokeStyle = fb.dunkel; c.lineWidth = .025; c.beginPath(); c.arc(hx, hy, .048, 0, TAU); c.fill(); c.stroke(); };
  const setzHut = b => { if (!f.hut) return; c.save(); c.translate(0, -.045); if (f.blick === 4) c.scale(-1, 1); c.scale(1 / s, 1 / s); hut(c, f.hut, 0, 0, b * s, f.blick, fb); c.restore(); };
  const B = seite ? .36 : .4, auf = angst ? .2 : .3 + atem + (froh ? .05 + sprung * .5 : 0) + wipp * .6;
  /* dunkles Doseninneres, davor der Rest */
  if (!o.ohneDeckel) { c.fillStyle = '#1A1238'; c.beginPath(); if (seite) { c.moveTo(-B + .03, -.02); c.lineTo(-B + .02, -.14); c.lineTo(B - .1, -.09 - .6 * Math.tan(auf * 1.45)); c.lineTo(B - .06, -.02); } else { c.moveTo(-B + .04, 0); c.lineTo(-B + .05, -.08 - auf); c.lineTo(B - .05, -.08 - auf); c.lineTo(B - .04, 0); } c.fill(); }
  c.save(); c.translate(seite ? .07 : 0, angst ? .06 : -.025 + atem); rest(c, art, hinten ? 1 : 3, farben, fein);
  if (!hinten && !o.blind) {
    augen(c, seite ? .13 : -.09, seite ? null : .09, -.14, au, farben[2]); const mx = seite ? .17 : 0, mb = seite ? .055 : .09;
    if (froh) { c.fillStyle = '#6A1626'; c.beginPath(); c.moveTo(mx - mb, -.055); c.quadraticCurveTo(mx, -.035, mx + mb, -.055); c.quadraticCurveTo(mx + mb * .7, .03, mx, .03); c.quadraticCurveTo(mx - mb * .7, .03, mx - mb, -.055); c.fill(); }
    else { c.strokeStyle = farben[2]; c.lineWidth = .03; c.beginPath(); c.moveTo(mx - .055, -.02); c.quadraticCurveTo(mx, -.055, mx + .055, -.02); c.stroke(); }
  }
  c.restore();
  /* Dose */
  const wanne = () => { c.beginPath(); c.moveTo(-B, -.05); c.lineTo(-B + .035, .17); c.quadraticCurveTo(-B + .05, .255, -B + .13, .255); c.lineTo(B - .13, .255); c.quadraticCurveTo(B - .05, .255, B - .035, .17); c.lineTo(B, -.05); c.closePath(); };
  wanne(); mal(c, fb.voll, fb.dunkel, .03);
  c.save(); c.globalAlpha *= .42; c.fillStyle = fb.dunkel; c.beginPath(); c.moveTo(-B + .035, .16); c.quadraticCurveTo(0, .235, B - .035, .14); c.lineTo(B - .04, .19); c.quadraticCurveTo(B - .05, .255, B - .13, .255); c.lineTo(-B + .13, .255); c.quadraticCurveTo(-B + .05, .255, -B + .035, .17); c.fill(); c.restore();
  kasten(c, -B - .03, -.085, B * 2 + .06, .085, .04); mal(c, fb.voll, fb.dunkel, .026); c.fillStyle = fb.hell; c.beginPath(); c.roundRect(-B, -.075, B * 2, .032, .016); c.fill();
  if (hinten) { c.fillStyle = fb.dunkel; c.beginPath(); c.roundRect(-.24, -.11, .11, .1, .02); c.roundRect(.13, -.11, .11, .1, .02); c.fill(); if (fein) { c.strokeStyle = fb.dunkel; c.lineWidth = .025; c.beginPath(); for (let i = -2; i < 3; i++) { c.moveTo(i * .09, .06); c.lineTo(i * .09, .17); } c.stroke(); } }
  else { c.fillStyle = 'rgba(255,255,255,.88)'; c.beginPath(); c.roundRect(-B + .055, .025, .05, .11, .025); c.fill(); if (fein) { c.beginPath(); c.arc(-B + .085, .175, .02, 0, TAU); c.fill(); /* Kreppband mit Gekritzel */ c.save(); c.translate(seite ? .1 : .08, .1); c.rotate(-.07); c.fillStyle = '#F3EAD0'; c.fillRect(-.14, -.05, .28, .1); c.strokeStyle = '#3A2E6B'; c.lineWidth = .02; c.beginPath(); c.moveTo(-.1, .015); c.lineTo(-.07, -.02); c.lineTo(-.04, .015); c.lineTo(-.01, -.02); c.moveTo(.03, 0); c.lineTo(.1, -.005); c.stroke(); c.restore(); } }
  if (seite) arm(.02, froh ? .6 : lauf ? w * 1.4 : .3); else { arm(-B + .01, -1); arm(B - .01, 1); }
  if (!o.ohneDeckel) { c.save(); if (seite) { c.translate(-B + .02, -.13); c.rotate(-auf * 1.45 - w * .04); c.translate(B - .04, -.01); deckel(c, fb, B); setzHut(.48); } else { c.translate(0, -.085 - auf); c.rotate((hinten ? 0 : (z - .5) * .16) + w * .07 + (froh ? Math.sin(t * 9) * .1 : 0)); deckel(c, fb, B + .02); setzHut(.54); } c.restore(); }
}

/* Raus: Deckel fliegt ab, Dose kippt verrußt um, der Rest zerläuft beleidigt */
function raus(c, s, f) {
  const u = f.u, fb = f.farbe, art = ARTEN[(f.z * 3.999) | 0], kipp = klemme((u - .28) / .22, 0, 1);
  c.globalAlpha *= klemme((1 - u) * 4, 0, 1);
  c.save(); c.translate(.2 * kipp, .31); c.rotate(1.45 * kipp * kipp); c.translate(-.12 * kipp, -.33);
  dose(c, s, { ...f, stimmung: 'angst', gang: -1, blick: 3, farbe: u < .12 ? fb : { hell: fb.voll, voll: u < .2 ? '#5A5266' : fb.dunkel, dunkel: '#17131F' } }, { ohneDeckel: true, russ: true, blind: kipp > .4 }); c.restore();
  if (kipp > .4) { /* Pfütze mit Augen */ const k = klemme((u - .36) / .3, 0, 1), b = .55 + k * .55; c.save(); c.translate(-.12 - k * .08, .28); c.scale(b, 1); c.beginPath(); c.moveTo(-.34, .07); c.bezierCurveTo(-.36, -.06, -.18, -.13, 0, -.13); c.bezierCurveTo(.16, -.13, .34, -.05, .33, .07); c.bezierCurveTo(.2, .11, -.2, .11, -.34, .07); mal(c, REST[art][0], REST[art][2], .025); c.scale(1 / b, 1); augen(c, -.12, .06, -.08, { px: 0, zwinker: u > .74 }, REST[art][2]); c.restore(); }
  c.save(); const k = Math.min(1, u * 1.15); c.translate(-k * .5 + .05, -.4 - Math.sin(k * Math.PI) * .85 + k * .55); c.rotate(-k * 11); deckel(c, fb, .42); if (f.hut) { c.scale(1 / s, 1 / s); hut(c, f.hut, 0, -.045 * s, .5 * s, 3, fb); } c.restore();
  if (u < .5) { c.globalAlpha *= (1 - u * 2) * .8; c.fillStyle = '#D8E4F4'; c.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.3, r = .08 + u * .2, X = Math.cos(a) * u * .8, Y = -.2 + Math.sin(a) * u * .6 - u * .5; c.moveTo(X + r, Y); c.arc(X, Y, r, 0, TAU); } c.fill(); }
}

/* ---------- Kalter Dampf ---------- */
let dunst = null;
const schwade = (c, x, y, g, a) => { if (!dunst) { dunst = c.createRadialGradient(0, 0, 0, 0, 0, 1); dunst.addColorStop(0, 'rgba(232,245,255,1)'); dunst.addColorStop(.5, 'rgba(226,242,255,.45)'); dunst.addColorStop(1, 'rgba(220,238,255,0)'); } c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(g, g * .36); c.fillStyle = dunst; c.fillRect(-1, -1, 2, 2); c.restore(); };
function stimmung(c, B, H, t) {
  c.save(); const g = Math.min(B, H) * .11;
  for (let i = 0; i < 4; i++) { const x = ((zu(.7, i) + t * (.012 + i * .003)) % 1.3 - .15) * B, y = (i < 2 ? .06 + i * .07 : .9 + (i - 2) * .06) * H + Math.sin(t * .4 + i * 2) * g * .2; schwade(c, x, y, g * (1.9 + zu(.2, i) * .8), .2); }
  c.strokeStyle = 'rgba(236,248,255,.75)'; c.lineWidth = Math.max(1, g * .018); c.beginPath(); for (let i = 0; i < 6; i++) { const x = ((zu(.5, i) + Math.sin(t * .3 + i) * .02 + 1) % 1) * B, y = ((zu(.9, i) + t * (.014 + i * .002)) % 1.05) * H, r = g * (.05 + .03 * Math.sin(t * 3 + i * 2)); for (let k = 0; k < 3; k++) { const a = k * 1.047 + t * .4 + i; c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } } c.stroke(); c.restore();
}

/* ---------- Karte ---------- */
function karte(c, B, H, t) {
  c.save(); c.beginPath(); c.rect(0, 0, B, H); c.clip(); c.scale(H, H); const W = B / H, eng = klemme(W / 1.5, .55, 1), M = W * .42, T = W * .77;
  c.fillStyle = '#0B1033'; c.fillRect(0, 0, W, 1);
  /* offener Kühlschrank */
  kasten(c, W * .05, -.2, T - W * .05, 1.4, .07); c.fillStyle = verlauf(c, 0, 1, '#A9D4F5', '#6E9BDB', '#4A6DB8'); c.fill(); c.strokeStyle = '#DDF0FF'; c.lineWidth = .018; c.stroke();
  const g = c.createRadialGradient(M, .02, 0, M, .02, .8); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.3, 'rgba(214,240,255,.5)'); g.addColorStop(1, 'rgba(120,170,240,0)'); c.fillStyle = g; c.fillRect(W * .05, 0, T - W * .05, 1);
  kasten(c, M - .1, -.03, .2, .075, .03); mal(c, '#FFFFFF', '#8FB4E4', .006);
  /* obere Ablage */
  const st = (x, y, k, fn, z) => { c.save(); c.translate(x, y); c.scale(k, k); fn(c, z); c.restore(); }, n = Math.max(3, Math.round(W * 3.8));
  for (let i = 0; i < n; i++) { const x = W * .11 + (T - W * .2) * i / (n - 1), f = [flasche, eier, karton, kaese, flasche, topf, zitrone][i % 7]; if (Math.abs(x - M) < .13) continue; st(x, .36, .165, f, zu(.4, i)); }
  c.fillStyle = 'rgba(232,248,255,.85)'; c.fillRect(W * .055, .355, T - W * .06, .014); c.fillStyle = 'rgba(40,66,140,.35)'; c.fillRect(W * .055, .369, T - W * .06, .03);
  /* untere Ablage */
  c.fillStyle = '#87A3D0'; c.beginPath(); c.moveTo(W * .055, .7); c.lineTo(T - W * .005, .7); c.lineTo(T + W * .03, 1.02); c.lineTo(W * .02, 1.02); c.fill(); c.strokeStyle = 'rgba(222,240,255,.35)'; c.lineWidth = .009; c.beginPath(); for (let i = 0; i < 14; i++) { const v = i / 13; c.moveTo(W * .07 + v * (T - W * .09), .7); c.lineTo(W * .02 + v * (T + W * .01), 1.02); } c.stroke();
  const auf = (x, y, s, fn) => { c.save(); c.scale(1 / H, 1 / H); fn(x * H, y * H, s * H); c.restore(); }, sch = (x, y, r) => { oval(c, x, y, r, r * .26); mal(c, SCHATTEN); };
  sch(M - .3 * eng - .13, .79, .15); auf(M - .42 * eng - .13, .55, .25, (x, y, s) => { weich(c, x, y, s, 0, 0, .83); weich(c, x + s * .62, y + s * .1, s, 0, 0, .27); });
  sch(M + .25 * eng + .14, .775, .13); auf(M + .25 * eng, .5, .24, (x, y, s) => fest(c, x, y + s * .2, s, 0, 0, .4));
  auf(M + .385 * eng, .79, .29 * eng + .03, (x, y, s) => bombe(c, x, y, s, t, .35 + .25 * Math.sin(t * .9)));
  sch(M - .02, .74 + .36 * (.47 * eng + .06), .2 * eng + .02); auf(M - .03, .74, .47 * eng + .06, (x, y, s) => D.figur(c, x, y, s, { farbe: FARBEN[0], hut: 0, blick: 3, gang: -1, t, z: .1, stimmung: 'normal', u: 0 }));
  /* Dampf quillt über die Kante */
  for (let i = 0; i < 5; i++) schwade(c, W * (i / 4) * .9 + Math.sin(t * .5 + i) * .06, .98 + Math.sin(t * .7 + i * 2) * .015, .34 + zu(.3, i) * .1, .6);
  /* Tür und dunkle Küche, die Uhr zeigt Mitternacht */
  const licht = c.createLinearGradient(T, 0, W, 0); licht.addColorStop(0, 'rgba(120,170,240,.38)'); licht.addColorStop(1, 'rgba(60,90,190,0)'); c.fillStyle = licht; c.fillRect(T + .01, 0, W - T, 1);
  c.fillStyle = '#1B2766'; c.beginPath(); c.moveTo(T + W * .05, -.1); c.lineTo(T + W * .1, -.1); c.lineTo(T + W * .15, 1.1); c.lineTo(T + W * .07, 1.1); c.fill(); strich(c, '#A9D0F8', .012, T + W * .05, -.1, T + W * .07, 1.1);
  const ur = Math.min(.1, W * .075), ux = W * .925, uy = .24; oval(c, ux, uy, ur, ur); mal(c, '#F3E7C6', '#5C3B22', .012); strich(c, '#2A2140', ur * .16, ux, uy + ur * .12, ux, uy - ur * .52); strich(c, '#2A2140', ur * .09, ux, uy, ux + ur * .02, uy - ur * .78); strich(c, '#D9483A', ur * .06, ux, uy, ux + Math.sin(Math.floor(t) * .105) * ur * .75, uy - Math.cos(Math.floor(t) * .105) * ur * .75);
  c.restore();
}

const D = {
  id: 'kuehlschrank', schrift: '#0B1033', farben: F, flammenfarben: ['#FFFFEE', '#D9F03C', '#5F8A12'],
  boden, fest, weich, zerfall, extra, rand, bombe, flamme,
  figur(c, cx, cy, s, f) { c.save(); c.translate(cx, cy); c.scale(s, s); if (f.stimmung === 'raus') raus(c, s, f); else dose(c, s, f); c.restore(); },
  stimmung, karte,
};
export default D;
