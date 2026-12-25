/* Computergegner. Liest nur den Zustand, ändert nichts, würfelt nur aus der eigenen Saat.

   Kern ist eine Gefahrenkarte über die Zeit: je Feld eine 32-Bit-Maske, ein Bit je 6 Schritte (3,2 s Voraus-
   schau, länger als Zünder + Flamme). Darauf sucht flute() Wege in Raum und Zeit, Warten inbegriffen: ein Knoten
   ist (Feld, zusammenhängende begehbare Zeitspanne), gesucht ist jeweils die früheste Ankunft. */
import { FELD, BODEN, DING, LEIDEN, REGELWERK as R, RX, RY, TPS, sek, wuerfel, gegen, klemme } from './konfig.js';
import { tempoVon } from './bewegung.js';
import { vorhersage } from './eigenheiten.js';

const SCHEIBE = 6, SCHEIBEN = 32, SICHT = SCHEIBE * SCHEIBEN, MAXF = 260, NIE = 30000, STROM = 1.25;

/* Was die drei Stärken unterscheidet (Zeiten in Schritten, Anteile 0..1):
   takt zwischen zwei Plänen; reaktion: so alt muss eine fremde Bombe sein, bevor sie auffällt; puffer: Sicherheitsabstand;
   blind: übersehene Bomben, sie fallen erst spaet Schritte vor dem Knall auf, gegen Rundenende werden es um muede mehr;
   irrt: Schätzfehler beim Zünder; leicht: Bomben ohne Fluchtprüfung; ruhe: Pause zwischen zwei Bomben; jagd: Zug zum Gegner;
   fallen: sucht Plätze, die dem Gegner den Ausweg nehmen; enge: bombt, wenn ihm höchstens so viele Auswege bleiben; druck: bombt in seiner Nähe;
   rausch: Zufall in der Zielwahl; traeumt: steht kurz herum; verzug: Trödeln nach dem Legen; umkehr: Zögern beim Wenden; trick: Treten und Werfen */
export const KOENNEN = [
  { takt: 15, reaktion: 34, puffer: 5, blind: 0.2,  spaet: 36, muede: 0.25, irrt: 16, leicht: 0.05,  ruhe: [100, 260], jagd: 0.12, fallen: 0,    enge: 0, druck: 0.22, rausch: 0.4,  traeumt: 0.10, verzug: 12, umkehr: 15, trick: 0 },
  { takt: 10, reaktion: 26, puffer: 8, blind: 0.12, spaet: 36, muede: 0.25, irrt: 7,  leicht: 0.008, ruhe: [25, 90],   jagd: 0.8,  fallen: 0.6,  enge: 3, druck: 0.7, rausch: 0.16, traeumt: 0.012, verzug: 7, umkehr: 9,  trick: 0.3 },
  { takt: 7,  reaktion: 13, puffer: 7, blind: 0.02, spaet: 36, muede: 0.18, irrt: 0,  leicht: 0,     ruhe: [4, 20],    jagd: 1.4,  fallen: 1,    enge: 4, druck: 1,    rausch: 0.05, traeumt: 0,    verzug: 7,  umkehr: 5,  trick: 1 },
];

