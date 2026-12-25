/* Verbindungen und Paketformat.
   Zwei Wege, eine Schnittstelle:
   - SocketLink: eigener Server (server/local.mjs im WLAN oder server/worker.js bei Cloudflare)
   - PeerLink: rein statische Seite (GitHub Pages), direkt von Browser zu Browser (WebRTC);
     nur zum Finden nutzt PeerJS einen öffentlichen Vermittlungsserver
   Sternförmig: Mitspieler reden nur mit dem Gastgeber. Pakete dürfen verloren gehen, doppelt kommen oder
   sich überholen: jedes trägt den aktuellen Stand, und was ankommen MUSS, bleibt drin, bis es bestätigt ist. */
import { PROTO, MAX_PLAETZE, klemme } from './konfig.js';
import { ZIELE } from './reise/etappen.js';

/* Ohne Vokale (keine Wörter) und ohne Zeichen, die man am Telefon oder vom Fernseher ab verwechselt */
const CODE_ZEICHEN = 'BCDFGHJKLMNPRSTVWXZ';
export const neuerCode = () => Array.from({ length: 4 }, () => CODE_ZEICHEN[(Math.random() * CODE_ZEICHEN.length) | 0]).join('');
export const saubererCode = s => String(s ?? '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
export const kennung = n => { const b = new Uint8Array(n); globalThis.crypto.getRandomValues(b); return Array.from(b, v => (v % 36).toString(36)).join(''); };
export const PAKET_MAX = 14000;                    // PeerJS verwirft JSON-Pakete ab 16300 Byte
const LEITUNGEN_MAX = 14;

const TEXT = {
  keinServer: 'Der Spielserver antwortet nicht. Versuch es gleich noch einmal.',
  serverWeg: 'Die Verbindung zum Spielserver ist weg.',
  vermittlung: 'Die Verbindung kommt gerade nicht zustande. Versuch es gleich noch einmal.',
  baustein: 'Online spielen geht gerade nicht. Lade die Seite neu.',
  browser: 'Dieser Browser kann keine Direktverbindung aufbauen. Nimm einen aktuellen Browser.',
};
const fehler = (text, art) => Object.assign(new Error(text), { art });

/* Läuft hinter der Seite unser eigener Server? false oder { tohuwabumm: 1, lan: ['http://192.168.…:8080/'] } */
let _server = null;
export function eigenerServer() {
  const o = globalThis.location; if (!o || !/^http/.test(o.protocol) || o.hostname.endsWith('.github.io')) return Promise.resolve(false);
  return (_server ??= fetch(o.origin + '/ws/da', { cache: 'no-store' }).then(r => r.ok && r.json()).then(j => (j?.tohuwabumm === 1 ? j : false)).catch(() => false).then(j => { if (!j) _server = null; return j; }));
}

/* Gemeinsam: beiPaket(von, daten), beiWeg(von), beiFehlt() (kein Gastgeber unter dem Code), beiAus(text).
   Beim Mitspieler ist von immer 'h'. */
class Link { constructor() { this.beiPaket = this.beiWeg = this.beiAus = this.beiFehlt = () => {}; this.zu = false; } }

export class SocketLink extends Link {
  static auf(code, { gastgeber, geheim } = {}) {
    return new Promise((ok, no) => { const L = new SocketLink(); L.art = 'server'; L.code = code; L.frage = gastgeber ? '?h=' + geheim : ''; L.versuche = 0; L._waehle(() => ok(L), no); });
  }
  _waehle(ok, no) {
    const o = globalThis.location; let ws; try { ws = new WebSocket(`${o.protocol === 'https:' ? 'wss' : 'ws'}://${o.host}/ws/${this.code}${this.frage}`); } catch { no?.(fehler(TEXT.keinServer)); return; }
    this.ws = ws; let da = false; const wecker = setTimeout(() => ws.close(), 8000);
    ws.onmessage = m => {
      if (this.ws !== ws) return; let d; try { d = JSON.parse(m.data); } catch { return; } if (!d || typeof d !== 'object') return;
      if (d.x) { clearTimeout(wecker); this.zu = true; const f = d.x === 'belegt' ? fehler('Der Code ist schon vergeben.', 'belegt') : fehler('Der Raum ist voll.', 'voll'); if (no) no(f); else this.beiAus(f.message); ok = no = null; return; }
      if (d.id) { clearTimeout(wecker); da = true; this.versuche = 0; this.leer = d.h === 0; if (ok) ok(); else if (this.leer) this.beiFehlt(); ok = no = null; } else if (d.d) { this.leer = false; this.beiPaket(d.f || 'h', d.d); } else if (d.l) this.beiWeg(d.l);
    };
    ws.onclose = () => {
      clearTimeout(wecker); if (this.zu || this.ws !== ws) return;
      if (!da && no) { this.zu = true; no(fehler(TEXT.keinServer)); return; }
      if (++this.versuche > 9) { this.beiAus(TEXT.serverWeg); return; } setTimeout(() => { if (!this.zu) this._waehle(); }, Math.min(3000, 200 * 2 ** this.versuche));
    };
    ws.onerror = () => {};
  }
  sende(o) { const ws = this.ws; if (ws.readyState === 1 && ws.bufferedAmount < 60000) ws.send(typeof o === 'string' ? o : JSON.stringify(o)); }
  get gestoert() { return this.ws.readyState !== 1; }
  neu() { try { this.ws.close(); } catch { /* war schon zu */ } }
  schliesse() { this.zu = true; try { this.ws.close(); } catch { /* war schon zu */ } }
}

/* Der Gastgeber meldet sich unter dem Raumcode an, die anderen rufen ihn an. */
export class PeerLink extends Link {
  static async auf(code, { gastgeber } = {}) {
    if (!globalThis.Peer) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = new URL('./extern/peerjs.min.js', import.meta.url).href; s.onload = ok; s.onerror = () => { s.remove(); no(fehler(TEXT.baustein)); }; document.head.append(s); });
    const L = new PeerLink(); L.art = 'direkt'; L.gastgeber = !!gastgeber; L.ziel = 'tohuwabumm-' + code.toLowerCase(); L.leitungen = new Map();
    await new Promise((ok, no) => {
      const o = { debug: 0, ...globalThis.TB_PEER }, p = L.p = gastgeber ? new globalThis.Peer(L.ziel, o) : new globalThis.Peer(o), wecker = setTimeout(() => { p.destroy(); no(fehler(TEXT.vermittlung)); }, 12000);
      p.on('open', id => { clearTimeout(wecker); L.id = id; ok(); });
      p.on('error', e => {
        if (e.type === 'peer-unavailable') { L.versuch = null; L.beiFehlt(); return; }
        if (L.id) return; clearTimeout(wecker); p.destroy();
        no(e.type === 'unavailable-id' ? fehler('Der Code ist schon vergeben.', 'belegt') : fehler(e.type === 'browser-incompatible' ? TEXT.browser : TEXT.vermittlung));
      });
      // Ohne Vermittler laufen bestehende Leitungen weiter, nur Neue fänden den Raum nicht mehr
      p.on('disconnected', () => { if (!L.zu && !p.destroyed) setTimeout(() => { if (!L.zu && !p.destroyed && p.disconnected) p.reconnect(); }, 1500); });
      p.on('connection', c => { if (gastgeber) L._verdrahte(c); else c.close(); });
    });
    if (!gastgeber) { L.takt = setInterval(() => L._waehle(), 1000); setTimeout(() => L._waehle(), 0); }
    return L;
  }
  _waehle() {
    if (this.zu || this.leitungen.size || this.p.disconnected) return; const jetzt = Date.now();
    if (this.versuch) { if (jetzt - this.seit < 7000) return; this.versuch.close(); }
    this.seit = jetzt; this._verdrahte(this.versuch = this.p.connect(this.ziel, { reliable: false, serialization: 'json' }));   // ungeordnet: ein verlorenes Paket hält die folgenden nicht auf
  }
  _verdrahte(c) {
    if (this.gastgeber && this.leitungen.size >= LEITUNGEN_MAX) { c.on('open', () => c.close()); return; }
    const von = this.gastgeber ? c.connectionId : 'h';
    c.on('open', () => { if (this.zu) { c.close(); return; } this.leitungen.set(von, c); if (this.versuch === c) this.versuch = null; });
    c.on('data', d => { if (d && typeof d === 'object' && this.leitungen.get(von) === c) this.beiPaket(von, d); });
    const ende = () => { if (this.versuch === c) this.versuch = null; if (this.leitungen.get(von) !== c) return; this.leitungen.delete(von); if (!this.zu) this.beiWeg(von); }; c.on('close', ende); c.on('error', ende);
  }
  sende(o) { if (typeof o === 'string') o = JSON.parse(o); for (const c of this.leitungen.values()) if (c.open && (c.dataChannel?.bufferedAmount || 0) < 60000) c.send(o); }
  get gestoert() { return this.p.disconnected; }
  neu() { for (const c of [...this.leitungen.values()]) c.close(); if (this.versuch) { this.versuch.close(); this.versuch = null; } this._waehle(); }
  schliesse() { this.zu = true; clearInterval(this.takt); this.p.destroy(); }
}

