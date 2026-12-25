/* Froschteich – Papierschnitt-Collage. Alles in Feldeinheiten gezeichnet (c.scale(s, s)), Licht von links oben. */
import { FARBEN, klemme } from '../konfig.js';
import { hut } from '../huete.js';

const TAU = Math.PI * 2;
const zu = (z, n) => { const v = Math.sin(z * 91.73 + n * 47.31 + 1.7) * 43758.5453; return v - Math.floor(v); };
const PAPIER = '#FBF3DF', SCHATTEN = 'rgba(16,40,48,.30)';

/* ---------- Schere und Leim ---------- */
const lager = new Map();
const form = (name, bau) => { let p = lager.get(name); if (!p) lager.set(name, p = bau()); return p; };
const pfad = (pkt, zu_ = true) => { const q = new Path2D(); pkt.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); if (zu_) q.closePath(); return q; };
/* Rundes, mit der Schere geschnitten: kurze gerade Schnitte statt sauberer Kurve */
const rund = (cx, cy, rx, ry, n = 16, wackel = .03, z = .5, dreh = 0) => { const p = []; for (let i = 0; i < n; i++) { const a = dreh + (i + (zu(z, i) - .5) * .35) / n * TAU, k = 1 + (zu(z, i + 40) - .5) * 2 * wackel; p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } return p; };
/* Eine Papierlage: Schatten, Blatt, helle Schnittkante */
const lage = (c, q, farbe, o = {}) => {
  const { kante = 'rgba(255,248,226,.75)', dick = .022, sx = .035, sy = .055, schatten = SCHATTEN } = o;
  if (schatten) { c.save(); c.translate(sx, sy); c.fillStyle = schatten; c.fill(q); c.restore(); }
  c.fillStyle = farbe; c.fill(q);
  if (kante) { c.strokeStyle = kante; c.lineWidth = dick; c.lineJoin = 'round'; c.stroke(q); }
};
const fasern = (c, x, y, b, h, n, z, farbe) => { c.strokeStyle = farbe; c.lineWidth = .012; c.beginPath(); for (let i = 0; i < n; i++) { const fx = x + zu(z, i + 3) * b, fy = y + zu(z, i + 17) * h, a = zu(z, i + 31) * TAU, l = .03 + zu(z, i + 51) * .06; c.moveTo(fx, fy); c.lineTo(fx + Math.cos(a) * l, fy + Math.sin(a) * l); } c.stroke(); };
const seerose = (cx, cy, r, dreh, z) => { const p = [[cx + Math.cos(dreh) * r * .12, cy + Math.sin(dreh) * r * .1]]; for (let i = 0; i <= 13; i++) { const a = dreh + .26 + i / 13 * (TAU - .52), k = r * (1 + (zu(z, i) - .5) * .08); p.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k * .86]); } return p; };

/* ---------- Boden ---------- */
const F = { boden: '#8FC0BC', boden2: '#86B8B6', rand: '#4C7F55', rand2: '#1D3F39', akzent: '#F2683C', licht: '#FBF3DF', tief: '#12302F' };

function boden(c, x, y, s, gx, gy, z) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = F.boden; c.fillRect(-.005, -.005, 1.01, 1.01);
  if ((gx + gy) % 2) {
    const e = n => (zu(z, n) - .5) * .035, q = pfad([[.02 + e(1), .025 + e(2)], [.5, .012 + e(3)], [.98 + e(4), .025 + e(5)], [.985 + e(6), .5], [.975 + e(7), .975 + e(8)], [.5, .985 + e(9)], [.02 + e(10), .975 + e(11)], [.012 + e(12), .5]]);
    lage(c, q, F.boden2, { schatten: 'rgba(16,60,66,.13)', sx: .012, sy: .022, kante: 'rgba(235,250,240,.20)', dick: .016 });
  }
  if (z > .74) { const q = pfad(seerose(.34 + zu(z, 5) * .3, .36 + zu(z, 6) * .3, .2 + zu(z, 7) * .12, zu(z, 8) * TAU, z)); lage(c, q, z > .87 ? '#7FB4A4' : '#7DB1A8', { schatten: 'rgba(16,60,66,.12)', sx: .015, sy: .025, kante: 'rgba(235,250,235,.22)', dick: .014 }); }
  else if (z < .22) { c.strokeStyle = 'rgba(235,250,244,.22)'; c.lineWidth = .02; c.beginPath(); for (let k = 0; k < 2; k++) { const yy = .38 + k * .2 + z * .4, xx = .22 + zu(z, k) * .2; c.moveTo(xx, yy); c.quadraticCurveTo(xx + .1, yy - .06, xx + .2, yy); c.quadraticCurveTo(xx + .3, yy + .06, xx + .4, yy); } c.stroke(); }
  if (s >= 34) fasern(c, .05, .05, .9, .9, 5, z, 'rgba(245,255,248,.16)');
  c.restore();
}

