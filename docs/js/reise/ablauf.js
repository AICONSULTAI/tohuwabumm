/* Eine Etappe der Reise: Ziel, Viecher, Endgegner, Gefahrenzonen, Zurückholen. Hängt wie eine Eigenheit an der Sim (sim.haken),
   läuft nur beim Gastgeber, ohne Uhr und ohne fremden Zufall. Alles Sichtbare steht in zustand.wesen, .zonen und .reise. */
import { FELD, DING, TAT, RX, RY, DT, REGELWERK, gegen, sek, klemme } from '../konfig.js';
import { raeume } from '../eigenheiten.js';
import { KAPITEL } from './etappen.js';
import { VERHALTEN } from './viecher.js';

const IMMUN_VIECH = sek(0.8), IMMUN_BOSS = sek(1.6), SCHLUPF = sek(1.2), AUFTRITT = sek(2.4), ABTRITT = sek(0.7), BOSS_ABTRITT = sek(2.2), NEUSTART = sek(1.8), SCHONUNG = sek(2.5), WARTEN = sek(10);
const HARMLOS = new Set([TAT.KOMMT, TAT.STIRBT]);
export const VON_VIECH = -2, VON_BOSS = -3;                 // „Täter“ im Ereignis tod, wenn es kein Mitspieler war

export class Ablauf {
  constructor(sim) {
    this.sim = sim; this.z = sim.zustand; this.E = sim.etappe; this.K = KAPITEL[this.E.kapitel]; this.zufall = sim.zufall;
    this.n = Math.max(1, sim.zustand.spieler.length); this.schwierig = klemme(sim.cfg.staerke | 0, 0, 2); this.uhr = 0; this._id = 1; this._pause = 0; this._karten = {}; this._tot = 0; this._geplant = 0; this._kasten = 0;
  }
  /* Mehr Leute, mehr Viecher; gemütlich weniger, happig mehr */
  menge(n) { return n > 0 ? Math.max(1, Math.round(n * (1 + 0.38 * (this.n - 1)) * [0.75, 1, 1.25][this.schwierig])) : 0; }

  /* ---------- Aufbau ---------- */
  /* Wer allein reist, hat niemanden, der ihn zurückholt: dafür ein Porto mehr */
  aufbau() {
    const { sim, z, E } = this;
    for (const p of z.spieler) Object.assign(p, { bomben: 1, weite: 2, tempo: 1, ...E.start });
    z.reise = { nr: E.nr, ziel: E.ziel, da: 0, soll: 0, porto: klemme([4, 2, 1][this.schwierig] + (E.porto | 0) + (this.n === 1 ? 1 : 0), 0, 9), offen: 0, ausgang: -1 };
    if (E.ziel === 'briefe') { z.reise.soll = Math.round((E.soll || 3) * (1 + 0.25 * (this.n - 1))); this._verstecke(DING.brief, z.reise.soll); }
    if (E.ziel === 'ausgang') { z.reise.soll = 1; this._kastenIn = this._weicheFerne(1)[0] ?? -1; }
    if (E.ziel === 'halte') z.reise.soll = E.soll || 60;
    if (E.ziel === 'boss') this._holeBoss();
    this.K.vorbereiten?.(this, E);                          // eigene Umbauten des Kapitels
    E.viecher.forEach((k, typ) => { for (let i = 0; i < this.menge(k); i++) this.viechIrgendwo(typ, SCHLUPF, true); });
    if (this._kastenIn >= 0) sim.versteckt[this._kastenIn] = -1;   // beim Platzmachen für die Viecher ziehen Dinge um, womöglich hierher
    if (E.ziel === 'putz') z.reise.soll = this._geplant;
  }
  /* Weiche Blöcke, weit weg von den Startplätzen und voneinander */
  _weicheFerne(n) {
    const { z, sim } = this, l = []; for (let i = 0; i < z.feld.length; i++) if (z.feld[i] === FELD.WEICH) l.push(i);
    this.zufall.misch(l); const aus = [], ab = (a, b) => Math.abs(a % z.w - b % z.w) + Math.abs(((a / z.w) | 0) - ((b / z.w) | 0)), start = sim.karte.starts.map(s => s.y * z.w + s.x);
    while (aus.length < n && l.length) {
      let beste = 0, wert = -1; l.forEach((i, k) => { const v = Math.min(...start.map(s => ab(i, s)), ...aus.map(a => ab(i, a) * 1.6)); if (v > wert) { wert = v; beste = k; } });
      aus.push(l.splice(beste, 1)[0]);
    }
    return aus;
  }
  _verstecke(art, n) { const l = this._weicheFerne(n); for (const i of l) this.sim.versteckt[i] = art; this.z.reise.soll = l.length; }