export const oeffneLink = async (code, o) => ((await eigenerServer()) ? SocketLink.auf(code, o) : PeerLink.auf(code, o));

/* ---------------- Paketformat: Zahlen zur Basis 90 in druckbaren Zeichen, je ein Byte ---------------- */
const Z = [], W = new Int8Array(128).fill(-1);
for (let i = 0; i < 90; i++) { const c = 35 + i + (i >= 57 ? 1 : 0); Z.push(String.fromCharCode(c)); W[c] = i; }   // ohne " und \, damit JSON nichts verdoppelt
const HOCH = [1, 90, 8100, 729000, 65610000];
export class Schreiber {
  constructor() { this.s = ''; }
  z(v, n = 1) { v = Math.round(+v || 0); v = v < 0 ? 0 : v >= HOCH[n] ? HOCH[n] - 1 : v; for (let i = n - 1; i >= 0; i--) this.s += Z[((v / HOCH[i]) | 0) % 90]; return this; }
  liste(l, f, n = 1) { const k = Math.min(l.length, HOCH[n] - 1); this.z(k, n); for (let i = 0; i < k; i++) f(l[i]); return this; }
}
export class Leser {
  constructor(s) { if (typeof s !== 'string') throw new Error('kein Text'); this.s = s; this.i = 0; }
  z(n = 1) { let v = 0; for (; n > 0; n--) { const w = W[this.s.charCodeAt(this.i++)] ?? -1; if (!(w >= 0)) throw new Error('kaputtes Paket'); v = v * 90 + w; } return v; }
  liste(f, n = 1) { const k = this.z(n), l = []; for (let i = 0; i < k; i++) l.push(f()); return l; }
}
/* Orte auf 1/29000 Feld genau. Ganze Zahlen bleiben exakt, und niemand rutscht durchs Runden über eine Feldgrenze: beides braucht bewegung.js */
const ORT = 29000, ortZ = (S, v) => { let q = Math.round((v + 2) * ORT); const f = Math.round(v), g = Math.round(q / ORT - 2); if (f !== g) q += f > g ? 1 : -1; return S.z(q, 3); }, ortL = L => { const v = L.z(3) / ORT - 2, g = Math.round(v); return Math.abs(v - g) < 1e-6 ? g : v; };
const grobZ = (S, v) => S.z((v + 4) * 200, 2), grobL = L => L.z(2) / 200 - 4;
const HAT = { stiefel: 1, schleuder: 2, stachel: 4, fern: 8, schild: 16, super: 32 };
const WARN = ['welle', 'schleuder', 'dunkel'], WESEN = ['sauger', 'viech', 'boss', 'geschoss', 'marke'], ZIEL = Object.keys(ZIELE);
/* Wesen dürfen weiter hinaus als Figuren (Endgegner verschwinden auch mal hinter dem Rand). Ganze und halbe Zahlen bleiben exakt. */
const weitZ = (S, v) => S.z((v + 10) * 14000, 3), weitL = L => L.z(3) / 14000 - 10;

