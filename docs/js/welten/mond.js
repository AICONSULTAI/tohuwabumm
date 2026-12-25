/* Mondkäserei. Material: Risografie – drei Schmuckfarben (Violettblau, Käsegelb, Neonkoralle) auf Papier,
   Rasterpunkte, leicht verrutschter Farbauftrag, Körnung. Statisches wird echt übereinandergedruckt (multiply),
   Bewegtes nur mit fertigen Mischfarben. Gezeichnet wird in Hundertstel-Feldern. */
import { hut } from '../huete.js';
import { FARBEN } from '../konfig.js';

const TAU = Math.PI * 2;
const TINTE = '#2A1C73', NACHT = '#1A1150', GELB = '#FFC629', KORALLE = '#FF5546', PAPIER = '#F7F0E1', ROSA = '#FFAFA3', PFLAUME = '#7B2A6B', ORANGE = '#F28A2E';
const zuf = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + 11.3) * 43758.5453; return v - Math.floor(v); };
const glatt = u => u * u * (3 - 2 * u);
/* Umrisse einmal bauen, immer wieder drucken. Erst beim ersten Zeichnen, damit das Modul auch ohne Browser lädt. */
const pfad = d => { let p; return () => p || (p = new Path2D(d)); };
const el = (c, x, y, a, b, w = 0) => { c.moveTo(x + a * Math.cos(w), y + a * Math.sin(w)); c.ellipse(x, y, a, b, w, 0, TAU); };
const ell = (c, x, y, a, b, farbe, w = 0) => { c.fillStyle = farbe; c.beginPath(); el(c, x, y, a, b, w); c.fill(); };

/* Rasterpunkte im 45-Grad-Netz, Teilung p; dichte: Zahl oder (u,v) → 0..1. frei = [x0,y0,x1,y1] wird ausgelassen.
   Zeilenweise gefüllt: ein Riesenpfad mit zehntausenden Kreisen wäre um ein Vielfaches langsamer. */
function raster(c, x, y, b, h, p, dichte, frei) {
  let n = 0; c.beginPath();
  for (let j = 0, yy = y + p / 4; yy < y + h; j++, yy += p / 2) for (let xx = x + (j % 2 ? p * .75 : p * .25); xx < x + b; xx += p) {
    if (frei && xx > frei[0] && xx < frei[2] && yy > frei[1] && yy < frei[3]) continue;
    const q = (typeof dichte === 'number' ? dichte : dichte((xx - x) / b, (yy - y) / h)) * p * .5;
    if (q > p * .03) { c.moveTo(xx + q, yy); c.arc(xx, yy, q, 0, TAU); if (++n % 300 === 0) { c.fill(); c.beginPath(); } }
  }
  c.fill();
}
/* Körnung: winzige Fehlstellen im Druck */
function koernung(c, x, y, b, h, n, farbe, g, saat) {
  c.fillStyle = farbe; c.beginPath();
  for (let i = 0; i < n; i++) c.rect(x + zuf(i, saat) * b, y + zuf(i, saat + 7.7) * h, g * (.6 + zuf(i, 3)), g * (.6 + zuf(i, 5)));
  c.fill();
}
/* Ein Druckgang: Farbe leicht versetzt, darüber die Tusche genau */
function druck(c, p, farbe, lw, v = 2) {
  c.fillStyle = farbe; c.translate(v, v * .8); c.fill(p); c.translate(-v, -v * .8);
  if (lw) { c.lineWidth = lw; c.strokeStyle = NACHT; c.stroke(p); }
}

/* Ruhender Teil der Karte, je Größe einmal gemalt */
const gruende = new Map();
function hintergrund(c, B, H, mal) {
  B = Math.ceil(B); H = Math.ceil(H); const k = B + 'x' + H; let g = gruende.get(k);
  if (!g) { if (gruende.size > 3) gruende.clear(); g = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(B, H) : Object.assign(document.createElement('canvas'), { width: B, height: H }); mal(g.getContext('2d')); gruende.set(k, g); }
  c.drawImage(g, 0, 0);
}

/* ---------- Käselaib ---------- */
const LAIB = pfad('M2 22 C2 -3 18 -13 50 -13 C82 -13 98 -3 98 22 L98 62 C98 87 82 97 50 97 C18 97 2 87 2 62 Z');
const LAIB_OBEN = pfad('M2 22 C2 -3 18 -13 50 -13 C82 -13 98 -3 98 22 C98 47 82 57 50 57 C18 57 2 47 2 22 Z');
const LAIB_KAESE = pfad('M9 21 C9 1 22 -7 50 -7 C78 -7 91 1 91 21 C91 41 78 49 50 49 C22 49 9 41 9 21 Z');
const LOECHER = [[[27, 12, 8], [58, 4, 5], [74, 21, 8], [44, 31, 9], [21, 30, 4], [66, 38, 4]], [[35, 7, 6], [70, 12, 9], [25, 26, 7], [54, 25, 5], [66, 36, 6], [42, 40, 4]], [[24, 15, 5], [50, 9, 8], [77, 26, 5], [34, 34, 8], [60, 32, 5]]];

function laib(c, x, y, s, z, schatten) {
  const fein = s >= 34, lw = Math.max(3.4, 130 / s);
  c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.lineJoin = 'round';
  if (schatten) ell(c, 58, 76, 50, 26, 'rgba(26,17,80,.4)');
  c.fillStyle = KORALLE; c.fill(LAIB());
  c.save(); c.clip(LAIB()); c.globalCompositeOperation = 'multiply';
  c.fillStyle = '#A493D6'; c.fillRect(0, -14, 100, 112);
  c.fillStyle = '#5A46A8'; raster(c, 0, 20, 100, 80, fein ? 9 : 14, (u, v) => .25 + u * .75 + v * .15);
  c.globalCompositeOperation = 'source-over'; c.restore();
  c.fillStyle = PAPIER; c.fill(LAIB_OBEN());
  druck(c, LAIB_OBEN(), ORANGE, 0, 1.4);
  c.save(); c.translate(1.5, 1); c.fillStyle = GELB; c.fill(LAIB_KAESE()); c.restore();
  c.save(); c.clip(LAIB_KAESE()); c.fillStyle = 'rgba(232,120,40,.55)'; raster(c, 0, -10, 100, 62, fein ? 8 : 12, (u, v) => Math.max(0, (u + v) * .62 - .35)); c.restore();
  const typ = z < .42 ? 0 : z < .7 ? 1 : 2;
  if (typ === 1) {                                    // ein Stück fehlt schon
    c.fillStyle = '#FFE08A'; c.beginPath(); c.moveTo(48, 17); c.lineTo(22, 53); c.lineTo(22, 93); c.lineTo(48, 58); c.fill();
    c.fillStyle = '#E98A2F'; c.beginPath(); c.moveTo(48, 17); c.lineTo(66, 56); c.lineTo(66, 96); c.lineTo(48, 58); c.fill();
    c.fillStyle = NACHT; c.beginPath(); c.moveTo(48, 58); c.lineTo(22, 93); c.quadraticCurveTo(44, 99, 66, 96); c.fill();
    c.fillStyle = '#B8562E'; c.beginPath(); el(c, 32, 58, 4, 6, .5); el(c, 40, 42, 3, 4, .5); el(c, 31, 76, 2.5, 3.5, .5); c.fill();
    c.strokeStyle = NACHT; c.lineWidth = 2.4; c.beginPath(); c.moveTo(22, 93); c.lineTo(22, 53); c.lineTo(48, 17); c.lineTo(66, 56); c.lineTo(66, 96); c.moveTo(48, 17); c.lineTo(48, 58); c.stroke();
  }
  const lo = LOECHER[(z * 97 | 0) % 3].filter(([lx, ly]) => typ !== 1 || Math.abs(lx - 46) > 6 + (ly - 14) * .75);
  if (typ !== 2) {
    c.fillStyle = PFLAUME; c.beginPath(); for (const [lx, ly, r] of lo) el(c, lx, ly, r, r * .72); c.fill();
    if (fein) { c.fillStyle = ORANGE; c.beginPath(); for (const [lx, ly, r] of lo) el(c, lx + r * .12, ly + r * .22, r * .72, r * .42); c.fill(); }
  } else {                                            // Reifestempel: Mondsichel im Zackenkranz
    c.fillStyle = PFLAUME; c.beginPath(); for (let i = 0; i < 14; i++) { const w = i / 14 * TAU; el(c, 50 + Math.cos(w) * 30, 21 + Math.sin(w) * 19, 2.6, 2.2); } c.fill();
    c.beginPath(); c.ellipse(49, 21, 17, 12.5, 0, 0, TAU); c.fill(); ell(c, 56, 18.5, 14, 10.4, GELB);
  }
  if (fein) {
    c.fillStyle = 'rgba(247,240,225,.75)'; c.beginPath(); c.moveTo(6, 40); c.quadraticCurveTo(12, 52, 24, 58); c.lineTo(24, 62); c.quadraticCurveTo(9, 55, 6, 44); c.fill();
    koernung(c, 4, 0, 92, 92, 26, 'rgba(247,240,225,.5)', 1.4, z * 50);
  }
  c.strokeStyle = NACHT; c.lineWidth = lw; c.stroke(LAIB());
  c.restore();
}

