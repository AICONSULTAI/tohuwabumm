/* Reise, Kapitel 3: Fußpilz, Schwimmnudel, Pommesmöwe und Die Welle persönlich. Ansichtskarte wie in welten/freibad.js:
   Tusche, grobes Druckraster, Farben neben der Linie. Gezeichnet in Hundertstel-Feldern.
   Die Welle ist aufgestandenes Beckenwasser mit Gummibadekappe. Alles an ihr läuft durch biege(): h streckt, k neigt zur Seite,
   z kippt zum Betrachter. Aufgetürmt ist sie hoch und dunkel, flach eine helle Pfütze mit Gesicht. */
const TAU = Math.PI * 2, { sin, cos, abs, min, max } = Math;
const TINTE = '#28224A', PAPIER = '#FFF6E2', DRUCK = 'rgba(240,92,104,.6)', ORANGE = '#F47A20', KORALLE = '#EE5A48', KORALLE_T = '#B83A3E', HAUT = '#F6C79A', HAUT_T = '#D9925E';
const TIEF = '#1E4F8C', WASSER = '#2F7FB8', LICHT = '#63B9D6', HELL = '#A9E4E2', GELB = '#FFC93C';
const pfade = new Map(), P = d => { if (typeof d !== 'string') return d; let p = pfade.get(d); if (!p) pfade.set(d, p = new Path2D(d)); return p; };
const voll = (c, d, f) => { c.fillStyle = f; c.fill(P(d)); }, zug = (c, d, f, b) => { c.strokeStyle = f; c.lineWidth = b; c.stroke(P(d)); };
const oval = (x, y, a, b = a) => `M${x - a} ${y}A${a} ${b} 0 1 1 ${x + a} ${y}A${a} ${b} 0 1 1 ${x - a} ${y}Z`;
const kl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, glatt = u => u * u * (3 - 2 * u), auf = (v, a, b) => glatt(kl((v - a) / (b - a))), mi = (a, b, u) => a + (b - a) * u;
const zuf = (a, b = 0) => { const v = sin(a * 127.1 + b * 311.7 + 2.3) * 43758.5453; return v - Math.floor(v); };
/* Schwingt über das Ziel hinaus und pendelt sich ein, u in Sekunden */
const feder = (u, hz = 2.2, zaeh = 5) => u <= 0 ? 0 : 1 - Math.exp(-u * zaeh) * cos(u * hz * TAU);
const phase = (q, t, n) => ((q.x === undefined ? t * n * 1.1 : (q.x + q.y) * n + t * .25) % 1 + 1) % 1;
const mit = (c, x, y, w, k, h, mal) => { c.save(); c.translate(x, y); if (w) c.rotate(w); c.scale(k, h); mal(); c.restore(); };
/* Glatte Linie durch die Punkte [x, y, x, y, …] */
function bogen(l, zu) {
  const p = new Path2D(), n = l.length / 2, X = i => l[(i % n) * 2], Y = i => l[(i % n) * 2 + 1];
  if (zu) { p.moveTo((X(0) + X(n - 1)) / 2, (Y(0) + Y(n - 1)) / 2); for (let i = 0; i < n; i++) p.quadraticCurveTo(X(i), Y(i), (X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2); p.closePath(); return p; }
  p.moveTo(X(0), Y(0)); for (let i = 1; i < n - 1; i++) p.quadraticCurveTo(X(i), Y(i), i === n - 2 ? X(n - 1) : (X(i) + X(i + 1)) / 2, i === n - 2 ? Y(n - 1) : (Y(i) + Y(i + 1)) / 2); return p;
}
/* Jede Figur geht dreimal durch die Presse: weißer Rand, verrutschte Farbe, Tusche */
let LAGE = 2; const druck = (c, mal) => { for (LAGE = 0; LAGE < 3; LAGE++) { c.save(); if (LAGE === 1) c.translate(3, -2.5); mal(); c.restore(); } LAGE = 2; };
const form = (c, d, f, b = 7) => { if (LAGE === 0) zug(c, d, PAPIER, b + 7); else if (LAGE === 1) zug(c, d, DRUCK, b); else { zug(c, d, TINTE, b); voll(c, d, f); } };
const schlauch = (c, d, f, b, um = 7) => { if (LAGE === 0) zug(c, d, PAPIER, b + um + 7); else if (LAGE === 1) zug(c, d, DRUCK, b + um); else { zug(c, d, TINTE, b + um); zug(c, d, f, b); } };
const kringel = (c, x, y, r, t, b = 2.6) => { c.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU * 1.8 + t * 7, q = r * i / 16; c.lineTo(x + cos(a) * q, y + sin(a) * q); } c.strokeStyle = TINTE; c.lineWidth = b; c.stroke(); };
const STERN = 'M0-10L2.900-3.100L10-3L4.500 1.500L6.500 8.500L0 4.500L-6.500 8.500L-4.500 1.500L-10-3L-2.900-3.100Z';
function duselig(c, x, y, r, t, n = 3, g = .8) { for (let i = 0; i < n; i++) { const a = t * 4.6 + i / n * TAU; mit(c, x + cos(a) * r, y + sin(a) * r * .32, a, g * (1 + .2 * sin(a)), g * (1 + .2 * sin(a)), () => { zug(c, STERN, TINTE, 6); voll(c, STERN, GELB); }); } }
const ringe = (c, x, y, r, u, b = 5) => { c.lineWidth = b * (1 - u); c.strokeStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(x, y, r * (.4 + u * .8), r * (.4 + u * .8) * .36, 0, 0, TAU); c.stroke(); };
const TROPFEN = 'M0-15C3-8 9-3 9 4A9 9 0 0 1-9 4C-9-3-3-8 0-15Z', tropfen = (c, x, y, r) => { if (r > .8) mit(c, x, y, 0, r / 9, r / 9, () => { zug(c, TROPFEN, TINTE, 6); voll(c, TROPFEN, HELL); voll(c, oval(-3, 4, 2.6, 3.4), '#fff'); }); };
/* Unbewegtes je Größe einmal malen; grobe Stufen, sonst entstünde beim Federn jedes Bild neu */
const MAPPE = new Map(), korn = c => { const m = c.getTransform(); return Math.hypot(m.a, m.b); };
function gemerkt(c, name, b, h, male) { const k = 1.12 ** Math.ceil(Math.log(korn(c) || .1) / Math.log(1.12) - .2), id = name + '|' + k; let v = MAPPE.get(id); if (!v) { if (MAPPE.size > 40) MAPPE.clear(); v = document.createElement('canvas'); v.width = Math.ceil(b * k); v.height = Math.ceil(h * k); const d = v.getContext('2d'); d.lineCap = d.lineJoin = 'round'; d.scale(k, k); male(d); MAPPE.set(id, v); } return v; }
const punkte = (c, x0, y0, b, h, d, groesse, farbe) => { c.fillStyle = farbe; c.beginPath(); for (let j = 0, y = y0; y <= y0 + h; j++, y += d * .5) for (let x = x0 + (j % 2) * d * .5; x <= x0 + b; x += d) { const r = groesse(x, y); if (r > .3) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } } c.fill(); };