export function packeZustand(z) {
  const S = new Schreiber();
  S.z(z.tick, 3).z(z.rest + 100000, 3).z((z.dunkel || 0) * 89);
  if (z.welle) S.z(z.welle.r).z(z.welle.von, 3).z(z.welle.dauer, 2); else S.z(0);
  if (z.warnung) S.z(1 + Math.max(0, WARN.indexOf(z.warnung.art))).z(z.warnung.r || 0).z(z.warnung.rest || 0, 2); else S.z(0);
  for (let i = 0; i < z.feld.length; i += 4) S.z((z.feld[i] || 0) + (z.feld[i + 1] || 0) * 3 + (z.feld[i + 2] || 0) * 9 + (z.feld[i + 3] || 0) * 27);
  S.liste(z.spieler, p => {
    let hat = 0; for (const k in HAT) if (p[k]) hat |= HAT[k];
    const mehr = (p.leiden ? 1 : 0) | (p.schutz > 0 ? 2 : 0) | (p.starr > 0 ? 4 : 0) | (p.rr || p.rv ? 8 : 0) | (p.totSeit >= 0 ? 16 : 0) | (p.kartoffel || p.geisterPause ? 32 : 0);
    S.z(p.id); ortZ(S, p.x); ortZ(S, p.y); S.z((p.blick || 0) + (p.laeuft ? 5 : 0) + (p.lebt ? 10 : 0) + (p.geist ? 20 : 0) + (p.rohr ? 40 : 0)).z(hat).z(p.tempo).z(p.bomben).z(p.weite).z(p.gelegt).z(mehr);
    if (mehr & 1) S.z(p.leiden).z(p.leidenRest, 2); if (mehr & 2) S.z(p.schutz, 2); if (mehr & 4) S.z(p.starr, 2); if (mehr & 8) S.z(p.rr).z(p.rv * 40000, 3); if (mehr & 16) S.z(p.totSeit, 2); if (mehr & 32) S.z(+p.kartoffel || 0, 2).z(p.geisterPause || 0, 2);
  });
  S.liste(z.bomben, b => {
    S.z(b.id, 3); ortZ(S, b.x); ortZ(S, b.y); S.z((b.r || 0) + (b.art || 0) * 5 + (b.stachel ? 15 : 0) + (b.fern ? 30 : 0)).z(b.besitzer + 1).z(b.rest, 2).z(b.zuender, 2).z(b.weite).z(b.flug ? (b.flug.hoch ? 2 : 1) : 0);
    if (b.flug) { const f = b.flug; grobZ(S, f.x0); grobZ(S, f.y0); grobZ(S, f.x1); grobZ(S, f.y1); S.z((f.u || 0) * 8099, 2).z(f.dauer || 27, 2); }
  }, 2);
  /* Flammen derselben Explosion haben Rest und Besitzer gemeinsam */
  const gr = new Map(); for (const f of z.flammen) { const k = f.rest * 128 + f.besitzer + 1; let g = gr.get(k); if (!g) gr.set(k, g = []); g.push(f); }
  S.liste([...gr.values()], g => { S.z(g[0].besitzer + 1).z(g[0].rest); S.liste(g, f => S.z(f.i * 16 + f.form, 2), 2); }, 2);
  S.liste(z.brennt, b => S.z(b.i, 2).z(b.rest), 2); S.liste(z.dinge, d => S.z(d.i * 16 + d.art, 2), 2);
  S.liste(z.schatten, s => S.z(s.i * 3 + s.art, 2).z(s.rest, 2), 2); S.liste(z.sprossen, s => S.z(s.i, 2).z(s.rest, 2), 2);
  S.liste(z.wesen, q => {
    const mehr = (q.hp || q.max ? 1 : 0) | (q.immun > 0 ? 2 : 0) | (q.besitzer >= 0 ? 4 : 0) | (q.voll || q.kaputt ? 8 : 0) | (q.vx || q.vy ? 16 : 0);
    S.z(q.id, 2).z(Math.max(0, WESEN.indexOf(q.art)) + 5 * klemme(q.typ | 0, 0, 17)).z((q.r || 0) + 5 * klemme(q.gross ?? 1, 0, 17)).z(q.tat || 0).z(q.uhr || 0, 2).z(mehr); weitZ(S, q.x); weitZ(S, q.y);
    if (mehr & 1) S.z(q.hp, 2).z(q.max, 2); if (mehr & 2) S.z(q.immun, 2); if (mehr & 4) S.z(q.besitzer); if (mehr & 8) S.z(q.voll || 0).z(q.kaputt || 0, 2); if (mehr & 16) S.z(((q.vx || 0) + 40) * 100, 2).z(((q.vy || 0) + 40) * 100, 2);
  }, 2);
  /* Zonen eines Angriffs haben Bild und Uhr gemeinsam */
  const zg = new Map(); for (const q of z.zonen || []) { const k = q.art + ' ' + q.warn + ' ' + q.heiss; let g = zg.get(k); if (!g) zg.set(k, g = []); g.push(q); }
  S.liste([...zg.values()], g => { S.z(g[0].art).z(g[0].warn, 2).z(g[0].heiss, 2); S.liste(g, q => S.z(q.i, 2), 2); }, 2);
  const R = z.reise; if (R) S.z(1 + Math.max(0, ZIEL.indexOf(R.ziel))).z(R.nr).z(R.da, 2).z(R.soll, 2).z(R.porto).z(R.offen ? 1 : 0).z(R.ausgang + 1, 2); else S.z(0);
  return S.s;
}
export function lesZustand(s, tafel) {
  const L = new Leser(s), { w, h } = tafel, n = w * h, z = { welt: tafel.welt, regel: tafel.regel, eigenheit: tafel.eigenheit, w, h, tick: L.z(3), rest: L.z(3) - 100000, dunkel: L.z() / 89, boden: tafel.boden, rohre: tafel.rohre, feld: new Uint8Array(n) };
  const feld = i => { if (i >= n) throw new Error('Feld außerhalb'); return i; };
  const wr = L.z(); z.welle = wr ? { r: wr, von: L.z(3), dauer: L.z(2) || 1 } : null;
  const wa = L.z(); z.warnung = wa ? { art: WARN[wa - 1] || WARN[0], r: L.z(), rest: L.z(2) } : null;
  for (let i = 0; i < n; i += 4) { let v = L.z(); for (let k = 0; k < 4 && i + k < n; k++) { z.feld[i + k] = v % 3; v = (v / 3) | 0; } }
  z.spieler = L.liste(() => {
    const id = L.z(), p = { id, name: '', farbe: 0, hut: 0, team: -1, ki: -1, ...tafel.namen.get(id), x: ortL(L), y: ortL(L) }, f = L.z(); p.blick = f % 5; p.laeuft = !!(((f / 5) | 0) & 1); p.lebt = !!(((f / 10) | 0) & 1); p.geist = !!(((f / 20) | 0) & 1); p.rohr = f >= 40 ? 1 : 0;
    const hat = L.z(); for (const k in HAT) p[k] = hat & HAT[k] ? 1 : 0; p.tempo = L.z(); p.bomben = L.z(); p.weite = L.z(); p.gelegt = L.z(); const m = L.z();
    p.leiden = m & 1 ? L.z() : 0; p.leidenRest = m & 1 ? L.z(2) : 0; p.schutz = m & 2 ? L.z(2) : 0; p.starr = m & 4 ? L.z(2) : 0; p.rr = m & 8 ? L.z() : 0; p.rv = m & 8 ? L.z(3) / 40000 : 0; p.totSeit = m & 16 ? L.z(2) : -1; p.kartoffel = m & 32 ? L.z(2) : 0; p.geisterPause = m & 32 ? L.z(2) : 0; return p;
  });
  z.bomben = L.liste(() => {
    const b = { id: L.z(3), x: ortL(L), y: ortL(L) }, f = L.z(); b.r = f % 5; b.art = ((f / 5) | 0) % 3; b.stachel = ((f / 15) | 0) & 1; b.fern = f >= 30 ? 1 : 0; b.besitzer = L.z() - 1; b.rest = L.z(2); b.zuender = L.z(2) || 1; b.weite = L.z();
    const fl = L.z(); b.flug = fl ? { x0: grobL(L), y0: grobL(L), x1: grobL(L), y1: grobL(L), u: L.z(2) / 8099, dauer: L.z(2) || 27, hoch: fl === 2 } : null; return b;
  }, 2);
  z.flammen = []; L.liste(() => { const besitzer = L.z() - 1, rest = L.z(); L.liste(() => { const v = L.z(2); z.flammen.push({ i: feld(v >> 4), form: v & 15, rest, besitzer }); }, 2); }, 2);
  z.brennt = L.liste(() => ({ i: feld(L.z(2)), rest: L.z() }), 2); z.dinge = L.liste(() => { const v = L.z(2); return { i: feld(v >> 4), art: v & 15 }; }, 2);
  z.schatten = L.liste(() => { const v = L.z(2); return { i: feld((v / 3) | 0), art: v % 3, rest: L.z(2) }; }, 2); z.sprossen = L.liste(() => ({ i: feld(L.z(2)), rest: L.z(2) }), 2);
  z.wesen = L.liste(() => {
    const id = L.z(2), at = L.z(), rg = L.z(), q = { id, art: WESEN[at % 5], typ: (at / 5) | 0, x: 0, y: 0, r: rg % 5, hp: 0, max: 0, tat: L.z(), uhr: L.z(2), gross: (rg / 5) | 0, immun: 0, besitzer: -1, voll: 0, kaputt: 0 }, m = L.z(); q.x = weitL(L); q.y = weitL(L);
    if (m & 1) { q.hp = L.z(2); q.max = L.z(2); } if (m & 2) q.immun = L.z(2); if (m & 4) q.besitzer = L.z(); if (m & 8) { q.voll = L.z(); q.kaputt = L.z(2); } if (m & 16) { q.vx = L.z(2) / 100 - 40; q.vy = L.z(2) / 100 - 40; } return q;
  }, 2);
  z.zonen = []; L.liste(() => { const art = L.z(), warn = L.z(2), heiss = L.z(2); L.liste(() => { z.zonen.push({ i: feld(L.z(2)), art, warn, heiss }); }, 2); }, 2);
  const zi = L.z(); z.reise = null; if (zi) { const r = z.reise = { nr: L.z(), ziel: ZIEL[zi - 1] || ZIEL[0], da: L.z(2), soll: L.z(2), porto: L.z(), offen: L.z() ? 1 : 0, ausgang: L.z(2) - 1 }; if (r.ausgang >= 0) feld(r.ausgang); }
  return z;
}
/* Die Tafel: was sich in einer Runde kaum ändert. Reist nur mit neuer Versionsnummer. */
export function packeTafel(z, rundeNr) {
  const S = new Schreiber(); for (let i = 0; i < z.boden.length; i += 2) S.z((z.boden[i] || 0) + (z.boden[i + 1] || 0) * 9);
  return [rundeNr, z.welt, z.regel || 0, z.eigenheit ? 1 : 0, z.w, z.h, S.s, (z.rohre || []).map(r => [r.x, r.y]), z.spieler.map(p => [p.id, p.name, p.farbe, p.hut, p.team ?? -1, p.ki])];
}
export function lesTafel(a) {
  if (!Array.isArray(a) || !(a[4] > 0 && a[4] <= 40 && a[5] > 0 && a[5] <= 40)) throw new Error('kaputte Tafel');
  const [runde, welt, regel, eig, w, h, b, rohre, namen] = a, L = new Leser(b), n = w * h, boden = new Uint8Array(n); for (let i = 0; i < n; i += 2) { const v = L.z(); boden[i] = v % 9; if (i + 1 < n) boden[i + 1] = (v / 9) | 0; }
  return { runde, welt: String(welt), regel: regel || null, eigenheit: !!eig, w, h, boden, rohre: rohre.map(r => ({ x: +r[0], y: +r[1] })), namen: new Map(namen.map(([id, name, farbe, hut, team, ki]) => [id, { name: String(name), farbe: farbe | 0, hut: hut | 0, team, ki }])) };
}