/* ---------- Mondgesteinskiste ---------- */
const STEINE = [
  ['M12 34 L9 14 L22 1 L38 6 L42 24 L36 38 Z', 'M22 1 L38 6 L42 24 L27 18 Z'],
  ['M58 36 L55 12 L70 -3 L87 6 L92 26 L86 40 Z', 'M70 -3 L87 6 L92 26 L72 17 Z'],
  ['M33 40 L34 15 L46 -8 L62 -2 L67 20 L62 42 Z', 'M46 -8 L62 -2 L67 20 L49 12 Z'],
].map(([a, b]) => [pfad(a), pfad(b)]);
const KISTE = pfad('M6 37 L94 37 L94 92 Q94 95 91 95 L9 95 Q6 95 6 92 Z');
const GURT = pfad('M42 95 L42 38 Q42 4 49 -7 L62 -3 Q57 8 57 38 L57 95 Z');

function kiste(c, s, z, teile = 7) {                  // in Hundertsteln, Ursprung linke obere Ecke
  const fein = s >= 34, lw = Math.max(3, 120 / s);
  c.lineJoin = 'round';
  if (teile & 1) {
    c.fillStyle = NACHT; c.beginPath(); c.moveTo(6, 38); c.lineTo(12, 17); c.lineTo(88, 17); c.lineTo(94, 38); c.fill();
    STEINE.forEach(([p, licht], i) => {
      if (z > .5) { c.save(); c.translate(100, 0); c.scale(-1, 1); }
      druck(c, p(), '#8C7DC6', lw * .8, 1); c.fillStyle = '#C3B9E2'; c.fill(licht());
      if (fein) ell(c, [25, 74, 52][i], [26, 28, 26][i], 3.6, 2.6, TINTE);
      if (z > .5) c.restore();
    });
  }
  if (teile & 2) {
    c.fillStyle = PAPIER; c.fill(KISTE());
    c.fillStyle = '#E9CFA0'; c.fillRect(8, 39, 86, 15.5); c.fillRect(8, 58, 86, 16); c.fillRect(8, 77.5, 86, 16.5);
    if (fein) { c.fillStyle = 'rgba(140,90,130,.5)'; raster(c, 7, 62, 87, 33, 8, (u, v) => v * .55 + u * .3 - .1); }
    c.strokeStyle = TINTE; c.lineWidth = 2.2; c.beginPath(); c.moveTo(7, 56.3); c.lineTo(93, 56.3); c.moveTo(7, 75.7); c.lineTo(93, 75.7); c.stroke();
    if (fein) { c.fillStyle = TINTE; c.beginPath(); for (const [nx, ny] of [[12, 47], [88, 47], [12, 66], [88, 66], [12, 85], [88, 85]]) el(c, nx, ny, 1.7, 1.7); c.fill(); }
    c.strokeStyle = NACHT; c.lineWidth = lw; c.stroke(KISTE());
  }
  if (teile & 4) {
    druck(c, GURT(), KORALLE, lw * .75, 1.4);
    c.fillStyle = PAPIER; c.strokeStyle = NACHT; c.lineWidth = lw * .75; c.beginPath(); c.roundRect(37.5, 57, 24, 17, 2); c.fill(); c.stroke();
    if (fein) { c.fillStyle = NACHT; c.fillRect(43, 62.5, 13, 6); }
  }
}

/* ---------- Kuh im Raumanzug ---------- */
const K = {
  stiefel: pfad('M-23 23 L-4 23 L-4 34 Q-4 37 -8 37 L-12 37 L-13.5 32 L-15 37 L-21 37 Q-26 37 -25 32 Z M23 23 L4 23 L4 34 Q4 37 8 37 L12 37 L13.5 32 L15 37 L21 37 Q26 37 25 32 Z'),
  stiefelS: pfad('M-9 22 L8 22 L9 28 Q17 28 16 34 Q16 37 13 37 L5 37 L4 33 L2 37 L-8 37 Q-11 37 -10 32 Z'),
  rumpf: pfad('M-21 -8 Q-31 8 -26 25 Q0 34 26 25 Q31 8 21 -8 Z'),
  rumpfS: pfad('M-15 -8 Q-24 10 -20 25 Q0 33 21 25 Q26 10 15 -8 Z'),
  euterV: pfad('M-22 -9 Q-41 -6 -39 9 Q-37 19 -26 18 L26 18 Q37 19 39 9 Q41 -6 22 -9 Z'),
  euterS: pfad('M-12 -9 Q-37 -12 -43 6 Q-45 17 -39 19 L-41 27 Q-37 32 -34 27 L-32 21 L-27 21 L-27 28 Q-23 32 -20 27 L-20 20 Q-12 18 -12 8 Z'),
  euterH: pfad('M-17 -8 Q-27 4 -22 16 L-23 24 Q-19 30 -15 25 L-14 20 L-7 21 L-8 28 Q-4 33 0 28 L0 21 L7 21 L8 28 Q12 33 15 27 L15 20 L22 16 Q27 4 17 -8 Q0 -13 -17 -8 Z'),
  kopf: pfad('M-17 -56 Q0 -64 17 -56 Q24 -46 17 -33 L13 -20 L-13 -20 L-17 -33 Q-24 -46 -17 -56 Z'),
  fleckL: pfad('M-17 -56 Q-10 -61 -5 -59 Q-2 -46 -6 -36 Q-11 -29 -17 -33 Q-24 -46 -17 -56 Z'),
  fleckR: pfad('M17 -56 Q12 -60 8 -59.5 Q3 -48 6 -40 Q12 -34 18 -36 Q23 -47 17 -56 Z'),
  ohren: pfad('M-16 -50 Q-27 -59 -37 -49 Q-34 -38 -18 -41 Z M16 -50 Q27 -59 37 -49 Q34 -38 18 -41 Z'),
  hoerner: pfad('M-15 -55 Q-24 -58 -22 -69 Q-13 -67 -7 -60 Z M15 -55 Q24 -58 22 -69 Q13 -67 7 -60 Z'),
  maul: pfad('M-22 -20 Q-23 -32 0 -32 Q23 -32 22 -20 Q20 -7 0 -7 Q-20 -7 -22 -20 Z'),
  kopfS: pfad('M-21 -50 Q-14 -63 4 -59 Q14 -55 17 -40 L20 -22 L2 -14 L-12 -22 Q-26 -36 -21 -50 Z'),
  fleckS: pfad('M-21 -50 Q-15 -61 -3 -60.5 Q7 -54 8 -44 Q5 -33 -5 -31 Q-14 -28 -18 -32 Q-24 -41 -21 -50 Z'),
  ohrS: pfad('M-10 -48 Q-23 -57 -33 -46 Q-28 -35 -12 -40 Z'),
  hornS: pfad('M-4 -59 Q-8 -68 2 -71 Q8 -66 6 -58 Z'),
  maulS: pfad('M10 -33 Q30 -37 34 -24 Q35 -10 18 -8 Q3 -7 2 -17 Q3 -29 10 -33 Z'),
  kopfH: pfad('M-18 -56 Q0 -63 18 -56 Q27 -42 19 -26 Q13 -15 0 -14 Q-13 -15 -19 -26 Q-27 -42 -18 -56 Z'),
  fleckH: pfad('M21 -40 Q22 -32 18 -25 Q13 -16 4 -14.5 Q0 -22 7 -27 Q6 -37 14 -39 Q18 -42 21 -40 Z M-15 -57.5 Q-7 -61 -3 -60 Q-3 -53 -9 -51 Q-14 -48 -19 -51 Z'),
  hoernerH: pfad('M-14 -53 Q-32 -52 -31 -66 Q-21 -62 -7 -61 Z M14 -53 Q32 -52 31 -66 Q21 -62 7 -61 Z'),
  wirbelH: pfad('M-3 -48 Q5 -52 7 -45 Q7 -38 0 -39 Q-4 -41 -1 -44'),
};

