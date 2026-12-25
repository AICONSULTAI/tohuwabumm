/* Partieablauf: Aufstellung, Runden, Punkte, Statistik, Auszeichnungen. Läuft nur beim Gastgeber.

   Punkte: im Modus 'alle' zählt punkte[id], in 'teams' und 'menschen' zählen punkte.t0 und punkte.t1.
   In 'menschen' sind Team 0 die Menschen und Team 1 die Computer. Im Modus 'alle' ist team immer -1.
   Auf der 'reise' gehören alle zu Team 0, punkte.t0 zählt geschaffte Etappen. Statt Runden gibt es Etappen und
   dazwischen die Phase 'post' (Ansichtskarte), aus der nur weiter() herausführt. */
import { CFG, STUFEN, MAX_SPIELER, REISE_MAX, REGELWERK, REGELN, FARBEN, HUETE, SPRUECHE, BOTNAMEN, ARENEN, DING, arenaFuer, sek, klemme, wuerfel } from './konfig.js';
import { WELTIDS, WELT } from './welten.js';
import { Sim } from './sim.js';
import { Ki } from './ki.js';
import { ETAPPEN, JE_KAPITEL } from './reise/etappen.js';
import { VON_VIECH, VON_BOSS } from './reise/ablauf.js';

export const NAME_MAX = 14;
const ENDE_DAUER = sek(4), ENDE_VERLOREN = sek(2.5), KI_BEGLEITER = 2, KI_ERSATZ = 1, GETRENNT_LOBBY = sek(8), GETRENNT_ERSATZ = sek(20);
const STEHT = Object.freeze({ r: 0, b: false, a: false });
const zahl = (v, a, b, sonst) => (Number.isFinite(v) ? klemme(Math.round(v), a, b) : sonst);

/* Unsichtbares und Steuerzeichen raus, damit sich niemand als leerer Name oder rückwärts einträgt */
export const saubererName = n => Array.from(String(n ?? '').slice(0, 80).replace(/[\p{C}\u115f\u1160\u3164\uffa0]/gu, ' ').replace(/\s+/g, ' ').trim()).slice(0, NAME_MAX).join('').trim();

const PRUEF = {
  welt: v => (v === 'zufall' || v === 'reihum' || (typeof v === 'string' && Object.hasOwn(WELT, v)) ? v : undefined),
  siege: v => zahl(v, 1, 9), zeit: v => zahl(v, 30, 600), arena: v => (v === 'auto' || (typeof v === 'string' && Object.hasOwn(ARENEN, v)) ? v : undefined),
  modus: v => (['alle', 'teams', 'menschen', 'reise'].includes(v) ? v : undefined), fuellen: v => zahl(v, 0, MAX_SPIELER), staerke: v => zahl(v, 0, 2), dinge: v => zahl(v, 0, 2),
  eigenheiten: v => !!v, verrueckt: v => zahl(v, 0, 2), geister: v => !!v,
  etappe: v => zahl(v, 0, ETAPPEN.length - 1), begleiter: v => zahl(v, 0, REISE_MAX - 1), siegel: v => (typeof v === 'string' && /^[0-3]*$/.test(v) ? v.slice(0, ETAPPEN.length) : ''),
};
export function pruefeCfg(teil) {
  const aus = {}; if (!teil || typeof teil !== 'object') return aus;
  for (const k of Object.keys(CFG)) if (k in teil) { const v = PRUEF[k] ? PRUEF[k](teil[k]) : typeof teil[k] === typeof CFG[k] ? teil[k] : undefined; if (v !== undefined) aus[k] = v; }
  return aus;
}
const leereStatistik = () => ({ bumms: 0, opfer: 0, eigentore: 0, bloecke: 0, dinge: 0, gerannt: 0, steht: 0, lebt: 0, tritte: 0, leiden: 0, schilde: 0, sprueche: 0, zuerst: 0, team: 0, rohre: 0, siege: 0 });
const reiseStatistik = () => ({ ...leereStatistik(), geholt: 0, viecher: 0, boss: 0, briefe: 0, raus: 0, vonViech: 0, vonBoss: 0 });
const EHRE = new Set(['eigentore', 'geholt']);               // kommen auch bei Gleichstand dran und vor allen anderen
const REISEPREISE = [
  ['geholt', 1, 'Rückholdienst', s => [`${s.geholt === 1 ? 'Einmal' : s.geholt + '-mal'} jemanden aufgelesen und neu frankiert.`, `${s.geholt === 1 ? 'Eine Sendung' : s.geholt + ' Sendungen'} vom Boden gerettet. Die Gebühr zahlt der Empfänger.`]],
  ['viecher', 5, 'Kammerjäger ehrenhalber', s => [`${s.viecher} Viecher weggepustet. Eines soll vorher noch gewinkt haben.`, `${s.viecher} Viecher weniger. In den Akten gelten sie als verzogen.`]],
  ['boss', 2, 'Beschwerdestelle', s => [`${s.boss} Treffer bei Leuten gelandet, die viermal so groß sind. Der Betriebsrat weiß Bescheid.`, `${s.boss}-mal nach oben getreten. So kommt man auch voran.`]],
  ['briefe', 3, 'Briefträger auf Probe', s => [`${s.briefe} Briefe gefunden und keinen davon gelesen. Angeblich.`, `${s.briefe} Briefe eingesammelt. Zwei davon waren Reklame.`]],
  ['raus', 3, 'Zurück an Absender', s => [`${s.raus}-mal ausgeschieden. Der Stempel ist schon ganz blass.`]],
  ['vonViech', 2, 'Streichelzoo', s => [`Wollte ${s.vonViech}-mal ein Viech anfassen. Das Viech wollte das auch.`]],
  ['vonBoss', 2, 'Am falschen Fleck', s => [`Stand ${s.vonBoss}-mal genau dort, wo es gleich wehtut. Es war angekündigt.`]],
];

