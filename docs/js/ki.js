/* Computergegner. Liest nur den Zustand, ändert nichts, würfelt nur aus der eigenen Saat.

   Kern ist eine Gefahrenkarte über die Zeit: je Feld eine 32-Bit-Maske, ein Bit je 6 Schritte (3,2 s Voraus-
   schau, länger als Zünder + Flamme). Darauf sucht flute() Wege in Raum und Zeit, Warten inbegriffen: ein Knoten
   ist (Feld, zusammenhängende begehbare Zeitspanne), gesucht ist jeweils die früheste Ankunft. */
import { FELD, BODEN, DING, LEIDEN, TAT, REGELWERK as R, RX, RY, TPS, sek, wuerfel, gegen, klemme } from './konfig.js';
import { tempoVon } from './bewegung.js';
import { vorhersage } from './eigenheiten.js';
import { ETAPPEN, KAPITEL } from './reise/etappen.js';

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
  const w = (z.eigenheit || z.reise) && (z.welle || (z.warnung && z.warnung.art === 'welle' ? z.warnung : null));
  if (w) {                                                                // Welle treibt Figuren bis zu drei Felder ab: Gefahr dort gilt schon hier
    const ab = z.welle ? 0 : w.rest, d = RY[w.r] * W + RX[w.r];
    for (let q = 0; q < N; q++) { const i = d < 0 ? N - 1 - q : q; let m = 0; for (let s = 1, x = i % W, y = (i / W) | 0; s <= 3; s++) { x += RX[w.r]; y += RY[w.r]; if (x < 0 || y < 0 || x >= W || y >= H || z.feld[y * W + x] !== FELD.LEER) break; m |= tod[y * W + x]; } tod[i] |= m & spanne(ab, ab + 110); }
  }
  for (const s of z.schatten) { const m = spanne(s.rest - 6, SICHT); tod[s.i] |= m; zu[s.i] |= m; }
  for (const s of z.sprossen) zu[s.i] |= spanne(s.rest - 6, SICHT);
  if (o.wesen) for (const q of z.wesen) if (q.art === 'sauger' && !(q.kaputt > 0) && z.tick > 60) { const x = Math.round(q.x), y = Math.round(q.y); zu[y * W + x] |= spanne(0, 50); const X = x + RX[q.r | 0], Y = y + RY[q.r | 0]; if (X >= 0 && Y >= 0 && X < W && Y < H) zu[Y * W + X] |= spanne(0, 60); }
  if (z.rest < SICHT) torschluss(z);
  if (z.reise) { const m = LAUER[o.stufe | 0]; for (let i = 0; i < N; i++) tod[i] |= m[i]; }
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

/* ---------- Reise: Viecher, Endgegner, Geschosse und Zonen ---------- */
/* LAUER[stufe]: wo ein Wesen in welcher Zeitscheibe wohl IST. 0 vorsichtig, 1 knapp, 2 nur, was fast sicher kommt.
   sorge: wie ungemütlich ein Feld auf Dauer ist, 0..1. masse[k]: wie viele Treffer dort in ZIELZEIT[k] Schritten zu erwarten sind. */
