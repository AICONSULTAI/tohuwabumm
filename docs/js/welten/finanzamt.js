/* Maulwurf-Finanzamt: Tusche und Stempelfarbe auf Formularpapier.
   Gezeichnet wird in Feldeinheiten (1 = Feldbreite); schrift() und hut() rechnen auf Pixel zurück. */
import { hut } from '../huete.js';

const TAU = Math.PI * 2, { sin, cos, abs, min, max, floor } = Math;
const TUSCHE = '#1C2130', PAPIER = '#F6EFDC', ROT = '#C62F2A', BLAU = '#2B4A9B', MESSING = '#D2A544', MESSINGTIEF = '#7D5A1C';
const DURCHSCHLAG = ['#F0DDA6', '#EFB4AE', '#BDD5AF', '#F6EFDC', '#B4C8E0'];
const FELL = '#7C655E', FELLTIEF = '#5A4746', FELLHELL = '#A08A7F', PFOTE = '#F2A08E', NASE = '#FF86A0';
const zuf = n => { const v = sin(n * 127.1 + 311.7) * 43758.5453; return v - floor(v); };
const sanft = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const stufe = (u, a, b) => sanft((u - a) / (b - a));

/* Federstrich: Linienzug [x,y,x,y,…] als Fläche, die an- und abschwillt und leicht zittert (nur für Vorgerendertes) */
function feder(c, p, b, farbe = TUSCHE, n = 1) {
  const q = [];
  for (let i = 0; i < p.length - 2; i += 2) {
    const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], l = Math.hypot(dx, dy) || 1e-6, k = max(l < .06 ? 1 : 2, min(14, Math.ceil(l / .09)));
    for (let j = i ? 1 : 0; j <= k; j++) { const u = j / k, w = (zuf(n + i * 7 + j * 3.3) - .5) * b * .5 * sin(u * Math.PI); q.push([p[i] + dx * u - dy / l * w, p[i + 1] + dy * u + dx / l * w]); }
  }
  const L = [], R = [], m = q.length - 1;
  for (let i = 0; i <= m; i++) {
    const a = q[max(0, i - 1)], e = q[min(m, i + 1)], dx = e[0] - a[0], dy = e[1] - a[1], l = Math.hypot(dx, dy) || 1e-6, u = i / m;
    const d = b * .5 * (.45 + .65 * sin(Math.PI * (.12 + .76 * u)) + .16 * sin(i * .9 + n * 5) + .1 * (zuf(n * 3 + i) - .5));
    L.push([q[i][0] - dy / l * d, q[i][1] + dx / l * d]); R.unshift([q[i][0] + dy / l * d, q[i][1] - dx / l * d]);
  }
  c.fillStyle = farbe; c.beginPath(); L.concat(R).forEach((o, i) => (i ? c.lineTo(o[0], o[1]) : c.moveTo(o[0], o[1]))); c.closePath(); c.fill();
}
/* Linienzug abrunden: Ecken schneiden */
const weich = (p, n = 2) => { for (; n--;) { const q = [p[0], p[1]]; for (let i = 0; i < p.length - 2; i += 2) q.push(p[i] * .75 + p[i + 2] * .25, p[i + 1] * .75 + p[i + 3] * .25, p[i] * .25 + p[i + 2] * .75, p[i + 1] * .25 + p[i + 3] * .75); q.push(p[p.length - 2], p[p.length - 1]); p = q; } return p; };
const kasten = (c, x, y, b, h, d, farbe, n = 1) => { const o = d * .5; feder(c, [x - o, y, x + b + o, y], d, farbe, n); feder(c, [x + b, y - o, x + b, y + h + o], d * 1.35, farbe, n + 1); feder(c, [x + b + o, y + h, x - o, y + h], d * 1.35, farbe, n + 2); feder(c, [x, y + h + o, x, y - o], d, farbe, n + 3); };
const rund = (x, y, rx, ry = rx, k = 18, a = 0, b = TAU) => { const p = []; for (let i = 0; i <= k; i++) { const w = a + (b - a) * i / k; p.push(x + cos(w) * rx, y + sin(w) * ry); } return p; };
const vieleck = (c, p, farbe) => { c.fillStyle = farbe; c.beginPath(); for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
const oval = (c, x, y, rx, ry, farbe, w = 0) => { c.fillStyle = farbe; c.beginPath(); c.ellipse(x, y, rx, ry, w, 0, TAU); c.fill(); };
/* Schraffur im Parallelogramm: n Striche ab (x,y), Schrittweite dx, jeder Strich (lx,ly) lang */
const schraffur = (c, x, y, n, dx, dy, lx, ly, b, farbe, s0 = 1) => { for (let i = 0; i < n; i++) { const k = .7 + .5 * zuf(s0 + i); feder(c, [x + dx * i, y + dy * i, x + dx * i + lx * k, y + dy * i + ly * k], b, farbe, s0 + i * 5); } };
function schrift(c, text, x, y, h, farbe, w = 0, art = 'm', b = 0) {
  c.save(); c.translate(x, y); c.rotate(w); c.scale(h / 20, h / 20); c.fillStyle = farbe; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = art === 'm' ? '700 20px "Courier New", ui-monospace, monospace' : '800 20px "Arial Narrow", "Helvetica Neue", Arial, sans-serif';
  if (b) c.fillText(text, 0, 0, b / h * 20); else c.fillText(text, 0, 0); c.restore();
}
/* Stempelabdruck: Rahmen, Wort, dazu Fehlstellen, wo das Kissen trocken war */
function stempel(c, wort, x, y, b, h, w, farbe, a = .85, loch = '', n = 1) {
  c.save(); c.translate(x, y); c.rotate(w); c.globalAlpha *= a; c.strokeStyle = farbe; c.lineWidth = h * .11; c.strokeRect(-b / 2, -h / 2, b, h); c.lineWidth = h * .045; c.strokeRect(-b / 2 + h * .14, -h / 2 + h * .14, b - h * .28, h - h * .28);
  schrift(c, wort, 0, h * .03, h * .62, farbe, 0, 'a', b * .82);
  if (loch) { c.globalAlpha = .9; for (let i = 0; i < 9; i++) oval(c, (zuf(n + i) - .5) * b, (zuf(n + i + 40) - .5) * h, h * .05 * zuf(n + i + 9), h * .04, loch); }
  c.restore();
}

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

/* Wiederkehrende Umrisse der bewegten Teile, einmal gebaut */
let _P; const pfade = () => {
  if (_P) return _P; const n = d => new Path2D(d), hand = new Path2D();
  hand.ellipse(0, 0, .095, .085, 0, 0, TAU); [-.078, -.027, .027, .078].forEach((x, i) => { hand.moveTo(x + .03, .07); hand.ellipse(x * 1.12, .075, .03, i % 3 ? .068 : .055, -x * 3, 0, TAU); });
  const klauen = new Path2D(); [-.078, -.027, .027, .078].forEach((x, i) => { const y = i % 3 ? .118 : .105; klauen.moveTo(x * 1.35 - .014, y); klauen.lineTo(x * 1.5, y + .045); klauen.lineTo(x * 1.35 + .016, y); });
  return _P = {
    hand, klauen,
    sakko: n('M-.2-.15C-.32-.11-.36.06-.35.19C-.34.275-.22.295 0 .295C.22.295.34.275.35.19C.36.06.32-.11.2-.15Z'),
    sakkoSeite: n('M-.17-.15C-.3-.08-.335.08-.31.2C-.29.28-.17.295 0 .295C.17.295.26.28.27.2C.285.06.25-.08.15-.15Z'),
    kopf: n('M0-.565C.2-.565.325-.42.325-.25C.325-.09.2.015 0 .015C-.2.015-.325-.09-.325-.25C-.325-.42-.2-.565 0-.565Z'),
    kopfSchatten: n('M.17-.53C.27-.47.325-.36.325-.25C.325-.09.2.015 0 .015C-.11.015-.2-.015-.26-.08C-.1-.03.09-.04.18-.14C.27-.25.25-.4.17-.53Z'),
    kopfSeite: n('M-.07-.565C.1-.57.2-.47.27-.37C.33-.3.43-.27.43-.2C.43-.12.3-.09.22-.03C.13.03-.02.03-.14-.01C-.28-.06-.34-.17-.33-.29C-.32-.45-.22-.56-.07-.565Z'),
    kopfSeiteSchatten: n('M-.33-.24C-.32-.13-.26-.05-.14-.01C-.02.03.13.03.22-.03C.3-.09.43-.12.43-.2C.33-.13.2-.14.08-.12C-.08-.09-.22-.12-.33-.24Z'),
    hemd: n('M-.12-.1L.12-.1L0 .17Z'), schlips: n('M-.038-.06L.038-.06L.026-.01L.062.14L0 .215L-.062.14L-.026-.01Z'),
    kragen: n('M-.14-.1L-.015.14L-.13.1L-.165.0ZM.14-.1L.015.14L.13.1L.165.0Z'),
    koffer: n('M-.34-.12L.34-.12C.38-.12.4-.1.4-.06L.4.27C.4.31.38.33.34.33L-.34.33C-.38.33-.4.31-.4.27L-.4-.06C-.4-.1-.38-.12-.34-.12Z'),
  };
};
/* Umriss mit wechselnder Strichstärke: Linie leicht nach rechts unten versetzt, Fläche deckt innen ab */
const tusch = (c, p, farbe, b = .05) => { c.strokeStyle = TUSCHE; c.lineWidth = b; c.translate(.01, .012); c.stroke(p); c.translate(-.01, -.012); c.fillStyle = farbe; c.fill(p); };

const pfote = (c, x, y, w, g = 1) => { c.save(); c.translate(x, y); c.rotate(w); c.scale(g, g); teil(c, 'pfote', -.17, -.13, .34, .34, c => { const P = pfade(); tusch(c, P.hand, PFOTE, .045); c.fillStyle = PAPIER; c.fill(P.klauen); }); c.restore(); };
const aermel = (c, x0, y0, x1, y1, farbe) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = TUSCHE; c.lineWidth = .2; c.stroke(); c.strokeStyle = farbe; c.lineWidth = .15; c.stroke(); };

