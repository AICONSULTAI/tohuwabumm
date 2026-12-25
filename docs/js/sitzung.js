/* Die Naht zwischen Netz und Oberfläche: dieselbe Schnittstelle für Gastgeber, Mitspieler und rein lokal.

   Der Gastgeber rechnet die Partie. Ein Mitspieler nummeriert seine Eingaben, rechnet die eigenen Figuren
   sofort selbst (bewege) und korrigiert sich, sobald ein Bild vom Gastgeber kommt: auf dessen Stand setzen,
   noch unbestätigte Eingaben neu durchrechnen, den kleinen Unterschied weich ausblenden.
   Eigene Figuren und alle Bomben zeigt er in dieser vorausgerechneten Zeit, fremde Figuren etwas verzögert
   und dafür fließend, Feld und Flammen aus dem neuesten Bild. */
import { PROTO, DT, CFG, FARBEN, HUETE, FELD, RX, RY, LEIDEN, REGELWERK, MAX_PLAETZE, MAX_SPIELER, sek, klemme } from './konfig.js';
import { bewege, bombeAuf } from './bewegung.js';
import { Match, saubererName } from './match.js';
import { Sim } from './sim.js';
import { ETAPPEN } from './reise/etappen.js';
import { HostNetz, oeffneLink, eigenerServer, neuerCode, saubererCode, kennung, alsZahl, packeLauf, lesZustand, lesTafel, phaseName, OFFEN_MAX } from './netz.js';

const BLAETTER = ['vorher', 'verloren', 'ende'], heileReise = r => (r && typeof r === 'object' ? { nr: klemme(r.nr | 0, 0, ETAPPEN.length - 1), blatt: BLAETTER.includes(r.blatt) ? r.blatt : null, geschafft: !!r.geschafft, siegel: klemme(r.siegel | 0, 0, 3), versuche: Math.max(0, r.versuche | 0) } : null);
const uhrzeit = () => performance.now(), STEHT = Object.freeze({ r: 0, b: false, a: false });
const LAEUFT = new Set(['start', 'spiel', 'rundenende']), OHNE_BILD = new Set(['lobby', 'post']), SPRUNG = 1.3, EREIGNISSE_MAX = 600, SCHRITT_MS = 1000 * DT;
const schluessel = q => q.art[0] + q.id;                    // Sauger und Reisewesen zählen ihre Nummern getrennt
const sauber = p => ({ name: saubererName(p?.name), farbe: Number.isInteger(p?.farbe) ? klemme(p.farbe, 0, FARBEN.length - 1) : -1, hut: Number.isInteger(p?.hut) ? klemme(p.hut, 0, HUETE.length - 1) : 0 });