export class Match {
  constructor(cfg = {}, { saat } = {}) {
    this.cfg = { ...CFG, ...pruefeCfg(cfg) };
    this.zufall = wuerfel(saat ?? (Math.random() * 2 ** 32));
    this.spieler = []; this.phase = 'lobby'; this.restPhase = 0; this.runde = 0; this.welt = null; this.regel = null;
    this.punkte = {}; this.letzteSieger = []; this.statistik = {}; this.sim = null; this.pause = false;
    this.reise = null;                           // { nr, blatt: 'vorher'|'verloren'|'ende'|null, geschafft, siegel 0..3, versuche /* so oft wurde diese Etappe schon begonnen */ }
    this.schrittNr = 0; this.rundeNr = 0;        // rundeNr zählt über alle Partien, damit das Netz Runden unterscheiden kann
    this._bots = new Map(); this._ev = []; this._reihe = 0; this._letzteWelt = null; this._letzteRegel = null; this._preise = null; this._spruchZeit = new Map();
    this._fuelle();
  }

  /* ---------- Aufstellung ---------- */
  get teamspiel() { return this.cfg.modus !== 'alle'; }
  get aufReise() { return this.cfg.modus === 'reise'; }
  get _ersatz() { return this.aufReise ? KI_ERSATZ : this.cfg.staerke; }      // Stärke des Computers, der für einen Menschen einspringt
  finde(id) { return this.spieler.find(p => p.id === id) || null; }
  menschen() { return this.spieler.filter(p => p.uid); }
  _neueId() { let i = 0; while (this.spieler.some(p => p.id === i) || this._figur(i)) i++; return i; }   // auch keine Kennung, unter der in dieser Runde noch eine verlassene Figur läuft
  _name(wunsch, selbst) {
    const basis = saubererName(wunsch) || 'Namenlos', belegt = n => this.spieler.some(p => p !== selbst && p.name.toLowerCase() === n.toLowerCase());
    if (!belegt(basis)) return basis;
    for (let i = 2; ; i++) { const n = Array.from(basis).slice(0, NAME_MAX - 1 - String(i).length).join('').trim() + ' ' + i; if (!belegt(n)) return n; }
  }
  _botName() { const frei = BOTNAMEN.filter(n => !this.spieler.some(p => p.name === n)); return frei.length ? this.zufall.aus(frei) : 'Ersatz ' + this._neueId(); }
  /* Menschen gehen vor: will einer die Farbe eines Computers, tauschen die beiden. */
  _farbe(wunsch, selbst) {
    const n = FARBEN.length, wer = f => this.spieler.find(p => p !== selbst && p.farbe === f), frei = () => { for (let i = 0; i < n; i++) if (!wer(i)) return i; return 0; };
    if (!Number.isInteger(wunsch) || wunsch < 0 || wunsch >= n) { const f = []; for (let i = 0; i < n; i++) if (!wer(i)) f.push(i); return f.length ? this.zufall.aus(f) : 0; }
    const da = wer(wunsch); if (!da) return wunsch;
    if (da.uid || !selbst?.uid) return selbst?.farbe >= 0 && !wer(selbst.farbe) ? selbst.farbe : frei();   // vergeben: bei der eigenen bleiben
    let f = Number.isInteger(selbst.farbe) && selbst.farbe >= 0 && !this.spieler.some(p => p !== selbst && p !== da && p.farbe === selbst.farbe) ? selbst.farbe : -1;
    if (f < 0 || f === wunsch) { f = 0; for (let i = 0; i < n; i++) if (i !== wunsch && !wer(i)) { f = i; break; } }
    da.farbe = f; this._spiegel(da); return wunsch;
  }
  _teams() {
    const m = this.cfg.modus;
    for (const p of this.spieler) p.team = m === 'alle' ? -1 : m === 'reise' ? 0 : m === 'menschen' ? (p.uid ? 0 : 1) : p.wunsch;
    if (m === 'teams' && this.phase === 'lobby') {                    // Computer gleichen die Seiten aus
      const bots = this.spieler.filter(p => !p.uid), z = [0, 0]; for (const p of this.spieler) if (p.uid) z[p.team]++;
      for (const b of bots) { const t = z[0] <= z[1] ? 0 : 1; b.team = b.wunsch = t; z[t]++; }
    }
    for (const p of this.spieler) this._spiegel(p);
  }
  _kleinereSeite() { const z = [0, 0]; for (const p of this.spieler) if (p.uid) z[p.wunsch]++; return z[0] <= z[1] ? 0 : 1; }
  _bot() {
    const b = { id: this._neueId(), uid: null, platz: -1, name: this._botName(), farbe: -1, hut: 0, team: -1, wunsch: 1, ki: this.aufReise ? KI_BEGLEITER : this.cfg.staerke, verbunden: true, bereit: true, wartet: false, getrennt: 0 };
    b.farbe = this._farbe(-1, b); b.hut = 1 + this.zufall.zahl(HUETE.length - 1); this.spieler.push(b); return b;
  }
  _fuelle(mind = 0) {
    if (this.phase !== 'lobby') return; const ziel = Math.max(this.cfg.fuellen, mind), m = this.menschen().length;
    this._stelleBots(this.aufReise ? this._begleiter() : klemme(Math.max(ziel - m, this.cfg.modus === 'menschen' && m ? 1 : 0), 0, MAX_SPIELER - m));
  }
  _begleiter() { return klemme(this.cfg.begleiter, 0, Math.max(0, REISE_MAX - this.menschen().length)); }
  _stelleBots(soll) {
    const bots = this.spieler.filter(p => !p.uid);
    while (bots.length > soll) { const b = bots.pop(); this.spieler.splice(this.spieler.indexOf(b), 1); }
    while (bots.length < soll) { const b = this._bot(); bots.push(b); if (this.phase !== 'lobby') this.statistik[b.id] = this._leereStatistik(); }
    for (const b of bots) b.ki = this.aufReise ? KI_BEGLEITER : this.cfg.staerke;
    this._teams();
  }
  setzeCfg(teil) {
    const neu = pruefeCfg(teil); if (this.phase !== 'lobby') { delete neu.modus; delete neu.fuellen; }   // mitten in der Partie zählen sonst zwei Wertungen durcheinander
    Object.assign(this.cfg, neu); if (this.phase === 'lobby') this._fuelle();
    else if (this.aufReise) { if (this.phase === 'post') this._stelleBots(this._begleiter()); }              // Schwierigkeit gilt ab der nächsten Etappe
    else if ('staerke' in neu) for (const p of this.spieler) if (p.ki >= 0) { p.ki = neu.staerke; this._bots.delete(p.id); this._spiegel(p); }
  }
  setzeStufe(name) { if (Object.hasOwn(STUFEN, name)) this.setzeCfg(STUFEN[name]); }