function brille(c, x1, x2, y, r1, r2, px, py, st, zu, fein) {
  c.beginPath(); c.ellipse(x1, y, r1, .1, 0, 0, TAU); c.moveTo(x2 + r2, y); c.ellipse(x2, y, r2, .1, 0, 0, TAU);
  c.fillStyle = '#F8FBF4'; c.fill(); c.strokeStyle = TUSCHE; c.lineWidth = .032; c.stroke();
  c.beginPath(); c.moveTo(x1 + r1, y - .01); c.quadraticCurveTo((x1 + x2) / 2, y - .05, x2 - r2, y - .01);
  if (zu) { for (const x of [x1, x2]) { c.moveTo(x - .045, y + .01); c.quadraticCurveTo(x, y + (st === 'jubel' ? -.055 : .045), x + .045, y + .01); } c.stroke(); return; }
  c.stroke(); const a = st === 'angst' ? .026 : .042; c.fillStyle = TUSCHE; c.beginPath(); c.arc(x1 + px * (r1 / .1), y + py, a, 0, TAU); c.moveTo(x2 + px + a, y + py); c.ellipse(x2 + px * (r2 / .1), y + py, a * min(1, r2 / .08), a, 0, 0, TAU); c.fill();
  if (fein) { c.strokeStyle = '#FFFFFF'; c.lineWidth = .018; c.beginPath(); c.moveTo(x1 - .055, y - .03); c.lineTo(x1 - .02, y - .065); c.stroke(); }
}

const kopfmass = c => { c.translate(0, -.09); c.scale(.83, .83); };
function maulwurf(c, s, f) {
  const P = pfade(), F = f.farbe, st = f.stimmung, t = f.t, fein = s >= 34, geht = f.gang >= 0, g = geht ? sin(f.gang * TAU) : 0, z = f.z || 0;
  const seite = f.blick === 2 || f.blick === 4, hinten = f.blick === 1, jubel = st === 'jubel', angst = st === 'angst', takt = t * 6.5 + z * 6;
  c.lineCap = 'round'; c.lineJoin = 'round';
  const huepf = jubel ? abs(sin(takt)) * .17 : geht ? abs(g) * .035 : 0;
  if (angst) c.translate(sin(t * 61 + z * 9) * .014, 0);
  if (f.blick === 4) c.scale(-1, 1);
  /* Schuhe */
  const h1 = max(0, g) * .06, h2 = max(0, -g) * .06, sx = seite ? g * .1 : 0;
  c.fillStyle = TUSCHE; c.beginPath(); c.ellipse(-.14 + sx, .315 - h1 - huepf, .115, .06, 0, 0, TAU); c.ellipse(.14 - sx, .315 - h2 - huepf, .115, .06, 0, 0, TAU); c.fill();
  c.translate(0, -huepf); if (geht) c.rotate(g * .035); else { const a = 1 + sin(t * 2.3 + z * 6) * .012; c.translate(0, .33); c.scale(2 - a, a); c.translate(0, -.33); }
  const arm = (v, vorn) => {                                    // v: -1 links, 1 rechts
    if (jubel) { const w = sin(takt * 2 + v) * .12; if (!vorn) aermel(c, v * .24, -.02, v * .36, -.17, F.voll); else pfote(c, v * .39, -.28 + abs(w) * .3, Math.PI - v * .35 + w, 1.05); }
    else if (angst && !hinten) { if (!vorn) aermel(c, v * .27, .02, v * .33, .03, F.voll); else pfote(c, v * .225, -.06, Math.PI + v * .5, .9); }
    else if (!vorn) aermel(c, v * .25, -.02, v * .36, .07 + v * g * .05, F.voll); else pfote(c, v * .385, .15 + v * g * .07, -v * .25, 1);
  };
  if (seite) {
    if (jubel) { aermel(c, .1, .03, .24, -.02, F.dunkel); pfote(c, .33, -.03, Math.PI + .8, 1); }
    else pfote(c, .12 - g * .2, .17, g * .5 - .2, .95);
    teil(c, 'sakko2' + F.voll, -.4, -.2, .75, .54, c => { tusch(c, P.sakkoSeite, F.voll); c.strokeStyle = F.dunkel; c.lineWidth = .022; c.beginPath(); c.moveTo(-.25, .16); c.quadraticCurveTo(-.2, .2, -.19, .27); c.stroke(); });
    c.save(); c.translate(.17, .0); c.rotate(-.22 + g * .06); c.scale(.8, 1); tusch(c, P.schlips, F.dunkel, .03); c.restore();
    c.save(); kopfmass(c); teil(c, 'kopf2', -.4, -.62, .9, .7, c => { tusch(c, P.kopfSeite, FELL); c.fillStyle = FELLTIEF; c.fill(P.kopfSeiteSchatten);
    if (fein) { c.strokeStyle = FELLHELL; c.lineWidth = .022; c.beginPath(); c.moveTo(-.22, -.42); c.lineTo(-.17, -.47); c.moveTo(-.14, -.44); c.lineTo(-.08, -.5); c.moveTo(-.25, -.33); c.lineTo(-.21, -.38); c.stroke(); }
    c.strokeStyle = TUSCHE; c.lineWidth = .028; c.beginPath(); c.moveTo(-.17, -.3); c.lineTo(.03, -.32); c.moveTo(.3, -.09); c.quadraticCurveTo(.24, -.05, .19, -.085); c.stroke(); });
    const zu = jubel || (t * .31 + z) % 1 < .025; brille(c, .11, .29, -.32, .09, .045, .03, .005, st, zu, fein);
    oval(c, .425, -.205, .073, .068, TUSCHE); oval(c, .42, -.21, .055, .052, NASE); if (fein) oval(c, .405, -.228, .018, .013, '#fff'); c.restore();
    if (jubel) { aermel(c, -.06, .06, -.22, -.08, F.voll); pfote(c, -.27, -.17, Math.PI + .5, 1.05); }
    else if (angst) { aermel(c, -.06, .07, .1, .05, F.voll); pfote(c, .2, .0, Math.PI - .5, .95); }
    else { aermel(c, -.05, -.02, -.05 + g * .13, .07, F.voll); pfote(c, -.045 + g * .22, .17, -g * .6, 1.05); }
    hutauf(c, s, f, -.05, -.47); return;
  }
  arm(-1); arm(1);
  if (hinten) {
    c.strokeStyle = TUSCHE; c.lineWidth = .075; c.beginPath(); c.moveTo(.05, .26); c.quadraticCurveTo(.13, .35, .21 + g * .03, .29); c.stroke(); c.strokeStyle = PFOTE; c.lineWidth = .04; c.stroke();
    teil(c, 'sakko1' + F.voll, -.42, -.2, .84, .54, c => { tusch(c, P.sakko, F.voll); c.strokeStyle = F.dunkel; c.lineWidth = .026; c.beginPath(); c.moveTo(0, -.08); c.lineTo(0, .17); c.lineTo(-.02, .28); c.moveTo(0, .17); c.lineTo(.025, .28); c.stroke();
    if (fein) { c.save(); c.translate(-.12, .15); c.rotate(-.14); c.fillStyle = TUSCHE; c.fillRect(-.068, -.055, .145, .13); c.fillStyle = '#FFE98A'; c.fillRect(-.072, -.062, .136, .12); c.strokeStyle = BLAU; c.lineWidth = .014; c.beginPath(); c.moveTo(-.05, -.025); c.lineTo(.045, -.025); c.moveTo(-.05, .01); c.lineTo(.02, .01); c.stroke(); c.restore(); } });
    arm(-1, 1); arm(1, 1);
    c.save(); kopfmass(c); teil(c, 'kopf1', -.4, -.62, .8, .7, c => { tusch(c, P.kopf, FELL); c.fillStyle = FELLTIEF; c.fill(P.kopfSchatten);
    c.strokeStyle = FELLHELL; c.lineWidth = .024; c.beginPath(); for (let i = 0; i < 5; i++) { const x = -.2 + i * .075, y = -.33 + (i % 2) * .09; c.moveTo(x, y); c.lineTo(x + .02, y - .06); } c.stroke();
    c.strokeStyle = TUSCHE; c.lineWidth = .03; c.beginPath(); c.moveTo(-.325, -.31); c.lineTo(-.255, -.27); c.moveTo(.325, -.31); c.lineTo(.255, -.27); c.stroke(); }); c.restore();
    hutauf(c, s, f, 0, -.47); return;
  }
  teil(c, 'sakko3' + F.voll, -.42, -.2, .84, .54, c => { tusch(c, P.sakko, F.voll); c.fillStyle = '#FFFDF4'; c.fill(P.hemd); tusch(c, P.schlips, F.dunkel, .02);
  c.fillStyle = F.hell; c.fill(P.kragen); c.strokeStyle = TUSCHE; c.lineWidth = .018; c.stroke(P.kragen);
  if (fein) { c.fillStyle = TUSCHE; c.beginPath(); c.arc(.012, .245, .018, 0, TAU); c.fill(); c.fillStyle = PAPIER; c.fillRect(.17, .06, .085, .038); } });
  if (!angst) { arm(-1, 1); arm(1, 1); }
  c.save(); kopfmass(c); teil(c, 'kopf3', -.4, -.62, .8, .7, c => { tusch(c, P.kopf, FELL); c.fillStyle = FELLTIEF; c.fill(P.kopfSchatten);
  if (fein) { c.strokeStyle = FELLHELL; c.lineWidth = .022; c.beginPath(); c.moveTo(-.25, -.36); c.lineTo(-.22, -.42); c.moveTo(-.19, -.42); c.lineTo(-.15, -.48); c.moveTo(-.1, -.46); c.lineTo(-.05, -.51); c.stroke(); }
  oval(c, 0, -.115, .165, .095, FELLHELL);
  c.strokeStyle = TUSCHE; c.lineWidth = .02; c.beginPath(); if (fein) for (const v of [-1, 1]) { c.moveTo(v * .15, -.12); c.lineTo(v * .27, -.14); c.moveTo(v * .15, -.09); c.lineTo(v * .26, -.075); } c.stroke(); });
  c.strokeStyle = TUSCHE; c.lineWidth = .02; c.beginPath(); c.moveTo(-.05, -.075); jubel ? c.quadraticCurveTo(0, .02, .05, -.075) : angst ? c.quadraticCurveTo(0, -.105, .05, -.07) : c.quadraticCurveTo(0, -.045, .05, -.075); c.stroke();
  if (jubel) { c.fillStyle = '#7A2430'; c.fill(); }
  const zu = jubel || (!angst && (t * .31 + z) % 1 < .025); brille(c, -.13, .13, -.3, angst ? .115 : .1, angst ? .115 : .1, 0, .012, st, zu, fein);
  oval(c, .004, -.176, .092, .078, TUSCHE); oval(c, 0, -.182, .073, .06, NASE); if (fein) oval(c, -.024, -.204, .022, .014, '#fff'); c.restore();
  if (angst) { arm(-1, 1); arm(1, 1); }
  hutauf(c, s, f, 0, -.475);
}
/* Der Hut rechnet in Pixeln, deshalb die Feldeinheit wieder herausnehmen */
const hutauf = (c, s, f, x, y) => { if (!f.hut) return; c.save(); if (f.blick === 4) c.scale(-1, 1); c.scale(1 / s, 1 / s); hut(c, f.hut, (f.blick === 4 ? -x : x) * s, y * s, .53 * s, f.blick, f.farbe); c.restore(); };

