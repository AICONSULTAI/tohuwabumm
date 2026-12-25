/* Reise: Kern der Etappen. Endgegner im Einzelnen prüfen die Tests ihrer Kapitel. */
import test from 'node:test'; import assert from 'node:assert/strict';
import { Sim } from '../docs/js/sim.js'; import { CFG, DING, FELD, TAT, arenaFuer, sek, wuerfel } from '../docs/js/konfig.js'; import { ETAPPEN, KAPITEL, EPILOG, ZIELE } from '../docs/js/reise/etappen.js'; import { WELTIDS } from '../docs/js/welten.js';

const etappe = (ziel, mehr = {}) => ({ ...ETAPPEN[0], ziel, soll: 3, viecher: [0, 0, 0], nachschub: null, eigenheit: false, regel: null, start: { bomben: 1, weite: 2, tempo: 1 }, ...mehr });
function baue(E, n = 1, cfg = {}) {
  const { w, h } = arenaFuer(n <= 2 ? 4 : 8), spieler = Array.from({ length: n }, (_, i) => ({ id: i, name: 'P' + i, farbe: i, hut: 0, team: 0, ki: -1 }));
  return new Sim({ welt: E.welt, w, h, spieler, saat: cfg.saat ?? 7, regel: E.regel, etappe: E, cfg: { ...CFG, modus: 'reise', zeit: E.zeit || 6000, eigenheiten: E.eigenheit, geister: true, staerke: 1, ...cfg } });
}
const laufe = (s, n, ein = {}) => { const ev = []; for (let k = 0; k < n && !s.vorbei; k++) { s.schritt(ein); ev.push(...s.nimmEreignisse()); } return ev; }, art = (ev, a) => ev.filter(e => e[0] === a);

