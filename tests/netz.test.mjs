/* Netz im Härtetest: virtuelle Uhr und eine Leitung mit Verzögerung, Zittern, Verlust und Umordnung. */
import test from 'node:test'; import assert from 'node:assert/strict'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { PROTO, FARBEN, TAT, DING, FELD, wuerfel } from '../docs/js/konfig.js';
import { Gastgeber, Mitspieler, beitreten, gastgeben } from '../docs/js/sitzung.js';
import { PAKET_MAX, packeZustand, lesZustand, packeTafel, lesTafel, packeLauf, lesLauf, neuerCode, saubererCode, SocketLink } from '../docs/js/netz.js';

const zittern = (ms, streu) => z => ms + z() * streu;
/* Ein Raum im Labor: Pakete liegen mit Ankunftszeit in einer Liste, schritt() dreht die Uhr um 1/60 s weiter */
class Labor {
  constructor({ cfg = {}, saat = 5, weg = zittern(0, 0), verlust = 0, plaetze = [{ name: 'Gastgeber', farbe: 0 }] } = {}) {
    this.t = 1000; this.z = wuerfel(saat); this.weg = weg; this.verlust = verlust; this.post = []; this.leitungen = new Map(); this.n = 0; this.groesstes = 0;
    const uhr = () => this.t, L = this.hLink = { art: 'server', sende: o => { const s = typeof o === 'string' ? o : JSON.stringify(o); this.groesstes = Math.max(this.groesstes, Buffer.byteLength(s)); for (const [k, c] of this.leitungen) if (!c.tot) this._schick(() => c.beiPaket('h', JSON.parse(s))); void 0; }, schliesse() {}, neu() {} };
    this.uhr = uhr; this.h = new Gastgeber({ plaetze, cfg: { fuellen: 0, zeit: 600, ...cfg }, uhr, saat }); this.h.verbinde(L, 'TEST'); this.hEv = []; this.gaeste = [];
  }
  _schick(f) { if (this.z() < this.verlust) return; this.post.push([this.t + this.weg(this.z), f]); }
  link() { const k = 'c' + ++this.n, L = { art: 'server', k, sende: o => { if (L.tot) return; const s = JSON.stringify(o); this._schick(() => this.leitungen.has(k) && this.h.link.beiPaket(k, JSON.parse(s))); }, schliesse: () => this.kappe(L), neu() {} }; this.leitungen.set(k, L); return L; }
  kappe(L) { if (!this.leitungen.delete(L.k)) return; L.tot = true; this.post.push([this.t + 30, () => this.h.link.beiWeg(L.k)]); }
  gast(plaetze = [{ name: 'Gast', farbe: 1 }], opt = {}) { const c = new Mitspieler(this.link(), { plaetze, uhr: this.uhr, ...opt }); c.ev = []; this.gaeste.push(c); return c; }
  schritt(ein = {}) {
    this.t += 1000 / 60; const da = this.post.filter(p => p[0] <= this.t).sort((a, b) => a[0] - b[0]); this.post = this.post.filter(p => p[0] > this.t); for (const [, f] of da) f();
    this.vor?.(); this.h.tick(1 / 60, ein.h || []); this.hEv.push(...this.h.ereignisse()); this.gaeste.forEach((c, i) => { if (c.pausiert) return; c.tick(1 / 60, ein[i] || []); c.bild(); c.ev.push(...c.ereignisse()); });
  }
  lauf(n, ein) { for (let i = 0; i < n; i++) this.schritt(typeof ein === 'function' ? ein(i) : ein); }
  bis(f, max = 1200, ein) { for (let i = 0; i < max; i++) { if (f()) return i; this.schritt(typeof ein === 'function' ? ein(i) : ein); } assert.fail('nicht eingetreten: ' + f); }
  get sim() { return this.h.match.sim; }
  figur(id) { return this.sim.zustand.spieler.find(p => p.id === id); }
  unverwundbar() { this.vor = () => { if (this.sim) for (const p of this.sim.zustand.spieler) p.schutz = 200; }; }
}
/* Spielt wie jemand, der es eilig hat: Richtung halten, wechseln, manchmal stehen, manchmal drücken */
function fahrer(saat, bomben = 0.02) { const z = wuerfel(saat); let r = 0, noch = 0; return () => { if (--noch < 0) { r = z() < 0.12 ? 0 : 1 + z.zahl(4); noch = 5 + z.zahl(40); } return { r, b: z() < bomben, a: z() < 0.01 }; }; }
const rund = ev => ev.map(v => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v));   // Orte reisen auf drei Stellen gerundet
const STEH = { r: 0, b: false, a: false };
const LEITUNGEN = {
  'WLAN (10–25 ms)': { weg: zittern(5, 8), verlust: 0 },
  'Internet (60 ms, etwas Zittern)': { weg: zittern(25, 15), verlust: 0.01 },
  'Handy (150 ms, Zittern, 5 % Verlust)': { weg: zittern(60, 40), verlust: 0.05 },
  'Zug (200 ms, starkes Zittern, 20 % Verlust)': { weg: zittern(70, 90), verlust: 0.2 },
};

for (const [name, o] of Object.entries(LEITUNGEN)) test('Vorhersage, Bomben und Ereignisse: ' + name, () => {
  const L = new Labor({ ...o, cfg: { arena: 'klein' } }), c = L.gast(); L.bis(() => c.ids[0] >= 0 && c.lobby.spieler.length === 2); L.unverwundbar();
  L.h.befehl('start'); L.bis(() => L.h.lobby.phase === 'spiel'); const id = c.ids[0], f = fahrer(3), fh = fahrer(9, 0.01);
  let n = 0, schlecht = 0, sprung = 0, groesste = 0, vor = null;
  for (let runde = 0; runde < 12; runde++) {
    L.lauf(420, () => {
      const z = c.bild(), p = z?.spieler.find(q => q.id === id), v = c._V[0]; if (p && v) { n++; const off = Math.abs(v.ox) + Math.abs(v.oy); if (off > 0.15) schlecht++; if (vor) { const d = Math.abs(p.x - vor[0]) + Math.abs(p.y - vor[1]); groesste = Math.max(groesste, d); if (d > 0.35) sprung++; } vor = [p.x, p.y]; }
      return { 0: [f()], h: [fh()] };
    });
    L.lauf(90, { 0: [STEH], h: [STEH] });                                 // Ruhe: jetzt müssen beide genau dasselbe sehen
    const w = L.figur(id), p = c.bild().spieler.find(q => q.id === id); assert.ok(Math.abs(w.x - p.x) < 1e-4 && Math.abs(w.y - p.y) < 1e-4, `Runde ${runde}: ${w.x},${w.y} gegen ${p.x},${p.y}`);
    const g = L.figur(L.h.ids[0]), q = c.bild().spieler.find(s => s.id === g.id); assert.ok(Math.abs(g.x - q.x) + Math.abs(g.y - q.y) < 1e-3, 'fremde Figur steht falsch');
    assert.deepEqual(Buffer.from(c.bild().feld), Buffer.from(L.sim.zustand.feld), 'Feld'); assert.equal(c.bild().bomben.length, L.sim.zustand.bomben.length, 'Bombenzahl'); assert.equal(c._vorl.length, 0);
  }
  L.verlust = 0; L.lauf(60);
  const nur = l => l.filter(e => e[0] !== 'bombe'), ab = nur(L.hEv).findIndex(e => e[0] === 'zaehl'), cab = nur(c.ev).findIndex(e => e[0] === 'zaehl');
  assert.deepEqual(nur(c.ev).slice(cab), nur(L.hEv).slice(ab).map(rund), 'Ereignisse vollständig und in Reihenfolge');
  const hB = L.hEv.filter(e => e[0] === 'bombe').length, cB = c.ev.filter(e => e[0] === 'bombe').length, eig = c.ev.filter(e => e[0] === 'bombe' && e[3] < 0).length;
  assert.equal(cB - c._verworfen, hB, 'jede Bombe genau einmal'); assert.ok(c._verworfen <= (o.verlust > 0.1 ? 4 : 0), 'verworfene Bomben: ' + c._verworfen); assert.ok(eig > 10, 'eigene Bomben erscheinen sofort');
  const b = L.h.netz.stat; console.log(`  ${name}: Ping ${Math.round(c._ping)} ms, Korrektur >0,15 Feld ${(schlecht / n * 100).toFixed(2)} %, größte Bewegung je Bild ${groesste.toFixed(2)}, Sprünge ${sprung}, Bomben ${hB} (${eig} sofort, ${c._verworfen} verworfen), Bild Ø ${Math.round(b.bildBytes / b.bilder)} B, Paket Ø ${Math.round(b.bytes / b.pakete)} B, größtes ${L.groesstes} B, Eingabepaket max ${c._gesendet} B`);
  assert.ok(schlecht / n < (o.verlust > 0.1 ? 0.12 : 0.03), 'zu viele sichtbare Korrekturen');
});