  /* ---------- Wesen ---------- */
  wesen(o) {
    const q = { id: this._id = this._id % 8000 + 1, art: 'viech', typ: 0, x: 0, y: 0, r: 3, hp: 1, max: 1, tat: TAT.NORMAL, uhr: 0, gross: 1, immun: 0, besitzer: -1, voll: 0, kaputt: 0, ...o };
    this.z.wesen.push(q); return q;
  }
  entferne(q) { const l = this.z.wesen, k = l.indexOf(q); if (k >= 0) l.splice(k, 1); }
  viecher() { return this.z.wesen.filter(q => q.art === 'viech' && q.tat !== TAT.STIRBT); }
  get boss() { return this.z.wesen.find(q => q.art === 'boss') || null; }
  viech(typ, x, y, schlupf = SCHLUPF) {
    const V = this.K.viecher[typ] || this.K.viecher[0]; this._geplant++; this.sim.ereignis(['viechneu', x, y, typ]);
    return this.wesen({ typ, x, y, zx: x, zy: y, r: 1 + this.zufall.zahl(4), hp: V.hp || 1, max: V.hp || 1, tempo: (V.tempo || 2) * [0.85, 1, 1.12][this.schwierig], verhalten: VERHALTEN[V.art] ? V.art : 'bummler', tat: TAT.KOMMT, dauer: schlupf });
  }
  /* Freier Platz mit Abstand zu allen Menschen. Ist alles zugebaut, wird beim Aufbau eine kleine Lichtung geräumt. */
  viechIrgendwo(typ, schlupf, raeumen) {
    const i = this.platz(6, raeumen); if (i < 0) return null; const x = i % this.z.w, y = (i / this.z.w) | 0;
    if (raeumen) { const l = [i]; for (const r of this.zufall.misch([1, 2, 3, 4])) { const X = x + RX[r], Y = y + RY[r]; if (l.length < 3 && this.drin(X, Y) && this.z.feld[Y * this.z.w + X] !== FELD.FEST && !this._heilig(Y * this.z.w + X)) l.push(Y * this.z.w + X); } raeume(this.sim, l); }
    return this.viech(typ, x, y, schlupf);
  }
  _heilig(i) { return i === this._kastenIn || this.sim.versteckt[i] === DING.brief; }
  platz(ab = 6, auchWeich = false) {
    const z = this.z, l = z.spieler.filter(p => p.lebt); 
    for (; ab >= 2; ab--) {
      const frei = []; for (let i = 0; i < z.feld.length; i++) {
        const x = i % z.w, y = (i / z.w) | 0; if (z.feld[i] === FELD.FEST || (z.feld[i] === FELD.WEICH && (!auchWeich || this._heilig(i))) || z.zonen.some(q => q.i === i) || z.bomben.some(b => Math.round(b.x) === x && Math.round(b.y) === y)) continue;
        if (l.some(p => Math.abs(p.x - x) + Math.abs(p.y - y) < ab) || z.wesen.some(q => Math.abs(q.x - x) + Math.abs(q.y - y) < 1.5 + q.gross / 2)) continue; frei.push(i);
      }
      if (frei.length) return this.zufall.aus(frei);
    }
    return -1;
  }
  geschoss(o) { return this.wesen({ art: 'geschoss', vx: 0, vy: 0, leben: sek(6), durch: false, ...o }); }   // vx, vy in Feldern/s; durch: fliegt über alles hinweg
  _holeBoss() {
    const { z, K } = this, B = K.boss, g = B.gross || 2, mitte = v => (g % 2 ? Math.round((v - 1) / 2) : Math.floor((v - 1) / 2) + 0.5);
    const hp = Math.max(1, Math.round((B.hp || 6) * (1 + 0.45 * (this.n - 1)) * [0.8, 1, 1.2][this.schwierig]));
    const b = this.wesen({ art: 'boss', typ: this.E.kapitel, x: mitte(z.w), y: mitte(z.h), r: 3, hp, max: hp, gross: g, tempo: B.tempo || 2, tat: TAT.KOMMT, dauer: AUFTRITT }); z.reise.soll = hp;
    B.aufbau?.(this, b); this.zerquetsche(b); return b;
  }