/* Herzschlag aus einem Worker: läuft weiter, wenn der Tab im Hintergrund liegt und keine Bilder mehr bekommt */
class Takt {
  constructor(f) {
    try { const url = URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'], { type: 'text/javascript' })); this.w = new Worker(url); this.w.onmessage = f; this.w.onerror = () => { this.w = null; this.t ??= setInterval(f, 33); }; } catch { this.t = setInterval(f, 33); this.t.unref?.(); }
  }
  aus() { this.w?.terminate(); clearInterval(this.t); this.w = null; }
}

class Sitzung {
  constructor({ uhr = uhrzeit } = {}) {
    this.uhr = uhr; this.code = ''; this.basis = ''; this.fehler = ''; this.hinweis = ''; this.zu = false; this.plaetze = []; this.ids = [];
    this._acc = 0; this._ev = []; this._druck = []; this._zuletzt = this._letzterTick = uhr(); this._hinten = false;
  }
  tick(dt, eingaben = []) {
    const n = this.uhr(); dt = +dt || 0; if (this._hinten) { dt = Math.min(dt, (n - this._zuletzt) / 1000); this._hinten = false; }   // diese Zeit hat der Herzschlag schon verbraucht
    this._zuletzt = this._letzterTick = n; if (!this.fehler && !this.zu) this._laufe(klemme(dt, 0, 0.25), eingaben);
  }
  _herzschlag() {
    const n = this.uhr(); if (this.fehler || this.zu || n - this._letzterTick < 120) return;
    const dt = (n - this._zuletzt) / 1000; this._zuletzt = n; this._hinten = true; this._laufe(klemme(dt, 0, 0.5), []);
  }
  _laufe(dt, eingaben) {
    for (let i = 0; i < this.plaetze.length; i++) { const d = this._druck[i] ||= { b: false, a: false }, e = eingaben[i]; if (e) { d.b ||= !!e.b; d.a ||= !!e.a; } }
    this._acc += dt; let n = Math.round(this._acc / DT); this._acc -= n * DT;      // runden statt abschneiden: bei 60 Bildern/s genau ein Schritt je Bild
    for (; n > 0; n--) this._schritt(this.plaetze.map((_, i) => { const d = this._druck[i], e = { r: klemme((eingaben[i] || STEHT).r | 0, 0, 4), b: d.b, a: d.a }; d.b = d.a = false; return e; }));
    this._nachher(dt);
  }
  get _anteil() { return klemme(this._acc / DT + 0.5, 0, 1); }
  _melde(ev) { this._ev.push(ev); if (this._ev.length > EREIGNISSE_MAX) this._ev.splice(0, this._ev.length - EREIGNISSE_MAX); }
  ereignisse() { const e = this._ev; this._ev = []; return e; }
  _horche() {
    this._takt = new Takt(() => this._herzschlag()); if (typeof addEventListener !== 'function' || typeof document === 'undefined') return;
    this._beiEnde = e => { if (!e.persisted) this.schliessen(true); }; addEventListener('pagehide', this._beiEnde);
  }
  schliessen() { if (this.zu) return false; this.zu = true; this._takt?.aus(); if (this._beiEnde) removeEventListener('pagehide', this._beiEnde); return true; }
}

/* ---------------- Gastgeber, auch ganz ohne Netz ---------------- */
export class Gastgeber extends Sitzung {
  constructor({ plaetze = [], cfg = {}, uhr, saat } = {}) {
    super({ uhr }); this.istGastgeber = true; this.uid = kennung(16); this._naechsterPlatz = 0; this._lobby = {}; this._aus = {}; this._fig = new Map(); this._vor = new Map(); this.netz = null;
    this.match = new Match(cfg, { saat }); for (const p of plaetze.slice(0, MAX_PLAETZE)) this._platzNeu(p); if (!this.plaetze.length) this._platzNeu({});
  }
  _platzNeu(p) {
    const q = this.match.neuerSpieler({ uid: this.uid, platz: this._naechsterPlatz, ...sauber(p) }); if (!q) return; this._naechsterPlatz++; this.plaetze.push(null); this.ids.push(q.id); this._druck.push({ b: false, a: false }); this._spiegle();
  }
  _spiegle() { this.plaetze = this.ids.map((id, i) => { const p = this.match.finde(id); return p ? { name: p.name, farbe: p.farbe, hut: p.hut } : this.plaetze[i]; }); }
  verbinde(link, code) { this.netz = new HostNetz(link, this.match, { jetzt: this.uhr }); this.link = link; this.code = code; link.beiAus = t => { this._leitungWeg = t; }; }
  oeffnen() {
    if (this.netz) return Promise.resolve(this.code); if (this._oeffnet) return this._oeffnet;
    this._oeffnet = (async () => {
      const geheim = kennung(20);
      for (let i = 0; ; i++) {
        const code = neuerCode(); let link; try { link = await oeffneLink(code, { gastgeber: true, geheim }); } catch (e) { if (e.art === 'belegt' && i < 8) continue; throw e; }
        if (this.zu) { link.schliesse(); throw new Error('Der Raum wurde schon wieder geschlossen.'); }
        const o = globalThis.location; if (o && /^(localhost|127\.|\[?::1)/.test(o.hostname)) this.basis = (await eigenerServer())?.lan?.[0] || '';
        this.verbinde(link, code); this._horche(); return code;
      }
    })().finally(() => { this._oeffnet = null; });
    return this._oeffnet;
  }

  get lobby() {
    const m = this.match; if (this.netz) this.netz.pinge(); else for (const p of m.spieler) p.ping = 0;
    return Object.assign(this._lobby, { cfg: m.cfg, spieler: m.spieler, phase: m.phase, restPhase: m.restPhase, runde: m.runde, welt: m.welt, regel: m.regel, punkte: m.punkte, letzteSieger: m.letzteSieger, preise: m.zeigtPreise ? m.preise() : [], statistik: m.statistik, reise: m.reise, pause: m.pause });
  }
  _schritt(ein) {
    const m = this.match, z = m.sim?.zustand, alle = new Map(); this.ids.forEach((id, i) => alle.set(id, ein[i]));
    if (z) { this._vor.clear(); for (const p of z.spieler) this._vor.set(p.id, [p.x, p.y]); for (const b of z.bomben) if (b.r) this._vor.set('b' + b.id, [b.x, b.y]); for (const q of z.wesen) this._vor.set(schluessel(q), [q.x, q.y]); }
    this.netz?.eingaben(alle); m.schritt(alle); this._hole(); this.netz?.schritt();
  }
  _hole() { for (const ev of this.match.nimmEreignisse()) { this._melde(ev); this.netz?.ereignis(ev); } }
  _nachher() {
    if (this.netz?.faellig()) this.netz.sende();
    this.hinweis = this._leitungWeg ? this._leitungWeg + ' Hier läuft es weiter.' : this.netz && this.link.gestoert ? 'Neue finden den Raum gerade nicht. Verbinde neu …' : '';
  }
  bild() {
    const z = this.match.phase === 'lobby' ? null : this.match.sim?.zustand; if (!z) return null; const u = this._anteil, aus = Object.assign(this._aus, z);
    const zwischen = (o, v) => { if (v && Math.abs(o.x - v[0]) + Math.abs(o.y - v[1]) < 0.6) { o.x = v[0] + (o.x - v[0]) * u; o.y = v[1] + (o.y - v[1]) * u; } return o; };
    aus.spieler = z.spieler.map(p => { let o = this._fig.get(p.id); if (!o) this._fig.set(p.id, o = {}); return zwischen(Object.assign(o, p), this._vor.get(p.id)); });
    aus.bomben = z.bomben.map(b => (b.r && this._vor.has('b' + b.id) ? zwischen({ ...b }, this._vor.get('b' + b.id)) : b));
    if (z.wesen.length) aus.wesen = z.wesen.map(q => zwischen({ ...q }, this._vor.get(schluessel(q)))); return aus;
  }
  befehl(name, ...a) {
    const m = this.match, id = Number.isInteger(a[0]) ? this.ids[a[0]] ?? -1 : -1;
    switch (name) {
      case 'profil': { const { name: n, farbe, hut } = a[1] || {}; m.profil(id, { name: n, farbe, hut }); this._spiegle(); break; }
      case 'team': m.profil(id, { team: a[1] }); break;
      case 'spruch': m.spruch(id, a[1]); this._hole(); break;
      case 'bereit': m.bereit(id, a[1]); break;
      case 'platzNeu': if (m.phase === 'lobby' && this.ids.length < MAX_PLAETZE) this._platzNeu(a[0]); break;
      case 'platzWeg': if (a[0] > 0 && id >= 0 && m.phase === 'lobby') { m.entferne(id); for (const l of [this.ids, this.plaetze, this._druck]) l.splice(a[0], 1); } break;
      case 'oeffnen': return this.oeffnen();
      case 'cfg': m.setzeCfg(a[0]); break;
      case 'start': return m.start();
      case 'weiter': m.weiter(); this._hole(); break;
      case 'abbruch': m.abbruch(); break;
      case 'pause': m.pause = !!a[0] && LAEUFT.has(m.phase); break;
      case 'raus': {
        const p = m.finde(a[0]); if (!p || this.ids.includes(p.id)) break;
        if (p.uid) { this.netz?.raus(p.id); m.entferne(p.id); } else if (m.phase === 'lobby') { m.entferne(p.id); m.setzeCfg(m.aufReise ? { begleiter: m.spieler.filter(q => !q.uid).length - 1 } : { fuellen: Math.max(0, m.spieler.length - 1) }); }
      }
    }
  }
  schliessen() { if (super.schliessen()) this.netz?.schliesse(); }
}

/* ---------------- Mitspieler ---------------- */
/* Zonen n Schritte weiterdrehen, genau wie Ablauf._zonen */
const altere = (l, n) => l.map(q => { const v = Math.min(q.warn, n); return { ...q, warn: q.warn - v, heiss: q.heiss - (n - v) }; }).filter(q => q.heiss > 0);
export class Mitspieler extends Sitzung {
  constructor(link, { plaetze = [], code = '', uid = kennung(16), uhr } = {}) {
    super({ uhr }); this.istGastgeber = false; this.link = link; this.code = code; this.uid = uid; this.c = kennung(6);
    this._nr = 0; this._pn = 0; this._nrn = []; for (const p of plaetze.slice(0, MAX_PLAETZE)) this._neu(p); if (!this.plaetze.length) this._neu({});
    this._lobbyVer = this._tafelVer = this._evStand = -1; this._tafel = null; this._neuestes = -1; this._phase = 'lobby'; this._rest = 0; this._pause = false;
    this._lobby = { cfg: { ...CFG }, spieler: [], phase: 'lobby', restPhase: 0, runde: 0, welt: null, regel: null, punkte: {}, letzteSieger: [], preise: [], statistik: {}, reise: null, pause: false };
    this._seq = -1; this._A = this._E = -1; this._ein = []; this._einAb = 0;         // _ein[k] gehört zu Schritt _einAb + k; bis _A gerechnet, bis _E angekommen
    this._stand = null; this._W = null; this._V = []; this._vorl = []; this._bekannt = new Set(); this._gepaart = new Set(); this._bv = new Map(); this._vorlNr = 0; this._fig = new Map(); this._aus = {};
    this._puffer = []; this._off = null; this._jit = 0; this._verz = 5; this._seitBild = 0; this._cmds = []; this._cseq = this._cmdRaus = 0; this._ping = 0; this._gehoert = this.uhr(); this._stille = 0; this._seitSenden = 99; this._eilig = true; this._neuWahl = 0; this._fehlt = 0; this._kenntMich = false; this._gesendet = this._verworfen = 0;
    link.beiPaket = (_, g) => { try { this._paket(g); } catch (e) { if (globalThis.TB_LAUT) console.warn('Paket verworfen', e); } };
    link.beiWeg = () => {}; link.beiAus = t => this._ende(t); link.beiFehlt = () => { this._fehlt++; };
  }
  _neu(p) { this.plaetze.push(sauber(p)); this._nrn.push(this._nr++); this.ids.push(-1); this._druck.push({ b: false, a: false }); this._pn++; }
  _ende(text) { if (this.fehler || this.zu) return; this.fehler = text; this._merkeUid(); this._takt?.aus(); this.link.schliesse(); }

