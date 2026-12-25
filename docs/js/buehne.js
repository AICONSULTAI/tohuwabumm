/* Die Bühne malt den Zustand. Sie ändert nichts daran.
   Alles rechnet in Gerätepixeln, ein Feld ist s Pixel groß (ganzzahlig). (X0,Y0) ist die Ecke von Feld (0,0).
   Vorgerendert: Boden + Umgebung (grund), Blöcke je Zeile (reihen), Flammen (glut), Kleinkram (bilder). */
import { FARBEN, FELD, LEIDEN, DINGE, REGELWERK as R, RX, RY, SPRUECHE, TEAMS, klemme, misch } from './konfig.js';
import { BILDER } from './welten/index.js';
import { ding } from './dingbilder.js';
import { hut } from './huete.js';
import { Effekte } from './effekte.js';

const TAU = Math.PI * 2, UMRISS = '#1d1420', GLUTSTUFEN = 10, RAUS = 54, STIMMUNGEN = ['normal', 'jubel', 'angst', 'raus'];
const zufall = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return v - Math.floor(v); };
const leinwand = (b, h) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.ceil(b)); k.height = Math.max(1, Math.ceil(h)); return k; };
const ruhe = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
const federn = u => { const v = u - 1; return 1 + 2.7 * v * v * v + 1.7 * v * v; };   // 0..1, schwingt leicht über

const WARNUNG = {
  welle: ['', 'Welle von unten!', 'Welle von links!', 'Welle von oben!', 'Welle von rechts!'],
  schleuder: ['Schleudergang!', 'Schleudergang nach oben!', 'Schleudergang nach rechts!', 'Schleudergang nach unten!', 'Schleudergang nach links!'],
  dunkel: ['Tür geht zu!'],
};

/* ---------- kleine Zeichnungen ---------- */
function zeichenPfad(c, art, x, y, r) {
  c.beginPath();
  switch (art) {
    case '●': c.arc(x, y, r * 0.9, 0, TAU); break;
    case '■': c.rect(x - r * 0.8, y - r * 0.8, r * 1.6, r * 1.6); break;
    case '▲': c.moveTo(x, y - r); c.lineTo(x + r, y + r * 0.8); c.lineTo(x - r, y + r * 0.8); break;
    case '◆': c.moveTo(x, y - r * 1.1); c.lineTo(x + r, y); c.lineTo(x, y + r * 1.1); c.lineTo(x - r, y); break;
    case '★': for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.5 : r * 1.15; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } break;
    case '♥': c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.7, y - r * 1.4, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.7, y - r * 1.4, x + r * 1.7, y - r * 0.2, x, y + r); break;
    case '✚': { const a = r * 0.36; c.moveTo(x - a, y - r); c.lineTo(x + a, y - r); c.lineTo(x + a, y - a); c.lineTo(x + r, y - a); c.lineTo(x + r, y + a); c.lineTo(x + a, y + a); c.lineTo(x + a, y + r); c.lineTo(x - a, y + r); c.lineTo(x - a, y + a); c.lineTo(x - r, y + a); c.lineTo(x - r, y - a); c.lineTo(x - a, y - a); break; }
    default: for (let k = 0; k < 6; k++) c.lineTo(x + Math.cos(k * TAU / 6) * r, y + Math.sin(k * TAU / 6) * r);
  }
  c.closePath();
}
const fuelle = (c, f, u, d) => { if (f) { c.fillStyle = f; c.fill(); } if (u) { c.strokeStyle = u; c.lineWidth = d; c.stroke(); } };

/* Leiden-Zeichen in einem violetten Tropfen, r = Radius */
function leidenBild(c, nr, x, y, r) {
  const d = r * 0.17, st = (f, b, ...p) => { c.beginPath(); c.moveTo(x + p[0] * r, y + p[1] * r); for (let i = 2; i < p.length; i += 2) c.lineTo(x + p[i] * r, y + p[i + 1] * r); c.strokeStyle = f; c.lineWidth = b * r; c.stroke(); };
  c.lineCap = c.lineJoin = 'round';
  c.beginPath(); c.arc(x, y, r, Math.PI * 0.72, Math.PI * 0.28 + TAU); c.lineTo(x - r * 0.75, y + r * 1.3); c.closePath(); fuelle(c, '#f7ecff', '#5b1f86', d * 1.3);
  switch (LEIDEN[nr]?.id) {
    case 'lahm': c.beginPath(); c.arc(x, y - r * 0.35, r * 0.22, 0, TAU); fuelle(c, null, '#2b2636', r * 0.2); c.beginPath(); c.moveTo(x - r * 0.35, y - r * 0.2); c.lineTo(x + r * 0.35, y - r * 0.2); c.lineTo(x + r * 0.6, y + r * 0.55); c.lineTo(x - r * 0.6, y + r * 0.55); c.closePath(); fuelle(c, '#4c4860', '#2b2636', d * 0.6); break;
    case 'blitz': c.beginPath(); c.ellipse(x - r * 0.12, y - r * 0.38, r * 0.2, r * 0.34, -0.5, 0, TAU); c.ellipse(x + r * 0.25, y - r * 0.38, r * 0.2, r * 0.34, 0.5, 0, TAU); fuelle(c, '#bfe6ff', '#2b2636', d * 0.6); c.beginPath(); c.ellipse(x, y + r * 0.15, r * 0.6, r * 0.4, 0, 0, TAU); fuelle(c, '#ffc928', '#2b2636', d * 0.7); st('#2b2636', 0.17, -0.12, -0.18, -0.12, 0.48); st('#2b2636', 0.17, 0.2, -0.16, 0.2, 0.46); break;
    case 'schiss': for (const [a, b, q] of [[-0.35, -0.35, 0.24], [0.25, -0.05, 0.28], [-0.2, 0.4, 0.3]]) { c.beginPath(); c.arc(x + a * r, y + b * r, q * r, 0, TAU); fuelle(c, '#3a3148', null); c.beginPath(); c.arc(x + a * r + q * r * 0.7, y + b * r - q * r * 0.9, r * 0.1, 0, TAU); fuelle(c, '#ff6a2b', null); } break;
    case 'dreh': for (const m of [0, Math.PI]) { c.beginPath(); c.arc(x, y, r * 0.5, m + 0.35, m + 2.5); fuelle(c, null, '#d02c6b', r * 0.2); const a = m + 2.75, X = x + Math.cos(a) * r * 0.5, Y = y + Math.sin(a) * r * 0.5; c.beginPath(); c.arc(X, Y, r * 0.2, 0, TAU); c.save(); c.translate(X, Y); c.rotate(a + Math.PI / 2); c.beginPath(); c.moveTo(r * 0.28, 0); c.lineTo(-r * 0.18, -r * 0.3); c.lineTo(-r * 0.18, r * 0.3); c.closePath(); fuelle(c, '#d02c6b', null); c.restore(); } break;
    case 'mickrig': c.beginPath(); c.moveTo(x - r * 0.1, y - r * 0.15); c.quadraticCurveTo(x + r * 0.45, y + r * 0.25, x + r * 0.05, y + r * 0.6); c.quadraticCurveTo(x - r * 0.5, y + r * 0.4, x - r * 0.1, y - r * 0.15); c.closePath(); fuelle(c, '#ff8a1f', '#8e1712', d * 0.6); st('#6b7488', 0.16, 0.3, -0.6, 0.3, -0.1); st('#6b7488', 0.16, 0.1, -0.28, 0.3, -0.08, 0.5, -0.28); break;
    default: c.beginPath(); c.arc(x, y - r * 0.15, r * 0.3, Math.PI, 0); fuelle(c, null, '#2b2636', r * 0.18); c.beginPath(); c.rect(x - r * 0.48, y - r * 0.12, r * 0.96, r * 0.7); fuelle(c, '#ffc928', '#2b2636', d * 0.7); st('#2b2636', 0.17, 0, 0.12, 0, 0.32);
  }
}

function kartoffelBild(c, x, y, s, t, u) {
  const heiss = klemme(u, 0, 1), k = 1 + Math.sin(t * (8 + heiss * 22)) * (0.04 + heiss * 0.07);
  c.save(); c.translate(x, y); c.scale(s * k, s * k); c.lineCap = c.lineJoin = 'round';
  for (let i = -1; i < 2; i++) { const p = (t * 1.4 + i * 0.37 + 1) % 1; c.beginPath(); c.moveTo(i * 0.15, -0.24 - p * 0.15); c.quadraticCurveTo(i * 0.15 + 0.08, -0.32 - p * 0.15, i * 0.15, -0.4 - p * 0.15); c.strokeStyle = `rgba(255,255,255,${0.85 * (1 - p)})`; c.lineWidth = 0.05; c.stroke(); }
  c.beginPath(); c.moveTo(-0.33, 0.02); c.bezierCurveTo(-0.34, -0.22, -0.1, -0.27, 0.05, -0.21); c.bezierCurveTo(0.2, -0.24, 0.37, -0.12, 0.33, 0.06); c.bezierCurveTo(0.32, 0.25, 0.1, 0.25, -0.03, 0.22); c.bezierCurveTo(-0.2, 0.27, -0.33, 0.2, -0.33, 0.02); c.closePath(); fuelle(c, null, '#fff', 0.2); fuelle(c, '#d99a4e', UMRISS, Math.max(0.045, 1.2 / s));
  c.globalAlpha = heiss * (0.35 + 0.3 * Math.sin(t * 18)); c.fillStyle = '#ff2a12'; c.fill(); c.globalAlpha = 1;
  c.fillStyle = '#7a4a1c'; for (const [a, b] of [[-0.18, 0.11], [0.02, -0.12], [0.2, 0.1]]) { c.beginPath(); c.arc(a, b, 0.032, 0, TAU); c.fill(); }
  c.beginPath(); c.arc(-0.15, -0.09, 0.09, 3.3, 4.8); c.strokeStyle = '#ffe2b0'; c.lineWidth = 0.05; c.stroke(); c.restore();
}

