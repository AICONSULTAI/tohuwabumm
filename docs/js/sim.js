/* Die Wahrheit einer Runde. Läuft nur beim Gastgeber, in festen Schritten, ohne Uhr und ohne fremden Zufall:
   gleiche Saat und gleiche Eingaben ergeben dieselbe Runde. */
import { FELD, DING, DINGE, LEIDEN, REGELWERK as R, CFG, RX, RY, DT, TPS, gegen, sek, klemme, wuerfel } from './konfig.js';
import { bewege } from './bewegung.js';
import { baueKarte } from './karten.js';
import { EIGENHEIT } from './eigenheiten.js';
import { REGEL } from './regeln.js';
import { ABLAUF } from './reise/ablauf.js';

const NACHLAUF = sek(1.2), NOTBREMSE = sek(12), LETZTER_REGEN = sek(10), GEIST_NACH = sek(1.5);
const GEIST_TEMPO = 5.5, GEIST_ZUENDER = sek(1.4), IMMUN = sek(1), KURZE_WEITE = 1, EPS = 1e-6;
const DICHTE = [0.24, 0.42, 0.65];                          // Anteil der weichen Blöcke mit Inhalt je cfg.dinge
const SCHALTER = ['stiefel', 'schleuder', 'stachel', 'fern', 'schild', 'super'];
const LEER = { r: 0, b: false, a: false };
const leidenId = p => LEIDEN[p.leiden | 0]?.id;

export class Sim {
  constructor({ welt = 'teich', w = 13, h = 9, spieler = [], saat = 1, cfg = {}, regel = null, etappe = null }) {   // etappe: Eintrag aus reise/etappen.js oder null
    this.cfg = { ...CFG, ...cfg }; this.saat = saat >>> 0; this.zufall = wuerfel((this.saat ^ 0x7A11) >>> 0);
    this.etappe = etappe; this.geschafft = false;
    this.vorbei = false; this.sieger = []; this.eigen = {}; this.regelwerk = {};
    this.zuender = R.zuender;                               // regeln.js darf den Zünder für die Runde verkürzen
    this._ereignisse = []; this._naechsteId = 1; this._entschieden = -1; this._gesammelt = new Map(); this._immun = new Map();
    const karte = baueKarte({ welt, w, h, saat: this.saat, cfg: this.cfg, starts: spieler.length, nah: !!etappe, dicht: etappe?.dicht }); this.karte = karte;
    this.zustand = {
      welt, regel: regel || null, eigenheit: !!this.cfg.eigenheiten, w, h, tick: 0, rest: Math.round(this.cfg.zeit * TPS),
      feld: karte.feld, boden: new Uint8Array(w * h), rohre: [], dinge: [], bomben: [], flammen: [], brennt: [], schatten: [], sprossen: [], wesen: [], zonen: [], reise: null,
      welle: null, warnung: null, dunkel: 0, spieler: [],
    };
    this.versteckt = new Int8Array(w * h).fill(-1);         // Ding unter jedem weichen Block, -1 = nichts
    this._brand = new Int16Array(w * h);                    // Index + 1 der Flamme auf jedem Feld
    this._verstecke(); this._setzeSpieler(spieler, karte.starts); this._planeTorschluss();
    this.haken = [this.cfg.eigenheiten ? EIGENHEIT[welt] : null, regel ? REGEL[regel] : null, etappe ? ABLAUF : null].filter(Boolean);
    this._seitenAnfang = this._seiten();
    this._ruf('aufbau');
  }