  /* ---------- Empfang ---------- */
  _paket(g) {
    if (!g || typeof g !== 'object' || !g.h || this.fehler || this.zu) return;
    if (g.v !== PROTO) { this._ende('Der Gastgeber spielt eine andere Version. Ladet beide die Seite neu.'); return; }
    if (g.w) { this._ende('Der Gastgeber hat den Raum geschlossen.'); return; }
    if (!Number.isInteger(g.s) || !Array.isArray(g.p) || !Array.isArray(g.a)) return;
    const t = this.uhr(); this._gehoert = t; this._stille = 0;
    if (Array.isArray(g.x)) { const x = g.x.find(e => e[0] === this.c); if (x) { this._ende(x[1] === 'raus' ? 'Der Gastgeber hat dich aus dem Raum geworfen.' : x[1] === 'doppelt' ? 'Du spielst in diesem Raum schon in einem anderen Fenster.' : x[1] === 'unterwegs' ? 'Die Reisegruppe ist schon zu viert unterwegs. Mehr passen nicht in die Kutsche.' : 'Der Raum ist voll. Mehr als acht passen nicht hinein.'); return; } }
    if (g.l && g.lv > this._lobbyVer) { this._lies(g.l); this._lobbyVer = g.lv; this._eilig = true; }
    if (g.b && g.bv > this._tafelVer) { const alt = this._tafel?.runde; this._tafel = lesTafel(g.b); this._tafelVer = g.bv; if (alt !== this._tafel.runde) this._neueRunde(); this._eilig = true; }
    const ich = g.a.find(e => e[0] === this.c);
    if (g.s > this._neuestes) {
      this._neuestes = g.s; const o = g.s - t / SCHRITT_MS; if (this._off === null || o > this._off || Math.abs(o - this._off) > 90) this._off = o; else this._off += (o - this._off) * 0.004;   // das schnellste Paket kennt die Uhr am besten
      this._jit = Math.max(this._jit * 0.985, this._off - o); this._dichte = klemme(g.d | 0, 1, 10); this._phase = phaseName(g.p[0]); this._rest = g.p[1] | 0; this._pause = !!g.p[2]; this._seitBild = 0; this._kenntMich = ich?.[7] === this._pn;
      if (ich) this._bestaetigt(ich, t);
      for (const q of g.a) for (const id of q[8] || []) { const p = id >= 0 && this._lobby.spieler.find(s => s.id === id); if (p) p.ping = q[6] | 0; }
      if (OHNE_BILD.has(this._phase)) { if (this._stand) this._neueRunde(); } else if (g.z && this._tafel && g.bv === this._tafelVer) this._bildDa(g.s, lesZustand(g.z, this._tafel));
    }
    if (ich && this._evStand === -1 && Number.isInteger(ich[9])) this._evStand = ich[9];
    if (this._evStand < 0) return;
    if (Number.isInteger(g.f) && g.f - 1 > this._evStand) this._evStand = g.f - 1;                            // so lange weg, dass der Gastgeber es nicht mehr weiß
    for (const e of g.e || []) { if (e[0] <= this._evStand) continue; if (e[0] !== this._evStand + 1) break; this._evStand = e[0]; if (Array.isArray(e[1]) && typeof e[1][0] === 'string') this._ereignis(e[1]); }
  }
  _bestaetigt(ich, t) {
    const [, A, E, cmd, zeit, liegt, , pn, ids] = ich; if (Number.isInteger(E) && E > this._E && E <= this._seq) this._E = E; if (Number.isInteger(A)) this._A = Math.min(A, this._seq);
    this._cmds = this._cmds.filter(c => c[0] > cmd); if (zeit > 0) { const rtt = t - zeit - liegt; if (rtt >= 0 && rtt < 5000) this._ping = this._ping ? this._ping + (rtt - this._ping) * 0.15 : rtt; }
    if (pn === this._pn && Array.isArray(ids)) this.ids = this.plaetze.map((_, i) => (Number.isInteger(ids[i]) ? ids[i] : -1));
  }
  _lies(l) {
    const [cfg, spieler, runde, welt, regel, punkte, letzteSieger, preise, statistik, reise] = l, L = this._lobby, ping = new Map(L.spieler.map(p => [p.id, p.ping]));
    Object.assign(L, { cfg: { ...CFG, ...cfg }, runde, welt, regel, punkte, letzteSieger, preise, reise: heileReise(reise) }); if (statistik) L.statistik = statistik;
    L.spieler = spieler.map(([id, platz, name, farbe, hut, team, ki, da, bereit, wartet]) => ({ id, uid: null, platz, name: String(name).slice(0, 40), farbe: klemme(farbe | 0, 0, FARBEN.length - 1), hut: klemme(hut | 0, 0, HUETE.length - 1), team, ki, verbunden: !!da, bereit: !!bereit, wartet: !!wartet, ping: ping.get(id) || 0 }));
    this.ids.forEach((id, i) => { const p = id >= 0 && L.spieler.find(q => q.id === id); if (p && !this._cmds.some(c => c[1] === 'profil' && c[2] === this._nrn[i])) this.plaetze[i] = { name: p.name, farbe: p.farbe, hut: p.hut }; });
  }
  get lobby() { const L = this._lobby; L.phase = this._phase; L.restPhase = this._pause ? this._rest : Math.max(0, this._rest - this._seitBild); L.pause = this._pause; return L; }
  _neueRunde() { this._zuender = 0; this._stand = this._W = null; this._V = []; this._vorl = []; this._bekannt.clear(); this._gepaart.clear(); this._bv.clear(); this._puffer = []; this._fig.clear(); }
  _ereignis(ev) {
    if (ev[0] === 'bombe') {                                              // eigene Bombe: liegt und klang schon beim Drücken
      if (this._gepaart.has(ev[3])) return; const k = this._vorl.findIndex(b => b.x === ev[1] && b.y === ev[2]); if (k >= 0) { this._vorl.splice(k, 1); this._gepaart.add(ev[3]); return; }
    }
    this._melde(ev);
  }

