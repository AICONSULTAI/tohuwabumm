/* Der Titel als Großbuchstaben-Postkarte: In jedem Buchstaben steckt ein Ort, obendrauf rennt die Kundschaft herum.
   Ab und zu legt jemand etwas ab. Dann hüpfen die Buchstaben. Antippen geht auch. */
import { BILDER } from './welten/index.js';
import { FARBEN, klemme } from './konfig.js';
import { POST, ruhig } from './post.js';

/* Umrisse in einem 142 hohen Kasten, absichtlich schief geschnitten. b = Breite, oben = wo man darauf steht */
const G = {
  T: { b: 102, d: 'M1 9L99 1L102 46L71 48L75 138L27 142L32 51L-1 53Z', oben: 5 },
  O: { b: 104, d: 'M52 0C84-3 104 26 103 70C102 117 82 143 51 142C19 141 0 115 1 69C2 26 21 1 52 0ZM52 45C42 45 37 56 37 71C37 86 42 98 52 98C62 98 67 86 67 71C67 56 62 45 52 45Z', oben: 2 },
  H: { b: 104, d: 'M4 6L41 0L42 49L62 48L59 3L98 5L103 138L63 142L63 93L42 94L43 141L1 138Z', oben: 4 },
  U: { b: 104, d: 'M1 4L40 0L42 82C42 95 46 101 52 101C59 101 62 95 62 82L60 3L99 0L103 84C105 123 84 143 51 143C19 143 0 123 1 84Z', oben: 3 },
  W: { b: 144, d: 'M-1 5L38 0L47 72L56 23L89 21L99 73L105 1L144 6L123 139L85 142L73 91L60 142L21 138Z', oben: 5 },
  A: { b: 108, d: 'M33 3L75 0L109 138L70 142L65 115L42 116L38 142L-2 138ZM53 45L46 82L61 81Z', oben: 2 },
  B: { b: 102, d: 'M2 5L52 0C83 0 95 14 95 36C95 52 88 62 77 67C93 72 104 84 102 103C101 129 83 142 52 141L1 142ZM38 34L38 54C52 55 58 52 58 43C58 35 51 33 38 34ZM38 85L38 108C54 109 63 106 63 96C63 87 54 84 38 85Z', oben: 4 },
  M: { b: 142, d: 'M4 3L45 0L71 60L98 1L138 4L143 139L104 142L102 70L83 113L58 114L40 70L39 142L0 138Z', oben: 3 },
};
const WORT = [...'TOHUWABUMM'], ORT = ['teich', 'freibad', 'mond', 'wohnzimmer', 'schrebergarten', 'kuehlschrank', 'waschsalon', 'finanzamt', 'mond', 'teich'];
const DREH = [-.05, .035, -.02, .045, -.035, .03, -.045, .025, -.03, .04], VERSATZ = [0, 7, -4, 5, -3, 6, -5, 4, -2, 5], TIEFE = 13, LUFT = 20;