function kuh(c, s, f) {
  const { farbe, stimmung, t, z, blick } = f, fein = s >= 34, lw = Math.max(2.8, 118 / s), raus = stimmung === 'raus', jubel = stimmung === 'jubel', angst = stimmung === 'angst';
  const seite = blick === 2 || blick === 4, hinten = blick === 1, g = f.gang >= 0 && !raus ? f.gang * TAU : -1, sg = g < 0 ? 0 : Math.sin(g);
  const hell = farbe.hell, voll = farbe.voll, tief = farbe.dunkel, fleck = farbe.id === 'kreide' ? '#A9B4C9' : voll, fell = '#FFF7E8';
  const arm = (x0, y0, x1, y1) => {
    c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1);
    c.strokeStyle = NACHT; c.lineWidth = 11 + lw * 2; c.stroke(); c.strokeStyle = voll; c.lineWidth = 11; c.stroke();
    ell(c, x1 + (x1 - x0) * .14, y1 + (y1 - y0) * .14, 7, 7, NACHT); ell(c, x1 + (x1 - x0) * .14 - .6, y1 + (y1 - y0) * .14 - .6, 4.2, 4.2, tief);
  };
  c.lineJoin = 'round';
  // Papierblitzer: heller Saum, damit jede Farbe vom Mondstaub loskommt
  c.strokeStyle = PAPIER; c.lineWidth = lw + 5; c.beginPath(); el(c, 0, -37, 41, 35); c.stroke(); c.stroke(seite ? K.rumpfS() : K.rumpf());

  const schwung = sg * 7;
  if (seite) {
    druck(c, K.euterS(), ROSA, lw, 1);
    c.save(); c.translate(-7 + sg * 6, -Math.max(0, -sg) * 6); druck(c, K.stiefelS(), tief, lw, 0); c.restore();
    c.save(); c.translate(6 - sg * 6, -Math.max(0, sg) * 6); druck(c, K.stiefelS(), tief, lw, 0); c.restore();
    druck(c, K.rumpfS(), voll, lw);
  } else {
    if (!hinten) druck(c, K.euterV(), ROSA, lw, 1);
    c.save(); c.translate(0, 0); if (sg) c.rotate(sg * .07); druck(c, K.stiefel(), tief, lw, 0); c.restore();
    if (!jubel && !raus) { arm(-24, 1, -31 - (angst ? -6 : 0), 13 + schwung * .6 - (angst ? 12 : 0)); if (f.winkt) arm(24, 0, 43 + Math.sin(t * 7) * 3, -14); else arm(24, 1, 31 - (angst ? 6 : 0), 13 - schwung * .6 - (angst ? 12 : 0)); }
    druck(c, K.rumpf(), voll, lw);
    if (hinten) druck(c, K.euterH(), ROSA, lw, 1);
  }
  if (fein && !hinten) { c.fillStyle = tief; c.globalAlpha = .5; raster(c, seite ? -16 : -21, 8, seite ? 38 : 44, 18, 6.5, (u, v) => u * .5 + v * .4 - .2); c.globalAlpha = 1; }

  // Kuppel, hinteres Glas
  ell(c, 0, -37, 41, 35, hell); c.globalAlpha = .45; if (hinten) ell(c, 0, -37, 41, 35, PAPIER); else ell(c, 3, -33, 35, 29, farbe.id === 'kreide' ? '#C5CFE2' : voll); c.globalAlpha = 1;
  const nick = angst ? 0 : Math.sin(t * 3 + z * 9) * 1.2;
  c.save(); c.translate(0, nick);
  if (seite) {
    druck(c, K.hornS(), GELB, lw * .8, .8); druck(c, K.kopfS(), fell, lw, .6); c.fillStyle = fleck; c.fill(K.fleckS());
    druck(c, K.ohrS(), fleck, lw * .8, .8); druck(c, K.maulS(), ROSA, lw, .8);
    c.fillStyle = PFLAUME; c.beginPath(); el(c, 27, -26, 2.6, 3.4, .3); c.fill();
  } else {
    druck(c, hinten ? K.hoernerH() : K.hoerner(), GELB, lw * .8, .8);
    c.save(); if (hinten) c.translate(0, 9); else if (angst) c.translate(0, 5); druck(c, K.ohren(), fleck, lw * .8, .8); c.restore();
    druck(c, hinten ? K.kopfH() : K.kopf(), hinten ? fleck : fell, lw, .6);
    if (hinten) { c.fillStyle = fell; c.fill(K.fleckH()); if (fein) { c.strokeStyle = tief; c.lineWidth = 2.2; c.stroke(K.wirbelH()); } } else { c.fillStyle = fleck; c.fill(K.fleckL()); c.fill(K.fleckR()); druck(c, K.maul(), ROSA, lw, .8); c.fillStyle = PFLAUME; c.beginPath(); el(c, -9, -23, 3, 3.8, .25); el(c, 9, -23, 3, 3.8, -.25); c.fill(); }
  }
  if (!hinten) augen(c, f, seite, lw, fein);
  c.restore();

  // Halsring, Glocke
  c.strokeStyle = NACHT; c.lineWidth = 5 + lw * 1.4; c.beginPath(); c.moveTo(-23, -6); c.quadraticCurveTo(0, 3, 23, -6); c.stroke(); c.strokeStyle = hinten ? hell : PAPIER; c.lineWidth = 5; c.stroke();
  if (!hinten) { c.fillStyle = GELB; c.strokeStyle = NACHT; c.lineWidth = lw * .8; c.beginPath(); const gx = (seite ? 9 : 0) + sg * 2; c.moveTo(gx - 4, 0); c.lineTo(gx + 4, 0); c.lineTo(gx + 7, 11); c.lineTo(gx - 7, 11); c.closePath(); c.fill(); c.stroke(); }
  // Kuppel, vorderes Glas
  c.strokeStyle = NACHT; c.lineWidth = lw; c.beginPath(); c.ellipse(0, -37, 41, 35, 0, TAU * .43, TAU * 1.07); c.stroke();
  c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, -37, 34, 28.5, 0, TAU * .53, TAU * .64); c.stroke();
  if (fein) { c.lineWidth = 2.6; c.beginPath(); c.ellipse(0, -37, 35, 29, 0, TAU * .03, TAU * .1); c.stroke(); }

  if (seite) { const h = jubel ? [33, -10 + Math.sin(t * 14) * 4] : raus ? [18, -4] : angst ? [12, -2] : [6 + sg * 9, 14]; arm(2, 4, h[0], h[1]); }
  else if (jubel || raus) { const a = jubel ? Math.sin(t * 14) * 4 : 0; arm(-23, 0, -40, (jubel ? -20 : -2) + a); arm(23, 0, 40, (jubel ? -20 : 6) - a); }
}
function augen(c, f, seite, lw, fein) {
  const { stimmung, t, z } = f, xs = seite ? [5] : [-10.5, 10.5], y = -44;
  c.lineCap = 'round'; c.strokeStyle = NACHT;
  if (stimmung === 'jubel') { c.lineWidth = Math.max(3.4, lw); c.beginPath(); for (const x of xs) { c.moveTo(x - 5, y + 2); c.quadraticCurveTo(x, y - 7, x + 5, y + 2); } c.stroke(); mund(c, seite, 5); return; }
  if (stimmung === 'raus') { c.lineWidth = Math.max(3, lw * .9); c.fillStyle = '#fff'; c.beginPath(); for (const x of xs) el(c, x, y, 7, 7); c.fill(); c.beginPath(); for (const x of xs) { c.moveTo(x - 4, y - 4); c.lineTo(x + 4, y + 4); c.moveTo(x + 4, y - 4); c.lineTo(x - 4, y + 4); } c.stroke(); mund(c, seite, 6); return; }
  const angst = stimmung === 'angst', zu = !angst && (t * .37 + z * 5) % 1 < .035, r = angst ? 9 : 6.4;
  if (zu) { c.lineWidth = Math.max(3, lw * .9); c.beginPath(); for (const x of xs) { c.moveTo(x - 5, y); c.lineTo(x + 5, y); } c.stroke(); return; }
  c.fillStyle = '#fff'; c.beginPath(); for (const x of xs) el(c, x, y, r, r * 1.12); c.fill(); if (angst || fein) { c.lineWidth = lw * .6; c.stroke(); }
  c.fillStyle = NACHT; c.beginPath(); for (const x of xs) el(c, x + (seite ? 2.4 : 0), y + (angst ? 0 : 1.2), angst ? 2.8 : 4.2, angst ? 2.8 : 5); c.fill();
  if (angst) mund(c, seite, 3.4); else if (fein) { c.lineWidth = 2; c.beginPath(); if (seite) { c.moveTo(12, -13); c.quadraticCurveTo(20, -10, 28, -14); } else { c.moveTo(-8, -14); c.quadraticCurveTo(0, -9.5, 8, -14); } c.stroke(); }
}
function mund(c, seite, h) { c.fillStyle = PFLAUME; c.beginPath(); el(c, seite ? 21 : 0, -13, seite ? 5 : 7, h); c.fill(); }