  /* ---------- Vorhersage ---------- */
  _bildDa(s, z) {
    const t = this.uhr(); this._stand = z;
    this._puffer.push({ s, p: new Map(z.spieler.map(p => [p.id, p])), w: new Map(z.wesen.map(q => [schluessel(q), q])) }); if (this._puffer.length > 14) this._puffer.shift();
    // Vorläufige Bomben mit echten verheiraten; was zu lange unbestätigt bleibt, gab es nicht
    for (const b of z.bomben) if (!this._bekannt.has(b.id)) {
      this._bekannt.add(b.id); if (!b.art && !b.fern) this._zuender = b.zuender; if (!this.ids.includes(b.besitzer) || b.art) continue; let k = -1; const weit = v => Math.abs(v.x - b.x) + Math.abs(v.y - b.y);
      this._vorl.forEach((v, i) => { if (v.besitzer === b.besitzer && (k < 0 || weit(v) < weit(this._vorl[k]))) k = i; });
      if (k >= 0) { this._vorl.splice(k, 1); this._gepaart.add(b.id); }
    }
    const geduld = Math.max(400, this._ping * 1.5 + 300); const vorher = this._vorl.length; this._vorl = this._vorl.filter(v => t - v.zeit < geduld && !(this._A >= v.schritt + 15 && this._E >= v.schritt)); this._verworfen += vorher - this._vorl.length;
    const weg = Math.min(this._A, this._E) + 1 - this._einAb; if (weg > 0) { this._ein.splice(0, weg); this._einAb += weg; }
    this._rechneNeu();
  }
  _rechneNeu() {
    const z = this._stand, alt = this._V, bAlt = new Map(); if (this._W) for (const b of this._W.bomben) { const o = this._bv.get(b.id); bAlt.set(b.id, [b.x + (o ? o[0] : 0), b.y + (o ? o[1] : 0)]); }
    const warten = this._pause ? Infinity : this._phase === 'spiel' ? 0 : this._phase === 'start' ? this._rest : Infinity;
    this._W = { w: z.w, h: z.h, feld: z.feld, boden: z.boden, rohre: z.rohre, regel: z.regel, welle: z.welle, tick: z.tick, spieler: z.spieler, warten, bomben: z.bomben.map(b => ({ ...b, flug: b.flug && { ...b.flug } })) };
    for (const v of this._vorl) if (v.schritt <= this._A) this._W.bomben.push(v);
    this._V = this.ids.map(id => { const q = id >= 0 && z.spieler.find(p => p.id === id); return q && (q.lebt || q.geist) ? { p: { ...q, ki: -1 }, vx: q.x, vy: q.y, ox: 0, oy: 0 } : null; });
    for (let n = Math.max(this._A + 1, this._einAb); n <= this._seq; n++) this._rechne(n, this._ein[n - this._einAb]);
    this._V.forEach((v, i) => {
      const a = alt[i]; if (!v || !a || a.p.geist !== v.p.geist) return; const ox = a.p.x + a.ox - v.p.x, oy = a.p.y + a.oy - v.p.y; if (Math.abs(ox) + Math.abs(oy) < SPRUNG) { v.ox = ox; v.oy = oy; }
    });
    this._bv.clear(); for (const b of this._W.bomben) { const a = bAlt.get(b.id); if (!a || b.flug) continue; const ox = a[0] - b.x, oy = a[1] - b.y, d = Math.abs(ox) + Math.abs(oy); if (d > 0.002 && d < 2.2) this._bv.set(b.id, [ox, oy]); }
  }
  /* Ein Schritt voraus, in derselben Reihenfolge wie Sim.schritt */
  _rechne(n, werte) {
    const W = this._W; if (W.warten > 0) { W.warten--; return; } W.tick++; const huepft = this._stand.eigenheit && this._stand.welt === 'mond';   // dort fliegen getretene Bomben, das soll der Gastgeber zeigen
    this._V.forEach((v, i) => {
      if (!v) return; const p = v.p, r = (werte?.[i] || 0) & 7; v.vx = p.x; v.vy = p.y;
      if (!p.lebt) { p.laeuft = false; if (r) Sim.prototype._geistLaeuft?.call({ zustand: W }, p, r); return; }
      if (p.leiden && --p.leidenRest <= 0) p.leiden = p.leidenRest = 0;
      const { laeuft, stoss } = bewege(p, r, W); p.laeuft = laeuft; if (p.starr > 0) p.starr--;
      if (stoss && p.stiefel && !huepft) { const b = bombeAuf(W, Math.round(p.x) + RX[stoss], Math.round(p.y) + RY[stoss]); if (b && !b.r && b.art !== 1 && this._rollbar(b, stoss)) b.r = stoss; }
    });
    for (const v of this._vorl) if (v.schritt === n && !W.bomben.includes(v)) W.bomben.push(v);
    for (const b of W.bomben) {
      if (b.art === 1) continue; if (b.flug) { const f = b.flug; f.u = Math.min(1, f.u + 1 / f.dauer); b.x = f.x0 + (f.x1 - f.x0) * f.u; b.y = f.y0 + (f.y1 - f.y0) * f.u; continue; }
      if (b.r) this._rollt(b); if (b.rest > 1) b.rest--;
    }
  }
  _rollbar(b, r) {
    const W = this._W, x = Math.round(b.x) + RX[r], y = Math.round(b.y) + RY[r]; if (x < 0 || y < 0 || x >= W.w || y >= W.h || W.feld[y * W.w + x] !== FELD.LEER) return false; const o = bombeAuf(W, x, y); if (o && o !== b) return false;
    return !W.spieler.some(p => { if (!p.lebt) return false; const i = this.ids.indexOf(p.id), q = (i >= 0 && this._V[i]?.p) || p; return Math.round(q.x) === x && Math.round(q.y) === y; });
  }
  _rollt(b) {
    const k = b.r === 2 || b.r === 4 ? 'x' : 'y', d = k === 'x' ? RX[b.r] : RY[b.r], m = Math.round(b[k]), vor = (m - b[k]) * d; let weg = REGELWERK.rollen * DT;
    if (vor > 0) { const n = Math.min(weg, vor); b[k] += d * n; weg -= n; if (vor <= n) b[k] = m; if (weg <= 0) return; }
    if (this._rollbar(b, b.r)) b[k] += d * weg; else { b[k] = m; b.r = 0; }
  }
  _legeVorlaeufig(i, n) {
    const p = this._V[i]?.p, W = this._W; if (!p || !p.lebt || p.starr > 0 || W.warten > 0 || LEIDEN[p.leiden | 0]?.id === 'sperre') return;
    const x = Math.round(p.x), y = Math.round(p.y); if (p.gelegt + this._vorl.filter(b => b.besitzer === p.id).length >= p.bomben || W.feld[y * W.w + x] !== FELD.LEER || bombeAuf(W, x, y)) return;
    const zuender = p.fern ? sek(12) : this._zuender || REGELWERK.zuender, b = { id: -++this._vorlNr, x, y, r: 0, besitzer: p.id, rest: zuender, zuender, weite: p.super ? Math.max(W.w, W.h) : p.weite, stachel: p.stachel, fern: p.fern, flug: null, art: 0, schritt: n, zeit: this.uhr() };
    this._vorl.push(b); W.bomben.push(b); this._melde(['bombe', x, y, b.id]);
  }