/* Ausgeschieden: Der Vorgang wird zusammengefaltet, gestempelt und abgeheftet */
function erledigt(c, s, f) {
  const u = f.u, F = f.farbe;
  if (u < .26) { const k = stufe(u, .05, .26); c.translate(0, .33); c.scale(1 + k * .35, 1 - k * .82); c.translate(0, -.33); maulwurf(c, s, { ...f, stimmung: 'angst', blick: 3, gang: -1 }); return; }
  const auf = .45 + .55 * stufe(u, .26, .34), weg = stufe(u, .8, 1), wumm = u > .5 && u < .6 ? sin((u - .5) * 10 * Math.PI) : 0;
  c.globalAlpha *= 1 - weg; c.translate(0, .05 - sin(stufe(u, .26, .4) * Math.PI) * .16 - weg * .5); c.scale(auf * (1 + wumm * .08), auf * (1 - wumm * .1)); c.rotate(-.05 + weg * .3); c.lineJoin = 'round'; c.lineCap = 'round';
  pfote(c, -.2, -.27, Math.PI + .2, .8); pfote(c, .12, -.27, Math.PI - .2, .8);
  c.beginPath(); c.moveTo(-.38, -.24); c.lineTo(-.1, -.24); c.lineTo(-.05, -.17); c.lineTo(.38, -.17); c.lineTo(.38, .28); c.lineTo(-.38, .28); c.closePath(); c.strokeStyle = TUSCHE; c.lineWidth = .055; c.stroke(); c.fillStyle = F.voll; c.fill();
  c.fillStyle = PAPIER; c.fillRect(-.33, -.13, .67, .1); c.fillStyle = '#F0DDA6'; c.beginPath(); c.moveTo(-.38, -.08); c.lineTo(.38, -.08); c.lineTo(.38, .28); c.lineTo(-.38, .28); c.closePath(); c.fill(); c.lineWidth = .026; c.stroke();
  c.lineWidth = .018; c.strokeStyle = BLAU; c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(-.3, .02 + i * .085); c.lineTo(.28 - i * .1, .02 + i * .085); } c.stroke();
  oval(c, .31, -.2, .055, .05, TUSCHE); oval(c, .306, -.205, .038, .034, NASE);
  if (u > .52) { stempel(c, 'ERLEDIGT', .01, .09, .68, .2, -.2, ROT, .92); }
  if (u > .4 && u < .72) {                                      // der Amtsstempel saust herab
    const y = u < .52 ? -.75 + stufe(u, .4, .52) * .72 : -.03 - stufe(u, .57, .72) * .9; c.save(); c.globalAlpha *= 1 - stufe(u, .62, .72); c.translate(.02, y); c.rotate(-.2);
    c.strokeStyle = TUSCHE; c.lineWidth = .05; c.beginPath(); c.rect(-.24, -.02, .48, .09); c.moveTo(.05, -.03); c.lineTo(.04, -.16); c.arc(0, -.24, .09, .9, Math.PI - .9, true); c.lineTo(-.05, -.03); c.stroke(); c.fillStyle = '#8C4A2B'; c.fill(); c.fillStyle = ROT; c.fillRect(-.24, .045, .48, .03); c.restore();
  }
}