  /* ---------- Werkzeug für Viecher und Endgegner ---------- */
  drin(x, y) { return x >= 0 && y >= 0 && x < this.z.w && y < this.z.h; }
  offen(x, y, fliegt = false) {
    const z = this.z; if (!this.drin(x, y)) return false; const f = z.feld[y * z.w + x]; if (fliegt) return f !== FELD.FEST;
    return f === FELD.LEER && !this.sim._bombeBei(x, y);
  }
  /* [Figur, Abstand] des nächsten lebenden Menschen oder Begleiters */
  naechster(x, y) { let a = null, d = 1e9; for (const p of this.z.spieler) if (p.lebt) { const v = Math.abs(p.x - x) + Math.abs(p.y - y); if (v < d) { d = v; a = p; } } return [a, d]; }
  /* Laufwege von allen Lebenden aus, je Schritt höchstens einmal gerechnet */
  abstaende(fliegt = false) {
    const k = fliegt ? 'f' : 'l', c = this._karten[k]; if (c && c.tick > this.z.tick - 6) return c.d; const z = this.z, d = c?.d || new Int16Array(z.w * z.h), schlange = []; d.fill(999);
    for (const p of z.spieler) if (p.lebt) { const i = Math.round(p.y) * z.w + Math.round(p.x); d[i] = 0; schlange.push(i); }
    for (let q = 0; q < schlange.length; q++) { const i = schlange[q], x = i % z.w, y = (i / z.w) | 0; for (let r = 1; r <= 4; r++) { const X = x + RX[r], Y = y + RY[r], j = Y * z.w + X; if (this.drin(X, Y) && d[j] === 999 && this.offen(X, Y, fliegt)) { d[j] = d[i] + 1; schlange.push(j); } } }
    this._karten[k] = { d, tick: z.tick }; return d;
  }
  /* Richtung, in der ein Mensch in freier Linie steht, sonst 0 */
  sicht(q, weit) {
    const x = Math.round(q.x), y = Math.round(q.y);
    for (let r = 1; r <= 4; r++) for (let n = 1; n <= weit; n++) { const X = x + RX[r] * n, Y = y + RY[r] * n; if (!this.offen(X, Y)) break; if (this.z.spieler.some(p => p.lebt && Math.round(p.x) === X && Math.round(p.y) === Y)) return r; }
    return 0;
  }
  /* Feldweise laufen. waehle() liefert an jeder Feldmitte die nächste Richtung oder 0. q.steht: kam nicht weiter. */
  laufe(q, tempo, waehle, fliegt = false) {
    let weg = tempo * DT; q.steht = false; q.zx ??= Math.round(q.x); q.zy ??= Math.round(q.y);
    if ((q.x !== q.zx || q.y !== q.zy) && !this.offen(q.zx, q.zy, fliegt)) { const X = Math.round(q.x), Y = Math.round(q.y); if (X !== q.zx || Y !== q.zy) { q.zx = X; q.zy = Y; q.r = gegen(q.r); } }   // Bombe vor die Füße gelegt: zurück
    for (let k = 0; k < 4 && weg > 1e-9; k++) {
      const dx = q.zx - q.x, dy = q.zy - q.y, d = Math.abs(dx) + Math.abs(dy);
      if (d < 1e-6) { q.x = q.zx; q.y = q.zy; const r = waehle(); if (!r) { q.steht = true; return; } q.r = r; q.zx += RX[r]; q.zy += RY[r]; continue; }
      const n = Math.min(weg, d); weg -= n; if (dx) q.x += Math.sign(dx) * n; else q.y += Math.sign(dy) * n;
    }
  }
  /* Große Gegner: in gerader Linie auf (x, y) zu, über alles hinweg. true, wenn angekommen. */
  schwebe(q, x, y, tempo) {
    const g = q.gross / 2 - 0.5; x = klemme(x, g, this.z.w - 1 - g); y = klemme(y, g, this.z.h - 1 - g); const dx = x - q.x, dy = y - q.y, d = Math.hypot(dx, dy), n = tempo * DT;
    if (d <= n) { q.x = x; q.y = y; return true; } q.x += dx / d * n; q.y += dy / d * n; q.r = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 4) : (dy > 0 ? 3 : 1); return false;
  }
  tu(q, tat, dauer = 0) { q.tat = tat; q.uhr = 0; q.dauer = dauer; if (q.art === 'boss') this.sim.ereignis(['bosstat', tat, q.x, q.y]); }
  betaeube(q, dauer = sek(1.5)) { this.tu(q, TAT.BETAEUBT, dauer); }
  get wut() { const b = this.boss; return b ? 1 - b.hp / b.max : 0; }                       // 0 frisch, 1 fast besiegt
  /* Felder: [i, …]. Erst warn Schritte angekündigt, dann heiss Schritte tödlich. art wählt das Bild (bilder/<welt>.js zone). */
  zone(felder, { art = 0, warn = sek(1), heiss = sek(0.4) } = {}) {
    const z = this.z, w = Math.max(1, Math.round(warn * [1.25, 1, 0.85][this.schwierig]));
    for (const i of new Set(felder)) if (i >= 0 && i < z.feld.length && z.feld[i] !== FELD.FEST) { const alt = z.zonen.find(q => q.i === i); if (!alt) z.zonen.push({ i, art, warn: w, heiss }); else if (!alt.warn) alt.heiss = Math.max(alt.heiss, heiss); }
  }
  linie(x, y, r, weit = 99, ueberFest = false) { const l = []; for (let n = 1; n <= weit; n++) { const X = Math.round(x) + RX[r] * n, Y = Math.round(y) + RY[r] * n; if (!this.drin(X, Y)) break; if (this.z.feld[Y * this.z.w + X] === FELD.FEST) { if (ueberFest) continue; break; } l.push(Y * this.z.w + X); } return l; }
  umkreis(x, y, rad = 1) { const l = []; for (let Y = Math.ceil(y - rad); Y <= y + rad; Y++) for (let X = Math.ceil(x - rad); X <= x + rad; X++) if (this.drin(X, Y)) l.push(Y * this.z.w + X); return l; }
  /* Felder, deren Mitte unter dem Wesen liegt */
  unter(q) { return this.umkreis(q.x, q.y, q.gross / 2 - 0.01); }
  zerquetsche(q) { for (const i of this.unter(q)) if (this.z.feld[i] === FELD.WEICH) { if (i === this._kastenIn) continue; this.sim.setzeFeld(i, FELD.LEER); this.sim.ereignis(['weg', i, -1]); } }

  /* ---------- Treffer ---------- */
  verwunde(q, n = 1, taeter = -1) {
    if (q.immun > 0 || HARMLOS.has(q.tat) || q.hp <= 0) return false; const boss = q.art === 'boss';
    if (boss && this.K.boss.treffer?.(this, q, taeter) === false) { q.immun = sek(0.5); this.sim.ereignis(['abgeprallt', q.x, q.y]); return false; }
    q.hp = Math.max(0, q.hp - n); q.immun = boss ? IMMUN_BOSS : IMMUN_VIECH; this.sim.ereignis([boss ? 'bosstreffer' : 'viechtreffer', q.x, q.y, q.hp, taeter]);
    if (q.hp > 0) return true;
    q.tat = TAT.STIRBT; q.uhr = 0; q.dauer = boss ? BOSS_ABTRITT : ABTRITT; this.sim.ereignis([boss ? 'bosstot' : 'viechtot', q.x, q.y, q.typ, taeter]);
    if (boss) { this.K.boss.tod?.(this, q); this.z.zonen.length = 0; for (const v of this.z.wesen.slice()) if (v.art === 'viech' && v.tat !== TAT.STIRBT) { v.tat = TAT.STIRBT; v.uhr = 0; v.dauer = ABTRITT; } else if (v.art === 'geschoss') this.entferne(v); } else this._tot++;
    return true;
  }
  _flammen() {
    const z = this.z; if (!z.flammen.length) return; const brand = new Map(z.flammen.map(f => [f.i, f.besitzer]));
    for (const q of z.wesen.slice()) {
      if (q.art !== 'viech' && q.art !== 'boss') continue;
      const wo = q.art === 'boss' ? this.unter(q) : [Math.round(q.y) * z.w + Math.round(q.x)]; for (const i of wo) if (brand.has(i)) { this.verwunde(q, 1, brand.get(i)); break; }
    }
  }
  _beruehrung() {
    for (const p of this.z.spieler) { if (!p.lebt) continue;
      for (const q of this.z.wesen) {
        if (HARMLOS.has(q.tat) || q.tat === TAT.BETAEUBT || q.harmlos) continue; const dx = Math.abs(q.x - p.x), dy = Math.abs(q.y - p.y);
        if (q.art === 'viech' && dx < 0.62 && dy < 0.62) this.sim.triff(p, VON_VIECH);
        else if (q.art === 'boss' && dx < q.gross / 2 + 0.1 && dy < q.gross / 2 + 0.1) this.sim.triff(p, VON_BOSS);
        else if (q.art === 'geschoss' && dx < 0.5 && dy < 0.5) { this.sim.triff(p, VON_BOSS); q.leben = 0; }
        if (!p.lebt) break;
      }
    }
  }
  _zonen() {
    const z = this.z; if (!z.zonen.length) return; let n = 0;
    for (const q of z.zonen) { if (q.warn > 0) { if (--q.warn === 0) this.sim.ereignis(['zone', q.i, q.art]); } else if (--q.heiss <= 0) continue; z.zonen[n++] = q; }
    z.zonen.length = n;
    for (const p of z.spieler) if (p.lebt) { const i = Math.round(p.y) * z.w + Math.round(p.x); if (z.zonen.some(q => q.i === i && !q.warn)) this.sim.triff(p, VON_BOSS); }
  }
  _wesenSchritt() {
    const B = this.K.boss;
    for (const q of this.z.wesen.slice()) {
      if (q.art === 'sauger' || q.art === 'marke') continue; q.uhr = Math.min(8000, q.uhr + 1); if (q.immun > 0) q.immun--;
      if (q.art === 'geschoss') {
        q.x += q.vx * DT; q.y += q.vy * DT; const X = Math.round(q.x), Y = Math.round(q.y);
        if (--q.leben <= 0 || !this.drin(X, Y) || (!q.durch && this.z.feld[Y * this.z.w + X] !== FELD.LEER)) { this.entferne(q); this.sim.ereignis(['geschossweg', q.x, q.y, q.typ]); } continue;
      }
      if (q.tat === TAT.STIRBT) { if (q.uhr >= (q.dauer || ABTRITT)) this.entferne(q); continue; }
      if (q.tat === TAT.KOMMT || q.tat === TAT.BETAEUBT) { if (q.uhr >= (q.dauer || SCHLUPF)) this.tu(q, TAT.NORMAL); continue; }
      if (q.art === 'viech') VERHALTEN[q.verhalten](this, q); else if (q.art === 'boss') (B.schritt || stampfer)(this, q);
    }
  }

  /* ---------- Ausscheiden und Zurückholen ---------- */
  marke(p) {
    const z = this.z; let x = Math.round(p.x), y = Math.round(p.y);
    if (z.feld[y * z.w + x] !== FELD.LEER || this._unterBoss().includes(y * z.w + x)) { const i = this._naheFrei(x, y); if (i >= 0) { x = i % z.w; y = (i / z.w) | 0; } }
    this.wesen({ art: 'marke', x, y, besitzer: p.id }); this.sim.ereignis(['marke', p.id, x, y]);
  }
  _unterBoss() { return this.boss ? this.unter(this.boss) : []; }   // da kommt kein Retter hin, und manche rühren sich nie vom Fleck
  _naheFrei(x, y) { const z = this.z, zu = this._unterBoss(); let beste = -1, wert = 1e9; for (let i = 0; i < z.feld.length; i++) if (z.feld[i] === FELD.LEER && !zu.includes(i)) { const d = Math.abs(i % z.w - x) + Math.abs(((i / z.w) | 0) - y); if (d < wert) { wert = d; beste = i; } } return beste; }
  hole(p, x, y) {
    for (const q of this.z.wesen.slice()) if (q.art === 'marke' && q.besitzer === p.id) this.entferne(q);
    Object.assign(p, { lebt: true, geist: false, laeuft: false, x, y, blick: 3, totSeit: -1, schutz: SCHONUNG, leiden: 0, leidenRest: 0, starr: 0, rr: 0, rv: 0, rohr: 0, geisterPause: 0 }); this.sim.ereignis(['zurueck', p.id, x, y]);
  }
  _marken() {
    const z = this.z; for (const q of z.wesen.slice()) if (q.art === 'marke') {
      const p = z.spieler.find(s => s.id === q.besitzer); if (!p || p.lebt) { this.entferne(q); continue; }
      if (z.feld[q.y * z.w + q.x] !== FELD.LEER) { const i = this._naheFrei(q.x, q.y); if (i >= 0) { q.x = i % z.w; q.y = (i / z.w) | 0; } }
      if (p.totSeit > sek(0.8) && z.spieler.some(s => s.lebt && Math.abs(s.x - q.x) + Math.abs(s.y - q.y) < 0.6)) this.hole(p, q.x, q.y);
    }
    if (z.spieler.some(p => p.lebt)) { this._pause = 0; return; }
    if (this.boss?.tat === TAT.STIRBT) { this._pause = 0; return; }   // er fällt schon: gewonnen ist gewonnen
    if (z.reise.porto <= 0) { this.sim.entscheide(false); return; }
    if (++this._pause < NEUSTART) return; this._pause = 0; z.reise.porto--; this.sim.ereignis(['porto', z.reise.porto]);
    z.spieler.forEach((p, k) => { const s = this.sim.karte.starts[k % this.sim.karte.starts.length], i = z.feld[s.y * z.w + s.x] === FELD.LEER ? s.y * z.w + s.x : this._naheFrei(s.x, s.y); this.hole(p, i % z.w, (i / z.w) | 0); });
  }

  /* ---------- Ziel ---------- */
  _ziel() {
    const { z, sim, E } = this, R = z.reise, N = E.nachschub;
    if (N && !sim.entschieden && this.uhr % sek(N.alle * [1.2, 1, 0.85][this.schwierig]) === 0 && this.viecher().length < this.menge(N.bis || 4)) for (let k = 0; k < this.menge(N.je || 1); k++) this.viechIrgendwo(this.zufall.aus(N.typ), sek(1.6), false);
    if (R.ziel === 'putz') { R.da = this._tot; R.soll = Math.max(R.soll, this._geplant); if (!this.viecher().length) sim.entscheide(true); }
    else if (R.ziel === 'briefe') { if (R.soll && R.da >= R.soll) sim.entscheide(true); }
    else if (R.ziel === 'halte') { R.da = Math.min(R.soll, Math.floor(this.uhr / sek(1))); if (R.da >= R.soll) sim.entscheide(true); }
    else if (R.ziel === 'boss') { const b = this.boss; R.da = b ? R.soll - b.hp : R.soll; if (!b) sim.entscheide(true); }
    else if (R.offen) {
      const x = R.ausgang % z.w, y = (R.ausgang / z.w) | 0, ab = p => Math.abs(p.x - x) + Math.abs(p.y - y), l = z.spieler.filter(p => p.lebt); if (!l.length) return;
      if (l.some(p => ab(p) < 0.6)) this._kasten++;
      if (this._kasten && l.some(p => ab(p) < 0.6) && (l.every(p => ab(p) < 1.6) || this._kasten > WARTEN)) { R.da = 1; sim.entscheide(true); }   // wer trödelt, hält die anderen nicht ewig auf
    }
  }
}