/* ---------- Bemooster Stein ---------- */
function fest(c, x, y, s, gx, gy, z) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const fein = s >= 34, d = z * TAU;
  const klotz = (cx, cy, rx, ry, n, wk, q) => { const p = []; for (let i = 0; i < n; i++) { const a = d + (i + (zu(q, i) - .5) * .5) / n * TAU, C = Math.cos(a), S = Math.sin(a), k = Math.pow(Math.pow(Math.abs(C), 2.7) + Math.pow(Math.abs(S), 2.7), -1 / 2.7) * (1 - zu(q, i + 40) * wk); p.push([cx + C * rx * k, cy + S * ry * k]); } return pfad(p); };
  lage(c, klotz(.5, .53, .485, .455, 11, .09, z), '#26323B', { schatten: null, kante: 'rgba(10,22,28,.6)' });
  lage(c, klotz(.495, .45, .475, .43, 11, .09, z), '#435159', { schatten: null, kante: 'rgba(214,226,224,.38)' });
  const kopf = klotz(.45, .34, .385, .31, 8, .16, zu(z, 2)); lage(c, kopf, '#62727B', { sx: .025, sy: .04, kante: 'rgba(240,244,236,.6)' });
  if (fein) { /* Bruchkanten */ c.strokeStyle = 'rgba(12,22,28,.55)'; c.lineWidth = .02; c.beginPath(); const b = .3 + zu(z, 21) * .3; c.moveTo(b, .66); c.lineTo(b + .04, .77); c.lineTo(b - .02, .86); c.moveTo(b + .04, .77); c.lineTo(b + .13, .81); c.stroke(); }
  if (fein) { /* Zeitungspapier: Zeilen ohne Text */ c.save(); c.clip(kopf); c.rotate((zu(z, 4) - .5) * .5); c.strokeStyle = 'rgba(18,28,36,.28)'; c.lineWidth = .018; c.beginPath(); for (let i = 0; i < 9; i++) { let xx = -.1; const yy = -.05 + i * .085; while (xx < 1.1) { const l = .05 + zu(z, i * 7 + xx * 13) * .16; c.moveTo(xx, yy); c.lineTo(xx + l, yy); xx += l + .035; } } c.stroke(); c.restore(); }
  /* Moos hängt wie ein Lappen über die obere Kante */
  const m = [], n = 9, li = .12 + zu(z, 9) * .1, re = .74 + zu(z, 10) * .14; for (let i = 0; i <= n; i++) { const u = i / n, a = Math.PI * (1 + u); m.push([(li + re) / 2 + Math.cos(a) * (re - li) / 2, .27 + Math.sin(a) * .25 + (zu(z, i + 60) - .5) * .02]); } for (let i = n - 1; i > 0; i--) { const u = i / n; m.push([li + (re - li) * u, .33 + (i % 2 ? .13 : .01) * (.6 + zu(z, i + 70) * .8)]); }
  lage(c, pfad(m), '#4E7138', { sx: .02, sy: .035, kante: 'rgba(214,232,160,.55)' });
  const mx = (li + re) / 2 - .06; lage(c, pfad(rund(mx, .17, .2, .1, 11, .1, zu(z, 12))), '#7E9F45', { sx: .015, sy: .025, kante: 'rgba(240,246,190,.55)', dick: .016 });
  if (fein) {
    c.fillStyle = 'rgba(232,240,170,.75)'; c.beginPath(); for (let i = 0; i < 5; i++) { const px = mx - .14 + i * .07, py = .14 + zu(z, i + 80) * .07; c.moveTo(px + .012, py); c.arc(px, py, .012, 0, TAU); } c.fill();
    if (z > .82) schnecke(c, .66, .3, .15);
    else if (z < .16) { for (let i = 0; i < 2; i++) { const px = .66 + i * .12, py = .36 + i * .05; c.fillStyle = PAPIER; c.fillRect(px - .018, py - .05, .036, .1); lage(c, pfad([[px - .07, py - .04], [px - .045, py - .1], [px, py - .125], [px + .045, py - .1], [px + .07, py - .04]]), '#D99A3C', { sx: .008, sy: .015, dick: .012 }); } }
  }
  c.restore();
}
function schnecke(c, x, y, r) {
  c.save(); c.translate(x, y); c.scale(r, r);
  lage(c, pfad([[-1, .75], [-.9, .4], [.5, .35], [.95, -.35], [1.2, -.3], [1.15, .35], [.95, .75]]), '#E9C9A0', { sx: .1, sy: .15, dick: .08 });
  c.strokeStyle = '#7A4A35'; c.lineWidth = .08; c.beginPath(); c.moveTo(1, -.35); c.lineTo(.9, -.8); c.moveTo(1.15, -.3); c.lineTo(1.3, -.75); c.stroke();
  lage(c, pfad(rund(-.15, -.05, .72, .68, 12, .05, .3)), '#C9684A', { sx: .08, sy: .12, dick: .09 });
  c.strokeStyle = '#7A2F26'; c.lineWidth = .11; c.beginPath(); for (let i = 0; i <= 22; i++) { const a = i * .5, k = .52 - i * .022; c[i ? 'lineTo' : 'moveTo'](-.15 + Math.cos(a) * k, -.05 + Math.sin(a) * k); } c.stroke();
  c.restore();
}

/* ---------- Schilfkorb ---------- */
const STROH = ['#EBC36B', '#D9A74C', '#C08A35'], STROHTIEF = '#6E471C';
function weich(c, x, y, s, gx, gy, z) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const fein = s >= 34, e = n => (zu(z, n) - .5) * .02;
  const bauch = pfad([[.07 + e(1), .28], [.93 + e(2), .28], [.95 + e(3), .55], [.87 + e(4), .955], [.5, .975], [.13 + e(5), .955], [.05 + e(6), .55]]);
  lage(c, bauch, STROHTIEF, { schatten: null, kante: null });
  c.save(); c.clip(bauch);
  const sp = fein ? 6 : 4, zl = fein ? 4 : 3, bw = .9 / sp, bh = .62 / zl;
  for (let r = 0; r < zl; r++) for (let k = 0; k < sp; k++) {
    const quer = (r + k) % 2, X = .05 + k * bw, Y = .35 + r * bh; c.fillStyle = quer ? STROH[(zu(z, r * 9 + k) * 1.8) | 0] : STROH[2];
    if (quer) c.fillRect(X - bw * .12, Y + bh * .08, bw * 1.24, bh * .84); else c.fillRect(X + bw * .12, Y - bh * .1, bw * .76, bh * 1.2);
    c.fillStyle = quer ? 'rgba(255,246,214,.6)' : 'rgba(255,240,200,.28)'; if (quer) c.fillRect(X - bw * .12, Y + bh * .08, bw * 1.24, .016); else c.fillRect(X + bw * .12, Y - bh * .1, .014, bh * 1.2);
  }
  c.fillStyle = 'rgba(70,40,10,.22)'; c.fillRect(.72, .2, .3, .8); c.fillStyle = 'rgba(50,28,8,.35)'; c.fillRect(0, .3, 1, .1);
  c.restore();
  /* Henkel, dann Deckel davor */
  c.lineCap = 'round'; c.strokeStyle = STROHTIEF; c.lineWidth = .1; c.beginPath(); c.arc(.5, .13, .13, Math.PI, 0); c.stroke(); c.strokeStyle = STROH[1]; c.lineWidth = .055; c.beginPath(); c.arc(.495, .125, .13, Math.PI, 0); c.stroke();
  c.save(); c.translate(.5, .23); c.rotate((zu(z, 20) - .5) * .1);
  lage(c, pfad(rund(0, .035, .48, .15, 16, .02, z)), STROH[2], { sx: .02, sy: .06, kante: null, schatten: 'rgba(50,28,8,.45)' });
  lage(c, pfad(rund(0, 0, .475, .145, 16, .02, z)), STROH[0], { schatten: null, kante: 'rgba(255,250,226,.85)' });
  if (fein) { c.strokeStyle = 'rgba(140,92,30,.6)'; c.lineWidth = .018; for (const k of [.7, .42]) { c.beginPath(); c.ellipse(0, 0, .47 * k, .14 * k, 0, 0, TAU); c.stroke(); } c.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + z; c.moveTo(Math.cos(a) * .2, Math.sin(a) * .06); c.lineTo(Math.cos(a) * .45, Math.sin(a) * .135); } c.stroke(); }
  c.restore();
  if (fein && z > .55) { /* ein Schilfblatt klemmt heraus */ const u = z > .78 ? 1 : -1; c.save(); c.translate(.5 + u * .3, .3); c.scale(u, 1); lage(c, pfad([[-.08, 0], [.08, .1], [.16, .3], [.13, .42], [.06, .24], [-.1, .06]]), '#6E9A4B', { sx: .015, sy: .03, dick: .014 }); c.restore(); }
  c.restore();
}