test('acht Figuren, alle Welten und Regeln: Zustand kommt richtig an, Pakete bleiben klein', () => {
  const WELTEN = ['teich', 'kuehlschrank', 'finanzamt', 'wohnzimmer', 'mond', 'waschsalon', 'freibad', 'schrebergarten'], REGELN = [null, 'riesen', 'turbo', 'flummi', 'kartoffel', 'spiegel', 'beine', 'regen'];
  let summe = 0, bilder = 0, groesst = 0, bytes = 0, pakete = 0, bild = 0;
  WELTEN.forEach((welt, k) => {
    const L = new Labor({ saat: 20 + k, weg: zittern(20, 15), verlust: 0.02, cfg: { welt, fuellen: 8, staerke: 2, eigenheiten: true, geister: true, verrueckt: 2, zeit: 60, siege: 9, dinge: 2 } }), c = L.gast(); L.bis(() => c.ids[0] >= 0);
    L.h.match._neueRunde = (alt => function () { const z = this.zufall.aus; this.zufall.aus = l => (l[0]?.gewicht === undefined && l[0]?.text && l.some(r => r.id === 'nebel') && REGELN[k] ? l.find(r => r.id === REGELN[k]) || z(l) : z(l)); alt.call(this); this.zufall.aus = z; })(L.h.match._neueRunde);
    L.h.befehl('start'); L.bis(() => L.h.lobby.phase === 'spiel'); const f = fahrer(k), g = fahrer(50 + k);
    for (let i = 0; i < 60 * 75 && L.h.lobby.phase !== 'sieger'; i++) {
      L.schritt({ 0: [f()], h: [g()] }); if (i % 97 || !L.sim) continue;
      const z = L.sim.zustand, s = packeZustand(z), n = lesZustand(s, lesTafel(JSON.parse(JSON.stringify(packeTafel(z, 1))))); bild = Math.max(bild, s.length);
      const gleich = (a, b, was) => assert.ok(Math.abs(a - b) < 1e-4, `${welt} ${was}: ${a} / ${b}`);
      assert.deepEqual([n.tick, n.rest, n.welt, n.regel, n.eigenheit, n.w, n.h], [z.tick, z.rest, z.welt, z.regel, z.eigenheit, z.w, z.h]); assert.deepEqual([...n.feld], [...z.feld]); assert.deepEqual([...n.boden], [...z.boden]); assert.deepEqual(n.rohre, z.rohre); assert.deepEqual(n.dinge, z.dinge); assert.deepEqual(n.warnung, z.warnung); assert.deepEqual(n.welle, z.welle);
      z.spieler.forEach((p, j) => { const q = n.spieler[j]; gleich(p.x, q.x, 'x'); gleich(p.y, q.y, 'y'); gleich(p.rv, q.rv, 'rv'); for (const m of ['id', 'name', 'farbe', 'hut', 'team', 'ki', 'blick', 'laeuft', 'lebt', 'geist', 'tempo', 'bomben', 'weite', 'stiefel', 'schleuder', 'stachel', 'fern', 'schild', 'super', 'leiden', 'leidenRest', 'schutz', 'starr', 'rohr', 'gelegt', 'kartoffel', 'geisterPause']) assert.equal(q[m], p[m], `${welt} spieler.${m}`); assert.equal(q.totSeit, Math.min(8099, p.totSeit)); });
      z.bomben.forEach((b, j) => { const q = n.bomben[j]; gleich(b.x, q.x, 'bx'); gleich(b.y, q.y, 'by'); for (const m of ['id', 'r', 'besitzer', 'rest', 'zuender', 'weite', 'stachel', 'fern', 'art']) assert.equal(q[m], b[m], `${welt} bombe.${m}`); assert.equal(!!q.flug, !!b.flug); });
      const nachI = l => l.map(o => [o.i, o.rest, o.form ?? o.art ?? 0, o.besitzer ?? -9]).sort((a, b) => a[0] - b[0]); assert.deepEqual(nachI(n.flammen), nachI(z.flammen)); assert.deepEqual(n.brennt.map(b => [b.i, b.rest]), z.brennt.map(b => [b.i, b.rest])); assert.deepEqual(n.schatten.map(b => [b.i, b.rest, b.art]), z.schatten.map(b => [b.i, b.rest, b.art])); assert.deepEqual(n.sprossen.map(b => [b.i, b.rest]), z.sprossen.map(b => [b.i, b.rest])); assert.equal(n.wesen.length, z.wesen.length);
    }
    const s = L.h.netz.stat; summe += s.bildBytes; bilder += s.bilder; bytes += s.bytes; pakete += s.pakete; groesst = Math.max(groesst, L.groesstes); assert.equal(c.fehler, '');
  });
  console.log(`  acht Figuren, volles Chaos: Bild Ø ${Math.round(summe / bilder)} B (größtes ${bild}), Paket Ø ${Math.round(bytes / pakete)} B, größtes ${groesst} B`); assert.ok(bytes / pakete < 1000); assert.ok(groesst < 15000);
});