  neuerSpieler({ uid, platz = 0, name, farbe, hut } = {}) {
    if (!uid) return null; uid = String(uid);
    const alt = this.spieler.find(p => p.uid === uid && p.platz === platz); if (alt) { this.verbunden(alt.id, true); return alt; }
    if (this.phase === 'lobby') {
      if (this.spieler.length >= MAX_SPIELER && !this._raeume()) return null;
      const p = { id: this._neueId(), uid, platz, name: '', farbe: -1, hut: zahl(hut, 0, HUETE.length - 1, 0), team: -1, wunsch: this._kleinereSeite(), ki: -1, verbunden: true, bereit: false, wartet: false, getrennt: 0 };
      p.name = this._name(name, p); this.spieler.push(p); p.farbe = this._farbe(farbe, p); this._fuelle(); return p;
    }
    /* Mitten in der Partie: erst ein Computer, am liebsten ein lebender, dann eine längst verlassene Figur */
    const lebt = p => !!this._figur(p.id)?.lebt, bots = this.cfg.modus === 'menschen' ? [] : this.spieler.filter(p => !p.uid);
    let q = bots.find(lebt) || bots[0] || this.spieler.filter(p => p.uid && !p.verbunden && p.getrennt > GETRENNT_ERSATZ).sort((a, b) => b.getrennt - a.getrennt)[0];
    if (!q) {
      if (this.aufReise && this.spieler.length >= REISE_MAX) return null;
      if (this.spieler.length >= MAX_SPIELER) { if (this.cfg.modus !== 'menschen') return null; const b = this.spieler.filter(p => !p.uid); if (b.length < 2) return null; q = b.at(-1); this._weg(q); }
      q = { id: this._neueId(), farbe: -1, team: -1, wunsch: this._kleinereSeite(), wartet: this.phase !== 'post' }; this.spieler.push(q); if (!this.teamspiel) this.punkte[q.id] = 0; this.statistik[q.id] = this._leereStatistik();
    }
    Object.assign(q, { uid, platz, hut: zahl(hut, 0, HUETE.length - 1, 0), ki: -1, verbunden: true, bereit: true, getrennt: 0, name: '' });
    q.name = this._name(name, q); if (q.farbe < 0) q.farbe = this._farbe(farbe, q);
    this._bots.delete(q.id); if (this.cfg.modus === 'menschen' || this.aufReise) q.team = 0; else if (this.cfg.modus === 'teams' && q.team < 0) q.team = q.wunsch;
    this._spiegel(q); return q;
  }
  /* Platz schaffen: zuerst ein Computer, dann ein Mensch, dessen Verbindung schon weg ist */
  _raeume() {
    const p = this.spieler.findLast(q => !q.uid) || this.spieler.find(q => !q.verbunden); if (!p) return false;
    this.spieler.splice(this.spieler.indexOf(p), 1); return true;
  }
  _weg(p) { this.spieler.splice(this.spieler.indexOf(p), 1); this._bots.delete(p.id); delete this.punkte[p.id]; const f = this._figur(p.id); if (f && this.sim && !this.sim.vorbei && f.lebt) f.ki = this._ersatz; }
  entferne(id) {
    const p = this.finde(id); if (!p) return false;
    if (this.phase === 'lobby') { this.spieler.splice(this.spieler.indexOf(p), 1); this._fuelle(); return true; }
    if (!p.uid) return false;
    // In der Partie bleibt die Figur, ab jetzt gehört sie dem Computer
    Object.assign(p, { uid: null, platz: -1, verbunden: true, bereit: true, wartet: p.wartet, ki: this._ersatz, name: this._botName() }); this._spiegel(p); return true;
  }
  profil(id, { name, farbe, hut, team } = {}) {
    const p = this.finde(id); if (!p) return;
    if (name !== undefined && saubererName(name)) p.name = this._name(name, p);
    if (Number.isInteger(hut)) p.hut = klemme(hut, 0, HUETE.length - 1);
    if (this.phase === 'lobby' && Number.isInteger(farbe) && farbe !== p.farbe) p.farbe = this._farbe(farbe, p);
    if (this.phase === 'lobby' && (team === 0 || team === 1)) { p.wunsch = team; this._teams(); }
    this._spiegel(p);
  }
  bereit(id, ja) { const p = this.finde(id); if (p?.uid) p.bereit = !!ja; }
  verbunden(id, ja) {
    const p = this.finde(id); if (!p?.uid) return; ja = !!ja; if (p.verbunden === ja && (this.phase === 'lobby' || (p.ki < 0) === ja)) return;
    p.verbunden = ja; p.getrennt = 0; if (this.phase === 'lobby') { p.ki = -1; return; }
    p.ki = ja ? -1 : this._ersatz; this._bots.delete(p.id); this._spiegel(p);
  }
  spruch(id, nr) {
    const p = this.finde(id); if (!p || !Number.isInteger(nr) || nr < 0 || nr >= SPRUECHE.length || this.schrittNr - (this._spruchZeit.get(id) ?? -999) < 45) return;
    this._spruchZeit.set(id, this.schrittNr); if (this.statistik[id]) this.statistik[id].sprueche++; this._ev.push(['spruch', id, nr]);
  }
  _figur(id) { return this.sim?.zustand.spieler.find(p => p.id === id) || null; }
  _spiegel(p) { const f = this._figur(p.id); if (f && !p.wartet) { f.name = p.name; f.farbe = p.farbe; f.hut = p.hut; f.ki = p.ki; if (this.phase !== 'lobby' && p.team >= 0) f.team = p.team; } }