function zerfall(c, x, y, s, u, z) {
  c.save(); c.translate(x + s * .5, y + s * .55); c.scale(s, s);
  const a = 1 - Math.pow(1 - u, 2.4); c.globalAlpha = klemme((1 - u) * 2.2, 0, 1);
  const st = form('streifen', () => pfad([[-.24, -.05], [.22, -.062], [.25, .045], [-.22, .06]]));
  for (let i = 0; i < 10; i++) {
    const w = i / 10 * TAU + z * 5, k = .12 + a * (.3 + zu(z, i) * .34);
    c.save(); c.translate(Math.cos(w) * k, Math.sin(w) * k * .85 - Math.sin(u * Math.PI) * .22); c.rotate((i % 2 ? 0 : 1.57) + a * (zu(z, i + 9) - .5) * 7); c.scale(1 - u * .45, (1 - u * .4) * (.35 + .65 * Math.abs(Math.cos(a * 5 + i))));
    c.fillStyle = 'rgba(60,34,12,.5)'; c.translate(.02, .035); c.fill(st); c.translate(-.02, -.035); c.fillStyle = u > .3 && i % 3 === 0 ? '#8A4A22' : STROH[i % 3]; c.fill(st); c.strokeStyle = 'rgba(255,246,214,.7)'; c.lineWidth = .018; c.stroke(st); c.restore();
  }
  c.restore();
}

/* ---------- Strömung: Papierwellen wandern in Fließrichtung ---------- */
function extra(c, x, y, s, code, t) {
  if (code < 1 || code > 4) return;
  c.save(); c.translate(x + s / 2, y + s / 2); c.scale(s, s); c.beginPath(); c.rect(-.5, -.5, 1, 1); c.clip(); c.rotate((code - 2) * Math.PI / 2);
c.fillStyle = '#69A5AE'; c.fillRect(-.51, -.51, 1.02, 1.02);
  /* breite Bugwelle, dahinter zwei auslaufende Streifen: Richtung auch im Standbild klar */
  const w = [['w0', .15, '#E4F3EA'], ['w1', .06, '#A9D3D0'], ['w2', .03, '#94C5C6']], p = t * .95 % 1;
  for (let i = -1; i < 2; i++) for (let k = 0; k < 3; k++) {
    const q = form(w[k][0], () => { const v = [], h = [], d = w[k][1]; for (let n = 0; n <= 8; n++) { const b = -.5 + n / 8, a = Math.abs(b) * 2, x = -a * .3 - a * a * .06 + (n % 2 ? .012 : 0); v.push([x, b]); h.unshift([x - d * (1 - a * .45), b]); } return pfad(v.concat(h)); });
    c.save(); c.translate(-.1 + p + i - k * .21 - (k ? .06 : 0), 0); if (!k) { c.fillStyle = 'rgba(14,58,70,.34)'; c.translate(.05, 0); c.fill(q); c.translate(-.05, 0); } c.fillStyle = w[k][2]; c.fill(q); if (!k) { c.strokeStyle = '#FFFFF6'; c.lineWidth = .02; c.stroke(q); } c.restore();
  }
  c.restore();
}