test('zwei Plätze an einem Gerät, dazu ein Nachzügler mit drei', () => {
  const L = new Labor({ weg: zittern(30, 20), verlust: 0.03 }), c = L.gast([{ name: 'Links', farbe: 2, hut: 3 }, { name: 'Rechts', farbe: 3, hut: 4 }]); L.bis(() => c.ids.every(i => i >= 0)); assert.notEqual(c.ids[0], c.ids[1]);
  c.befehl('platzNeu', { name: 'Dritte', farbe: 4 }); L.bis(() => c.ids.length === 3 && c.ids[2] >= 0); L.lauf(30); assert.equal(L.h.lobby.spieler.length, 4); c.befehl('platzWeg', 1); L.bis(() => L.h.lobby.spieler.length === 3 && c.ids.every(i => i >= 0));
  L.lauf(30); assert.deepEqual(c.plaetze.map(p => p.name), ['Links', 'Dritte']); assert.equal(L.h.match.finde(c.ids[1]).name, 'Dritte');
  L.unverwundbar(); L.h.befehl('start'); L.bis(() => L.h.lobby.phase === 'spiel'); const a = fahrer(1), b = fahrer(2);
  for (let k = 0; k < 6; k++) { L.lauf(200, () => ({ 0: [a(), b()] })); L.lauf(80, { 0: [STEH, STEH] }); for (const id of c.ids) { const w = L.figur(id), p = c.bild().spieler.find(q => q.id === id); assert.ok(Math.abs(w.x - p.x) + Math.abs(w.y - p.y) < 1e-4); } }
  assert.ok(c.ev.filter(e => e[0] === 'bombe' && e[3] < 0).length > 4);
});

test('abgemeldeter Platz verschwindet auch, wenn das Paket verloren geht; voller Raum nimmt keinen zweiten Platz an', () => {
  const L = new Labor({ weg: zittern(30, 20) }), c = L.gast([{ name: 'A', farbe: 1 }, { name: 'B', farbe: 2 }]); L.bis(() => c.ids.every(i => i >= 0)); L.lauf(20); const s = c.link.sende; let weg = 0;
  c.link.sende = o => { if (o.pl && weg < 2) { weg++; return; } s(o); }; c.befehl('platzWeg', 1); L.lauf(120); assert.equal(weg, 2); assert.equal(L.h.lobby.spieler.length, 2);
  const g = Array.from({ length: 6 }, (_, i) => L.gast([{ name: 'V' + i }])); L.bis(() => g.every(q => q.ids[0] >= 0)); L.lauf(30); c.befehl('platzNeu', { name: 'Zuviel' }); L.lauf(30); assert.equal(c.ids.length, 1); assert.equal(L.h.lobby.spieler.length, 8);
});

test('ein Gerät belegt nie mehr als vier Plätze, auch nicht mit gefälschter Platzliste', () => {
  const L = new Labor(), m = L.h.match; for (let r = 0; r < 3; r++) L.h.link.beiPaket('k9', { v: PROTO, u: 'boesewicht', c: 'boese1', k: [-1, -1, -1], pn: 1, pl: [0, 1, 2, 3].map(i => [r * 4 + i, 'x' + r + i, -1, 0]) }); assert.equal(m.spieler.filter(p => p.uid === 'boesewicht').length, 4);
});

test('Flanken gehen nicht verloren und zählen nicht doppelt, auch bei Verlust und Funkloch', () => {
  const L = new Labor({ weg: zittern(30, 60), verlust: 0.25, saat: 8 }), c = L.gast(); L.bis(() => c.ids[0] >= 0 && c.lobby.spieler.length === 2); L.h.befehl('start'); L.bis(() => L.h.lobby.phase === 'spiel' && c.lobby.phase === 'spiel');
  let b = 0, a = 0, sb = 0, sa = 0; const id = c.ids[0], alt = L.sim.schritt.bind(L.sim); L.sim.schritt = e => { const v = e.get(id); if (v?.b) b++; if (v?.a) a++; alt(e); }; L.unverwundbar();
  for (let i = 0; i < 1500; i++) { const db = i % 23 === 0, da = i % 31 === 0; if (db) sb++; if (da) sa++; if (i === 700) L.verlust = 1; if (i === 730) L.verlust = 0.25; L.schritt({ 0: [{ r: 0, b: db, a: da }] }); } L.lauf(120, { 0: [STEH] }); assert.deepEqual([b, a], [sb, sa]);
});

test('Ausfall: Bot übernimmt, Rückkehr mit gleicher Kennung bekommt die Figur zurück', () => {
  const L = new Labor({ weg: zittern(20, 10), cfg: { fuellen: 4 } }), c = L.gast([{ name: 'Nina', farbe: 5 }], { uid: 'ninasgeraet0001' }); L.bis(() => c.ids[0] >= 0 && c.lobby.spieler.length === 4); L.unverwundbar(); L.h.befehl('start'); L.bis(() => c.lobby.phase === 'spiel'); const id = c.ids[0];
  c.pausiert = true; L.lauf(200); assert.equal(L.h.match.finde(id).verbunden, false); assert.ok(L.figur(id).ki >= 0, 'Bot übernimmt auch in der Sim'); c.pausiert = false; L.lauf(60); assert.equal(L.figur(id).ki, -1, 'nach Funkstille zurück');
  L.kappe(c.link); L.lauf(10); assert.ok(L.figur(id).ki >= 0, 'sofort bei gekappter Leitung'); L.gaeste = []; const d = L.gast([{ name: 'Nina', farbe: 5 }], { uid: 'ninasgeraet0001' }); L.bis(() => d.ids[0] >= 0); assert.equal(d.ids[0], id); assert.equal(L.figur(id).ki, -1); L.lauf(30); const z = d.bild(); assert.ok(z && z.spieler.length === 4);
  const f = fahrer(4); L.lauf(300, () => ({ 0: [f()] })); L.lauf(80); const w = L.figur(id), p = d.bild().spieler.find(q => q.id === id); assert.ok(Math.abs(w.x - p.x) + Math.abs(w.y - p.y) < 1e-4, 'nach dem Neuladen zählt die Eingabe weiter');
  d.schliessen(); L.lauf(20); assert.ok(L.figur(id).ki >= 0, 'Abschied wirkt sofort');
});

test('mitten hinein: übernimmt einen Bot; ist alles besetzt, gibt es eine klare Absage', () => {
  const L = new Labor({ weg: zittern(20, 10), cfg: { fuellen: 3 } }); L.lauf(5); L.h.befehl('start'); L.bis(() => L.h.lobby.phase === 'spiel'); const c = L.gast(); L.bis(() => c.ids[0] >= 0); assert.equal(L.h.lobby.spieler.length, 3); assert.equal(L.figur(c.ids[0]).ki, -1);
  const mehr = Array.from({ length: 5 }, (_, i) => L.gast([{ name: 'Gast ' + i }])); L.lauf(120); assert.equal(L.h.lobby.spieler.length, 7); assert.ok(mehr.filter(m => m.lobby.spieler.find(p => p.id === m.ids[0])?.wartet).length === 4, 'vier schauen zu');
  const acht = L.gast([{ name: 'Acht' }]); L.bis(() => acht.ids[0] >= 0); const neun = L.gast([{ name: 'Neun' }]); L.lauf(60); assert.match(neun.fehler, /voll/); assert.equal(L.h.lobby.spieler.length, 8);
  L.h.match.sim.vorbei = true; L.h.match.sim.sieger = []; L.bis(() => L.h.lobby.runde === 2 && mehr[0].lobby.runde === 2 && mehr[0].bild()); assert.equal(L.sim.zustand.spieler.length, 8, 'nächste Runde sind alle dabei'); L.lauf(20); assert.ok(L.groesstes < PAKET_MAX);
});