/* ---------- Milch ---------- */
/* Strahlkreuz als ein Umriss: Arme mit stehender Welle, die an der Feldkante null wird, damit Nachbarn nahtlos anschließen */
function kreuz(c, s, form, w, kern, t, ph, ueber) {
  const kante = .5 * s + ueber, N = 16;
  c.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, r = kern * s * (1 + .075 * Math.sin(a * 8 + ph + t * 7) + .04 * Math.sin(a * 3 - t * 11)); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  c.closePath();
  for (let r = 0; r < 4; r++) if (form >> r & 1) {
    const dx = [0, 1, 0, -1][r], dy = [-1, 0, 1, 0][r], P = (l, q) => c.lineTo(dx * l - dy * q, dy * l + dx * q);
    const q = (i, v) => w * s * (1 + (.13 + .11 * Math.sin(t * 13 + r * 2 + v * 3 + ph)) * (1 - Math.cos(i / N * TAU * 2)) * .5 - .05 * Math.sin(i / N * Math.PI));
    c.moveTo(0, 0); for (let i = 0; i <= N; i++) P(i / N * kante, -q(i, 0)); for (let i = N; i >= 0; i--) P(i / N * kante, q(i, 1)); c.closePath();
  }
}

const KANNE = pfad('M-25 6 Q-26 -7 -13 -13 L-12 -24 L-19 -31 Q-19 -34 0 -34 Q19 -34 19 -31 L12 -24 L13 -13 Q26 -7 25 6 L25 30 Q24 36 0 36 Q-24 36 -25 30 Z');
const DECKEL = pfad('M-16 -34 Q-17 -41 -8 -43 L-6 -48 Q0 -51 6 -48 L8 -43 Q17 -41 16 -34 Q0 -29 -16 -34 Z');