/* ---------- Fußpilz ---------- */
const HUT = 'M-45-13C-48-42-24-59 0-59C24-59 48-42 45-13C44-5 30-2 0-2C-30-2-44-5-45-13Z', LAMELLEN = 'M-39-9C-25-4 25-4 39-9C31 5 17 8 0 8C-17 8-31 5-39-9Z', STIEL = 'M-19 25C-25 10-20-4-16-14H16C20-4 25 10 19 25C10 30-10 30-19 25Z';
const FUSS_V = 'M-16-1C-17-15-9-20 0-20C9-20 17-15 16-1C16 7 10 9 0 9C-10 9-16 7-16-1Z', FUSS_S = 'M-17-1C-19-17-7-21 1-15C9-9 20-11 26-7C33-3 31 8 23 8H-10C-17 8-17 4-17-1Z';
function pilzfuss(c, x, y, seite, k, hinten, fein) {     // k: -1 linker, 1 rechter Fuß; der große Zeh sitzt innen
  c.save(); c.translate(x, y); c.scale(1.24, 1.24); if (seite) { form(c, FUSS_S, HAUT, 6); if (LAGE === 2) { for (let i = 2; i >= 0; i--) { const d = oval(26.5 - i * 6.6, 3.4 + i * .5, 4.8 - i * .5, 4.8 - i * .4); zug(c, d, TINTE, fein ? 3.6 : 4.4); voll(c, d, '#FFDDB6'); } if (fein) zug(c, 'M-10 2Q-13-6-9-12', HAUT_T, 2.6); voll(c, oval(28.5, 1, 2.6, 2), '#A9BE3C'); } }
  else if (hinten) { form(c, FUSS_V, HAUT, 6); if (LAGE === 2 && fein) zug(c, 'M-7-2Q0 5 7-2', HAUT_T, 2.6); }
  else {                                                    // Zehen einzeln, von klein nach groß
    form(c, FUSS_V, HAUT, 6); [[-13, 3, 3.4], [-8, 5, 4], [-1.5, 6, 4.8], [8, 5.5, 7.4]].forEach(([v, h, r]) => { const X = -k * v, d = oval(X, h, r, r * 1.04); if (LAGE < 2) form(c, d, HAUT, 5); else { zug(c, d, TINTE, fein ? 4 : 5); voll(c, d, '#FFDDB6'); if (r > 7) voll(c, oval(X, h + 2.4, 4, 3), '#A9BE3C'); else if (fein) voll(c, oval(X, h + r * .4, r * .5, r * .38), '#FFF6E2'); } });
  }
  c.restore();
}
function pilz(c, s, q, t) {
  const fein = s >= 34, seite = q.r === 2 || q.r === 4, hinten = q.r === 1, wund = q.hp < q.max, { tat, uhr } = q; if (q.r === 4) c.scale(-1, 1);
  const w = tat ? 0 : sin((phase(q, t, 1) + q.id * .13) * TAU), dus = tat === 3, kipp = dus ? sin(t * 5) * .16 : w * .12; let hoch = abs(w) * 4, sy = 1 - abs(cos((phase(q, t, 1) + q.id * .13) * TAU)) * (tat ? 0 : .07);
  if (tat === 1) { sy = 1 - auf(uhr, 0, 16) * .2; hoch = 0; }
  if (!tat && LAGE === 2) { c.lineWidth = 4; c.strokeStyle = 'rgba(151,176,52,.95)'; for (const [x, v] of [[-34, 0], [36, .5]]) { const u = (t * .6 + v + q.id * .3) % 1; c.globalAlpha = sin(u * Math.PI); c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(x + sin(i * 1.5 + t * 4) * 3.5, 22 - u * 22 - i * 4.5); c.stroke(); } c.globalAlpha = 1; }   // man riecht ihn zuerst
  druck(c, () => {
    if (seite) { pilzfuss(c, -10 - w * 11, 26 - max(0, -w) * 11, 1, 1, 0, fein); pilzfuss(c, 2 + w * 11, 28 - max(0, w) * 11, 1, 1, 0, fein); }
    else { pilzfuss(c, -20, 26 - max(0, w) * 11, 0, -1, hinten, fein); pilzfuss(c, 20, 26 - max(0, -w) * 11, 0, 1, hinten, fein); }
    c.translate(0, 18 - hoch); c.rotate(kipp); c.scale(2 - sy, sy); c.translate(0, -24);
    form(c, STIEL, '#F7E7C6'); if (LAGE === 2) { voll(c, 'M8-12C13 0 14 14 9 27L19 24C25 10 20-4 16-14Z', '#DDBE8C'); form(c, LAMELLEN, '#7C4430', 6); if (fein) zug(c, 'M-26-3L-19 4M-15-2L-10 6M-4-2L-2 7M8-2L6 7M19-2L14 5M29-4L22 3', '#A5674A', 2.4); }
    c.save(); c.translate(0, dus ? sin(t * 9) * 1.5 : 0); c.scale(.96, .93); if (dus) c.rotate(-.1); form(c, HUT, '#B5653A', 8);
    if (LAGE === 2) {
      voll(c, 'M-41-15C-43-38-24-54-4-55C-22-47-31-31-30-6C-37-7-41-10-41-15Z', '#D98B52'); if (fein) c.drawImage(gemerkt(c, 'pilz', 96, 62, d => { d.translate(48, 60); punkte(d, -46, -58, 92, 56, 8, (x, y) => ((x / 43) ** 2 + ((y + 12) / 44) ** 2 > .9 ? 0 : max(0, (x + (y + 30) * .9 + 2) / 60) * 3.2), 'rgba(90,30,40,.5)'); }), -48, -60, 96, 62);
      const v = seite ? 8 : 0; for (const [x, y, a, b] of [[-26 + v, -24, 8, 9], [2 + v, -40, 11, 8], [27 + v * .5, -24, 7, 9], [-3 + v, -14, 7, 5], [-15 + v, -46, 4, 3]]) { voll(c, oval(x, y, a + 2.4, b + 2.4), '#8E9F33'); voll(c, oval(x, y, a, b), '#DCE77F'); }
      if (wund) { voll(c, 'M20-62L15-46L25-41L22-31L40-36L52-52Z', TINTE); voll(c, 'M23-60L20-48L30-43L28-35L38-39L50-54Z', '#F7E7C6'); mit(c, -22, -40, -.5, 1, 1, () => { zug(c, 'M-10 0H10M0-10V10', TINTE, 12); zug(c, 'M-10 0H10M0-10V10', '#F7D2A6', 7.5); }); }
    } c.restore();
    if (hinten || LAGE < 2) return;
    const x = seite ? 7 : 0, lid = wund ? 1 : ((t * .3 + q.id * .37) % 1 < .04 ? 1 : 0), y = 9;
    for (const m of [-1, 1]) { const X = x + m * 8.5; voll(c, oval(X, y, 8, 8.5), TINTE); if (dus) { voll(c, oval(X, y, 5.8, 6.4), '#fff'); kringel(c, X, y, 5, t * m, 2); continue; }
      if (lid && (m > 0 || !wund)) { voll(c, oval(X, y, 5.8, 6.4), '#DDBE8C'); zug(c, `M${X - 5} ${y + 1}Q${X} ${y + 5} ${X + 5} ${y + 1}`, TINTE, 2.8); continue; }
      voll(c, oval(X, y, 5.8, 6.4), '#fff'); voll(c, oval(X + (seite ? 2.4 : m * -1), y + 1.6, 3, 3.6), TINTE); voll(c, `M${X - 7} ${y - 8}H${X + 7}V${y - (m > 0 ? 1.5 : 1)}L${X - 7} ${y - (m > 0 ? 3 : 0)}Z`, '#E7C795'); zug(c, `M${X - 6.500} ${y - 1.500 - m}L${X + 6.500} ${y - 1.500 + m}`, TINTE, 2.8); }
    zug(c, dus ? `M${x - 6} 22Q${x} 18 ${x + 6} 22` : `M${x - 7} 23Q${x - 1} 18.500 ${x + 7} 21.500`, TINTE, 3.4); if (fein && !dus) voll(c, `M${x + 1} 20.500L${x + 5.500} 20.800L${x + 3.500} 25Z`, '#fff');
  });
  if (dus) duselig(c, 0, -58, 26, t);
}

/* ---------- Wildgewordene Schwimmnudel ---------- */
const SCHAUMGUMMI = '#C6DC36', GUMMI_H = '#EEF59A', GUMMI_T = '#7F9A1E', LOCH = '#6B1F4C';
function nudelkopf(c, x, y, w, art, maul, t, fein, dus, k = 1) {   // art: 0 von vorn, 1 von der Seite (Maul nach rechts), 2 von hinten
  c.save(); c.translate(x, y); c.rotate(w); c.scale(k, k); const ball = (X, Y, r, m) => { form(c, oval(X, Y, r), '#fff', 5.5); if (LAGE < 2) return; if (dus) kringel(c, X, Y, r * .8, t * m, 2.2); else if (art < 2) { voll(c, oval(X + (art ? r * .35 : -m * r * .2), Y + r * .25, r * .5, r * .56), TINTE); if (fein) voll(c, oval(X + (art ? r * .2 : -m * r * .3), Y, r * .16), '#fff'); } else voll(c, oval(X, Y, r * .9), '#DCE3E0'); };
  if (art === 1) {
    ball(-9, -17, 8, -1); form(c, 'M-24-13H4V15H-24Z', SCHAUMGUMMI, 0); form(c, oval(4, 1, 9 + maul * 2, 16 + maul * 3), GUMMI_H); if (LAGE === 2) voll(c, oval(5.5, 1, 5.5 + maul * 2, 9.5 + maul * 3.5), LOCH); ball(-2, -19, 9.5, 1);
    if (LAGE === 2 && !dus) zug(c, 'M-17-27L-6-24M9-27L0-24', TINTE, 4);
  } else {
    if (art === 2) { form(c, oval(0, 0, 17, 15), SCHAUMGUMMI); ball(-10, -15, 9, -1); ball(10, -15, 9, 1); if (LAGE === 2) { voll(c, oval(0, 2, 14, 11), SCHAUMGUMMI); if (fein) zug(c, 'M-9 4Q0 10 9 4', GUMMI_T, 2.6); } }
    else { form(c, oval(0, 0, 19 + maul, 17 + maul * 2), GUMMI_H); if (LAGE === 2) { voll(c, oval(0, 1, 11.5 + maul * 2, 9 + maul * 3), LOCH); if (maul > .4 || dus) voll(c, oval(0, 7 + maul * 2, 7, 4), KORALLE); } ball(-10.500, -17, 9.500, -1); ball(10.500, -17, 9.500, 1); if (LAGE === 2 && !dus) zug(c, 'M-20-27L-7-22M20-27L7-22', TINTE, 4.4); }
  }
  c.restore();
}
function nudel(c, s, q, t) {
  const fein = s >= 34, seite = q.r === 2 || q.r === 4, { tat, uhr } = q, T = t + q.id * .7; if (q.r === 4) c.scale(-1, 1); const l = []; let kx, ky, kw = 0, maul = .15 + .15 * sin(T * 5), art = seite ? 1 : q.r === 1 ? 2 : 0, gr = 1;
  const p = phase(q, t, 1) * TAU;
  if (tat === 2) {                                          // gestreckt wie ein Speer
    maul = 1; const z = sin(t * 46) * 2.5;
    if (seite) { for (let i = 0; i < 8; i++) l.push(-47 + i * 10.5, 6 + sin(i * 1.5 - t * 38) * 4 * (1 - i / 8)); kx = 31; ky = 6 + z * .4; }
    else { const d = q.r === 3 ? 1 : -1; for (let i = 0; i < 7; i++) l.push(sin(i * 1.4 - t * 38) * 4 * (1 - i / 7), 4 - d * (40 - i * 9.5)); kx = 0; ky = q.r === 3 ? 18 : -18; gr = q.r === 3 ? 1.12 : .92; }
  } else if (seite) {
    const e = tat === 1 ? auf(uhr, 0, 18) : 0, dus = tat === 3 ? 1 : 0, zit = e * sin(t * 60) * 1.6; for (let i = 0; i < 7; i++) l.push(-41 + i * 8 + e * (i * -1), 27 + sin(i * 1.05 - p) * 5 * (1 - e) * (1 - dus * .7));
    const hx = mi(11 + sin(p) * 3, -20, e) + zit, hy = mi(-20 + cos(p * 2) * 3, -2, e); l.push(mi(24, 26, e), mi(24, 22, e), mi(28, 30, e), mi(6, 0, e), mi(12, 6, e), mi(-8, -8, e)); kx = hx + 4; ky = hy; kw = -.05 + sin(p) * .08 - e * .12; maul = mi(maul, .75, e);
    if (dus) { l.length = 14; l.push(24, 22, 26, 2, 14, -16, 24, -18); kx = 30; ky = 2 + sin(t * 5) * 3; kw = 1.15 + sin(t * 5) * .1; l.push(30, -12); maul = .5; } else l.push(kx - 8, ky + 1);
  } else {
    const e = tat === 1 ? auf(uhr, 0, 18) : 0, dus = tat === 3 ? 1 : 0; for (let i = 0; i < 9; i++) { const a = 2.5 + i * .78 + sin(p) * .12; l.push(cos(a) * (32 - i * .8), 24 + sin(a) * 10); }
    const hy = mi(-22 + cos(p * 2) * 3, 4, e) + dus * 12, sx = sin(p) * 5 * (1 - e) + sin(t * 60) * e * 1.6; l.push(26, 12, mi(12, 18, e), mi(6, 12, e), sx - 4, hy + 16); kx = sx + dus * sin(t * 5) * 8; ky = hy; kw = sin(p) * .07 + dus * .35 * sin(t * 5); maul = mi(maul, .8, e) + dus * .2; gr = 1 + e * .12;
  }
  const d = bogen(l), rk = q.r === 1 && tat === 2;
  if (tat === 2) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 5; c.beginPath(); for (const v of [-20, 24]) { const x = -30 - ((t * 9 + v) % 1) * 12; if (seite) { c.moveTo(x, 6 + v); c.lineTo(x + 22, 6 + v); } else { const D = q.r === 3 ? -1 : 1; c.moveTo(v, -D * x); c.lineTo(v, -D * (x + 22)); } } c.stroke(); }
  druck(c, () => {
    if (rk) nudelkopf(c, kx, ky, kw, art, maul, t, fein, 0, gr);
    schlauch(c, d, SCHAUMGUMMI, 21); if (LAGE === 2) { c.save(); c.translate(-2.5, -4.5); zug(c, d, GUMMI_H, 6); c.restore(); c.save(); c.translate(2, 6); zug(c, d, GUMMI_T, 4); c.restore(); if (fein) { c.setLineDash([.1, 11]); zug(c, d, GUMMI_T, 4.4); c.setLineDash([]); } }
    if (!rk) nudelkopf(c, kx, ky, kw, art, maul, t, fein, tat === 3, gr);
  });
  if (tat === 3) duselig(c, seite ? 16 : 0, seite ? -36 : -32, 22, t);
}