  /* ---------- Takt ---------- */
  _schritt(ein) {
    this._seitBild++; this._seitSenden++;
    const soll = klemme((this._dichte || 3) + this._jit + 1.5, 5, 10); this._verz += klemme(soll - this._verz, -0.02, 0.05);
    if (LAEUFT.has(this._phase) && !this._pause && this.ids.some(id => id >= 0) && this._seq - this._E < OFFEN_MAX) {
      const werte = ein.map(e => alsZahl(e.r, e.b, e.a)); this._seq++; if (!this._ein.length) this._einAb = this._seq; this._ein.push(werte);
      if (this._W) { this._rechne(this._seq, werte); ein.forEach((e, i) => { if (e.b) this._legeVorlaeufig(i, this._seq); }); }
      if (ein.some(e => e.b || e.a)) this._eilig = true;
    }
    for (const v of this._V) if (v) { v.ox *= 0.82; v.oy *= 0.82; if (Math.abs(v.ox) + Math.abs(v.oy) < 0.003) v.ox = v.oy = 0; }
    for (const [id, o] of this._bv) { o[0] *= 0.82; o[1] *= 0.82; if (Math.abs(o[0]) + Math.abs(o[1]) < 0.003) this._bv.delete(id); }
  }
  _nachher(dt) {
    const t = this.uhr(), spielt = LAEUFT.has(this._phase) && !this._pause; this._stille += Math.min(dt, 0.1); this._neuWahl += Math.min(dt, 0.1);
    if (this._seitSenden >= (spielt ? 2 : 8) || (this._eilig && this._seitSenden >= 1)) this._sende();
    this.hinweis = this._stille > 3 ? 'Der Gastgeber antwortet nicht. Verbinde neu …' : (spielt && t - this._gehoert > 700) || this._stille > 1.5 ? 'Verbindung hakt …' : '';
    if (this._stille > 4 && this._neuWahl > 6 && this._off !== null) { this._neuWahl = 0; this.link.neu(); }
    if (this._stille > (spielt ? 20 : 60)) this._ende('Der Gastgeber ist weg.');                             // in der Lobby länger warten: er verschickt vielleicht gerade den Code
  }
  _sende(abschied) {
    this._seitSenden = 0; this._eilig = false; const o = { v: PROTO, u: this.uid, c: this.c, k: [this._lobbyVer, this._tafelVer, this._evStand], t: Math.round(this.uhr()) || 1, g: Math.round(this._ping) };
    if (abschied) o.w = 1; if (!this._kenntMich || this.ids.some(id => id < 0)) { o.pn = this._pn; o.pl = this.plaetze.map((p, i) => [this._nrn[i], p.name, p.farbe, p.hut]); }
    const ab = Math.max(this._E + 1, this._einAb); if (this._seq >= ab) { const l = this._ein.slice(ab - this._einAb); o.n = ab; o.i = this.plaetze.map((_, i) => packeLauf(l.map(w => w[i] || 0))); }
    if (this._cmds.length) { o.q = this._cmds.slice(0, 10); this._cmdRaus = Math.max(this._cmdRaus, o.q.at(-1)[0]); } this._gesendet = Math.max(this._gesendet, JSON.stringify(o).length); this.link.sende(o);
  }