test('böse und kaputte Pakete: nichts stürzt ab, niemand steuert fremde Figuren', () => {
  const L = new Labor({ cfg: { fuellen: 4 } }), c = L.gast(); L.bis(() => c.ids[0] >= 0); L.lauf(20); const m = L.h.match, z = wuerfel(77), wirf = (von, o) => L.h.link.beiPaket(von, o), vorher = JSON.stringify(m.cfg);
  const muell = [null, 1, 'x', [], {}, { v: PROTO }, { v: PROTO, u: 5, c: 'abc' }, { v: PROTO, u: 'x'.repeat(5000), c: 'abc' }, { v: PROTO, u: 'boesewicht', c: '<b>' }, { v: 99, u: 'boesewicht', c: 'boese1' }];
  for (const o of muell) wirf('k9', o); assert.equal(L.h.netz.leute.size, 1);
  const gut = { v: PROTO, u: 'boesewicht', c: 'boese1', k: [0, 0, 0], pn: 1, pl: [[0, 'A'.repeat(500) + '\u202e<img src=x>', 999, -7]] }; wirf('k9', gut); const b = m.spieler.find(p => p.uid === 'boesewicht'); assert.ok(b && b.name.length <= 14 && b.farbe >= 0 && b.farbe < FARBEN.length && b.hut === 0); const kopf = { v: PROTO, u: 'boesewicht', c: 'boese1' };
  wirf('k9', { ...kopf, q: [[1, 'cfg', 0, { siege: 9 }], [2, 'start', 0], [3, 'raus', 0, 0], [4, 'constructor', 0], [5, '__proto__', 0], [6, 'profil', 0, null], [7, 'team', 0, 9], [8, 'spruch', 0, 1e9], [9, 'profil', c.ids[0], { name: 'gekapert' }], [10, 'bereit', 7, true]] });
  assert.equal(JSON.stringify(m.cfg), vorher); assert.equal(m.phase, 'lobby'); assert.ok(m.spieler.every(p => p.name !== 'gekapert')); assert.equal(m.spieler.length, 4);
  wirf('k9', { ...kopf, u: c.uid }); assert.equal(L.h.netz.leute.get('k9').uid, 'boesewicht', 'eine Leitung bleibt bei ihrer Kennung');
  L.unverwundbar(); L.h.befehl('start'); L.bis(() => m.phase === 'spiel'); const ort = L.figur(c.ids[0]), x = ort.x, y = ort.y;
  const werte = [NaN, Infinity, -1, 1e12, 'x', null, [], {}, [[1, 1e9]], [[1, -5]], [[99, 1]], [[25, 7]], Array(9999).fill(1), [Array(9999).fill(1)], [[1, 2, 3]], true];
  for (let i = 0; i < 3000; i++) { const o = { ...kopf }; for (const k of ['k', 'n', 'i', 'q', 'pl', 'pn', 't', 'g', 'w']) if (z() < 0.4) o[k] = werte[z.zahl(werte.length)]; if (o.w === 1) delete o.w; wirf('k9', o); if (i % 20 === 0) L.schritt({ 0: [STEH] }); }
  L.lauf(200, { 0: [STEH] }); assert.equal(m.phase, 'spiel'); assert.ok(Math.abs(ort.x - x) + Math.abs(ort.y - y) < 1e-9, 'fremde Figur hat sich bewegt'); assert.ok(L.sim.zustand.spieler.every(p => Number.isFinite(p.x) && Number.isFinite(p.y))); assert.equal(c.fehler, '');
  /* und andersherum: kaputtes vom Gastgeber */
  for (let i = 0; i < 2000; i++) { const o = { v: PROTO, h: 1, s: 1e6 + i, p: [2, 0, 0], a: [], d: 2 }; for (const k of ['p', 'a', 'z', 'b', 'l', 'e', 'x', 'bv', 'lv', 'f', 's']) if (z() < 0.3) o[k] = werte[z.zahl(werte.length)]; if (o.s === 1e12) delete o.s; c.link.beiPaket('h', o); c.tick(1 / 60, []); c.bild(); void c.lobby; }
});

test('fremde Fensterkennung: wer rausgeworfen, abgewiesen oder dabei ist, trifft damit keinen anderen', () => {
  const L = new Labor(), wirf = (c, mehr = {}, u = 'boesewicht') => { L.h.link.beiPaket('k' + u, { v: PROTO, u, c, k: [-1, -1, -1], ...mehr }); L.lauf(3); }, platz = { pn: 1, pl: [[0, 'X', -1, 0]] };
  wirf('boese1', platz); const c = L.gast(); L.bis(() => c.ids[0] >= 0); const id = c.ids[0], x = L.h.match.spieler.find(p => p.uid === 'boesewicht').id; wirf(c.c, platz); L.lauf(10); assert.equal(c.ids[0], id);
  wirf('boese2'); wirf(c.c); assert.equal(c.fehler, '', 'nicht doppelt'); L.h.befehl('raus', x); wirf(c.c); assert.equal(c.fehler, '', 'nicht rausgeworfen');
  const g = Array.from({ length: 6 }, (_, i) => L.gast([{ name: 'V' + i }])); L.bis(() => g.every(q => q.ids[0] >= 0)); wirf(c.c, platz, 'nochsoeiner'); L.lauf(10); assert.equal(c.fehler, '', 'nicht voll'); assert.equal(c.ids[0], id);
});

test('klare Texte: andere Version, Gastgeber zu, Gastgeber weg, rausgeworfen, doppeltes Fenster', () => {
  const neu = () => { const L = new Labor({ weg: zittern(10, 5) }), c = L.gast([{ name: 'Gast' }], { uid: 'gleichekennung' }); L.bis(() => c.ids[0] >= 0); return [L, c]; };
  let [L, c] = neu(); c.link.beiPaket('h', { v: PROTO + 1, h: 1 }); assert.match(c.fehler, /andere Version/);
  [L, c] = neu(); L.h.schliessen(); L.lauf(30); assert.match(c.fehler, /geschlossen/);
  [L, c] = neu(); L.verlust = 1; L.lauf(60 * 5); assert.match(c.hinweis, /Verbinde neu/); assert.equal(c.fehler, ''); L.lauf(60 * 60); assert.match(c.fehler, /Gastgeber ist weg/);
  [L, c] = neu(); L.h.befehl('raus', c.ids[0]); L.lauf(30); assert.match(c.fehler, /geworfen/); const d = L.gast([{ name: 'Gast' }], { uid: 'gleichekennung' }); L.lauf(30); assert.match(d.fehler, /geworfen/);
  [L, c] = neu(); const e = L.gast([{ name: 'Gast' }], { uid: 'gleichekennung' }); L.lauf(60); assert.equal(e.fehler, ''); assert.match(c.fehler, /anderen Fenster/); assert.equal(L.h.lobby.spieler.filter(p => p.ki < 0).length, 2);
});