/* Eingaben eines Platzes: je Schritt eine Zahl r + 8·b + 16·a, lauflängencodiert als [wert, anzahl, …] */
export const alsZahl = (r, b, a) => klemme(r | 0, 0, 4) + (b ? 8 : 0) + (a ? 16 : 0);
export function packeLauf(l) { const a = []; for (const v of l) { if (a.length && a[a.length - 2] === v && !(v & 24)) a[a.length - 1]++; else a.push(v, 1); } return a; }
export function lesLauf(a, max) {
  if (!Array.isArray(a) || a.length > max * 2 || a.length % 2) return null; const l = [];
  for (let i = 0; i < a.length; i += 2) { const v = a[i], n = a[i + 1]; if (!Number.isInteger(v) || v < 0 || v > 31 || (v & 7) > 4 || !Number.isInteger(n) || n < 1 || l.length + n > max || (v & 24 && n > 1)) return null; for (let k = 0; k < n; k++) l.push(v); }
  return l;
}

/* ---------------- Gastgeberseite: Plätze, Eingabeschlangen, Bestätigungen, Versand ---------------- */
const PH = ['lobby', 'start', 'spiel', 'rundenende', 'sieger', 'post']; export const phaseZahl = p => PH.indexOf(p), phaseName = n => PH[n] || 'lobby';
export const OFFEN_MAX = 90;                      // so viele unbestätigte Eingabeschritte hält ein Mitspieler höchstens vor
const LEIH_MAX = 8, VORLAUF = 2, STAU = 14, STILL = 2500, LOG_MAX = 600;
const BEFEHLE = { profil: (m, id, a) => m.profil(id, a && typeof a === 'object' ? { name: a.name, farbe: a.farbe, hut: a.hut } : {}), team: (m, id, t) => m.profil(id, { team: t }), spruch: (m, id, n) => m.spruch(id, n), bereit: (m, id, ja) => m.bereit(id, ja) };