/* Vereinigter Umriss eines Flammenfelds: Arme bis zur Kante, freie Enden rund */
function arme(c, form, d, rau, n) {
  c.beginPath(); const m = [[1, 0, -1], [2, 1, 0], [4, 0, 1], [8, -1, 0]].filter(([b]) => form & b), r = d * 1.12;
  if (m.length === 1) { const [, x, y] = m[0]; c.moveTo(x * .02 + d, y * .02); c.arc(x * .02, y * .02, d, 0, TAU); } else { for (let i = 0; i <= 16; i++) { const w = i / 16 * TAU, q = r * (1 + (i % 2 ? rau : -rau)); i ? c.lineTo(cos(w) * q, sin(w) * q) : c.moveTo(cos(w) * q, sin(w) * q); } c.closePath(); }
  for (const [b, x, y] of m) {                                  // zittrige Kante, an der Feldgrenze immer gleich breit
    const k = 5, p = []; for (let i = 0; i <= k; i++) p.push([i / k * .5, -d - (i === k ? 0 : (zuf(n + b + i) - .5) * rau * d * 2)]); for (let i = k; i >= 0; i--) p.push([i / k * .5, d + (i === k ? 0 : (zuf(n + b + i + 20) - .5) * rau * d * 2)]);
    p.forEach(([l, q], i) => { const X = x * l - y * q, Y = y * l + x * q; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath();
  }
}

const blatt = (c, x, y, b, h, w, farbe, linien) => { c.save(); c.translate(x, y); c.rotate(w); c.fillStyle = TUSCHE; c.fillRect(-b / 2 - .008, -h / 2 - .006, b + .022, h + .022); c.fillStyle = farbe; c.fillRect(-b / 2, -h / 2, b, h); if (linien) { c.strokeStyle = BLAU; c.globalAlpha *= .55; c.lineWidth = .012; c.beginPath(); for (let i = 1; i < 4; i++) { c.moveTo(-b * .36, -h / 2 + h * i / 4); c.lineTo(b * (i === 3 ? .05 : .36), -h / 2 + h * i / 4); } c.stroke(); } c.restore(); };

/* Tresor mit Drehrad */
function tresor(c, s, z) {
  c.save(); c.scale(s, s); const n = floor(z * 97) * 31 + 3, fein = s >= 34, d = fein ? .035 : .05;
  c.fillStyle = TUSCHE; c.fillRect(.09, .93, .16, .07); c.fillRect(.75, .93, .16, .07);
  vieleck(c, [.09, -.23, .91, -.23, .975, .16, .025, .16], '#6C828A'); vieleck(c, [.09, -.23, .3, -.23, .2, .16, .025, .16], '#8DA2A5');
  vieleck(c, [.025, .16, .975, .16, .975, .96, .025, .96], '#33454F'); c.fillStyle = '#4A606A'; c.fillRect(.025, .16, .06, .8); c.fillStyle = '#233039'; c.fillRect(.905, .16, .07, .8);
  c.fillStyle = '#3E535E'; c.fillRect(.13, .255, .74, .625); c.fillStyle = '#4C6570'; c.fillRect(.13, .255, .74, .05);
  if (fein) { schraffur(c, .845, .5, 8, 0, .05, -.13, .07, .016, 'rgba(18,22,34,.75)', n); schraffur(c, .5, -.16, 7, .055, 0, .05, .1, .015, 'rgba(28,33,48,.5)', n + 9); schraffur(c, .93, .3, 11, 0, .055, .04, .03, .014, TUSCHE, n + 4); }
  kasten(c, .13, .255, .74, .625, d * .8, TUSCHE, n);
  feder(c, [.09, -.23, .91, -.23], d, TUSCHE, n + 5); feder(c, [.91, -.23, .975, .16], d, TUSCHE, n + 6); feder(c, [.09, -.23, .025, .16], d, TUSCHE, n + 7); kasten(c, .025, .16, .95, .8, d * 1.15, TUSCHE, n + 8);
  for (const y0 of [.33, .68]) { c.fillStyle = TUSCHE; c.fillRect(.075, y0, .1, .13); c.fillStyle = '#93A5A6'; c.fillRect(.088, y0 + .015, .066, .09); }
  /* Drehrad */
  const X = .53, Y = .575, w0 = z * 5; oval(c, X + .025, Y + .035, .25, .25, 'rgba(14,18,28,.55)'); c.lineCap = 'round';
  for (const [b, farbe] of [[.095, TUSCHE], [.05, MESSING]]) { c.strokeStyle = farbe; c.lineWidth = b; c.beginPath(); c.arc(X, Y, .185, 0, TAU); for (let i = 0; i < 5; i++) { const w = w0 + i / 5 * TAU; c.moveTo(X, Y); c.lineTo(X + cos(w) * .245, Y + sin(w) * .245); } c.stroke(); }
  c.strokeStyle = '#F7DD92'; c.lineWidth = .02; c.beginPath(); c.arc(X - .006, Y - .008, .185, 2.6, 4.9); c.stroke(); oval(c, X, Y, .07, .07, TUSCHE); oval(c, X - .006, Y - .008, .045, .045, '#F0D080');
  if (fein) {
    for (const [a, b] of [[.065, .2], [.935, .2], [.065, .92], [.935, .92]]) { oval(c, a, b, .02, .02, TUSCHE); oval(c, a - .005, b - .005, .009, .009, '#B9C6C4'); }
    if (z < .16) stempel(c, 'GEHEIM', .5, .33, .58, .17, -.12, '#E8483C', .95);
    else if (z < .3) { blatt(c, .75, .4, .19, .19, .12, '#FFE98A', 1); }
    else if (z < .42) { c.fillStyle = TUSCHE; c.fillRect(.52, .27, .3, .09); schrift(c, 'Nr.' + (10 + floor(z * 200)), .67, .317, .085, '#F0D080', 0, 'm', .27); }
    else if (z > .86) { oval(c, .4, .0, .12, .05, 'rgba(20,24,34,.45)'); c.fillStyle = PAPIER; c.beginPath(); c.moveTo(.25, -.17); c.lineTo(.41, -.17); c.lineTo(.4, .0); c.quadraticCurveTo(.33, .03, .26, .0); c.closePath(); c.fill(); feder(c, [.25, -.17, .26, 0, .33, .02, .4, 0, .41, -.17], .022, TUSCHE, n); oval(c, .33, -.17, .08, .025, TUSCHE); oval(c, .33, -.165, .062, .015, '#6B3E22'); feder(c, rund(.42, -.09, .05, .045, 8, -1.4, 1.5), .022, TUSCHE, n); c.fillStyle = ROT; c.fillRect(.3, -.1, .06, .05); }
    else if (z > .74) { vieleck(c, [.6, -.1, .78, -.1, .76, .04, .62, .04], '#B4583A'); oval(c, .69, -.19, .055, .1, '#5E8C5A'); feder(c, rund(.69, -.19, .055, .1, 14), .02, TUSCHE, n); schraffur(c, .66, -.26, 5, .012, .035, .035, -.02, .012, TUSCHE, n); kasten(c, .6, -.1, .18, .14, .018, TUSCHE, n); }
  }
  c.restore();
}

/* Verschnürter Aktenstapel */
function stapel(c, s, z) {
  c.save(); c.scale(s, s); const n = floor(z * 997), fein = s >= 34, d = fein ? .028 : .042, N = 5, hp = .15;
  let lx = 0; const farb = i => DURCHSCHLAG[(n + i * 2 + (i > 2 ? 1 : 0)) % 5], lage = [];
  for (let i = 0; i < N; i++) { const br = .8 + zuf(n + i + 30) * .1; lx = max(br / 2 - .47, min(.465 - br / 2, (zuf(n + i) - .5) * .12 + (z - .5) * .05 * i)); const yb = .96 - i * hp, xl = .5 + lx - br / 2, k = (zuf(n + i + 60) - .5) * .05; lage.push({ xl, xr: xl + br, yb, k }); }
  lage.forEach(({ xl, xr, yb, k }, i) => {
    const y1 = yb - hp; vieleck(c, [xl, y1 + k, xr, y1 - k, xr, yb - k, xl, yb + k], farb(i));
    if (i % 2 === 0) { vieleck(c, [xl + .04, y1 + .042 + k, xr - .015, y1 + .042 - k, xr - .015, yb - .035 - k, xl + .04, yb - .035 + k], '#FBF6E8'); if (fein) for (let j = 1; j < 4; j++) feder(c, [xl + .06, y1 + .036 + j * .021 + k, xr - .03, y1 + .036 + j * .021 - k], .009, 'rgba(60,54,70,.6)', n + j + i); }
    else if (fein) { c.save(); c.translate((xl + xr) / 2 + (zuf(n + i) - .5) * .3, (y1 + yb) / 2); blatt(c, 0, 0, .17, .08, 0, PAPIER); c.fillStyle = zuf(n + i) > .5 ? ROT : BLAU; c.fillRect(-.06, -.012, .1, .022); c.restore(); }
    vieleck(c, [xr - .09, y1 - k, xr, y1 - k, xr, yb - k, xr - .05, yb - k], 'rgba(66,44,50,.2)');
    feder(c, [xl, yb + k, xr, yb - k], d * 1.2, TUSCHE, n + i); feder(c, [xl, y1 + k, xl, yb + k], d, TUSCHE, n + i + 2); feder(c, [xr, y1 - k, xr, yb - k], d * 1.3, TUSCHE, n + i + 4);
  });
  const o = lage[N - 1], yo = o.yb - hp, sch = (z - .5) * .1, H = -.17, L = o.xl + .07 + sch, R = o.xr - .05 + sch;
  if (fein) { blatt(c, L + .12, H + .05, .3, .2, -.22, PAPIER); blatt(c, R - .1, H + .09, .28, .2, .2, DURCHSCHLAG[(n + 2) % 5]); }
  vieleck(c, [L, H, R, H, o.xr, yo - o.k, o.xl, yo + o.k], farb(N)); vieleck(c, [L, H, L + .3, H, o.xl + .22, yo, o.xl, yo + o.k], 'rgba(255,255,255,.3)');
  feder(c, [L, H, R, H], d, TUSCHE, n + 11); feder(c, [R, H, o.xr, yo - o.k], d * 1.2, TUSCHE, n + 12); feder(c, [L, H, o.xl, yo + o.k], d, TUSCHE, n + 13); feder(c, [o.xl, yo + o.k, o.xr, yo - o.k], d * 1.2, TUSCHE, n + 14);
  if (fein) { stempel(c, ['ABGELEHNT', 'DRINGEND', 'VIELLEICHT', 'ZURÜCK', '3. MAHNUNG'][n % 5], .43 + lx, .115, .5, .115, -.05, n % 2 ? ROT : BLAU, .8); }
  /* rote Kanzleischnur, vorn herunter und oben herum */
  const m = .66 + lx * .6, ob = m - .02 + sch; for (const [b, f2] of [[.06, TUSCHE], [.034, '#D8352C']]) { feder(c, [ob, H, m, yo, m + .012, .55, m - .008, .955], b, f2, n); feder(c, [L - .015, -.02, ob + .005, -.035, R + .035, -.02], b * .9, f2, n + 3); }
  for (const [b, f2] of [[.055, TUSCHE], [.03, '#D8352C']]) { feder(c, rund(ob - .075, -.075, .07, .042, 10, .2, 6.1), b * .8, f2, n); feder(c, rund(ob + .085, -.085, .07, .042, 10, -2.8, 2.9), b * .8, f2, n + 1); feder(c, [ob, -.035, ob + .06, .06, ob + .05, .1], b * .7, f2, n + 2); }
  oval(c, ob, -.04, .032, .028, TUSCHE); oval(c, ob - .003, -.043, .02, .018, '#F0574B');
  c.restore();
}

export default {
  id: 'finanzamt', schrift: '#2A2620',
  farben: { boden: '#C3B79B', boden2: '#BAAE92', rand: '#5B4436', rand2: '#241A19', akzent: ROT, licht: '#FBF4E2', tief: '#1C2130' },
  flammenfarben: ['#FFFBEF', '#F2604A', '#A81F1F'],

  boden(c, x, y, s, gx, gy, z) {
    c.fillStyle = (gx + gy) % 2 ? this.farben.boden : this.farben.boden2; c.fillRect(x, y, s + .6, s + .6);
    c.save(); c.translate(x, y); c.scale(s, s); const n = gx * 13 + gy * 57 + 1, fein = s >= 34;
    if (fein) for (let i = 0; i < 4; i++) { const px = .1 + zuf(n + i) * .7, py = .1 + zuf(n + i + 9) * .8, l = .06 + zuf(n + i + 5) * .14; feder(c, [px, py, px + l, py + (zuf(n + i + 3) - .5) * .06], .022, i % 2 ? 'rgba(255,250,232,.2)' : 'rgba(90,76,52,.13)', n + i); }
    c.fillStyle = 'rgba(52,78,128,.2)'; c.fillRect(0, .985, 1, .015); c.fillRect(.985, 0, .015, 1); c.fillStyle = 'rgba(255,252,238,.2)'; c.fillRect(0, 0, 1, .014); c.fillRect(0, 0, .014, 1);
    if (fein) {
      c.strokeStyle = 'rgba(52,78,128,.26)'; c.lineWidth = .014;
      if (z < .1) { for (let i = 0; i < 2; i++) c.strokeRect(.14, .24 + i * .3, .15, .15); feder(c, [.16, .3, .21, .36, .33, .18], .035, 'rgba(43,74,155,.3)', n); c.beginPath(); for (let i = 0; i < 2; i++) { c.moveTo(.38, .34 + i * .3); c.lineTo(.84, .34 + i * .3); } c.stroke(); }
      else if (z < .2) { c.beginPath(); for (let i = 0; i < 7; i++) { c.moveTo(.12 + i * .125, .6); c.lineTo(.12 + i * .125, .74); } c.moveTo(.12, .74); c.lineTo(.87, .74); c.stroke(); }
      else if (z < .27) { feder(c, rund(.5, .5, .24, .23, 26, .3, 6.1), .035, 'rgba(110,72,40,.17)', n); feder(c, rund(.52, .51, .2, .2, 20, 2, 5), .018, 'rgba(110,72,40,.14)', n); }
      else if (z < .33) stempel(c, z < .3 ? 'EINGANG' : 'KOPIE', .5, .5, .62, .2, (z - .3) * 9, z < .3 ? BLAU : ROT, .15);
      else if (z < .4) { c.fillStyle = 'rgba(80,60,44,.13)'; for (const [a, b] of [[.34, .62], [.62, .36]]) { c.beginPath(); c.ellipse(a, b, .075, .06, 0, 0, TAU); for (let i = 0; i < 4; i++) { c.moveTo(a - .06 + i * .045, b - .1); c.ellipse(a - .075 + i * .05, b - .1, .017, .034, 0, 0, TAU); } c.fill(); } }
    }
    c.restore();
  },

  fest(c, x, y, s, gx, gy, z) { const nr = floor(z * 22); kachel(c, 'fest' + nr, x, y, s, (d, K) => tresor(d, K, (nr + .5) / 22)); },
  weich(c, x, y, s, gx, gy, z) { const nr = floor(z * 24); kachel(c, 'weich' + nr, x, y, s, (d, K) => stapel(d, K, (nr + .5) / 24)); },
  zerfall(c, x, y, s, u, z) {
    c.save(); c.translate(x + s / 2, y + s * .5); c.scale(s, s); const a = 1 - stufe(u, .55, 1), n = floor(z * 97);
    c.globalAlpha *= a; const w = sanft(min(1, u * 1.5));
    for (let i = 0; i < 10; i++) { const r = zuf(n + i) * TAU, l = w * (.2 + zuf(n + i + 7) * .42), k = 1 - u * .45, f = abs(cos(u * 7 + i)) * .55 + .45; blatt(c, cos(r) * l, .28 - i * .055 * (1 - w) + sin(r) * l * .8 - w * .3 + u * u * .35, .5 * k * f + .06, .32 * k, (zuf(n + i + 3) - .5) * .3 + w * (zuf(n + i + 5) - .5) * 4, i % 3 === 2 ? PAPIER : DURCHSCHLAG[(n + i) % 5], s >= 34); }
    if (u < .7) { c.strokeStyle = ROT; c.lineWidth = .035; c.lineCap = 'round'; c.beginPath(); for (const v of [-1, 1]) { c.moveTo(v * (.1 + w * .3), .1); c.bezierCurveTo(v * (.2 + w * .4), -.2, v * (.05 + w * .5), -.3 - w * .1, v * (.25 + w * .3), -.35 + w * .3); } c.stroke(); }
    c.restore();
  },

  /* Rohrpost: Messingmund mit Klappe, darin zieht es */
  extra(c, x, y, s, code, t) {
    if (code !== 6) return; KORN = Math.round(korn(c) * s); c.save(); c.translate(x + s / 2, y + s / 2); c.scale(s, s); c.lineCap = 'round'; const fein = s >= 34;
    teil(c, 'rohr', -.5, -.45, 1, .95, c => {
    oval(c, .03, .06, .45, .41, 'rgba(30,24,34,.3)'); oval(c, .008, .02, .45, .4, TUSCHE); oval(c, 0, .005, .425, .375, MESSINGTIEF); oval(c, -.006, -.008, .415, .36, MESSING);
    c.strokeStyle = '#F9E4A4'; c.lineWidth = .03; c.beginPath(); c.ellipse(-.006, -.004, .385, .33, 0, 2.9, 4.7); c.stroke();
    if (fein) for (let i = 0; i < 8; i++) { const w = i / 8 * TAU + .39; oval(c, cos(w) * .36, sin(w) * .31, .028, .026, TUSCHE); oval(c, cos(w) * .36 - .005, sin(w) * .31 - .006, .016, .014, '#F9E4A4'); }
    oval(c, 0, .01, .29, .245, TUSCHE); oval(c, 0, .035, .262, .212, '#2C2433'); oval(c, 0, .06, .21, .165, '#17121C'); });
    /* Sog: Spirale, die sich nach innen dreht, und ein Formular auf dem Weg */
    c.strokeStyle = '#E9DDC0'; for (let i = 0; i < 3; i++) { const w = -t * 3.2 + i * TAU / 3, k = 1 - (t * .8 + i / 3) % 1; c.globalAlpha = .75 * (1 - abs(k * 2 - 1)); c.lineWidth = .026; c.beginPath(); c.ellipse(0, .04, .06 + k * .19, .045 + k * .155, 0, w, w + 1.5); c.stroke(); } c.globalAlpha = 1;
    const q = (t * .55 + x * .013) % 1; if (q < .8) { const k = 1 - q / .8, w = -q * 9; blatt(c, cos(w) * .2 * k, .03 + sin(w) * .16 * k, .15 * (.3 + k * .7), .11 * (.3 + k * .7), w * 1.3, PAPIER, fein); }
    /* Klappe, flattert im Zug */
    const kl = sin(t * 11) * .025 + sin(t * 2.7) * .03; c.translate(0, -.27); c.scale(1, .42 + kl); c.strokeStyle = TUSCHE; c.lineWidth = .05; c.beginPath(); c.arc(0, -.16, .27, 0, TAU); c.stroke(); c.fillStyle = '#B98830'; c.fill(); c.lineWidth = .035; c.strokeStyle = '#F2CE74'; c.beginPath(); c.arc(0, -.16, .2, 2.7, 4.9); c.stroke(); c.fillStyle = TUSCHE; c.fillRect(-.12, .06, .24, .1);
    c.restore();
  },

  rand(c, x0, y0, w, h, s) {
    /* T: hochkant am Handy sieht man sehr weit nach oben und unten */ const M = 14, T = 30, fein = s >= 34; c.save(); c.translate(x0, y0); c.scale(s, s);
    /* Erdreich, nach außen dunkler */
    const g = c.createRadialGradient(w / 2, h / 2, min(w, h) * .45, w / 2, h / 2, max(w, h) * .5 + 6.5); g.addColorStop(0, '#6A4F3E'); g.addColorStop(.55, '#523C31'); g.addColorStop(1, '#241A19'); c.fillStyle = g; c.fillRect(-M - 2, -T, w + 2 * M + 4, h + 2 * T);
    const aussen = (x, y) => x < -1.1 || x > w + 1.1 || y < -1.1 || y > h + 1.1;
    for (let i = 0; i < 58; i++) { const y = -T + i * (h + 2 * T) / 58, p = []; for (let k = 0; k <= 16; k++) p.push(-M + k * (w + 2 * M) / 16, y + sin(k * .9 + i) * .16 + zuf(i * 5 + k) * .16); feder(c, p, .04, i % 2 ? 'rgba(24,16,18,.3)' : 'rgba(214,170,120,.09)', i); }
    for (let i = 0; i < 560; i++) { const x = -M + zuf(i) * (w + 2 * M), y = -T + zuf(i + 700) * (h + 2 * T); if (!aussen(x, y)) continue; const r = .03 + zuf(i + 90) * .05; if (i % 5) feder(c, [x, y, x + r * 2, y + r * (zuf(i + 3) - .3)], .03, i % 2 ? 'rgba(20,14,18,.55)' : 'rgba(220,180,134,.3)', i); else { const R = r * 3.2; oval(c, x + .03, y + .04, R, R * .72, 'rgba(18,12,16,.5)', i); oval(c, x, y, R, R * .72, i % 2 ? '#8C7B6C' : '#776A66', i); feder(c, rund(x, y, R, R * .72, 14).map((v, j) => v), .03, TUSCHE, i); feder(c, rund(x, y, R * .6, R * .4, 6, 3.3, 4.8), .025, 'rgba(255,240,214,.5)', i); } }
    /* Wurzeln von oben und von den Seiten */
    const wurzel = (x, y, dx, dy, d, l, n) => { let p = [x, y]; let a = x, b = y; for (let i = 0; i < l; i++) { a += dx + (zuf(n + i) - .5) * .5; b += dy + (zuf(n + i + 50) - .5) * .4; p.push(a, b); if (d > .07 && zuf(n + i + 20) > .4) wurzel(a, b, dx * .6 + (zuf(n + i + 8) - .5) * .8, dy * .6 + (zuf(n + i + 9) - .5) * .5, d * .5, 3, n + i * 11 + 100); } p = weich(p); feder(c, p, d + .06, TUSCHE, n); feder(c, p, d, '#A98561', n); feder(c, p.map(v => v - d * .16), d * .3, '#D9BC92', n); };
    for (let i = 0; i < 9; i++) wurzel(-7 + i * (w + 14) / 8, -T, (zuf(i) - .5) * .12, 1, .24, 22 + floor(zuf(i + 4) * 6), i * 77 + 5);
    for (let i = 0; i < 3; i++) { wurzel(-M - 1, h * (.2 + i * .35), 1.05, .1, .18, 10, i * 91 + 700); wurzel(w + M + 1, h * (.3 + i * .3), -1.05, .12, .18, 10, i * 83 + 900); }
    fund(c, -4.6, h * .22, 0); fund(c, w + 4.4, h * .2, 1); fund(c, -4.2, h * .74, 2); fund(c, w + 4.6, h * .7, 3); fund(c, w * .22, h + 3.6, 4); fund(c, w * .75, h + 3.7, 5); fund(c, w * .37, -3.5, 6); fund(c, w * .8, -4.2, 7); ameisen(c, w * .42, h + 2.35, 7); fund(c, w * .3, h + 7.4, 8); fund(c, w * .74, h + 8.6, 9); fund(c, w * .45, h + 13, 2); fund(c, w * .55, h + 18.5, 10); fund(c, w * .62, -8.6, 4); fund(c, w * .44, -11.5, 9); ameisen(c, -7.4, h * .47, 5); ameisen(c, w + 3, h * .47, 5);
    for (const v of [0, 1]) { const g = c.createLinearGradient(0, v ? h + 5 : -4, 0, v ? h + 24 : -20); g.addColorStop(0, 'rgba(36,26,25,0)'); g.addColorStop(1, 'rgba(36,26,25,.86)'); c.fillStyle = g; c.fillRect(-M - 2, v ? h + 5 : -T, w + 2 * M + 4, T - 4); }
    /* Amtsflur: Schachtwände mit Balken, unten Dielen */
    c.fillStyle = 'rgba(16,11,16,.5)'; c.fillRect(-1.26, -1.55, w + 2.52, h + 2.82);
    vieleck(c, [-1.12, -1.4, w + 1.12, -1.4, w + 1.12, h + 1.12, -1.12, h + 1.12], '#8C7A62');
    c.fillStyle = '#7F9080'; c.fillRect(-1.12, -1.4, w + 2.24, 1.4); c.fillStyle = '#CDBE9B'; c.fillRect(-1.12, -1.4, w + 2.24, .62); c.fillStyle = '#5F7365'; c.fillRect(-1.12, -.14, w + 2.24, .14); c.fillStyle = 'rgba(28,33,48,.35)'; c.fillRect(-1.12, -.02, w + 2.24, .06);
    feder(c, [-1.12, -.78, w + 1.12, -.78], .03, '#5A3A2A', 3); feder(c, [-1.12, -1.4, w + 1.12, -1.4], .07, TUSCHE, 4); feder(c, [-1.12, -.14, w + 1.12, -.14], .025, TUSCHE, 7);
    if (fein) for (let i = 0; i < w * 3; i++) schraffur(c, -1 + i * .36, -.24 + zuf(i) * .08, 1, 0, 0, .1, -.12, .012, 'rgba(28,33,48,.3)', i);
    for (const v of [0, 1]) for (let i = 0; i <= h; i++) {      // Seiten: Lehm und Stützbalken
      const X = v ? w : -1.12, y = i; c.fillStyle = i % 2 ? '#86745C' : '#8E7C64'; c.fillRect(X, y, 1.12, 1.02); if (fein) schraffur(c, X + .2 + zuf(i) * .5, y + .2 + zuf(i + 3) * .5, 3, .06, .015, .05, .1, .014, 'rgba(40,28,28,.4)', i + v * 9);
    }
    for (let i = 0; i < (w + 2.2) / .52; i++) { const X = -1.1 + i * .52; c.fillStyle = i % 2 ? '#87735A' : '#8F7B62'; c.fillRect(X, h, min(.53, w + 1.12 - X), 1.1); feder(c, [X, h, X, h + 1.1], .02, 'rgba(40,28,28,.55)', i); if (fein) feder(c, [X + .2, h + .2 + zuf(i) * .3, X + .24, h + .7 + zuf(i) * .3], .014, 'rgba(40,28,28,.35)', i + 5); }
    for (const v of [0, 1]) {                                   // Rohrpostleitung
      const X = v ? w + .78 : -.78; for (const [b, f2] of [[.3, TUSCHE], [.23, MESSINGTIEF], [.17, MESSING]]) { c.fillStyle = f2; c.fillRect(X - b / 2, -.1, b, h + 1.2); } c.fillStyle = '#F9E4A4'; c.fillRect(X - .055, -.1, .035, h + 1.2);
      for (let i = 0; i < h; i += 2) { c.fillStyle = TUSCHE; c.fillRect(X - .2, i + .7, .4, .22); c.fillStyle = '#B98830'; c.fillRect(X - .17, i + .725, .34, .16); c.fillStyle = '#F2CE74'; c.fillRect(X - .17, i + .725, .34, .04); }
    }
    feder(c, [0, 0, w, 0], .05, TUSCHE, 11); feder(c, [w, 0, w, h], .07, TUSCHE, 12); feder(c, [w, h, 0, h], .07, TUSCHE, 13); feder(c, [0, h, 0, 0], .05, TUSCHE, 14);
    /* Schalter, Nummernanzeige, Bilder */
    const schalter = (X, nr, z1, zu) => {
      c.fillStyle = TUSCHE; c.fillRect(X - .98, -1.33, 1.96, 1.12); c.fillStyle = '#7A4A2E'; c.fillRect(X - .94, -1.29, 1.88, 1.02); c.fillStyle = '#2B2530'; c.fillRect(X - .8, -1.0, 1.6, .6);
      if (zu) for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#B7A98A' : '#A79877'; c.fillRect(X - .8, -1.0 + i * .085, 1.6, .087); feder(c, [X - .8, -1 + i * .085, X + .8, -1 + i * .085], .016, 'rgba(28,33,48,.6)', i); }
      else { c.fillStyle = '#E8C983'; c.fillRect(X - .8, -1, 1.6, .6); c.fillStyle = '#C99F5B'; c.fillRect(X + .3, -1, .5, .6); c.save(); c.translate(X - .1, -.42); c.scale(.72, .72); c.beginPath(); c.rect(-1.1, -.9, 2.2, .93); c.clip(); c.lineCap = c.lineJoin = 'round'; KORN = Math.round(korn(c)); maulwurf(c, s * .72, { farbe: { voll: '#7E8A94', dunkel: '#3B4450', hell: '#C9D2D6' }, hut: 0, blick: 3, gang: -1, t: 1, z: .4, stimmung: 'normal' }); c.restore(); }
      c.fillStyle = TUSCHE; c.fillRect(X - 1.06, -.4, 2.12, .15); c.fillStyle = '#A9683E'; c.fillRect(X - 1.03, -.385, 2.06, .1); c.fillStyle = '#D79A67'; c.fillRect(X - 1.03, -.385, 2.06, .025);
      c.fillStyle = PAPIER; c.fillRect(X - .86, -1.25, 1.72, .2); if (fein) { schrift(c, 'SCHALTER ' + nr, X, -1.145, .17, TUSCHE, 0, 'a', 1.6); blatt(c, X + (zu ? 0 : .5), zu ? -.68 : -.55, zu ? 1.34 : .62, zu ? .32 : .22, zu ? -.03 : .05, PAPIER); const z2 = z1.split('|'); z2.forEach((q, i) => schrift(c, q, X + (zu ? 0 : .5), (zu ? -.68 : -.55) + (i - (z2.length - 1) / 2) * .125, zu ? .125 : .1, zu ? ROT : BLAU, zu ? -.03 : .05, 'm', zu ? 1.24 : .56)); }
    };
    const anzeige = X => { c.fillStyle = TUSCHE; c.fillRect(X - .5, -1.26, 1, .5); c.fillStyle = '#2A1A1E'; c.fillRect(X - .45, -1.21, .9, .4); schrift(c, '0004', X, -.99, .36, '#FF5A3C', 0, 'm', .8); if (fein) { blatt(c, X, -.56, .86, .24, .02, '#FFE98A'); schrift(c, 'Sie: 0847', X, -.555, .135, TUSCHE, .02, 'm', .78); } };
    const uhr = X => { oval(c, X + .03, -.93, .31, .31, 'rgba(28,33,48,.4)'); oval(c, X, -.97, .31, .31, TUSCHE); oval(c, X, -.97, .26, .26, PAPIER); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; feder(c, [X + cos(a) * .2, -.97 + sin(a) * .2, X + cos(a) * .24, -.97 + sin(a) * .24], .03, TUSCHE, i); } feder(c, [X, -.97, X + .13, -.86], .045, TUSCHE, 1); feder(c, [X, -.97, X - .1, -1.15], .035, ROT, 2); if (fein) { blatt(c, X, -.48, .66, .2, -.03, PAPIER); schrift(c, 'geht vor', X, -.475, .12, BLAU, -.03, 'm', .58); } };
    const plan = [X => schalter(X, 1, 'Bitte an|Schalter 2', 1), anzeige, X => schalter(X, 3, 'Ja?|Nein.', 0), uhr, X => schalter(X, 2, 'Bitte an|Schalter 1', 1)], k = w >= 15 ? [.09, .27, .5, .7, .9] : [.1, .29, .5, .7, .9]; plan.forEach((q, i) => q(w * k[i]));
    /* Wartebereich unten */
    const bank = (X, l) => { c.fillStyle = 'rgba(20,14,18,.4)'; c.fillRect(X + .05, h + .5, l, .42); for (const q of [.12, l - .22]) { c.fillStyle = TUSCHE; c.fillRect(X + q, h + .6, .1, .36); } for (let i = 0; i < 3; i++) { c.fillStyle = TUSCHE; c.fillRect(X - .02, h + .22 + i * .155, l + .04, .15); c.fillStyle = ['#C08350', '#B27545', '#CD9260'][i]; c.fillRect(X, h + .235 + i * .155, l, .11); feder(c, [X + .1, h + .29 + i * .155, X + l - .1, h + .285 + i * .155], .014, 'rgba(70,36,24,.6)', i); } };
    bank(w * .12, 2.7); bank(w * .62, 2.7);
    if (fein) {
      blatt(c, w * .12 + 1.95, h + .4, .95, .32, -.06, PAPIER); schrift(c, 'Wartezeit:', w * .12 + 1.95, h + .345, .125, BLAU, -.06, 'm', .85); schrift(c, '3 Winter', w * .12 + 1.95, h + .47, .13, ROT, -.06, 'm', .85);
      /* vergessene Melone samt Spinnweben */ const X = w * .62 + .6, Y = h + .3; feder(c, rund(X, Y, .22, .2, 12, Math.PI, TAU), .1, TUSCHE, 3); oval(c, X, Y, .2, .17, '#3A3540'); oval(c, X, Y + .07, .32, .07, TUSCHE); oval(c, X, Y + .055, .29, .05, '#4A4450'); for (let i = 0; i < 4; i++) feder(c, [X + .26, Y + .04, X + .44 + i * .07, Y + .2 - i * .1], .012, 'rgba(255,255,255,.65)', i); feder(c, [X + .36, Y + .13, X + .39, Y + .05, X + .38, Y - .02], .01, 'rgba(255,255,255,.6)', 8);
      /* Nummernspender */ const N = w * .42; c.fillStyle = TUSCHE; c.fillRect(N - .06, h + .4, .12, .6); oval(c, N, h + 1, .22, .07, TUSCHE); c.fillRect(N - .25, h + .08, .5, .46); c.fillStyle = ROT; c.fillRect(N - .21, h + .12, .42, .37); c.fillStyle = '#F0574B'; c.fillRect(N - .21, h + .12, .42, .07); c.fillStyle = PAPIER; c.fillRect(N - .12, h + .36, .24, .28); schrift(c, '848', N, h + .52, .13, TUSCHE); schrift(c, 'NR. ZIEHEN', N, h + .27, .085, PAPIER, 0, 'a', .38);
    }
    c.restore();
  },

  bombe(c, cx, cy, s, t, u) {
    const P = pfade(), fein = s >= 34, e = u * u, puls = sin(t * 7 + e * e * 40), heiss = max(0, (u - .72) / .28);
    KORN = Math.round(korn(c) * s); c.save(); c.translate(cx, cy); c.scale(s, s); c.lineCap = c.lineJoin = 'round'; oval(c, .02, .33, .42, .085, 'rgba(28,26,40,.36)');
    c.translate(heiss * sin(t * 70) * .02, 0); c.rotate(puls * (.02 + heiss * .05)); const k = 1 + puls * .025 + e * .1; c.translate(0, .33); c.scale(k * (1 - puls * .02), k * (1 + puls * .03)); c.translate(0, -.33);
    const alarm = heiss > 0 && sin(t * 30) > 0; if (heiss > 0) { c.strokeStyle = alarm ? '#FF4A36' : PAPIER; c.lineWidth = .13; c.stroke(P.koffer); }
    teil(c, 'koffer' + alarm, -.46, -.32, .92, .72, c => {
      c.strokeStyle = TUSCHE; c.lineWidth = .1; c.beginPath(); c.arc(0, -.12, .13, Math.PI, TAU); c.stroke(); c.strokeStyle = '#9C6A3A'; c.lineWidth = .045; c.stroke(); tusch(c, P.koffer, alarm ? '#A5322A' : '#5A3428', .055);
      c.fillStyle = 'rgba(28,18,24,.35)'; c.fillRect(-.4, .17, .8, .155); c.fillStyle = '#8A5640'; c.fillRect(-.36, -.1, .72, .035); c.strokeStyle = TUSCHE; c.lineWidth = .02; c.beginPath(); c.moveTo(-.39, .04); c.lineTo(.39, .04); c.stroke();
      if (fein) { c.setLineDash([.035, .03]); c.strokeStyle = '#D9A87E'; c.lineWidth = .013; c.strokeRect(-.355, -.075, .71, .36); c.setLineDash([]); }
      c.fillStyle = MESSING; c.beginPath(); c.moveTo(-.4, .24); c.lineTo(-.4, .33); c.lineTo(-.29, .33); c.closePath(); c.moveTo(.4, .24); c.lineTo(.4, .33); c.lineTo(.29, .33); c.closePath(); c.rect(-.32, .0, .07, .09); c.rect(.25, .0, .07, .09); c.fill();
    });
    /* Wecker vor dem Koffer: das rote Feld füllt sich mit der verstrichenen Zeit */
    const kl = sin(t * 60) * (.015 + heiss * .05); c.translate(0, .06);
    c.strokeStyle = TUSCHE; c.lineWidth = .05; c.beginPath(); c.arc(-.15, -.215, .072, 0, TAU); c.moveTo(.222, -.215); c.arc(.15, -.215, .072, 0, TAU); c.stroke(); c.fillStyle = MESSING; c.fill(); c.lineWidth = .035; c.beginPath(); c.moveTo(0, -.2); c.lineTo(kl, -.3); c.stroke(); oval(c, kl, -.3, .035, .03, TUSCHE);
    oval(c, .008, .01, .245, .245, TUSCHE); oval(c, 0, 0, .222, .222, MESSING); oval(c, 0, 0, .19, .19, '#FFFDF4');
    c.fillStyle = '#EE4336'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, .19, -TAU / 4, -TAU / 4 + TAU * min(1, max(.02, u))); c.closePath(); c.fill();
    c.strokeStyle = TUSCHE; if (fein) { c.lineWidth = .016; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.moveTo(cos(a) * .155, sin(a) * .155); c.lineTo(cos(a) * .185, sin(a) * .185); } c.stroke(); }
    const a = -TAU / 4 + TAU * u; c.lineWidth = .042; c.beginPath(); c.moveTo(0, 0); c.lineTo(cos(a) * .15, sin(a) * .15); c.stroke(); oval(c, 0, 0, .034, .034, TUSCHE);
    c.restore();
  },

  flamme(c, cx, cy, s, form, u, t) {
    const auf = stufe(u, -.15, .1), zu = stufe(u, .5, 1), n = floor(t * 14) % 5 * 7 + ((cx * 3 + cy) | 0) % 13, d = .385 * auf * (1 - zu * .8), fein = s >= 34;
    c.save(); c.translate(cx, cy); c.scale(s, s); c.globalAlpha *= 1 - stufe(u, .8, 1) * .8;
    arme(c, form, d + .035, .05, n); c.fillStyle = '#8E1719'; c.fill(); arme(c, form, d, .07, n + 3); c.fillStyle = '#E93C2E'; c.fill(); arme(c, form, d * .7, .12, n + 6); c.fillStyle = '#FFA48C'; c.fill(); arme(c, form, d * .46, .16, n + 9); c.fillStyle = '#FFFBEF'; c.fill();
    /* Stempelstrahlen */
    const m = [[1, 0, -1], [2, 1, 0], [4, 0, 1], [8, -1, 0]].filter(([b]) => form & b);
    for (const [farbe, g] of [['#A81F1F', .8], ['#FFFBEF', .62]]) { c.fillStyle = farbe; c.beginPath(); for (const [b, x, y] of m) for (let i = 0; i < 4; i++) { const v = i % 2 ? 1 : -1, q = v * d * (g + (zuf(b + i + n) - .5) * .22), l = ((i * .27 + zuf(b + i) * .2 + u * 1.3) % 1) * .3, e = l + .2, k = .035 + zuf(i + b) * .03; c.moveTo(x * l - y * (q - k), y * l + x * (q - k)); c.lineTo(x * e - y * q, y * e + x * q); c.lineTo(x * l - y * (q + k), y * l + x * (q + k)); } c.fill(); }
    /* Locherkonfetti fliegt mit */
    const K = fein ? 11 : 6, far = ['#FFFDF4', '#FFD9D2', '#BDD5AF', '#FFFDF4', '#9DB7E4']; for (let i = 0; i < K; i++) { const [, x, y] = m[i % m.length] || [0, 0, 0], l = ((zuf(i + n % 2) * .8 + u * (.7 + zuf(i + 5))) % 1) * .5, q = (zuf(i + 11) - .5) * (.55 + u * .3), r = .032 + zuf(i + 2) * .024, X = x * l - y * q, Y = y * l + x * q; c.fillStyle = TUSCHE; c.beginPath(); c.ellipse(X + .004, Y + .006, r + .012, (r + .012) * (.35 + .65 * abs(sin(u * 9 + i))), i, 0, TAU); c.fill(); c.fillStyle = far[i % 5]; c.beginPath(); c.ellipse(X, Y, r, r * (.35 + .65 * abs(sin(u * 9 + i))), i, 0, TAU); c.fill(); }
    c.restore();
  },

  figur(c, cx, cy, s, f) { KORN = Math.round(korn(c) * s); c.save(); c.translate(cx, cy); c.scale(s, s); f.stimmung === 'raus' ? erledigt(c, s, f) : maulwurf(c, s, f); c.restore(); },

  /* Ein paar Formulare auf dem Dienstweg durch die Luft */
  stimmung(c, B, H, t) {
    const g = min(B, H) * .02; c.save();
    for (let i = 0; i < 7; i++) { const u = (t * (.018 + zuf(i) * .014) + zuf(i + 4)) % 1, x = B * ((zuf(i + 8) + u * .35 + sin(t * .5 + i * 2) * .03) % 1), y = H * (1.08 - u * 1.16), k = cos(t * .9 + i * 2.1), w = sin(t * .4 + i) * .7; c.save(); c.globalAlpha = .32 * sin(u * Math.PI); c.translate(x, y); c.rotate(w); c.transform(1, .15 * k, 0, .35 + .65 * abs(k), 0, 0); c.fillStyle = i % 3 ? '#FFFAEC' : DURCHSCHLAG[1 + i % 2]; c.fillRect(-g * .7, -g, g * 1.4, g * 2); c.strokeStyle = BLAU; c.lineWidth = max(.6, g * .06); c.beginPath(); for (let j = 0; j < 4; j++) { c.moveTo(-g * .45, -g * .6 + j * g * .38); c.lineTo(g * (j === 3 ? 0 : .45), -g * .6 + j * g * .38); } c.stroke(); c.restore(); }
    c.restore();
  },

  karte(c, B, H, t) {
    const b = B / H, m = b / 2, S = H * .58, ich = this;
    const einheit = f => { c.save(); c.scale(H, H); c.lineCap = c.lineJoin = 'round'; f(c); c.restore(); };
    vorgemalt(c, B, H, 'hinten', c => {
      c.fillStyle = '#D6C69F'; c.fillRect(0, 0, b, .44); c.fillStyle = '#7F9080'; c.fillRect(0, .44, b, .5); feder(c, [0, .44, b, .44], .018, '#5A3A2A', 2);
      /* Regal voller Ordner */
      for (const v of [0, 1]) { const X = v ? m + .3 : m - .3 - .62; c.fillStyle = TUSCHE; c.fillRect(X - .015, .1, .65, .5); c.fillStyle = '#4A2E24'; c.fillRect(X, .115, .62, .47); for (let r = 0; r < 2; r++) { let x = X + .02; for (let i = 0; x < X + .55; i++) { const q = .045 + zuf(i + r * 9 + v * 40) * .035, h = .15 + zuf(i + r * 5 + v * 7) * .04, y = .34 + r * .225; c.fillStyle = TUSCHE; c.fillRect(x - .005, y - h - .005, q + .008, h + .005); c.fillStyle = ['#A9423A', '#D9C28A', '#6D8F78', '#49608F', '#CBB890', '#8C5A3C'][floor(zuf(i * 3 + r + v * 11) * 6)]; c.fillRect(x, y - h, q, h); c.fillStyle = PAPIER; c.fillRect(x + q * .2, y - h * .78, q * .6, h * .3); x += q + .006; } c.fillStyle = '#A9683E'; c.fillRect(X, .34 + r * .225, .62, .018); } }
      for (const y of [.13, .15]) feder(c, [m - .17, y + .3, m + .17, y + .3], .006, 'rgba(90,58,42,.4)', y * 99);
    });
    const pendel = sin(t * 1.1) * .07;
    einheit(() => { const g = c.createRadialGradient(m, .3, .05, m, .42, .72); g.addColorStop(0, 'rgba(255,238,176,.62)'); g.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = g; c.fillRect(0, 0, b, 1); });
    const takt = (t * .55) % 1, hoch = takt < .55 ? stufe(takt, .1, .5) : 1 - stufe(takt, .55, .64), wumm = takt > .62 && takt < .75 ? sin((takt - .62) / .13 * Math.PI) : 0;
    c.save(); c.translate(m * H, .57 * H + wumm * .008 * H); c.scale(S, S); c.lineCap = c.lineJoin = 'round'; KORN = Math.round(korn(c));
    maulwurf(c, S, { farbe: { hell: '#FF7A66', voll: '#E8382D', dunkel: '#8E1712' }, hut: 1, blick: 3, gang: -1, t, z: .37, stimmung: 'normal', u: 0 }); c.restore();
    vorgemalt(c, B, H, 'vorn', c => {
      c.fillStyle = TUSCHE; c.fillRect(0, .675, b, .33); c.fillStyle = '#C98A57'; c.fillRect(0, .69, b, .075); c.fillStyle = '#E3AD7C'; c.fillRect(0, .69, b, .014); c.fillStyle = '#8A5234'; c.fillRect(0, .782, b, .22);
      for (let i = 0; i < b / .2; i++) feder(c, [i * .2, .785, i * .2, 1], .014, 'rgba(40,20,18,.6)', i); for (let i = 0; i < 9; i++) feder(c, [zuf(i) * b, .73, zuf(i) * b + .16, .728], .008, 'rgba(90,46,28,.5)', i);
      blatt(c, m - .04, .728, .36, .07, .02, PAPIER, 1); blatt(c, m - .02, .715, .34, .07, -.03, PAPIER, 1);
      c.fillStyle = TUSCHE; c.fillRect(m - .3, .815, .6, .125); c.fillStyle = MESSING; c.fillRect(m - .29, .825, .58, .1); c.fillStyle = '#F2CE74'; c.fillRect(m - .29, .825, .58, .014); schrift(c, 'ZIMMER 0.13', m, .879, .078, TUSCHE, 0, 'a', .5);
      /* Erdloch, durch das man hineinschaut */
      const p = []; for (let i = 0; i <= 44; i++) { const w = i / 44 * TAU, k = 1 + (zuf(i % 44) - .5) * .07; p.push(m + cos(w) * m * .985 * k, .53 + sin(w) * .56 * k); }
      const q = weich(p, 1); c.fillStyle = '#5A4133'; c.beginPath(); c.rect(-.1, -.1, b + .2, 1.2); for (let i = 0; i < q.length; i += 2) i ? c.lineTo(q[i], q[i + 1]) : c.moveTo(q[i], q[i + 1]); c.closePath(); c.fill('evenodd'); feder(c, q, .035, TUSCHE, 5); feder(c, q.map((v, i) => (i % 2 ? (v - .53) * 1.045 + .53 : (v - m) * 1.03 + m)), .016, '#A57E5E', 9);
      for (const v of [-1, 1]) { const o = m + v * m; for (const [f1, k] of [[TUSCHE, .055], ['#A98561', .035]]) feder(c, weich([o - v * .02, -.05, o - v * .1, .1, o - v * .06, .24, o - v * .13, .36]), k, f1, 3); for (const [f1, k] of [[TUSCHE, .04], ['#A98561', .022]]) feder(c, weich([o - v * .09, .08, o - v * .22, .1, o - v * .3, .2]), k, f1, 4); }
      for (let i = 0; i < 9; i++) { const w = zuf(i + 30) * TAU, x = m + cos(w) * m * 1.03, y = .53 + sin(w) * .6; oval(c, x, y, .03, .022, TUSCHE); oval(c, x - .003, y - .003, .022, .016, '#93816F'); }
      const k = c.getTransform().a || 1; c.save(); c.scale(1 / k, 1 / k); ich.weich(c, (m - .5 - m * .24) * k, .66 * k, .32 * k, 1, 2, .3); ich.weich(c, -.02 * k, .58 * k, .44 * k, 2, 1, .62); ich.fest(c, (b - .43) * k, .58 * k, .46 * k, 1, 1, .8); c.restore();
    });
    /* Stempelarm vor dem Tresen */
    einheit(() => { const x = m + .12, y = .69 - hoch * .16; c.beginPath(); c.moveTo(m + .17, .59); c.quadraticCurveTo(m + .26, .66 - hoch * .1, x + .02, y - .07); c.strokeStyle = TUSCHE; c.lineWidth = .1; c.stroke(); c.strokeStyle = '#E8382D'; c.lineWidth = .074; c.stroke();
      c.strokeStyle = TUSCHE; c.lineWidth = .035; c.beginPath(); c.rect(x - .075, y, .15, .032); c.moveTo(x, y); c.lineTo(x, y - .06); c.stroke(); c.fillStyle = '#8C4A2B'; c.fillRect(x - .075, y, .15, .032); c.fillStyle = ROT; c.fillRect(x - .075, y + .022, .15, .012); c.translate(x, y - .075); c.scale(.62, .62); pfote(c, 0, 0, .3, 1);
    });
    if (takt > .64 || takt < .2) einheit(() => { c.globalAlpha = takt < .2 ? 1 - takt * 5 : 1; stempel(c, 'ABGELEHNT', m - .06, .714, .24, .05, -.03, ROT, .9); });
    this.bombe(c, (m + .37) * H, .655 * H, .27 * H, t, (t * .16) % 1 * .86);
    einheit(() => { c.save(); c.translate(m, -.03); c.rotate(pendel); c.strokeStyle = TUSCHE; c.lineWidth = .014; c.beginPath(); c.moveTo(.36, 0); c.lineTo(.36, .1); c.stroke(); c.beginPath(); c.moveTo(.33, .1); c.lineTo(.39, .1); c.lineTo(.47, .19); c.quadraticCurveTo(.36, .215, .25, .19); c.closePath(); c.lineWidth = .025; c.stroke(); c.fillStyle = '#4C7F6B'; c.fill(); oval(c, .36, .2, .035, .025, '#FFF6CF'); c.restore();
      const u = (t * .09) % 1; c.globalAlpha = .9 * min(1, sin(u * Math.PI) * 3); blatt(c, m - .5 + u * .9 + sin(t) * .03, .5 - u * .32, .09, .12 * (.35 + .65 * abs(cos(t * .9))), sin(t * .7) * .6, DURCHSCHLAG[1], 1); });
  },
};

