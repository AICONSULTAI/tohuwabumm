import test from 'node:test'; import assert from 'node:assert/strict';
import { REGELN, FARBEN, BOTNAMEN, STUFEN, sek, wuerfel } from '../docs/js/konfig.js'; import { WELTIDS } from '../docs/js/welten.js';
import { Match, pruefeCfg, saubererName } from '../docs/js/match.js';

const mensch = (m, name, uid = 'uid-' + name, mehr = {}) => m.neuerSpieler({ uid, platz: 0, name, ...mehr });
/* Runde sofort entscheiden, ohne sie auszuspielen */
function entscheide(m, ids) { m.sim.vorbei = true; m.sim.sieger = ids; m.sim.schritt = () => {}; }
function bis(m, f, max = 60 * 600, ein) { const ev = []; for (let i = 0; i < max; i++) { if (f()) return ev; m.schritt(ein?.(i) || {}); ev.push(...m.nimmEreignisse()); } assert.fail('nicht eingetreten: ' + f); }
const stimmig = m => { const f = m.spieler.map(p => p.farbe), id = m.spieler.map(p => p.id), n = m.spieler.map(p => p.name.toLowerCase()); for (const l of [f, id, n]) assert.equal(new Set(l).size, l.length, 'doppelt: ' + l); assert.ok(f.every(x => x >= 0 && x < FARBEN.length)); assert.ok(m.spieler.length <= 8); };