  /* ---------- Anzeige ---------- */
  bild() {
    const z = this._stand, W = this._W; if (!z || !W || OHNE_BILD.has(this._phase)) return null; const aus = Object.assign(this._aus, z), seit = this._pause || this._phase !== 'spiel' ? 0 : Math.min(this._seitBild, 20), u = this._anteil;
    aus.tick = W.tick; aus.rest = z.rest - (W.tick - z.tick);
    if (seit) for (const k of ['flammen', 'brennt', 'schatten', 'sprossen']) if (z[k].length) aus[k] = z[k].map(f => ({ ...f, rest: f.rest - seit })).filter(f => f.rest > 0);
    if (z.warnung && seit) aus.warnung = { ...z.warnung, rest: Math.max(0, z.warnung.rest - seit) };
    const jetzt = this.uhr() / SCHRITT_MS + this._off, wann = jetzt - this._verz, P = this._puffer; while (P.length > 2 && P[1].s <= wann) P.shift();
    const vor = seit ? klemme(jetzt - P.at(-1).s, 0, 20) : 0;                 // so alt ist das neueste Bild, ohne das Zittern der Leitung
    const a = P[0], b = P[1] || a, k = b === a ? 1 : klemme((wann - a.s) / (b.s - a.s), 0, 1);
    const zwischen = (o, id) => {
      const p = a.p.get(id), q = b.p.get(id); if (!p || !q || q.lebt !== o.lebt || q.geist !== o.geist) return o; const j = p.lebt !== q.lebt || p.geist !== q.geist ? 1 : Math.abs(p.x - q.x) + Math.abs(p.y - q.y) > 1.2 ? Math.floor(k) : k, m = j < 0.5 ? p : q;   // wer umfällt, spukt oder zurückgeholt wird, ist sofort dort und gleitet nicht hin
      o.x = p.x + (q.x - p.x) * j; o.y = p.y + (q.y - p.y) * j; o.blick = m.blick; o.laeuft = m.laeuft; return o;
    };
    aus.spieler = z.spieler.map(p => {
      let o = this._fig.get(p.id); if (!o) this._fig.set(p.id, o = {}); Object.assign(o, p); const i = this.ids.indexOf(p.id), v = i >= 0 ? this._V[i] : null;
      if (v) { const q = v.p, nah = Math.abs(q.x - v.vx) + Math.abs(q.y - v.vy) < 0.6 ? u : 1; o.x = v.vx + (q.x - v.vx) * nah + v.ox; o.y = v.vy + (q.y - v.vy) * nah + v.oy; o.blick = q.blick; o.laeuft = q.laeuft && this._phase === 'spiel'; o.rohr = q.rohr; return o; }
      return p.lebt || p.geist ? zwischen(o, p.id) : o;
    });
    aus.bomben = W.bomben.map(q => { const o = this._bv.get(q.id); return o ? { ...q, x: q.x + o[0], y: q.y + o[1] } : q; });
    if (z.wesen.length) aus.wesen = z.wesen.map(q => this._wesen(q, a, b, k, wann, vor));
    if (z.zonen.length && vor) aus.zonen = altere(z.zonen, Math.round(vor)); return aus;
  }
  /* Wesen laufen wie fremde Figuren etwas verzögert, mitsamt Tat und Uhr, damit Bewegung und Bild zusammenpassen.
     Geschosse fliegen gerade: die zeigt er ohne Verzögerung dort, wo sie jetzt sind. */
  _wesen(o, a, b, k, wann, vor) {
    if (o.art === 'marke') return o; if (o.vx || o.vy) return { ...o, x: o.x + o.vx * DT * vor, y: o.y + o.vy * DT * vor, uhr: o.uhr + Math.round(vor) };
    const w = schluessel(o), q = b.w.get(w), p = a.w.get(w); if (!q) { const e = this._puffer.find(e => e.w.has(w)); return e ? { ...o, ...e.w.get(w) } : { ...o }; }
    if (!p) return { ...q };                                              // eben erst aufgetaucht: am ersten Ort warten, bis die Anzeige so weit ist
    const j = Math.abs(p.x - q.x) + Math.abs(p.y - q.y) > Math.max(1.2, (b.s - a.s) * 0.35) ? Math.floor(k) : k, m = j < 1 ? p : q, n = m === p ? a : b, laeuft = q.art !== 'sauger' && vor > 0 ? klemme(Math.round(wann - n.s), 0, 20) : 0;
    return { ...m, x: p.x + (q.x - p.x) * j, y: p.y + (q.y - p.y) * j, uhr: m.uhr + laeuft, immun: Math.max(0, m.immun - laeuft) };
  }
  befehl(name, ...a) {
    const i = a[0], lege = (...c) => { this._cmds.push([++this._cseq, ...c]); this._eilig = true; };
    if (name === 'platzNeu') { if (this._phase === 'lobby' && this.plaetze.length < MAX_PLAETZE && this._lobby.spieler.filter(p => p.ki < 0 && p.verbunden).length < MAX_SPIELER) { this._neu(a[0]); this._eilig = true; } return; }
    if (!Number.isInteger(i) || !this.plaetze[i]) return;
    if (name === 'platzWeg') { if (i > 0 && this._phase === 'lobby') { for (const l of [this.plaetze, this.ids, this._nrn, this._druck]) l.splice(i, 1); this._pn++; this._kenntMich = false; this._eilig = true; } return; }
    if (name === 'profil') {
      const s = sauber({ ...this.plaetze[i], ...a[1] }), p = {}; for (const k of ['name', 'farbe', 'hut']) if (a[1]?.[k] !== undefined && (k !== 'name' || s.name)) p[k] = this.plaetze[i][k] = s[k];
      const c = this._cmds.at(-1); if (c && c[0] > this._cmdRaus && c[1] === 'profil' && c[2] === this._nrn[i]) Object.assign(c[3], p); else lege('profil', this._nrn[i], p);   // Tippen im Namensfeld zusammenfassen, solange nichts unterwegs ist
    } else if (name === 'team' || name === 'spruch' || name === 'bereit') lege(name, this._nrn[i], a[1]);
  }