  /* ---------- Ablauf ---------- */
  start() {
    if (this.phase !== 'lobby' && this.phase !== 'sieger') return false;
    if (this.aufReise && this.spieler.filter(p => p.uid && p.verbunden).length > REISE_MAX) return false;   // die Oberfläche erklärt es
    this.phase = 'lobby'; this.sim = null; this.reise = null; for (const p of [...this.spieler]) if (p.uid && !p.verbunden) this.spieler.splice(this.spieler.indexOf(p), 1);
    for (const p of this.spieler) p.wartet = false;
    if (this.cfg.modus === 'menschen' && this.menschen().length >= MAX_SPIELER) this.cfg.modus = 'alle';   // kein Platz für einen Gegner
    this._fuelle(2);
    if (this.cfg.modus === 'teams' && new Set(this.spieler.map(p => p.team)).size < 2) { const p = this.spieler.at(-1); p.wunsch = p.team = 1 - p.team; }
    this.punkte = this.teamspiel ? { t0: 0, t1: 0 } : Object.fromEntries(this.spieler.map(p => [p.id, 0]));
    this.statistik = Object.fromEntries(this.spieler.map(p => [p.id, this._leereStatistik()])); this._preise = null; this.runde = 0; this.letzteSieger = []; this.pause = false;
    if (this.aufReise) { this.reise = { nr: this.cfg.etappe, blatt: null, geschafft: false, siegel: 0, versuche: 0 }; this._post('vorher'); return true; }
    this._neueRunde(); return true;
  }
  _neueRunde() {
    this.runde++; this.rundeNr++; for (const p of this.spieler) p.wartet = false;
    if (this.cfg.welt === 'reihum') this.welt = WELTIDS[this._reihe++ % WELTIDS.length];
    else if (this.cfg.welt === 'zufall') this.welt = this.zufall.aus(WELTIDS.filter(w => w !== this._letzteWelt));
    else this.welt = this.cfg.welt;
    this._letzteWelt = this.welt; this.regel = null;
    if (this.cfg.verrueckt === 2 || (this.cfg.verrueckt === 1 && this.runde % 3 === 0)) this.regel = this._letzteRegel = this.zufall.aus(REGELN.filter(r => r.id !== this._letzteRegel)).id;
    const { w, h } = arenaFuer(this.spieler.length, this.cfg.arena); this._bots.clear();
    if (this.cfg.modus === 'menschen') for (const p of this.spieler) p.team = p.uid ? 0 : 1; else if (this.cfg.modus === 'alle') for (const p of this.spieler) p.team = -1;
    this._baue({ w, h, cfg: { ...this.cfg } });
  }
  _baue(o) {
    this.sim = new Sim({ ...o, welt: this.welt, saat: (this.zufall() * 2 ** 32) >>> 0, regel: this.regel, spieler: this.spieler.map(({ id, name, farbe, hut, team, ki }) => ({ id, name, farbe, hut, team, ki })) });
    this.sim.nimmEreignisse(); this._ort = new Map(this.sim.zustand.spieler.map(p => [p.id, [p.x, p.y]])); this._erster = true;
    this.phase = 'start'; this.restPhase = REGELWERK.startDauer;
  }