test('Pause durch den Gastgeber, Profil und Sprüche von Mitspielern', () => {
  const L = new Labor({ weg: zittern(30, 20), verlust: 0.1 }), c = L.gast(); L.bis(() => c.ids[0] >= 0); c.befehl('profil', 0, { name: 'Neu' }); c.befehl('profil', 0, { name: 'Neuer', hut: 5 }); L.lauf(2); c.befehl('profil', 0, { name: 'Neuester', farbe: 6 }); c.befehl('bereit', 0, true); L.lauf(80);
  const p = L.h.match.finde(c.ids[0]); assert.deepEqual([p.name, p.hut, p.farbe, p.bereit], ['Neuester', 5, 6, true]); assert.equal(c.plaetze[0].name, 'Neuester'); L.h.befehl('start'); L.unverwundbar(); L.bis(() => c.lobby.phase === 'spiel'); L.lauf(60, { 0: [{ r: 2 }] }); L.h.befehl('pause', true); L.lauf(40, { 0: [{ r: 3 }] }); assert.ok(c.lobby.pause); const t = L.sim.zustand.tick, vor = JSON.stringify(c.bild().spieler.map(q => [q.x, q.y])); L.lauf(60, { 0: [{ r: 3, b: true }] }); assert.equal(L.sim.zustand.tick, t); assert.equal(JSON.stringify(c.bild().spieler.map(q => [q.x, q.y])), vor);
  L.h.befehl('pause', false); L.lauf(60, { 0: [STEH] }); assert.ok(L.sim.zustand.tick > t); c.befehl('spruch', 0, 2); L.lauf(40); assert.deepEqual(L.hEv.filter(e => e[0] === 'spruch'), [['spruch', c.ids[0], 2]]); assert.equal(c.ev.filter(e => e[0] === 'spruch').length, 1);
});