/* ---------- Ufer ---------- */
function rand(c, x0, y0, w, h, s) {
  c.save(); c.translate(x0, y0); c.scale(s, s);
  const A = 14; c.fillStyle = F.rand; c.fillRect(-A, -A, w + 2 * A, h + 2 * A);
  const fein = s >= 34;
  /* Karopapier-Wiese */
  c.strokeStyle = 'rgba(240,250,210,.09)'; c.lineWidth = .02; c.beginPath(); for (let i = -2; i <= w + 2; i += .25) { c.moveTo(i, -2); c.lineTo(i, h + 2); } for (let i = -2; i <= h + 2; i += .25) { c.moveTo(-2, i); c.lineTo(w + 2, i); } c.stroke();
  /* art 0: Wellenschnitt, 1: Laubbögen, 2: Grasschnitt */
  const rahmen = (ab, hub, z, art = 0) => { const p = [], W = w + 2 * ab, H = h + 2 * ab, st = art === 2 ? .16 : .2;
    const kante = (x, y, dx, dy, l) => { const m = Math.round(l / st); for (let i = 0; i < m; i++) { const v = i / m * l, b = v / (art ? 1.15 : 2.1) + z * 7 + dx * 2 + dy * 3, k = Math.floor(b), g = b - k; let o = art === 1 ? Math.sin(g * Math.PI) * hub * (.7 + zu(z, k) * .6) : art === 2 ? (i % 2 ? hub * (.4 + zu(z, i) * .9) : -hub * .3) : Math.sin(b * TAU) * hub * .6 + Math.sin(b * 11 + z) * hub * .35; o += (zu(z, i + 90) - .5) * .05; p.push([x + dx * v + dy * o * -1, y + dy * v + dx * o]); } };
    kante(-ab, -ab, 1, 0, W); kante(w + ab, -ab, 0, 1, H); kante(w + ab, h + ab, -1, 0, W); kante(-ab, h + ab, 0, -1, H);
    const q = new Path2D(); q.rect(-A - 1, -A - 1, w + 2 * A + 2, h + 2 * A + 2); q.addPath(pfad(p)); return q; };
  const blatt = (q, farbe, tiefe) => { c.save(); c.translate(tiefe * .7, tiefe); c.fillStyle = 'rgba(6,24,24,.38)'; c.fill(q, 'evenodd'); c.restore(); c.fillStyle = farbe; c.fill(q, 'evenodd'); c.strokeStyle = 'rgba(240,248,214,.5)'; c.lineWidth = .035; c.stroke(q); };
  /* heller Uferstreifen direkt am Wasser */
  const u1 = [], us = (x, y, dx, dy, l) => { const m = Math.round(l * 1.6); for (let i = 0; i < m; i++) { const o = .16 + zu(.37 + dx + dy * 2, i) * .13; u1.push([x + dx * i / m * l + dy * o, y + dy * i / m * l - dx * o]); } };
  us(-.1, 0, 1, 0, w + .2); us(w, -.1, 0, 1, h + .2); us(w + .1, h, -1, 0, w + .2); us(0, h + .1, 0, -1, h + .2);
  lage(c, pfad(u1), '#E6D7A6', { sx: .05, sy: .09, kante: 'rgba(255,252,235,.9)', dick: .03 });
  c.fillStyle = 'rgba(80,70,30,.35)'; c.fillRect(-.045, -.045, w + .09, h + .09);

  /* Kleinkram auf dem Ring: flach, damit Geister gut sichtbar bleiben */
  const ring = []; for (let i = 0; i < w; i++) ring.push([i + .5, -.62], [i + .5, h + .62]); for (let i = 0; i < h; i++) ring.push([-.62, i + .5], [w + .62, i + .5]);
  ring.forEach(([x, y], i) => { const v = zu(.61, i); if (v < .22) { c.save(); c.translate(x, y); c.rotate(v * 40); lage(c, pfad(rund(0, 0, .13 + v * .3, .1 + v * .2, 9, .08, v)), v < .1 ? '#8FA3A0' : '#A9B3A2', { sx: .02, sy: .035 }); c.restore(); } else if (v > .8) gras(c, x, y + .1, .2, v, '#7FA85A'); });

  const wiese = rahmen(1.22, .1, .2, 2); blatt(wiese, '#39694A', .07);
  if (fein) { c.save(); c.clip(wiese, 'evenodd'); c.strokeStyle = 'rgba(235,250,210,.07)'; c.lineWidth = .06; c.beginPath(); for (let i = -20; i < w + h + 10; i += .3) { c.moveTo(i, -3); c.lineTo(i - h - 6, h + 3); } c.stroke(); c.restore(); }
  const rohr = (x, y, g, z) => { for (let i = 0; i < 4; i++) { const o = (i - 1.5) * .2 * g, n = (zu(z, i) - .5) * .35 + o * .3, hh = (1.1 + zu(z, i + 5) * .7) * g; c.save(); c.translate(x + o, y); c.rotate(n); c.fillStyle = 'rgba(6,24,24,.3)'; c.fill(pfad([[.03, .02], [.12, .02], [.09, -hh], [.05, -hh]]));
      if (i % 2) { lage(c, pfad([[-.03 * g, 0], [.03 * g, 0], [.018 * g, -hh], [-.018 * g, -hh]]), '#8FA35A', { schatten: null, dick: .014 }); lage(c, pfad([[-.075 * g, -hh * .72], [-.06 * g, -hh * 1.02], [.05 * g, -hh * 1.04], [.075 * g, -hh * .74], [.02 * g, -hh * .69]]), '#8A4F2C', { sx: .03, sy: .04, dick: .018 }); }
      else lage(c, pfad([[-.07 * g, 0], [.07 * g, 0], [.06 * g, -hh * .6], [.0, -hh * 1.12], [-.045 * g, -hh * .6]]), i ? '#5F8F4E' : '#79A655', { schatten: null, dick: .016 }); c.restore(); } };
  blatt(rahmen(2.15, .26, .5, 1), '#2A5443', .1);
  for (let i = 0; i < w + 3; i += 1) { const v = zu(.27, i); if (v > .42) rohr(i - 1, -1.35 - v * .25, .8 + v * .3, v); }
  for (let i = 0; i < w + 5; i++) { const v = zu(.83, i); if (v > .45) blume(c, i - 2 + v * .4, h + 1.55 + v * .3, .16 + v * .07, v); }
  for (let i = 0; i < h; i++) { const v = zu(.44, i); if (v > .5) rohr(-1.65 - v * .2, i + .9, .75, v); const v2 = zu(.71, i); if (v2 > .5) rohr(w + 1.65 + v2 * .2, i + .9, .75, v2); }
  if (fein) schild(c, w - 2.2, -.58);
  blatt(rahmen(3.15, .3, .8), '#1F4339', .13);
  for (let i = 0; i < 9; i++) { const v = zu(.19, i), vv = zu(.53, i); rohr(-2.6 + v * (w + 5), i % 2 ? -2.7 - vv : h + 4.1 + vv, 1.1, v); }
  boot(c, -2.75, h - .9); pilze(c, w + 2.75, h - .4); blatt(rahmen(4.5, .4, .33, 1), '#17342F', .16); blatt(rahmen(6, .5, .12), '#112826', .18);
  c.restore();
}
/* Papierschiffchen aus der Zeitung, auf Grund gelaufen */
const boot = (c, x, y) => { c.save(); c.translate(x, y); c.rotate(-.12); lage(c, pfad([[-.42, -.1], [.02, -1], [.44, -.14]]), '#E9E2CC', { sx: .05, sy: .07 }); lage(c, pfad([[-1, -.42], [-.3, -.06], [.36, -.08], [1, -.46], [.62, .36], [-.6, .38]]), PAPIER, { sx: .06, sy: .1 }); c.strokeStyle = 'rgba(40,50,56,.4)'; c.lineWidth = .03; c.beginPath(); for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) { c.moveTo(-.55 + k * .38 + i * .02, .02 + i * .08); c.lineTo(-.27 + k * .38 - (k === 2 ? i * .05 : 0), .02 + i * .08); } c.stroke(); c.fillStyle = 'rgba(181,56,42,.85)'; c.fillRect(-.12, -.52, .26, .2); c.restore(); };
/* Trichterlinge aus Packpapier, mit Lamellen */
const pilze = (c, x, y) => { for (const [dx, dy, g] of [[.55, -.15, .75], [-.35, .1, 1], [.3, .5, .55]]) { c.save(); c.translate(x + dx, y + dy); c.scale(g, g); lage(c, pfad([[-.09, -.6], [.1, -.6], [.14, .2], [-.17, .22]]), '#D9C49A', {}); lage(c, pfad([[-.62, -.92], [.6, -.98], [.36, -.62], [.12, -.42], [-.14, -.42], [-.4, -.6]]), '#C98A4B', { sx: .05, sy: .09 }); lage(c, pfad(rund(-.01, -.95, .62, .16, 13, .05, .4)), '#8C6BA8', { schatten: null }); c.strokeStyle = 'rgba(90,50,20,.5)'; c.lineWidth = .03; c.beginPath(); for (let i = -2; i < 3; i++) { c.moveTo(i * .18, -.78); c.lineTo(i * .06, -.48); } c.stroke(); c.restore(); } };
const gras = (c, x, y, g, z, farbe) => { for (let i = 0; i < 3; i++) lage(c, pfad([[x - g * .4 + i * g * .3, y], [x - g * .15 + i * g * .3, y], [x + (i - 1) * g * .7 + (zu(z, i) - .5) * g * .3, y - g * (1 + zu(z, i + 4) * .7)]]), farbe, { sx: .015, sy: .025, dick: .012 }); };
const blume = (c, x, y, r, z) => { const p = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + z, k = i % 2 ? r * .55 : r; p.push([x + Math.cos(a) * k, y + Math.sin(a) * k * .8]); } lage(c, pfad(seerose(x + r * .3, y + r * .4, r * 1.5, z * 9, z)), '#5E9354', { dick: .016 }); lage(c, pfad(p), z > .7 ? '#F4B8C6' : '#F7EFE0', { dick: .014, sx: .02, sy: .035 }); lage(c, pfad(rund(x, y, r * .28, r * .22, 8, .05, z)), '#F2B73A', { dick: .01, sx: .01, sy: .02 }); };
const schild = (c, x, y) => { c.save(); c.translate(x, y); c.rotate(-.05); lage(c, pfad([[-.05, 0], [.05, 0], [.04, .42], [-.03, .42]]), '#9A6B3C', { dick: .015 }); lage(c, pfad([[-.95, -.32], [.93, -.36], [.97, .1], [-.92, .14]]), PAPIER, { sx: .05, sy: .08 }); c.fillStyle = '#B5382A'; c.font = '700 .22px "Trebuchet MS", "Segoe UI", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Quaken verboten', 0, -.1, 1.7); c.restore(); };