  /* ---------- Reise ---------- */
  _post(blatt) {
    const R = this.reise, E = ETAPPEN[R.nr]; R.blatt = blatt; this.phase = 'post'; this.restPhase = 0; this.pause = false; this.sim = null; this._bots.clear(); this.welt = E.welt; this.regel = E.regel || null;
    for (const p of this.spieler) p.wartet = false;              // wer jetzt noch wartet, ist gleich dabei
    this._preise = blatt === 'ende' ? this._vergib() : null;     // Zwischenstand am Kapitelende
  }
  _etappeLos() {
    const R = this.reise, E = ETAPPEN[R.nr]; R.blatt = null; R.geschafft = false; R.versuche++; this.runde++; this.rundeNr++; this._gab = { tod: 0, porto: 0 };
    this._stelleBots(this._begleiter());
    this._baue({ ...(this.spieler.length <= 2 ? ARENEN.klein : ARENEN.gross), etappe: E, cfg: { ...this.cfg, modus: 'reise', zeit: E.zeit || 6000, eigenheiten: !!E.eigenheit, geister: true, dinge: CFG.dinge } });
  }
  _naechsteEtappe() {
    const R = this.reise; if (R.nr >= ETAPPEN.length - 1) { R.blatt = null; this._gesamtsieg(this.spieler.map(p => p.id)); return; }
    R.nr++; R.versuche = 0; this._post('vorher');
  }
  weiter() {
    if (this.phase === 'rundenende') { this.pause = false; this.restPhase = 0; this._nachRunde(); } else if (this.phase === 'sieger') this.abbruch();
    else if (this.phase === 'post') { if (this.reise.blatt === 'ende') this._naechsteEtappe(); else this._etappeLos(); }
  }
  abbruch() {
    if (this.phase === 'lobby') return; this.phase = 'lobby'; this.sim = null; this.restPhase = 0; this.pause = false; this.regel = null; this.reise = null; this._bots.clear();
    for (const p of this.spieler) { p.wartet = false; p.bereit = !p.uid; if (p.uid) p.ki = -1; } this._fuelle();
  }
  _gewonnen() {
    if (this.teamspiel) { for (const t of [0, 1]) if (this.punkte['t' + t] >= this.cfg.siege) return this.spieler.filter(p => p.team === t && !p.wartet).map(p => p.id); return null; }
    const s = Object.entries(this.punkte).filter(([, n]) => n >= this.cfg.siege).map(([id]) => +id); return s.length ? s : null;
  }
  _nachRunde() {
    if (this.reise) { if (!this.reise.geschafft) this._post('verloren'); else if (ETAPPEN[this.reise.nr].stufe === JE_KAPITEL - 1) this._post('ende'); else this._naechsteEtappe(); return; }
    const s = this._gewonnen(); if (s) this._gesamtsieg(s); else this._neueRunde();
  }
  _gesamtsieg(s) { this.phase = 'sieger'; this.restPhase = 0; this.letzteSieger = s; this._preise ||= this._vergib(); this._ev.push(['sieger', s]); }
  _rundenende() {
    const s = [...(this.sim.sieger || [])]; this.phase = 'rundenende'; this.restPhase = ENDE_DAUER; this.letzteSieger = s;
    if (s.length) {
      if (this.teamspiel) { const t = this.finde(s[0])?.team ?? this._figur(s[0])?.team; if (t === 0 || t === 1) this.punkte['t' + t]++; } else for (const id of s) if (this.finde(id)) this.punkte[id] = (this.punkte[id] || 0) + 1;
      for (const id of s) if (this.statistik[id]) this.statistik[id].siege++;
    }
    for (const f of this.sim.zustand.spieler) f.laeuft = false;       // die Zeit steht, niemand tritt auf der Stelle
    if (this.reise) {
      const R = this.reise; R.geschafft = !!this.sim.geschafft; if (R.geschafft) R.siegel = this._gab.porto ? 1 : this._gab.tod ? 2 : 3; else this.restPhase = ENDE_VERLOREN;
      this._ev.push(['etappe', R.nr, R.geschafft ? 1 : 0, R.geschafft ? R.siegel : 0]);
    }
    this._ev.push(['rundenende', s]);
  }