/* Endgegner ohne eigenes Verhalten: schlendert auf den Nächsten zu und stampft */
function stampfer(R, b) {
  if (b.tat === 6) { if (b.uhr === 1) R.zone(R.umkreis(b.x, b.y, b.gross / 2 + 0.9), { warn: sek(1) }); if (b.uhr > sek(1.6)) R.tu(b, TAT.NORMAL); return; }
  const [p] = R.naechster(b.x, b.y); if (p) R.schwebe(b, p.x, p.y, 1.1 + R.wut * 0.6); R.zerquetsche(b); if (b.uhr > sek(3.5 - R.wut * 1.5)) R.tu(b, 6);
}

/* Die Haken, mit denen sich der Ablauf an die Sim hängt */
export const ABLAUF = {
  aufbau(sim) { sim.reise = new Ablauf(sim); sim.reise.aufbau(); },
  nachher(sim) {
    const R = sim.reise; if (sim.entschieden) { for (const q of sim.zustand.wesen.slice()) if (q.tat === TAT.STIRBT && ++q.uhr >= (q.dauer || ABTRITT)) R.entferne(q); return; }
    const z = sim.zustand, a = z.reise.ausgang; if (a >= 0 && z.sprossen.length) z.sprossen = z.sprossen.filter(q => q.i !== a);   // der Briefkasten wächst nicht zu
    R.uhr++; R._wesenSchritt(); R._flammen(); R._zonen(); R._beruehrung(); R._ziel(); if (!sim.entschieden) R._marken();   // erst das Ziel: Gleichstand geht an die Reisenden
  },
  beiTod(sim, p) { sim.reise.marke(p); },
  beiDing(sim, p, art) {
    const R = sim.zustand.reise, x = Math.round(p.x), y = Math.round(p.y);
    if (art === DING.brief) { R.da++; sim.ereignis(['brief', p.id, x, y, R.da]); return true; }
    if (art === DING.porto) { R.porto = Math.min(9, R.porto + 1); return true; }
    return false;
  },
  beiDingBrand(sim, i) { const a = sim.dingAuf(i); return a === DING.brief || a === DING.porto; },
  beiFeldWeg(sim, i) {
    const R = sim.reise, z = sim.zustand; if (i !== R._kastenIn || z.reise.offen) return;
    z.reise.ausgang = i; z.reise.offen = 1; sim.ereignis(['offen', i]);
  },
};