test('32 Etappen: acht Welten, je drei Aufgaben und ein Endgegner, alles beschriftet', () => {
  assert.equal(ETAPPEN.length, 32); assert.deepEqual(KAPITEL.map(k => k.welt).sort(), [...WELTIDS].sort()); assert.deepEqual(KAPITEL.map(k => k.schnipsel), EPILOG.brief);
  for (const E of ETAPPEN) { assert.ok(E.titel && E.text && ZIELE[E.ziel], 'Etappe ' + E.nr); assert.equal(E.ziel === 'boss', E.stufe === 3); assert.equal(KAPITEL[E.kapitel].viecher.length, 3); }
});
test('Aufbau jeder Etappe: niemand startet neben einem Viech, Aufgabe ist lösbar angelegt', () => {
  for (const E of ETAPPEN) for (const n of [1, 4]) {
    const s = baue(E, n, { saat: 3 + E.nr }), z = s.zustand; assert.ok(z.reise.soll > 0, 'soll ' + E.nr);
    for (const q of z.wesen) if (q.art === 'viech') for (const p of z.spieler) assert.ok(Math.abs(q.x - p.x) + Math.abs(q.y - p.y) >= 2, `Etappe ${E.nr}: Viech am Start`);
    if (E.ziel === 'briefe') { const da = [...s.versteckt].filter(a => a === DING.brief).length; assert.equal(da, z.reise.soll, 'Briefe versteckt ' + E.nr); }
    if (E.ziel === 'ausgang') assert.ok(s.reise._kastenIn >= 0 && z.feld[s.reise._kastenIn] === FELD.WEICH, 'Briefkasten ' + E.nr);
    if (E.ziel === 'boss') assert.equal(z.wesen.filter(q => q.art === 'boss').length, 1);
  }
});
test('Aufräumen: Flamme trifft das Viech, letztes weg heißt geschafft', () => {
  const s = baue(etappe('putz', { viecher: [1, 0, 0] })), q = s.zustand.wesen[0]; laufe(s, sek(1.3)); assert.equal(q.tat, TAT.NORMAL);
  q.hp = q.max = 1; s.legeBombe(null, { x: Math.round(q.x), y: Math.round(q.y), zuender: 1, weite: 1 }); const ev = laufe(s, sek(5)); assert.equal(art(ev, 'viechtot').length, 1); assert.ok(s.vorbei && s.geschafft); assert.deepEqual(s.sieger, [0]);
});
test('Briefe: brennen nicht, einsammeln zählt, der letzte beendet die Etappe', () => {
  const s = baue(etappe('briefe')), z = s.zustand, p = z.spieler[0], i = s.versteckt.indexOf(DING.brief); s.setzeFeld(i, FELD.LEER); assert.equal(s.dingAuf(i), DING.brief);
  p.schutz = 9999; s._flamme(i, 0, -1, 0); assert.equal(s.dingAuf(i), DING.brief);
  for (let k = 0; k < z.reise.soll; k++) { const j = z.dinge.find(d => d.art === DING.brief)?.i ?? s.versteckt.indexOf(DING.brief); if (z.feld[j] === FELD.WEICH) s.setzeFeld(j, FELD.LEER); p.x = j % z.w; p.y = (j / z.w) | 0; laufe(s, 1); assert.equal(z.reise.da, k + 1); }
  laufe(s, sek(4)); assert.ok(s.geschafft && s.vorbei);
});
test('Briefkasten: öffnet sich beim Freisprengen, alle Lebenden müssen hin', () => {
  const s = baue(etappe('ausgang'), 2), z = s.zustand, i = s.reise._kastenIn, [a, b] = z.spieler; s._entzuende(i, 0); const ev = laufe(s, sek(1)); assert.equal(art(ev, 'offen').length, 1); assert.equal(z.reise.ausgang, i);
  a.x = i % z.w; a.y = (i / z.w) | 0; laufe(s, 5); assert.ok(!s.entschieden, 'wartet auf den zweiten'); b.x = a.x; b.y = a.y; laufe(s, 5); assert.ok(s.entschieden && s.geschafft);
});
test('Unter dem Briefkasten liegt nie ein Ding', () => {
  for (const E of ETAPPEN) if (E.ziel === 'ausgang') for (let k = 0; k < 40; k++) { const s = baue(E, 1 + k % 4, { saat: k * 31 + 7 }); assert.equal(s.versteckt[s.reise._kastenIn], -1, `Etappe ${E.nr}, Saat ${k * 31 + 7}`); }
});
test('Durchhalten: endet nach der Zeit von selbst, Nachschub kommt', () => {
  const s = baue(etappe('halte', { soll: 6, nachschub: { alle: 2, typ: [0], bis: 3 } })); s.zustand.spieler[0].schutz = 9999; const ev = laufe(s, sek(12)); assert.ok(s.geschafft && s.vorbei); assert.ok(art(ev, 'viechneu').length >= 2);
});
test('Zurückholen: Marke liegt, ein Mitspieler läuft drüber, der andere steht wieder', () => {
  const s = baue(etappe('halte', { soll: 60 }), 2), z = s.zustand, [a, b] = z.spieler, ort = [b.x, b.y]; s.toete(b, -2); const porto = z.reise.porto, m = z.wesen.find(q => q.art === 'marke'); assert.ok(m && m.besitzer === b.id); assert.deepEqual([m.x, m.y], ort);
  laufe(s, sek(1.6)); assert.ok(b.geist, 'spukt inzwischen'); a.x = m.x; a.y = m.y; const ev = laufe(s, 2); assert.ok(b.lebt && !b.geist && b.schutz > 0); assert.equal(art(ev, 'zurueck').length, 1); assert.equal(z.reise.porto, porto); assert.ok(!z.wesen.some(q => q.art === 'marke'));
});
test('Zurückholen: wer im Endgegner fällt, dessen Marke liegt daneben', () => {
  for (const E of ETAPPEN) if (E.ziel === 'boss') { const s = baue(E, 2), z = s.zustand, b = s.reise.boss, p = z.spieler[0]; laufe(s, sek(3)); p.x = Math.round(b.x); p.y = Math.round(b.y); p.schutz = 0; s.toete(p, -3);
    const m = z.wesen.find(q => q.art === 'marke' && q.besitzer === p.id); assert.equal(z.feld[m.y * z.w + m.x], FELD.LEER); assert.ok(Math.max(Math.abs(m.x - b.x), Math.abs(m.y - b.y)) >= b.gross / 2, 'unerreichbar in Etappe ' + E.nr); }
});
test('Alle raus: Porto bringt alle zurück, ohne Porto ist Schluss', () => {
  const s = baue(etappe('halte', { soll: 99 }), 2), z = s.zustand; let porto = z.reise.porto; assert.ok(porto > 0);
  while (porto > 0) { for (const p of z.spieler) s.toete(p, -3); laufe(s, sek(2)); assert.equal(z.reise.porto, --porto); assert.ok(z.spieler.every(p => p.lebt)); }
  for (const p of z.spieler) s.toete(p, -3); laufe(s, sek(4)); assert.ok(s.vorbei && !s.geschafft); assert.deepEqual(s.sieger, []);
});
test('Zonen: erst Ankündigung, dann tödlich, dann vorbei; Berührung mit Viech tötet, ein betäubtes nicht', () => {
  const s = baue(etappe('halte', { soll: 99 })), z = s.zustand, p = z.spieler[0], i = p.y * z.w + p.x; s.reise.zone([i], { warn: 30, heiss: 10 }); laufe(s, 28); assert.ok(p.lebt); const ev = laufe(s, 5); assert.deepEqual(art(ev, 'tod')[0].slice(0, 3), ['tod', 0, -3]); laufe(s, 12); assert.equal(z.zonen.length, 0);
  laufe(s, sek(2)); assert.ok(p.lebt); p.schutz = 0; const q = s.reise.viech(0, p.x, p.y, 20); laufe(s, 5); assert.ok(p.lebt, 'schlüpfend harmlos'); s.reise.betaeube(q, 20); laufe(s, 5); assert.ok(p.lebt, 'betäubt harmlos'); const nach = laufe(s, 40); assert.deepEqual(art(nach, 'tod')[0]?.slice(0, 3), ['tod', 0, -2]);
});
test('Nach dem Sieg passiert niemandem mehr etwas', () => { const s = baue(etappe('halte', { soll: 99 })), p = s.zustand.spieler[0]; s.entscheide(true); assert.equal(s.toete(p), false); assert.equal(s.triff(p), false); laufe(s, sek(4)); assert.ok(s.vorbei && s.geschafft && p.lebt); });
test('Gleiche Saat, gleiche Eingaben: gleiche Etappe', () => {
  const spur = () => { const s = baue(ETAPPEN[6], 3, { saat: 99 }); for (let k = 0; k < 1500; k++) s.schritt({ 0: { r: (k >> 5) % 5, b: k % 90 === 0 }, 1: { r: (k >> 4) % 5, b: k % 130 === 0 }, 2: { r: 0 } }); return JSON.stringify(s.zustand); }; assert.equal(spur(), spur());
});
test('Kein Brief geht verloren, der Briefkasten bleibt frei, egal was die Welt anstellt', () => {
  for (const E of ETAPPEN) if (E.ziel === 'briefe' || E.ziel === 'ausgang') for (const n of [1, 4]) {
    const s = baue(E, n, { saat: 40 + E.nr * 3 + n }), z = s.zustand, w = wuerfel(E.nr * 9 + n), r = new Array(n).fill(0);
    for (let k = 0; k < sek(70) && !s.vorbei; k++) {
      const e = {}; for (let i = 0; i < n; i++) { z.spieler[i].schutz = 60; if (w() < 0.08) r[i] = 1 + w.zahl(4); e[i] = { r: r[i], b: w() < 0.03 }; } s.schritt(e); s.nimmEreignisse();
      if (k % 20) continue; const R = z.reise;
      if (E.ziel === 'briefe') { const offen = z.dinge.filter(d => d.art === DING.brief), zu = [...s.versteckt].filter((a, i) => a === DING.brief && z.feld[i] === FELD.WEICH).length; assert.equal(R.da + offen.length + zu, R.soll, `Etappe ${E.nr}, ${n} Leute, ${(k / 60).toFixed(1)} s`); for (const d of offen) assert.equal(z.feld[d.i], FELD.LEER, 'Brief zugewachsen ' + E.nr); }
      else assert.equal(z.feld[s.reise._kastenIn], R.offen ? FELD.LEER : FELD.WEICH, `Briefkasten ${E.nr}, ${n} Leute`);
    }
  }
});
test('Fällt der Endgegner schon um, verliert niemand mehr', () => {
  for (const E of ETAPPEN) if (E.ziel === 'boss') { const s = baue(E, 2), z = s.zustand, b = z.wesen.find(q => q.art === 'boss'); laufe(s, sek(3)); z.reise.porto = 0; b.hp = 1; b.immun = 0; b.tat = KAPITEL[E.kapitel].boss.wund?.[0] ?? TAT.NORMAL; delete b.harmlos;
    assert.ok(s.reise.verwunde(b, 1, 0), 'getroffen ' + E.nr); assert.equal(b.tat, TAT.STIRBT); for (const p of z.spieler) s.toete(p, -3); laufe(s, sek(14)); assert.ok(s.vorbei && s.geschafft, 'Etappe ' + E.nr); }
});