  /* ---------- Aufbau ---------- */
  _verstecke() {
    const z = this.zustand, weich = []; for (let i = 0; i < z.feld.length; i++) if (z.feld[i] === FELD.WEICH) weich.push(i);
    this.zufall.misch(weich);
    const n = Math.round(weich.length * DICHTE[klemme(this.cfg.dinge | 0, 0, 2)]);
    for (let k = 0; k < n; k++) this.versteckt[weich[k]] = this.wuerfleDing();
  }
  wuerfleDing() {
    let summe = 0; for (const d of DINGE) summe += d.gewicht;
    let v = this.zufall() * summe; for (let k = 0; k < DINGE.length; k++) { v -= DINGE[k].gewicht; if (v < 0) return k; }
    return 0;
  }
  _setzeSpieler(liste, starts) {
    const modus = this.cfg.modus, platz = new Map();
    if (modus === 'alle') liste.forEach((s, k) => platz.set(s, starts[k]));
    else {                                                  // Mitstreiter nebeneinander: Starts von links nach rechts, Teams nacheinander
      const reihe = starts.slice().sort((a, b) => a.x - b.x || a.y - b.y), folge = liste.map((s, k) => [s, k, this._seite(s)]).sort((a, b) => (a[2] < b[2] ? -1 : a[2] > b[2] ? 1 : a[1] - b[1]));
      if (this.zufall() < 0.5) reihe.reverse();
      folge.forEach(([s], k) => platz.set(s, reihe[k]));
    }
    const { w, h } = this.zustand;
    liste.forEach((s, k) => {
      const o = platz.get(s) || starts[k % starts.length];
      this.zustand.spieler.push({
        id: s.id, name: s.name ?? '', farbe: s.farbe | 0, hut: s.hut | 0, team: s.team | 0, ki: s.ki ?? -1,
        x: o.x, y: o.y, blick: o.y > (h - 1) / 2 ? 1 : 3, laeuft: false, lebt: true, geist: false,
        tempo: R.tempoAnfang, bomben: R.bombenAnfang, weite: R.weiteAnfang, stiefel: 0, schleuder: 0, stachel: 0, fern: 0, schild: 0, super: 0,
        leiden: 0, leidenRest: 0, schutz: 0, starr: 0, rr: 0, rv: 0, rohr: 0, gelegt: 0, totSeit: -1, kartoffel: 0, geisterPause: 0,
      });
      this._gesammelt.set(s.id, []); this._immun.set(s.id, 0);
    });
  }
  _planeTorschluss() {
    const { w, h } = this.zustand, cx = (w - 1) / 2, cy = (h - 1) / 2, kern = (x, y) => Math.abs(x - cx) <= 2 && Math.abs(y - cy) <= 1;
    this._spirale = []; this._kern = [];
    for (let k = 0; k < Math.ceil(Math.min(w, h) / 2); k++) {
      const x1 = w - 1 - k, y1 = h - 1 - k, dazu = (x, y) => (kern(x, y) ? this._kern : this._spirale).push(y * w + x);
      for (let x = k; x <= x1; x++) dazu(x, k);
      for (let y = k + 1; y <= y1; y++) dazu(x1, y);
      if (y1 > k) for (let x = x1 - 1; x >= k; x--) dazu(x, y1);
      if (x1 > k) for (let y = y1 - 1; y > k; y--) dazu(k, y);
    }
    this._fallUhr = 0; this._regenUhr = -1; this._geschlossen = false;
  }

  /* ---------- Ein Schritt ---------- */
  schritt(eingaben) {
    const z = this.zustand, spielt = !this.vorbei; z.tick++;
    if (spielt) { z.rest--; this._ruf('vorher', eingaben); }
    this._glut();
    const n = z.spieler.length;
    for (let k = 0; k < n; k++) {                           // Reihenfolge wechselt, damit niemand immer zuerst zugreift
      const p = z.spieler[(k + z.tick) % n], e = spielt ? this._eingabe(eingaben, p.id) : LEER;
      if (p.lebt) this._figur(p, e); else this._toter(p, e);
    }
    if (spielt) this._anstecken();
    this._bomben();
    this._flammenwirkung();
    if (spielt) this._torschluss();
    this._schatten();
    if (spielt) { this._ruf('nachher'); this._zaehleBomben(); this._pruefeEnde(); }
  }
  _eingabe(e, id) {
    const v = e && (typeof e.get === 'function' ? e.get(id) : e[id]); if (!v) return LEER;
    const r = v.r | 0; return { r: r >= 1 && r <= 4 ? r : 0, b: !!v.b, a: !!v.a };
  }
  _ruf(name, a, b) { let ja = false; for (const k of this.haken || []) if (k[name] && k[name](this, a, b) === true) ja = true; return ja; }