/* ---------- Umgebung ---------- */
function rakete(c, x, y, h) {                          // steht mit den Düsen auf (x,y), h hoch
  c.save(); c.translate(x, y); c.scale(h / 200, h / 200); c.lineJoin = c.lineCap = 'round'; const lw = 4;
  ell(c, 14, 2, 74, 13, 'rgba(20,12,70,.55)');
  c.strokeStyle = NACHT; c.lineWidth = 11; c.beginPath(); for (const i of [-1, 0, 1]) { c.moveTo(i * 17, -44); c.quadraticCurveTo(i * 30, -26, i * 24, -14); } c.stroke();
  c.strokeStyle = '#8C7DC6'; c.lineWidth = 5; c.stroke();
  for (const i of [-1, 0, 1]) { const p = new Path2D(`M${i * 24 - 7} -22 L${i * 24 + 7} -22 L${i * 24 + 9} 0 L${i * 24 - 9} 0 Z`); druck(c, p, i ? GELB : ORANGE, lw, 2); }
  druck(c, new Path2D('M-30 -92 L-64 -44 L-62 -8 L-54 -8 L-50 -34 L-26 -48 Z M30 -92 L64 -44 L62 -8 L54 -8 L50 -34 L26 -48 Z'), KORALLE, lw, 3);
  const rumpf = new Path2D('M-33 -46 Q-38 -110 -30 -142 Q-26 -154 -15 -158 L-15 -170 L15 -170 L15 -158 Q26 -154 30 -142 Q38 -110 33 -46 Z');
  c.fillStyle = PAPIER; c.fill(rumpf); c.save(); c.clip(rumpf); c.fillStyle = '#A493D6'; raster(c, -40, -172, 80, 130, 7, u => u * 1.15 - .25); c.fillStyle = GELB; c.fillRect(-40, -74, 80, 13); c.fillStyle = KORALLE; c.fillRect(-40, -148, 80, 9); c.restore();
  c.strokeStyle = NACHT; c.lineWidth = lw; c.stroke(rumpf);
  druck(c, new Path2D('M-21 -170 Q-21 -196 0 -200 Q21 -196 21 -170 Z'), KORALLE, lw, 3);
  ell(c, 0, -108, 19, 19, NACHT); ell(c, 1, -107, 14.5, 14.5, GELB);
  c.fillStyle = NACHT; c.beginPath(); c.moveTo(-6, -111); c.quadraticCurveTo(-14, -112, -11, -120); c.quadraticCurveTo(-7, -115, 0, -114); c.quadraticCurveTo(7, -115, 11, -120); c.quadraticCurveTo(14, -112, 6, -111); c.lineTo(7, -99); c.quadraticCurveTo(0, -93, -7, -99); c.fill();
  c.restore();
}
const LAND = pfad('M-88 -46 Q-60 -86 -22 -88 Q-4 -80 -16 -64 Q-2 -56 -18 -42 Q-34 -40 -36 -24 Q-54 -18 -52 -2 Q-74 -4 -84 -20 Z M-34 8 Q-16 0 -6 14 Q8 22 -2 40 Q-14 62 -20 84 Q-34 70 -34 46 Q-46 26 -34 8 Z M22 -74 Q52 -80 72 -58 Q92 -34 88 -14 Q70 -20 62 -6 Q74 14 58 38 Q44 60 34 36 Q32 20 16 14 Q8 -4 24 -20 Q12 -34 28 -46 Q14 -60 22 -74 Z M52 62 Q70 52 72 66 Q58 82 46 78 Z');
const WOLKEN = pfad('M-70 -30 Q-40 -46 -10 -32 Q20 -44 44 -30 Q20 -22 -8 -24 Q-40 -16 -70 -30 Z M-20 26 Q14 14 40 24 Q66 16 84 28 Q50 38 24 34 Q0 38 -20 26 Z M-60 60 Q-30 50 0 60 Q-30 70 -60 60 Z');
function erde(c, x, y, r) {
  c.save(); c.translate(x, y); c.scale(r / 100, r / 100);
  ell(c, 0, 0, 100, 100, '#7C93F5'); c.save(); c.clip(); c.translate(3, 2.5); c.fillStyle = GELB; c.fill(LAND()); c.translate(-3, -2.5);
  c.fillStyle = PAPIER; c.fill(WOLKEN()); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#4A35A8'; raster(c, -100, -100, 200, 200, Math.max(9, 600 / r), (u, v) => (u * .85 + v * .75) - .55); c.restore();
  c.strokeStyle = PAPIER; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 103, TAU * .42, TAU * .78); c.stroke(); c.restore();
}
function kleinkaese(c, x, y, b, h, k, z) {            // Laib von vorn im Regal, Unterkante y
  const r = h * .3, form = () => { c.beginPath(); c.roundRect(x, y - h, b, h, r); }, art = k % 4;
  c.fillStyle = [KORALLE, GELB, ORANGE, GELB][art]; form(); c.fill(); c.save(); c.clip();
  c.fillStyle = [PFLAUME, ORANGE, '#B8423F', ORANGE][art]; raster(c, x, y - h, b, h, h * .17, (u, v) => u * .55 + v * .85 - .35);
  if (art === 0) { c.fillStyle = PAPIER; c.fillRect(x + b * .34, y - h, b * .32, h * .62); c.fillStyle = TINTE; c.beginPath(); el(c, x + b * .5, y - h * .66, h * .13, h * .13); c.fill(); }
  else if (art === 2) { c.strokeStyle = PAPIER; c.lineWidth = h * .07; c.beginPath(); c.moveTo(x, y - h * .5); c.lineTo(x + b, y - h * .5); c.moveTo(x + b * .5, y); c.lineTo(x + b * .5, y - h); c.stroke(); }
  else { c.fillStyle = PFLAUME; c.beginPath(); for (let i = 0; i < 4; i++) el(c, x + b * (.18 + i * .21), y - h * (.3 + zuf(i, z * 9 + k) * .45), h * (.05 + zuf(k, i) * .07), h * (.05 + zuf(k, i) * .06)); c.fill(); }
  c.restore(); c.strokeStyle = NACHT; form(); c.stroke();
}
function regal(c, x, y, b, h, s, n, saat) {
  c.save(); c.lineJoin = 'round'; const lw = s * .045, fh = h / n;
  c.fillStyle = 'rgba(20,12,70,.5)'; c.fillRect(x + s * .15, y + s * .15, b, h);
  c.fillStyle = '#2B1D78'; c.fillRect(x, y, b, h); c.fillStyle = NACHT; raster(c, x, y, b, h, s * .13, .7);
  for (let j = 0; j < n; j++) {
    const yy = y + (j + 1) * fh - s * .12; let xx = x + s * .14, i = 0; c.lineWidth = lw * .8;
    while (xx < x + b - s * .5) { const q = zuf(i++, saat + j * 3.1), kb = Math.min(s * (.6 + q * .5), x + b - s * .12 - xx); if (q < .9) kleinkaese(c, xx, yy, kb, fh * (.46 + zuf(i, saat + j) * .24), (q * 91) | 0, q); xx += kb + s * .07; }
    c.fillStyle = '#8C7DC6'; c.fillRect(x - s * .04, yy, b + s * .08, s * .13); c.strokeStyle = NACHT; c.lineWidth = lw * .8; c.strokeRect(x - s * .04, yy, b + s * .08, s * .13);
  }
  c.fillStyle = '#6A59B4'; c.fillRect(x - s * .08, y - s * .06, s * .15, h + s * .2); c.fillRect(x + b - s * .07, y - s * .06, s * .15, h + s * .2); c.lineWidth = lw * .8; c.strokeRect(x - s * .08, y - s * .06, s * .15, h + s * .2); c.strokeRect(x + b - s * .07, y - s * .06, s * .15, h + s * .2);
  c.restore();
}
function krater(c, x, y, a, b, dunkel, hell) { ell(c, x + a * .06, y + b * .14, a, b, hell); ell(c, x, y, a, b, dunkel); }
function stern(c, x, y, r) { c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); }