/* ---------------- Reise ---------------- */
const RUHIG = { modus: 'reise', staerke: 0 }, HANDY = { weg: zittern(30, 25), verlust: 0.05 };
function reiseLabor(gaeste, cfg = {}, o = {}) { const L = new Labor({ ...o, cfg: { ...RUHIG, ...cfg } }), c = Array.from({ length: gaeste }, (_, i) => L.gast([{ name: 'Gast ' + i, farbe: i + 1 }])); L.bis(() => c.every(g => g.ids[0] >= 0 && g.lobby.cfg.modus === 'reise')); return [L, ...c]; }
const losgehen = L => { L.h.befehl('weiter'); L.bis(() => L.h.lobby.phase === 'spiel' && L.gaeste.every(g => g.fehler || g.lobby.phase === 'spiel')); };
const wieHost = (L, c) => { assert.deepEqual(c.lobby.reise, L.h.lobby.reise); assert.deepEqual([c.lobby.phase, c.lobby.welt, c.lobby.runde], [L.h.lobby.phase, L.h.lobby.welt, L.h.lobby.runde]); };
const WFELDER = ['id', 'art', 'typ', 'r', 'hp', 'max', 'tat', 'uhr', 'gross', 'immun', 'besitzer'];
/* Endgegner, 12 Viecher, Geschosse, Marken und 40 Zonen mit allen Feldern */
function vollerZustand(L) {
  const s = L.sim, z = s.zustand, R = s.reise, u = wuerfel(3); z.wesen = z.wesen.filter(q => q.art === 'boss'); Object.assign(z.wesen[0], { x: 7.5, y: 4.5, gross: 2, hp: 77, max: 200, tat: 11, uhr: 7999, immun: 96, r: 4 });
  for (let i = 0; i < 12; i++) R.wesen({ typ: i % 3, x: i + u(), y: i % 9, r: i % 5, hp: 1 + i % 3, max: 3, tat: i % 6, uhr: i * 91, immun: i % 2 ? 40 : 0 }); for (let i = 0; i < 4; i++) R.geschoss({ typ: i, x: 2.25 + i, y: 3.5, vx: 4.5 - i * 3, vy: -7.25 }); R.wesen({ art: 'marke', x: 3, y: 4, besitzer: 0 }); R.wesen({ art: 'marke', x: 5, y: 4, besitzer: 3 }); z.wesen.push({ id: 1, art: 'sauger', x: 6.4, y: 2, r: 2, voll: 3, kaputt: 120 });
  z.zonen = Array.from({ length: 40 }, (_, i) => ({ i: i * 2, art: i % 2, warn: i < 20 ? 70 : 0, heiss: 24 })); z.dinge = [{ i: 5, art: DING.brief }, { i: 7, art: DING.porto }]; Object.assign(z.reise, { da: 123, soll: 200, porto: 9, offen: 1, ausgang: 40 }); return z;
}
test('Reise: alle neuen Felder überstehen die Rundreise, ein volles Paket bleibt unter 3 KB', () => {
  const [L, a, b, c] = reiseLabor(3, { etappe: 3 }); L.h.befehl('start'); losgehen(L); const z = vollerZustand(L), s = packeZustand(z), n = lesZustand(s, lesTafel(JSON.parse(JSON.stringify(packeTafel(z, 1)))));
  assert.deepEqual(n.reise, z.reise); assert.deepEqual(n.dinge, z.dinge); const nachI = l => [...l].sort((p, q) => p.i - q.i); assert.deepEqual(nachI(n.zonen), nachI(z.zonen)); assert.equal(n.wesen.length, z.wesen.length); assert.equal(n.rest, z.rest);
  z.wesen.forEach((q, i) => { const w = n.wesen[i]; if (q.art !== 'sauger') for (const f of WFELDER) assert.equal(w[f], q[f], q.art + '.' + f); for (const f of ['voll', 'kaputt']) assert.equal(w[f], q[f]); for (const f of ['x', 'y']) { assert.ok(Math.abs(w[f] - q[f]) < 1e-4); if (Number.isInteger(q[f] * 2)) assert.equal(w[f], q[f], 'halbe Felder exakt'); } if (q.vx || q.vy) assert.ok(Math.abs(w.vx - q.vx) + Math.abs(w.vy - q.vy) < 0.02); });
  for (const [x, y] of [[-4.5, 3], [0.5, -6], [22.5, 14.5]]) { z.wesen[0].x = x; z.wesen[0].y = y; const w = lesZustand(packeZustand(z), lesTafel(JSON.parse(JSON.stringify(packeTafel(z, 1))))).wesen[0]; assert.deepEqual([w.x, w.y], [x, y]); }
  L.sim.schritt = () => { z.tick++; }; L.lauf(20); L.groesstes = 0; L.lauf(40); console.log(`  Reise, volle Arena: Zustand ${s.length} B, ganzes Paket ${L.groesstes} B`); assert.ok(L.groesstes > s.length && L.groesstes < 3000, 'Paket ' + L.groesstes);
  for (const g of [a, b, c]) { const w = g.bild(); assert.equal(w.wesen.length, z.wesen.length); assert.deepEqual(w.reise, z.reise); for (const k of Object.keys(L.h.bild())) assert.ok(k in w, 'fehlt beim Mitspieler: ' + k); }
  L.h.befehl('abbruch'); L.bis(() => a.lobby.phase === 'lobby'); L.h.befehl('cfg', { modus: 'alle' }); L.h.befehl('start'); L.bis(() => a.lobby.phase === 'spiel' && a.bild()); assert.deepEqual([a.bild().reise, a.bild().zonen, a.lobby.reise], [null, [], null]);
});
for (const n of [0, 1, 2, 3]) test(`Reise mit ${n + 1} Geräten: verlieren, wiederholen, Kapitelende, Finale`, () => {
  const [L, ...c] = reiseLabor(n, { etappe: 30, siegel: '321' }, HANDY), alle = f => { L.lauf(50); for (const g of c) { wieHost(L, g); f?.(g); } }, f = c.map((_, i) => fahrer(i + 1, 0)); for (const g of c) assert.equal(g.lobby.cfg.siegel, '321');
  assert.equal(L.h.befehl('start'), true); alle(g => { assert.equal(g.lobby.reise.blatt, 'vorher'); assert.equal(g.bild(), null); }); L.h.befehl('pause', true); assert.equal(L.h.lobby.pause, false); assert.equal(L.h.bild(), null); losgehen(L); L.unverwundbar();
  const beide = () => Object.fromEntries(c.map((_, i) => [i, [f[i]()]])), ruhe = Object.fromEntries(c.map((_, i) => [i, [STEH]])), genau = () => { L.lauf(150, beide); L.lauf(90, ruhe); for (const g of c) { const w = L.figur(g.ids[0]), p = g.bild().spieler.find(q => q.id === w.id); assert.ok(Math.abs(w.x - p.x) + Math.abs(w.y - p.y) < 1e-4, 'Vorhersage nach der Karte'); assert.ok(!L.h.lobby.reise.blatt); } };
  L.sim.reise._ziel = () => {}; genau(); L.sim.entscheide(false); L.bis(() => L.h.lobby.phase === 'post'); alle(g => { assert.equal(g.lobby.reise.blatt, 'verloren'); assert.equal(g.bild(), null); });
  losgehen(L); L.sim.reise._ziel = () => {}; genau(); alle(g => { assert.equal(g.lobby.reise.versuche, 2); assert.equal(g.bild().reise.nr, 30); }); L.sim.entscheide(true); L.bis(() => L.h.lobby.phase === 'post'); alle(g => { assert.deepEqual([g.lobby.reise.nr, g.lobby.reise.blatt, g.lobby.reise.siegel], [31, 'vorher', 3]); });
  losgehen(L); L.lauf(60, beide); L.sim.entscheide(true); L.bis(() => L.h.lobby.phase === 'post'); alle(g => { assert.equal(g.lobby.reise.blatt, 'ende'); assert.ok(g.lobby.preise.length >= 3); }); L.h.befehl('weiter'); alle(g => { assert.equal(g.lobby.phase, 'sieger'); assert.equal(g.lobby.letzteSieger.length, n + 1); assert.deepEqual(g.lobby.preise, L.h.lobby.preise); assert.equal(g.bild(), null); });
  const nur = l => l.filter(e => e[0] !== 'bombe'), ab = l => l.slice(l.findIndex(e => e[0] === 'zaehl')); L.verlust = 0; L.lauf(40); for (const g of c) assert.deepEqual(ab(nur(g.ev)), ab(nur(L.hEv)).map(rund), 'Ereignisse vollständig und in Reihenfolge');
  L.h.befehl('weiter'); alle(g => { assert.equal(g.lobby.phase, 'lobby'); assert.equal(g.lobby.reise, null); });
});
test('Reise: zwei Mitspieler, 5 % Verlust, ein Endgegner: nichts springt, nichts verschmiert, Uhren laufen mit', () => {
  const [L, a, b] = reiseLabor(2, { etappe: 3 }, { ...HANDY, saat: 12 }); L.h.befehl('start'); losgehen(L); L.unverwundbar(); const s = L.sim, z = s.zustand, R = s.reise, u = wuerfel(8), f = [fahrer(1), fahrer(2)], spur = new Map(), vor = new Map(), key = q => q.art + q.id, ab = (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]);
  const boss = R.boss; boss.hp = boss.max = 60; const v = R.viech(0, 0, 0, 1); let n = 0, weit = 0, ruck = 0, springt = 0, ges = 0, uhrFest = 0, heissFalsch = 0, zonen = 0, zoneSteht = 0;
  for (let t = 0; t < 2400; t++) {
    if (t % 90 === 0) R.geschoss({ typ: 1, x: 0, y: 1 + u.zahl(6), vx: 3 + u() * 5, vy: u() * 2, durch: true, leben: 150 }); if (t % 200 === 150) { const i = R.platz(3); v.x = v.zx = i % z.w; v.y = v.zy = (i / z.w) | 0; v.tat = TAT.NORMAL; } if (t % 160 === 40) R.zone(R.umkreis(3, 3, 1), { art: 1, warn: 50, heiss: 25 });
    if (v.hp <= 0 || !z.wesen.includes(v)) { v.hp = 1; v.tat = TAT.NORMAL; if (!z.wesen.includes(v)) z.wesen.push(v); } boss.hp = 60; L.schritt({ 0: [f[0]()], 1: [f[1]()] }); assert.equal(L.h.lobby.phase, 'spiel');
    for (const q of z.wesen) { let l = spur.get(key(q)); if (!l) spur.set(key(q), l = []); l.push([q.x, q.y, L.h.match.schrittNr]); if (l.length > 60) l.shift(); } const heiss = new Set(z.zonen.filter(q => !q.warn).map(q => q.i)); (L.heiss ||= []).push(heiss); if (L.heiss.length > 30) L.heiss.shift();
    for (const g of [a, b]) { const w = g.bild(); for (const q of w.wesen) {
      const k = key(q), l = spur.get(k); if (!l || q.art === 'marke') continue; n++; const lebt = z.wesen.some(o => key(o) === k); if (lebt) weit = Math.max(weit, Math.min(...l.map(o => ab(o, [q.x, q.y]))));
      const m = vor.get(g.uid + k); if (m && m[3] === t - 1) { const d = ab(m, [q.x, q.y]), H = Math.max(0, ...l.slice(1).map((o, i) => ab(o, l[i]))); if (d > Math.max(H * 3, 0.12) + 0.03) { ruck++; springt = Math.max(springt, d); } if (q.art !== 'geschoss' && m[2] === q.uhr && q.tat !== TAT.KOMMT && ++m[4] > 12) uhrFest++; vor.set(g.uid + k, [q.x, q.y, q.uhr, t, m[2] === q.uhr ? m[4] : 0]); } else vor.set(g.uid + k, [q.x, q.y, q.uhr, t, 0]); if (q.art === 'geschoss') ges++;
    } for (const q of w.zonen) { if (!q.warn && !L.heiss.some(h => h.has(q.i))) heissFalsch++; const m = vor.get(g.uid + 'z' + q.i); if (m && m[1] === t - 1) { zonen++; if (m[0] === q.warn + q.heiss) zoneSteht++; } vor.set(g.uid + 'z' + q.i, [q.warn + q.heiss, t]); } }
  }
  console.log(`  Endgegner über schlechte Leitung: ${n} Wesenbilder, größte Abweichung von der wahren Spur ${weit.toFixed(3)}, Rucke ${ruck} (bis ${springt.toFixed(2)}), Geschossbilder ${ges}`); assert.ok(ges > 500); assert.ok(weit < 0.35, 'neben der Spur: ' + weit); assert.ok(ruck <= n * 0.002, 'Rucke: ' + ruck); assert.equal(uhrFest, 0); assert.ok(zonen > 5000 && zoneSteht < zonen * 0.02, `Zonenuhr steht ${zoneSteht} von ${zonen}`); assert.equal(heissFalsch, 0, 'Zone heiß, die es nie war');
  L.vor = null; L.verlust = 0; L.h.befehl('pause', true); L.lauf(60); const wahr = [...z.zonen]; for (const g of [a, b]) { const w = g.bild(); assert.deepEqual(w.zonen.length, wahr.length); assert.equal(w.wesen.length, z.wesen.length); w.wesen.forEach((q, i) => { assert.ok(ab([q.x, q.y], [z.wesen[i].x, z.wesen[i].y]) < 1e-3); for (const k of WFELDER) assert.equal(q[k], z.wesen[i][k], k); }); assert.deepEqual([...w.feld], [...z.feld]); }
});
test('Reise: umfallen, spuken, zurückgeholt werden, Neuanfang: nie eine Figur zwischen den Orten', () => {
  const [L, a, b] = reiseLabor(2, { etappe: 3, begleiter: 0 }, { ...HANDY, saat: 4 }); L.h.befehl('start'); losgehen(L); const s = L.sim, z = s.zustand, ids = [L.h.ids[0], a.ids[0], b.ids[0]], F = ids.map(id => L.figur(id)), schon = () => { for (const p of z.spieler) p.schutz = 200; }; s.reise._wesenSchritt = () => {}; L.vor = schon; for (let i = 0; i < z.feld.length; i++) if (z.feld[i] === FELD.WEICH) s.setzeFeld(i, FELD.LEER); L.lauf(40);
  const rand = p => Math.min(p.x + 1, z.w - p.x, p.y + 1, z.h - p.y) < 0.2, pruef = () => { for (const g of [a, b, L.h]) for (const p of g.bild().spieler) { if (p.geist) assert.ok(rand(p), `Geist im Feld: ${p.x},${p.y}`); else assert.ok(p.x >= 0 && p.y >= 0 && p.x <= z.w - 1 && p.y <= z.h - 1, `Lebender am Rand: ${p.x},${p.y}`); } };
  const lauf = (n, ein) => { for (let i = 0; i < n; i++) { L.schritt(ein); pruef(); } };
  for (let k = 0; k < 6; k++) {
    const r = 1 + k % 4, ecken = [[0, 0], [z.w - 1, 0], [z.w - 1, z.h - 1], [0, z.h - 1]].filter(([x, y]) => Math.abs(F[1].x - x) + Math.abs(F[1].y - y) > 2); [F[0].x, F[0].y] = ecken[0]; [F[2].x, F[2].y] = ecken[1]; s.toete(F[1], -2); lauf(150, { 0: [{ r }], 1: [STEH] }); lauf(40, { 0: [STEH], 1: [STEH] }); assert.ok(F[1].geist); for (const g of [a, b]) { const p = g.bild().spieler.find(q => q.id === ids[1]); assert.ok(Math.abs(p.x - F[1].x) + Math.abs(p.y - F[1].y) < 1e-3, 'Geist steht woanders'); } assert.ok(a.bild().spieler.find(p => p.id === ids[1]).geist && b.bild().spieler.find(p => p.id === ids[1]).geist); const m = z.wesen.find(q => q.art === 'marke' && q.besitzer === ids[1]); assert.equal(b.bild().wesen.filter(q => q.art === 'marke').length, 1);
    F[2].x = m.x; F[2].y = m.y; lauf(60, { 0: [{ r }], 1: [STEH] }); assert.ok(F[1].lebt); lauf(60, { 0: [STEH], 1: [STEH] }); for (const g of [a, b]) { const p = g.bild().spieler.find(q => q.id === ids[1]); assert.ok(p.lebt && Math.abs(p.x - F[1].x) + Math.abs(p.y - F[1].y) < 1e-3); }
  }
  assert.equal(L.h.match.statistik[ids[2]].geholt, 6); const porto = z.reise.porto; for (const p of F) s.toete(p, -3); lauf(40, { 0: [{ r: 2 }], 1: [{ r: 4 }] }); lauf(200, { 0: [STEH], 1: [STEH] }); assert.equal(z.reise.porto, porto - 1); assert.equal(a.bild().reise.porto, porto - 1); assert.ok(F.every(p => p.lebt)); for (const g of [a, b]) for (const p of F) { const q = g.bild().spieler.find(o => o.id === p.id); assert.ok(Math.abs(p.x - q.x) + Math.abs(p.y - q.y) < 1e-3); }
});
test('Reise übers Netz: Ausfall, Rückkehr auf der Karte, Nachzügler, voller Wagen', () => {
  const [L, a] = reiseLabor(1, { etappe: 0, begleiter: 1 }, { weg: zittern(20, 10) }); L.h.befehl('start'); losgehen(L); L.unverwundbar(); L.sim.reise._ziel = () => {}; assert.equal(L.sim.zustand.spieler.length, 3); const id = a.ids[0];
  L.kappe(a.link); L.lauf(10); assert.equal(L.figur(id).ki, 1); L.gaeste = []; const b = L.gast([{ name: 'Neu' }]); L.bis(() => b.ids[0] >= 0); assert.equal(L.figur(b.ids[0]).ki, -1, 'Begleiter übernommen'); const c = L.gast([{ name: 'Später' }]); L.bis(() => c.ids[0] >= 0 && c.bild()); assert.ok(c.lobby.spieler.find(p => p.id === c.ids[0]).wartet); assert.ok(!c.bild().spieler.some(p => p.id === c.ids[0])); L.lauf(30, { 2: [{ r: 2, b: true }] });
  const e = L.gast([{ name: 'Fünfte' }]); L.lauf(60); assert.match(e.fehler, /zu viert unterwegs/); L.gaeste = [b, c]; L.sim.entscheide(false); L.bis(() => L.h.lobby.phase === 'post'); const a2 = L.gast([{ name: 'Gast 0' }], { uid: a.uid }); L.bis(() => a2.ids[0] >= 0); assert.equal(a2.ids[0], id); L.lauf(30); wieHost(L, a2); losgehen(L); assert.equal(L.sim.zustand.spieler.length, 4); assert.ok(L.sim.zustand.spieler.every(p => p.ki === -1)); assert.ok(c.bild().spieler.some(p => p.id === c.ids[0]));
  const M = reiseLabor(4)[0]; assert.equal(M.h.befehl('start'), false); assert.equal(M.h.lobby.phase, 'lobby'); M.lauf(20); assert.ok(M.gaeste.every(g => g.lobby.phase === 'lobby' && !g.fehler));
  const K = reiseLabor(0, { begleiter: 3 })[0]; assert.equal(K.h.lobby.spieler.length, 4); K.h.befehl('raus', K.h.lobby.spieler.find(p => !p.uid).id); assert.deepEqual([K.h.lobby.spieler.length, K.h.lobby.cfg.begleiter], [3, 2]);
  const neu = { modus: 'reise', etappe: 7, begleiter: 1, staerke: 2 }, H = new Labor({ cfg: { fuellen: 4 } }), g = H.gast(), teil = (l, o) => Object.fromEntries(Object.keys(o).map(k => [k, l.cfg[k]])); H.bis(() => g.ids[0] >= 0); H.h.befehl('cfg', neu); assert.deepEqual(teil(H.h.lobby, neu), neu); assert.equal(H.h.lobby.spieler.length, 3); H.lauf(20); assert.deepEqual(teil(g.lobby, neu), neu);
  H.h.befehl('start'); losgehen(H); H.h.befehl('cfg', { siegel: '1230' }); H.lauf(20); assert.equal(g.lobby.cfg.siegel, '1230'); H.h.befehl('abbruch'); const alt = { modus: 'alle', fuellen: 6, staerke: 0 }; H.h.befehl('cfg', alt); assert.deepEqual(teil(H.h.lobby, alt), alt); assert.equal(H.h.lobby.spieler.length, 6); assert.ok(H.h.lobby.spieler.every(p => p.ki <= 0));
});
test('Reise: zerhackte Zustände stürzen nicht ab', () => {
  const [L, a] = reiseLabor(1, { etappe: 3 }); L.h.befehl('start'); losgehen(L); const z = vollerZustand(L), gut = packeZustand(z), t = lesTafel(JSON.parse(JSON.stringify(packeTafel(z, 1)))), u = wuerfel(5); let ok = 0;
  for (let i = 0; i < 1500; i++) {
    let s = gut; const k = 1 + u.zahl(3); for (let j = 0; j < k; j++) { const p = u.zahl(s.length); s = u() < 0.2 ? s.slice(0, p) : s.slice(0, p) + String.fromCharCode(35 + u.zahl(90)) + s.slice(p + 1); }
    try { const n = lesZustand(s, t); ok++; for (const q of n.zonen) assert.ok(q.i < z.w * z.h); for (const q of n.wesen) assert.ok(Number.isFinite(q.x + q.y + q.uhr) && typeof q.art === 'string'); assert.ok(!n.reise || n.reise.ausgang < z.w * z.h); } catch (e) { assert.ok(!(e instanceof assert.AssertionError), e.message); }
    if (i % 5 === 0) { a.link.beiPaket('h', { v: PROTO, h: 1, s: 1e6 + i, p: [2, 0, 0], a: [], d: 2, lv: 1e6 + i, bv: a._tafelVer, z: s, l: [{}, [], 1, 'teich', null, {}, [], [], 0, [null, 5, 'x', {}, { nr: 1e9, blatt: 'quatsch', siegel: -4, versuche: 'x' }][i % 25 / 5]] }); a.tick(1 / 60, [STEH]); a.bild(); const r = a.lobby.reise; assert.ok(r === null || (r.nr >= 0 && r.nr < 32 && r.blatt === null && r.siegel === 0)); }
  }
  assert.ok(ok > 100, 'nur ' + ok + ' lesbar');
});