test('Lobby: Bots füllen auf, machen Platz, jede Farbe und jeder Name nur einmal', () => {
  const m = new Match({ fuellen: 4 }, { saat: 1 }); assert.equal(m.spieler.length, 4); assert.ok(m.spieler.every(p => p.ki === 1 && BOTNAMEN.includes(p.name)));
  const a = mensch(m, 'Nico', 'a', { farbe: 3 }), b = mensch(m, 'Nico', 'b', { farbe: 3 }); assert.equal(m.spieler.length, 4); assert.equal(a.farbe, 3); assert.notEqual(b.farbe, 3); assert.equal(b.name, 'Nico 2'); stimmig(m);
  const bot = m.spieler.find(p => !p.uid); m.profil(a.id, { farbe: bot.farbe }); assert.notEqual(bot.farbe, a.farbe); stimmig(m); m.profil(b.id, { farbe: a.farbe }); stimmig(m);
  for (let i = 0; i < 6; i++) { assert.ok(mensch(m, 'Gast' + i)); stimmig(m); } assert.equal(m.spieler.length, 8); assert.equal(mensch(m, 'Zuviel'), null); m.entferne(a.id); assert.equal(m.spieler.length, 7); m.setzeCfg({ fuellen: 8 }); assert.equal(m.spieler.length, 8); m.setzeCfg({ fuellen: 0 }); assert.equal(m.spieler.length, 7); stimmig(m);
});
test('Einstellungen und Namen werden geprüft', () => {
  assert.deepEqual(pruefeCfg({ siege: 99, zeit: 'x', welt: '__proto__', modus: 'boese', staerke: 7, fremd: 1, geister: 1, arena: 'gross' }), { siege: 9, staerke: 2, geister: true, arena: 'gross' }); assert.deepEqual(pruefeCfg(null), {});
  assert.equal(saubererName('  A\u0000b\u202e  c  '), 'A b c'); assert.equal(Array.from(saubererName('🐸'.repeat(40))).length, 14); assert.equal(saubererName({}), '[object Object'); const m = new Match({ fuellen: 0 }); assert.equal(mensch(m, '\u200b \u3164', 'x').name, 'Namenlos');
});
test('Ablauf: Countdown, Runde, Pause, nächste Runde, Gesamtsieg, Revanche, Lobby', () => {
  const m = new Match({ fuellen: 3, siege: 2 }, { saat: 2 }), a = mensch(m, 'A'), b = mensch(m, 'B'); m.start(); assert.equal(m.phase, 'start'); assert.ok(m.sim.zustand.spieler.length === 3); let ev = bis(m, () => m.phase === 'spiel'); assert.deepEqual(ev, [['zaehl', 3], ['zaehl', 2], ['zaehl', 1], ['los']]); assert.equal(m.sim.zustand.tick, 0);
  entscheide(m, [a.id]); ev = bis(m, () => m.phase === 'rundenende'); assert.deepEqual(ev.at(-1), ['rundenende', [a.id]]); assert.equal(m.punkte[a.id], 1); const r = m.restPhase; assert.equal(r, sek(4)); m.pause = true; for (let i = 0; i < 100; i++) m.schritt({}); assert.equal(m.restPhase, r); m.pause = false;
  bis(m, () => m.phase === 'start'); assert.equal(m.runde, 2); bis(m, () => m.phase === 'spiel'); entscheide(m, []); bis(m, () => m.phase === 'rundenende'); assert.deepEqual(m.letzteSieger, []); m.weiter(); assert.equal(m.runde, 3); bis(m, () => m.phase === 'spiel'); entscheide(m, [a.id]); ev = bis(m, () => m.phase === 'sieger'); assert.deepEqual(ev.at(-1), ['sieger', [a.id]]);
  const p = m.preise(); assert.ok(p.length >= 3 && p.length <= 5); assert.deepEqual(m.preise(), p, 'bleiben gleich'); for (const q of p) assert.ok(m.finde(q.id) && q.titel && q.text); assert.ok(m.start()); assert.equal(m.punkte[a.id], 0); m.abbruch(); assert.equal(m.phase, 'lobby'); assert.equal(m.sim, null); assert.equal(m.start.call(m), true); assert.equal(m.start(), false); void b;
});
for (const modus of ['alle', 'teams', 'menschen']) for (const stufe of Object.keys(STUFEN)) test(`ganze Partie mit Computern: ${modus}, ${stufe}`, () => {
  const m = new Match({ modus, ...STUFEN[stufe], fuellen: 6, siege: 2, zeit: 60, staerke: 2 }, { saat: 11 }), a = mensch(m, 'A'), b = mensch(m, 'B'); m.start(); const z = wuerfel(5), W = [];
  let letzte = null; bis(m, () => { if (m.runde !== letzte && m.phase === 'start') { letzte = m.runde; W.push(m.welt); assert.equal(m.regel === null, stufe !== 'irrsinn'); } return m.phase === 'sieger'; }, 60 * 60 * 60, () => ({ [a.id]: { r: z.zahl(5), b: z() < 0.02 }, [b.id]: { r: z.zahl(5) } }));
  for (let i = 1; i < W.length; i++) assert.notEqual(W[i], W[i - 1]); if (modus === 'alle') { assert.equal(Math.max(...Object.values(m.punkte)), 2); assert.equal(m.letzteSieger.length, 1); assert.ok(m.spieler.every(p => p.team === -1)); } else { assert.deepEqual(Object.keys(m.punkte), ['t0', 't1']); assert.equal(Math.max(m.punkte.t0, m.punkte.t1), 2); const t = m.punkte.t0 === 2 ? 0 : 1; assert.ok(m.letzteSieger.length && m.letzteSieger.every(id => m.finde(id).team === t)); }
  if (modus === 'menschen') assert.ok(m.spieler.every(p => p.team === (p.uid ? 0 : 1))); if (modus === 'teams') assert.equal(m.spieler.filter(p => p.team === 0).length, 3); const s = Object.values(m.statistik); assert.ok(s.some(q => q.bumms > 0) && s.some(q => q.bloecke > 0) && s.some(q => q.gerannt > 5)); assert.ok(m.preise().length >= 3);
});
test('Welten reihum und verrückte Regeln ohne Wiederholung', () => {
  const m = new Match({ welt: 'reihum', verrueckt: 2, siege: 9, fuellen: 2 }, { saat: 4 }); mensch(m, 'A'); m.start(); const W = [], R = []; for (let i = 0; i < 16; i++) { W.push(m.welt); R.push(m.regel); m._neueRunde(); } assert.deepEqual(W, [...WELTIDS, ...WELTIDS]); for (let i = 1; i < R.length; i++) assert.notEqual(R[i], R[i - 1]); assert.ok(R.every(r => REGELN.some(q => q.id === r)));
  const n = new Match({ verrueckt: 1, fuellen: 2, siege: 9 }, { saat: 4 }); mensch(n, 'A'); n.start(); const V = []; for (let i = 0; i < 9; i++) { V.push(!!n.regel); n._neueRunde(); } assert.deepEqual(V, [false, false, true, false, false, true, false, false, true]);
});
test('Mensch fällt aus: Bot übernimmt in Liste und Sim, Rückkehr tauscht zurück, Seite bleibt', () => {
  const m = new Match({ modus: 'menschen', fuellen: 4, siege: 1, welt: 'teich' }, { saat: 6 }), a = mensch(m, 'A'), b = mensch(m, 'B'); m.start(); bis(m, () => m.phase === 'spiel'); m.verbunden(b.id, false); const f = m.sim.zustand.spieler.find(p => p.id === b.id); assert.ok(f.ki >= 0 && m.finde(b.id).ki >= 0); assert.equal(f.team, 0); for (let i = 0; i < 200; i++) m.schritt({}); assert.equal(m.phase, 'spiel');
  assert.equal(mensch(m, 'B').id, b.id); assert.equal(f.ki, -1); assert.ok(m.finde(b.id).verbunden); m.entferne(b.id); assert.equal(m.finde(b.id).uid, null); assert.ok(f.ki >= 0); assert.notEqual(m.finde(b.id).name, 'B'); void a;
});
test('Beitritt mitten in der Partie: lebender Bot zuerst, sonst zuschauen bis zur nächsten Runde', () => {
  const m = new Match({ fuellen: 3, siege: 5 }, { saat: 7 }), a = mensch(m, 'A'); m.start(); bis(m, () => m.phase === 'spiel'); const bots = m.spieler.filter(p => !p.uid); m.sim.zustand.spieler.find(p => p.id === bots[0].id).lebt = false; const b = mensch(m, 'B'); assert.equal(b.id, bots[1].id); assert.equal(m.spieler.length, 3); assert.equal(m.sim.zustand.spieler.find(p => p.id === b.id).name, 'B');
  const c = mensch(m, 'C'), d = mensch(m, 'D'); assert.equal(c.id, bots[0].id); assert.ok(d.wartet); assert.equal(m.punkte[d.id], 0); assert.ok(!m.sim.zustand.spieler.some(p => p.id === d.id)); m._neueRunde(); assert.ok(!d.wartet && m.sim.zustand.spieler.some(p => p.id === d.id)); stimmig(m); m.abbruch(); assert.ok(m.spieler.every(p => p.uid)); void a;
});
test('Lobby räumt Getrennte nach einer Weile, der Start sofort', () => {
  const m = new Match({ fuellen: 2 }, { saat: 8 }); mensch(m, 'A'); const b = mensch(m, 'B'); m.verbunden(b.id, false); for (let i = 0; i < sek(5); i++) m.schritt({}); assert.ok(m.finde(b.id)); m.verbunden(b.id, true); m.verbunden(b.id, false); for (let i = 0; i < sek(9); i++) m.schritt({}); assert.ok(!m.spieler.some(p => p.name === 'B')); const c = mensch(m, 'C'); m.verbunden(c.id, false); m.start(); assert.ok(!m.spieler.some(p => p.name === 'C')); assert.equal(m.spieler.length, 2);
});
test('Randfälle beim Start: allein, alle in einem Team, acht Menschen gegen niemanden', () => {
  let m = new Match({ fuellen: 0 }); mensch(m, 'A'); m.start(); assert.equal(m.spieler.length, 2); m = new Match({ fuellen: 0, modus: 'teams' }); const a = mensch(m, 'A'), b = mensch(m, 'B'); m.profil(a.id, { team: 1 }); m.profil(b.id, { team: 1 }); m.start(); assert.notEqual(m.finde(a.id).team, m.finde(b.id).team);
  m = new Match({ fuellen: 0, modus: 'menschen' }); mensch(m, 'A'); assert.equal(m.spieler.length, 2); for (let i = 0; i < 7; i++) mensch(m, 'M' + i); m.start(); assert.equal(m.cfg.modus, 'alle'); assert.equal(m.spieler.length, 8);
});
test('Nachzügler im Modus menschen bekommt keine Kennung, unter der noch eine Figur läuft', () => {
  const m = new Match({ modus: 'menschen', fuellen: 8, zeit: 600 }, { saat: 3 }); mensch(m, 'A'); m.start(); bis(m, () => m.phase === 'spiel'); const n = mensch(m, 'B');
  assert.ok(n.wartet); assert.equal(m.sim.zustand.spieler.find(p => p.id === n.id), undefined); stimmig(m);
});
test('vergebene Farbe gewünscht: die eigene bleibt', () => {
  const m = new Match({ fuellen: 0 }, { saat: 2 }), a = mensch(m, 'A', 'a', { farbe: 4 }), b = mensch(m, 'B', 'b', { farbe: 2 }); m.profil(a.id, { farbe: 2 }); assert.deepEqual([a.farbe, b.farbe], [4, 2]);
});
test('Denkmal: Sekunden stehen erst ab fünf Sekunden Standzeit im Telegramm', () => {
  const texte = steht => { const t = new Set(); for (let saat = 0; saat < 60; saat++) { const m = new Match({ fuellen: 0 }, { saat }), a = mensch(m, 'A'); mensch(m, 'B'); m.start(); Object.assign(m.statistik[a.id], { steht, lebt: steht }); for (const p of m._vergib()) if (p.titel === 'Das Denkmal') t.add(p.text); } return [...t]; };
  assert.ok(texte(50).length === 1 && !/Sekunden/.test(texte(50)[0])); assert.ok(texte(sek(5)).some(t => /^5 Sekunden/.test(t)));
});