export default {
  id: 'mond', schrift: '#2A1C73',
  farben: { boden: '#BBB1D1', boden2: '#B1A6CA', rand: '#3A2A8C', rand2: '#1A1150', akzent: KORALLE, licht: PAPIER, tief: NACHT },
  flammenfarben: ['#FFFDF5', GELB, KORALLE],

  boden(c, x, y, s, gx, gy, z) {
    const fein = s >= 34; c.save(); c.beginPath(); c.rect(x, y, s + .6, s + .6); c.clip();
    c.fillStyle = (gx + gy) % 2 ? '#BFB5D4' : '#B6ABCE'; c.fillRect(x, y, s + 1, s + 1);
    c.fillStyle = 'rgba(122,104,176,.17)'; raster(c, x, y, s, s, s / (fein ? 8 : 5), (gx + gy) % 2 ? .42 : .55);
    const k = zuf(gx * 3 + 1, gy * 5 + 2);
    if (k < .3) { const a = s * (.16 + zuf(gx, gy) * .14), kx = x + s * (.34 + z * .32), ky = y + s * (.38 + k); krater(c, kx, ky, a, a * .62, '#A89CC2', '#D3CAE3'); if (fein) krater(c, kx + a * 1.25, ky - a * .7, a * .26, a * .17, '#A89CC2', '#D3CAE3'); }
    else if (fein && k < .6) { c.fillStyle = '#9F92BC'; c.beginPath(); for (let i = 0; i < 3; i++) el(c, x + s * (.15 + zuf(gx + i, gy) * .7), y + s * (.15 + zuf(gy + i, gx) * .7), s * .018, s * .013); c.fill(); }
    if (fein) koernung(c, x, y, s, s, 9, 'rgba(247,240,225,.4)', s * .013, gx * 13 + gy);
    c.restore();
  },
  fest(c, x, y, s, gx, gy, z) { laib(c, x, y, s, z); },
  weich(c, x, y, s, gx, gy, z) {
    c.save(); c.translate(x, y); c.scale(s / 100, s / 100);
    kiste(c, s, z); c.restore();
  },
  zerfall(c, x, y, s, u, z) {
    const w = glatt(Math.min(1, u * 1.15)); c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.globalAlpha = u < .55 ? 1 : Math.max(0, (1 - u) / .45); c.lineJoin = 'round'; const lw = Math.max(2.4, 100 / s);
    STEINE.forEach(([p, licht], i) => { const mx = [25, 74, 50][i]; c.save(); c.translate(mx + (i - .6 + (i === 2 ? -1.2 : 0)) * 30 * w * (i ? 1 : 1.4), 20 - w * [46, 38, 70][i]); c.rotate((i - 1 + z) * w * 1.6); c.scale(1 - w * .35, 1 - w * .35); c.translate(-mx, -20); druck(c, p(), '#8C7DC6', lw, 1); c.fillStyle = '#C3B9E2'; c.fill(licht()); c.restore(); });
    for (let j = 0; j < 3; j++) for (const l of [-1, 1]) {
      c.save(); c.translate(50 + l * (22 + w * (30 + j * 8)), 47 + j * 19 + w * (j - 1) * 26 - Math.sin(w * Math.PI) * 14); c.rotate(l * w * (1.1 + j * .5 + z)); c.fillStyle = '#E9CFA0'; c.strokeStyle = NACHT; c.lineWidth = lw; c.fillRect(-22, -8, 44, 16); c.strokeRect(-22, -8, 44, 16); c.restore();
    }
    const gx = 50 + (z - .5) * 60 * w; c.lineCap = 'round'; c.beginPath(); c.moveTo(gx, 92 - w * 24); c.bezierCurveTo(gx + 44 * w, 70, gx - 40 * w, 40 - w * 20, gx + 4 + 30 * w, -w * 34);
    c.strokeStyle = NACHT; c.lineWidth = 12 + lw * 1.6; c.stroke(); c.strokeStyle = KORALLE; c.lineWidth = 12 - w * 3; c.stroke();
    c.fillStyle = PAPIER; c.beginPath(); for (let i = 0; i < 8; i++) { const a = zuf(i, z * 9) * TAU, r = 20 + w * (34 + zuf(i, 4) * 26); el(c, 50 + Math.cos(a) * r, 50 + Math.sin(a) * r * .8, 4 * (1 - w * .6), 4 * (1 - w * .6)); } c.fill();
    c.restore();
  },
  extra() {},

  rand(c, x0, y0, w, h, s) {
    const X = f => x0 + f * s, Y = f => y0 + f * s, m = 9, n = 13, B = w + m * 2, H = h + n * 2, frei = [X(-1), Y(-1), X(w + 1), Y(h + 1)];
    // Himmel
    c.fillStyle = '#2A1C82'; c.fillRect(X(-m), Y(-n), B * s, H * s);
    c.fillStyle = NACHT; raster(c, X(-m), Y(-n), B * s, H * s, s * .2, (u, v) => .3 + Math.hypot(u - .5, (v - .45) * 1.15) * 1.3, frei);
    c.fillStyle = PAPIER; c.beginPath(); for (let i = 0; i < 380; i++) { const r = s * (.012 + zuf(i, 2) ** 4 * .035); el(c, X(-m + zuf(i, 1) * B), Y(-n + zuf(i, 8) * H), r, r); } c.fill();
    for (const [v, f] of [[.025, KORALLE], [0, GELB]]) { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 38; i++) stern(c, X(-m + zuf(i, 21) * B + v), Y(-n + zuf(i, 28) * H + v), s * (.12 + zuf(i, 4) * .16)); c.fill(); }
    erde(c, X(w + 3.7), Y(1.1), s * 1.75);
    // Mondkugel, deren Horizont hinter der Arena vorbeiläuft
    const dx = w / 2 + 4.6, dy = h * .52 + 1.9, R = (dx * dx + dy * dy) / (2 * dy), mx = X(w / 2), my = Y(-1.9 + R);
    c.save(); c.beginPath(); el(c, mx, my, R * s, R * s); c.clip();
    c.fillStyle = '#8F82B8'; c.fillRect(X(-m), Y(-3), B * s, (h + n + 3) * s);
    for (let i = 0; i < 64; i++) { const a = s * (.16 + zuf(i, 41) ** 2 * .8), kx = X(-m + zuf(i, 31) * B), ky = Y(-1.2 + zuf(i, 37) * (h + n)); krater(c, kx, ky, a, a * .5, '#5F4FA0', '#CFC6E2'); ell(c, kx + a * .1, ky + a * .1, a * .8, a * .36, '#7364AD'); }
    c.fillStyle = '#4C3B93'; raster(c, X(-m), Y(-3), B * s, (h + n + 3) * s, s * .18, (u, v) => .12 + v * .8 + Math.abs(u - .5) * .4, frei);
    c.fillStyle = NACHT; raster(c, X(-m), Y(h + 1), B * s, (n - 1) * s, s * .18, (u, v) => v * 1.75 - .25);
    c.restore();
    c.strokeStyle = PAPIER; c.lineWidth = s * .05; c.beginPath(); c.arc(mx, my, R * s, 0, TAU); c.stroke();
    // Rechts Reifungsregal, links die Melkrakete, unten und oben noch mehr Käse
    regal(c, X(w + 1.7), Y(h * .48), s * 2.9, s * (h * .52 + .4), s, 4, 5); regal(c, X(-7.6), Y(h * .55), s * 1.9, s * (h * .45), s, 3, 9);
    rakete(c, X(-3.3), Y(h * .86), s * Math.min(6.2, h * .66));
    regal(c, X(w * .5 - 4.6), Y(h + 2.7), s * 9.2, s * 2.7, s, 2, 13);
    this.himmelskaese(c, X(w * .24), Y(-4.6), s);
    // Steg rund um die Arena: Reifebretter
    c.fillStyle = 'rgba(20,12,70,.55)'; c.beginPath(); c.roundRect(X(-1.12), Y(-1.05), (w + 2.5) * s, (h + 2.45) * s, s * .3); c.fill();
    c.fillStyle = '#43319B'; c.beginPath(); c.roundRect(X(-1.2), Y(-1.2), (w + 2.4) * s, (h + 2.4) * s, s * .28); c.fill();
    c.save(); c.clip(); c.fillStyle = '#33237F'; raster(c, X(-1.2), Y(-1.2), (w + 2.4) * s, (h + 2.4) * s, s * .125, .62, [X(0), Y(0), X(w), Y(h)]);
    c.strokeStyle = '#241663'; c.lineWidth = s * .045; c.beginPath();
    for (let i = 0; i <= w; i++) for (const yy of [-1.2, h]) { c.moveTo(X(i), Y(yy)); c.lineTo(X(i), Y(yy + 1.2)); }
    for (let i = 0; i <= h; i++) for (const xx of [-1.2, w]) { c.moveTo(X(xx), Y(i)); c.lineTo(X(xx + 1.2), Y(i)); }
    c.stroke();
    c.fillStyle = '#9486CF'; c.beginPath(); for (let i = 0; i < w; i++) for (const yy of [-.92, h + .92]) { el(c, X(i + .14), Y(yy), s * .035, s * .035); el(c, X(i + .86), Y(yy), s * .035, s * .035); } for (let i = 0; i < h; i++) for (const xx of [-.92, w + .92]) { el(c, X(xx), Y(i + .14), s * .035, s * .035); el(c, X(xx), Y(i + .86), s * .035, s * .035); } c.fill();
    koernung(c, X(-1.2), Y(-1.2), (w + 2.4) * s, (h + 2.4) * s, (w + h) * 22, 'rgba(247,240,225,.18)', s * .02, 77); c.restore();
    for (const yy of [-.55, h + .6]) {                 // Farbkontrollstreifen und Passkreuze der Druckerei
      [KORALLE, GELB, '#8C7DC6', PAPIER].forEach((f, i) => ell(c, X(w / 2 + (i - 1.5) * .3), Y(yy), s * .1, s * .1, f)); c.strokeStyle = '#9486CF'; c.lineWidth = s * .03;
      for (const l of [-1, 1]) { const px = X(w / 2 + l * 1.1), py = Y(yy); c.beginPath(); c.moveTo(px - s * .2, py); c.lineTo(px + s * .2, py); c.moveTo(px, py - s * .2); c.lineTo(px, py + s * .2); c.moveTo(px + s * .11, py); c.arc(px, py, s * .11, 0, TAU); c.stroke(); }
    }
    for (const [ex, ey, z] of [[-1.13, -1.12, .1], [w + .13, -1.12, .8], [-1.13, h + .16, .85], [w + .13, h + .16, .2]]) laib(c, X(ex), Y(ey), s, z, true);
    // Lichtkante und Schatten zur Arena hin
    c.strokeStyle = NACHT; c.lineWidth = s * .16; c.strokeRect(X(-.04), Y(-.04), (w + .08) * s, (h + .08) * s); c.strokeStyle = GELB; c.lineWidth = s * .055; c.strokeRect(X(-.07), Y(-.07), (w + .14) * s, (h + .14) * s);
  },
  himmelskaese(c, x, y, s) {                           // Reifesatellit
    c.save(); c.translate(x, y); c.rotate(-.35); c.strokeStyle = NACHT; c.lineWidth = s * .05;
    for (const l of [-1, 1]) { c.fillStyle = '#6F7FEA'; c.fillRect(l * s * 1.15 - s * .5, -s * .25, s, s * .5); c.strokeRect(l * s * 1.15 - s * .5, -s * .25, s, s * .5); c.beginPath(); c.moveTo(l * s * 1.15, -s * .25); c.lineTo(l * s * 1.15, s * .25); c.moveTo(l * s * .65, 0); c.lineTo(l * s * .4, 0); c.stroke(); }
    laib(c, -s * .5, -s * .45, s, .1); c.restore();
  },

  bombe(c, cx, cy, s, t, u) {
    const fein = s >= 34, lw = Math.max(3, 122 / s), hz = u < .5 ? 6 : u < .8 ? 11 : 21, puls = Math.sin(t * hz), heiss = Math.max(0, (u - .35) / .65), blitz = u > .72 && puls > .25;
    c.save(); c.translate(cx, cy); c.scale(s / 100, s / 100); ell(c, 3, 34, 31, 9, 'rgba(26,17,80,.4)');
    const g = 1 + (.03 + heiss * .05) * puls; c.translate(0, 34); c.scale(1.06 * g, 1.06 * (2 - g)); c.translate(0, -34); if (u > .6) c.rotate(Math.sin(t * 41) * .05 * heiss);
    c.lineJoin = c.lineCap = 'round'; c.strokeStyle = PAPIER; c.lineWidth = lw + 5; c.stroke(KANNE());
    c.strokeStyle = NACHT; c.lineWidth = 9; c.beginPath(); c.moveTo(-13, -19); c.bezierCurveTo(-31, -23, -35, -8, -25, 3); c.moveTo(13, -19); c.bezierCurveTo(31, -23, 35, -8, 25, 3); c.stroke(); c.strokeStyle = '#A99CE6'; c.lineWidth = 3.4; c.stroke();
    druck(c, KANNE(), blitz ? KORALLE : '#4B3AAE', lw, 0);
    c.fillStyle = blitz ? GELB : KORALLE; const hh = 8 + heiss * 32; if (fein) raster(c, -22.5, 34 - hh, 45, hh, 6.4, (a, b) => b * 1.1 - .05); else { c.globalAlpha = heiss; c.fillRect(-22, 34 - hh, 44, hh - 4); c.globalAlpha = 1; }
    c.strokeStyle = blitz ? '#fff' : '#A99CE6'; c.lineWidth = 5; c.beginPath(); c.moveTo(-17, 3); c.lineTo(-17, 21); c.stroke();
    if (fein) { c.strokeStyle = NACHT; c.lineWidth = 2; c.beginPath(); c.moveTo(-25, 5); c.quadraticCurveTo(0, 11, 25, 5); c.moveTo(-12, -14); c.quadraticCurveTo(0, -11, 12, -14); c.stroke(); }
    // überkochende Milch
    const hub = 3 + u * 9 + Math.abs(puls) * (2 + heiss * 5), schaum = .55 + u * .6;
    c.beginPath(); for (let i = 0; i < 5; i++) { const r = (6.5 + 2 * Math.sin(t * 7 + i * 2)) * schaum; el(c, (i - 2) * 7.6, -32 - (i % 2) * 3, r, r); }
    if (u > .22) for (let i = 0; i < 3; i++) { const l = Math.max(0, Math.min(1, (u - .22 - i * .13) / .4)) * [44, 26, 52][i], xx = [-15, 1, 15][i]; if (l > 2) { c.moveTo(xx - 4.5, -32); c.lineTo(xx + 4.5, -32); c.lineTo(xx + 4, -30 + l); c.arc(xx, -30 + l, 4.4, 0, Math.PI); c.closePath(); } }
    c.strokeStyle = NACHT; c.lineWidth = lw * 1.5; c.stroke(); c.fillStyle = '#FFFDF5'; c.fill();
    c.save(); c.translate(0, -hub); c.rotate(Math.sin(t * hz * .9) * .13); druck(c, DECKEL(), GELB, lw, 1); c.restore();
    if (heiss > .1 && fein) { c.fillStyle = '#FFFDF5'; c.beginPath(); for (let i = 0; i < 4; i++) { const q = (t * 1.7 + i * .27) % 1; el(c, (i - 1.5) * 13 * (1 + q), -34 - Math.sin(q * Math.PI) * 20, 3 * (1 - q * .6), 3 * (1 - q * .6)); } c.fill(); }
    c.restore();
  },

  flamme(c, cx, cy, s, form, u, t) {
    const e = u < .12 ? .55 + u / .12 * .45 : u > .55 ? Math.max(.12, 1 - (u - .55) / .45 * .9) : 1, arme = (form & 1) + (form >> 1 & 1) + (form >> 2 & 1) + (form >> 3 & 1), kreuzung = arme > 2 || arme === 2 && form !== 5 && form !== 10, ph = 1.7;
    c.save(); c.translate(cx, cy); if (u > .85) c.globalAlpha = (1 - u) / .15;
    const k = kreuzung ? 1.02 : arme === 1 ? 1 : .85;
    c.fillStyle = TINTE; kreuz(c, s, form, .425 * e, .455 * e * k, t, ph, 0); c.fill();
    c.fillStyle = KORALLE; kreuz(c, s, form, .39 * e, .42 * e * k, t, ph, 0); c.fill();
    c.fillStyle = GELB; kreuz(c, s, form, .29 * e, .32 * e * k, t, ph + .7, .4); c.fill();
    c.fillStyle = '#FFFDF5'; kreuz(c, s, form, .18 * e, .23 * e * k, t, ph + 1.4, .8); c.fill();
    if (s >= 34 && e > .4) {                           // Milchtropfen und Rasterpunkte in den Armen
      c.beginPath(); for (let r = 0; r < 4; r++) if (form >> r & 1) for (let i = 0; i < 4; i++) { const l = ((i + .5) / 4 * .5 + .02) * s, q = (i % 2 ? 1 : -1) * .245 * s * e, g = s * .03; const a = [0, 1, 0, -1][r], b = [-1, 0, 1, 0][r]; el(c, a * l - b * q, b * l + a * q, g, g); } c.fill();
      c.fillStyle = KORALLE; c.beginPath(); for (let r = 0; r < 4; r++) if (form >> r & 1) for (let i = 1; i < 4; i++) { const l = i / 4 * .5 * s, q = (i % 2 ? -1 : 1) * .235 * s * e, g = s * .022; const a = [0, 1, 0, -1][r], b = [-1, 0, 1, 0][r]; el(c, a * l - b * q, b * l + a * q, g, g); } c.fill();
      if (arme === 1 || kreuzung) { c.fillStyle = '#FFFDF5'; c.strokeStyle = KORALLE; c.lineWidth = s * .03; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .4, r = s * (.36 + u * .16) * k; el(c, Math.cos(a) * r, Math.sin(a) * r, s * .04, s * .04); } c.stroke(); c.fill(); }
    }
    c.restore();
  },

  figur(c, cx, cy, s, f) {
    const { t, z, stimmung, u } = f, spiegel = f.blick === 4; let hoch = 3 + 2 * Math.sin(t * 2.3 + z * 9), dreh = 0, gr = 1, dx = 0;
    c.save(); c.translate(cx, cy); c.scale(s / 100, s / 100);
    if (stimmung === 'raus') {                         // trudelt schwerelos davon
      const w = glatt(u); hoch = w * 118; dx = Math.sin(u * 5 + z * 6) * 22 * u; dreh = (z > .5 ? 1 : -1) * w * 8; gr = 1 - w * .6; if (u > .75) c.globalAlpha = (1 - u) / .25;
      c.fillStyle = '#FFFDF5'; c.strokeStyle = TINTE; c.lineWidth = 2; c.beginPath(); for (let i = 1; i < 6; i++) { const q = glatt(Math.max(0, u - i * .055)); if (q > 0) el(c, Math.sin(u * 5 + z * 6 - i * .5) * 22 * u, 20 - q * 104, 6 - i * .7, 6 - i * .7); } c.fill(); c.stroke();
    } else {
      if (f.gang >= 0) { hoch = 2 + 7 * Math.abs(Math.sin(f.gang * TAU)); dreh = Math.sin(f.gang * TAU) * .055; }
      if (stimmung === 'jubel') { const q = Math.abs(Math.sin(t * 5 + z * 6)); hoch = 4 + q * 22; dreh = Math.sin(t * 5 + z * 6) * .12; }
      if (stimmung === 'angst') { dx = Math.sin(t * 47) * 1.8; hoch = 1; }
    }
    c.translate(dx, -hoch); if (stimmung === 'raus') { c.translate(0, -10); c.rotate(dreh); c.scale(gr, gr); c.translate(0, 10); } else if (dreh) { c.translate(0, 30); c.rotate(dreh); c.translate(0, -30); }
    if (spiegel) c.scale(-1, 1);
    kuh(c, s, f);
    if (spiegel) c.scale(-1, 1);
    c.scale(100 / s, 100 / s); hut(c, f.hut, 0, -.66 * s, .54 * s, f.blick, f.farbe);
    c.restore();
  },

  stimmung(c, B, H, t) {                               // treibende Käsekrümel
    const e = Math.min(B, H);
    for (let i = 0; i < 11; i++) {
      const v = .012 + zuf(i, 2) * .02, x = ((zuf(i, 1) + t * v) % 1.1 - .05) * B, y = ((zuf(i, 3) + Math.sin(t * .3 + i) * .02 - t * v * .35) % 1 + 1) % 1 * H, r = e * (.0035 + zuf(i, 4) * .005);
      c.save(); c.translate(x, y); c.rotate(t * (zuf(i, 5) - .5) * 1.6 + i); c.globalAlpha = .75; c.fillStyle = i % 3 ? GELB : PAPIER; c.beginPath(); c.moveTo(-r, -r * .6); c.lineTo(r * .7, -r); c.lineTo(r, r * .5); c.lineTo(-r * .3, r); c.closePath(); c.fill();
      if (i % 3) { c.fillStyle = ORANGE; c.beginPath(); el(c, r * .15, 0, r * .3, r * .26); c.fill(); } c.restore();
    }
  },

  karte(c, B, H, t) {
    const e = Math.min(B, H * 1.25), g = e / 100;
    c.save(); hintergrund(c, B, H, c => {
      c.fillStyle = '#2A1C82'; c.fillRect(0, 0, B, H); c.fillStyle = NACHT; raster(c, 0, 0, B, H * .72, e * .055, (u, v) => .95 - v * .9);
      c.fillStyle = PAPIER; c.beginPath(); for (let i = 0; i < 30; i++) { const r = g * (.3 + zuf(i, 2) * .55); el(c, zuf(i, 1) * B, zuf(i, 9) * H * .6, r, r); } c.fill();
      erde(c, B * .17, H * .25, e * .13);
      const ry = H * .66, R = B * 1.15; c.save(); c.beginPath(); el(c, B * .56, ry + R, R, R); c.fillStyle = '#B9AED0'; c.fill(); c.clip(); c.fillStyle = '#8B7CBB'; raster(c, 0, ry - 2, B, H - ry + 4, e * .05, (u, v) => v * .75 + Math.abs(u - .55) * .3);
      for (const [kx, ky, a] of [[B * .8, H * .8, .1], [B * .33, H * .92, .14], [B * .52, H * .73, .05]]) krater(c, kx, ky, e * a, e * a * .34, '#8E80B8', '#DAD2E8'); c.restore();
      c.strokeStyle = PAPIER; c.lineWidth = g; c.beginPath(); el(c, B * .56, ry + R, R, R); c.stroke();
      rakete(c, B * .87, H * .74, e * .52); laib(c, B * .5 - e * .47, H * .56, e * .3, .5, true); laib(c, B * .5 - e * .4, H * .37, e * .25, .1);
      if (e > 90) koernung(c, 0, 0, B, H, 220, 'rgba(247,240,225,.28)', g * .5, 31);
    });
    c.fillStyle = GELB; c.beginPath(); for (let i = 0; i < 5; i++) stern(c, (.08 + zuf(i, 61) * .86) * B, (.06 + zuf(i, 67) * .4) * H, g * (2.6 + Math.sin(t * 2.4 + i * 2))); c.fill();
    ell(c, B * .53, H * .7 + e * .2, e * .17, e * .04, 'rgba(26,17,80,.4)');
    this.figur(c, B * .53, H * .7, e * .56, { farbe: FARBEN[1], hut: 0, blick: 3, gang: -1, t, z: .3, stimmung: 'normal', u: 0, winkt: true });
    this.bombe(c, B * .5 + e * .27, H * .84, e * .27, t, .3 + (t * .18) % .65);
    c.restore();
  },
};