/* Fundstücke im Erdreich */
function fund(c, x, y, nr) {
  c.save(); c.translate(x, y);
  if (nr === 0) { vieleck(c, [-.5, .5, -.62, .05, -.3, -.3, .3, -.3, .62, .05, .5, .5], '#3A333A'); feder(c, [-.5, .5, -.62, .05, -.3, -.3, .3, -.3, .62, .05, .5, .5, -.5, .5], .06, TUSCHE, 1); vieleck(c, [-.28, -.3, -.36, -.52, 0, -.44, .34, -.54, .28, -.3], '#4A424A'); feder(c, [-.34, -.3, .34, -.3], .09, ROT, 2); schrift(c, 'SCHWARZ', 0, .02, .2, PAPIER, -.05, 'a', .84); schrift(c, 'GELD', 0, .25, .2, PAPIER, -.05, 'a', .8); }
  if (nr === 1) { feder(c, [0, -.2, .03, 1.2], .14, TUSCHE, 1); feder(c, [0, -.2, .03, 1.2], .08, '#A98561', 1); vieleck(c, [-.95, -.42, .75, -.42, 1.05, -.15, .75, .12, -.95, .12], '#E4D3A8'); feder(c, [-.95, -.42, .75, -.42, 1.05, -.15, .75, .12, -.95, .12, -.95, -.42], .05, TUSCHE, 3); schrift(c, 'STEUERPARADIES', -.07, -.22, .19, TUSCHE, 0, 'a', 1.5); schrift(c, 'nur mit Formular 7b', -.07, .0, .12, BLAU, 0, 'm', 1.5); }
  if (nr === 2) { const p = []; for (let i = 0; i <= 14; i++) p.push(-.8 + i * .11, sin(i * .9) * .16); feder(c, p, .26, TUSCHE, 1); feder(c, p, .2, '#E79A8C', 1); oval(c, .78, .02, .15, .14, TUSCHE); oval(c, .77, .01, .12, .11, '#F2AFA0'); oval(c, .8, -.02, .025, .03, TUSCHE); vieleck(c, [.6, .1, .7, .1, .74, .36, .65, .46, .57, .36], BLAU); schrift(c, 'Vorkoster', -.1, .5, .16, 'rgba(246,239,220,.6)'); }
  if (nr === 3) { c.fillStyle = TUSCHE; c.fillRect(-.6, -.32, 1.2, .8); c.fillStyle = '#587A6C'; c.fillRect(-.55, -.27, 1.1, .7); c.fillStyle = '#6F9484'; c.fillRect(-.55, -.27, 1.1, .14); schrift(c, 'PORTOKASSE', 0, .06, .17, PAPIER, 0, 'a', 1); schrift(c, 'Inhalt: 1 Knopf', 0, .27, .11, PAPIER, 0, 'm', 1); feder(c, rund(0, -.32, .18, .16, 10, Math.PI, TAU), .06, TUSCHE, 1); }
  if (nr === 4) { for (const [b, f2] of [[.26, TUSCHE], [.17, '#EFE6D0']]) { feder(c, [-.6, .1, .6, -.1], b, f2, 1); for (const [a, d] of [[-.64, .02], [-.6, .2], [.64, -.02], [.6, -.2]]) oval(c, a, d, b * .58, b * .55, f2); } blatt(c, .1, .24, .5, .3, .1, PAPIER, 1); schrift(c, 'Beleg?', .1, .24, .14, ROT, .1); }
  if (nr === 6) { blatt(c, 0, 0, 1.75, .74, .04, '#E4D3A8'); schrift(c, 'NACH OBEN', 0, -.15, .24, TUSCHE, .04, 'a', 1.3); schrift(c, 'nur Mi. 9:00–9:05', 0, .14, .145, BLAU, .04, 'm', 1.55); }
  if (nr === 7) { oval(c, .04, .06, .56, .52, 'rgba(18,12,16,.5)'); oval(c, 0, 0, .54, .5, TUSCHE); oval(c, 0, 0, .49, .45, '#B59A7A'); const p = []; for (let i = 0; i <= 46; i++) { const w = i * .36, q = .47 * (1 - i / 50); p.push(cos(w) * q, sin(w) * q * .92); } feder(c, p, .05, TUSCHE, 3); for (let i = 0; i < 16; i++) { const w = i / 16 * TAU; feder(c, [cos(w) * .33, sin(w) * .3, cos(w + .12) * .45, sin(w + .12) * .41], .026, '#6E5540', i); } blatt(c, .1, .62, 1.3, .24, -.04, PAPIER); schrift(c, 'Sachbearbeiter seit', .1, .575, .1, TUSCHE, -.04, 'm', 1.2); schrift(c, '180 Mio. Jahren', .1, .675, .1, ROT, -.04, 'm', 1.1); }
  if (nr === 8) { oval(c, .08, .62, .6, .16, 'rgba(18,12,16,.5)'); vieleck(c, [-.56, -.6, .56, -.6, .56, .6, -.56, .6], TUSCHE); oval(c, 0, .6, .56, .15, TUSCHE); vieleck(c, [-.5, -.56, .5, -.56, .5, .58, -.5, .58], '#D9A62E'); oval(c, 0, .58, .5, .11, '#D9A62E'); vieleck(c, [.24, -.56, .5, -.56, .5, .62, .24, .66], 'rgba(90,52,20,.4)'); for (const y of [-.2, .28]) feder(c, [-.52, y, 0, y + .07, .52, y], .045, TUSCHE, y * 9); oval(c, 0, -.6, .56, .15, TUSCHE); oval(c, 0, -.61, .5, .11, '#F0C65A'); schrift(c, '§', 0, .08, .42, TUSCHE, 0, 'a'); blatt(c, .1, .88, 1.6, .24, .03, PAPIER); schrift(c, 'Endlager für Formulare', .1, .885, .11, ROT, .03, 'm', 1.5); }
  if (nr === 9) { c.fillStyle = TUSCHE; c.beginPath(); c.arc(0, -.1, .62, Math.PI, TAU); c.lineTo(.62, .7); c.lineTo(-.62, .7); c.fill(); c.fillStyle = '#7A4A2E'; c.beginPath(); c.arc(0, -.1, .54, Math.PI, TAU); c.lineTo(.54, .64); c.lineTo(-.54, .64); c.fill(); for (const x of [-.27, 0, .27]) feder(c, [x, -.55, x, .64], .025, TUSCHE, x * 9); oval(c, .38, .2, .06, .06, TUSCHE); oval(c, .37, .19, .04, .04, MESSING); blatt(c, 0, -.12, .86, .34, -.04, PAPIER); schrift(c, 'EINSPRUCH', 0, -.18, .14, TUSCHE, -.04, 'a', .74); schrift(c, 'zugemauert', 0, -.045, .105, ROT, -.04, 'm', .74); }
  if (nr === 10) { blatt(c, 0, 0, 2.1, .72, -.03, '#E4D3A8'); schrift(c, 'Ab hier ist', 0, -.14, .16, TUSCHE, -.03, 'm', 1.7); schrift(c, 'das Bauamt zuständig', 0, .11, .16, BLAU, -.03, 'm', 1.9); }
  if (nr === 5) { blatt(c, 0, 0, 1.5, .62, -.05, '#E4D3A8'); schrift(c, 'GRABEN NUR MIT', 0, -.13, .16, TUSCHE, -.05, 'a', 1.3); schrift(c, 'GRABESCHEIN', 0, .1, .22, ROT, -.05, 'a', 1.3); }
  c.restore();
}
/* Ameisen tragen Akten weiter, natürlich im Gänsemarsch */
function ameisen(c, x, y, n) {
  for (let i = 0; i < n; i++) { const X = x + i * .62, Y = y + sin(i * 1.7) * .09; c.strokeStyle = TUSCHE; c.lineWidth = .022; c.lineCap = 'round'; c.beginPath(); for (let j = 0; j < 3; j++) for (const v of [-1, 1]) { c.moveTo(X + (j - 1) * .06, Y); c.lineTo(X + (j - 1) * .11 + .02, Y + v * .09); } c.moveTo(X + .13, Y - .02); c.lineTo(X + .21, Y - .08); c.moveTo(X + .13, Y + .02); c.lineTo(X + .22, Y + .03); c.stroke(); oval(c, X - .1, Y, .08, .055, TUSCHE); oval(c, X, Y, .05, .042, TUSCHE); oval(c, X + .1, Y, .055, .05, TUSCHE); oval(c, X - .12, Y - .015, .03, .015, '#8A5A4A'); blatt(c, X - .02, Y - .15, .2, .15, (zuf(i) - .5) * .5, DURCHSCHLAG[i % 5]); }
}