  /* Ein Gerät findet nach dem Neuladen seinen Platz wieder. Gemerkt wird erst beim Verlassen der Seite, sonst
     hätte ein dupliziertes Fenster dieselbe Kennung und beide zankten sich um die Figur. */
  _merkeUid() { try { sessionStorage.setItem('tb-platz', JSON.stringify([this.code, this.uid, Date.now()])); } catch { /* privates Fenster */ } }
  _horche() {
    super._horche(); if (typeof document === 'undefined') return;
    this._beiSicht = () => { if (document.hidden) this._merkeUid(); else try { sessionStorage.removeItem('tb-platz'); } catch { /* privates Fenster */ } }; document.addEventListener('visibilitychange', this._beiSicht);
  }
  schliessen(seiteZu) {
    if (!super.schliessen()) return; if (this._beiSicht) document.removeEventListener('visibilitychange', this._beiSicht); if (seiteZu) this._merkeUid();
    if (!this.fehler) { for (let i = 0; i < 3; i++) this._sende(true); setTimeout(() => this.link.schliesse(), 200); }
  }
}
const gemerkteUid = code => { try { const [c, uid, t] = JSON.parse(sessionStorage.getItem('tb-platz')) || []; sessionStorage.removeItem('tb-platz'); return c === code && Date.now() - t < 36e5 && typeof uid === 'string' ? uid : undefined; } catch { return undefined; } };

export async function gastgeben({ plaetze = [], cfg = {}, online = false } = {}) {
  const s = new Gastgeber({ plaetze, cfg }); if (online) try { await s.oeffnen(); } catch (e) { s.schliessen(); throw e; } return s;
}
export async function beitreten(code, { plaetze = [] } = {}) {
  code = saubererCode(code); if (code.length !== 4) throw new Error('Der Raumcode hat vier Buchstaben.');
  const gibtsNicht = `Den Raum „${code}“ gibt es gerade nicht. Stimmt der Code?`, keineLeitung = 'Die direkte Verbindung zum Gastgeber kommt nicht zustande. Im selben WLAN klappt es meistens.';
  const link = await oeffneLink(code, {}), s = new Mitspieler(link, { plaetze, code, uid: gemerkteUid(code) }); s._horche();
  await new Promise((ok, no) => {
    const ab = Date.now(), t = setInterval(() => {
      const da = s.ids.some(id => id >= 0) && s._lobbyVer >= 0, d = Date.now() - ab, server = link.art === 'server', nie = s._off === null;
      const f = s.fehler || (da ? '' : nie && (s._fehlt > 0 || d > (link.leer ? 2500 : server ? 6000 : 14000)) ? (server || s._fehlt ? gibtsNicht : keineLeitung) : d > 20000 ? 'Der Gastgeber antwortet nicht.' : '');
      if (!da && !f) return; clearInterval(t); if (da && !f) ok(); else { s.schliessen(); no(new Error(f)); }
    }, 40);
  });
  return s;
}