/* ---------- Knallfrosch ---------- */
function bombe(c, cx, cy, s, t, u) {
  const p = Math.sin(t * 6 + u * u * 34), k = 1 + p * (.035 + u * .055) + u * .05, not = u > .72 && Math.sin(u * 150) > 0;
  c.save(); c.translate(cx, cy + s * .02); c.scale(s, s);
  c.fillStyle = 'rgba(12,38,46,.34)'; c.beginPath(); c.ellipse(.03, .33, .35, .1, 0, 0, TAU); c.fill();
  c.translate(0, .32); c.scale(1 + (k - 1) * 1.1, 2 - k > .9 ? k : k); c.translate(0, -.32); if (u > .6) c.rotate(Math.sin(t * 47) * .05 * (u - .5) * 2);
  /* Zündschnur wird kürzer */
  const l = 1 - u * .75, zx = .12 + .2 * l, zy = -.36 - .16 * l; c.lineCap = 'round'; c.strokeStyle = '#2A1420'; c.lineWidth = .075; c.beginPath(); c.moveTo(.08, -.24); c.quadraticCurveTo(.06, -.44, zx, zy); c.stroke(); c.strokeStyle = PAPIER; c.lineWidth = .035; c.stroke();
  const rolle = form('rolle', () => pfad([[-.33, -.03], [-.29, -.085], [0, -.095], [.29, -.085], [.33, -.03], [.33, .035], [.29, .085], [0, .09], [-.29, .085], [-.33, .035]]));
  for (let i = 0; i < 4; i++) {
    const o = i % 2 ? .035 : -.035; c.save(); c.translate(o, .24 - i * .145);
    c.strokeStyle = '#2B0E1C'; c.lineWidth = .07; c.lineJoin = 'round'; c.stroke(rolle); c.fillStyle = not ? '#FF7A3A' : i % 2 ? '#A81F3A' : '#7C1433'; c.fill(rolle);
    c.fillStyle = not ? '#FFE9A8' : i % 2 ? '#DB5560' : '#B23A52'; c.fillRect(-.28, -.082, .56, .03);
    /* gerollte Enden */
    c.fillStyle = PAPIER; c.beginPath(); c.arc(i % 2 ? .29 : -.29, 0, .062, 0, TAU); c.fill(); c.strokeStyle = '#8A5A3A'; c.lineWidth = .02; c.beginPath(); c.arc(i % 2 ? .29 : -.29, 0, .03, 0, 5); c.stroke(); c.restore();
  }
  /* Gesicht auf aufgeklebtem Etikett */
  const et = form('etikett', () => pfad([[-.2, -.13], [-.02, -.15], [.21, -.125], [.22, .13], [.02, .155], [-.215, .125]])); c.save(); c.translate(0, .03); lage(c, et, PAPIER, { sx: .02, sy: .035, schatten: 'rgba(30,6,20,.5)', kante: null });
  c.fillStyle = '#2B0E1C'; const au = .03 + u * .014; c.beginPath(); c.arc(-.09, -.01, au, 0, TAU); c.arc(.09, -.01, au, 0, TAU); c.fill();
  c.strokeStyle = '#2B0E1C'; c.lineWidth = .036; c.beginPath(); c.moveTo(-.16, -.085); c.lineTo(-.045, -.045); c.moveTo(.16, -.085); c.lineTo(.045, -.045); c.moveTo(-.075, .1); c.quadraticCurveTo(0, .035 - u * .03, .075, .1); c.stroke(); c.restore();
  /* Funke */
  const f = form('funke', () => { const q = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = i % 2 ? .42 : 1; q.push([Math.cos(a) * r, Math.sin(a) * r]); } return pfad(q); });
  c.translate(zx, zy); c.rotate(Math.floor(t * 12) * .7); const g = .085 + .03 * Math.sin(t * 31) + u * .03; c.scale(g, g); c.fillStyle = '#E0402A'; c.fill(f); c.scale(.62, .62); c.fillStyle = '#FFE27A'; c.fill(f);
  c.restore();
}

/* ---------- Papierfetzen-Strahlen ---------- */
function strahl(c, bits, w, zack, takt) {
  const ein = bits === 1 || bits === 2 || bits === 4 || bits === 8;
  c.beginPath();
  for (let d = 0; d < 4; d++) {
    const nx = d === 1 ? 1 : d === 3 ? -1 : 0, ny = d === 0 ? -1 : d === 2 ? 1 : 0, P = (a, b, erst) => { const X = nx * a - ny * b, Y = ny * a + nx * b; erst ? c.moveTo(X, Y) : c.lineTo(X, Y); }, R = n => .55 + zu(takt, d * 11 + n) * .9;
    P(w * .94, -w * .94, d === 0);
    if (bits & (1 << d)) { /* Fetzen zeigen vom Knall weg */
      const l = .5 - w; P(w + l * .55 * R(1), -w - zack * R(2)); P(w + l * .6, -w + zack * .5); P(.5, -w); P(.5, w); P(w + l * .75, w + zack * R(3)); P(w + l * .3, w - zack * .4);
    } else { const aus = ein && bits & (1 << ((d + 2) % 4)) ? .26 : .02, n = 5; for (let i = 1; i < n * 2; i++) { const b = -w + w * i / n, bg = Math.sin(i / n * Math.PI / 2); P(w * (1 + aus * bg) + (i % 2 ? zack * R(i) : -zack * .45), b + (i % 2 ? w * .16 * (zu(takt, i + d) - .5) : 0)); } }
    P(w * .94, w * .94);
  }
  c.closePath();
}
const GLUT = [[1.09, .2, 'rgba(70,14,6,.38)'], [1, 0, '#FFC2A0'], [.955, 0, '#D93420'], [.77, .2, '#FFD9A8'], [.735, .2, '#F9862A'], [.545, .4, '#FFF0BE'], [.515, .4, '#FFD248'], [.27, .6, '#FFFBEA']];
function flamme(c, cx, cy, s, bits, u, t) {
  const e = u < .12 ? .55 + u / .12 * .45 : u < .55 ? 1 : 1 - (u - .55) / .45 * .72, takt = (Math.floor(t * 12) % 7) / 7 + .03, w = .385 * e;
  c.save(); c.translate(cx, cy); c.scale(s, s); if (u > .85) c.globalAlpha = (1 - u) / .15;
  const fein = s >= 34; for (let i = 0; i < GLUT.length; i++) { if (!fein && i % 2 && i < 7) continue; const [k, n, farbe] = GLUT[i]; strahl(c, bits, w * k, (fein ? .085 - n * .06 : .06) * e, takt + n); c.fillStyle = farbe; c.fill(); }
  /* lose Schnipsel */
  const sn = form('schnipsel', () => pfad([[-.06, -.04], [.055, -.05], [.02, .06]]));
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + .78 + zu(.3, i) * .5, r = .3 + u * .32; c.save(); c.translate(Math.cos(a) * r, Math.sin(a) * r); c.rotate(u * 9 + i); c.fillStyle = i % 2 ? '#FFE27A' : '#F2683C'; c.fill(sn); c.restore(); }
  c.restore();
}