/* Laken in Spielerfarbe, Augen, Hut */
function geistBild(c, x, y, s, p, f, t) {
  const h = Math.sin(t * 2.2 + p.id) * 0.05, b = p.blick, ax = b === 2 ? 0.1 : b === 4 ? -0.1 : 0;
  c.save(); c.translate(x, y + h * s); c.scale(s, s); c.lineJoin = 'round'; c.globalAlpha = 0.8;
  c.beginPath(); c.moveTo(-0.3, 0.28); c.bezierCurveTo(-0.33, -0.2, -0.27, -0.45, 0, -0.45); c.bezierCurveTo(0.27, -0.45, 0.33, -0.2, 0.3, 0.28);
  for (let k = 0; k < 4; k++) { const X = 0.3 - k * 0.15; c.quadraticCurveTo(X - 0.035, 0.28 + (k % 2 ? 0.02 : 0.13) + Math.sin(t * 5 + k) * 0.025, X - 0.15, 0.26); }
  c.closePath(); fuelle(c, f.hell, f.dunkel, Math.max(0.05, 1.3 / s)); c.beginPath(); c.ellipse(-0.1, -0.12, 0.12, 0.24, 0.25, 0, TAU); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill();
  c.globalAlpha = 0.9; c.fillStyle = f.dunkel; if (b !== 1) for (const m of [-1, 1]) { c.beginPath(); c.ellipse(ax + m * 0.1, -0.17, 0.05, 0.08, 0, 0, TAU); c.fill(); }
  if (b !== 1) { c.beginPath(); c.ellipse(ax, 0.0, 0.045, 0.06, 0, 0, TAU); c.fill(); }
  c.restore(); c.save(); c.globalAlpha = 0.85; hut(c, p.hut, x, y + (h - 0.36) * s, s * 0.52, b, f); c.restore();
}

/* Ersatz, solange eine Welt keinen eigenen Sauger mitbringt */
function saugerBild(c, x, y, s, r, t, kaputt) {
  c.save(); c.translate(x, y); c.lineWidth = Math.max(1, s * 0.05); c.beginPath(); c.ellipse(0, s * 0.1, s * 0.42, s * 0.36, 0, 0, TAU); fuelle(c, '#2f3442', UMRISS, c.lineWidth); c.beginPath(); c.ellipse(0, 0, s * 0.42, s * 0.34, 0, 0, TAU); fuelle(c, '#e9edf4', UMRISS, c.lineWidth); c.beginPath(); c.ellipse(0, 0, s * 0.2, s * 0.16, 0, 0, TAU); fuelle(c, '#b9c2d3', UMRISS, c.lineWidth * 0.7);
  c.beginPath(); c.arc(RX[r] * s * 0.28, RY[r] * s * 0.22, s * 0.07, 0, TAU); fuelle(c, kaputt ? '#4a4350' : Math.sin(t * 10) > 0 ? '#ff4a3a' : '#8e1712', null);
  if (kaputt) { c.beginPath(); for (const m of [-1, 1]) { const a = m * s * 0.15, d = s * 0.07; c.moveTo(a - d, -d); c.lineTo(a + d, d); c.moveTo(a + d, -d); c.lineTo(a - d, d); } fuelle(c, null, UMRISS, s * 0.06); for (let k = 0; k < 3; k++) { const p = (t * 0.8 + k / 3) % 1; c.globalAlpha = 0.6 * (1 - p); c.beginPath(); c.arc(Math.sin(k * 2 + t) * s * 0.12, -s * (0.25 + p * 0.7), s * (0.1 + p * 0.14), 0, TAU); fuelle(c, '#4a4350', null); } }
  c.restore();
}

/* Ersatz, solange eine Welt keine eigene Welle mitbringt. u = 0..1, Lage der Front wie in bewegung.js */
function wellenBild(c, x0, y0, w, h, s, r, u, t) {
  const waag = r === 2 || r === 4, L = waag ? w : h, Q = waag ? h : w, p = u * (L + 5) - 2.5, wo = r === 2 || r === 3 ? p : L - 1 - p, d = r === 2 || r === 3 ? 1 : -1;
  c.save(); c.beginPath(); c.rect(x0, y0, w * s, h * s); c.clip();
  if (waag) c.translate(x0 + (wo + 0.5) * s, y0); else { c.translate(x0, y0 + (wo + 0.5) * s); c.transform(0, 1, 1, 0, 0, 0); }
  const kante = (a, m) => { c.beginPath(); c.moveTo(-d * 2.4 * s, 0); for (let k = 0; k <= Q * 2; k++) c.lineTo(d * (a + Math.sin(k * 1.3 + t * 7 + m) * 0.14) * s, k * s / 2); c.lineTo(-d * 2.4 * s, Q * s); c.closePath(); };
  kante(1.3, 0); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill(); kante(1.0, 1); c.fillStyle = 'rgba(64,170,226,.72)'; c.fill(); kante(0.1, 2.4); c.fillStyle = 'rgba(30,120,200,.4)'; c.fill(); c.restore();
}

/* ---------- Bühne ---------- */
export class Buehne {
  constructor(canvas) {
    this.canvas = canvas; this.c = canvas.getContext('2d', { alpha: false }); this.raender = { oben: 0, unten: 0, links: 0, rechts: 0 }; this.flaeche = { x: 0, y: 0, b: 0, h: 0 };
    this.t = 0; this.s = 0; this.w = 0; this.h = 0; this.weltId = null; this.welt = null; this.eff = new Effekte();
    this.grund = leinwand(1, 1); this.reihen = leinwand(1, 1); this.glut = leinwand(1, 1); this.maske = leinwand(1, 1); this.bilder = new Map(); this.licht = null;
    this.figuren = new Map(); this.popp = new Map(); this.sprossMax = new Map(); this.landet = new Map(); this.fallend = new Set(); this.reist = new Map(); this.neuMass = true; this.massAb = 0; this.sicht = 0; this.frisch = true; this.runde = -1; this.letzterTick = 0; this.sparsam = false;
    this.F = { farbe: FARBEN[0], hut: 0, blick: 3, gang: -1, t: 0, z: 0, stimmung: 'normal', u: 0 };
    if (typeof ResizeObserver === 'function') new ResizeObserver(() => { this.massAb = performance.now() + 120; }).observe(canvas); else addEventListener('resize', () => { this.massAb = performance.now() + 120; });
  }
  setzeWelt(id) { if (id === this.weltId || !BILDER[id]) return; this.weltId = id; this.welt = BILDER[id]; this.neuMass = true; this.eff.leere(); }
  setzeRaender(r) { const a = this.raender, n = { oben: 0, unten: 0, links: 0, rechts: 0, ...r }; if (a.oben !== n.oben || a.unten !== n.unten || a.links !== n.links || a.rechts !== n.rechts) { this.raender = n; this.neuMass = true; } }