test('Kleinkram: Raumcode, Lauflängen', () => {
  for (let i = 0; i < 200; i++) assert.match(neuerCode(), /^[BCDFGHJKLMNPRSTVWXZ]{4}$/); assert.equal(saubererCode(' ab-cd 9'), 'ABCD'); const l = [0, 0, 0, 2, 2, 10, 2, 16, 16, 0]; assert.deepEqual(lesLauf(packeLauf(l), 99), l); assert.equal(lesLauf([0, 500], 240), null);
});

test('echter Server: zwei WebSocket-Mitspieler, Belegt, falscher Code, Wiederverbinden', { skip: typeof WebSocket === 'undefined' && 'braucht Node 22', timeout: 60000 }, async () => {
  const port = 21000 + (process.pid % 9000), srv = spawn(process.execPath, [fileURLToPath(new URL('../server/local.mjs', import.meta.url))], { env: { ...process.env, PORT: port }, stdio: ['ignore', 'pipe', 'inherit'] }); await new Promise(r => srv.stdout.once('data', r));
  globalThis.location = { protocol: 'http:', host: `localhost:${port}`, hostname: 'localhost', origin: `http://localhost:${port}` }; const alle = []; let takt;
  try {
    const da = await fetch(location.origin + '/ws/da').then(r => r.json()); assert.equal(da.tohuwabumm, 1); assert.ok(Array.isArray(da.lan)); assert.equal((await fetch(location.origin + '/js/netz.js')).status, 200); for (const p of ['/..%2fpackage.json', '/%2e%2e/package.json', '/nix']) assert.notEqual((await fetch(location.origin + p)).status, 200, p);
    const h = await gastgeben({ plaetze: [{ name: 'Wirtin', farbe: 0 }], cfg: { fuellen: 0, zeit: 600 }, online: true }); alle.push(h); assert.match(h.code, /^[A-Z]{4}$/); const ein = new Map(); let vor = performance.now(); takt = setInterval(() => { const n = performance.now(), dt = (n - vor) / 1000; vor = n; for (const s of alle) { s.tick(dt, ein.get(s) || [STEH]); s.bild(); } }, 16);
    await assert.rejects(SocketLink.auf(h.code, { gastgeber: true, geheim: 'jemandanders' }), e => e.art === 'belegt'); await assert.rejects(beitreten('ZZZZ', { plaetze: [{ name: 'X' }] }), /gibt es gerade nicht/); await assert.rejects(beitreten('Z'), /vier Buchstaben/);
    const a = await beitreten(h.code, { plaetze: [{ name: 'Anton', farbe: 1 }] }), b = await beitreten(h.code.toLowerCase(), { plaetze: [{ name: 'Berta', farbe: 2 }] }); alle.push(a, b); const warte = async (f, ms = 8000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) assert.fail('dauert zu lange: ' + f); await new Promise(r => setTimeout(r, 20)); } };
    await warte(() => a.lobby.spieler.length === 3 && b.lobby.spieler.length === 3); h.befehl('start'); await warte(() => a.lobby.phase === 'spiel' && b.lobby.phase === 'spiel'); const zu = r => [{ r, b: false, a: false }];
    ein.set(a, zu(2)); ein.set(b, zu(4)); await new Promise(r => setTimeout(r, 700)); ein.set(a, zu(3)); ein.set(b, zu(1)); await new Promise(r => setTimeout(r, 500)); ein.set(a, [{ r: 0, b: true, a: false }]); await new Promise(r => setTimeout(r, 20)); ein.set(a, zu(0)); ein.set(b, zu(0));
    await new Promise(r => setTimeout(r, 500)); const ort = (s, id) => s.bild().spieler.find(p => p.id === id); for (const s of [a, b]) for (const id of [...a.ids, ...b.ids]) { const w = h.match.sim.zustand.spieler.find(p => p.id === id), p = ort(s, id); assert.ok(Math.abs(w.x - p.x) + Math.abs(w.y - p.y) < 1e-3, `${w.x},${w.y} gegen ${p.x},${p.y}`); } assert.equal(b.bild().bomben.length, 1, 'die Bombe von Anton sieht auch Berta');
    a.link.ws.close(); await warte(() => h.match.finde(a.ids[0]).verbunden === false); await warte(() => h.match.finde(a.ids[0]).verbunden === true); h.link.ws.close(); await new Promise(r => setTimeout(r, 1200)); await warte(() => b.hinweis === ''); assert.equal(b.fehler, ''); assert.equal(a.fehler, '');
    h.schliessen(); await warte(() => a.fehler && b.fehler); assert.match(a.fehler, /geschlossen/);
  } finally { clearInterval(takt); for (const s of alle) s.schliessen(); srv.kill(); delete globalThis.location; }
});