/* ---------- Frosch ---------- */
/* Ein Glied aus Tonpapier: dunkle Unterlage, helle Schnittkante, Farbe */
const teil = (c, q, f, tief) => {
  c.lineJoin = 'round'; c.save(); c.translate(.022, .036); c.strokeStyle = c.fillStyle = f.dunkel; c.lineWidth = .036; c.stroke(q); c.fill(q); c.restore();
  if (tief) { c.fillStyle = f.dunkel; c.fill(q); c.save(); c.globalAlpha *= .55; c.fillStyle = f.voll; c.fill(q); c.restore(); return; }
  c.strokeStyle = f.dunkel; c.lineWidth = .044; c.stroke(q); c.strokeStyle = c.fillStyle = f.hell; c.lineWidth = .012; c.stroke(q); c.fill(q); c.save(); c.translate(.013, .018); c.scale(.965, .965); c.fillStyle = f.voll; c.fill(q); c.restore();
};
const FO = {
  rumpf: () => pfad([[0, -.285], [-.17, -.29], [-.3, -.23], [-.375, -.11], [-.41, .06], [-.4, .2], [-.31, .31], [-.15, .345], [.03, .35], [.2, .34], [.33, .3], [.405, .18], [.41, .03], [.37, -.12], [.29, -.235], [.16, -.285]]),
  bauch: () => pfad([[-.315, .035], [-.16, .085], [0, .1], [.17, .083], [.315, .03], [.3, .19], [.2, .29], [.01, .315], [-.19, .29], [-.295, .19]]),
  seite: () => pfad([[.43, -.045], [.4, -.17], [.29, -.265], [.12, -.29], [-.05, -.25], [-.2, -.13], [-.33, .02], [-.4, .17], [-.395, .29], [-.27, .345], [0, .35], [.2, .335], [.32, .24], [.38, .1], [.43, .035]]),
  kehle: () => pfad([[.41, .04], [.27, .075], [.1, .07], [.07, .19], [.09, .3], [.2, .31], [.295, .225], [.355, .1]]),
  schenkel: () => pfad(rund(0, 0, .185, .165, 12, .04, .4)),
  hoecker: () => pfad(rund(0, 0, .15, .148, 12, .03, .7)),
  weiss: () => pfad(rund(0, 0, .112, .11, 11, .025, .2)),
  fuss: () => pfad([[-.06, -.07], [.06, -.075], [.1, -.02], [.17, .03], [.1, .05], [.05, .03], [0, .062], [-.05, .032], [-.1, .055], [-.17, .03], [-.1, -.02]]),
  fussS: () => pfad([[-.12, -.05], [.02, -.07], [.13, -.035], [.21, 0], [.14, .02], [.2, .05], [.05, .055], [-.11, .05]]),
  arm: () => pfad([[-.055, -.02], [.045, -.03], [.06, .1], [.105, .17], [.045, .155], [.02, .2], [-.02, .155], [-.075, .17], [-.045, .09]]),
};
const F_ = n => form(n, FO[n]);

function auge(c, x, y, g, f, px, py, o) {
  c.save(); c.translate(x, y); c.scale(g, g); teil(c, F_('hoecker'), f, o.tief);
  if (o.hinten) { c.strokeStyle = f.dunkel; c.lineWidth = .026; c.beginPath(); c.arc(0, .02, .085, 3.5, 5.9); c.stroke(); c.restore(); return; }
  c.fillStyle = f.dunkel; c.save(); c.scale(1.12, 1.12); c.fill(F_('weiss')); c.restore(); c.fillStyle = '#FFFCF0'; c.fill(F_('weiss'));
  const zuk = o.zwinker; c.fillStyle = '#17131F';
  if (zuk) { c.fillStyle = f.voll; c.fill(F_('weiss')); c.strokeStyle = f.dunkel; c.lineWidth = .035; c.beginPath(); c.moveTo(-.09, .02); c.quadraticCurveTo(0, .06, .09, .02); c.stroke(); }
  else { c.beginPath(); if (o.angst) c.arc(px, py, .032, 0, TAU); else c.ellipse(px, py, .064, .052, 0, 0, TAU); c.fill(); if (!o.angst) { c.fillStyle = '#FFFCF0'; c.beginPath(); c.arc(px - .022, py - .02, .018, 0, TAU); c.fill(); if (!o.froh) { c.fillStyle = f.voll; c.beginPath(); c.moveTo(-.118, -.03); c.lineTo(-.1, -.12); c.lineTo(.1, -.12); c.lineTo(.118, -.045); c.closePath(); c.fill(); c.strokeStyle = f.dunkel; c.lineWidth = .022; c.beginPath(); c.moveTo(-.115, -.03); c.lineTo(.115, -.045); c.stroke(); } } }
  c.restore();
}