  /* ----- Vorrendern ----- */
  legeAn(w, h) {
    const cv = this.canvas, dpr = this.dpr = Math.min(window.devicePixelRatio || 1, this.sparsam ? 1.25 : 2), cb = cv.clientWidth || cv.width, ch = cv.clientHeight || cv.height, B = Math.max(1, Math.round(cb * dpr)), H = Math.max(1, Math.round(ch * dpr)), r = this.raender;
    if (cv.width !== B) cv.width = B; if (cv.height !== H) cv.height = H;
    const pb = Math.max(60, B - (r.links + r.rechts) * dpr), ph = Math.max(60, H - (r.oben + r.unten) * dpr), s = Math.max(8, Math.floor(Math.min(pb / (w + 2), ph / (h + 2))));
    this.B = B; this.H = H; this.w = w; this.h = h; this.s = s; this.X0 = Math.round(r.links * dpr + (pb - (w + 2) * s) / 2) + s; this.Y0 = Math.round(r.oben * dpr + (ph - (h + 2) * s) / 2) + s;
    this.flaeche = { x: (this.X0 - s) / dpr, y: (this.Y0 - s) / dpr, b: (w + 2) * s / dpr, h: (h + 2) * s / dpr };   // mit Rand, in CSS-Pixeln
    document.documentElement.style.setProperty('--arena-unten', Math.ceil(this.flaeche.y + this.flaeche.h) + 'px');   // hochkant stehen Meldungen unter der Arena
    this.ue = Math.ceil(s * 0.42); this.zh = this.ue + s + Math.ceil(s * 0.06); this.luft = Math.ceil(s * 0.2);
    this.bilder.clear(); this.feldBild = new Uint8Array(w * h); this.durch = new Float32Array(w * h); this.hinten = new Uint8Array(w * h); this.zeilen = Array.from({ length: h + 2 }, () => []); this.sprossMax.clear(); this.landet.clear(); this.schriftart = getComputedStyle(cv).fontFamily || 'sans-serif';
    const g = this.grund; g.width = B + 2 * this.luft; g.height = H + 2 * this.luft; this.gc = g.getContext('2d', { alpha: false });
    this.reihen.width = w * s; this.reihen.height = h * this.zh; this.rc = this.reihen.getContext('2d');
    this.gr = Math.ceil(s * 0.25); this.gs = s + 2 * this.gr;   // ganzzahliger Überstand, sonst blitzen Nähte zwischen den Flammen
    this.glut.width = this.gs * 16; this.glut.height = this.gs * GLUTSTUFEN; this.glc = this.glut.getContext('2d'); this.glutDa = new Uint8Array(16 * GLUTSTUFEN); this.glutNr = 0;
    this.q = Math.min(1, 12 / s); this.maske.width = Math.ceil(B * this.q); this.maske.height = Math.ceil(H * this.q); this.mc = this.maske.getContext('2d');
    const c = this.gc, f = this.welt.farben; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = f.rand2; c.fillRect(0, 0, g.width, g.height); c.setTransform(1, 0, 0, 1, this.luft, this.luft); c.save(); this.welt.rand(c, this.X0, this.Y0, w, h, s); c.restore();
    this.bodenNeu = true; this.neuMass = false; this.grundNr = (this.grundNr | 0) + 1; for (const m of this.figuren.values()) m.bild = null; this.bombenBilder = [];
  }
  /* Schlagschatten der Nachbarblöcke auf Feld (x,y): Licht kommt von links oben */
  schatte(c, x, y, feld) {
    const s = this.s, w = this.w, X = this.X0 + x * s, Y = this.Y0 + y * s, l = x > 0 && feld[y * w + x - 1], o = y > 0 && feld[(y - 1) * w + x], lo = x > 0 && y > 0 && feld[(y - 1) * w + x - 1], a = s * 0.2, b = s * 0.13;
    if (!l && !o && !lo) return; c.beginPath();
    if (l) { c.moveTo(X, Y + (lo ? 0 : a)); c.lineTo(X + a, Y + (lo ? 0 : a * 1.7)); c.lineTo(X + a, Y + s); c.lineTo(X, Y + s); c.closePath(); }
    if (o) { c.moveTo(X + (lo ? 0 : a * 0.4), Y); c.lineTo(X + s, Y); c.lineTo(X + s, Y + b); c.lineTo(X + (lo ? 0 : a), Y + b); c.closePath(); }
    if (lo) { c.moveTo(X, Y); c.lineTo(X + a, Y); c.lineTo(X + a, Y + b); c.lineTo(X, Y + b); c.closePath(); }
    c.fillStyle = 'rgba(12,8,30,.24)'; c.fill();
  }
  bodenFeld(x, y, feld) {
    const c = this.gc, s = this.s, X = this.X0 + x * s, Y = this.Y0 + y * s; c.save(); c.beginPath(); c.rect(X, Y, s, s); c.clip(); this.welt.boden(c, X, Y, s, x, y, zufall(x, y));
    if (feld) { this.schatte(c, x, y, feld); if (feld[y * this.w + x]) { c.fillStyle = 'rgba(12,8,30,.28)'; c.fillRect(X, Y, s, s); } } c.restore();
  }
  block(c, X, Y, x, y, art) { if (art === FELD.FEST) this.welt.fest(c, X, Y, this.s, x, y, zufall(x, y)); else this.welt.weich(c, X, Y, this.s, x, y, zufall(x, y)); }
  blockFeld(x, y, art) {
    const c = this.rc, s = this.s, X = x * s, Y = y * this.zh; c.clearRect(X, Y, s, this.zh); if (!art) return;
    c.save(); c.beginPath(); c.rect(X, Y, s, this.zh); c.clip(); this.block(c, X, Y + this.ue, x, y, art); c.restore();
  }
  /* Vergleicht die Karte mit dem Gemalten und malt nur Geändertes neu */
  pflege(z, dt) {
    for (const [i, u] of this.landet) if (u + dt / 0.22 >= 1 || !z.feld[i]) this.landet.delete(i); else this.landet.set(i, u + dt / 0.22);
    const { w, h } = this, n = w * h, fb = this.feldBild, alles = this.bodenNeu, da = this.da ||= new Uint8Array(0); if (alles || da.length !== n) this.da = new Uint8Array(n);
    const alt = this.da;
    for (let i = 0; i < n; i++) {
      const f = z.feld[i]; if (!alles && f === alt[i]) continue;
      if (!alles && !this.frisch && f && !alt[i]) { this.landet.set(i, 0); if (this.fallend.has(i)) { this.eff.staub(i % w, (i / w) | 0, 5); this.eff.wackle(0.12); } }
      alt[i] = f;
    }
    this.fallend.clear(); for (const q of z.schatten) this.fallend.add(q.i);
    this.brand ||= new Set(); this.brand.clear(); for (const b of z.brennt) this.brand.add(b.i);
    for (let i = 0; i < n; i++) {
      const soll = this.landet.has(i) || this.brand.has(i) ? 0 : alt[i], x = i % w, y = (i / w) | 0; if (!alles && fb[i] === soll) continue;
      if (soll !== fb[i] || alles) this.blockFeld(x, y, soll); const vorher = fb[i]; fb[i] = soll;
      if (!alles && !!vorher !== !!soll) for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) if (x + dx < w && y + dy < h) (this.bodenListe ||= new Set()).add(i + dx + dy * w);
    }
    if (alles) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) this.bodenFeld(x, y, fb); this.bodenNeu = false; this.bodenListe?.clear(); }
    else if (this.bodenListe?.size) { for (const i of this.bodenListe) this.bodenFeld(i % w, (i / w) | 0, fb); this.bodenListe.clear(); }
    this.frisch = false;
  }
  glutBild(form, k) {
    const i = k * 16 + form; if (this.glutDa[i]) return; this.glutDa[i] = 1; const c = this.glc, g = this.gs, X = form * g, Y = k * g;
    c.save(); c.beginPath(); c.rect(X, Y, g, g); c.clip(); this.welt.flamme(c, X + g / 2, Y + g / 2, this.s, form, (k + 0.5) / GLUTSTUFEN, k * 0.05 + form * 0.3); c.restore();
  }
  /* Kleines vorgerendertes Bild, einmal gemalt und dann gemerkt. mal(c, b, h) */
  bild(name, b, h, mal) { let k = this.bilder.get(name); if (!k) { if (this.bilder.size > 160) this.bilder.clear(); k = leinwand(b, h); const c = k.getContext('2d'); c.lineCap = c.lineJoin = 'round'; mal(c, k.width, k.height); this.bilder.set(name, k); } return k; }

  schild(text, px, farbe, zeichen, grund, zf = farbe) {
    return this.bild('t' + text + '|' + px + farbe + (zeichen || '') + (grund || '') + zf, 1, 1, (c, _b, _h) => {
      const f = `800 ${px}px ${this.schriftart}`; c.font = f; const z = zeichen ? px * 1.05 : 0, r = grund ? px * 0.55 : px * 0.25, b = Math.ceil(c.measureText(text).width + z + r * 2), h = Math.ceil(px * (grund ? 1.7 : 1.45)), k = c.canvas; k.width = b; k.height = h;
      c.lineJoin = 'round'; c.font = f; c.textBaseline = 'middle'; if (grund) { c.beginPath(); c.roundRect(0, 0, b, h, h / 2); c.fillStyle = grund; c.fill(); }
      if (zeichen) { zeichenPfad(c, zeichen, r + px * 0.38, h / 2, px * 0.33); c.lineWidth = px * 0.24; c.strokeStyle = UMRISS; if (!grund) c.stroke(); c.fillStyle = zf; c.fill(); }
      if (!grund) { c.lineWidth = px * 0.24; c.strokeStyle = UMRISS; c.strokeText(text, r + z, h * 0.53); } c.fillStyle = farbe; c.fillText(text, r + z, h * 0.53);
    });
  }
  setz(k, x, y, a = 1, g = 1) { const c = this.c, b = k.width * g, h = k.height * g; if (a < 1) c.globalAlpha = Math.max(0, a); c.drawImage(k, klemme(x - b / 2, 2, Math.max(2, this.B - b - 2)), Math.max(2, y - h / 2), b, h); if (a < 1) c.globalAlpha = 1; }

  /* ----- Bild ----- */
  zeichne(z, lobby, { ids = [], dt = 1 / 60, einst = {} } = {}) {
    dt = klemme(dt || 0, 0, 0.1); this.t += dt; this.ids = ids; const sparsam = !!einst.sparsam, ruhig = ruhe.matches; if (sparsam !== this.sparsam) { this.sparsam = sparsam; this.neuMass = true; }
    if (z && z.welt !== this.weltId) this.setzeWelt(z.welt); if (!this.welt) return;
    if (this.massAb && performance.now() > this.massAb) { this.massAb = 0; const cv = this.canvas, d = this.dpr; if (Math.round(cv.clientWidth * d) !== this.B || Math.round(cv.clientHeight * d) !== this.H) this.neuMass = true; }   // erst messen, wenn das Fenster zur Ruhe kommt
    const w = z ? z.w : this.w || 13, h = z ? z.h : this.h || 9; if (this.neuMass || w !== this.w || h !== this.h || Math.min(window.devicePixelRatio || 1, sparsam ? 1.25 : 2) !== this.dpr) this.legeAn(w, h);
    const { c, s, X0, Y0, eff, welt, t, B, H } = this; eff.stelle(einst.wackeln !== false && !ruhig, sparsam ? 0.35 : ruhig ? 0.5 : 1); eff.schritt(dt);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
    if (!z) { if (this.bodenNeu) { this.feldBild.fill(0); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) this.bodenFeld(x, y, null); } c.drawImage(this.grund, -this.luft, -this.luft); if (!sparsam) { c.save(); welt.stimmung(c, B, H, t); c.restore(); } this.bodenNeu = true; return; }
    if (z.tick < this.letzterTick - 30 || (lobby && lobby.runde !== this.runde)) this.neueRunde(lobby); this.letzterTick = z.tick;
    this.pflege(z, dt); for (let k = 0, n = 0; k < 160 && n < 3; k++) { const i = this.glutNr; if (i >= 160) break; this.glutNr++; if (!this.glutDa[i]) { this.glutBild(i % 16, (i / 16) | 0); n++; } }

    const phase = lobby?.phase, anfang = phase === 'start' || z.tick < 100, eigene = this.eigene ||= []; eigene.length = 0; for (const p of z.spieler) if (ids.includes(p.id)) eigene.push(p);
    const teams = lobby?.cfg && lobby.cfg.modus !== 'alle', ox = Math.round(eff.dx * s), oy = Math.round(eff.dy * s), Mx = X0 + s / 2, My = Y0 + s / 2;
    c.drawImage(this.grund, ox - this.luft, oy - this.luft); c.setTransform(1, 0, 0, 1, ox, oy);

    if (this.malBoeden(z)) c.drawImage(this.boeden, X0, Y0);
    this.schattenAmBoden(z); this.ordne(z);

    for (let y = -1; y <= h; y++) {
      if (y >= 0 && y < h) this.malReihe(y, dt);
      const l = this.zeilen[y + 1]; for (let k = 1; k < l.length; k++) { const e = l[k]; let j = k - 1; while (j >= 0 && l[j].tiefe > e.tiefe) { l[j + 1] = l[j]; j--; } l[j + 1] = e; }
      for (const e of l) switch (e.art) {
        case 0: this.malDing(e.o, w); break;
        case 1: { const f = e.o, k = klemme(Math.floor((1 - f.rest / R.flamme) * GLUTSTUFEN), 0, GLUTSTUFEN - 1), g = this.gs; this.glutBild(f.form & 15, k); c.drawImage(this.glut, (f.form & 15) * g, k * g, g, g, X0 + (f.i % w) * s - this.gr, Y0 + y * s - this.gr, g, g); break; }
        case 2: { const b = e.o, x = b.i % w; c.save(); welt.zerfall(c, X0 + x * s, Y0 + y * s, s, klemme(1 - b.rest / Math.max(R.flamme, b.rest), 0, 1), zufall(x, y)); c.restore(); break; }
        case 3: this.malLandung(e.o, w, z); break;
        case 4: this.malBombe(e.o, z, dt); break;
        case 5: this.malWesen(e.o); break;
        case 6: this.malSpieler(e.o, z, lobby, ids, dt, teams, anfang); break;
        case 7: this.malSpross(e.o, w); break;
      }
    }
    for (const q of z.schatten) this.malFall(q, w); for (const b of z.bomben) if (b.flug || b.art === 1) this.malBombe(b, z, dt, true);
    eff.male(c, Mx, My, s);
    if (z.welle && z.tick >= z.welle.von && z.tick < z.welle.von + z.welle.dauer) { const u = (z.tick - z.welle.von) / z.welle.dauer; c.save(); if (welt.welle) welt.welle(c, X0, Y0, w, h, s, z.welle.r, u, t); else wellenBild(c, X0, Y0, w, h, s, z.welle.r, u, t); c.restore(); }
    if (this.schwung && !sparsam && welt.schleudern) { const u = (t - this.schwung.t) / 0.7; if (u < 1) welt.schleudern(c, X0, Y0, w, h, s, this.schwung.r, klemme(u, 0, 1), t); else this.schwung = null; }
    c.setTransform(1, 0, 0, 1, 0, 0); if (!sparsam) { c.save(); welt.stimmung(c, B, H, t); c.restore(); }
    this.malNamen(z, ids, anfang, teams); this.malSicht(z, ids, dt); if (anfang) this.malDuBist(eigene, z); this.malText(z, ids, dt); if (z.warnung) this.malWarnung(z.warnung);
  }
  /* Bewegte Böden: ein Drittel der Felder je Bild, alle drei mit derselben Uhrzeit */
  malBoeden(z) {
    const { w, h, s, welt, feldBild } = this, bo = z.boden; let da = false; if (!bo) return false; for (let i = 0; i < bo.length; i++) if (bo[i]) { da = true; break; } if (!da) return false;
    const neu = !this.boeden || this.boeden.width !== w * s || this.boeden.height !== h * s || this.boedenFuer !== this.grundNr; if (neu) { this.boeden = leinwand(w * s, h * s); this.boedenFuer = this.grundNr; this.boedenStand = new Uint8Array(w * h); this.drittel = 0; }
    const c = this.boeden.getContext('2d'); if (this.drittel === 0 || neu) this.boedenZeit = this.t;
    for (let i = 0; i < bo.length; i++) {
      const b = feldBild[i] ? 0 : bo[i], war = this.boedenStand[i]; if (b === war && (!b || (!neu && i % 3 !== this.drittel))) continue; const x = i % w, y = (i / w) | 0; this.boedenStand[i] = b;
      c.save(); c.beginPath(); c.rect(x * s, y * s, s, s); c.clip(); c.clearRect(x * s, y * s, s, s); if (b) { welt.extra(c, x * s, y * s, s, b, this.boedenZeit); c.translate(-this.X0, -this.Y0); this.schatte(c, x, y, feldBild); } c.restore();
    }
    this.drittel = (this.drittel + 1) % 3; return true;
  }
  neueRunde(lobby) { this.runde = lobby ? lobby.runde : -1; this.figuren.clear(); this.popp.clear(); this.sprossMax.clear(); this.landet.clear(); this.reist.clear(); this.eff.leere(); this.frisch = true; this.durch.fill(0); }

  /* Alles, was steht, in seine Zeile einsortieren; merken, welche Blöcke etwas verdecken */
  ordne(z) {
    const { w, h, zeilen, hinten } = this; for (const l of zeilen) l.length = 0; hinten.fill(0); this.vorrat ||= []; let n = 0;
    const rein = (y, tiefe, art, o) => { const e = this.vorrat[n] ||= { tiefe: 0, art: 0, o: null }; n++; e.tiefe = tiefe; e.art = art; e.o = o; zeilen[klemme(y, -1, h) + 1].push(e); }, deckt = i => { if (i >= 0 && i + w < w * h) hinten[i + w] = 1; }, feld = i => (i / w) | 0;
    for (const f of z.flammen) { rein(feld(f.i), -9, 1, f); deckt(f.i); } for (const d of z.dinge) { rein(feld(d.i), -8, 0, d); deckt(d.i); } for (const b of z.brennt) rein(feld(b.i), -7, 2, b); for (const q of z.sprossen) rein(feld(q.i), -6, 7, q); for (const i of this.landet.keys()) rein(feld(i), -5, 3, i);
    for (const b of z.bomben) if (!b.flug && b.art !== 1) { rein(Math.ceil(b.y - 0.15), b.y, 4, b); deckt(Math.round(b.y) * w + Math.round(b.x)); }
    for (const q of z.wesen) rein(Math.ceil(q.y - 0.15), q.y, 5, q);
    for (const p of z.spieler) { rein(Math.ceil(p.y - 0.15), p.y + 0.01, 6, p); if (p.lebt) deckt(Math.round(p.y) * w + Math.round(p.x)); }
  }
  /* Blockzeile; der Überstand wird durchsichtig, wo dahinter etwas steht */
  malReihe(y, dt) {
    const { c, s, w, ue, zh, X0, Y0, reihen, durch, hinten, feldBild } = this, qy = y * zh, Y = Y0 + y * s, tempo = Math.min(1, dt * 9); let belegt = false;
    for (let x = 0; x < w; x++) { const i = y * w + x; if (feldBild[i]) belegt = true; durch[i] += (hinten[i] - durch[i]) * tempo; } if (!belegt) return;
    c.drawImage(reihen, 0, qy + ue, w * s, zh - ue, X0, Y, w * s, zh - ue);
    let von = 0; const lauf = bis => { if (bis > von) c.drawImage(reihen, von * s, qy, (bis - von) * s, ue, X0 + von * s, Y - ue, (bis - von) * s, ue); };
    for (let x = 0; x < w; x++) { const i = y * w + x, d = durch[i]; if (!feldBild[i]) { lauf(x); von = x + 1; } else if (d > 0.03) { lauf(x); von = x + 1; c.globalAlpha = 1 - d * 0.62; c.drawImage(reihen, x * s, qy, s, ue, X0 + x * s, Y - ue, s, ue); c.globalAlpha = 1; } }
    lauf(w);
  }
  malDing(d, w) {
    const { s, X0, Y0, t, c } = this, b = Math.ceil(s * 1.16), k = this.bild('d' + d.art, b, b, q => ding(q, d.art, b / 2, b * 0.47, s, 0)), x = d.i % w, y = (d.i / w) | 0;
    let dx = 0, dy = 0; const v = this.reist.get(d.i); if (v) { const u = (t - v.t) / v.dauer; if (u >= 1) this.reist.delete(d.i); else { dx = (v.x - x) * (1 - u); dy = (v.y - y) * (1 - u) - Math.sin(u * Math.PI) * v.hoch; } }
    c.drawImage(k, Math.round(X0 + (x + dx + 0.5) * s - b / 2), Y0 + (y + dy + 0.5) * s - b * 0.47 + Math.sin(t * 3.2 + x * 1.7 + y) * s * 0.035);
  }
  malSpross(q, w) {
    const { c, s, X0, Y0, t } = this, x = q.i % w, y = (q.i / w) | 0, m = Math.max(this.sprossMax.get(q.i) || 1, q.rest); this.sprossMax.set(q.i, m); const u = 1 - q.rest / m, g = 0.18 + u * 0.5;
    if (this.welt.spross) { c.save(); this.welt.spross(c, X0 + x * s, Y0 + y * s, s, u, t); c.restore(); return; }
    c.save(); c.translate(X0 + (x + 0.5) * s, Y0 + (y + 0.92) * s); c.scale(g * (1 + Math.sin(t * 6 + x) * 0.04), g * (1 - Math.sin(t * 6 + x) * 0.04)); this.welt.weich(c, -s / 2, -s * 0.95, s, x, y, zufall(x, y)); c.restore();
  }
  schattenAmBoden(z) {
    const { c, s, X0, Y0, w, t } = this;
    for (const q of z.schatten) {
      const x = X0 + (q.i % w) * s, y = Y0 + ((q.i / w) | 0) * s, u = klemme(1 - q.rest / R.schatten, 0, 1), r = s * (0.16 + 0.3 * u);
      c.fillStyle = `rgba(10,4,20,${0.2 + 0.4 * u})`; c.beginPath(); c.ellipse(x + s / 2, y + s / 2, r, r * 0.86, 0, 0, TAU); c.fill();
      c.globalAlpha = 0.55 + 0.45 * Math.sin(t * (10 + u * 14)); const e = s * 0.26, d = s * 0.08; c.strokeStyle = '#ff3b1f'; c.lineWidth = Math.max(2, s * 0.09); c.beginPath(); for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const px = x + (a ? s - d : d), py = y + (b ? s - d : d), mx = a ? -1 : 1, my = b ? -1 : 1; c.moveTo(px + mx * e, py); c.lineTo(px, py); c.lineTo(px, py + my * e); } c.stroke(); c.globalAlpha = 1;
    }
  }
  malFall(q, w) {
    const FALL = 20; if (q.rest > FALL) return; const { c, s, X0, Y0 } = this, x = q.i % w, y = (q.i / w) | 0, u = q.rest / FALL, hoch = u * (2 - u) * 5.5 * s;
    c.save(); c.globalAlpha = klemme((1 - u) * 4, 0, 1); this.block(c, X0 + x * s, Y0 + y * s - hoch, x, y, q.art || FELD.FEST); c.restore();
  }
  malLandung(i, w, z) {
    const { c, s, X0, Y0 } = this, x = i % w, y = (i / w) | 0, u = this.landet.get(i), k = Math.sin(u * Math.PI) * (1 - u); c.save(); c.translate(X0 + (x + 0.5) * s, Y0 + (y + 1) * s); c.scale(1 + k * 0.28, 1 - k * 0.38); this.block(c, -s / 2, -s, x, y, z.feld[i] || FELD.FEST); c.restore();
  }
  malWesen(q) { const { c, s, X0, Y0, t } = this, x = X0 + (q.x + 0.5) * s, y = Y0 + (q.y + 0.5) * s; c.fillStyle = 'rgba(12,8,30,.3)'; c.beginPath(); c.ellipse(x + s * 0.05, y + s * 0.3, s * 0.42, s * 0.18, 0, 0, TAU); c.fill(); c.save(); (this.welt.sauger || saugerBild)(c, x, y, s, q.r || 3, t, q.kaputt > 0); c.restore(); }

  /* Bomben gleicher Zünderstufe teilen sich ein Bild, 30-mal je Sekunde erneuert */
  bombenBild(u) {
    const n = Math.min(19, (u * 20) | 0), s = this.s, g = Math.ceil(s * 1.9); let k = this.bombenBilder[n]; if (!k) { const l = leinwand(g, g); k = this.bombenBilder[n] = { l, c: l.getContext('2d'), da: -1 }; }
    if (k.da < 0 || this.t - k.da > 0.03) { k.da = k.da < 0 ? this.t - (n & 1) * 0.017 : this.t; k.c.clearRect(0, 0, g, g); k.c.save(); this.welt.bombe(k.c, g / 2, g * 0.55, s, this.t, (n + 0.5) / 20); k.c.restore(); } return k.l;
  }
  malBombe(b, z, dt, oben) {
    const { c, s, X0, Y0, t } = this; let x = X0 + (b.x + 0.5) * s, y = Y0 + (b.y + 0.5) * s; const zu = b.zuender || R.zuender, u = klemme(1 - b.rest / zu, 0, 1);
    if (b.art === 1) { const p = z.spieler.find(q => q.kartoffel && q.lebt) || z.spieler.find(q => q.id === b.besitzer); if (p) { x = X0 + (p.x + 0.5) * s; y = Y0 + (p.y + 0.5) * s; } kartoffelBild(c, x, y - s * (1.12 + Math.abs(Math.sin(t * 5)) * 0.08), s * 0.95, t, u); return; }
    let m = this.popp.get(b.id); if (!m) { m = { u: 0, x: b.x, y: b.y, weg: 0, da: t }; for (const [k, a] of this.popp) if (a.da < t - 0.001 && t - a.da < 0.4 && !b.r && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < 0.6) { m.u = a.u; this.popp.delete(k); break; } this.popp.set(b.id, m); }
    m.u = Math.min(1, m.u + dt / 0.16); const weg = Math.abs(b.x - m.x) + Math.abs(b.y - m.y); if (weg < 1.5) m.weg += weg; m.x = b.x; m.y = b.y; m.da = t; if (this.popp.size > 90) for (const [k, a] of this.popp) if (t - a.da > 1) this.popp.delete(k);
    let g = s * misch(0.55, 1, federn(m.u)) * (b.art === 2 ? 0.7 : 1); const k = this.bombenBild(u), zeig = (X, Y, G) => { const v = G / s; c.drawImage(k, X - k.width / 2 * v, Y - k.height * 0.55 * v, k.width * v, k.height * v); }, besitzer = z.spieler.find(q => q.id === b.besitzer), farbe = FARBEN[besitzer?.farbe] || FARBEN[7];
    if (oben) {
      const f = b.flug, q = klemme(f.u, 0, 1), bx = X0 + (misch(f.x0, f.x1, q) + 0.5) * s, by = Y0 + (misch(f.y0, f.y1, q) + 0.5) * s, hoch = Math.sin(q * Math.PI);
      c.fillStyle = `rgba(12,8,30,${0.34 - hoch * 0.14})`; c.beginPath(); c.ellipse(bx, by + s * 0.28, s * (0.34 - hoch * 0.1), s * (0.15 - hoch * 0.04), 0, 0, TAU); c.fill();
      c.save(); c.translate(bx, by - hoch * s * (z.welt === 'mond' && z.eigenheit ? 2.3 : 1.25)); c.rotate((f.x1 - f.x0 >= 0 ? 1 : -1) * q * TAU); zeig(0, 0, g * (1 + hoch * 0.22)); c.restore(); return;
    }
    c.fillStyle = 'rgba(12,8,30,.3)'; c.beginPath(); c.ellipse(x + s * 0.04, y + s * 0.3, g * 0.38, g * 0.15, 0, 0, TAU); c.fill();
    c.strokeStyle = farbe.voll; c.lineWidth = Math.max(1.5, s * 0.055); c.beginPath(); c.ellipse(x, y + s * 0.28, g * 0.42, g * 0.17, 0, 0, TAU); c.stroke();
    c.save(); if (b.art === 2) c.globalAlpha = 0.85;
    const beine = z.regel === 'beine' && b.art === 0;
    if (beine) { const a = m.weg * 9; c.lineCap = 'round'; for (const v of [-1, 1]) { const h = Math.max(0, Math.sin(a + v * Math.PI / 2)) * s * 0.1, fx = x + v * s * 0.15 + Math.cos(a + v * Math.PI / 2) * s * 0.06, fy = y + s * 0.42 - h; c.beginPath(); c.moveTo(x + v * s * 0.13, y + s * 0.16); c.lineTo(fx, fy); c.strokeStyle = UMRISS; c.lineWidth = Math.max(2, s * 0.09); c.stroke(); c.beginPath(); c.ellipse(fx + v * s * 0.05, fy, s * 0.11, s * 0.065, 0, 0, TAU); fuelle(c, farbe.voll, UMRISS, Math.max(1, s * 0.045)); } y -= s * 0.1; }
    if (b.r || beine) { const a = m.weg * 5; c.translate(x, y - Math.abs(Math.sin(a)) * s * 0.07); c.rotate(Math.sin(a) * 0.28); zeig(0, 0, g); } else zeig(x, y, g);
    c.restore();
    if (b.fern) { const an = Math.sin(t * 7) > 0; c.beginPath(); c.arc(x + s * 0.27, y - s * 0.27, s * 0.11, 0, TAU); fuelle(c, an ? '#ff3b2b' : '#fff', UMRISS, Math.max(1, s * 0.045)); }
  }

  merk(p) { let m = this.figuren.get(p.id); if (!m) { m = { x: p.x, y: p.y, bild: null, bc: null, da: -1, schl: -1, gang: 0, still: 1, spruch: -1, spruchT: 0, text: '', textT: 9 }; this.figuren.set(p.id, m); } return m; }
  inGefahr(p, z) {
    if (p.kartoffel) return true; const x = Math.round(p.x), y = Math.round(p.y);
    for (const b of z.bomben) { if (b.flug || b.rest > 75 || b.art === 1) continue; const bx = Math.round(b.x), by = Math.round(b.y), dx = x - bx, dy = y - by; if (dx && dy) continue; const n = Math.abs(dx + dy); if (n > b.weite) continue; let frei = true; for (let k = 1; k < n; k++) if (z.feld[(by + Math.sign(dy) * k) * z.w + bx + Math.sign(dx) * k]) { frei = false; break; } if (frei) return true; }
    return false;
  }
  malSpieler(p, z, lobby, ids, dt, teams) {
    const { c, s, X0, Y0, t, welt, F } = this, cx = X0 + (p.x + 0.5) * s, cy = Y0 + (p.y + 0.5) * s, f = FARBEN[p.farbe] || FARBEN[0], m = this.merk(p);
    const weg = Math.abs(p.x - m.x) + Math.abs(p.y - m.y); m.x = p.x; m.y = p.y; if (weg > 0.0005 && weg < 1.2) { m.gang = (m.gang + weg * 0.95) % 1; m.still = 0; } else m.still += dt;
    if (!p.lebt) { if (p.geist) { if (p.geisterPause <= 0) this.welt.bombe(c, cx + s * 0.3, cy + s * 0.16, s * 0.4, t, 0.1); geistBild(c, cx, cy, s, p, f, t); return; } if (p.totSeit < 0 || p.totSeit >= RAUS) return; }
    const eigen = ids.includes(p.id), tot = !p.lebt; F.farbe = f; F.hut = p.hut; F.blick = p.blick || 3; F.gang = m.still < 0.09 && !tot ? m.gang : -1; F.t = t; F.z = zufall(p.id, 7); F.u = tot ? p.totSeit / RAUS : 0;
    const feiert = lobby && (lobby.phase === 'rundenende' || lobby.phase === 'sieger') && lobby.letzteSieger?.includes(p.id); F.stimmung = tot ? 'raus' : feiert ? 'jubel' : this.inGefahr(p, z) ? 'angst' : 'normal';
    if (tot) { c.save(); welt.figur(c, cx, cy, s, F); c.restore(); return; }   // wirbelt weit herum, passt in kein Zwischenbild
    if (!m.bild) { m.bild = leinwand(s * 2, s * 2.4); m.bc = m.bild.getContext('2d'); m.da = -1; }
    /* Das Figurenbild wird 30-mal je Sekunde erneuert, bei Drehung oder neuer Stimmung sofort; der Ort wandert in jedem Bild */
    const bx = Math.floor(s), by = Math.floor(s * 1.65), schl = F.blick * 100 + STIMMUNGEN.indexOf(F.stimmung) * 10 + (F.gang >= 0 ? 1 : 0); if (schl !== m.schl || t - m.da > 0.03 || m.da < 0) { const k = m.bc; k.clearRect(0, 0, m.bild.width, m.bild.height); k.save(); welt.figur(k, bx, by, s, F); k.restore(); m.da = m.da < 0 ? t - (p.id & 1) * 0.017 : t; m.schl = schl; }   // versetzt, damit nicht alle im selben Bild dran sind
    const team = teams && TEAMS[p.team] ? p.team : -1, rb = Math.ceil(s * 1.24), rh = Math.ceil(s * 0.72), ring = this.bild(`r${p.farbe}|${eigen}|${team}`, rb, rh, k => this.ringBild(k, rb, rh, f, eigen, team));
    c.drawImage(ring, cx - rb / 2, cy + s * 0.34 - rh * 0.46);
    if (eigen) { const a = 0.5 + 0.5 * Math.sin(t * 4); c.globalAlpha = 0.35 + 0.45 * a; c.strokeStyle = '#fff'; c.lineWidth = Math.max(1, s * 0.05); c.beginPath(); c.ellipse(cx, cy + s * 0.34, s * (0.5 + 0.05 * a), s * (0.24 + 0.03 * a), 0, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    const huepf = feiert ? Math.abs(Math.sin(t * 7 + p.id)) * s * 0.18 : 0;
    if (p.schutz > 0) c.globalAlpha = 0.62 + 0.38 * Math.sin(t * 22); c.drawImage(m.bild, cx - bx, cy - by - huepf); c.globalAlpha = 1;
    if (p.schutz > 0) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = Math.max(1, s * 0.045); for (const v of [0, Math.PI]) { c.beginPath(); c.ellipse(cx, cy - s * 0.1, s * 0.52, s * 0.62, 0, t * 5 + v, t * 5 + v + 1.6); c.stroke(); } }
    if (p.schild) { const g = Math.ceil(s * 0.52), d = this.bild('deckel', g, g, k => { const x = g / 2, r = g * 0.4, u = Math.max(1, g * 0.09); k.beginPath(); k.arc(x, x, r, 0, TAU); fuelle(k, '#dfe6f0', UMRISS, u); k.beginPath(); k.arc(x, x, r * 0.62, 0, TAU); fuelle(k, '#b3bfd1', null); k.beginPath(); k.arc(x, x, r * 0.72, 3.2, 4.6); fuelle(k, null, '#fff', u); k.beginPath(); k.arc(x, x, r * 0.26, 0, TAU); fuelle(k, '#e8382d', UMRISS, u * 0.8); }); c.drawImage(d, cx + (F.blick === 2 || F.blick === 1 ? -0.56 : 0.08) * s, cy - s * 0.08); }
    if (p.starr > 0) for (let k = 0; k < 3; k++) { const a = t * 6 + k * TAU / 3; zeichenPfad(c, '★', cx + Math.cos(a) * s * 0.36, cy - s * 0.72 + Math.sin(a) * s * 0.12, s * 0.1); fuelle(c, '#ffe14a', UMRISS, Math.max(1, s * 0.035)); }
    if (p.leiden > 0 && (p.leidenRest > 100 || Math.sin(t * 18) > -0.2)) { const g = Math.ceil(s * 0.72), k = this.bild('l' + p.leiden, g, g, q => leidenBild(q, p.leiden, g * 0.5, g * 0.42, g * 0.34)); c.drawImage(k, cx + s * 0.2, cy - s * 1.02 + Math.sin(t * 6) * s * 0.03); }
  }
  ringBild(k, b, h, f, eigen, team) {
    const s = this.s, x = b / 2, y = h * 0.46, d = Math.max(1.5, s * 0.075), hell = f.id === 'kohle' ? f.hell : f.voll;
    k.fillStyle = 'rgba(12,8,30,.32)'; k.beginPath(); k.ellipse(x + s * 0.03, y + s * 0.02, s * 0.4, s * 0.18, 0, 0, TAU); k.fill();
    if (team >= 0) { k.beginPath(); k.ellipse(x, y, s * 0.53, s * 0.26, 0, 0, TAU); fuelle(k, null, UMRISS, d * 1.7); fuelle(k, null, TEAMS[team].farbe, d); }
    k.beginPath(); k.ellipse(x, y, s * 0.42, s * 0.19, 0, 0, TAU); fuelle(k, null, eigen ? '#fff' : UMRISS, d * 2.1); fuelle(k, null, hell, d);
    zeichenPfad(k, f.zeichen, x, y + s * 0.2, s * 0.115); fuelle(k, null, eigen ? '#fff' : UMRISS, d * 1.5); k.fillStyle = hell; k.fill();
  }

  /* ----- Schilder und Texte ----- */
  malNamen(z, ids, anfang, teams) {
    const { s, X0, Y0, dpr } = this, gross = s / dpr >= 34; if (!anfang && !gross) return; const px = Math.round(klemme(s * 0.27, 10 * dpr, 15 * dpr));
    for (const p of z.spieler) { if (!p.lebt || !p.name || (ids.includes(p.id) && (anfang || ids.length < 2)) || (!anfang && p.ki >= 0)) continue; const f = FARBEN[p.farbe] || FARBEN[0], team = teams && TEAMS[p.team], k = this.schild(p.name, px, '#ffffff', f.zeichen, null, team ? team.farbe : f.id === 'kohle' ? f.hell : f.voll), halb = Math.min(k.width / 2, this.w * s / 2);
      this.setz(k, klemme(X0 + (p.x + 0.5) * s, X0 + halb, X0 + this.w * s - halb), Y0 + (p.y - 0.72) * s, anfang ? 1 : 0.8); }
  }
  malDuBist(eigene, z) {
    const { c, s, X0, Y0, t, dpr } = this, aus = klemme((100 - z.tick) / 20, 0, 1), px = Math.round(klemme(s * 0.4, 15 * dpr, 24 * dpr));
    for (const p of eigene) {
      if (!p.lebt) continue; const f = FARBEN[p.farbe] || FARBEN[0], x = X0 + (p.x + 0.5) * s, unten = Y0 + p.y * s < s * 1.4 + px * 1.9 + s * 0.6, m = unten ? -1 : 1, hub = Math.abs(Math.sin(t * 5)) * s * 0.22, yk = Y0 + (p.y + 0.5) * s, y = unten ? yk + s * 0.72 + hub : yk - s * 1.12 - hub, a = s * 0.3;
      c.globalAlpha = aus; const pu = (t * 0.9) % 1; c.strokeStyle = '#fff'; c.lineWidth = Math.max(2, s * 0.09 * (1 - pu)); c.globalAlpha = aus * (1 - pu); c.beginPath(); c.ellipse(x, yk + s * 0.1, s * (0.5 + pu * 0.8), s * (0.45 + pu * 0.7), 0, 0, TAU); c.stroke(); c.globalAlpha = aus;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - a, y - m * a * 1.1); c.lineTo(x - a * 0.42, y - m * a * 1.1); c.lineTo(x - a * 0.42, y - m * a * 1.9); c.lineTo(x + a * 0.42, y - m * a * 1.9); c.lineTo(x + a * 0.42, y - m * a * 1.1); c.lineTo(x + a, y - m * a * 1.1); c.closePath(); c.lineJoin = 'round'; fuelle(c, null, UMRISS, Math.max(4, s * 0.16)); fuelle(c, f.id === 'kohle' ? f.hell : f.voll, '#fff', Math.max(2, s * 0.07)); c.globalAlpha = 1;
      this.setz(this.schild(eigene.length > 1 ? p.name : 'Das bist du', px, UMRISS, null, '#ffffff'), x, y - m * (a * 1.9 + px * 0.95 + s * 0.05), aus);
    }
  }
  malText(z, ids, dt) {
    const { c, s, X0, Y0, dpr } = this; for (const p of z.spieler) {
      const m = this.figuren.get(p.id); if (!m) continue; const x = X0 + (p.x + 0.5) * s, y = Y0 + (p.y + 0.5) * s;
      if (m.textT < 1.5) { m.textT += dt; const px = Math.round(klemme(s * 0.34, 12 * dpr, 20 * dpr)); this.setz(this.schild(m.text, px, m.textF), x, y - s * (1.05 + Math.min(1, m.textT) * 0.5), klemme((1.5 - m.textT) * 3, 0, 1)); }
      if (m.spruch >= 0) {
        m.spruchT += dt; if (m.spruchT > 2.4) { m.spruch = -1; continue; } const px = Math.round(klemme(s * 0.4, 14 * dpr, 24 * dpr)), k = this.schild(SPRUECHE[m.spruch], px, UMRISS, null, '#fff'), g = federn(klemme(m.spruchT / 0.18, 0, 1)), Y = y - s * 1.25 - px * 0.5, a = klemme((2.4 - m.spruchT) * 5, 0, 1);
        c.globalAlpha = a; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - px * 0.35, Y + px * 0.4); c.lineTo(x + px * 0.4, Y + px * 0.4); c.lineTo(x + px * 0.05, Y + px * 1.35 * g); c.fill(); c.globalAlpha = 1; this.setz(k, x, Y, a, Math.max(0.05, g));
      }
    }
  }
  malWarnung(q) {
    const texte = WARNUNG[q.art]; if (!texte) return; const { c, s, X0, Y0, w, h, t, dpr, B } = this, r = q.r | 0, px = Math.round(klemme(Math.min(s * 0.72, B * 0.055, Y0 * 0.5), 13 * dpr, 40 * dpr)), an = 0.5 + 0.5 * Math.sin(t * 9);
    if (r) { /* laufende Winkel auf der Seite, von der es kommt */
      const waag = r === 2 || r === 4, n = waag ? h : w, d = r === 2 || r === 3 ? 1 : -1, a = s * 0.3; c.lineCap = c.lineJoin = 'round';
      for (let k = 0; k < n; k += 2) for (let j = 0; j < 3; j++) { const v = (j + t * 2.2) % 3, l = (d > 0 ? -1 + v * 0.75 : (waag ? w : h) - v * 0.75) + 0.5, x = X0 + (waag ? l : k + 0.5) * s, y = Y0 + (waag ? k + 0.5 : l) * s; c.globalAlpha = Math.sin(v / 3 * Math.PI); c.beginPath(); if (waag) { c.moveTo(x - d * a * 0.5, y - a); c.lineTo(x + d * a * 0.5, y); c.lineTo(x - d * a * 0.5, y + a); } else { c.moveTo(x - a, y - d * a * 0.5); c.lineTo(x, y + d * a * 0.5); c.lineTo(x + a, y - d * a * 0.5); } fuelle(c, null, UMRISS, s * 0.26); fuelle(c, null, '#ffe14a', s * 0.15); }
      c.globalAlpha = 1;
    }
    const k = this.schild((q.art === 'dunkel' || !r ? texte[0] : texte[r]) || texte[0], px, UMRISS, null, '#ffe14a'), g = 1 + an * 0.05, b = k.width * g, H = k.height * g, y = Math.max(H / 2 + px * 0.16, Y0 - H / 2 - px * 0.2),   // über dem Spielfeld, die oberste Reihe bleibt frei
      x = X0 + w * s / 2;
    c.fillStyle = UMRISS; c.beginPath(); c.roundRect(x - b / 2 - px * 0.16, y - H / 2 - px * 0.16, b + px * 0.32, H + px * 0.32, H); c.fill(); this.setz(k, x, y, 1, g);
  }

  /* Dunkelheit und Nebel: grobe Maske mit ausgestanzten Lichtern, weich hochskaliert */
  malSicht(z, ids, dt) {
    let sieht = false; for (const p of z.spieler) if (p.lebt && ids.includes(p.id)) sieht = true; this.sicht += ((sieht ? 1 : 0) - this.sicht) * Math.min(1, dt * 3);
    const nebel = z.regel === 'nebel' ? this.sicht : 0, dunkel = klemme(z.dunkel || 0, 0, 1) * misch(0.55, 0.93, this.sicht); if (nebel < 0.02 && dunkel < 0.02) return;
    const { c, s, X0, Y0, t, q, mc: m, maske } = this, b = maske.width, h = maske.height;
    if (!this.licht) { const k = this.licht = leinwand(96, 96), l = k.getContext('2d'), v = l.createRadialGradient(48, 48, 0, 48, 48, 48); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(0.62, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)'); l.fillStyle = v; l.fillRect(0, 0, 96, 96); const n = this.schwade = leinwand(96, 96), o = n.getContext('2d'), e = o.createRadialGradient(48, 48, 0, 48, 48, 48); e.addColorStop(0, 'rgba(255,255,255,.8)'); e.addColorStop(1, 'rgba(255,255,255,0)'); o.fillStyle = e; o.fillRect(0, 0, 96, 96); }
    const loch = (x, y, r, a = 1) => { const R2 = r * s * q; m.globalAlpha = a; m.drawImage(this.licht, (X0 + (x + 0.5) * s) * q - R2, (Y0 + (y + 0.5) * s) * q - R2, R2 * 2, R2 * 2); };
    const male = (farbe, alpha, sichtweite, andere) => {
      m.globalCompositeOperation = 'source-over'; m.globalAlpha = 1; m.clearRect(0, 0, b, h); m.fillStyle = farbe; m.fillRect(0, 0, b, h);
      if (andere < 0.5) { for (let k = 0; k < 12; k++) { const r = (3 + zufall(k, 1) * 3) * s * q, x = ((zufall(k, 2) + t * 0.012 * (k % 2 ? 1 : -1) + 9) % 1) * (b + 2 * r) - r, y = zufall(k, 3) * h; m.globalAlpha = 0.5; m.drawImage(this.schwade, x - r, y - r * 0.4, r * 2, r * 0.8); } }
      m.globalCompositeOperation = 'destination-out'; for (const p of z.spieler) if (p.lebt && ids.includes(p.id)) for (let k = 0; k < 3; k++) loch(p.x + Math.sin(t * 1.3 + k * 2.1) * 0.12, p.y - 0.15 + Math.cos(t * 1.1 + k * 2.1) * 0.12, sichtweite);
      if (andere > 0.5) for (const o of z.bomben) loch(o.x, o.y, 1.25 + 0.12 * Math.sin(t * 9 + o.id), 0.8); for (const f of z.flammen) loch(f.i % z.w, (f.i / z.w) | 0, 1.1, andere * f.rest / R.flamme);
      m.globalCompositeOperation = 'source-over'; c.globalAlpha = alpha; c.drawImage(maske, 0, 0, b / q, h / q); c.globalAlpha = 1;
    };
    if (nebel >= 0.02) male('#c3ccd6', 0.985 * nebel, 2.9, 0.4);
    if (dunkel >= 0.02) {
      male('#050817', dunkel, 2.7, 1); const nah = (a, X, Y, r) => (a.x - X) ** 2 + (a.y - Y) ** 2 < r * r, hell = p => z.bomben.some(o => nah(p, o.x, o.y, 1.1)) || z.flammen.some(f => nah(p, f.i % z.w, (f.i / z.w) | 0, 1)) || z.spieler.some(o => o.lebt && ids.includes(o.id) && nah(p, o.x, o.y, 2.3));
      if (z.dunkel > 0.5) for (const p of z.spieler) { /* von den anderen glimmen nur die Augen */
        if (!p.lebt || ids.includes(p.id) || p.blick === 1 || (t * 0.7 + p.id * 0.37) % 1 < 0.06 || hell(p)) continue; const d = p.blick === 2 ? 0.1 : p.blick === 4 ? -0.1 : 0; c.fillStyle = '#fff'; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(X0 + (p.x + 0.5 + d + k * 0.12) * s, Y0 + (p.y + 0.24) * s, s * 0.065, s * 0.09, 0, 0, TAU); c.fill(); }
      }
    }
  }

  /* ----- Ereignisse: nur Zierde, das Spiel steht vollständig im Zustand ----- */
  ereignis(ev, z) {
    const e = this.eff, [k, a, b] = ev, w = this.w || 1, f = this.welt?.farben, fig = id => z?.spieler.find(p => p.id === id), x = a % w, y = (a / w) | 0; if (!f) return;
    switch (k) {
      case 'bumm': e.bumm(a, b, ev[4] || 2, this.welt.flammenfarben); break;
      case 'weg': e.brocken(x, y, f.akzent, f.licht); break;
      case 'ding': { const d = DINGE[b], p = fig(a); e.glitzer(ev[3], ev[4], b === 9 ? '#8460a8' : '#ffd23e'); if (d && p) this.sag(p, d.name, b === 9 ? '#d9a8ff' : '#ffe27a'); break; }
      case 'dingweg': e.staub(x, y, 4, '#6b5a50'); break;
      case 'tod': e.glitzer(ev[3], ev[4], FARBEN[fig(a)?.farbe]?.voll || '#fff', 12); e.ring(ev[3], ev[4], '#fff', 1.1, 0.4); e.wackle(0.25); break;
      case 'schild': { const p = fig(a); if (p) { e.ring(p.x, p.y, '#fff', 0.9, 0.4); e.glitzer(p.x, p.y, '#dfe6f0', 10); this.sag(p, 'Topfdeckel weg', '#dfe6f0'); } break; }
      case 'tritt': case 'wurf': e.staub(a, b, 5); break;
      case 'landet': e.staub(a, b, 8); break;
      case 'huepft': case 'verpufft': e.staub(a, b, 6); break;
      case 'prallt': e.ring(a, b, '#fff', 0.55, 0.22); e.staub(a, b, 4); break;
      case 'schubs': this.reist.set(b, { x, y, t: this.t, dauer: 0.22, hoch: 0 }); e.staub(x, y, 3); break;
      case 'streut': { const p = a < 0 ? z?.wesen[0] : fig(a); if (p) this.reist.set(b, { x: p.x, y: p.y, t: this.t, dauer: 0.42, hoch: 1.1 }); break; }
      case 'gezupft': { const p = fig(a), d = DINGE[b]; e.staub(ev[3], ev[4], 6, '#b9b2c4'); if (d && p) { e.glitzer(ev[3], ev[4], '#ffd23e', 5); this.sag(p, d.name + ' weg', '#ffb36b'); } break; }
      case 'gewachsen': e.brocken(x, y, f.boden, f.akzent); break;
      case 'leiden': { const p = fig(a), l = LEIDEN[b]; if (p && l) this.sag(p, l.name, '#d9a8ff'); break; }
      case 'schleuder': e.wackle(1); this.schwung = { r: a, t: this.t }; break;
      case 'sauger': e.staub(a, b, 6, '#b9b2c4'); break;
      case 'saugerkaputt': e.qualm(a, b); e.wackle(0.2); break;
      case 'rohr': e.ring(ev[2], ev[3], f.akzent, 0.8, 0.35); e.ring(ev[4], ev[5], f.akzent, 0.8, 0.35); e.staub(ev[2], ev[3], 5); e.staub(ev[4], ev[5], 5); break;
      case 'spross': this.sprossMax.delete(a); break;
      case 'kartoffel': { const p = fig(a); if (p) { e.ring(p.x, p.y, '#ff6a2b', 0.9, 0.35); this.sag(p, 'Heiß!', '#ffb36b'); } break; }
      case 'geist': { const p = fig(a); if (p) e.ring(p.x, p.y, '#fff', 0.8, 0.5); break; }
      case 'spruch': { const p = fig(a); if (p && SPRUECHE[b]) { const m = this.merk(p); m.spruch = b; m.spruchT = 0; } break; }
      case 'rundenende': for (const id of a || []) { const p = fig(id); if (p) e.konfetti(p.x, p.y, 22); } break;
      case 'sieger': for (const id of a || []) { const p = fig(id); if (p) e.konfetti(p.x, p.y, 60); } break;
    }
  }
  /* Kurzer Hinweis über der eigenen Figur */
  sag(p, text, farbe) { if (!this.ids?.includes(p.id)) return; const m = this.merk(p); m.text = text; m.textF = farbe; m.textT = 0; }
}