const LAUER = [0, 1, 2].map(() => new Int32Array(MAXF)), sorge = new Float32Array(MAXF), masse = [0, 1].map(() => new Float32Array(MAXF)), ZIELZEIT = [168, 290];
const NACH = [30, 10], besuch = new Float32Array(MAXF), LANGE = 200;                         // so oft kommt dort in den nächsten LANGE Schritten voraussichtlich ein Viech vorbei
const SCHWELLE = [0.03, 0.1, 0.3], BLICK = [120, 70, 30], RENNT = 2.9, HOLT = 33;   // ab welcher Wahrscheinlichkeit und wie weit voraus eine Stufe Viecher fürchtet
const spur = new Int16Array(MAXF), ichweit = [new Int16Array(MAXF), new Int16Array(MAXF)], vA = new Float32Array(MAXF * 4), vB = new Float32Array(MAXF * 4), lA = new Int16Array(MAXF * 4), lB = new Int16Array(MAXF * 4), orte = new Int16Array(MAXF), summe = new Float32Array(MAXF); let sperre = -1;
const ruht = q => (q.tat === TAT.KOMMT || q.tat === TAT.BETAEUBT ? Math.max(0, (q.dauer || 72) - q.uhr) : 0);
const passt = (z, x, y, fliegt) => { if (x < 0 || y < 0 || x >= W || y >= H) return false; const i = y * W + x, f = z.feld[i]; return fliegt ? f !== FELD.FEST : f === FELD.LEER && i !== sperre && !bombeBei(z, x, y); };
const droht = (k, i, von, bis) => { const m = spanne(von, bis); for (; k >= 0; k--) LAUER[k][i] |= m; };   // gilt für diese Stufe und alle vorsichtigeren
/* Nachbarfeld je Richtung oder -1, einmal für Läufer, einmal für Flieger */
const nachbar = [new Int16Array(MAXF * 4), new Int16Array(MAXF * 4)], bombig = new Uint8Array(MAXF);
function nachbarn(z) {
  bombig.fill(0, 0, N); for (const b of z.bomben) if (!b.flug && b.art !== 1) bombig[klemme(Math.round(b.y), 0, H - 1) * W + klemme(Math.round(b.x), 0, W - 1)] = 1; if (sperre >= 0) bombig[sperre] = 1;
  for (let i = 0; i < N; i++) { const x = i % W; for (let r = 1; r <= 4; r++) { const X = x + RX[r], j = i + RX[r] + RY[r] * W, da = X >= 0 && X < W && j >= 0 && j < N; nachbar[0][i * 4 + r - 1] = da && z.feld[j] === FELD.LEER && !bombig[j] ? j : -1; nachbar[1][i * 4 + r - 1] = da && z.feld[j] !== FELD.FEST ? j : -1; } }
}
function breite(d, start, tiefe, fliegt) {                                // Laufwege eines Wesens ab start in Feldern
  const nb = nachbar[fliegt ? 1 : 0]; d.fill(-1, 0, N); d[start] = 0; reihe[0] = start; let n = 1;
  for (let q = 0; q < n; q++) { const i = reihe[q]; if (d[i] >= tiefe) break; for (let k = i * 4; k < i * 4 + 4; k++) { const j = nb[k]; if (j >= 0 && d[j] < 0) { d[j] = d[i] + 1; reihe[n++] = j; } } }
  return n;
}
/* Eine Wolke aus Wahrscheinlichkeiten läuft so, wie Viecher eben laufen (viecher.js). ernte: auch sorge und masse füllen */
function viechGefahr(z, q, ernte) {
  const v = q.tempo || 2, je = TPS / v, ab = ruht(q), fliegt = q.verhalten === 'flieger', x0 = klemme(Math.round(q.x), 0, W - 1), y0 = klemme(Math.round(q.y), 0, H - 1), i0 = y0 * W + x0;
  if (q.verhalten === 'renner' && (q.tat === TAT.HOLTAUS || q.tat === TAT.ANGRIFF)) {   // rennt gleich oder schon: eine gerade Linie, danach benommen
    const r = q.r | 0, t0 = q.tat === TAT.HOLTAUS ? Math.max(0, HOLT - q.uhr) : 0, eil = je / RENNT; let n = 0, x = x0, y = y0; while (n < 20 && passt(z, x + RX[r], y + RY[r], false)) { x += RX[r]; y += RY[r]; n++; }
    const bis = t0 + (n + 0.6) * eil + 4; droht(2, i0, 0, t0 + eil + 6); for (let k = 1, X = x0, Y = y0; k <= n; k++) { X += RX[r]; Y += RY[r]; droht(2, Y * W + X, t0 + (k - 1.1) * eil - 4, Math.min(bis, t0 + (k + 1) * eil + 6)); }
    if (ernte) { masse[0][y * W + x] += 0.8; masse[1][y * W + x] += 0.4; } return;
  }
  const zx = klemme(q.zx ?? x0, 0, W - 1), zy = klemme(q.zy ?? y0, 0, H - 1), rest = Math.abs(zx - q.x) + Math.abs(zy - q.y), i1 = zy * W + zx; droht(2, i0, ab, ab + 8 + rest * je);
  if (q.verhalten === 'jaeger') { const n = breite(weit, i1, 7, false); for (let k = 0; k < n; k++) { const i = reihe[k], a = ab + (rest + weit[i] - 0.82) * je; droht(0, i, a, ab + (ernte ? BLICK[0] : LANGE)); droht(1, i, a, ab + 60); } }   // der kommt wirklich nach
  if (ernte && q.verhalten === 'renner') for (let r = 1; r <= 4; r++) for (let k = 1, x = zx, y = zy; k <= 7; k++) { x += RX[r]; y += RY[r]; if (!passt(z, x, y, false)) break; sorge[y * W + x] += 0.3; }
  const jagt = q.verhalten === 'jaeger' ? 0.72 : fliegt ? 0.35 : 0, treu = fliegt ? 0.8 : 0.72, ich = ichweit[fliegt ? 1 : 0], ende = ernte ? ZIELZEIT[1] : LANGE, e0 = Math.max(0, Math.round((ZIELZEIT[0] - ab) / je - rest)), e1 = Math.max(0, Math.round((ZIELZEIT[1] - ab) / je - rest));
  const nb = nachbar[fliegt ? 1 : 0]; let a = vA, b = vB, la = lA, lb = lB, na = 1; la[0] = i1 * 4 + (q.r || 1) - 1; a[la[0]] = 1;
  for (let n = 0; n < 16; n++) {
    const t = ab + (rest + n) * je; let ns = 0; for (let k = 0; k < na; k++) { const s = la[k], i = s >> 2; if (!summe[i]) orte[ns++] = i; summe[i] += a[s]; }
    for (let o = 0; o < ns; o++) {
      const i = orte[o], p = summe[i]; summe[i] = 0;
      if (ernte) { if (n < 5) sorge[i] += p * (0.55 - n * 0.09); if (z.feld[i] === FELD.LEER) { if (n === e0) masse[0][i] += p; if (n === e1) masse[1][i] += p; } }
      if (t < LANGE) besuch[i] += p;
      if (t < ab + BLICK[0] && p >= SCHWELLE[0]) for (let k = 2; k >= 0; k--) if (p >= SCHWELLE[k] && t < ab + BLICK[k]) { droht(k, i, t - 0.82 * je, t + 0.72 * je + 2); if (k < 2) droht(k, i, t, t + 0.72 * je + NACH[k]); break; }
    }
    const letzter = t > ende || (ernte && n >= e1); let nb2 = 0; const dazu = (s, p) => { if (!b[s]) lb[nb2++] = s; b[s] += p; };
    for (let k = 0; k < na; k++) {
      const s = la[k]; let p = a[s]; a[s] = 0; if (letzter || p < 0.004) continue; const i = s >> 2, z0 = i * 4, r0 = s & 3, zur = (r0 + 2) & 3;
      if (jagt && ich[i] >= 0) { let br = -1, wert = ich[i]; for (let r = 0; r < 4; r++) { const j = nb[z0 + r], d = j >= 0 ? ich[j] : -1; if (d >= 0 && d < wert) { wert = d; br = r; } } if (br >= 0) dazu(nb[z0 + br] * 4 + br, p * jagt); else dazu(s, p * jagt); p *= 1 - jagt; }
      let vor = 0; for (let r = 0; r < 4; r++) if (r !== zur && nb[z0 + r] >= 0) vor++;
      if (!vor) { if (nb[z0 + zur] >= 0) dazu(nb[z0 + zur] * 4 + zur, p); else dazu(s, p); continue; }
      const g = nb[z0 + r0] >= 0 ? p * treu : 0, h = (p - g) / vor; for (let r = 0; r < 4; r++) if (r !== zur && nb[z0 + r] >= 0) dazu(nb[z0 + r] * 4 + r, h + (r === r0 ? g : 0));
    }
    if (letzter) break; const c = a, lc = la; a = b; b = c; la = lb; lb = lc; na = nb2;
  }
}
const kante = (q, i) => Math.max(Math.abs(i % W - q.x), Math.abs(((i / W) | 0) - q.y)) - q.gross / 2;   // Abstand eines Feldes vom Rand des Endgegners
function bossGefahr(z, q, vx, vy, ernte) {
  const ab = ruht(q), v = klemme(bossBlatt(z).tempo ?? q.tempo ?? 1.2, 0, 2.4), schnell = Math.hypot(vx, vy);
  for (let i = 0; i < N; i++) {
    if (z.feld[i] === FELD.FEST) continue; const e = kante(q, i); if (q.harmlos) { if (e < 0.3) droht(0, i, 42, 96); continue; }   // liegt gerade flach oder ist weg, bleibt es aber nicht
    const a = e < 0.45 ? ab : v ? ab + (e - 0.45) / v * TPS : NIE; if (e < 0.15) droht(2, i, ab, ab + 40);
    droht(0, i, a, ab + 96); droht(1, i, a, ab + 50); const nah = v ? 3 : 1.2; if (ernte && e < nah) sorge[i] += 0.8 * (1 - Math.max(0, e) / nah);
  }
  if (schnell > 0.3 && !ab && !q.harmlos) for (let t = 0; t <= 60; t += 6) { const p = { x: q.x + vx * t / TPS, y: q.y + vy * t / TPS, gross: q.gross }; for (let i = 0; i < N; i++) if (kante(p, i) < 0.4) droht(schnell > 3 || t < 30 ? 2 : 1, i, t - 9, t + 12); }
}
function geschossGefahr(z, q) {
  const T = Math.min(SICHT, q.leben ?? SICHT); let i0 = -1;
  for (let t = 0; t <= T; t += 3) {
    const x = q.x + q.vx * t / TPS, y = q.y + q.vy * t / TPS, X = Math.round(x), Y = Math.round(y); if (X < 0 || Y < 0 || X >= W || Y >= H || (!q.durch && z.feld[Y * W + X] !== FELD.LEER && Y * W + X !== i0)) break; if (i0 < 0) i0 = Y * W + X;
    for (let b = Y - 1; b <= Y + 1; b++) for (let a = X - 1; a <= X + 1; a++) if (a >= 0 && b >= 0 && a < W && b < H && Math.abs(a - x) < 0.8 && Math.abs(b - y) < 0.8) droht(2, b * W + a, t - 5, t + 5);
  }
}
/* Alles, was die Wesen gerade treiben. akte: was über den Endgegner bekannt ist. bombe: Feld, auf dem gleich eine liegt und Läufern den Weg versperrt */
function belaure(z, akte, ernte, bombe = -1) {
  for (const m of LAUER) m.fill(0, 0, N); besuch.fill(0, 0, N); sperre = bombe; if (!ernte) nachbarn(z);
  for (const q of z.wesen) {
    if (q.tat === TAT.STIRBT) continue;
    if (q.art === 'boss') bossGefahr(z, q, akte ? akte.vx : 0, akte ? akte.vy : 0, ernte); else if (q.harmlos) continue;
    else if (q.art === 'viech') viechGefahr(z, q, ernte); else if (q.art === 'geschoss') geschossGefahr(z, q);
  }
  for (const q of z.zonen) droht(2, q.i, q.warn > 0 ? q.warn - 8 : 0, q.warn + q.heiss + 3);
  sperre = -1;
}
/* Wie viele Felder erreicht man von jedem Feld aus in vier Schritten? In Sackgassen wird man gestellt. */
const platz = new Uint8Array(MAXF), stapel = new Int16Array(64), gesehen = new Int16Array(MAXF);
function spielraum(z, s) {
  if (platz[s]) return platz[s]; stapel[0] = s; gesehen[s] = s + 1; let n = 1, von = 0;
  for (let d = 0; d < 4 && n < 24; d++) { const bis = n; for (; von < bis; von++) { const i = stapel[von], x = i % W; for (let r = 1; r <= 4; r++) { const X = x + RX[r], j = i + RX[r] + RY[r] * W; if (X < 0 || X >= W || j < 0 || j >= N || gesehen[j] === s + 1 || z.feld[j] !== FELD.LEER || zu[j] & 1) continue; gesehen[j] = s + 1; stapel[n++] = j; } } }
  return platz[s] = n;
}
/* Einmal je Plan, danach steht auch fest, wie weit alle von mir weg sind und wo Bomben etwas treffen */
function erkunde(z, ich, akte) {
  W = z.w; H = z.h; N = W * H; sorge.fill(0, 0, N); masse[0].fill(0, 0, N); masse[1].fill(0, 0, N);
  const i = klemme(Math.round(ich.y), 0, H - 1) * W + klemme(Math.round(ich.x), 0, W - 1); nachbarn(z); breite(ichweit[0], i, 40, false); breite(ichweit[1], i, 40, true);
  belaure(z, akte, true); LAUER.forEach((m, k) => lauer0[k].set(m)); besuch0.set(besuch);
}
const DRUCK = 30, LEBEN = 150;                                                         // so viel wie ein paar Viecher ist das eigene Leben wert
const lauer0 = LAUER.map(() => new Int32Array(MAXF)), besuch0 = new Float32Array(MAXF), zurueck = () => { LAUER.forEach((m, k) => m.set(lauer0[k])); besuch.set(besuch0); };
/* Wie weit ist es von jedem Feld zum nächsten Ziel, wenn man sich den Weg freisprengen muss? */
function spure(z, ziele) {
  spur.fill(NIE, 0, N); const l = []; for (const i of ziele) { spur[i] = 0; l.push(i); }
  for (let q = 0; q < l.length && q < 4000; q++) { const i = l[q], x = i % W, y = (i / W) | 0; for (let r = 1; r <= 4; r++) { const X = x + RX[r], Y = y + RY[r], j = Y * W + X; if (X < 0 || Y < 0 || X >= W || Y >= H || z.feld[j] === FELD.FEST) continue; const d = spur[i] + (z.feld[j] === FELD.WEICH ? 5 : 1); if (d < spur[j]) { spur[j] = d; l.push(j); } } }
}
/* Auf der Strömung liegt eine Bombe beim Knall woanders */
function treibtNach(z, i, t) {
  if (!z.eigenheit || z.welt !== 'teich') return i;
  for (let u = 41; u < t; u += 42) { const r = z.boden[i], x = i % W + RX[r], y = ((i / W) | 0) + RY[r]; if (!(r >= 1 && r <= 4) || !passt(z, x, y, false)) break; i = y * W + x; } return i;
}
const weiche = z => { let n = 0; for (const f of z.feld) if (f === FELD.WEICH) n++; return n; };
const FRIST = [26, 36, 46];                                               // Zünder, dazu ein kurzer oder längerer Anmarsch, in Beobachtungen zu 6 Schritten
const bossBlatt = z => KAPITEL[ETAPPEN[z.reise.nr]?.kapitel]?.boss || {};
const verwundbar = (akte, tat) => tat !== TAT.KOMMT && tat !== TAT.STIRBT && (!akte.wund || akte.wund.includes(tat));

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
    this.letzteBombe = tick; this.probe = null; this.akte = null; this.liegtSeit = new Map();
    this.schlecht = new Int32Array(MAXF);                                 // > tick: kein Sprengplatz; < -tick: geprüft und gut
  }

  denke(z) {
    if (!z || !z.spieler) return NICHTS;
    let ich = null; for (const p of z.spieler) if (p.id === this.id) { ich = p; break; }
    if (!ich) return NICHTS;
    if (z.tick < this.letzterTick || z.tick > this.letzterTick + 90) this._neu(z.tick);
    this.letzterTick = z.tick; this.drueckB = this.drueckA = false;
    if (z.reise) this._beobachte(z);
    if (!ich.lebt) return ich.geist ? (z.reise ? this._helfe(z, ich) : this._spuke(z, ich)) : NICHTS;
    if (ich.starr > 0) return NICHTS;
    if (z.tick >= this.naechster) { this.naechster = z.tick + this.s.takt + (this.zufall() < 0.3 ? 1 : 0); if (z.reise) this._reise(z, ich); else this._plane(z, ich); }
    const r = this._lenke(z, ich);
    return { r, b: this.drueckB, a: this.drueckA };
  }

  /* ---------- Wahrnehmung ---------- */
  _sicht(z, ich) {                                                        // Optionen für baueKarte: was diese Figur gerade von den Bomben weiß
    const s = this.s, trueb = z.regel === 'nebel' ? 4.5 : z.dunkel > 0.5 ? 3.5 : 99, muede = klemme((z.tick - sek(40)) / sek(45), 0, 1), blind = (s.blind + s.muede * muede) * (z.reise ? 0.3 : 1),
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

  /* ---------- Reise: gemeinsam gegen Viecher und Endgegner ---------- */
  /* Merkt sich, wie schnell der Endgegner wirklich ist und nach welchen Taten er eine Zünderlänge später verwundbar war */
  _beobachte(z) {
    const q = z.wesen.find(o => o.art === 'boss'); if (!q) return; const { wund, koeder } = bossBlatt(z), a = this.akte ||= { x: q.x, y: q.y, tick: z.tick, vx: 0, vy: 0, war: [], wund, koeder }, dt = z.tick - a.tick; this.lern ||= new Map(); if (dt < 6) return;
    a.vx = (q.x - a.x) * TPS / dt; a.vy = (q.y - a.y) * TPS / dt; a.x = q.x; a.y = q.y; a.tick = z.tick;
    if (!wund) return; a.war.push(this._lage(z, q)); if (a.war.length > 47) a.war.shift();
    FRIST.forEach((f, j) => { const k = a.war[a.war.length - 1 - f]; if (k === undefined) return; const n = this.lern.get(k + j) || [0, 0]; n[0]++; if (wund.includes(q.tat)) n[1]++; this.lern.set(k + j, n); });
  }
  _lage(z, q) { return ((z.reise.nr * 40 + q.tat) * 24 + Math.min(23, (q.uhr / 24) | 0)) * 4; }
  /* Wie wahrscheinlich ist er verwundbar, wenn die Bombe hochgeht, die ich in t Schritten lege? Anfangs geraten, dann aus Erfahrung */
  _offen(z, q, t, j) {
    const a = this.akte; if (!a?.wund) return 1; const n = this.lern.get(this._lage(z, q) + j) || [0, 0], lang = t + this.zuender, jetzt = a.wund.includes(q.tat) && (q.dauer ? q.dauer - q.uhr > lang : q.uhr + t < 50) ? 6 : 0;
    return (n[1] + 0.7 + jetzt) / (n[0] + 2 + jetzt);
  }
  _reise(z, ich) {
    const s = this.s, zuf = this.zufall, tick = z.tick, sicht = this._sicht(z, ich), v = tempoVon(ich, z) * (this.staerke === 2 ? 0.97 : 0.93);
    this.zuender = z.regel === 'turbo' ? sek(1.5) : z.regel === 'flummi' ? sek(3.1) : R.zuender; for (const b of z.bomben) if (b.art === 0 && !b.fern && b.besitzer >= 0) { this.zuender = b.zuender; break; }
    this.freunde = z.spieler.filter(p => p !== ich && p.lebt); const hier = klemme(Math.round(ich.y), 0, z.h - 1) * z.w + klemme(Math.round(ich.x), 0, z.w - 1);
    const leiden = leidenId(ich), weite = leiden === 'mickrig' ? 1 : ich.super ? Math.max(z.w, z.h) : ich.weite, darf = leiden !== 'sperre', vorrat = ich.bomben - ich.gelegt, waffe = { weite, stachel: ich.stachel };
    this.stoss = 0; erkunde(z, ich, this.akte); if (leiden === 'schiss' && vorrat > 0 && !bombeBei(z, hier % W, (hier / W) | 0)) sicht.plus = [{ i: hier, t: this.zuender, ...waffe }];
    sicht.stufe = 0; if (this._klingel(z, ich, sicht)) return;
    for (;; sicht.stufe++) {                                              // erst mit reichlich Abstand planen, dann immer knapper
      baueKarte(z, sicht); for (const d of z.dinge) if (d.art === DING.pech && d.i !== hier && sicht.stufe < 2) zu[d.i] = -1;
      flute(F1, z, ich, v, 1, 0); if (F1.sicher || sicht.stufe === 2) break;
    }
    if (!F1.sicher) { this._notfall(z, ich, sicht, v); return; }
    markiere(F1); platz.fill(0, 0, N); gesehen.fill(0, 0, N); const gefahr = F1.startEnde < 32;
    if (s.traeumt && !gefahr && tick > this.traumBis && zuf() < s.traeumt) { this.traumBis = tick + 20 + zuf.zahl(this.staerke ? 30 : 70); this._setzeWeg(F1.start, tick); return; }
    if (tick < this.traumBis && !gefahr) return;
    sichere(); const kannJetzt = darf && vorrat > 0 && tick >= this.bombeAb && !bombeBei(z, hier % W, (hier / W) | 0) && z.feld[hier] === FELD.LEER;
    this.druck = 0; for (const q of z.wesen) if (q.art === 'viech' && q.tat !== TAT.STIRBT) { const a = ichweit[q.verhalten === 'flieger' ? 1 : 0][klemme(Math.round(q.y), 0, H - 1) * W + klemme(Math.round(q.x), 0, W - 1)]; if (a >= 0 && a < 12) this.druck += (1 - a / 12) * (q.verhalten === 'jaeger' ? 1 : q.verhalten === 'flieger' ? 0.6 : 0.25); }
    if (this.probe && tick > this.probe.bis) { if (this.probe.block && weiche(z) >= this.probe.weich) this.schlecht[this.probe.i] = tick + sek(12); this.probe = null; }   // hat nichts gebracht: woanders versuchen
    this._auftrag(z, ich); let ziel = this._reiseziel(z, hier, waffe, darf, vorrat, gefahr);
    for (let k = 0; k < 5 && ziel.art === 'bombe' && !(this.schlecht[ziel.i] < 0 && -this.schlecht[ziel.i] > tick); k++) {
      const geht = this._entkommt(z, ich, sicht, v, ziel.i, waffe, ziel.w); hole(); zurueck(); if (geht) { this.schlecht[ziel.i] = -(tick + 20); break; }
      this.schlecht[ziel.i] = tick + 30 + zuf.zahl(30); ziel = this._reiseziel(z, hier, waffe, darf, vorrat, gefahr);
    }
    const weg = this._merkeWeg(ziel.s, tick);
    if (kannJetzt && ziel.art === 'bombe' && ziel.i === hier && Math.abs(ich.x - Math.round(ich.x)) + Math.abs(ich.y - Math.round(ich.y)) < 0.3) {
      if (this._entkommt(z, ich, sicht, v, hier, waffe, ziel.w)) { this.drueckB = true; this.weg = []; this.k = 0; this.ziel = -1; this.zielArt = ''; this.letzteBombe = tick; this.probe = { i: hier, bis: tick + this.zuender + 50, weich: weiche(z), block: ziel.block }; this.bombeAb = tick + s.ruhe[0] + zuf.zahl(s.ruhe[1] - s.ruhe[0]); this.naechster = tick + 1 + (s.verzug >> 1); return; }
      this.schlecht[hier] = tick + 30;
    }
    this.weg = weg.weg; this.wegAb = weg.ab; this.k = 0; this.ziel = ziel.i; this.zielArt = ziel.art;
  }
  /* Was ist gerade zu holen? Feld → Wert, dazu die Spur zu allem, was noch zugebaut ist */
  _auftrag(z, ich) {
    const R0 = z.reise, tick = z.tick, dinge = this._dinge ||= new Float32Array(MAXF), ziele = []; dinge.fill(0, 0, N); this.halt = -1;
    const abstand = (p, x, y) => Math.abs(p.x - x) + Math.abs(p.y - y);
    for (const d of z.dinge) {
      if (d.art === DING.pech) continue; const x = d.i % W, y = (d.i / W) | 0;
      const habe = ich[HABE[d.art]] | 0, voll = VOLL[HABE[d.art]] ?? 1; let w = d.art === DING.brief ? 70 : d.art === DING.porto ? 60 : habe >= voll ? 1 : WERT[d.art] * (0.9 + 0.4 * this.gier) * (voll > 1 ? 1.15 - 0.08 * habe : 1);
      const seit = this.liegtSeit.get(d.i) ?? tick; this.liegtSeit.set(d.i, seit); const ab = abstand(ich, x, y);
      if (tick - seit < sek(7) && this.freunde.some(p => p.ki < 0 && abstand(p, x, y) < Math.min(9, ab + 1.5))) { dinge[d.i] = -12; continue; }   // der Mensch darf zuerst
      for (const p of this.freunde) if (p.ki >= 0) { const a = abstand(p, x, y); if (a < ab - 0.5 || (Math.abs(a - ab) <= 0.5 && p.id < this.id)) w *= 0.35; }
      if (d.art === DING.brief || d.art === DING.porto) ziele.push(d.i); dinge[d.i] = Math.max(dinge[d.i], w);
    }
    for (const i of this.liegtSeit.keys()) if (!z.dinge.some(d => d.i === i)) this.liegtSeit.delete(i);
    for (const q of z.wesen) if (q.art === 'marke') { const i = Math.round(q.y) * W + Math.round(q.x); ziele.push(i); dinge[i] = 95; }
    if (R0.offen && R0.ausgang >= 0) { ziele.push(R0.ausgang); this.halt = R0.ausgang; }
    if (R0.ziel === 'putz' && !ziele.length) for (const q of z.wesen) if (q.art === 'viech' && q.tat !== TAT.STIRBT) ziele.push(klemme(Math.round(q.y), 0, H - 1) * W + klemme(Math.round(q.x), 0, W - 1));
    this.hatSpur = ziele.length > 0; spure(z, ziele);
  }
  _reiseziel(z, hier, waffe, darf, vorrat, gefahr) {
    const s = this.s, zuf = this.zufall, tick = z.tick, dinge = this._dinge, boss = z.wesen.find(q => q.art === 'boss' && q.tat !== TAT.STIRBT);
    let frei = 0; if (vorrat <= 0) { frei = NIE; for (const b of z.bomben) if (b.besitzer === this.id && b.rest < frei) frei = b.fern ? 60 : b.rest; } frei = Math.max(frei, this.bombeAb - tick);
    const rang = z.rest < sek(18) ? spirale(z.w, z.h).rang : null, { liste, an, gut } = F1; let bestU = -1e9, best = F1.start, bestArt = 'warten', bestW = 0;
    for (let q = 0; q < F1.n; q++) {
      const k = liste[q]; if (!gut[k] || (k !== F1.start && k >> 5 === F1.feld && !gefahr)) continue;
      const i = knotenFeld(F1, k), t = an[k], immer = ende(F1, k) === 32, x = i % W, y = (i / W) | 0; if (i === this.meide && tick < this.meideBis) continue;
      let w = gefahr ? 14 : 2, art = 'weg', spaeter = t; const D = dinge[i]; if (D && !(tod[i] & spanne(0, t))) { w += D; art = 'ding'; }
      if (this.halt === i && immer) { w += 120; art = 'halt'; }
      if (darf && this.schlecht[i] <= tick && this.halt !== i) { const b = this._reisewert(z, i, waffe, dinge, boss, t); if (b > 0) { const T = Math.max(t, frei, this.bossAb), wb = b * (gefahr ? 0.25 : 1); if (wb / (T + 45) > w / (t + 45)) { w = wb; art = this.bossAb > t + 15 && immer ? 'lauer' : 'bombe'; spaeter = T; } } }
      if (this.hatSpur && spur[i] < NIE) w += 8 / (1 + spur[i] * 0.25);
      if (boss && !gefahr) w += 7 * Math.max(0, 1 - Math.abs(kante(boss, i) - 2) / 6);   // in Reichweite bleiben, damit es schnell geht, wenn er sich eine Blöße gibt
      if (!immer) { if (art === 'weg' || art === 'halt' || (gefahr && art === 'bombe')) continue; w *= art === 'bombe' ? 0.9 : 0.55; }
      let raum = 0; for (let r = 1; r <= 4; r++) { const X = x + RX[r], Y = y + RY[r]; if (X >= 0 && Y >= 0 && X < W && Y < H && !(zu[Y * W + X] & 1)) raum++; }
      w *= (0.8 + 0.07 * raum + (raum >= 2 ? 0.06 : -0.15)) * (1 - (gefahr ? 0.85 : 0.65) * Math.min(1, sorge[i])); if (gefahr && k !== F1.start && i === F1.feld) w *= 0.4;
      if (art !== 'bombe' && art !== 'lauer') { if (besuch[i] > 0.01) w -= LEBEN * 0.5 * Math.min(1, besuch[i]) * (1.1 - Math.min(1, spielraum(z, i) / 18)); }
      if (this.druck && spielraum(z, i) < 12) w -= DRUCK * this.druck * (1 - platz[i] / 12);
      if (rang) { const u = rang[i] === NIE ? 1 : rang[i] / (N - 15); w = w * (0.25 + u) + 14 * u; }
      if (i === this.wander) w += 8;
      if (z.eigenheit && z.boden[i] >= 1 && z.boden[i] <= 4) w *= gefahr ? 0.4 : 0.85;
      if (i === this.ziel) w *= gefahr ? 1.7 : 1.35; if (s.rausch) w *= 1 + (zuf() - 0.5) * 2 * s.rausch;
      const u = w / (spaeter + (gefahr ? 14 : 45)) - t * 1e-4; if (u > bestU) { bestU = u; best = k; bestArt = art; bestW = w; }
    }
    if (bestArt === 'weg' && !gefahr && (tick > this.wanderBis || hier === this.wander)) {   // gerade nichts zu tun: dorthin, wo es ruhig ist oder weitergeht
      let wert = -1; for (let q = 0; q < F1.n; q++) { const k = liste[q]; if (!gut[k] || an[k] > 260 || ende(F1, k) !== 32) continue; const i = knotenFeld(F1, k), u = zuf() * (1 - Math.min(1, sorge[i])) + (this.hatSpur && spur[i] < NIE ? 3 / (3 + spur[i]) : 0); if (u > wert) { wert = u; this.wander = i; best = k; } }
      this.wanderBis = tick + 60 + zuf.zahl(70);
    } else if (tick > this.wanderBis) this.wander = -1;
    return { s: best, i: knotenFeld(F1, best), art: bestArt, w: bestW, block: bestArt === 'bombe' && this._bloecke(z, knotenFeld(F1, best), waffe) };
  }
  _bloecke(z, i, waffe) { i = treibtNach(z, i, this.zuender); for (let r = 1; r <= 4; r++) for (let k = 1, x = i % W, y = (i / W) | 0; k <= waffe.weite; k++) { x += RX[r]; y += RY[r]; if (x < 0 || y < 0 || x >= W || y >= H || z.feld[y * W + x] === FELD.FEST) break; if (z.feld[y * W + x] === FELD.WEICH) return true; } return false; }
  /* Was bringt hier eine Bombe: Blöcke, freigesprengter Weg, Viecher, Endgegner */
  _reisewert(z, i, waffe, dinge, boss, t) {
    i = treibtNach(z, i, this.zuender); const x0 = i % W, y0 = (i / W) | 0, m = masse[t < 70 ? 0 : 1], ziel = z.reise.ziel; let n = 0, schade = 0, treffer = m[i], weg = 0, nah = boss ? kante(boss, i) : 9;
    for (let r = 1; r <= 4; r++) for (let k = 1, x = x0, y = y0; k <= waffe.weite; k++) {
      x += RX[r]; y += RY[r]; if (x < 0 || y < 0 || x >= W || y >= H) break; const j = y * W + x, f = z.feld[j]; if (f === FELD.FEST) break;
      if (f === FELD.WEICH) { if (auf[j] === NIE) { n++; if (this.hatSpur && spur[j] < NIE) weg = Math.max(weg, spur[i] - spur[j] - 1); } if (waffe.stachel) continue; break; }
      if (dinge[j] > 4 && dinge[j] < 55) schade += dinge[j] * 0.7; treffer += m[j]; if (boss) nah = Math.min(nah, kante(boss, j));
    }
    let w = n ? (n === 1 ? 12 : n === 2 ? 20 : n === 3 ? 26 : 30) * (ziel === 'briefe' || (ziel === 'ausgang' && !z.reise.offen) ? 1.6 : ziel === 'halte' ? 0.7 : 1) + Math.min(36, Math.max(0, weg) * 6) : 0;
    w += treffer * (ziel === 'putz' ? 60 : 32); this.bossAb = t; if (boss && nah < 3) { const b = this._bosswert(z, i, waffe, boss, t); if (b < w) this.bossAb = t; w += b; }
    return w > 6 ? w - schade : 0;
  }
  /* Liegt der Endgegner in der Flamme, wenn es knallt? Er bleibt, kommt zu mir oder zieht weiter wie bisher. */
  _bosswert(z, i, waffe, q, t) {
    const T = (t + this.zuender) / TPS, a = this.akte, zeit = Math.max(0, T - ruht(q) / TPS), dx = i % W - q.x, dy = ((i / W) | 0) - q.y, d = Math.hypot(dx, dy) || 1, n = Math.min(d, zeit * (bossBlatt(z).tempo ?? q.tempo ?? 1.2) * 0.5);
    const trifft = (x, y) => { const p = { x, y, gross: q.gross }; if (kante(p, i) < 0) return 1; for (let r = 1; r <= 4; r++) for (let k = 1, X = i % W, Y = (i / W) | 0; k <= waffe.weite; k++) { X += RX[r]; Y += RY[r]; if (X < 0 || Y < 0 || X >= W || Y >= H) break; const j = Y * W + X; if (z.feld[j] === FELD.FEST) break; if (kante(p, j) < 0) return 1; if (z.feld[j] === FELD.WEICH && !waffe.stachel) break; } return 0; };
    const p = 0.45 * trifft(q.x, q.y) + 0.35 * trifft(q.x + dx / d * n, q.y + dy / d * n) + 0.2 * trifft(q.x + a.vx * Math.min(zeit, 1), q.y + a.vy * Math.min(zeit, 1));
    const lockt = a.koeder?.includes(q.tat) && (kante(q, i) < 2 || Math.abs(dx) < q.gross / 2 || Math.abs(dy) < q.gross / 2) ? 55 : 0;
    let best = 0; this.bossAb = t; if (!p && !lockt) return 0;                // gleich legen oder schon mal hingehen und auf die Lücke warten?
    for (let j = t < 30 ? 0 : t < 90 ? 1 : 2; j < 3; j++) { const ab = Math.max(t, j * 60), w = p * 130 * this._offen(z, q, ab, j) + (ab === t ? lockt : 0); if (w / (ab + 90) > best / (this.bossAb + 90) * 1.05) { best = w; this.bossAb = ab; } }
    return best;
  }
  /* Komme ich nach einer Bombe auf Feld i weg, und kommen es auch die anderen? */
  _entkommt(z, ich, sicht0, v, i, waffe, wert) {
    const s = this.s, eis = z.eigenheit && z.boden && z.boden[i] === BODEN.EIS, lange = z.tick - this.letzteBombe, plus = [{ i, t: this.zuender, ...waffe }], sicht = { ...sicht0, stufe: sicht0.stufe, plus, sieht: b => sicht0.sieht(b) || (b.zuender - b.rest > 2 && Math.abs(b.x - ich.x) + Math.abs(b.y - ich.y) <= [1, 3, 9][this.staerke]) };
    belaure(z, this.akte, false, i); baueKarte(z, sicht); flute(F2, z, { x: i % W, y: (i / W) | 0, schutz: 0 }, v, s.verzug + (eis ? 10 : 0), 0); if (F2.sicher < 1) return false;
    let n = 0, wagnis = 9; for (let q = 0; q < F2.n; q++) { const k = F2.liste[q]; if (ende(F2, k) !== 32) continue; n++; wagnis = Math.min(wagnis, besuch[knotenFeld(F2, k)]); }
    if (LEBEN * wagnis * 4 / (3 + n) * Math.max(0.2, 1 - lange / sek(18)) > wert) return false;   // lohnt es das Wagnis? Je länger nichts ging, desto mutiger
    const da = treibtNach(z, i, this.zuender); for (const f of this.freunde) {
      const j = Math.round(f.y) * W + Math.round(f.x), mensch = f.ki < 0, trifft = this._reicht(z, i, j, waffe.weite, waffe.stachel) || (da !== i && this._reicht(z, da, j, waffe.weite, waffe.stachel)), a = Math.abs(f.x - i % W) + Math.abs(f.y - ((i / W) | 0)); if (!trifft && a > 3) continue;
      if (mensch && trifft && lange < sek(f.laeuft ? 6 : 20)) return false;   // vor Menschen legt man keine Bombe, außer es geht sonst gar nicht weiter
      baueKarte(z, { ...sicht, stufe: 2 }); flute(F2, z, f, tempoVon(f, z) * 0.9, mensch ? 34 : 18, 4); if (F2.sicher < (mensch ? 4 : 2) && (!mensch || lange < sek(30))) return false;
    }
    return true;
  }
  /* Klingelknopf auf der Reise: drücken, wenn etwas in der Flamme steht und keiner von uns */
  _klingel(z, ich, sicht) {
    if (!ich.fern) return false; const b = z.bomben.find(q => q.fern && !q.flug && q.art === 0 && q.besitzer === this.id), alt = b ? b.zuender - b.rest : 0; if (!b || alt < 14) return false;
    const x = Math.round(ich.x), y = Math.round(ich.y); if (ich.schleuder && (bombeBei(z, x, y) || bombeBei(z, x + RX[ich.blick], y + RY[ich.blick]))) return false;
    baueKarte(z, { ...sicht, stufe: 2, puffer: 2, ohne: b, plus: [{ i: Math.round(b.y) * z.w + Math.round(b.x), t: 1, weite: b.weite, stachel: b.stachel }] }); const jetzt = spanne(0, 40); if (tod[y * W + x] & jetzt) return false;
    for (const f of this.freunde) if (tod[Math.round(f.y) * W + Math.round(f.x)] & jetzt) return false;
    const brand = i => (tod[i] & ~LAUER[2][i]) & 1; let trifft = false, bloecke = 0;
    for (const q of z.wesen) if (q.art === 'viech' && q.tat !== TAT.KOMMT && brand(klemme(Math.round(q.y), 0, H - 1) * W + klemme(Math.round(q.x), 0, W - 1))) trifft = true; else if (q.art === 'boss' && verwundbar(this.akte, q.tat)) for (let i = 0; i < N; i++) if (kante(q, i) < 0 && brand(i)) trifft = true;
    for (let i = 0; i < N; i++) if (z.feld[i] === FELD.WEICH && auf[i] <= R.flamme + 8) bloecke++;
    if (trifft || (bloecke && alt > 60) || alt > 200) { this.drueckA = true; return true; } return false;
  }
  /* Als Geist vom Rand aus helfen: dorthin laufen, wo ein Wurf ein Viech trifft und keinen von uns */
  _helfe(z, ich) {
    const { w, h } = z, tick = z.tick, aufWaag = ich.y < -0.5 || ich.y > h - 0.5, rein = aufWaag ? (ich.y < 0 ? 3 : 1) : ich.x < 0 ? 2 : 4; W = w; H = h; N = w * h;
    if (tick < this.geistBis) return { r: this.geistR, b: false, a: false }; this.geistBis = tick + 8;
    const wurf = p => {                                                    // Feld, auf dem das Bömbchen liegen bleibt, und was es dort wert ist
      let X = aufWaag ? p : (ich.x < 0 ? -1 : w) + RX[rein] * R.wurfWeite, Y = aufWaag ? (ich.y < 0 ? -1 : h) + RY[rein] * R.wurfWeite : p, n = 0; while (n++ < 17 && !passt(z, X, Y, false)) { X += RX[rein]; Y += RY[rein]; if (X < 0 || Y < 0 || X >= w || Y >= h) return 0; }
      for (const f of z.spieler) if (f.lebt && Math.abs(f.x - X) + Math.abs(f.y - Y) < 2.6) return -1; let v = 0;
      for (const q of z.wesen) { if (q.harmlos || q.tat === TAT.STIRBT) continue; if (q.art === 'viech') { const a = Math.abs(q.x - X) + Math.abs(q.y - Y); v += a < 1.3 ? 1 : a < 2.6 ? 0.5 : 0; } else if (q.art === 'boss') { const a = kante(q, Y * w + X); v += a < 1 ? 1.5 : a < 2 ? 0.5 : 0; } } return v;
    };
    const da = aufWaag ? ich.x : ich.y, lang = aufWaag ? w : h; let best = -1, wert = 0.02; for (let p = 0; p < lang; p++) { const u = wurf(p) - Math.abs(p - da) * 0.03; if (u > wert) { wert = u; best = p; } }
    if (best < 0) { const ex = ich.x < 0.4 || ich.x > w - 1.4, ey = ich.y < 0.4 || ich.y > h - 1.4; if ((ex && ey) || !this.geistR) this.geistR = 1 + this.zufall.zahl(4); return { r: this.geistR, b: false, a: false }; }
    if (Math.abs(best - da) < 0.45) { this.geistR = 0; if (ich.geisterPause <= 0 && wurf(klemme(Math.round(da), 0, lang - 1)) > 0.3) return { r: 0, b: true, a: false }; } else this.geistR = aufWaag ? (best > da ? 2 : 4) : best > da ? 3 : 1;
    return { r: this.geistR, b: false, a: false };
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