function frosch(c, s, f, fb = f.farbe) {
  const { t, z } = f, lauf = f.gang >= 0, froh = f.stimmung === 'jubel', angst = f.stimmung === 'angst', fein = s >= 34;
  const w = lauf ? Math.sin(f.gang * TAU) : 0, w2 = lauf ? Math.cos(f.gang * TAU) : 0, sprung = froh ? Math.abs(Math.sin(t * 7 + z * 6)) * .24 : 0;
  const hoch = (lauf ? Math.abs(w) * .06 : 0) + sprung, atem = lauf ? (Math.abs(w) - .5) * .07 : froh ? (sprung - .1) * .35 : Math.sin(t * 2.6 + z * 9) * .014;
  const o = { zwinker: !angst && !froh && Math.sin(t * 1.3 + z * 40) > .985, angst, froh, hinten: f.blick === 1 };
  if (angst) c.translate(Math.sin(t * 58 + z * 9) * .016, 0);
  if (f.blick === 4) c.scale(-1, 1);
  const seite = f.blick === 2 || f.blick === 4, hu = (x, y, b) => { if (!f.hut) return; c.save(); c.translate(x, y); if (f.blick === 4) c.scale(-1, 1); c.scale(1 / s, 1 / s); hut(c, f.hut, 0, 0, b * s, f.blick, f.farbe); c.restore(); };
  const setz = (q, x, y, d = 0, sx = 1) => { c.save(); c.translate(x, y); if (d) c.rotate(d); if (sx !== 1) c.scale(sx, 1); teil(c, F_(q), fb); c.restore(); };
  c.translate(0, -sprung);
  if (seite) {
    setz('fussS', .1 + w * .13, .335 - Math.max(0, w2) * .05); setz('fussS', -.17 - w * .13, .34 - Math.max(0, -w2) * .05);
    c.translate(0, .35 - (hoch - sprung)); c.rotate(w * .035); c.scale(1 - atem, 1 + atem); c.translate(0, -.35);
    c.save(); auge(c, .27, -.3, .86, fb, .05, .01, o); c.restore();
    teil(c, F_('seite'), fb); c.fillStyle = fb.hell; c.fill(F_('kehle')); if (fein) linien(c, fb, F_('kehle'), .06, .4);
    flecken(c, fb, z, -.12, -.06);
    c.lineCap = 'round'; c.strokeStyle = fb.dunkel; c.lineWidth = .036; c.beginPath(); if (froh) { c.fillStyle = '#7A1F2B'; c.moveTo(.41, -.03); c.quadraticCurveTo(.24, .03, .1, -.02); c.quadraticCurveTo(.2, .19, .38, .07); c.closePath(); c.fill(); } else if (angst) { c.moveTo(.4, .04); c.lineTo(.33, .01); c.lineTo(.26, .055); c.lineTo(.19, .015); c.lineTo(.12, .05); } else { c.moveTo(.42, .01); c.quadraticCurveTo(.25, .085, .08, .01); } c.stroke();
    setz('schenkel', -.2, .17); setz('arm', .1, .12, froh ? -2.5 : angst ? -1.2 : w * .35);
    hu(.1, -.35, .5); auge(c, .13, -.32, 1, fb, .045, .012, o);
  } else {
    const h = o.hinten; setz('fuss', -.2, .335 - Math.max(0, w) * .085, .12); setz('fuss', .2, .335 - Math.max(0, -w) * .085, -.12, -1);
    c.translate(0, .35 - (hoch - sprung)); c.rotate(w * .055); c.scale(1 - atem, 1 + atem); c.translate(0, -.35);
    const am = froh ? 2.6 : angst ? 2.2 : .32; if (h || froh) { setz('arm', -.33, .06, am + w * .2); setz('arm', .33, .06, -am + w * .2, -1); }
    if (h) { auge(c, -.205, -.29, .98, fb, 0, 0, o); auge(c, .205, -.29, .98, fb, 0, 0, o); }
    teil(c, F_('rumpf'), fb);
    if (h) { if (fein) { c.save(); c.clip(F_('rumpf')); c.globalAlpha *= .4; c.strokeStyle = fb.dunkel; c.lineWidth = .03; c.stroke(form('streif', () => { const q = new Path2D(); for (let i = -7; i < 6; i++) { q.moveTo(i * .1 - .1, .4); q.lineTo(i * .1 + .3, -.4); } return q; })); c.restore(); } c.strokeStyle = fb.hell; c.lineWidth = .034; c.lineCap = 'butt'; c.beginPath(); c.moveTo(0, -.16); c.lineTo(0, .24); c.stroke(); hu(0, -.32, .56); }
    else {
      c.fillStyle = fb.hell; c.fill(F_('bauch')); if (fein) linien(c, fb, F_('bauch'), -.33, .33);
      flecken(c, fb, z, 0, -.2);
      c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = fb.dunkel; c.lineWidth = .038; c.beginPath();
      if (froh) { c.fillStyle = '#7A1F2B'; c.moveTo(-.29, -.05); c.quadraticCurveTo(0, .02, .29, -.05); c.quadraticCurveTo(.2, .22, 0, .22); c.quadraticCurveTo(-.2, .22, -.29, -.05); c.fill(); }
      else if (angst) { c.moveTo(-.27, .05); for (let i = 1; i < 9; i++) c.lineTo(-.27 + i * .0675, i % 2 ? .0 : .06); }
      else { c.moveTo(-.325, -.015); c.quadraticCurveTo(-.27, .045, 0, .06); c.quadraticCurveTo(.27, .045, .325, -.03); }
      c.stroke();
      if (!froh) { setz('arm', -.3, angst ? .12 : .13, angst ? 2.7 : .2 + w * .25); setz('arm', .3, angst ? .12 : .13, angst ? -2.7 : -.2 + w * .25, -1); }
      hu(0, -.35, .54); auge(c, -.215, -.3, 1, fb, .012, .022, o); auge(c, .215, -.3, 1, fb, -.012, .022, o);
    }
  }
}
/* Bauch aus liniertem Schulheftpapier */
const linien = (c, f, q, a, b) => { c.save(); c.clip(q); c.strokeStyle = f.voll; c.lineWidth = .014; c.beginPath(); for (let y = .13; y < .31; y += .055) { c.moveTo(a, y); c.lineTo(b, y + .01); } c.stroke(); c.restore(); };
const flecken = (c, f, z, x, y) => { c.fillStyle = f.dunkel; c.save(); c.globalAlpha *= .5; c.beginPath(); c.ellipse(x - .05, y, .034, .026, .4, 0, TAU); c.moveTo(x + .06, y + .04); c.ellipse(x + .06, y + .04 * (z > .5 ? 1 : -1), .024, .02, 0, 0, TAU); c.fill(); c.restore(); };

/* Raus: verrußt, zusammengefaltet, segelt als Papierfrosch davon */
const RUSS = { hell: '#6A6470', voll: '#38323E', dunkel: '#151118' };
function raus(c, s, f) {
  const u = f.u, fb = f.farbe;
  if (u < .34) {
    const k = u / .34, g = { ...f, stimmung: 'angst', gang: -1, blick: f.blick || 3 }; c.translate(0, .35); c.scale(1 + k * .25, 1 - k * k * .72); c.translate(0, -.35); frosch(c, s, g, RUSS);
  } else {
    const k = (u - .34) / .66, x = Math.sin(k * 7) * .2 * k, y = .2 - k * 1.15; c.globalAlpha = klemme((1 - k) * 2.4, 0, 1);
    c.translate(x, y); c.rotate(Math.cos(k * 7) * .32); const g = Math.min(1, k * 5 + .4); c.scale(g, 1 / g * .9);
    const gef = (n, p, farbe) => { const q = form(n, () => pfad(p)); c.fillStyle = farbe; c.fill(q); c.strokeStyle = fb.dunkel; c.lineWidth = .03; c.lineJoin = 'round'; c.stroke(q); };
    gef('of1', [[-.4, .2], [-.12, -.02], [0, .16]], fb.dunkel); gef('of2', [[.4, .2], [.12, -.02], [0, .16]], fb.dunkel);
    gef('of3', [[-.38, -.12], [0, -.3], [0, .16]], fb.hell); gef('of4', [[.38, -.12], [0, -.3], [0, .16]], fb.voll); gef('of5', [[-.16, -.2], [0, -.36], [.16, -.2], [0, -.1]], fb.hell);
    c.fillStyle = '#17131F'; c.beginPath(); c.arc(-.07, -.2, .022, 0, TAU); c.arc(.07, -.2, .022, 0, TAU); c.fill();
  }
}