/* ---------- Vorschaubilder für die Oberfläche ---------- */
function richte(canvas) {
  const d = Math.min(window.devicePixelRatio || 1, 2); if (canvas.clientWidth) { const b = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d); if (canvas.width !== b) canvas.width = b; if (canvas.height !== h) canvas.height = h; }
  const c = canvas.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, canvas.width, canvas.height); return c;
}
export function malFigur(canvas, weltId, { farbe = 0, hut: h = 0, blick = 3, t = 0, stimmung = 'normal', gang = -1, u = 0 } = {}) {
  const c = richte(canvas), w = BILDER[weltId] || BILDER.teich, B = canvas.width, H = canvas.height, s = Math.min(B / 1.2, H / (stimmung === 'jubel' ? 2.02 : 1.72)), cx = B / 2, cy = H - s * 0.52;
  c.fillStyle = 'rgba(12,8,30,.25)'; c.beginPath(); c.ellipse(cx, cy + s * 0.36, s * 0.38, s * 0.12, 0, 0, TAU); c.fill();
  c.save(); w.figur(c, cx, cy, s, { farbe: typeof farbe === 'object' ? farbe : FARBEN[farbe] || FARBEN[0], hut: h, blick, gang, t, z: 0.5, stimmung, u }); c.restore();
}
export function malKarte(canvas, weltId, t = 0) { const c = richte(canvas), w = BILDER[weltId]; if (!w) return; c.save(); w.karte(c, canvas.width, canvas.height, t); c.restore(); }