/* ---------- Pommesmöwe ---------- */
const PAPIERTUETE = 'M-15-8L-11 14Q0 18 11 14L15-8Q0-2-15-8Z';
function pommes(c, x, y, w, fein) {
  c.save(); c.translate(x, y); c.rotate(w); for (const [X, Y, W] of [[-9, -11, -.2], [-3, -15, -.05], [3, -13, .08], [9, -11, .25]]) mit(c, X, Y, W, 1, 1, () => form(c, 'M-3-8H3V9H-3Z', GELB, 5));
  form(c, PAPIERTUETE, '#fff', 6); if (LAGE === 2) { voll(c, 'M-13-7L-10 13.500L-5 15L-6.500-5.500ZM-1.500-4.800L-1 15.500H4L5-5ZM10-6.300L8 14.800L11 14L15-8Z', KORALLE); if (fein) zug(c, 'M-14-7Q0-1 14-7', '#fff', 2.4); } c.restore();
}
/* Flügel aus zwei Gliedern, w: Schlag −1 unten … 1 oben */
function schwinge(c, x, y, k, w, fern) {
  const a = -w * .85, b = a * .35 + .35 + w * -.3, ex = x + k * cos(a) * 20, ey = y + sin(a) * 20, sx = ex + k * cos(b) * 21, sy = ey + sin(b) * 21;
  form(c, bogen([x, y - 8, ex, ey - 9, sx, sy, sx - k * 6, sy + 6, ex + k * 3, ey + 9, x, y + 10], 1), fern ? '#7D8797' : '#A9B2BE', 7);
  if (LAGE === 2) { voll(c, bogen([mi(ex, sx, .45), mi(ey, sy, .45) - 6, sx, sy, sx - k * 6, sy + 6, mi(ex, sx, .4), mi(ey, sy, .4) + 7], 1), TINTE); if (!fern) zug(c, bogen([x + k * 3, y - 5, ex, ey - 5, mi(ex, sx, .4), mi(ey, sy, .4) - 3]), '#DDE3E8', 3.4); }
}
function moewenauge(c, x, y, m, t, dus, fein) { voll(c, oval(x, y, 7.4, 8), TINTE); voll(c, oval(x, y, 5.4, 6), '#FFE36B'); if (dus) { kringel(c, x, y, 5, t * m, 2); return; } voll(c, oval(x - m * .8, y + .6, 2.1), TINTE); if (fein) voll(c, oval(x - 1.6, y - 2.2, 1.2), '#fff'); zug(c, `M${x - m * 6} ${y - 5}L${x + m * 7} ${y - 9.500}`, TINTE, 4); }
function moewe(c, s, q, t) {
  const fein = s >= 34, seite = q.r === 2 || q.r === 4, hinten = q.r === 1, dus = q.tat === 3; if (q.r === 4) c.scale(-1, 1); const T = t * 10.5 + q.id * 1.7, w = dus ? -.75 + sin(t * 20) * .1 : sin(T), hub = dus ? 12 : -cos(T) * 4 - 8, kau = sin(t * 7) * .12, W = '#FFFDF4', S = '#D5DCE0';
  c.translate(0, hub);
  druck(c, () => {
    if (seite) {
      c.rotate(-.06); schwinge(c, 0, -12, 1, w * .9 + .1, true); form(c, 'M-24-6L-47-10L-44-1L-48 7L-23 7Z', W, 6); if (LAGE === 2) voll(c, 'M-36-7L-47-9.500L-44-1L-47.500 6L-36 5Z', '#A9B2BE');
      pommes(c, 0, 30, sin(T - 1) * .12, fein); if (LAGE === 2) zug(c, 'M-6 12L-7 25M6 12L6 25', ORANGE, 4.500); form(c, 'M-28 0C-26-15-6-17 6-14C8-28 18-33 26-30C37-27 37-13 29-8C27 9 10 19-6 17C-20 15-28 9-28 0Z', W, 7.5);
      if (LAGE === 2) { voll(c, 'M-22 6C-10 12 12 10 24-4C22 10 8 16-6 14C-15 13-20 10-22 6Z', S); }
      form(c, 'M33-24C41-26 49-22 49-15C49-11 47-10 46-13C41-14 36-14 32-15Z', ORANGE, 6); if (LAGE === 2) voll(c, oval(43, -15, 2.4), '#C22E26');
      mit(c, 41, -10, .25 + kau, 1, 1, () => form(c, 'M-3-3H3V14H-3Z', GELB, 5)); if (LAGE === 2) { moewenauge(c, 25, -21, 1, t, dus, fein); } schwinge(c, -4, -8, -1, w, false);
    } else {
      schwinge(c, -13, -8, -1, w, false); schwinge(c, 13, -8, 1, w, false); pommes(c, 0, 31, sin(T - 1) * .1, fein); if (LAGE === 2) zug(c, 'M-8 14L-8 26M8 14L8 26', ORANGE, 4.5);
      if (hinten) { form(c, 'M-10 8L-16 25L-6 21L0 27L6 21L16 25L10 8Z', '#A9B2BE', 6); }
      form(c, 'M-18 2C-20-10-16-16-15-24C-13-36 13-36 15-24C16-16 20-10 18 2C16 15 8 19 0 19C-8 19-16 15-18 2Z', W, 7.5);
      if (LAGE === 2) voll(c, 'M-14 7C-6 13 8 12 14-2L17 2C15 13 8 17 0 17C-7 17-13 13-14 7Z', S);
      if (hinten) { if (LAGE === 2 && fein) zug(c, 'M-4-32Q-6-39-11-39M0-33Q1-41 6-42', TINTE, 3); return; }
      if (LAGE === 2) { moewenauge(c, -8, -22, -1, t, dus, fein); moewenauge(c, 8, -22, 1, t, dus, fein); }
      mit(c, 0, -7, kau, 1, 1, () => form(c, 'M-15-2H15V4H-15Z', GELB, 5)); form(c, 'M-7-15C-3-18 3-18 7-15C8-8 4 0 0 2C-4 0-8-8-7-15Z', ORANGE, 6); if (LAGE === 2) { voll(c, oval(0, -4, 2.4), '#C22E26'); if (fein) zug(c, 'M-3-14V-10M3-14V-10', '#B9480F', 2); }
    }
  });
  if (dus) duselig(c, 0, -42, 22, t);
}