/* Bits aller Zeitscheiben, die [von, bis) berühren */
function spanne(von, bis) {
  let a = Math.floor(von / SCHEIBE), b = Math.ceil(bis / SCHEIBE); if (a < 0) a = 0; if (b > SCHEIBEN) b = SCHEIBEN; if (b <= a) return 0;
  return (b === 32 ? -1 : (1 << b) - 1) & (a === 0 ? -1 : -1 << a);
}
const erstes = m => 31 - Math.clz32(m & -m);                              // Stelle des niedrigsten gesetzten Bits
const leidenId = p => LEIDEN[p.leiden | 0]?.id;
const streu = (a, b) => { let h = Math.imul(a ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(b + 0x3C6EF372, 0xC2B2AE35); h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };

/* ---------- Gefahrenkarte: ein gemeinsamer Arbeitsspeicher, bei jedem Aufruf neu gefüllt ---------- */
const tod = new Int32Array(MAXF);                                         // hier stirbt man in diesen Zeitscheiben
const zu = new Int32Array(MAXF);                                          // hier kommt man nicht hinein (Block, Bombe)
const auf = new Int16Array(MAXF);                                         // dann ist der weiche Block weg (NIE = bleibt)
const MB = 160, bi = new Int16Array(MB), bt = new Float32Array(MB), bw = new Int16Array(MB), bs = new Uint8Array(MB), bf = new Uint8Array(MB), bauf = new Int16Array(MAXF), bnach = new Int16Array(MB);
let bn = 0, W = 0, H = 0, N = 0;

/* Bewegte Bomben haben einen Fahrplan [Feld, ab wann, Feld, ab wann, …]: Flammen unterwegs zünden sie dort, wo sie dann gerade sind */
const plan = new Array(MB).fill(null), marke = new Int16Array(MAXF);
function nimm(i, t, weite, stachel, fahrplan = null) {
  if (bn >= MB) return; bi[bn] = i; bt[bn] = t; bw[bn] = weite; bs[bn] = stachel ? 1 : 0; bf[bn] = 0; plan[bn] = fahrplan && fahrplan.length > 2 ? fahrplan : null;
  if (!plan[bn]) { bnach[bn] = bauf[i]; bauf[i] = bn; } bn++;
}
const feldUm = (l, t) => { let i = l[0]; for (let k = 2; k < l.length && l[k + 1] <= t; k += 2) i = l[k]; return i; };
function zuendeAn(i, t) { for (let j = bauf[i]; j >= 0; j = bnach[j]) if (!bf[j] && bt[j] > t) bt[j] = t; }
function zuendeUnterwegs(k) {
  const t = bt[k]; for (let j = 0; j < bn; j++) if (plan[j] && !bf[j] && bt[j] > t + R.kette) for (let u = t; u <= t + R.flamme && u < bt[j] - R.kette; u += 5) {
    if (marke[feldUm(plan[j], u)] !== k) continue; bt[j] = u + R.kette; bi[j] = feldUm(plan[j], bt[j]); break;
  }
}
function strahl(z, k, puffer) {
  const t = bt[k], x0 = bi[k] % W, y0 = (bi[k] / W) | 0, m = spanne(t - puffer, t + R.flamme + 2), kette = t + R.kette;
  tod[bi[k]] |= m; marke[bi[k]] = k; zuendeAn(bi[k], kette);
  for (let r = 1; r <= 4; r++) for (let s = 1, x = x0, y = y0; s <= bw[k]; s++) {
    x += RX[r]; y += RY[r]; if (x < 0 || y < 0 || x >= W || y >= H) break;
    const i = y * W + x, f = z.feld[i]; if (f === FELD.FEST) break;
    if (f === FELD.WEICH && t < auf[i]) { if (auf[i] > t + R.flamme) auf[i] = t + R.flamme; if (bs[k]) continue; break; }
    tod[i] |= m; marke[i] = k; zuendeAn(i, kette);
  }
  zuendeUnterwegs(k);
}
const bombeBei = (z, x, y, ausser) => { for (const b of z.bomben) if (b !== ausser && !b.flug && b.art !== 1 && Math.round(b.x) === x && Math.round(b.y) === y) return b; return null; };

const belegt = (z, x, y, b) => x < 0 || y < 0 || x >= W || y >= H || z.feld[y * W + x] !== FELD.LEER || !!bombeBei(z, x, y, b);
/* Letztes Feld vor einer Figur auf der Rollbahn, -1 wenn keine im Weg steht */
function haelt(z, x, y, r, b) {
  for (let n = 0; n < 17; n++) { const X = x + RX[r], Y = y + RY[r]; if (belegt(z, X, Y, b)) return -1; for (const p of z.spieler) if (p.lebt && Math.round(p.x) === X && Math.round(p.y) === Y) return y * W + x; x = X; y = Y; }
  return -1;
}
/* Strömung im Teich: liegende Bomben wandern ab dem 20. Schritt alle 42 Schritte ein Feld weiter. Vor einer Figur
   bleiben sie liegen; ob die dann noch da steht, weiß keiner, also gilt auch das Feld davor als Gefahr (stau) */
let stau = -1, fahrt = null;
function treibe(z, x, y, t, alter, g) {
  stau = -1; fahrt = [y * W + x, 0];
  if (z.welt === 'teich' && z.eigenheit) for (let u = g ? (g.u < 0.5 ? -g.u : 1 - g.u) * 42 : Math.max(0, 20 - alter); u + 21 < t; u += 42) {   // g: Teilstrecke, die schon geglitten ist
    const r = z.boden[y * W + x], X = x + RX[r], Y = y + RY[r]; if (!(r >= 1 && r <= 4) || belegt(z, X, Y, null)) break;
    if (stau < 0) for (const p of z.spieler) if (p.lebt && Math.abs(p.x - X) + Math.abs(p.y - Y) < 0.9) { stau = y * W + x; break; }
    zu[y * W + x] |= spanne(0, u + 24); x = X; y = Y; fahrt.push(y * W + x, u + 21);
  }
  return y * W + x;
}

/* o: { puffer, sieht(b), versatz(b), fremdFern: id (Fernbomben anderer gelten als jederzeit scharf), ohne: Bombe, plus: [{ i, t, weite, stachel }] } */
function baueKarte(z, o) {
  W = z.w; H = z.h; N = W * H; bn = 0;
  for (let i = 0; i < N; i++) { tod[i] = 0; zu[i] = z.feld[i] === FELD.LEER ? 0 : -1; auf[i] = NIE; bauf[i] = -1; marke[i] = -1; }
  for (const b of z.brennt) auf[b.i] = b.rest;
  for (const f of z.flammen) tod[f.i] |= spanne(0, f.rest + 1);
  let fern = null;
  for (const b of z.bomben) {
    if (b.art === 1 || b === o.ohne || (o.sieht && !o.sieht(b))) continue;
    let x = klemme(Math.round(b.x), 0, W - 1), y = klemme(Math.round(b.y), 0, H - 1), t = Math.max(1, b.rest + (o.versatz ? o.versatz(b) : 0)), weite = b.weite, l = null;
    if (b.flug) { x = Math.round(b.flug.x1); y = Math.round(b.flug.y1); if (x < 0 || y < 0 || x >= W || y >= H) continue; t += 12; }
    else if (b.r) {                                                       // rollt: bis zum Hindernis oder zur Explosion verfolgen
      const je = TPS / R.rollen; let r = b.r; l = [y * W + x, 0];
      for (let n = 0; (n + 1) * je < t; n++) {
        if (belegt(z, x + RX[r], y + RY[r], b)) { if (z.regel !== 'flummi') break; r = gegen(r); if (belegt(z, x + RX[r], y + RY[r], b)) break; }
        zu[y * W + x] |= spanne(n * je - 6, (n + 1) * je); x += RX[r]; y += RY[r]; l.push(y * W + x, (n + 0.5) * je);
      }
    } else if (z.eigenheit || z.regel === 'beine') {
      const i = treibe(z, x, y, t, b.zuender - b.rest, b.gleit); x = i % W; y = (i / W) | 0; l = fahrt; if (stau >= 0) nimm(stau, t, weite, b.stachel);
      if (z.warnung && z.warnung.r && z.warnung.rest < t) { const v = vorhersage(z, b); if (v.x !== x || v.y !== y) { nimm(y * W + x, t, weite, b.stachel); const h = haelt(z, x, y, z.warnung.r, b); if (h >= 0) nimm(h, t, weite, b.stachel); } zu[y * W + x] |= spanne(0, z.warnung.rest + 12); x = v.x; y = v.y; if (l && l[l.length - 1] <= z.warnung.rest) l.push(y * W + x, z.warnung.rest + 14); }
      if (z.regel === 'beine') { if (b.gleit) { x = b.gleit.x1; y = b.gleit.y1; } if (t > 45) weite++; }   // läuft wahllos herum: Abstand halten
    }
    nimm(y * W + x, t, weite, b.stachel, l);
    if (b.fern && o.fremdFern !== undefined && b.besitzer !== o.fremdFern) (fern ||= []).push(bn - 1);
  }
  if (o.plus) for (const b of o.plus) { nimm(z.eigenheit ? treibe(z, b.i % W, (b.i / W) | 0, b.t, 0) : b.i, b.t, b.weite + (z.regel === 'beine' && b.t > 45 ? 1 : 0), b.stachel, z.eigenheit ? fahrt : null); if (z.eigenheit && stau >= 0) nimm(stau, b.t, b.weite, b.stachel); }
  for (const p of z.spieler) if (p.lebt && p.kartoffel && p.id !== o.fremdFern) for (const b of z.bomben) if (b.art === 1 && b.rest < 70) nimm(Math.round(p.y) * W + Math.round(p.x), b.rest, b.weite + 1, 0);
  for (;;) {                                                              // in der Reihenfolge der Explosionen, Ketten ziehen vor
    let k = -1; for (let j = 0; j < bn; j++) if (!bf[j] && bt[j] < SICHT && (k < 0 || bt[j] < bt[k])) k = j;
    if (k < 0) break; bf[k] = 1; strahl(z, k, o.puffer | 0);
  }
  if (fern) for (let q = 0; q < fern.length; q++) {                       // Finger am Klingelknopf: durchlaufen ja, stehen bleiben nein. Reißt Nachbarbomben mit
    const k = fern[q], x0 = bi[k] % W, y0 = (bi[k] / W) | 0, m = spanne(o.fernAb ?? 24, SICHT), mit = i => { for (let j = bauf[i]; j >= 0; j = bnach[j]) if (!fern.includes(j)) fern.push(j); }; tod[bi[k]] |= m; mit(bi[k]);
    for (let r = 1; r <= 4; r++) for (let s = 1, x = x0, y = y0; s <= bw[k]; s++) { x += RX[r]; y += RY[r]; if (x < 0 || y < 0 || x >= W || y >= H || z.feld[y * W + x] !== FELD.LEER) break; tod[y * W + x] |= m; mit(y * W + x); }
  }
  for (let i = 0; i < N; i++) if (auf[i] < NIE && z.feld[i] === FELD.WEICH) zu[i] = spanne(0, auf[i] + 2);
  for (let k = 0; k < bn; k++) zu[bi[k]] |= spanne(0, bt[k]);
  const w = z.eigenheit && (z.welle || (z.warnung && z.warnung.art === 'welle' ? z.warnung : null));
  if (w) {                                                                // Welle treibt Figuren bis zu drei Felder ab: Gefahr dort gilt schon hier
    const ab = z.welle ? 0 : w.rest, d = RY[w.r] * W + RX[w.r];
    for (let q = 0; q < N; q++) { const i = d < 0 ? N - 1 - q : q; let m = 0; for (let s = 1, x = i % W, y = (i / W) | 0; s <= 3; s++) { x += RX[w.r]; y += RY[w.r]; if (x < 0 || y < 0 || x >= W || y >= H || z.feld[y * W + x] !== FELD.LEER) break; m |= tod[y * W + x]; } tod[i] |= m & spanne(ab, ab + 110); }
  }
  for (const s of z.schatten) { const m = spanne(s.rest - 6, SICHT); tod[s.i] |= m; zu[s.i] |= m; }
  for (const s of z.sprossen) zu[s.i] |= spanne(s.rest - 6, SICHT);
  if (o.wesen) for (const q of z.wesen) if (q.art === 'sauger' && !(q.kaputt > 0) && z.tick > 60) { const x = Math.round(q.x), y = Math.round(q.y); zu[y * W + x] |= spanne(0, 50); const X = x + RX[q.r | 0], Y = y + RY[q.r | 0]; if (X >= 0 && Y >= 0 && X < W && Y < H) zu[Y * W + X] |= spanne(0, 60); }
  if (z.rest < SICHT) torschluss(z);
}

/* Prüfungen überschreiben die Karte; der Plan holt sich seine danach zurück */
const tod0 = new Int32Array(MAXF), zu0 = new Int32Array(MAXF), auf0 = new Int16Array(MAXF);
const sichere = () => { tod0.set(tod); zu0.set(zu); auf0.set(auf); }, hole = () => { tod.set(tod0); zu.set(zu0); auf.set(auf0); };

/* Reihenfolge der fallenden Blöcke: von außen im Kreis, die Mitte (5×3) zuletzt */
const spiralen = new Map();
function spirale(w, h) {
  let s = spiralen.get(w * 100 + h); if (s) return s;
  const cx = (w - 1) / 2, cy = (h - 1) / 2, l = [], rang = new Int16Array(w * h).fill(NIE);
  const dazu = (x, y) => { if (Math.abs(x - cx) > 2 || Math.abs(y - cy) > 1) { rang[y * w + x] = l.length; l.push(y * w + x); } };
  for (let k = 0; k < Math.ceil(Math.min(w, h) / 2); k++) {
    const x1 = w - 1 - k, y1 = h - 1 - k;
    for (let x = k; x <= x1; x++) dazu(x, k);
    for (let y = k + 1; y <= y1; y++) dazu(x1, y);
    if (y1 > k) for (let x = x1 - 1; x >= k; x--) dazu(x, y1);
    if (x1 > k) for (let y = y1 - 1; y > k; y--) dazu(k, y);
  }
  spiralen.set(w * 100 + h, s = { l, rang }); return s;
}
function torschluss(z) {
  const { l, rang } = spirale(z.w, z.h); let letzter = -1, t = Math.max(0, z.rest) + R.schatten;
  for (const s of z.schatten) if (s.art === FELD.FEST && rang[s.i] < NIE && rang[s.i] > letzter) { letzter = rang[s.i]; t = s.rest + R.torschluss; }
  if (letzter < 0 && z.rest < 0) return;
  for (let k = letzter + 1; k < l.length && t < SICHT; k++) { const i = l[k]; if (z.feld[i] === FELD.FEST) continue; const m = spanne(t - 6, SICHT); tod[i] |= m; zu[i] |= m; t += R.torschluss; }
}

/* ---------- Wegsuche in Raum und Zeit ---------- */
const FACH = 640, POOL = 6000, kopf = new Int16Array(FACH + 1), pNach = new Int16Array(POOL), pKnoten = new Int16Array(POOL);
class Flut {
  constructor() {
    const n = MAXF * SCHEIBEN; this.an = new Int16Array(n); this.vor = new Int16Array(n); this.ab = new Int16Array(n); this.ueber = new Int16Array(n); this.gut = new Uint8Array(n);
    this.liste = new Int16Array(n); this.n = 0; this.start = 0; this.sicher = 0; this.frueh = NIE; this.spaet = 0; this.feld = 0; this.startEnde = 0;
  }
}
const F1 = new Flut(), F2 = new Flut();
const knotenFeld = (F, s) => { const i = s >> 5; return i === N ? F.feld : i; };
/* Ende der begehbaren Zeitspanne eines Knotens in Scheiben, 32 = für immer */
const ende = (F, s) => { if (s >> 5 === N) return F.startEnde; const y = (tod[s >> 5] | zu[s >> 5]) >>> (s & 31); return y ? (s & 31) + erstes(y) : 32; };

/* Wettlauf: ab wann könnte ein Gegner mit freier Bombe jedes Feld zustellen? Wege, auf denen er schneller ist, zählen nicht als Flucht */
const eng = new Int16Array(MAXF), reihe = new Int16Array(MAXF), weit = new Int16Array(MAXF);
/* In wie vielen Schritten hat g wieder eine Bombe zur Hand? NIE = vorerst nicht */
function bewaffnet(z, g) {
  if (leidenId(g) === 'sperre' && g.leidenRest > 90) return NIE; if (g.gelegt < g.bomben) return 0;
  let t = NIE; for (const b of z.bomben) if (b.besitzer === g.id && b.art === 0 && b.rest < t) t = b.fern ? 20 : b.rest; return t > 80 ? NIE : t + 4;
}
function wettlauf(z, gegner) {
  eng.fill(NIE, 0, N);
  for (const g of gegner) {
    const ab = bewaffnet(z, g); if (ab === NIE) continue;
    const je = TPS / tempoVon(g, z), s = Math.round(g.y) * W + Math.round(g.x); weit.fill(-1, 0, N); weit[s] = 0; reihe[0] = s; let n = 1;
    for (let q = 0; q < n; q++) {
      const i = reihe[q], d = weit[i], t = Math.max(8 + d * je, ab); if (t < eng[i]) eng[i] = t; if (d > 9) continue; const x = i % W, y = (i / W) | 0;
      for (let r = 1; r <= 4; r++) { const X = x + RX[r], Y = y + RY[r], j = Y * W + X; if (X < 0 || Y < 0 || X >= W || Y >= H || weit[j] >= 0 || z.feld[j] !== FELD.LEER || zu[j] & 1) continue; weit[j] = d + 1; reihe[n++] = j; }
    }
  }
}

/* p: Figur, v: Tempo, verzug: Schritte, bis sie losläuft, genug: aufhören, sobald so viele dauerhaft sichere Felder erreicht sind */
function flute(F, z, p, v, verzug, genug, streit) {
  const { an, vor, ab, ueber, liste } = F, px = p.x, py = p.y, sx = klemme(Math.round(px), 0, W - 1), sy = klemme(Math.round(py), 0, H - 1), s0 = sy * W + sx, S = N;
  an.fill(NIE, 0, (N + 1) * SCHEIBEN); kopf.fill(-1); F.n = 0; F.sicher = 0; F.frueh = NIE; F.feld = s0; let pn = 0, spaetE = -1;
  const immun = p.schutz > 12 ? ~spanne(0, p.schutz - 6) : -1, h0 = 30 / v, besonders = z.eigenheit && z.boden, rohre = z.rohre && z.rohre.length > 1 ? z.rohre : null;
  const mS = tod[s0] & immun; const startEnde = F.startEnde = mS & 1 ? 0 : mS ? erstes(mS) : 32;
  const start = F.start = S << 5; an[start] = verzug; vor[start] = -1; ab[start] = 0; ueber[start] = s0; F.spaet = start;
  const lege = (s, t) => { if (pn >= POOL || t > FACH) return; pKnoten[pn] = s; pNach[pn] = kopf[t]; kopf[t] = pn++; };
  lege(start, verzug);
  for (let t = verzug; t <= FACH; t++) for (let q = kopf[t]; q >= 0; q = kopf[t]) {
    kopf[t] = pNach[q]; const s = pKnoten[q]; if (an[s] !== t) continue;
    an[s] = t; liste[F.n++] = s;
    const istStart = s === start, i = istStart ? s0 : s >> 5, x = i % W, y = (i / W) | 0, m0 = istStart ? mS : (tod[i] | zu[i]) & (immun | zu[i]);
    let b = istStart ? startEnde : 32; if (!istStart) { const Y = m0 >>> (s & 31); if (Y) b = (s & 31) + erstes(Y); }
    if (b === 32) { F.sicher++; if (t < F.frueh) F.frueh = t; if (genug && F.sicher >= genug) return; }
    if (b > spaetE) { spaetE = b; F.spaet = s; }
    const bis = b === 32 ? NIE : b * SCHEIBE;
    for (let r = 1; r <= 4; r++) {
      const X = x + RX[r], Y = y + RY[r]; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      let n = Y * W + X; if (z.feld[n] === FELD.FEST || (streit && t + 1.6 * h0 > eng[n])) continue;
      let halb = h0, rein = h0; const eis = besonders && z.boden[i] === BODEN.EIS;
      if (besonders) { const c = z.boden[i], d = z.boden[n]; if (c >= 1 && c <= 4) { if (c === r) halb = 30 / (v + STROM); else if (gegen(c) === r) halb = 30 / Math.max(0.6, v - STROM); } if (d >= 1 && d <= 4) { if (d === r) rein = 30 / (v + STROM); else if (gegen(d) === r) rein = 30 / Math.max(0.6, v - STROM); } if (c === BODEN.EIS) halb *= 1.45; if (d === BODEN.EIS) rein *= 1.3; }
      if (istStart) { const dx = px - x, dy = py - y, laengs = r === 2 ? dx : r === 4 ? -dx : r === 3 ? dy : -dy, quer = r === 2 || r === 4 ? Math.abs(dy) : Math.abs(dx); halb = halb * 2 * (0.5 - laengs + quer); if (halb < 0) halb = 0; }
      const T = Math.ceil(halb + rein), eintritt = n;
      if (rohre && z.boden[n] === BODEN.ROHR) {                              // Rohrpost: Eingang UND Ausgang müssen offen sein
        const q = rohre.findIndex(g => g.y * W + g.x === n), g = q >= 0 ? rohre[(q + 1) % rohre.length] : null, m = spanne(t, t + T + 6);
        if (g) { if (((tod[n] & immun) | zu[n]) & m) continue; const j = g.y * W + g.x; if (!(zu[j] & m)) n = j; }
      }
      const M = (tod[n] & immun) | zu[n]; let k = Math.min(31, ((t + halb) / SCHEIBE) | 0);
      while (k < 32) {
        if (M >>> k & 1) { const Y2 = ~M >>> k; if (!Y2) break; k += erstes(Y2); }
        const unter = M & ((k ? 1 << k : 1) - 1), c = unter ? 32 - Math.clz32(unter) : 0, Y3 = M >>> k, e = Y3 ? k + erstes(Y3) : 32;
        const los = Math.max(t, Math.ceil(c * SCHEIBE - (eis ? Math.min(halb, h0 * 0.8) : halb))); if (los + halb > bis) break;
        const da = los + T, sn = n << 5 | c;
        if (da <= FACH && (e === 32 || da <= e * SCHEIBE) && da < an[sn]) { an[sn] = da; vor[sn] = s; ab[sn] = los; ueber[sn] = eintritt; lege(sn, da); }
        k = e;
      }
    }
  }
}
/* gut = von hier aus geht es weiter zu einem dauerhaft sicheren Feld */
function markiere(F) {
  const { liste, gut, vor } = F; for (let k = 0; k < F.n; k++) gut[liste[k]] = ende(F, liste[k]) === 32 ? 1 : 0;
  for (let k = F.n - 1; k >= 0; k--) { const s = liste[k]; if (gut[s] && vor[s] >= 0) gut[vor[s]] = 1; }
}

const WERT = []; for (const [id, w] of Object.entries({ bombe: 24, weite: 22, tempo: 22, stiefel: 17, schleuder: 9, stachel: 12, fern: 13, schild: 27, super: 30, pech: 0 })) WERT[DING[id]] = w;
const NAME = Object.keys(DING), HABE = NAME.map(id => (id === 'bombe' ? 'bomben' : id)), VOLL = { bomben: 8, weite: 10, tempo: 8 };
const NICHTS = Object.freeze({ r: 0, b: false, a: false });

export class Ki {
  constructor(id, staerke = 1, saat = 1) {
    this.id = id; this.staerke = klemme(staerke | 0, 0, 2); this.s = KOENNEN[this.staerke]; this.saat = (saat ^ Math.imul(id + 1, 0x9E3779B1)) >>> 0;
    this.zufall = wuerfel(this.saat); const z = this.zufall;
    this.mut = z(); this.gier = z(); this.vorsicht = klemme(1.1 - this.mut + (z() - 0.5) * 0.6, 0, 1);
    this.zuender = 0; this._neu(-1);
  }
  _neu(tick) {
    this.letzterTick = tick; this.zuender = 0; this.naechster = tick + 1 + (this.saat % this.s.takt); this.weg = []; this.wegAb = []; this.k = 0; this.ziel = -1; this.zielArt = ''; this.r = 0; this.seitWechsel = 99;
    this.bombeAb = tick + (this.staerke === 2 ? 10 : 30); this.traumBis = 0; this.drueckB = false; this.drueckA = false; this.stoss = 0; this.stossBis = 0; this.fest = 0; this.fx = -9; this.fy = -9; this.meide = -1; this.meideBis = 0; this.dichtBis = 0;
    this.wander = -1; this.wanderBis = 0; this.falle = -1; this.falleBis = 0; this.falleWert = 0; this.geistR = 0; this.geistBis = 0;
    this.schlecht = new Int32Array(MAXF);                                 // > tick: kein Sprengplatz; < -tick: geprüft und gut
  }

  denke(z) {
    if (!z || !z.spieler) return NICHTS;
    let ich = null; for (const p of z.spieler) if (p.id === this.id) { ich = p; break; }
    if (!ich) return NICHTS;
    if (z.tick < this.letzterTick || z.tick > this.letzterTick + 90) this._neu(z.tick);
    this.letzterTick = z.tick; this.drueckB = this.drueckA = false;
    if (!ich.lebt) return ich.geist ? this._spuke(z, ich) : NICHTS;
    if (ich.starr > 0) return NICHTS;
    if (z.tick >= this.naechster) { this.naechster = z.tick + this.s.takt + (this.zufall() < 0.3 ? 1 : 0); this._plane(z, ich); }
    const r = this._lenke(z, ich);
    return { r, b: this.drueckB, a: this.drueckA };
  }

  /* ---------- Wahrnehmung ---------- */
  _sicht(z, ich) {                                                        // Optionen für baueKarte: was diese Figur gerade von den Bomben weiß
    const s = this.s, trueb = z.regel === 'nebel' ? 4.5 : z.dunkel > 0.5 ? 3.5 : 99, muede = klemme((z.tick - sek(40)) / sek(45), 0, 1), blind = s.blind + s.muede * muede,
      reaktion = s.reaktion * (z.dunkel > 0.5 ? 1.8 : 1) * (1 + muede);   // lange Runden zehren an der Aufmerksamkeit
    return {
      puffer: s.puffer, fremdFern: this.id, wesen: this.staerke > 0,
      sieht: b => {
        if (b.besitzer === this.id) return true;
        if (Math.max(Math.abs(b.x - ich.x), Math.abs(b.y - ich.y)) > trueb) return false;
        if (b.zuender - b.rest < reaktion && b.rest > R.kette) return false;
        return !(blind && streu(b.id, this.saat) < blind && b.rest > s.spaet);
      },
      versatz: s.irrt ? b => (streu(b.id, this.saat ^ 77) - 0.5) * 2 * s.irrt * Math.min(1, b.rest / 60) : null,
    };
  }
  _gegner(z, ich) {
    let teams = false; for (const p of z.spieler) if (p.team !== z.spieler[0].team) { teams = true; break; }
    const trueb = z.regel === 'nebel' ? 5 : z.dunkel > 0.5 ? 4 : 99; this.freunde = []; const l = [];
    for (const p of z.spieler) {
      if (p === ich || !p.lebt) continue;
      if (teams && ich.team >= 0 && p.team === ich.team) { this.freunde.push(p); continue; }
      if (Math.max(Math.abs(p.x - ich.x), Math.abs(p.y - ich.y)) <= trueb) l.push(p);
    }
    return l;
  }
  _reicht(z, i, j, weite, stachel) {                                      // trifft eine Bombe auf i das Feld j?
    const x = i % W, y = (i / W) | 0, X = j % W, Y = (j / W) | 0; if (i === j) return true; if (x !== X && y !== Y) return false;
    const n = Math.abs(X - x) + Math.abs(Y - y); if (n > weite) return false; const dx = Math.sign(X - x), dy = Math.sign(Y - y);
    for (let s = 1; s < n; s++) { const f = z.feld[(y + dy * s) * W + x + dx * s]; if (f === FELD.FEST || (f === FELD.WEICH && !stachel)) return false; }
    return true;
  }

  /* ---------- Planen ---------- */
  _plane(z, ich) {
    const s = this.s, zuf = this.zufall, tick = z.tick, sicht = this._sicht(z, ich), v = tempoVon(ich, z) * (this.staerke === 2 ? 0.97 : 0.93);
    if (!this.zuender) this.zuender = z.regel === 'turbo' ? sek(1.5) : z.regel === 'flummi' ? sek(3.1) : R.zuender;
    for (const b of z.bomben) if (b.art === 0 && !b.fern) { this.zuender = b.zuender; break; }
    const gegner = this._gegner(z, ich), hier = klemme(Math.round(ich.y), 0, z.h - 1) * z.w + klemme(Math.round(ich.x), 0, z.w - 1);
    const leiden = leidenId(ich), weite = leiden === 'mickrig' ? 1 : ich.super ? Math.max(z.w, z.h) : ich.weite, darf = leiden !== 'sperre', vorrat = ich.bomben - ich.gelegt;
    const waffe = { weite, stachel: ich.stachel };
    if (leiden === 'schiss' && vorrat > 0 && !bombeBei(z, hier % z.w, (hier / z.w) | 0)) sicht.plus = [{ i: hier, t: this.zuender, ...waffe }];
    this.stoss = 0;

    if (this._zuenden(z, ich, gegner, sicht, v)) return;
    baueKarte(z, sicht);
    const pech = []; for (const d of z.dinge) if (d.art === DING.pech && d.i !== hier) { pech.push(d.i, zu[d.i]); zu[d.i] = -1; }
    flute(F1, z, ich, v, 1, 0);
    if (!F1.sicher && pech.length) { for (let k = 0; k < pech.length; k += 2) zu[pech[k]] = pech[k + 1]; flute(F1, z, ich, v, 1, 0); }
    if (!F1.sicher) { this._notfall(z, ich, sicht, v); return; }
    if (F1.startEnde < 32 && gegner.length && this.staerke > 0) {         // Flucht: erst Wege, die mir keiner zustellen kann
      wettlauf(z, gegner); flute(F1, z, ich, v, 1, 0, true); if (!F1.sicher) flute(F1, z, ich, v, 1, 0);
    }
    markiere(F1);
    const gefahr = F1.startEnde < 32;

    if (s.traeumt && !gefahr && tick > this.traumBis && zuf() < s.traeumt) { this.traumBis = tick + 20 + zuf.zahl(this.staerke ? 30 : 70); this._setzeWeg(F1.start, tick); return; }
    if (tick < this.traumBis && !gefahr) return;

    const kannJetzt = darf && vorrat > 0 && tick >= this.bombeAb && !bombeBei(z, hier % W, (hier / W) | 0) && z.feld[hier] === FELD.LEER && !(z.warnung && this.staerke > 0);
    sichere(); if (darf && vorrat > 0 && !gefahr && s.fallen && gegner.length && zuf() < s.fallen) this._lauere(z, ich, gegner, sicht, waffe); else if (tick > this.falleBis) this.falle = -1;
    let ziel = this._waehle(z, ich, gegner, v, hier, waffe, darf, vorrat, gefahr);
    for (let k = 0; k < 5 && ziel.art === 'bombe' && !(this.schlecht[ziel.i] < 0 && -this.schlecht[ziel.i] > tick); k++) {   // Sprengplatz ohne Ausweg? Dann den nächstbesten
      const wege = this._fluchtweg(z, ich, gegner, sicht, v, ziel.i, waffe); hole(); if (wege >= this._noetig(gegner, ziel.i)) { this.schlecht[ziel.i] = -(tick + 40); break; }
      this.schlecht[ziel.i] = tick + 60 + zuf.zahl(40); ziel = this._waehle(z, ich, gegner, v, hier, waffe, darf, vorrat, gefahr);
    }
    const wegVon = this._merkeWeg(ziel.s, tick);

    if (kannJetzt && this._bombe(z, ich, gegner, sicht, v, hier, waffe, ziel, gefahr)) return;
    if (gegner.length && s.trick && !gefahr && zuf() < s.trick && this._kunststueck(z, ich, gegner, sicht, v)) return;
    this.weg = wegVon.weg; this.wegAb = wegVon.ab; this.k = 0; this.ziel = ziel.i; this.zielArt = ziel.art;
  }

  /* Von welchem nahen Feld aus nähme eine Bombe dem nächsten Gegner die Auswege? */
  _lauere(z, ich, gegner, sicht, waffe) {
    let g = null, da = 6.5; for (const q of gegner) { const a = Math.abs(q.x - ich.x) + Math.abs(q.y - ich.y); if (a < da && !q.schild && q.schutz < 60) { da = a; g = q; } }
    if (!g) { if (z.tick > this.falleBis) this.falle = -1; return; }
    const { liste, an, gut } = F1, kand = [], gx = Math.round(g.x), gy = Math.round(g.y);
    for (let q = 0; q < F1.n && an[liste[q]] < 60; q++) {                  // liste ist nach Ankunft sortiert
      const k = liste[q]; if (!gut[k] || ende(F1, k) !== 32) continue; const i = knotenFeld(F1, k), a = Math.abs(i % W - gx) + Math.abs(((i / W) | 0) - gy);
      if (a <= 4 && this.schlecht[i] <= z.tick && !kand.some(c => c.i === i)) kand.push({ i, t: an[k], a });
    }
    kand.sort((a, b) => a.a * 9 + a.t - b.a * 9 - b.t || a.i - b.i); kand.length = Math.min(kand.length, this.staerke === 2 ? 5 : 3);
    if (!kand.length) return; const offen = this._auswege(z, g, sicht, null, null); let best = -1, w = 0;
    for (const c of kand) { const raus = this._auswege(z, g, sicht, [{ i: c.i, t: c.t + this.zuender, ...waffe }], null), W2 = raus >= offen ? 0 : raus === 0 ? 70 : raus <= 2 ? 34 : raus <= 4 ? 16 : 0, u = W2 / (c.t + 30); if (u > w) { w = u; best = c.i; this.falleWert = W2; } }
    this.falle = best; this.falleBis = z.tick + 30; hole();
  }

  /* Bewertet jedes erreichbare Feld: Dinge, Sprengplätze, Nähe zu Gegnern, Rückzug zur Mitte vor Torschluss */
  _waehle(z, ich, gegner, v, hier, waffe, darf, vorrat, gefahr) {
    const s = this.s, zuf = this.zufall, tick = z.tick, dinge = this._dinge ||= new Float32Array(MAXF); dinge.fill(0, 0, N);
    let weichUebrig = 0; for (let i = 0; i < N; i++) if (z.feld[i] === FELD.WEICH) weichUebrig++;
    const spaet = klemme(1 - weichUebrig / (N * 0.3), 0, 1), jagdlust = s.jagd * (0.55 + 0.75 * this.mut) * (0.4 + 0.6 * Math.max(spaet, Math.min(1.3, tick / sek(50)))) * (z.rest < sek(15) ? 2 : 1) * (gegner.length === 1 ? 1.6 : 1);
    for (const d of z.dinge) {
      if (d.art === DING.pech) continue; const habe = ich[HABE[d.art]] | 0, voll = VOLL[HABE[d.art]] ?? 1;
      dinge[d.i] = habe >= voll ? 3 : WERT[d.art] * (0.75 + 0.6 * this.gier) * (voll > 1 ? 1.15 - 0.08 * habe : 1);
    }
    let frei = 0; if (vorrat <= 0) { frei = NIE; for (const b of z.bomben) if (b.besitzer === this.id && b.rest < frei) frei = b.fern ? 60 : b.rest; }
    frei = Math.max(frei, this.bombeAb - tick);
    const rang = z.rest < sek(18) ? spirale(z.w, z.h).rang : null, traeger = z.regel === 'kartoffel', krank = ich.leiden && leidenId(ich) !== 'blitz';
    let bestU = -1e9, best = F1.start, bestArt = 'warten'; const { liste, an, gut } = F1;
    const nah = []; for (const g of gegner) nah.push(g.x, g.y, g.kartoffel ? 1 : 0, g.leiden ? 1 : 0);
    for (let q = 0; q < F1.n; q++) {
      const k = liste[q]; if (!gut[k] || (k !== F1.start && k >> 5 === F1.feld && !gefahr)) continue;   // kein Rundgang zum eigenen Feld
      const i = knotenFeld(F1, k), t = an[k], immer = ende(F1, k) === 32, x = i % W, y = (i / W) | 0; if (i === this.meide && tick < this.meideBis) continue;
      let w = gefahr ? 14 : 1, art = 'weg', spaeter = t;
      const D = dinge[i]; if (D && !(tod[i] & spanne(0, t))) { w += D; art = 'ding'; }
      if (darf && this.schlecht[i] <= tick) {
        const b = this._sprengwert(z, i, waffe, dinge); if (b > 0) { const T = Math.max(t, frei), wb = b * (gefahr ? 0.6 : 1); if (wb / (T + 45) > w / (t + 45)) { w = wb; art = 'bombe'; spaeter = T; } }
      }
      if (gegner.length) {
        let naehe = 0, treff = 0;
        for (let g = 0; g < nah.length; g += 4) {
          const a = Math.abs(nah[g] - x) + Math.abs(nah[g + 1] - y);
          if (ich.kartoffel) { naehe = Math.max(naehe, 40 / (1 + a)); continue; }
          if (nah[g + 2]) { naehe -= 26 / (1 + a); continue; }                // Kartoffelträger: Abstand
          if (nah[g + 3] && !ich.leiden && a < 3) { naehe -= 5; continue; }
          naehe = Math.max(naehe, (krank ? 9 : 7) * jagdlust * (1 - Math.abs(a - (krank ? 0 : 2)) / 22));
          if (a <= waffe.weite && darf && a > 0 && this._reicht(z, i, Math.round(nah[g + 1]) * W + Math.round(nah[g]), waffe.weite, waffe.stachel)) treff = Math.max(treff, 15 * jagdlust * (1 - a / 14));
        }
        w += gefahr ? naehe * 0.4 : naehe; if (treff && frei < 40) { w += treff; if (art === 'weg') art = 'druck'; }
      }
      if (!immer) { if (art === 'weg' || art === 'druck' || (gefahr && art === 'bombe')) continue; w *= 0.55; }
      let raum = 0; for (let r = 1; r <= 4; r++) { const X = x + RX[r], Y = y + RY[r]; if (X >= 0 && Y >= 0 && X < W && Y < H && !(zu[Y * W + X] & 1)) raum++; }
      w *= 0.8 + 0.07 * raum + (raum >= 2 ? 0.06 : -0.1 * this.vorsicht);
      if (rang) { const u = rang[i] === NIE ? 1 : rang[i] / (N - 15); w = w * (0.25 + u) + 14 * u; }
      if (i === this.wander) w += 14;
      if (i === this.falle && immer) { w += this.falleWert * (0.6 + 0.6 * this.mut); art = 'falle'; }
      if (z.eigenheit && z.boden[i] >= 1 && z.boden[i] <= 4) w *= gefahr ? 0.4 : 0.85;   // auf der Strömung lässt sich schlecht warten
      if (i === this.ziel) w *= gefahr ? 1.7 : 1.35;
      if (s.rausch) w *= 1 + (zuf() - 0.5) * 2 * s.rausch;
      const u = w / (spaeter + (gefahr ? 14 : 45)) - t * 1e-4; if (u > bestU) { bestU = u; best = k; bestArt = art; }
    }
    if (bestArt === 'weg' && !gefahr && (tick > this.wanderBis || hier === this.wander)) {             // nichts zu holen: an den Gegner heran oder spazieren, nicht herumstehen
      const gute = []; let nahe = -1, da = 99; const pirsch = gegner.length && zuf() < s.jagd * (0.5 + 0.5 * this.mut);
      for (let q = 0; q < F1.n; q++) {
        const k = liste[q]; if (!gut[k] || an[k] > 260 || ende(F1, k) !== 32) continue; const i = knotenFeld(F1, k); gute.push(i);
        if (pirsch) for (const g of gegner) { const a = Math.abs(Math.abs(g.x - i % W) + Math.abs(g.y - ((i / W) | 0)) - 2) + zuf() * 1.5; if (a < da) { da = a; nahe = i; } }
      }
      if (gute.length) { this.wander = nahe >= 0 ? nahe : zuf.aus(gute); this.wanderBis = tick + 60 + zuf.zahl(70); const k = this.wander; for (let q = 0; q < F1.n; q++) if (knotenFeld(F1, liste[q]) === k && gut[liste[q]] && ende(F1, liste[q]) === 32) best = liste[q]; }
    } else if (tick > this.wanderBis) this.wander = -1;
    return { s: best, i: knotenFeld(F1, best), art: bestArt, u: bestU };
  }
  /* Was eine Bombe auf Feld i an weichen Blöcken holt; schon verlorene zählen nicht, liegende Dinge kosten */
  _sprengwert(z, i, waffe, dinge) {
    const x0 = i % W, y0 = (i / W) | 0; let n = 0, schade = 0;
    for (let r = 1; r <= 4; r++) for (let k = 1, x = x0, y = y0; k <= waffe.weite; k++) {
      x += RX[r]; y += RY[r]; if (x < 0 || y < 0 || x >= W || y >= H) break; const j = y * W + x, f = z.feld[j]; if (f === FELD.FEST) break;
      if (f === FELD.WEICH) { if (auf[j] === NIE) n++; if (waffe.stachel) continue; break; }
      if (dinge[j] > 4) schade += dinge[j] * 0.7;
    }
    return n ? (n === 1 ? 12 : n === 2 ? 20 : n === 3 ? 26 : 30) - schade : 0;
  }

  /* ---------- Bomben legen ---------- */
  /* Bleibt mir nach einer Bombe auf Feld i ein Ausweg, auch wenn Gegner in der Nähe gleichzeitig legen? */
  _fluchtweg(z, ich, gegner, sicht0, v, i, waffe, raum = 1) {
    const sicht = { ...sicht0, sieht: b => sicht0.sieht(b) || (b.zuender - b.rest > 2 && Math.abs(b.x - ich.x) + Math.abs(b.y - ich.y) <= [1, 3, 9][this.staerke]) };   // wer selbst legt, schaut hin
    const s = this.s, eis = z.eigenheit && z.boden && z.boden[i] === BODEN.EIS, p = { x: i % W, y: (i / W) | 0, schutz: 0 }, plus = [{ i, t: this.zuender, ...waffe }];
    baueKarte(z, { ...sicht, plus }); flute(F2, z, p, v, s.verzug + (eis ? 10 : 0), 4); if (F2.sicher < 1) return 0; const viele = F2.sicher;
    if (this.staerke === 0) return viele;
    let nah = false; for (const g of gegner) if (Math.abs(g.x - p.x) + Math.abs(g.y - p.y) <= 9) nah = true;
    if (nah && (this.staerke === 2 || streu(z.tick >> 6, this.saat) < 0.35 + 0.5 * this.vorsicht)) { wettlauf(z, gegner); flute(F2, z, p, v, s.verzug, raum + 1, true); if (F2.sicher < raum || !this._haelt(z, gegner, sicht, v, plus)) return 0; }
    for (const f of this.freunde) {                                       // eigene Leute nicht einsperren
      if (!this._reicht(z, i, Math.round(f.y) * W + Math.round(f.x), waffe.weite, waffe.stachel) && Math.abs(f.x - ich.x) + Math.abs(f.y - ich.y) > 3) continue;
      baueKarte(z, { ...sicht, plus: [plus[0]] }); flute(F2, z, f, tempoVon(f, z) * 0.9, 18, 3); if (F2.sicher < 3) return 0;
    }
    return viele;
  }
  /* Ein Zug weiter: Legt der nächste Gegner vor meinem Versteck eine Bombe, komme ich dann noch heraus? */
  _haelt(z, gegner, sicht, v, plus) {
    let k = -1, t = NIE; for (let q = 0; q < F2.n; q++) { const s = F2.liste[q]; if (ende(F2, s) === 32 && F2.an[s] < t) { t = F2.an[s]; k = s; } }
    const f = knotenFeld(F2, k), fx = f % W, fy = (f / W) | 0, boese = []; if (t > 100) return true;
    for (const g of gegner) {
      const ab = bewaffnet(z, g); if (ab === NIE || Math.abs(g.x - fx) + Math.abs(g.y - fy) > 6) continue;
      const je = TPS / tempoVon(g, z), s = Math.round(g.y) * W + Math.round(g.x); weit.fill(-1, 0, N); weit[s] = 0; reihe[0] = s; let n = 1, best = s, da = 99;
      for (let q = 0; q < n; q++) {
        const i = reihe[q], x = i % W, y = (i / W) | 0, a = Math.abs(x - fx) + Math.abs(y - fy); if (a < da) { da = a; best = i; } if (weit[i] >= 4) continue;
        for (let r = 1; r <= 4; r++) { const X = x + RX[r], Y = y + RY[r], j = Y * W + X; if (X < 0 || Y < 0 || X >= W || Y >= H || weit[j] >= 0 || z.feld[j] !== FELD.LEER || zu[j] & 1) continue; weit[j] = weit[i] + 1; reihe[n++] = j; }
      }
      boese.push({ i: best, t: this.zuender + Math.max(ab, weit[best] * je), weite: g.super ? 17 : g.weite, stachel: g.stachel }); if (boese.length === 2) break;
    }
    if (!boese.length) return true;
    baueKarte(z, { ...sicht, plus: [...plus, ...boese] }); flute(F2, z, { x: fx, y: fy, schutz: 0 }, v, t + 10, 1); return F2.sicher > 0;
  }
  /* Ein Versteck genügt, solange niemand nah genug ist, um es zuzustellen */
  _noetig(gegner, i) { if (this.staerke === 2) return 1; const x = i % W, y = (i / W) | 0; for (const g of gegner) if (Math.abs(g.x - x) + Math.abs(g.y - y) <= 6) return 2; return 1; }
  /* Wie viele sichere Felder bleiben dem Gegner, wenn dort zusätzlich etwas hochgeht? (höchstens 6 gezählt) */
  _auswege(z, g, sicht, plus, ohne) {
    baueKarte(z, { ...sicht, fremdFern: undefined, puffer: 3, plus, ohne }); flute(F2, z, g, tempoVon(g, z), 12, 6); return F2.sicher;
  }
  _bombe(z, ich, gegner, sicht, v, hier, waffe, ziel, gefahr) {
    const s = this.s, zuf = this.zufall, mitte = Math.abs(ich.x - Math.round(ich.x)) + Math.abs(ich.y - Math.round(ich.y)) < 0.3;
    let grund = '';
    if (ziel.art === 'bombe' && ziel.i === hier && mitte) grund = 'block';
    const eigene = [{ i: hier, t: this.zuender, ...waffe }];
    const duell = gegner.length === 1 && z.tick > sek(25), eilig = (z.rest < sek(12) ? 1.8 : 1) * (duell ? 1.5 : 1);   // zu zweit oder kurz vor Schluss wird es mutig
    if (!grund) for (const g of gegner) {
      const a = Math.abs(g.x - ich.x) + Math.abs(g.y - ich.y); if (a > waffe.weite + 3 || a > 8 || g.schutz > 100) continue;
      const trifft = this._reicht(z, hier, Math.round(g.y) * W + Math.round(g.x), waffe.weite, waffe.stachel);
      if (s.fallen && (trifft || a <= 4) && zuf() < s.fallen && !g.schild) {
        const raus = this._auswege(z, g, sicht, eigene, null);
        if (raus <= s.enge + (duell ? 1 : 0) && (raus || this._auswege(z, g, sicht, null, null))) { grund = raus ? 'enge' : 'falle'; if (!raus) break; }
      }
      if (trifft && zuf() < s.druck * (0.6 + 0.8 * this.mut) * eilig * ((ziel.art === 'druck' && ziel.i === hier) || duell ? 1 : 0.3)) grund ||= 'druck';
    }
    if (!grund || (gefahr && grund !== 'falle' && zuf() < 0.7)) return false;
    const blind = s.leicht && zuf() < s.leicht, wege = blind ? 9 : this._fluchtweg(z, ich, gegner, sicht, v, hier, waffe, duell ? 1 : grund === 'druck' ? 3 : grund === 'enge' ? 2 : 1);
    if (wege < (grund === 'falle' ? 1 : this._noetig(gegner, hier))) { this.schlecht[hier] = z.tick + 70; return false; }
    this.drueckB = true; this.weg = []; this.k = 0; this.ziel = -1; this.zielArt = '';
    this.bombeAb = z.tick + s.ruhe[0] + zuf.zahl(s.ruhe[1] - s.ruhe[0]); this.naechster = z.tick + 1 + (s.verzug >> 1);
    return true;
  }

  /* Klingelknopf: eigene Fernbombe zünden, wenn es jemanden trifft oder Blöcke lohnt und ich selbst weg bin */
  _zuenden(z, ich, gegner, sicht, v) {
    if (!ich.fern) return false; let b = null; for (const q of z.bomben) if (q.fern && !q.flug && q.art === 0 && q.besitzer === this.id) { b = q; break; }
    if (!b || (b.zuender - b.rest) < 14) return false;
    const x = Math.round(ich.x), y = Math.round(ich.y); if (ich.schleuder && (bombeBei(z, x, y) || bombeBei(z, x + RX[ich.blick], y + RY[ich.blick]))) return false;
    if (ich.stiefel) for (const q of z.bomben) if (q.r && q.besitzer === this.id) return false;
    baueKarte(z, { ...sicht, puffer: 2, ohne: b, plus: [{ i: Math.round(b.y) * z.w + Math.round(b.x), t: 1, weite: b.weite, stachel: b.stachel }] });
    const jetzt = spanne(0, 40), hier = y * W + x; if (tod[hier] & jetzt) return false;
    if (this.k < this.weg.length && tod[this.weg[this.k]] & jetzt) { this.weg = []; }
    for (const f of this.freunde) if (tod[Math.round(f.y) * W + Math.round(f.x)] & jetzt) return false;
    let trifft = false, bloecke = 0; for (const g of gegner) if (tod[Math.round(g.y) * W + Math.round(g.x)] & 1) trifft = true;
    for (let i = 0; i < N; i++) if (z.feld[i] === FELD.WEICH && auf[i] <= R.flamme + 8) bloecke++;
    if (trifft ? this.zufall() < [0.3, 0.6, 0.95][this.staerke] : (bloecke && b.zuender - b.rest > 40) || b.zuender - b.rest > 260) { this.drueckA = true; return true; }
    return false;
  }

  /* Treten und Werfen als Angriff: lohnt sich, wenn dem Gegner danach kaum ein Ausweg bleibt */
  _kunststueck(z, ich, gegner, sicht, v) {
    if (!ich.stiefel && !ich.schleuder) return false; const x = Math.round(ich.x), y = Math.round(ich.y);
    if (ich.stiefel) for (const b of z.bomben) if (b.r && b.besitzer === this.id && !b.flug && b.art === 0 && !ich.schleuder) for (const g of gegner)   // rollt gerade am Gegner vorbei: anhalten
      if (Math.abs(g.x - b.x) + Math.abs(g.y - b.y) <= 1.3 && b.rest < 90) { this.drueckA = true; return true; }
    const probiere = (b, i, r, t) => {
      for (const g of gegner) {
        const X = i % W, Y = (i / W) | 0; if (Math.abs(g.x - X) + Math.abs(g.y - Y) > b.weite + 1) continue;
        const plus = [{ i, t, weite: b.weite, stachel: b.stachel }], raus = this._auswege(z, g, sicht, plus, b);
        if (raus > (this.mut > 0.5 ? 3 : 1)) continue;
        for (const f of this.freunde) if (this._auswege(z, f, sicht, plus, b) < 3) return false;
        baueKarte(z, { ...sicht, ohne: b, plus }); flute(F2, z, ich, v, 6, 1); if (F2.sicher) return true;
      }
      return false;
    };
    for (let r = 1; r <= 4; r++) {
      const vorn = bombeBei(z, x + RX[r], y + RY[r]), unten = r === ich.blick ? bombeBei(z, x, y) : null;
      if (ich.schleuder) { const b = unten || vorn; if (b && b.rest > 25 && !b.r) { const i = this._landet(z, Math.round(b.x), Math.round(b.y), r); if (i >= 0 && probiere(b, i, r, b.rest + R.wurfDauer)) { this.stoss = r; this.stossBis = z.tick + 1; this.drueckA = true; return true; } } }
      if (ich.stiefel && vorn && !vorn.r) { const i = this._rolltBis(z, vorn, r, gegner); if (i >= 0 && probiere(vorn, i, r, vorn.rest)) { this.stoss = r; this.stossBis = z.tick + 14; return true; } }
    }
    return false;
  }
  _landet(z, x, y, r) { let X = x + RX[r] * R.wurfWeite, Y = y + RY[r] * R.wurfWeite; for (let k = 0; k < 8; k++, X += RX[r], Y += RY[r]) { if (X < 0 || Y < 0 || X >= z.w || Y >= z.h) return -1; if (z.feld[Y * z.w + X] === FELD.LEER && !bombeBei(z, X, Y)) return Y * z.w + X; } return -1; }
  _rolltBis(z, b, r, gegner) {
    if (z.welt === 'mond' && z.eigenheit) { for (const n of [3, 4, 2, 5, 1]) { const X = Math.round(b.x) + RX[r] * n, Y = Math.round(b.y) + RY[r] * n; if (X >= 0 && Y >= 0 && X < z.w && Y < z.h && z.feld[Y * z.w + X] === FELD.LEER && !bombeBei(z, X, Y) && !z.spieler.some(p => p.lebt && Math.round(p.x) === X && Math.round(p.y) === Y)) return Y * z.w + X; } return -1; }
    let x = Math.round(b.x), y = Math.round(b.y), n = 0; const max = b.rest / (TPS / R.rollen);
    while (n < max) { const X = x + RX[r], Y = y + RY[r]; if (X < 0 || Y < 0 || X >= z.w || Y >= z.h || z.feld[Y * z.w + X] !== FELD.LEER || bombeBei(z, X, Y, b)) break; let voll = false; for (const p of z.spieler) if (p.lebt && Math.round(p.x) === X && Math.round(p.y) === Y) voll = true; if (voll) break; x = X; y = Y; n++; }
    return n ? y * z.w + x : -1;
  }

  /* Kein Ausweg zu Fuß: Bombe wegtreten, wegwerfen, sonst dorthin, wo es am längsten gut geht */
  _notfall(z, ich, sicht, v) {
    const x = Math.round(ich.x), y = Math.round(ich.y); baueKarte(z, { ...sicht, puffer: 0, fernAb: 60 }); flute(F1, z, ich, tempoVon(ich, z), 0, 0);   // knapp, aber vielleicht reicht es
    let ziel = F1.spaet; if (F1.sicher) { let da = NIE; for (let q = 0; q < F1.n; q++) { const k = F1.liste[q]; if (ende(F1, k) === 32 && F1.an[k] < da) { da = F1.an[k]; ziel = k; } } }
    const m = this._merkeWeg(ziel, z.tick), knapp = F1.sicher > 0;
    if (!knapp && (ich.stiefel || ich.schleuder) && this.zufall() < [0.25, 0.7, 1][this.staerke]) for (let r = 1; r <= 4; r++) {
      const vorn = bombeBei(z, x + RX[r], y + RY[r]), unten = bombeBei(z, x, y), geht = (b, i, t) => { baueKarte(z, { ...sicht, ohne: b, plus: [{ i, t, weite: b.weite, stachel: b.stachel }] }); flute(F2, z, ich, v, 6, 1); return F2.sicher > 0; };
      if (ich.schleuder && (unten || vorn)) { const b = unten || vorn, i = this._landet(z, Math.round(b.x), Math.round(b.y), r); if (i >= 0 && geht(b, i, b.rest + R.wurfDauer)) { this.stoss = r; this.stossBis = z.tick + 1; this.drueckA = true; return; } }
      if (ich.stiefel && vorn) { const i = this._rolltBis(z, vorn, r, []); if (i >= 0 && geht(vorn, i, vorn.rest)) { this.stoss = r; this.stossBis = z.tick + 14; return; } }
    }
    this.weg = m.weg; this.wegAb = m.ab; this.k = 0; this.ziel = -1; this.zielArt = 'not';
  }

  /* ---------- Laufen ---------- */
  _merkeWeg(s, tick) { const weg = [], ab = []; for (let k = s; k >= 0 && F1.vor[k] >= 0; k = F1.vor[k]) { weg.push(F1.ueber[k]); ab.push(tick + (F1.ab[k] <= 2 ? 0 : F1.ab[k])); } weg.reverse(); ab.reverse(); return { weg, ab }; }
  _setzeWeg(s, tick) { const m = this._merkeWeg(s, tick); this.weg = m.weg; this.wegAb = m.ab; this.k = 0; }
  _lenke(z, ich) {
    let r = 0; const tick = z.tick, x = ich.x, y = ich.y;
    if (this.stoss && tick <= this.stossBis) return this._wende(this.stoss, true);
    const naheGenug = tempoVon(ich, z) / TPS * 0.6 + 0.01;
    while (this.k < this.weg.length) { const f = this.weg[this.k], X = f % z.w, Y = (f / z.w) | 0; if (Math.abs(X - x) + Math.abs(Y - y) <= naheGenug) this.k++; else break; }
    let zx = Math.round(x), zy = Math.round(y), geht = false;
    if (this.k < this.weg.length && tick >= this.wegAb[this.k]) { const f = this.weg[this.k]; const X = f % z.w, Y = (f / z.w) | 0;
      if ((X === zx && Y === zy) || (z.feld[f] === FELD.LEER && !bombeBei(z, X, Y))) { zx = X; zy = Y; geht = true; } else if (z.feld[f] !== FELD.LEER ? tick > this.wegAb[this.k] + 12 : tick > this.wegAb[this.k] + this.s.reaktion) this.naechster = Math.min(this.naechster, tick + 1); }
    const dx = zx - x, dy = zy - y;
    if (Math.abs(dx) > 0.55 && Math.abs(dy) > 0.55 || Math.abs(dx) + Math.abs(dy) > 1.6) { this.weg = []; this.k = 0; this.naechster = Math.min(this.naechster, tick + 2); return this._wende(0); }
    if (Math.abs(dx) + Math.abs(dy) > (geht || this.staerke === 2 ? naheGenug : 0.11)) r = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 4) : (dy > 0 ? 3 : 1);
    if (geht && r && (Math.round(x) !== zx || Math.round(y) !== zy) && this.zielArt !== 'not' && Math.abs(dx) + Math.abs(dy) < 0.62) {   // nicht sehenden Auges ins Feuer
      if (this._brennt(z, ich, zy * z.w + zx, (Math.abs(dx) + Math.abs(dy) - 0.5) * TPS / tempoVon(ich, z))) { r = 0; this.naechster = Math.min(this.naechster, tick + 1); }
    }
    if (r && Math.abs(x - this.fx) + Math.abs(y - this.fy) < 0.01) { if (++this.fest > 24) { this.fest = 0; this.meide = this.ziel; this.meideBis = tick + 90; this.weg = []; this.naechster = tick + 1; } } else this.fest = 0;
    this.fx = x; this.fy = y;
    if (z.eigenheit && ich.rv > 0.9 && z.boden[Math.round(y) * z.w + Math.round(x)] === BODEN.EIS) return this._bremse(z, ich, r, geht);
    return this._wende(r);
  }
  _brennt(z, ich, f, in_) { if (ich.schutz > 12) return false; for (const q of z.flammen) if (q.i === f && q.rest >= in_ - 1) return true; return false; }
  /* Auf Eis läuft die Figur nach: vor Ecken und Halten rechtzeitig gegenlenken, sonst rutscht sie zwei Felder weiter */
  _bremse(z, ich, r, geht) {
    const rr = ich.rr, waag = rr === 2 || rr === 4, x = Math.round(ich.x), y = Math.round(ich.y); let k = this.k, f = y * z.w + x, dann = 0;
    if (geht && r === rr) for (; k < this.weg.length; k++) {               // so weit geht es geradeaus, danach kommt Richtung dann (0 = halten)
      const n = this.weg[k], d = n - f; if (d === 0) continue; const q = d === 1 ? 2 : d === -1 ? 4 : d === z.w ? 3 : d === -z.w ? 1 : 0;
      if (q !== rr || this.wegAb[k] > z.tick + 20 * (k - this.k + 1) || (this.zielArt !== 'not' && this._brennt(z, ich, n, (Math.abs(n % z.w - ich.x) + Math.abs(((n / z.w) | 0) - ich.y) - 0.5) * TPS / Math.max(1, ich.rv)))) { dann = q === rr ? 0 : q; break; } f = n;
    } else if (r && r !== rr) return this._wende(r, true);
    if (z.boden[f] !== BODEN.EIS) return this._wende(r);
    const vor = waag ? (f % z.w - ich.x) * RX[rr] : (((f / z.w) | 0) - ich.y) * RY[rr], lang = (ich.rv * ich.rv - 0.81) / 22 + [0.02, 0.05, 0.09][this.staerke];
    return vor > lang ? this._wende(rr, true) : this._wende(dann && dann !== rr ? dann : gegen(rr), true);
  }
  /* Niemand dreht 60-mal in der Sekunde um */
  _wende(r, sofort) {
    this.seitWechsel++;
    if (r === this.r) return r;
    if (!sofort && r && this.r && gegen(r) === this.r && this.seitWechsel < this.s.umkehr && this.zielArt !== 'not') return 0;
    if (r) { if (r !== this.r) this.seitWechsel = 0; this.r = r; } else if (this.seitWechsel > this.s.umkehr) this.r = 0;
    return r;
  }

  /* ---------- Geist auf dem Rand ---------- */
  _spuke(z, ich) {
    const { w, h } = z, tick = z.tick, zuf = this.zufall, aufWaag = ich.y < -0.5 || ich.y > h - 0.5;
    if (tick >= this.geistBis) {
      this.geistBis = tick + 14 + zuf.zahl(10); const gegner = this._gegner(z, ich); let beste = 99, r = 0;
      for (const g of gegner) {                                           // Seite, von der aus das Bömbchen neben dem Ziel landet
        const quer = aufWaag ? g.x - ich.x : g.y - ich.y, tief = aufWaag ? (ich.y < 0 ? g.y : h - 1 - g.y) : ich.x < 0 ? g.x : w - 1 - g.x, a = Math.abs(quer) + Math.max(0, Math.abs(tief - 2) - 1) * 4;
        if (a < beste) { beste = a; r = Math.abs(quer) < 0.5 ? 0 : aufWaag ? (quer > 0 ? 2 : 4) : quer > 0 ? 3 : 1; }
      }
      if (beste > 14 && this.geistBis % 3 === 0) r = zuf.zahl(5);
      const ecke = (ich.x < 0.4 || ich.x > w - 1.4) && (ich.y < 0.4 || ich.y > h - 1.4);
      if (ecke && zuf() < 0.6) r = aufWaag ? (ich.y < 0 ? 3 : 1) : ich.x < 0 ? 2 : 4;
      this.geistR = r;
      if (beste < 1.2 && ich.geisterPause <= 0 && zuf() < [0.15, 0.4, 0.8][this.staerke]) return { r: 0, b: true, a: false };
    }
    return { r: this.geistR, b: false, a: false };
  }
}