  /* Ein Schritt. eingaben: Map oder Objekt id → { r, b, a } für die Menschen, Computer denken selbst. */
  schritt(eingaben) {
    this.schrittNr++;
    for (const p of [...this.spieler]) if (p.uid && !p.verbunden && ++p.getrennt > GETRENNT_LOBBY && this.phase === 'lobby') this.entferne(p.id);
    if (this.pause || this.phase === 'lobby' || this.phase === 'post' || this.phase === 'sieger') return;
    if (this.phase === 'start') {
      if (this.restPhase > 0 && this.restPhase % sek(1) === 0) this._ev.push(['zaehl', this.restPhase / sek(1)]);
      if (--this.restPhase > 0) return;
      this.phase = 'spiel'; this.restPhase = 0; this._ev.push(['los']); return;
    }
    if (this.phase === 'rundenende') { if (--this.restPhase <= 0) this._nachRunde(); return; }
    const z = this.sim.zustand, ein = new Map(), lies = eingaben instanceof Map ? id => eingaben.get(id) : id => eingaben?.[id];
    for (const p of z.spieler) {
      let e = STEHT;
      if (p.ki >= 0) { let k = this._bots.get(p.id); if (!k) this._bots.set(p.id, k = new Ki(p.id, p.ki, (this.zufall() * 2 ** 32) >>> 0)); e = k.denke(z) || STEHT; } else e = lies(p.id) || STEHT;
      ein.set(p.id, e);
    }
    this.sim.schritt(ein); this._zaehle();
    if (this.sim.vorbei) this._rundenende();
  }
  nimmEreignisse() { const e = this._ev; this._ev = []; return e; }