/* ---------- Schlüpfen und Zerplatzen ---------- */
function schluepft(c, s, q, t) {
  const u = kl(q.uhr / 60); if (q.typ === 2) { const v = 1 - auf(u, 0, .75); mit(c, 0, -110 * v, sin(u * 9) * .3 * v, .6 + .4 * (1 - v), .6 + .4 * (1 - v), () => moewe(c, s, { ...q, tat: 0 }, t)); return; }
  for (let k = 0; k < 3; k++) { const v = (u * 1.8 + k / 3) % 1; ringe(c, 0, 32, 50, v, 6); } const h = max(.02, feder(u - .18, 1.6, 4.5)); if (u < .18) { c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const v = (t * 3 + i * .27) % 1; c.beginPath(); c.arc(-18 + i * 12, 30 - v * 9, 3 + v * 3, 0, TAU); c.fill(); } return; }
  c.save(); c.beginPath(); c.rect(-100, -130, 200, 166); c.clip(); mit(c, 0, 36 + (1 - min(1, h)) * 50, 0, 1 + (1 - h) * .25, max(.2, h), () => { c.translate(0, -36); (q.typ ? nudel : pilz)(c, s, { ...q, tat: 0, r: 3 }, t); }); c.restore();
}
function platzt(c, s, q, t) {
  const u = kl(q.uhr / 42), v = 1 - (1 - u) ** 2.4, a = kl((1 - u) * 3), wurf = (i, n, r, h) => { const w = i / n * TAU + zuf(i, q.typ) * .8; return [cos(w) * r * v, sin(w) * r * .55 * v - sin(u * Math.PI) * h]; }; c.globalAlpha = a;
  if (u < .4) { const k = u / .4; c.save(); c.scale(.5 + k, .5 + k); c.globalAlpha = 1 - k * k; c.beginPath(); for (let i = 0; i < 20; i++) { const w = i / 20 * TAU, r = i % 2 ? 30 : 52; c.lineTo(cos(w) * r, sin(w) * r); } c.closePath(); c.strokeStyle = TINTE; c.lineWidth = 8; c.stroke(); c.fillStyle = '#fff'; c.fill(); c.restore(); c.globalAlpha = a; }
  if (q.typ === 0) {                                        // der Hut fliegt, die Füße laufen allein weiter
    for (let i = 0; i < 7; i++) { const [x, y] = wurf(i, 7, 62, 12), r = 12 * (1 - u * .5); c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = '#7F8F2C'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#DCE77F'; c.fill(); }
    for (const k of [-1, 1]) { const g = u * 26; druck(c, () => mit(c, k * (16 + u * 46), 28 - abs(sin(g)) * 14, 0, k, 1, () => pilzfuss(c, 0, 0, 1, 1, 0, s >= 34))); }
    druck(c, () => mit(c, u * 14, -20 - sin(u * 2.6) * 62, u * 7, 1 - u * .3, 1 - u * .3, () => { form(c, HUT, '#B5653A', 8); if (LAGE === 2) voll(c, oval(-24, -26, 8, 9) + oval(4, -40, 11, 8) + oval(27, -24, 7, 9), '#DCE77F'); }));
  } else if (q.typ === 1) {
    for (let i = 0; i < 9; i++) { const [x, y] = wurf(i + .5, 9, 58, 20); c.fillStyle = i % 2 ? GUMMI_H : SCHAUMGUMMI; c.fillRect(x - 4, y - 4, 8, 8); }
    druck(c, () => { for (let i = 0; i < 4; i++) { const [x, y] = wurf(i, 4, 50, 40); mit(c, x, y, i + u * 9 * (i % 2 ? 1 : -1), 1 - u * .3, 1 - u * .3, () => { schlauch(c, 'M-9 0H9', SCHAUMGUMMI, 20); form(c, oval(13, 0, 5, 11), GUMMI_H, 5); if (LAGE === 2) voll(c, oval(13.5, 0, 2.8, 6), LOCH); }); } for (const k of [-1, 1]) { const x = k * (12 + u * 26), y = -24 - abs(sin(u * 6)) * 34 + u * 44; form(c, oval(x, y, 9.5), '#fff', 5.5); if (LAGE === 2) voll(c, oval(x + cos(u * 14) * 4, y + sin(u * 14) * 4, 4.5), TINTE); } });
  } else {
    druck(c, () => { for (let i = 0; i < 6; i++) { const [x, y] = wurf(i, 6, 60, 26); mit(c, x, y, i + u * 11, 1 - u * .2, 1 - u * .2, () => form(c, 'M-3-9H3V9H-3Z', GELB, 5)); } mit(c, 6, 20 + u * 12, u * 2.2, 1, 1, () => { form(c, PAPIERTUETE, '#fff', 6); if (LAGE === 2) voll(c, 'M-13-7L-10 13.500L-5 15L-6.500-5.500ZM-1.500-4.800L-1 15.500H4L5-5ZM10-6.300L8 14.800L11 14L15-8Z', KORALLE); }); });
    for (let i = 0; i < 6; i++) { const [x, y] = wurf(i + .4, 6, 48, 0); mit(c, x + sin(t * 5 + i) * 6, y - 26 + u * 40, sin(t * 6 + i) * .8, 1, 1, () => { zug(c, 'M-11 0Q0-8 11 0Q0 6-11 0Z', TINTE, 5); voll(c, 'M-11 0Q0-8 11 0Q0 6-11 0Z', i % 2 ? '#fff' : '#A9B2BE'); }); }
  }
  c.globalAlpha = 1;
}

/* ---------- Die Welle persönlich ---------- */
/* Punkt des ruhigen Umrisses (x quer, y nach oben negativ, Fuß bei 0, Scheitel bei −200) auf die gebogene Figur */
function biege(p, x, y) {
  const v = -y / 200, wab = sin(p.t * 2.7 + v * 3.4) * 4 * v + sin(p.t * 6.1 - v * 7) * 1.6;
  return [x * p.b * (1 + p.z * .34 * v) * (1 + sin(p.t * 3.1 + v * 5) * .018) + p.k * 78 * v * v * p.h + wab, y * p.h * (1 - p.z * .26 * v) + abs(p.k) * 40 * v * v * v];
}
const RAND = [112, 0, 100, -20, 88, -46, 77, -76, 71, -104, 67, -132, 60, -160, 40, -186, 14, -198];
function leib(p) { const l = []; for (let i = 0; i < RAND.length; i += 2) l.push(...biege(p, RAND[i], RAND[i + 1])); for (let i = RAND.length - 2; i >= 0; i -= 2) l.push(...biege(p, -RAND[i], RAND[i + 1])); return bogen(l, 1); }
const BLUETE = [0, 1, 2, 3, 4].map(i => oval(+(cos(i / 5 * TAU - 1.57) * 9).toFixed(2), +(sin(i / 5 * TAU - 1.57) * 9).toFixed(2), 7.6)).join('');
function bluete(c, x, y, k, w, f) { mit(c, x, y, w, k, k, () => { zug(c, BLUETE, TINTE, 7); voll(c, BLUETE, f); voll(c, oval(0, 0, 6.4), TINTE); voll(c, oval(0, 0, 4.4), GELB); }); }
const KAPPE = 'M-66 8C-74-34-44-64 0-64C44-64 74-34 66 8C40 20-40 20-66 8Z';
/* Gummibadekappe, Ursprung in der Mitte des Randes. schaden 0..2 */
function kappe(c, s, schaden, hinten, t) {
  const fein = s >= 34; if (schaden > 1) { zug(c, 'M28-56C30-78 48-86 58-78M36-52C46-66 62-66 68-56M20-58C16-80 26-92 38-92', TINTE, 12); zug(c, 'M28-56C30-78 48-86 58-78M36-52C46-66 62-66 68-56M20-58C16-80 26-92 38-92', '#3E7F5C', 5.5); }
  zug(c, KAPPE, TINTE, 10); voll(c, KAPPE, KORALLE); voll(c, 'M-60 4C-66-28-44-56-12-59C-34-44-42-22-40 12C-50 10-57 8-60 4Z', '#FF9077'); voll(c, 'M40-46C60-28 64-8 61 8C50 12 40 13 30 14C44-6 48-26 40-46Z', KORALLE_T);
  if (fein) zug(c, 'M-24 14C-32-20-20-48-3-62M24 14C32-20 20-48 3-62', KORALLE_T, 3.4);
  zug(c, 'M-65 8C-40 20 40 20 65 8', TINTE, 15); zug(c, 'M-65 8C-40 20 40 20 65 8', '#FFE3C2', 8); if (fein) { c.setLineDash([.1, 10]); zug(c, 'M-65 8C-40 20 40 20 65 8', KORALLE, 4); c.setLineDash([]); }
  if (schaden > 1) { voll(c, 'M22-66L30-48L22-40L38-34L34-22L60-34L50-58Z', TINTE); voll(c, 'M28-62L36-47L30-41L43-37L41-29L56-37L47-55Z', '#3E7F5C'); }
  bluete(c, -38, -24, 1.35, sin(t * 2) * .1, '#FFF6E2'); if (!schaden) bluete(c, 40, -26, 1.2, .5 + sin(t * 2.3) * .1, '#FFE08A'); else if (schaden < 2) { voll(c, oval(40, -26, 4.5), KORALLE_T); }
  if (hinten) bluete(c, 2, -14, 1.1, .3, '#FFE08A'); else bluete(c, 2, -46, 1.5, .2 + sin(t * 1.7) * .1, '#FFFDF4');
  if (schaden) mit(c, -8, -14, .5, 1, 1, () => { const d = 'M-15 0H15M0-15V15'; zug(c, d, TINTE, 17); zug(c, d, '#F7D2A6', 10.5); if (fein) voll(c, oval(0, 0, 2) + oval(-5, 0, 1.4) + oval(5, 0, 1.4), HAUT_T); });
}
/* Gesicht, Ursprung zwischen den Augen. m: Mund, a: Augen, bl: Blick, bk: Backen */
function gesicht(c, s, p) {
  const { a, m, bk, bl, schaden, t } = p, fein = s >= 34, zu = a === 'wach' && (t * .37) % 1 < .035;
  for (const q of [-1, 1]) if (bk > .02) { const x = q * 47, r = 15 + bk * 17; zug(c, oval(x, 35, r, r * .95), TINTE, 8); }
  for (const q of [-1, 1]) if (bk > .02) { const x = q * 47, r = 15 + bk * 17; voll(c, oval(x, 35, r, r * .95), LICHT); voll(c, oval(x - 5, 27, r * .42, r * .3), HELL); } else voll(c, oval(q * 45, 33, 13, 9), 'rgba(238,90,72,.6)');
  for (const q of [-1, 1]) {
    const x = q * 25, blau = schaden > 1 && q > 0; if (blau) voll(c, oval(x + 1, 3, 27, 27), '#6B4B9A');
    if (a === 'kreisel') { voll(c, oval(x, 0, 21, 22), TINTE); voll(c, oval(x, 0, 17, 18), '#fff'); kringel(c, x, 0, 14, t * q * .8, 4); continue; }
    if (a === 'zu' || zu) { voll(c, oval(x, 0, 20, 20), '#54A9C4'); zug(c, a === 'zu' ? `M${x - 15} ${q * -4 + 3}Q${x} 12 ${x + 15} ${q * 4 + 3}` : `M${x - 16} 3Q${x} 13 ${x + 16} 3`, TINTE, 6.5); if (fein) zug(c, `M${x + q * 15} 7l${q * 8} 5M${x + q * 8} 11l${q * 6} 8`, TINTE, 4.5); continue; }
    if (a === 'raus') { zug(c, `M${x - 12}-12L${x + 12} 12M${x + 12}-12L${x - 12} 12`, '#fff', 17); zug(c, `M${x - 12}-12L${x + 12} 12M${x + 12}-12L${x - 12} 12`, TINTE, 8); continue; }
    const g = a === 'gross' ? 1.2 : 1, lid = a === 'gross' ? -.9 : a === 'muede' ? .18 : a === 'boese' ? -.28 : -.42; if (fein) zug(c, `M${x + q * 17}-9l${q * 11}-7M${x + q * 20}-1l${q * 11}-1`, TINTE, 5.5);
    voll(c, oval(x, 0, 21 * g, 23 * g), TINTE); voll(c, oval(x, 0, 17 * g, 19 * g), '#fff'); voll(c, oval(x + bl[0] * 7, 2 + bl[1] * 8, a === 'gross' ? 5 : 9, a === 'gross' ? 6 : 11), TINTE); voll(c, oval(x + bl[0] * 7 - 3, -3 + bl[1] * 8, a === 'gross' ? 1.6 : 3.2), '#fff');
    if (lid > -.8) { c.save(); c.clip(P(oval(x, 0, 21, 23))); const y = lid * 23, n = a === 'boese' ? q * -7 : 0; voll(c, new Path2D(`M${x - 24}-28H${x + 24}V${y + n * -1}L${x - 24} ${y + n}Z`), blau ? '#8E6BBE' : '#5CC2C6'); zug(c, new Path2D(`M${x - 24} ${y + n}L${x + 24} ${y - n}`), TINTE, 5.5); c.restore(); }
    if (schaden > 1 && fein) zug(c, `M${x - 7} 23q-3 10 1 19M${x + 6} 24q3 7 0 14`, 'rgba(40,34,74,.75)', 4);                    // die Wimperntusche war doch nicht wasserfest
  }
  if (a === 'boese' || a === 'wach') for (const q of [-1, 1]) { const n = a === 'boese' ? 9 : -4, d = new Path2D(`M${q * 42} ${-31 - n}Q${q * 24} ${-37 - n * .2} ${q * 9} ${-28 + n}`); zug(c, d, TINTE, 16); zug(c, d, PAPIER, 9); }
  const Y = 47; if (m === 'schmoll') { const d = `M-22 ${Y + 2}C-14 ${Y - 11}-5 ${Y - 10} 0 ${Y - 5}C5 ${Y - 10} 14 ${Y - 11} 22 ${Y + 2}C12 ${Y + 14}-12 ${Y + 14}-22 ${Y + 2}Z`; zug(c, d, TINTE, 7); voll(c, d, '#E2483F'); zug(c, `M-19 ${Y + 2}Q0 ${Y - 3} 19 ${Y + 2}`, TINTE, 3.6); if (fein) voll(c, oval(-6, Y + 7, 5, 2.2), '#FFB3A0'); }
  else if (m === 'spitz') { zug(c, oval(0, Y - 4, 11, 10), TINTE, 7); voll(c, oval(0, Y - 4, 11, 10), '#E2483F'); zug(c, `M-4 ${Y - 4}H4M0 ${Y - 9}V${Y + 1}`, TINTE, 3); }
  else if (m === 'spuck') { zug(c, oval(0, Y - 2, 17, 18), TINTE, 7); voll(c, oval(0, Y - 2, 17, 18), '#E2483F'); voll(c, oval(0, Y - 2, 9, 10), '#1B1C4E'); }
  else if (m === 'schlapp') { zug(c, `M-20 ${Y}Q-10 ${Y - 8} 0 ${Y}T20 ${Y}`, TINTE, 13); zug(c, `M-20 ${Y}Q-10 ${Y - 8} 0 ${Y}T20 ${Y}`, '#E2483F', 6.5); voll(c, `M4 ${Y + 1}h13v10a6.500 6.500 0 0 1-13 0z`, TINTE); voll(c, `M6.500 ${Y + 2}h8v8.500a4 4 0 0 1-8 0z`, '#FF9C86'); }
  else { const w = m === 'grins' ? 27 : 31, h = (m === 'grins' ? 17 : 34) * (m === 'bruell' ? .85 + .15 * sin(t * 30) : 1), d = new Path2D(`M${-w} ${Y - 12}Q0 ${Y - (m === 'grins' ? 4 : 22)} ${w} ${Y - 12}Q${w * .9} ${Y - 10 + h} 0 ${Y - 8 + h}Q${-w * .9} ${Y - 10 + h}${-w} ${Y - 12}Z`); zug(c, d, TINTE, 14); zug(c, d, '#E2483F', 6); voll(c, d, '#1B1C4E'); c.save(); c.clip(d); voll(c, oval(0, Y + h - 2, 18, 12), '#FF7F6E'); voll(c, `M-30 ${Y - 24}H30V${Y - 7}H-30Z`, '#fff'); if (fein) zug(c, `M-10 ${Y - 20}V${Y - 7}M10 ${Y - 20}V${Y - 7}`, '#B9CBD6', 2.6); c.restore(); }
}
function hand(c, x, y, r, t) { c.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + sin(t * 3) * .3, q = r * .62; c.moveTo(x + cos(a) * q + r * .6, y + sin(a) * q); c.arc(x + cos(a) * q, y + sin(a) * q, r * .6, 0, TAU); } c.strokeStyle = TINTE; c.lineWidth = 8; c.stroke(); c.fillStyle = PAPIER; c.fill(); }
/* Wellenkamm, der hinter ihr aufsteigt und sich nach +x überschlägt. g Größe, roll 0 steht noch, 1 schlägt über */
function kamm(c, g, roll, t, fein) {
  const e = roll * 58, f = roll * 46, w = sin(t * 3) * 3, l = [-20, 6, -96, 6, -118, -60, -112 + w, -128, -84 + w, -186, -34 + e * .4 + w, -222, 18 + e * .8, -224 + f * .2, 52 + e, -196 + f, 58 + e, -160 + f * 1.3, 38 + e, -156 + f * 1.2, 26 + e * .8, -182 + f * .7, -4 + e * .4, -192 + f * .3, -34, -168, -48, -120, -30, -60, 10, 0];
  c.save(); c.scale(g, g); const d = bogen(l, 1), gr = c.createLinearGradient(-110, 0, 60, -120); gr.addColorStop(0, TIEF); gr.addColorStop(.6, WASSER); gr.addColorStop(1, LICHT); zug(c, d, PAPIER, 21 / g); c.save(); c.translate(5, -4); zug(c, d, DRUCK, 11); c.restore(); zug(c, d, TINTE, 11 / g); voll(c, d, gr);
  c.lineWidth = 6; c.strokeStyle = HELL; c.beginPath(); for (const v of fein ? [0, 16, 32] : [10]) { c.moveTo(-96 + v, -30); c.bezierCurveTo(-104 + v, -100, -84 + v, -166, -30 + v * .5 + e * .4, -206 + v * .6); } c.stroke();
  /* Gischt an der Lippe */
  c.beginPath(); for (let i = 0; i < 8; i++) { const v = i / 7, x = mi(-52, 58, v) + e * v ** .7, y = -226 + f * v * v * 1.35 + v * v * 62 + (1 - v) * 16, r = (11 + 7 * v + 3 * sin(i * 2.2 + t * 6)) / g ** .4; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.lineWidth = 9 / g; c.strokeStyle = TINTE; c.stroke(); c.fillStyle = PAPIER; c.fill(); c.restore();
}
/* Dieselbe Welle von vorn oder hinten: eine Wand, deren Lippe überhängt. g Höhe, roll wie weit sie schon kippt */
function wand(c, g, roll, t, fein) {
  const H = -262 * g + roll * 34, d = bogen([-60, 8, -150, 8, -158, H * .3, -140, H * .72, -98, H * .97, -40, H * 1.04 + sin(t * 3) * 4, 40, H * 1.04 - sin(t * 3) * 4, 98, H * .97, 140, H * .72, 158, H * .3, 150, 8, 60, 8], 1), gr = c.createLinearGradient(0, H, 0, 0); gr.addColorStop(0, LICHT); gr.addColorStop(.4, WASSER); gr.addColorStop(1, TIEF);
  zug(c, d, PAPIER, 21); c.save(); c.translate(5, -4); zug(c, d, DRUCK, 11); c.restore(); zug(c, d, TINTE, 11); voll(c, d, gr); c.strokeStyle = HELL; c.lineWidth = 6; c.beginPath(); for (let i = 0; i < (fein ? 8 : 4); i++) { const x = (fein ? i - 3.5 : (i - 1.5) * 2) * 36; c.moveTo(x * 1.06, -22); c.quadraticCurveTo(x * 1.02, H * .5, x * .72, H * .86); } c.stroke();
  for (const [f, m] of [[TINTE, 1], [PAPIER, 0]]) { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 13; i++) { const v = i / 6 - 1, x = v * 130, y = H * (1.01 - .27 * abs(v) ** 3) + roll * 16 + (i % 2) * 6, r = 16 + 4 * sin(i * 2.3 + t * 7) + roll * 5 * (1 - v * v) + m * 5; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); }
}
/* p: h b k z Haltung, kamm [Größe, Überschlag, Richtung 0 beidseits], wand [Höhe, Überhang], a m bk bl Gesicht, arm [links, rechts] je [x, y] der Hand, hinten, blick −1..1, schaden, t */
function figurWelle(c, s, p) {
  const fein = s >= 34, d = leib(p), B = (x, y) => biege(p, x, y), g = c.createLinearGradient(0, -200 * p.h, 0, 0); g.addColorStop(.2, '#7CCBDD'); g.addColorStop(.58, '#3F93C6'); g.addColorStop(1, TIEF);
  const arm = [-1, 1].map((q, i) => { const [x0, y0] = B(q * 58, -92), [hx, hy] = p.arm[i], x1 = x0 + hx, y1 = y0 + hy; return [new Path2D(`M${x0} ${y0}Q${x0 + hx * .62 + q * 14} ${y0 + hy * .2 + 16} ${x1} ${y1}`), x1, y1]; });
  if (p.wand) wand(c, ...p.wand, p.t, fein); else if (p.kamm) { const [kg, kr, kd] = p.kamm; for (const q of kd ? [kd] : [-1, 1]) mit(c, q * (kd ? -34 : -58), 0, 0, q * p.b, 1, () => kamm(c, kg, kr, p.t + q, fein)); }
  zug(c, d, PAPIER, 21); for (const [a] of arm) zug(c, a, PAPIER, 41); c.save(); c.translate(5, -4); zug(c, d, DRUCK, 11); c.restore(); for (const [a] of arm) zug(c, a, TINTE, 32); zug(c, d, TINTE, 11); voll(c, d, g);
  c.save(); c.clip(d);
  const li = []; for (const y of [0, -50, -100, -150, -195]) li.push(...B(-108 + abs(y) * .22, y)); for (const y of [-195, -150, -100, -50, 0]) li.push(...B(-72 + abs(y) * .12 + sin(y * .05 + p.t * 3) * 6, y)); voll(c, bogen(li, 1), 'rgba(169,228,226,.55)');
  c.drawImage(gemerkt(c, 'raster', 260, 240, q => punkte(q, 0, 0, 260, 240, 11, (x, y) => max(0, (x - 130) / 110 + (y - 60) / 230) * 4.2, 'rgba(24,30,92,.42)')), B(0, -100)[0] - 130, -225 * min(1.1, p.h), 260, 240 * min(1.1, p.h));
  c.strokeStyle = HELL; c.lineWidth = 6; c.setLineDash([34, 26]); c.lineDashOffset = p.t * 46 * (p.sog || 1); for (const x of fein ? [-62, 58, 84] : [64]) { c.beginPath(); for (let y = 4; y > -150; y -= 26) c.lineTo(...B(x * (1 + y / 700) + sin(y * .05 + x) * 7, y)); c.stroke(); } c.setLineDash([]); c.restore();
  for (const [a] of arm) { zug(c, a, WASSER, 22); if (fein) { c.save(); c.translate(-2, -5); zug(c, a, HELL, 4.5); c.restore(); } } for (const [, x, y] of arm) hand(c, x, y, 17, p.t);
  /* Schaum am Fuß */
  c.beginPath(); for (let i = 0; i < 10; i++) { const [x, y] = B(-108 + i * 24, 0), r = 15 + 4 * sin(i * 2.1 + p.t * 5); c.moveTo(x + r, y + 2); c.arc(x, y + 2, r, 0, TAU); } c.strokeStyle = TINTE; c.lineWidth = 9; c.stroke(); c.fillStyle = PAPIER; c.fill(); if (fein) { c.beginPath(); for (let i = 0; i < 5; i++) { const [x, y] = B(-92 + i * 46, 0); c.moveTo(x + 8, y + 6); c.arc(x, y + 6, 8, 0, Math.PI * .9); } c.strokeStyle = '#B9D9DC'; c.lineWidth = 3.4; c.stroke(); }
  /* Kopf: Gesicht, Schaumlocken, Kappe */
  const [x0, y0] = B(0, -98), [x1, y1] = B(0, -158), w = Math.atan2(x1 - x0, y0 - y1), gr = (1 + p.z * .2) * (.9 + .1 * p.b);
  if (!p.hinten) mit(c, ...B(0, -122), w, gr * (1 - abs(p.blick) * .1), gr, () => { c.translate(p.blick * 17, 0); gesicht(c, s, p); });
  mit(c, ...B(0, -158), w, gr, gr, () => {
    c.beginPath(); for (let i = 0; i < 7; i++) { const x = -54 + i * 18, y = 13 - (i - 3) ** 2 * .7, r = 12 + 2.5 * sin(i * 2.4 + p.t * 4); c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.strokeStyle = TINTE; c.lineWidth = 8; c.stroke(); c.fillStyle = PAPIER; c.fill();
    c.translate(p.kx || 0, (p.ky || 0) - 4); c.rotate(p.kw || 0); kappe(c, s, p.schaden, p.hinten, p.t);
  });
}
/* Pfütze mit Gesicht: so liegt sie da, wenn man ihr etwas tun kann */
function pfuetze(c, s, u, t, schaden, mitGesicht = 1) {
  const l = [], fein = s >= 34; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = 1 + .07 * sin(i * 2.6 + t * 2.2) + (i % 2 ? .05 : -.02); l.push(cos(a) * 124 * r * u, 18 + sin(a) * 80 * r * u); } const d = bogen(l, 1);
  zug(c, d, PAPIER, 19); c.save(); c.translate(4, -3); zug(c, d, DRUCK, 10); c.restore(); zug(c, d, TINTE, 10); const g = c.createRadialGradient(-20, 0, 10, 0, 20, 130); g.addColorStop(0, '#8FD8E2'); g.addColorStop(1, '#4BA3CC'); voll(c, d, g);
  c.save(); c.clip(d); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 6; for (let k = 0; k < 2; k++) { const v = (t * .5 + k * .5) % 1; c.globalAlpha = 1 - v; c.beginPath(); c.ellipse(0, 24, 120 * v, 76 * v, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; if (fein) c.drawImage(gemerkt(c, 'raster2', 260, 180, q => punkte(q, 0, 0, 260, 180, 11, (x, y) => max(0, (x - 120) / 130 + (y - 70) / 150) * 3.4, 'rgba(30,79,140,.4)')), -130, -70, 260, 180); c.restore();
  for (const [x, y, r] of [[-118, 44, 15], [-98, 62, 11], [112, 0, 13], [104, 66, 17], [84, 80, 10], [-60, -52, 9]]) { c.beginPath(); c.arc(x * u, y * u, r * u, 0, TAU); c.strokeStyle = TINTE; c.lineWidth = 7; c.stroke(); c.fillStyle = PAPIER; c.fill(); }
  if (!mitGesicht) return; const at = 1 + .05 * sin(t * 5); hand(c, -108, 84 + sin(t * 9) * 3, 15, t); hand(c, 110, 38, 15, t + 1);
  mit(c, 6, 26, .07 + sin(t * 2) * .03, 1.12, .92 * at, () => gesicht(c, s, { a: 'kreisel', m: 'schlapp', bk: 0, bl: [0, 0], schaden, t })); mit(c, -14, -34 + sin(t * 5) * 1.5, -.2 + sin(t * 2) * .03, 1, .86, () => kappe(c, s, schaden, false, t));
  duselig(c, -4, -96, 62, t, 4, 1.5);
}
const gischt = (c, x0, y, n, t) => { c.beginPath(); for (let i = 0; i < n; i++) { const x = x0 + (i - (n - 1) / 2) * 20, g = 11 + 3 * sin(t * 5 + i * 2); c.moveTo(x + g, y); c.arc(x, y, g, 0, TAU); } c.strokeStyle = TINTE; c.lineWidth = 8; c.stroke(); c.fillStyle = PAPIER; c.fill(); };
const STOEPSEL = 'M-16-7H16L12 11H-12Z';
function stoepsel(c, x, y, w) { mit(c, x, y, w, 1.5, 1.5, () => { zug(c, 'M0-9C-3-22 8-26 5-38C2-48 12-54 8-66', TINTE, 6); c.setLineDash([.1, 6]); zug(c, 'M0-9C-3-22 8-26 5-38C2-48 12-54 8-66', '#F2F6F7', 5); c.setLineDash([]); zug(c, STOEPSEL, TINTE, 7); voll(c, STOEPSEL, '#3A3550'); voll(c, 'M-15-6H15L14-1H-14Z', '#77708F'); }); }
function boss(c, cx, cy, s, q, t) {
  c.save(); c.translate(cx, cy); c.scale(s / 100, s / 100); c.lineCap = c.lineJoin = 'round';
  const { tat, uhr } = q, sek = uhr / 60, r = q.r || 3, dx = r === 2 ? 1 : r === 4 ? -1 : 0, rest = q.hp / max(1, q.max), schaden = rest <= .34 ? 2 : rest <= .67 ? 1 : 0, FUSS = 84;
  const p = { t, h: 1, b: 1, k: sin(t * 1.3) * .1, z: 0, a: 'wach', m: 'schmoll', bk: 0, bl: [dx * .8, r === 1 ? -.7 : .25], arm: [[-44, 30 + sin(t * 2.6) * 12], [44, 30 - sin(t * 2.6) * 12]], hinten: false, blick: dx * .8, schaden, kx: 0, ky: 0, kw: 0, kamm: [.62 + sin(t * 2.6) * .02, 0, 0] };
  const steh = (y = FUSS) => { c.translate(0, y); figurWelle(c, s, p); };
  if (tat === 0) { p.h = 1 + sin(t * 2.6) * .035; p.b = 1 - sin(t * 2.6) * .03; if (rest < .5) p.a = 'boese'; p.k += dx * .14; steh(); }
  else if (tat === 3) { p.a = 'kreisel'; p.m = 'schlapp'; p.k = sin(t * 3.4) * .34; p.h = .84 + sin(t * 6.8) * .03; p.b = 1.08; p.kw = -.22; p.ky = 4; p.kamm = [.4, .4, 0]; p.arm = [[-34, 58], [34, 58]]; steh(); duselig(c, p.k * 60, -200, 62, t, 4, 1.5); }
  else if (tat === 4) {                                     // erst blubbert es, dann taucht eine Badekappe auf, dann der Rest
    const u = auf(uhr, 0, 34); if (uhr < 62) { pfuetze(c, s, u * .92, t, 0, 0); for (let i = 0; i < 6; i++) { const v = (t * 1.6 + i * .31) % 1; c.globalAlpha = u * (1 - v); c.beginPath(); c.arc(-70 + zuf(i) * 140, 40 - zuf(i, 2) * 50, 5 + v * 13, 0, TAU); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke(); } c.globalAlpha = 1; }
    if (uhr >= 26 && uhr < 62) { const v = auf(uhr, 26, 44), ab = auf(uhr, 54, 62); c.save(); c.beginPath(); c.rect(-150, -260, 300, 300); c.clip(); mit(c, 0, 118 - v * 80 + ab * 30, sin(t * 5) * .08, 1, 1, () => { mit(c, 0, 32, 0, 1, 1, () => gesicht(c, s, { ...p, a: 'wach', m: 'schmoll', bl: [sin(t * 5), 0] })); kappe(c, s, 0, false, t); }); c.restore(); ringe(c, 0, 40, 96, (t * 1.4) % 1, 9); }
    if (uhr >= 62) { const v = (uhr - 62) / 60; p.h = max(.12, feder(v, 1.25, 3.6)) * 1.02; p.b = 1.45 - .45 * min(1.12, p.h); const w = auf(uhr, 84, 100) - auf(uhr, 128, 142); p.arm = [[mi(-44, -62, w), mi(30, -88 + sin(t * 16) * 9 * w, w)], [mi(44, 62, w), mi(30, -88 - sin(t * 16) * 9 * w, w)]]; p.m = w > .1 ? 'grins' : 'schmoll'; p.a = w > .5 ? 'zu' : 'wach'; p.k = 0; p.kamm = v > .35 ? [.62 * feder(v - .35, 1.4, 4.5), 0, 0] : null; steh(); }
  } else if (tat === 5) {                                   // jemand hat den Stöpsel gezogen
    const u = auf(uhr, 26, 104), v = kl((uhr - 100) / 32);
    for (let k = 0; k < 4; k++) { c.beginPath(); for (let i = 0; i <= 22; i++) { const a = i / 22 * TAU * .8 + k * TAU / 4 + t * 9, r0 = (26 + i * 5) * (1 - u * .72) * (uhr < 26 ? uhr / 26 : 1); c.lineTo(cos(a) * r0, 70 + sin(a) * r0 * .42); } c.strokeStyle = k % 2 ? LICHT : '#fff'; c.lineWidth = 8 * (1 - v); if (v < 1) c.stroke(); }
    if (u < .97) { p.h = (1 + sin(kl(uhr / 26) * Math.PI) * .2) * (1 - u * .82); p.b = 1 - u * .74; p.k = sin(t * 11) * .5 * u; p.a = uhr < 26 ? 'gross' : 'raus'; p.m = 'bruell'; p.bl = [0, .8]; p.arm = [[-60 * (1 - u * .4), -70 + sin(t * 30) * 14], [60 * (1 - u * .4), -70 - sin(t * 30) * 14]]; p.kw = u * 2 * sin(t * 6); p.ky = -u * 24; p.kamm = u < .5 ? [.62 - u, .5, 0] : null; c.save(); steh(80); c.restore(); }
    else mit(c, 0, 66 - abs(sin(v * 8)) * 20 * (1 - v), (1 - v) * 9 * (1 - v) - .15, 1, 1, () => kappe(c, s, 2, false, t));
    const w = kl(uhr / 40); stoepsel(c, 74 + w * 30, 60 - sin(w * Math.PI) * 170 + w * 16, w * 6.6);
  } else if (tat === 6) {                                   // sackt kurz ein, zieht sich hoch, lehnt sich zurück, kippt nach vorn
    const u = kl(uhr / 72), ein = auf(u, 0, .16), hoch = auf(u, .16, .68), vor = auf(u, .76, 1), zit = hoch * sin(t * 48) * .018; p.h = 1 - .24 * ein + .8 * hoch - .1 * vor + zit; p.b = 1 + .14 * ein - .24 * hoch + .1 * vor; p.a = 'boese'; p.m = u > .3 ? 'bruell' : 'schmoll'; p.sog = 3;
    const n = -.42 * hoch + 1.12 * vor; p.k = dx * n; if (r === 3) p.z = n; if (r === 1) { p.hinten = true; p.z = -n * .8; } p.arm = [[mi(-44, -52, hoch) + dx * 30 * vor, mi(40, -104, hoch) + 40 * vor], [mi(44, 52, hoch) + dx * 30 * vor, mi(40, -104, hoch) + 40 * vor]]; p.blick = dx; p.kamm = [.62 - .2 * ein + .72 * hoch, vor * .9, dx]; if (!dx && hoch > .02) p.wand = [mi(.42, 1.2, hoch), vor];
    steh(); if (hoch > .1) for (let i = 0; i < 7; i++) { const v = (t * 1.7 + zuf(i)) % 1, w = -1 + zuf(i, 3) * 2; tropfen(c, w * 120 * (1 - v * .5), 10 - v * 190 * hoch, 8 * (1 - v)); }
  } else if (tat === 7) {
    p.h = 1.2 + sin(t * 21) * .04; p.b = 1.12; p.a = 'boese'; p.m = 'bruell'; p.sog = 5; p.k = dx * 1.18; p.blick = dx; p.kw = dx * -.2; p.kamm = [1.22 + sin(t * 21) * .03, 1.15, dx]; if (!dx) p.wand = [r === 3 ? 1.02 : 1.12, 1.2 + sin(t * 21) * .15]; if (r === 3) { p.z = .95; p.h = 1.12; } if (r === 1) { p.hinten = true; p.z = -.75; p.h = 1.05; }
    const vorn = [dx * 80, -4 + sin(t * 24) * 10], rueck = [dx * -44, -54 - sin(t * 24) * 10]; p.arm = dx ? (dx > 0 ? [rueck, vorn] : [vorn, rueck]) : [[-66, (r === 3 ? 10 : -62) + sin(t * 24) * 10], [66, (r === 3 ? 10 : -62) - sin(t * 24) * 10]];
    c.save(); c.beginPath(); for (let i = 0; i < 8; i++) { const v = (t * 2.4 + i / 8) % 1, x = dx ? -dx * (60 + v * 90) : -100 + i * 28, y = dx ? 78 - zuf(i) * 56 : r === 3 ? 20 - v * 60 : 92 + v * 24, g = (22 - v * 14); c.moveTo(x + g, y); c.arc(x, y, g, 0, TAU); } c.strokeStyle = TINTE; c.lineWidth = 9; c.stroke(); c.fillStyle = PAPIER; c.fill(); c.restore();
    steh(); for (let i = 0; i < 6; i++) { const v = (t * 2.2 + zuf(i)) % 1, w = i / 6 * TAU; tropfen(c, dx * 120 + cos(w) * (40 + v * 70), -20 - v * 90 + v * v * 120 + sin(w) * 20, 9 * (1 - v)); }
  } else if (tat === 8) { const u = min(1.04, feder(sek + .06, 1.8, 6)); pfuetze(c, s, max(.5, u), t, schaden); }
  else if (tat === 9) {
    if (uhr < 13) { c.translate(0, -2); pfuetze(c, s, 1 - uhr / 13 * .16, t, schaden); } else { const v = (uhr - 13) / 60; p.h = max(.22, .2 + .8 * feder(v, 1.5, 4.2)); p.b = 1.4 - .4 * min(1.15, p.h); p.a = 'boese'; p.kw = .3 * (1 - kl(v * 2)); p.kamm = [max(.1, .62 * feder(v - .1, 1.5, 4.2)), 0, 0]; p.arm = [[-40, 40 - 60 * sin(kl(v * 1.6) * Math.PI)], [40, 40 - 60 * sin(kl(v * 1.6) * Math.PI)]]; p.k = sin(v * 16) * .2 * (1 - kl(v)); steh(); }
  } else if (tat === 10) {
    const vor = uhr < 57, u = vor ? auf(uhr, 4, 50) : 0, v = vor ? 1 : ((uhr - 57) % 30) / 30, sp = vor ? 0 : 1 - auf(v, .06, .5), nach = vor ? 0 : auf(v, .5, 1); p.bk = vor ? u : max(sp * .1, nach * .75); p.m = vor ? 'spitz' : sp > .2 ? 'spuck' : 'spitz'; p.a = vor ? (u > .5 ? 'zu' : 'wach') : sp > .2 ? 'zu' : 'boese'; p.h = 1 + u * .07 - sp * .1; p.b = 1 + u * .06 + sp * .05;
    const n = -.22 * u + .4 * sp; p.k = dx * n; if (r === 3) p.z = n * .8; p.blick = dx; p.arm = [[-46, 22 - u * 34], [46, 22 - u * 34]]; p.k += vor ? sin(t * 40) * .02 * u : 0; steh();
  } else if (tat === 11) {                                  // nur noch Kappe und Augen über Wasser
    const v = auf(uhr, 0, 26); if (v < 1) { p.h = 1.04; p.a = 'boese'; p.m = 'grins'; p.arm = [[-46, -74], [46, -74]]; ringe(c, 0, 66, 130, (t * 1.4) % 1, 10); c.save(); c.beginPath(); c.rect(-220, -260, 440, 330); c.clip(); steh(FUSS + v * 200); c.restore(); gischt(c, 0, 72, 13, t); }
    else { ringe(c, 0, 34, 110, (t * .8) % 1, 10); ringe(c, 0, 34, 110, (t * .8 + .5) % 1, 10); c.save(); c.beginPath(); c.rect(-150, -240, 300, 276); c.clip(); mit(c, 0, -27 + sin(t * 3) * 5, sin(t * 2.2) * .08, .95, .95, () => { mit(c, 0, 32, 0, 1, 1, () => gesicht(c, s, { ...p, a: 'boese', m: 'schmoll', bl: [sin(t * 1.6), .1] })); kappe(c, s, schaden, false, t); }); c.restore(); gischt(c, 0, 38, 8, t); }
  }
  c.restore();
}

/* ---------- Geschoss: ein Wasserball aus Wasser ---------- */
const FLUG = 66;                                            // Schritte im Bogen, passend zu BOGEN im Kapitel
function geschoss(c, typ, cx, cy, s, q, t) {
  const u = kl(q.uhr / FLUG), h = 4 * u * (1 - u), r = 27; c.save(); c.translate(cx, cy - h * s * 1.5); c.scale(s / 100, s / 100); c.lineCap = c.lineJoin = 'round'; const g = 1 + h * .28; c.scale(g, g); const w = (q.winkel || 0); 
  for (let k = 1; k < 4; k++) { const v = (t * 3 + k / 3) % 1; tropfen(c, -cos(w) * (26 + v * 26) + sin(k * 9) * 9, -sin(w) * (26 + v * 26) + (1 - 2 * u) * 24 * v, 7 * (1 - v)); }
  c.rotate(t * 5); const d = oval(0, 0, r); zug(c, d, PAPIER, 15); zug(c, d, TINTE, 8); voll(c, d, LICHT); for (let i = 0; i < 6; i += 2) { const a = i / 6 * TAU, b = a + TAU / 6; voll(c, new Path2D(`M0 0Q${cos(a + .5) * 15} ${sin(a + .5) * 15} ${cos(a) * r} ${sin(a) * r}A${r} ${r} 0 0 1 ${cos(b) * r} ${sin(b) * r}Q${cos(b + .5) * 15} ${sin(b + .5) * 15} 0 0Z`), i ? (i > 2 ? '#fff' : GELB) : KORALLE); }
  voll(c, oval(0, 0, 5.5), TINTE); voll(c, oval(0, 0, 3.2), '#fff'); c.rotate(-t * 5); zug(c, 'M-17-9Q-13-18-4-20', '#fff', 5); c.restore();
}

/* ---------- Zonen ---------- */
/* Im angekündigten Zustand scheint der Boden durch, wenn es zählt, ist alles Wasser */
function zone(c, x, y, s, art, u, heiss, t) {
  c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.beginPath(); c.rect(0, 0, 100, 100); c.clip(); c.lineCap = c.lineJoin = 'round'; c.translate(50, 50);
  if (art < 4) {                                            // Front in Richtung art + 1, gemalt nach oben
    c.rotate(art * Math.PI / 2);
    if (heiss) {
      c.fillStyle = TIEF; c.fillRect(-52, -52, 104, 104); const v = (t * 3) % 1; c.fillStyle = WASSER; c.beginPath(); for (let k = -1; k < 3; k++) { const y0 = -50 + (k + 1 - v) * 50; c.moveTo(-52, y0 + 22); c.quadraticCurveTo(0, y0 - 14, 52, y0 + 22); c.lineTo(52, y0 + 40); c.quadraticCurveTo(0, y0 + 6, -52, y0 + 40); } c.fill();
      c.beginPath(); for (let i = 0; i < 6; i++) { const X = -50 + i * 20, g = 15 + 4 * sin(i * 2.3 + t * 14), Y = -30 + abs(i - 2.5) * 3; c.moveTo(X + g, Y); c.arc(X, Y, g, 0, TAU); } c.strokeStyle = TINTE; c.lineWidth = 8; c.stroke(); c.fillStyle = '#fff'; c.fill(); c.fillStyle = PAPIER; c.beginPath(); for (let i = 0; i < 5; i++) { const X = -40 + zuf(i) * 80, Y = 4 + ((zuf(i, 1) + t * 2) % 1) * 44, g = 5 + zuf(i, 2) * 5; c.moveTo(X + g, Y); c.arc(X, Y, g, 0, TAU); } c.fill();
    } else {
      c.fillStyle = `rgba(30,79,140,${.2 + u * .22})`; c.fillRect(-52, -52, 104, 104); const v = (t * 1.6) % 1; for (let k = 0; k < 2; k++) { const w = (v + k * .5) % 1, Y = 44 - w * 88, a = sin(w * Math.PI); c.globalAlpha = a * (.6 + .4 * u); const d = 'M-25 12L0-12L25 12'; mit(c, 0, Y, 0, 1, 1, () => { zug(c, d, TINTE, 17); zug(c, d, '#fff', 9); }); } c.globalAlpha = 1;
    }
  } else if (art === 4) {                                   // Strudel
    if (heiss) { c.fillStyle = TIEF; c.fillRect(-52, -52, 104, 104); } else { c.fillStyle = `rgba(30,79,140,${.2 + u * .22})`; c.fillRect(-52, -52, 104, 104); }
    for (let k = 0; k < 3; k++) { c.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU * .85 + k * TAU / 3 + t * (heiss ? 7 : 3), r = 5 + i * (heiss ? 2.35 : 1.9); c.lineTo(cos(a) * r, sin(a) * r); } if (heiss) { c.strokeStyle = LICHT; c.lineWidth = 13; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 6; c.stroke(); } else { c.globalAlpha = .4 + .6 * u; c.strokeStyle = TINTE; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); c.globalAlpha = 1; } }
    if (heiss) { voll(c, oval(0, 0, 11), TINTE); }
  } else if (heiss) {                                       // Platsch
    c.fillStyle = WASSER; c.fillRect(-52, -52, 104, 104); const g = 1 + .06 * sin(t * 40); c.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = (i % 2 ? 26 : 45) * g; c.lineTo(cos(a) * r, sin(a) * r); } c.closePath(); c.strokeStyle = TINTE; c.lineWidth = 8; c.stroke(); c.fillStyle = '#fff'; c.fill(); voll(c, oval(0, 0, 17), LICHT); for (let i = 0; i < 4; i++) voll(c, oval(i % 2 ? 40 : -40, i < 2 ? -40 : 40, 6), '#fff');
  } else {
    c.fillStyle = `rgba(30,79,140,${.14 + u * .22})`; c.fillRect(-52, -52, 104, 104); const r = 42 - u * 24; for (const [f, b] of [[TINTE, 9], ['#fff', 4.5]]) { c.strokeStyle = f; c.lineWidth = b; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.moveTo(-44, 0); c.lineTo(-r - 7, 0); c.moveTo(44, 0); c.lineTo(r + 7, 0); c.moveTo(0, -44); c.lineTo(0, -r - 7); c.moveTo(0, 44); c.lineTo(0, r + 7); c.stroke(); } voll(c, oval(0, 0, 4 + u * 12), 'rgba(40,34,74,.75)');
  }
  c.restore();
}