export class Schriftzug {
  constructor(canvas) {
    this.cv = canvas; this.c = canvas.getContext('2d'); this.t = 0; this.dran = 0; this.nr = 0; this.bombe = null; this.naechste = 3;
    this.bs = WORT.map((z, i) => ({ i, g: G[z], pfad: null, ort: ORT[i], hub: 0, vy: 0, kipp: 0, vk: 0, bild: document.createElement('canvas'), rahmen: document.createElement('canvas'), malt: -9 }));
    this.leute = [0, 1, 2, 3, 4].map(k => ({ farbe: FARBEN[[0, 1, 2, 4, 5][k]], welt: ['teich', 'mond', 'freibad', 'schrebergarten', 'waschsalon'][k], hut: [4, 5, 9, 0, 3][k], x: 0.1 + k * 0.19, r: k % 2 ? 1 : -1, v: 0.045 + k * 0.007, hoch: 0, vy: 0, warte: 0, z: k * 0.21 }));
    canvas.addEventListener('pointerdown', e => { const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let n = 0, d = 1e9; for (const l of this.bs) { const a = Math.hypot(l.X + l.B / 2 - x, l.Y + l.H / 2 - y); if (a < d) { d = a; n = l.i; } } this.knall(n); });
  }
  /* breit: eine Zeile; schmal: TOHU über WABUMM */
  lege() {
    const B = this.cv.clientWidth, H = this.cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!B || !H) return false; if (this.B === B && this.H === H && this.d === d) return true;
    this.B = B; this.H = H; this.d = d; this.cv.width = B * d; this.cv.height = H * d;
    const zeilen = B / H > 2.6 ? [[0, 10]] : [[0, 4], [4, 10]], zwei = zeilen.length > 1, luft = B * 0.012, s = this.s = klemme(Math.min(H * 0.15, B * 0.1), 20, 50), kopf = this.kopf = s * 1.4;
    const breite = (a, b) => this.bs.slice(a, b).reduce((s, l) => s + l.g.b, 0), ks = zeilen.map(([a, b]) => (B * 0.965 - luft * (b - a - 1)) / breite(a, b));
    /* Bleibt Höhe übrig, werden die Buchstaben gestreckt, fehlt welche, wird alles kleiner */
    const f = (H - kopf - 10) / (ks.reduce((s, k) => s + k * 142, 0) * (zwei ? 1.02 : 1.08)), enge = Math.min(1, f), hoch = klemme(f, 1, 1.8); let y = kopf;
    if (hoch !== this.hoch) { this.hoch = hoch; const m = new DOMMatrix([1, 0, 0, hoch, 0, 0]); for (const l of this.bs) { l.pfad = new Path2D(); l.pfad.addPath(new Path2D(l.g.d), m); } }
    zeilen.forEach(([a, b], n) => {
      const k = ks[n] * enge; let x = (B - breite(a, b) * k - luft * (b - a - 1)) / 2;
      for (let i = a; i < b; i++) { const l = this.bs[i]; l.k = k; l.X = x; l.Y = y + VERSATZ[i] * k; l.B = l.g.b * k; l.H = 142 * hoch * k; l.zeile = n; l.malt = -9; x += l.B + luft; }
      y += 142 * hoch * k * (zwei ? 0.985 : 1);
    });
    return true;
  }
  /* Ein Buchstabe als fertiges Bild. Schatten und weißer Kartenrand bleiben gleich, nur der Ort darin bewegt sich */
  praege(l, t) {
    const k = l.k * this.d, HB = 142 * this.hoch, w = Math.ceil((l.g.b + LUFT * 2 + TIEFE) * k), h = Math.ceil((HB + LUFT * 2 + TIEFE) * k), ein = c => { c.setTransform(k, 0, 0, k, LUFT * k, LUFT * k); c.lineJoin = 'round'; c.lineWidth = 9; return c; };
    if (l.malt < 0) {
      l.bild.width = l.rahmen.width = w; l.bild.height = l.rahmen.height = h; const c = ein(l.rahmen.getContext('2d'));
      c.fillStyle = c.strokeStyle = this.tief; for (let i = TIEFE; i > 0; i -= 1.5) { c.save(); c.translate(i * 0.8, i); c.stroke(l.pfad); c.fill(l.pfad, 'evenodd'); c.restore(); } c.strokeStyle = '#fff'; c.stroke(l.pfad);
    }
    const c = l.bild.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); if (l.malt < 0) c.drawImage(l.rahmen, 0, 0); ein(c); c.save(); c.clip(l.pfad, 'evenodd'); c.fillStyle = POST[l.ort].grund; c.fillRect(-9, -9, l.g.b + 18, HB + 20);
    const mb = Math.max(l.g.b, 128) + 8; c.translate((l.g.b - mb) / 2, -4); try { BILDER[l.ort].karte(c, mb, HB + 8, t + l.i * 3); } catch (e) { if (!l.kaputt) { l.kaputt = true; console.error(l.ort, e); } } c.restore();
    c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(l.pfad); l.malt = t;   // Innenkante nachziehen, sonst frisst die Kantenglättung den Rand an
  }
  knall(n) {
    const l = this.bs[n], x = l.X + l.B / 2;
    for (const o of this.bs) { if (o.zeile !== l.zeile) { o.vy -= 60; continue; } const a = Math.abs(o.X + o.B / 2 - x) / this.B; o.vy -= 420 * Math.max(0, 1 - a * 2.2); o.vk += (o.X + o.B / 2 > x ? 1 : -1) * 3.4 * Math.max(0, 1 - a * 2.6); }
    for (const p of this.leute) { const a = p.x * this.B - x; if (Math.abs(a) < this.B * 0.2) { p.vy = -430 + Math.abs(a); p.r = a > 0 ? 1 : -1; p.warte = 0; } }
    this.wumms = { x, y: l.Y, t: this.t, ort: l.ort };
  }
  kante(x) { let y = this.kopf + 10; for (const l of this.bs) if (l.zeile === 0 && x > l.X - l.B * 0.06 && x < l.X + l.B * 1.06) y = l.Y + l.g.oben * this.hoch * l.k + l.hub + (x - l.X - l.B / 2) * (DREH[l.i] + l.kipp); return y; }
  zeichne(dt) {
    if (!this.lege()) return; const still = ruhig.matches, c = this.c, d = this.d, t = this.t += still ? 0 : dt, tief = getComputedStyle(this.cv).getPropertyValue('--titeltief').trim() || '#14101f';
    if (tief !== this.tief) { this.tief = tief; for (const l of this.bs) l.malt = -9; }
    let frisch = 0; for (const l of this.bs) if (l.malt < 0) { this.praege(l, t); frisch++; } this.zeh = (this.zeh || 0.016) * 0.95 + dt * 0.05; if (!frisch && !still && ++this.nr % (this.zeh > 0.022 ? 5 : 2) === 0) this.praege(this.bs[this.dran = (this.dran + 1) % 10], t);
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, this.B, this.H); const s = this.s;
    for (const l of this.bs) {
      l.vy += (-l.hub * (l.hub > 0 ? 260 : 120) - l.vy * 5) * dt; l.hub += l.vy * dt; l.vk += (-l.kipp * 150 - l.vk * 6) * dt; l.kipp += l.vk * dt;
      c.save(); c.translate(l.X + l.B / 2, l.Y + l.H / 2 + l.hub); c.rotate(DREH[l.i] + l.kipp); c.drawImage(l.bild, -l.B / 2 - LUFT * l.k, -l.H / 2 - LUFT * l.k, l.bild.width / d, l.bild.height / d); c.restore();
    }
    for (const p of this.leute) this.laufe(p, dt, c, s, still); if (!still) this.zuendle(c, s);
  }
  laufe(p, dt, c, s, still) {
    if (!still) {
      if (p.warte > 0) p.warte -= dt; else p.x += p.r * p.v * dt * Math.min(1.6, 900 / this.B);
      if (p.x < 0.03) p.r = 1; if (p.x > 0.97) p.r = -1; p.vy += 1100 * dt; p.hoch += p.vy * dt; if (p.hoch > 0) { p.hoch = 0; p.vy = 0; }
      if (Math.random() < dt * 0.12) p.r *= -1; if (Math.random() < dt * 0.1) p.warte = 0.8;
    }
    const x = p.x * this.B, boden = this.kante(x), steht = still || p.warte > 0; p.y = p.y === undefined || Math.abs(p.y - boden) > 90 ? boden : p.y + (boden - p.y) * Math.min(1, dt * 16);
    try { BILDER[p.welt].figur(c, x, p.y + p.hoch - s * 0.34, s, { farbe: p.farbe, hut: p.hut, blick: steht ? 3 : p.r > 0 ? 2 : 4, gang: steht ? -1 : (this.t * 2.4 + p.z) % 1, t: this.t, z: p.z, stimmung: p.hoch < -4 ? 'angst' : 'normal', u: 0 }); } catch (e) { if (!p.kaputt) { p.kaputt = true; console.error(p.welt, e); } }
  }
  zuendle(c, s) {
    const t = this.t; if (!this.bombe && t > this.naechste) { const p = this.leute[Math.random() * 5 | 0]; this.bombe = { x: p.x * this.B, von: t, welt: p.welt }; p.r *= -1; }
    const b = this.bombe; if (b) {
      const u = (t - b.von) / 2.2; BILDER[b.welt].bombe(c, b.x, this.kante(b.x) - s * 0.3, s * 0.9, t, Math.min(1, u));
      if (u >= 1) { const nah = this.bs.filter(l => l.zeile === 0).sort((p, q) => Math.abs(p.X + p.B / 2 - b.x) - Math.abs(q.X + q.B / 2 - b.x))[0]; this.bombe = null; this.naechste = t + 5 + Math.random() * 5; this.knall(nah.i); }
    }
    const w = this.wumms; if (!w) return; const u = (t - w.t) / 0.42; if (u >= 1) { this.wumms = null; return; }
    const farben = BILDER[w.ort].flammenfarben, r = s * (0.5 + u * 1.7); c.globalAlpha = 1 - u * u;
    for (let k = 0; k < 3; k++) { c.fillStyle = farben[2 - k]; c.beginPath(); for (let i = 0; i <= 22; i++) { const a = i / 22 * Math.PI * 2, q = r * (1 - k * 0.27) * (i % 2 ? 0.66 : 1); c[i ? 'lineTo' : 'moveTo'](w.x + Math.cos(a) * q, w.y + Math.sin(a) * q); } c.fill(); } c.globalAlpha = 1;
  }
}