  /* ---------- Statistik ---------- */
  _leereStatistik() { return this.aufReise ? reiseStatistik() : leereStatistik(); }
  _zaehle() {
    const S = this.statistik, z = this.sim.zustand, von = (id, was) => { if (S[id]) S[id][was]++; }; let neuanfang = false;
    for (const p of z.spieler) {
      const s = S[p.id], o = this._ort.get(p.id); if (!s || !o) continue;
      const d = Math.abs(p.x - o[0]) + Math.abs(p.y - o[1]); if (p.lebt) { s.lebt++; if (d < 0.6) s.gerannt += d; if (d < 1e-4) s.steht++; }
      o[0] = p.x; o[1] = p.y;
    }
    for (const ev of this.sim.nimmEreignisse()) {
      const [art, a, b, c] = ev; if (art === 'rundenende' || art === 'sieger' || art === 'los' || art === 'zaehl') continue;   // die kommen von hier
      this._ev.push(ev);
      if (art === 'bumm') von(c, 'bumms');
      else if (art === 'weg') von(b, 'bloecke');
      else if (art === 'ding') { if (b !== DING.brief) von(a, 'dinge'); } else if (art === 'leiden') von(a, 'leiden'); else if (art === 'schild') von(a, 'schilde'); else if (art === 'rohr') von(a, 'rohre');
      else if (art === 'tod') {
        if (this._erster) { this._erster = false; von(a, 'zuerst'); }
        if (this.reise) { this._gab.tod++; von(a, 'raus'); if (b === VON_VIECH) von(a, 'vonViech'); else if (b === VON_BOSS) von(a, 'vonBoss'); }
        if (b === a) von(a, 'eigentore'); else if (S[b]) { const p = this.finde(a), q = this.finde(b); if (this.teamspiel && p && q && p.team === q.team) von(b, 'team'); else von(b, 'opfer'); }
      } else if (art === 'tritt' && c === undefined) { const p = z.spieler.find(q => q.lebt && q.stiefel && Math.abs(q.x - a) + Math.abs(q.y - b) < 1.6); if (p) von(p.id, 'tritte'); }
      else if (!this.reise) continue;
      else if (art === 'porto') { this._gab.porto++; neuanfang = true; }                  // danach stehen alle von selbst wieder auf
      else if (art === 'zurueck') { if (!neuanfang) { const ab = q => Math.abs(q.x - b) + Math.abs(q.y - c), [p] = z.spieler.filter(q => q.lebt && q.id !== a && ab(q) < 0.7).sort((q, r) => ab(q) - ab(r)); if (p) von(p.id, 'geholt'); } }
      else if (art === 'viechtot') von(ev[4], 'viecher'); else if (art === 'bosstreffer') von(ev[4], 'boss'); else if (art === 'brief') von(a, 'briefe');
    }
  }