/* ---------- Porträt für die Postkarte ---------- */
function portraet(c, B, H, t) {
  c.save(); c.scale(H / 100, H / 100); c.lineCap = c.lineJoin = 'round'; const b = B / H * 100, m = b * .52;
  let g = c.createLinearGradient(0, 0, 0, 62); g.addColorStop(0, '#F7A35C'); g.addColorStop(.55, '#FFD79A'); g.addColorStop(1, '#FFF1CF'); c.fillStyle = g; c.fillRect(0, 0, b, 100);
  c.fillStyle = 'rgba(255,246,226,.42)'; c.beginPath(); for (let k = 0; k < 18; k++) { const a = k / 18 * TAU + t * .04; c.moveTo(m, 52); c.lineTo(m + cos(a - .08) * 160, 52 + sin(a - .08) * 160); c.lineTo(m + cos(a + .08) * 160, 52 + sin(a + .08) * 160); } c.fill();
  c.fillStyle = '#6E9C78'; c.beginPath(); c.moveTo(0, 62); for (let x = 0; x <= b + 8; x += 8) c.arc(x, 56 + 2 * sin(x * .8), 6, Math.PI, 0); c.lineTo(b, 62); c.fill();
  c.strokeStyle = '#4A4468'; c.lineWidth = 1.6; c.fillStyle = '#FFF6E2'; for (const [x, y, w, h] of [[b * .07, 18, 4, 46], [b * .07 - 1, 18, 20, 3], [b * .07 - 1, 36, 16, 3]]) { c.beginPath(); c.rect(x, y, w, h); c.stroke(); c.fill(); }   // Sprungturm
  g = c.createLinearGradient(0, 60, 0, 100); g.addColorStop(0, '#4BA3CC'); g.addColorStop(1, '#1E4F8C'); c.fillStyle = '#FFF6E2'; c.fillRect(0, 60, b, 6); c.fillStyle = '#3F8FB4'; for (let x = 0; x < b; x += 6) c.fillRect(x, 60, 3, 3); c.fillStyle = g; c.fillRect(0, 65, b, 35);
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.1; for (let i = 0; i < 8; i++) { const y = 70 + i * 4, x = (zuf(i) * b + t * (2 + i)) % (b + 20) - 10; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 5, y - 2, x + 10, y); c.quadraticCurveTo(x + 15, y + 2, x + 20, y); c.stroke(); }
  c.save(); c.translate(m, 104); c.scale(.4, .4); figurWelle(c, 60, { t, h: 1.1 + sin(t * 2.2) * .03, b: 1.02, k: .22 + sin(t * 1.1) * .06, z: .18, a: 'boese', m: 'grins', bk: 0, bl: [.2, .3], arm: [[-76, -60 + sin(t * 2) * 10], [74, -72 - sin(t * 2) * 10]], hinten: false, blick: .25, schaden: 0, kamm: [1.04, .25 + sin(t * 1.1) * .1, 1] });
  for (let i = 0; i < 9; i++) { const v = (t * .55 + zuf(i)) % 1, x = (i % 2 ? 1 : -1) * (130 + zuf(i, 4) * 90); tropfen(c, x, -30 - sin(v * Math.PI) * 130, 5 + zuf(i, 2) * 6); } c.restore();
  c.globalAlpha = .5; const k = gemerkt(c, 'kartenraster' + Math.round(b), b, 100, d => punkte(d, 0, 0, b, 100, 2.6, (x, y) => max(0, abs(x / b - .5) * 1.5 + y / 260 - .55) * 1.3 + .001, 'rgba(90,40,90,.55)')); c.drawImage(k, 0, 0, b, 100); c.globalAlpha = 1; c.restore();
}

export default {
  viech(c, typ, cx, cy, s, q, t) {
    c.save(); c.translate(cx, cy); c.scale(s / 100, s / 100); c.lineCap = c.lineJoin = 'round';
    if (q.tat === 5) platzt(c, s, { ...q, typ }, t); else if (q.tat === 4) schluepft(c, s, { ...q, typ }, t); else (typ === 0 ? pilz : typ === 1 ? nudel : moewe)(c, s, q, t); c.restore();
  },
  boss, geschoss, zone, portraet,
};