  /* ---------- Figuren ---------- */
  /* Die Vorhersage der Mitspieler rechnet dieselbe Reihenfolge nach: leidenRest, bewege(), starr, dann Bombe */
  _figur(p, e) {
    const z = this.zustand;
    if (p.leiden && --p.leidenRest <= 0) { p.leiden = 0; p.leidenRest = 0; this._immun.set(p.id, IMMUN); }
    const im = this._immun.get(p.id); if (im > 0) this._immun.set(p.id, im - 1);
    const { laeuft, stoss } = bewege(p, e.r, z); p.laeuft = laeuft;
    if (p.starr > 0) p.starr--;
    if (p.schutz > 0) p.schutz--;
    if (stoss && p.stiefel) this._trete(p, stoss);
    this._aufheben(p);
    if (p.starr > 0) return;
    if (e.b || (leidenId(p) === 'schiss' && !this.vorbei)) this.legeBombe(p);
    if (e.a) this._aktion(p);
  }
  _aufheben(p) {
    const z = this.zustand; if (!z.dinge.length || this.vorbei) return;
    const art = this.nimmDing(Math.round(p.y) * z.w + Math.round(p.x)); if (art < 0) return;
    if (!this._ruf('beiDing', p, art)) this.gib(p, art); this.ereignis(['ding', p.id, art, Math.round(p.x), Math.round(p.y)]);
  }
  /* Wirkung eines Dings auf eine Figur */
  gib(p, art) {
    const id = DINGE[art].id, max = DINGE[art].max;
    if (id === 'pech') { this.leide(p, 1 + this.zufall.zahl(LEIDEN.length - 1)); return; }
    const feld = id === 'bombe' ? 'bomben' : id; if (p[feld] >= max) return;
    p[feld]++; this._gesammelt.get(p.id)?.push(art);
  }
  leide(p, art, rest = R.leiden) { p.leiden = art; p.leidenRest = rest; this.ereignis(['leiden', p.id, art]); }
  _anstecken() {
    const l = this.zustand.spieler;
    for (const a of l) if (a.lebt && a.leiden) for (const b of l) {
      if (a === b || !b.lebt || b.leiden || this._immun.get(b.id) > 0) continue;
      if (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) >= 0.7) continue;
      this.leide(b, a.leiden, a.leidenRest);                // nur die Restzeit: so kann es nicht ewig hin und her wandern
    }
  }
  _aktion(p) {
    const z = this.zustand, x = Math.round(p.x), y = Math.round(p.y);
    if (p.schleuder) {
      const b = this._bombeBei(x, y) || this._bombeBei(x + RX[p.blick], y + RY[p.blick]);
      if (b) { this.ereignis(['wurf', Math.round(b.x), Math.round(b.y)]); this.wirf(b, p.blick, R.wurfWeite); return; }
    }
    if (p.stiefel) { const b = z.bomben.find(q => q.r && !q.flug && q.art === 0 && q.besitzer === p.id && !q.halt); if (b) { b.halt = true; b.dann = 0; return; } }
    if (p.fern) { const b = z.bomben.find(q => q.fern && !q.flug && q.art === 0 && q.besitzer === p.id); if (b) this.zuende(b); }
  }
  _bombeBei(x, y) { for (const b of this.zustand.bomben) if (!b.flug && b.art !== 1 && Math.round(b.x) === x && Math.round(b.y) === y) return b; return null; }
  lebende() { return this.zustand.spieler.filter(p => p.lebt); }

  /* Ein Treffer: Topfdeckel und Schonzeit zählen. Für alles, was nicht zu überleben ist: toete(). */
  triff(p, taeterId = -1) {
    if (!p.lebt || p.schutz > 0 || this.vorbei || this.geschafft) return false;
    if (p.schild) { p.schild = 0; p.schutz = R.schutz; this._vergiss(p, DING.schild); this.ereignis(['schild', p.id]); return false; }
    return this.toete(p, taeterId);
  }
  toete(p, taeterId = -1) {
    if (!p.lebt || this.vorbei || this.geschafft) return false;
    p.lebt = false; p.laeuft = false; p.totSeit = 0; p.leiden = 0; p.leidenRest = 0; p.schutz = 0; p.starr = 0; p.rv = 0;
    this.ereignis(['tod', p.id, taeterId, p.x, p.y]);
    for (const b of this.zustand.bomben) if (b.fern && b.besitzer === p.id) b.rest = Math.min(b.rest, R.kette);
    this._ruf('beiTod', p);
    this.streue(p, Math.min(6, Math.ceil(this._gesammelt.get(p.id).length / 2)));
    return true;
  }
  _vergiss(p, art) { const l = this._gesammelt.get(p.id), k = l ? l.indexOf(art) : -1; if (k >= 0) l.splice(k, 1); return k >= 0; }
  /* Zieht eine AUFGESAMMELTE Stufe ab, false, wenn es keine gibt */
  nimmStufe(p, art) { if (!this._vergiss(p, art)) return false; const id = DINGE[art].id, feld = id === 'bombe' ? 'bomben' : id; if (p[feld] > 0) p[feld]--; return true; }
  /* Wirft anzahl aufgesammelte Dinge der Figur auf freie Felder. Startausrüstung und Geschenke der Regeln bleiben dran. */
  streue(p, anzahl) {
    const z = this.zustand, l = this._gesammelt.get(p.id), frei = []; if (!l || !l.length || anzahl <= 0) return 0;
    for (let i = 0; i < z.feld.length; i++) {
      const x = i % z.w, y = (i / z.w) | 0;
      if (!this.frei(x, y) || this.dingAuf(i) >= 0 || z.flammen.some(f => f.i === i) || z.schatten.some(s => s.i === i)) continue;
      if (!z.spieler.some(q => q.lebt && Math.round(q.x) === x && Math.round(q.y) === y)) frei.push(i);
    }
    this.zufall.misch(frei); this.zufall.misch(l); let n = 0;
    while (n < anzahl && l.length && frei.length) {
      const art = l.pop(), i = frei.pop(), id = DINGE[art].id, feld = id === 'bombe' ? 'bomben' : id;
      if (p[feld] > 0) p[feld]--;
      z.dinge.push({ i, art }); this.ereignis(['streut', p.id, i, art]); n++;
    }
    return n;
  }

  /* ---------- Ausgeschiedene ---------- */
  _toter(p, e) {
    p.totSeit++; const z = this.zustand;
    if (!p.geist) { if (this.cfg.geister && p.totSeit === GEIST_NACH && !this.vorbei) this._spuke(p); return; }
    if (p.geisterPause > 0) p.geisterPause--;
    p.laeuft = false; if (e.r) this._geistLaeuft(p, e.r);
    if ((e.b || e.a) && p.geisterPause <= 0) {
      const r = p.y < -0.5 ? 3 : p.y > z.h - 0.5 ? 1 : p.x < 0 ? 2 : 4, waag = r === 2 || r === 4;
      const x = waag ? Math.round(p.x) : klemme(Math.round(p.x), 0, z.w - 1), y = waag ? klemme(Math.round(p.y), 0, z.h - 1) : Math.round(p.y);
      p.blick = r; p.geisterPause = R.geisterPause; this.ereignis(['wurf', x, y]);
      this.wirf(this._neueBombe({ x, y, besitzer: p.id, zuender: GEIST_ZUENDER, weite: KURZE_WEITE, art: 2 }), r, R.wurfWeite);
    }
  }
  _spuke(p) {                                               // zum nächstgelegenen Punkt auf dem Rand
    const { w, h } = this.zustand, ab = [p.y + 1, w - p.x, h - p.y, p.x + 1], k = ab.indexOf(Math.min(...ab));
    if (k === 0) p.y = -1; else if (k === 1) p.x = w; else if (k === 2) p.y = h; else p.x = -1;
    p.geist = true; p.blick = [3, 4, 1, 2][k]; p.geisterPause = R.geisterPause >> 1; p.rohr = 0; p.rr = 0; this.ereignis(['geist', p.id]);
  }
  /* Wird auch von der Vorhersage gerufen, mit { zustand } als this: hier nichts anderes von this benutzen */
  _geistLaeuft(p, r) {
    const { w, h } = this.zustand, weg = GEIST_TEMPO * DT, waag = r === 2 || r === 4;
    const aufWaag = p.y === -1 || p.y === h, aufSenk = p.x === -1 || p.x === w;
    p.blick = r;
    if (waag ? aufWaag : aufSenk) {
      if (waag) p.x = klemme(p.x + RX[r] * weg, -1, w); else p.y = klemme(p.y + RY[r] * weg, -1, h); p.laeuft = true;
    } else if (waag) {                                      // an der Seite, will quer: hilft nur nah an einer Ecke, dann dorthin
      const ziel = p.y < 0.5 ? -1 : p.y > h - 1.5 ? h : null; if (ziel !== null && (p.x === -1 ? r === 2 : r === 4)) { p.y += klemme(ziel - p.y, -weg, weg); p.laeuft = true; }
    } else {
      const ziel = p.x < 0.5 ? -1 : p.x > w - 1.5 ? w : null; if (ziel !== null && (p.y === -1 ? r === 3 : r === 1)) { p.x += klemme(ziel - p.x, -weg, weg); p.laeuft = true; }
    }
  }

  /* ---------- Bomben ---------- */
  _neueBombe(o) {
    const b = { id: this._naechsteId++, x: o.x, y: o.y, r: 0, besitzer: o.besitzer, rest: o.rest ?? o.zuender, zuender: o.zuender, weite: o.weite, stachel: o.stachel ? 1 : 0, fern: o.fern ? 1 : 0, flug: null, art: o.art | 0,
      gratis: !!o.gratis, halt: false, dann: 0, wurf: null };
    this.zustand.bomben.push(b); return b;
  }
  /* opt: { x, y, weite, zuender, art, stachel, fern, gratis }. gratis: zählt nicht zum Vorrat und fragt nicht nach Ladehemmung. */
  legeBombe(p, opt = {}) {
    if (this.vorbei) return null;
    const z = this.zustand, x = opt.x ?? Math.round(p.x), y = opt.y ?? Math.round(p.y);
    if (!this.frei(x, y)) return null;
    if (p && !opt.gratis && (p.gelegt >= p.bomben || leidenId(p) === 'sperre')) return null;
    const voll = Math.max(z.w, z.h), fern = opt.fern ?? (p ? p.fern : 0), zuender = opt.zuender ?? (fern ? NOTBREMSE : this.zuender);
    const weite = opt.weite ?? (!p ? R.weiteAnfang : leidenId(p) === 'mickrig' ? KURZE_WEITE : p.super ? voll : p.weite);
    const b = this._neueBombe({ x, y, besitzer: p ? p.id : -1, zuender, weite, stachel: opt.stachel ?? (p ? p.stachel : 0), fern, art: opt.art, gratis: opt.gratis });
    if (p && !opt.gratis && b.art === 0) p.gelegt++;
    this.ereignis(['bombe', x, y, b.id]); return b;
  }
  /* Neu gezählt statt mitgeführt: Eigenheiten dürfen Bomben auch einfach verschwinden lassen */
  _zaehleBomben() { for (const p of this.zustand.spieler) { let n = 0; for (const b of this.zustand.bomben) if (b.besitzer === p.id && b.art === 0 && !b.gratis) n++; p.gelegt = n; } }

  _trete(p, r) {
    const b = this._bombeBei(Math.round(p.x) + RX[r], Math.round(p.y) + RY[r]); if (!b || b.r === r || (b.halt && b.dann === r) || this.vorbei) return;   // rollt schon so oder biegt gleich ab
    const x = Math.round(b.x), y = Math.round(b.y);
    if (this._ruf('tritt', b, r) || this.rolle(b, r)) this.ereignis(['tritt', x, y]);
  }
  /* Lässt eine liegende oder rollende Bombe in Richtung r rollen. false, wenn dort gleich Schluss ist. */
  rolle(b, r) {
    if (b.flug || b.art === 1 || !r) return false;
    const waag = r === 2 || r === 4, ab = waag ? Math.round(b.y) - b.y : Math.round(b.x) - b.x;
    if (Math.abs(ab) > EPS) {                               // neben der Spur: erst zur Feldmitte, dann abbiegen
      if (!b.r) b.r = waag ? (ab > 0 ? 3 : 1) : (ab > 0 ? 2 : 4);
      b.halt = true; b.dann = r; return true;
    }
    if (!this._rollbar(b, Math.round(b.x) + RX[r], Math.round(b.y) + RY[r])) return false;
    b.r = r; b.halt = false; b.dann = 0; return true;
  }
  _rollbar(b, x, y) {
    const z = this.zustand; if (x < 0 || y < 0 || x >= z.w || y >= z.h || z.feld[y * z.w + x] !== FELD.LEER) return false;
    const o = this._bombeBei(x, y); if (o && o !== b) return false;
    for (const p of z.spieler) if (p.lebt && Math.round(p.x) === x && Math.round(p.y) === y) return false;
    return true;
  }
  _rollt(b) {
    let weg = R.rollen * DT; const achse = b.r === 2 || b.r === 4 ? 'x' : 'y';
    for (let k = 0; k < 4 && weg > EPS && b.r; k++) {
      const d = achse === 'x' ? RX[b.r] : RY[b.r], mitte = Math.round(b[achse]), vor = (mitte - b[achse]) * d;
      if (vor > EPS) { const n = Math.min(weg, vor); b[achse] += d * n; weg -= n; if (Math.abs(b[achse] - mitte) < EPS) b[achse] = mitte; continue; }
      const X = Math.round(b.x) + (achse === 'x' ? d : 0), Y = Math.round(b.y) + (achse === 'y' ? d : 0), zu = !this._rollbar(b, X, Y);
      if (b.halt || zu) {
        if (vor < -EPS) { const n = Math.min(weg, -vor); b[achse] -= d * n; weg -= n; if (Math.abs(b[achse] - mitte) >= EPS) return; }
        b[achse] = mitte;
        if (b.halt) { const r = b.dann; b.r = 0; b.halt = false; b.dann = 0; if (r) this.rolle(b, r); return; }
        if (!this._ruf('prallt', b)) { b.r = 0; return; }
        const zurueck = gegen(b.r); b.r = this._rollbar(b, Math.round(b.x) + RX[zurueck], Math.round(b.y) + RY[zurueck]) ? zurueck : 0; continue;
      }
      const n = Math.min(weg, 0.5 + vor + 1e-4); b[achse] += d * n; weg -= n;
    }
  }

  /* Wirft eine Bombe weite Felder in Richtung r, über alles hinweg. Darf auch auf dem Rand (-1, w, h) starten. */
  wirf(b, r, weite = R.wurfWeite) {
    if (!r || b.art === 1) return false;
    b.x = Math.round(b.x); b.y = Math.round(b.y); b.r = 0; b.halt = false; b.dann = 0; b.wurf = { r, huepf: 0, offen: 0 };
    this._abschnitt(b, Math.max(1, weite | 0)); return true;
  }
  _abschnitt(b, n) {                                        // ein Bogen; am Rand endet er auf dem Ring und geht gegenüber weiter
    const { w, h } = this.zustand, r = b.wurf.r, raum = r === 2 ? w - 1 - b.x : r === 4 ? b.x : r === 3 ? h - 1 - b.y : b.y, weg = n > raum ? raum + 1 : n;
    b.wurf.offen = n > raum ? n - raum : 0;
    b.flug = { x0: b.x, y0: b.y, x1: b.x + RX[r] * weg, y1: b.y + RY[r] * weg, u: 0, dauer: n === 1 ? R.wurfDauer >> 1 : Math.max(8, Math.round(R.wurfDauer * weg / R.wurfWeite)) };
  }
  _fliegt(b) {
    const z = this.zustand, f = b.flug; if (!b.wurf) b.wurf = { r: Math.abs(f.x1 - f.x0) > Math.abs(f.y1 - f.y0) ? (f.x1 > f.x0 ? 2 : 4) : (f.y1 >= f.y0 ? 3 : 1), huepf: 0, offen: 0 };
    f.u = Math.min(1, f.u + 1 / (f.dauer || R.wurfDauer)); b.x = f.x0 + (f.x1 - f.x0) * f.u; b.y = f.y0 + (f.y1 - f.y0) * f.u; if (f.u < 1) return;
    b.x = f.x1; b.y = f.y1; const w = b.wurf, r = w.r;
    if (w.offen > 0) { if (r === 2) b.x = -1; else if (r === 4) b.x = z.w; else if (r === 3) b.y = -1; else b.y = z.h; this._abschnitt(b, w.offen); return; }
    const reihe = r === 2 || r === 4 ? z.w : z.h, i = b.y * z.w + b.x;
    const blockiert = !this.frei(b.x, b.y), besetzt = z.spieler.some(p => p.lebt && Math.round(p.x) === b.x && Math.round(p.y) === b.y);
    if (!blockiert && (!besetzt || w.huepf > reihe)) { b.flug = null; b.wurf = null; this.ereignis(['landet', b.x, b.y]); return; }
    if (++w.huepf > 2 * reihe + 2) { this._entferne(b); this.ereignis(['verpufft', b.x, b.y, i]); return; }   // ganze Reihe zu
    this.ereignis(['huepft', b.x, b.y]); this._abschnitt(b, 1);
  }
  _entferne(b) { const l = this.zustand.bomben, k = l.indexOf(b); if (k >= 0) l.splice(k, 1); return k >= 0; }

  _bomben() {
    const z = this.zustand; let faellig = null;
    for (const b of z.bomben.slice()) {
      if (b.art === 1) continue;                            // die heiße Kartoffel gehört ganz der Regel
      if (b.flug) { this._fliegt(b); continue; }            // im Flug steht der Zünder still
      if (b.r) this._rollt(b);
      if (--b.rest <= 0) (faellig ||= []).push(b);
    }
    if (faellig) for (const b of faellig) this.zuende(b);
  }
  /* Sofort hochgehen lassen */
  zuende(b) {
    if (!this._entferne(b)) return;
    const z = this.zustand, x = Math.round(b.x), y = Math.round(b.y); b.rest = 0;
    const p = z.spieler.find(q => q.id === b.besitzer); if (p && b.art === 0 && !b.gratis && p.gelegt > 0) p.gelegt--;
    this.ereignis(['bumm', x, y, b.besitzer, b.weite]);
    if (x < 0 || y < 0 || x >= z.w || y >= z.h) return;
    let mitte = 0;
    for (let r = 1; r <= 4; r++) {
      let vorher = -1;                                      // letztes Feld dieses Arms, bekommt beim Weiterlaufen seine äußere Kante
      for (let n = 1; n <= b.weite; n++) {
        const X = x + RX[r] * n, Y = y + RY[r] * n, i = Y * z.w + X;
        if (X < 0 || Y < 0 || X >= z.w || Y >= z.h || z.feld[i] === FELD.FEST) break;
        if (z.feld[i] === FELD.WEICH) { this._entzuende(i, b.besitzer); if (b.stachel) continue; break; }
        if (n === 1) mitte |= 1 << (r - 1); else if (vorher >= 0) this._flamme(vorher, 1 << (r - 1), b.besitzer);
        this._flamme(i, 1 << (gegen(r) - 1), b.besitzer, r); vorher = i;
      }
    }
    if (z.feld[y * z.w + x] !== FELD.FEST) this._flamme(y * z.w + x, mitte, b.besitzer, 0);
  }
  _entzuende(i, besitzer) { const l = this.zustand.brennt; for (const q of l) if (q.i === i) return; l.push({ i, rest: R.flamme, besitzer }); }
  /* r: Richtung weg von der Bombe, nur bei der ersten Berührung eines Feldes. Ohne r kommt bloß eine Kante dazu. */
  _flamme(i, form, besitzer, r = -1) {
    const z = this.zustand;
    if (r >= 0 && this.dingAuf(i) >= 0 && !this._ruf('beiDingBrand', i, r)) { this.nimmDing(i); this.ereignis(['dingweg', i]); }
    for (const f of z.flammen) if (f.i === i) { f.form |= form; f.rest = R.flamme; f.besitzer = besitzer; return; }
    z.flammen.push({ i, form, rest: R.flamme, besitzer });
  }
  /* Flammen und zerfallende Blöcke altern */
  _glut() {
    const z = this.zustand;
    if (z.flammen.length) { let n = 0; for (const f of z.flammen) if (--f.rest > 0) z.flammen[n++] = f; z.flammen.length = n; }
    if (z.brennt.length) {
      const fertig = []; let n = 0; for (const q of z.brennt) if (--q.rest > 0) z.brennt[n++] = q; else fertig.push(q); z.brennt.length = n;
      for (const q of fertig) if (z.feld[q.i] === FELD.WEICH) { this.setzeFeld(q.i, FELD.LEER); this.ereignis(['weg', q.i, q.besitzer]); this._ruf('beiFeldWeg', q.i); }
    }
  }
  _flammenwirkung() {
    const z = this.zustand; if (!z.flammen.length) return; const brand = this._brand.fill(0);
    z.flammen.forEach((f, k) => { brand[f.i] = k + 1; });
    for (const b of z.bomben) if (!b.flug && b.art !== 1 && b.rest > R.kette && brand[Math.round(b.y) * z.w + Math.round(b.x)]) b.rest = R.kette;
    if (this.vorbei) return;
    for (const p of z.spieler) { if (!p.lebt) continue; const k = brand[Math.round(p.y) * z.w + Math.round(p.x)]; if (k) this.triff(p, z.flammen[k - 1].besitzer); }
  }

  /* ---------- Felder und Dinge ---------- */
  frei(x, y) { const z = this.zustand; return x >= 0 && y >= 0 && x < z.w && y < z.h && z.feld[y * z.w + x] === FELD.LEER && !this._bombeBei(x, y); }
  dingAuf(i) { for (const d of this.zustand.dinge) if (d.i === i) return d.art; return -1; }
  nimmDing(i) { const l = this.zustand.dinge; for (let k = 0; k < l.length; k++) if (l[k].i === i) return l.splice(k, 1)[0].art; return -1; }
  legeDing(i, art) { const z = this.zustand; if (z.feld[i] !== FELD.LEER || this.dingAuf(i) >= 0) return false; z.dinge.push({ i, art }); return true; }
  /* Wert setzen, ohne jemanden zu verletzen. LEER legt den Inhalt des Blocks frei, WEICH kann mit ding neuen bekommen. */
  setzeFeld(i, wert, ding = -1) {
    const z = this.zustand, alt = z.feld[i]; z.feld[i] = wert;
    if (wert === FELD.LEER) { if (alt === FELD.WEICH && this.versteckt[i] >= 0) this.legeDing(i, this.versteckt[i]); this.versteckt[i] = -1; return; }
    this.versteckt[i] = wert === FELD.WEICH ? ding : -1; this.nimmDing(i);
    if (z.flammen.length) z.flammen = z.flammen.filter(f => f.i !== i);
    if (z.brennt.length) z.brennt = z.brennt.filter(q => q.i !== i);
    if (z.sprossen.length) z.sprossen = z.sprossen.filter(q => q.i !== i);
  }
  /* Schatten ankündigen; nach REGELWERK.schatten Schritten kracht der Block herunter */
  lassFallen(i, art, ding = -1) {
    const z = this.zustand; if (z.feld[i] === FELD.FEST) return false;
    for (const s of z.schatten) if (s.i === i) { if (art === FELD.FEST) s.art = art; return false; }
    z.schatten.push({ i, rest: R.schatten, art, ding }); return true;
  }
  _schatten() {
    const z = this.zustand; if (!z.schatten.length) return;
    const jetzt = []; let n = 0; for (const s of z.schatten) if (--s.rest > 0) z.schatten[n++] = s; else jetzt.push(s); z.schatten.length = n;
    for (const s of jetzt) {
      const x = s.i % z.w, y = (s.i / z.w) | 0; if (z.feld[s.i] === FELD.FEST || (s.art === FELD.WEICH && z.feld[s.i] !== FELD.LEER)) continue;
      if (this.vorbei) continue;
      let abgefangen = false;
      for (const p of z.spieler) if (p.lebt && Math.round(p.x) === x && Math.round(p.y) === y) {
        if (s.art === FELD.WEICH && (p.schild || p.schutz > 0)) { this.triff(p, -1); abgefangen = true; } else this.toete(p, -1);
      }
      if (abgefangen) { this.ereignis(['weg', s.i, -1]); continue; }
      for (const b of z.bomben.slice()) if (!b.flug && b.art !== 1 && Math.round(b.x) === x && Math.round(b.y) === y) this._entferne(b);
      this.setzeFeld(s.i, s.art, s.ding ?? -1); this.ereignis(['faellt', s.i, s.art]);
    }
  }

  /* ---------- Rundenende ---------- */
  _torschluss() {
    const z = this.zustand; if (z.rest > 0 || this.entschieden || (this.etappe && !this.etappe.zeit)) return;
    if (!this._geschlossen) { this._geschlossen = true; this.ereignis(['torschluss']); }
    if (--this._fallUhr > 0) return;
    const naechstes = l => { while (l.length) { const i = l.shift(); if (z.feld[i] !== FELD.FEST) return i; } return -1; };
    let i = naechstes(this._spirale);
    if (i < 0) {
      if (this._regenUhr < 0) { this._regenUhr = z.tick + LETZTER_REGEN; this.zufall.misch(this._kern); }
      if (z.tick < this._regenUhr) return;
      i = naechstes(this._kern);
    }
    if (i >= 0) { this._fallUhr = R.torschluss; this.lassFallen(i, FELD.FEST); }
  }
  /* Nach team, nicht nach ki: Fällt ein Mensch aus, übernimmt ein Computer die Figur, sie bleibt aber auf ihrer Seite */
  _seite(p) { return this.cfg.modus === 'alle' ? p.id : 't' + (p.team | 0); }
  _seiten() { const s = new Set(); for (const p of this.zustand.spieler) if (p.lebt) s.add(this._seite(p)); return s.size; }
  get entschieden() { return this._entschieden >= 0; }
  /* Auf der Reise entscheidet der Ablauf der Etappe */
  entscheide(geschafft) { if (this.entschieden) return; this.geschafft = !!geschafft; this._entschieden = geschafft ? NACHLAUF * 2 : NACHLAUF; this.zustand.schatten.length = 0; this.zustand.zonen.length = 0; }
  _pruefeEnde() {
    if (this.etappe) {
      if (this._entschieden < 0 || --this._entschieden > 0) return;
      this.sieger = this.geschafft ? this.zustand.spieler.map(p => p.id) : []; this.vorbei = true; this.ereignis(['rundenende', this.sieger.slice()]); return;
    }
    const n = this._seiten(), grenze = this._seitenAnfang > 1 ? 1 : 0;   // allein in der Arena: es geht weiter, bis man ausscheidet
    if (this._entschieden < 0) { if (n <= grenze) { this._entschieden = NACHLAUF; this.zustand.schatten.length = 0; } return; }   // wer übrig ist, wird nicht noch von oben erschlagen
    if (--this._entschieden > 0) return;
    const oben = this.zustand.spieler.find(p => p.lebt), seite = oben ? this._seite(oben) : null;
    this.sieger = oben ? this.zustand.spieler.filter(p => this._seite(p) === seite).map(p => p.id) : [];
    this.vorbei = true; this.ereignis(['rundenende', this.sieger.slice()]);
  }

  /* ---------- Ereignisse ---------- */
  ereignis(ev) { this._ereignisse.push(ev); if (this._ereignisse.length > 5000) this._ereignisse.splice(0, 2500); }
  nimmEreignisse() { const l = this._ereignisse; this._ereignisse = []; return l; }
}