/* ---------- Luft ---------- */
function libelle(c, x, y, g, r, t, farbe) {
  c.fillStyle = 'rgba(12,38,46,.16)'; c.beginPath(); c.ellipse(x + g * .6, y + g * 1.7, g, g * .16, 0, 0, TAU); c.fill();
  c.save(); c.translate(x, y); c.rotate(r); c.scale(g, g); const q = form('fluegel', () => pfad([[0, 0], [-.2, -.55], [-.12, -.95], [.12, -1], [.2, -.6]])), v = .55 + .45 * Math.sin(t * 38);
  c.fillStyle = 'rgba(255,253,240,.8)'; for (const sy of [1, -1]) for (const o of [.12, -.2]) { c.save(); c.translate(o, 0); c.rotate(o * sy); c.scale(1, sy * (.35 + v * .65)); c.fill(q); c.restore(); }
  c.fillStyle = farbe; c.beginPath(); c.moveTo(-1.2, 0); c.lineTo(.1, -.11); c.lineTo(.35, -.1); c.lineTo(.48, 0); c.lineTo(.35, .1); c.lineTo(.1, .11); c.closePath(); c.fill(); c.fillStyle = F.tief; c.beginPath(); c.arc(.46, 0, .11, 0, TAU); c.fill(); c.restore();
}
function stimmung(c, B, H, t) {
  const g = Math.min(B, H) * .02 + 4;
  for (let i = 0; i < 3; i++) { const p = i * 2.1, a = t * (.23 + i * .05) + p, x = B * (.5 + .46 * Math.sin(a) + .05 * Math.sin(t * 1.3 + p)), y = H * (.45 + .38 * Math.sin(a * 1.63 + p) + .02 * Math.sin(t * 2.1 + p)), vx = Math.cos(a) * B * .46, vy = Math.cos(a * 1.63 + p) * H * .62; libelle(c, x, y, g, Math.atan2(vy, vx), t + i, ['#D9486A', '#2E7F9A', '#E08A2A'][i]); }
  c.fillStyle = 'rgba(255,252,236,.65)'; for (let i = 0; i < 7; i++) { const x = ((zu(.9, i) + t * (.008 + i * .0015)) % 1.1 - .05) * B, y = (zu(.4, i) + .03 * Math.sin(t * .7 + i)) * H; c.save(); c.translate(x, y); c.rotate(t * .5 + i); c.fillRect(-g * .22, -g * .05, g * .44, g * .1); c.fillRect(-g * .05, -g * .22, g * .1, g * .44); c.restore(); }
}

/* ---------- Karte für die Weltenauswahl ---------- */
function karte(c, B, H, t) {
  c.save(); c.beginPath(); c.rect(0, 0, B, H); c.clip();
  const g = H; c.scale(g, g); const W = B / g;
  c.fillStyle = '#F6C58E'; c.fillRect(0, 0, W, 1);
  lage(c, pfad(rund(W * .7, .3, .24, .24, 22, .015, .3)), '#F7E3A6', { sx: .012, sy: .02, dick: .01 }); lage(c, pfad(rund(W * .7, .3, .165, .165, 18, .015, .6)), '#EF7D4A', { sx: .008, sy: .012, dick: .008 });
  const huegel = (y, a, z, farbe, n = 9) => { const p = [[-.1, 1.1]]; for (let i = 0; i <= n; i++) p.push([-.1 + (W + .2) * i / n, y + (zu(z, i) - .5) * a]); p.push([W + .1, 1.1]); lage(c, pfad(p), farbe, { sx: .006, sy: -.012, dick: .009, schatten: 'rgba(40,30,30,.22)' }); };
  huegel(.44, .14, .21, '#C98B6B'); huegel(.51, .12, .57, '#7E9168'); huegel(.57, .06, .83, '#48745A', 13);
  huegel(.62, .015, .4, '#8FC0BC', 7); huegel(.76, .012, .9, '#79AFB2', 7);
  c.strokeStyle = 'rgba(255,240,205,.75)'; c.lineWidth = .012; c.beginPath(); for (let i = 0; i < 4; i++) { const x = W * .7 + Math.sin(t * .8 + i) * .02, b = .12 - i * .018; c.moveTo(x - b, .655 + i * .03); c.lineTo(x + b, .653 + i * .03); } c.stroke();
  const blattl = (x, y, r, z, farbe) => lage(c, pfad(seerose(x, y, r, z, z).map(([a, b]) => [a, y + (b - y) * .42])), farbe, { sx: .01, sy: .02, dick: .009 });
  const eng = klemme(W / 1.5, .5, 1), mitte = W * .4;
  blattl(W * .9, .7, .07, 5.6, '#6FA06A'); blattl(W * .16, .7, .1, 5.2, '#6FA06A'); blattl(mitte, .87, .3 * eng, .4, '#5B9159');
  blume(c, mitte + .27 * eng, .9, .05, .82);
  const auf = (x, y, s, fn) => { c.save(); c.scale(1 / g, 1 / g); fn(x * g, y * g, s * g); c.restore(); }, wippe = Math.sin(t * 1.6) * .006;
  auf(W * .16, .635, .15, (x, y, s) => D.figur(c, x, y, s, { farbe: FARBEN[1], hut: 0, blick: 2, gang: -1, t: t + 2, z: .7, stimmung: 'normal', u: 0 }));
  auf(W * (.5 + .26 * eng) + .02, .77 - wippe, .27 * Math.max(.7, eng), (x, y, s) => bombe(c, x, y, s, t, .3 + .25 * Math.sin(t * .9)));
  auf(mitte, .69 + wippe, .5 * eng + .04, (x, y, s) => D.figur(c, x, y, s, { farbe: FARBEN[5], hut: 4, blick: 3, gang: -1, t, z: .37, stimmung: 'normal', u: 0 }));
  libelle(c, W * (.17 + .03 * Math.sin(t * .9)), .27 + .03 * Math.sin(t * 1.7), .05, .3 + Math.sin(t) * .15, t, '#2E7F9A');
  /* Ufer und Schilf ganz vorn: dunkel, gibt Tiefe */
  const halm = (x, h, n, farbe, kolben) => { c.save(); c.translate(x, 1.03); c.rotate(n + Math.sin(t * .9 + x * 5) * .015); lage(c, pfad([[-.028, 0], [.028, 0], [.022, -h * .6], [0, -h], [-.016, -h * .6]]), farbe, { sx: .012, sy: .012, dick: .008 }); if (kolben) lage(c, pfad([[-.024, -h * .82], [-.02, -h * 1.06], [.016, -h * 1.08], [.026, -h * .84], [.006, -h * .8]]), '#6E3B22', { sx: .01, sy: .014, dick: .007 }); c.restore(); };
  halm(.02, .78, .1 * eng, '#2A5443'); halm(.1 * eng, .62, .02, '#39694A', 1); halm(.17 * eng, .36, .16 * eng, '#2A5443'); halm(W - .03, .86, -.1 * eng, '#2A5443', 1); halm(W - .11 * eng, .56, -.04, '#39694A'); halm(W - .18 * eng, .3, -.2 * eng, '#2A5443');
  const bank = [[-.1, 1.1]]; for (let i = 0; i <= 14; i++) { const v = i / 14 * 2 - 1; bank.push([-.05 + (W + .1) * i / 14, .985 - Math.pow(Math.abs(v), 3) * .1 + (zu(.7, i) - .5) * .02]); } bank.push([W + .1, 1.1]); lage(c, pfad(bank), '#17342F', { sx: 0, sy: -.012, dick: .008 });
  c.restore();
}

const D = {
  id: 'teich', schrift: '#0F2E33', farben: F, flammenfarben: ['#FFF8DC', '#FFB03A', '#D93420'],
  boden, fest, weich, zerfall, extra, rand, bombe, flamme,
  figur(c, cx, cy, s, f) { c.save(); c.translate(cx, cy); c.scale(s, s); if (f.stimmung === 'raus') raus(c, s, f); else frosch(c, s, f); c.restore(); },
  stimmung, karte,
};
export default D;