export class HostNetz {
  constructor(link, match, { jetzt = () => performance.now() } = {}) {
    this.link = link; this.m = match; this.jetzt = jetzt; this.leute = new Map() /* Leitung → Gerät */; this.geraete = new Map() /* uid → Gerät, auch gerade Getrennte */; this.gebannt = new Set(); this.log = []; this.nr = 0;
    this.lobbyVer = 0; this.lobbyText = ''; this.tafelVer = 0; this.tafelText = ''; this.absage = new Map(); this.seitSenden = 99; this.stat = { pakete: 0, bytes: 0, groesstes: 0, bilder: 0, bildBytes: 0 };
    link.beiPaket = (von, g) => { try { this._paket(von, g); } catch (e) { if (globalThis.TB_LAUT) console.warn('Paket verworfen', e); } }; link.beiWeg = von => this._weg(von);
  }
  ereignis(ev) { this.log.push([++this.nr, ev.map(v => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v))]); if (this.log.length > LOG_MAX) this.log.splice(0, this.log.length - LOG_MAX); }
  _meine(P) { for (let i = 0; i < P.ids.length; i++) if (P.ids[i] >= 0 && this.m.finde(P.ids[i])?.uid !== P.uid) P.ids[i] = -1; return P.ids; }
  _absage(c, warum) { if (this.absage.size < 40) this.absage.set(c, [warum, this.jetzt()]); }

  _paket(von, g) {
    if (!g || typeof g !== 'object' || g.h || g.v !== PROTO) return;          // falsche Version: der Mitspieler merkt es an unserem Paket
    if (typeof g.u !== 'string' || g.u.length < 8 || g.u.length > 40 || typeof g.c !== 'string' || !/^[a-z0-9]{3,8}$/.test(g.c)) return;
    const t = this.jetzt(); let P = this.leute.get(von);
    if (P && P.uid !== g.u) return;                                          // eine Leitung, ein Gerät
    if (P?.c !== g.c && [...this.geraete.values()].some(o => o.uid !== g.u && o.c === g.c && o.ids.some(id => id >= 0))) return;   // c steht für alle lesbar im Rundpaket: mit fremdem c gälte die Absage dem, der hier sitzt
    if (this.gebannt.has(g.u)) { this._absage(g.c, 'raus'); return; }
    if (!P) {
      P = this.geraete.get(g.u);
      if (P?.alt.has(g.c)) { this._absage(g.c, 'doppelt'); return; }
      if (!P) {
        if (this.leute.size >= LEITUNGEN_MAX) { this._absage(g.c, 'voll'); return; }
        P = { uid: g.u, c: g.c, alt: new Set(), ids: [], nr: [], konto: 0, kontoT: t, ping: 0 }; this._frisch(P); this.geraete.set(g.u, P);
        if (this.geraete.size > 60) for (const [u, o] of this.geraete) if (![...this.leute.values()].includes(o) && o !== P) { this.geraete.delete(u); break; }
      }
      for (const [k, o] of this.leute) if (o === P) this.leute.delete(k);     // Rückkehrer über eine neue Leitung
      this.leute.set(von, P); P.still = true;
    }
    if (P.c !== g.c) { if (P.alt.has(g.c)) { this._absage(g.c, 'doppelt'); return; } P.alt.add(P.c); P.c = g.c; this._frisch(P); }   // Seite neu geladen
    P.konto = Math.max(0, P.konto - (t - P.kontoT) * 0.15) + 1; P.kontoT = t; if (P.konto > 240) return;   // wer die Leitung flutet, bremst nur sich selbst
    P.da = t; if (g.w === 1) { this._weg(von); return; }
    if (P.still) { P.still = false; for (const id of this._meine(P)) if (id >= 0) this.m.verbunden(id, true); }
    if (Array.isArray(g.k) && g.k.length === 3 && g.k.every(Number.isInteger)) { if (g.k[2] === -1 && (P.k[2] !== -1 || P.ab === undefined)) P.ab = this.nr; for (let i = 0; i < 3; i++) P.k[i] = g.k[i] === -1 ? -1 : Math.max(P.k[i], g.k[i]); }
    if (Number.isFinite(g.t)) { P.t = g.t; P.tDa = t; } if (Number.isFinite(g.g)) P.ping = klemme(Math.round(g.g), 0, 9999);
    if (Array.isArray(g.pl)) this._setze(P, g);
    if (!this._meine(P).some(id => id >= 0)) return;
    if (Number.isInteger(g.n) && Array.isArray(g.i) && g.i.length <= MAX_PLAETZE) this._eingaben(P, g.n, g.i);
    if (Array.isArray(g.q)) for (const q of g.q.slice(0, 12)) {
      if (!Array.isArray(q) || q[0] !== P.cmd + 1) continue; P.cmd = q[0];
      const id = P.ids[P.nr.indexOf(q[2])] ?? -1; if (typeof q[1] === 'string' && Object.hasOwn(BEFEHLE, q[1]) && id >= 0) BEFEHLE[q[1]](this.m, id, q[3]);
    }
  }
  _frisch(P) { Object.assign(P, { A: -1, E: -1, schlange: new Map(), offen: [], letzte: [], laeuft: false, leih: 0, cmd: 0, k: [-1, -1, -1], ab: undefined, pn: undefined, fenster: 0, tief: 99, geliehen: 0, eil: 0, warte: 0 }); }
  /* Plätze eines Geräts mit der gemeldeten Liste abgleichen: [[platz, name, farbe, hut], …] */
  _setze(P, g) {
    const pl = g.pl.slice(0, MAX_PLAETZE), m = this.m; if (!Number.isInteger(g.pn) || g.pn < (P.pn ?? -1)) return; P.pn = g.pn;
    for (const p of m.spieler.filter(q => q.uid === P.uid)) if (!pl.some(e => Array.isArray(e) && e[0] === p.platz)) m.entferne(p.id);
    P.nr = pl.map(e => (Array.isArray(e) ? e[0] : -1)); P.ids = pl.map(e => {
      if (!Array.isArray(e) || !Number.isInteger(e[0]) || e[0] < 0 || e[0] > 99 || P.raus?.has(e[0])) return -1; const [platz, name, farbe, hut] = e;
      return m.neuerSpieler({ uid: P.uid, platz, name: typeof name === 'string' ? name : '', farbe, hut })?.id ?? -1;
    });
    if (P.ids.some(id => id >= 0)) this.absage.delete(P.c); else if (!P.raus?.size) this._absage(P.c, m.aufReise && m.phase !== 'lobby' ? 'unterwegs' : 'voll');
  }
  _eingaben(P, n, laeufe) {
    const l = laeufe.map(a => lesLauf(a, 240)); if (!l.length || l.some(a => !a || a.length !== l[0].length) || n < 0 || n > 1e9) return;
    if (P.E < 0 || n > P.E + 1) { P.E = P.A = n - 1; P.schlange.clear(); P.laeuft = false; }                    // Anfang, oder die Reihe hat eine Lücke
    for (let k = 0; k < l[0].length; k++) {
      const s = n + k; if (s <= P.E) continue; P.E = s; const e = l.map(a => a[k]);
      if (s > P.A) P.schlange.set(s, e); else this._merke(P, e);                                                // zu spät: der Schritt ist gelaufen, der Knopfdruck zählt trotzdem
    }
    if (P.schlange.size > 400) { P.A = P.E; P.schlange.clear(); }
  }
  _merke(P, e) { for (let i = 0; i < e.length; i++) if (e[i] & 24) { const o = P.offen[i] ||= [0, 0]; if (e[i] & 8) o[0] = Math.min(3, o[0] + 1); if (e[i] & 16) o[1] = Math.min(3, o[1] + 1); } }

  /* Trägt für den nächsten Simulationsschritt je Fernspieler genau eine Eingabe ein */
  eingaben(ein) {
    const m = this.m, lebendig = !m.pause && (m.phase === 'start' || m.phase === 'spiel' || m.phase === 'rundenende');
    for (const P of this.leute.values()) {
      if (!lebendig) { P.A = P.E; P.schlange.clear(); P.offen.length = 0; P.laeuft = false; continue; }
      const e = this._naechste(P), ids = this._meine(P); for (let i = 0; i < ids.length; i++) if (ids[i] >= 0) {
        const v = e ? e[i] | 0 : 0, o = P.offen[i]; let b = !!(v & 8), a = !!(v & 16); if (o) { if (b) o[0]++; if (a) o[1]++; b = o[0] > 0; a = o[1] > 0; if (b) o[0]--; if (a) o[1]--; }
        ein.set(ids[i], { r: v & 7, b, a });
      }
    }
  }
  _nimm(P) { P.A++; const e = P.schlange.get(P.A); P.schlange.delete(P.A); return e; }
  _naechste(P) {
    if (!P.laeuft) { if (P.E - P.A < VORLAUF) return null; P.laeuft = true; P.leih = P.fenster = P.geliehen = P.eil = P.warte = 0; P.tief = 99; }
    if (P.E - P.A > STAU) while (P.E - P.A > VORLAUF + 1) { const e = this._nimm(P); if (e) this._merke(P, e); }   // nach einem Funkloch nicht die Vergangenheit nachspielen
    else if (P.warte > 0) { P.warte--; return P.letzte.map(v => v & 7); }
    else if (P.eil > 0 && P.E - P.A > 2 && (P.fenster % 10 === 0 || P.letzte.every(v => !(v & 7)))) { P.eil--; const e = this._nimm(P); if (e) this._merke(P, e); }
    const da = P.E - P.A; P.tief = Math.min(P.tief, da);
    if (++P.fenster >= 90) {                                                                                      // Puffer dem Zittern der Leitung anpassen
      if (P.geliehen > 1) P.warte = 1; else if (P.tief > 2) P.eil = Math.min(4, P.tief - 2); P.fenster = P.geliehen = 0; P.tief = 99;
    }
    if (da <= 0) {                                                                                                // nichts da: letzte Richtung kurz halten, dann stehen
      if (P.leih >= LEIH_MAX) { P.laeuft = false; P.A = P.E; P.letzte = []; return null; }
      P.leih++; P.geliehen++; P.A++; return P.letzte.map(v => v & 7);
    }
    P.leih = 0; const e = this._nimm(P); if (e) P.letzte = e; return e;
  }

  _weg(von) { const P = this.leute.get(von); if (!P) return; this.leute.delete(von); for (const id of this._meine(P)) if (id >= 0) this.m.verbunden(id, false); }
  /* Rauswerfen: der Platz ist für dieses Gerät gesperrt; hat es keinen mehr, darf es nicht wiederkommen */
  raus(id) {
    const p = this.m.finde(id), P = p?.uid && this.geraete.get(p.uid); if (!P) return; (P.raus ||= new Set()).add(p.platz); const i = P.ids.indexOf(id); if (i >= 0) P.ids[i] = -1;
    if (!P.ids.some(x => x >= 0)) { this.gebannt.add(P.uid); this._absage(P.c, 'raus'); }
  }
  pinge() { for (const p of this.m.spieler) p.ping = 0; for (const P of this.leute.values()) for (const id of P.ids) { const p = id >= 0 && this.m.finde(id); if (p) p.ping = P.ping; } }

  /* Nach jedem Simulationsschritt */
  schritt() {
    const t = this.jetzt(); this.seitSenden++;
    for (const P of this.leute.values()) if (!P.still && t - P.da > STILL) { P.still = true; for (const id of this._meine(P)) if (id >= 0) this.m.verbunden(id, false); }
  }
  get abstand() { const ph = this.m.phase; return ph === 'spiel' && !this.m.pause ? (this.leute.size > 3 ? 3 : 2) : ph === 'start' || ph === 'rundenende' ? 4 : 8; }
  faellig() { return this.seitSenden >= this.abstand; }

  sende() {
    if (this.vorbei) return; this.seitSenden = 0; const m = this.m, t = this.jetzt(), z = m.sim && m.phase !== 'lobby' ? m.sim.zustand : null;
    const lt = JSON.stringify([m.cfg, m.spieler.map(p => [p.id, p.platz, p.name, p.farbe, p.hut, p.team, p.ki, p.verbunden ? 1 : 0, p.bereit ? 1 : 0, p.wartet ? 1 : 0]), m.runde, m.welt, m.regel, m.punkte, m.letzteSieger, m.zeigtPreise ? m.preise() : [], m.phase === 'rundenende' || m.phase === 'sieger' ? m.statistik : 0, m.reise]);
    if (lt !== this.lobbyText) { this.lobbyText = lt; this.lobbyVer++; }
    if (z) { const tt = JSON.stringify(packeTafel(z, m.rundeNr)); if (tt !== this.tafelText) { this.tafelText = tt; this.tafelVer++; } }
    const alle = [...this.leute.values()], wach = alle.filter(P => t - P.da < 1000), ab = Math.min(this.nr, ...wach.map(P => (P.k[2] === -1 ? P.ab ?? this.nr : P.k[2])));
    while (this.log.length > 200 && this.log[0][0] <= ab) this.log.shift();
    let o = `{"v":${PROTO},"h":1,"s":${m.schrittNr},"d":${this.abstand},"p":[${phaseZahl(m.phase)},${m.restPhase},${m.pause ? 1 : 0}]`;
    o += `,"a":${JSON.stringify(alle.map(P => [P.c, P.A, P.E, P.cmd, P.t ?? 0, Math.round(t - (P.tDa ?? t)), P.ping, P.pn ?? -1, this._meine(P), P.k[2] === -1 ? P.ab ?? this.nr : 0]))}`;
    o += `,"lv":${this.lobbyVer},"bv":${z ? this.tafelVer : 0},"f":${this.log[0]?.[0] ?? this.nr + 1}`;
    if (z) { const b = packeZustand(z); o += `,"z":"${b}"`; this.stat.bilder++; this.stat.bildBytes += b.length; }
    if (wach.some(P => P.k[0] < this.lobbyVer)) o += `,"l":${this.lobbyText}`;
    if (z && wach.some(P => P.k[1] < this.tafelVer)) o += `,"b":${this.tafelText}`;
    for (const [c, [, seit]] of this.absage) if (t - seit > 4000) this.absage.delete(c);
    if (this.absage.size) o += `,"x":${JSON.stringify([...this.absage].slice(0, 20).map(([c, [warum]]) => [c, warum]))}`;
    const e = []; let n = new TextEncoder().encode(o).length + 10; for (const l of this.log) if (l[0] > ab) { const s = JSON.stringify(l); if ((n += s.length + 1) > PAKET_MAX) break; e.push(s); }
    o += (e.length ? `,"e":[${e}]` : '') + '}'; this.stat.pakete++; this.stat.bytes += n; this.stat.groesstes = Math.max(this.stat.groesstes, n);
    this.link.sende(o);
  }
  schliesse() { if (this.vorbei) return; this.vorbei = true; for (let i = 0; i < 3; i++) this.link.sende({ v: PROTO, h: 1, w: 1 }); setTimeout(() => this.link.schliesse(), 250); }
}