  /* 3 bis 5 Auszeichnungen: [{ id, titel, text }] */
  preise() { return this._preise || this._vergib(); }
  get zeigtPreise() { return this.phase === 'sieger' || (this.phase === 'post' && this.reise.blatt === 'ende'); }
  _vergib() {
    const L = this.spieler.filter(p => this.statistik[p.id] && this.statistik[p.id].lebt > 0), S = id => this.statistik[id], w = this.zufall; if (!L.length) return [];
    const mal = (n, e, m) => (n === 1 ? e : n + ' ' + m), prozent = s => Math.round(s.steht / Math.max(1, s.lebt) * 100);
    const T = [
      ['eigentore', 1, 'Eigentor des Tages', s => [`Hat sich ${s.eigentore === 1 ? 'einmal' : s.eigentore + '-mal'} selbst erwischt. Niemand war näher dran.`, `${mal(s.eigentore, 'Ein Treffer', 'Treffer')} ins eigene Hemd. Die Bombe trifft keine Schuld.`]],
      ['opfer', 2, 'Schlechter Umgang', s => [`${s.opfer} Leute umgepustet und jedes Mal „Entschuldigung“ gemurmelt.`, `Nach ${s.opfer} Treffern grüßt im Treppenhaus keiner mehr.`]],
      ['bloecke', 6, 'Abrissbirne', s => [`${s.bloecke} Blöcke zerlegt. Eine Baugenehmigung lag nicht vor.`, `${s.bloecke} Blöcke weg. Jetzt zieht es.`]],
      ['steht', 0, 'Das Denkmal', s => [`Stand ${prozent(s)} Prozent der Zeit einfach da. Tauben wurden gesichtet.`, ...(s.steht >= sek(5) ? [`${Math.round(s.steht / 60)} Sekunden lang nichts getan. Das muss man auch erst mal können.`] : [])], s => (prozent(s) >= 35 ? prozent(s) : 0)],
      ['gerannt', 60, 'Kilometergeld', s => [`${Math.round(s.gerannt)} Felder gelaufen, davon etwa die Hälfte mit Absicht.`, `${Math.round(s.gerannt)} Felder in Socken. Der Boden glänzt.`]],
      ['bumms', 8, 'Ruhestörung', s => [`${s.bumms} Explosionen. Das Ordnungsamt hat nur noch müde abgewinkt.`, `${s.bumms}-mal Rumms. Die Nachbarn haben Eimer aufgestellt, warum auch immer.`]],
      ['dinge', 4, 'Hamsterkauf', s => [`${s.dinge} Sachen eingesteckt. Der Kassenzettel ist noch in Arbeit.`, `${s.dinge} Sachen mitgenommen, keine einzige gebraucht.`]],
      ['zuerst', 2, 'Frühbucher', s => [`${s.zuerst}-mal als Erster draußen. Dafür der beste Platz zum Zuschauen.`, `${s.zuerst}-mal vor allen anderen fertig. Das nennt man effizient.`]],
      ['leiden', 2, 'Stammkunde beim Arzt', s => [`${s.leiden} Leiden geholt. Die Karte wird gar nicht mehr eingelesen.`]],
      ['schilde', 1, 'Deckel drauf', s => [`${s.schilde === 1 ? 'Eine Explosion' : s.schilde + ' Explosionen'} mit einem Topfdeckel abgewehrt. Suppe gab es trotzdem keine.`]],
      ['tritte', 3, 'Rasensport verboten', s => [`${s.tritte} Bomben getreten. Der Schiri hat sich krankgemeldet.`]],
      ['team', 1, 'Teamgeist, fast', s => [`${s.team === 1 ? 'Einmal' : s.team + '-mal'} die eigenen Leute erwischt. War bestimmt aufbauend gemeint.`]],
      ['sprueche', 4, 'Pressesprecher', s => [`${s.sprueche} Sprüche geklopft, nebenbei wohl auch gespielt.`]],
      ['rohre', 4, 'Dienstweg eingehalten', s => [`${s.rohre}-mal mit der Rohrpost gereist, immer ohne Porto.`]],
      ...(this.reise ? REISEPREISE : []),
    ].filter(([feld]) => !this.reise || (feld !== 'opfer' && feld !== 'zuerst')), aus = [], schon = new Set(), nimm = (p, titel, texte) => { aus.push({ id: p.id, titel, text: w.aus(texte) }); schon.add(p.id); };
    const kandidaten = w.misch(T.map(([feld, ab, titel, texte, wert]) => {
      const f = wert || (s => s[feld]), l = [...L].sort((a, b) => f(S(b.id)) - f(S(a.id))), v = f(S(l[0].id)), zweiter = l[1] ? f(S(l[1].id)) : 0;
      return v >= Math.max(ab, 1e-9) && (v > zweiter || EHRE.has(feld)) ? { p: l[0], titel, texte: texte(S(l[0].id)), g: (v - zweiter) / v + (EHRE.has(feld) ? 1 : 0) } : null;
    }).filter(Boolean)).sort((a, b) => b.g - a.g);
    for (const k of kandidaten) if (aus.length < 5 && !schon.has(k.p.id)) nimm(k.p, k.titel, k.texte);          // erst jeder höchstens eine
    for (const k of kandidaten) if (aus.length < 3 && !aus.some(q => q.titel === k.titel)) nimm(k.p, k.titel, k.texte);
    const trost = w.misch([['Anwesenheitsnachweis', ['War da. Das können mehrere bezeugen.']], ['Schönster Hut', ['Fachlich dünn, aber der Hut saß.']], ['Unauffällig geblieben', ['Keine besonderen Vorkommnisse. Verdächtig.']]]);
    for (const [titel, texte] of trost) if (aus.length < 3) nimm(L.find(p => !schon.has(p.id)) || w.aus(L), titel, texte);
    return aus;
  }
}
