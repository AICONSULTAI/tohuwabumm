import test from 'node:test'; import assert from 'node:assert/strict';
import { REGELN, FARBEN, BOTNAMEN, STUFEN, sek, wuerfel } from '../docs/js/konfig.js'; import { WELTIDS } from '../docs/js/welten.js';
import { Match, pruefeCfg, saubererName } from '../docs/js/match.js';
import { ETAPPEN } from '../docs/js/reise/etappen.js';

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

/* ---------------- Reise ---------------- */
const reise = (menschen, cfg = {}, saat = 9) => { const m = new Match({ modus: 'reise', ...cfg }, { saat }); return [m, ...Array.from({ length: menschen }, (_, i) => mensch(m, 'R' + i))]; };
const losgehen = m => { assert.equal(m.phase, 'post'); m.weiter(); assert.equal(m.phase, 'start'); return bis(m, () => m.phase === 'spiel'); };
const beende = (m, ja) => { m.sim.entscheide(ja); return bis(m, () => m.phase === 'rundenende', 400); };
const figur = (m, p) => m.sim.zustand.spieler.find(q => q.id === p.id);

for (const n of [1, 2, 3, 4]) test(`Reise zu ${n}: Post, Etappe, Niederlage, Wiederholung, Kapitelende, nächstes Kapitel`, () => {
  const [m, a] = reise(n, { etappe: 1 }); assert.equal(m.start(), true); assert.deepEqual(m.reise, { nr: 1, blatt: 'vorher', geschafft: false, siegel: 0, versuche: 0 }); assert.equal(m.sim, null); assert.equal(m.welt, ETAPPEN[1].welt); assert.equal(m.pause, false);
  for (let i = 0; i < 200; i++) m.schritt({}); assert.equal(m.phase, 'post', 'die Karte bleibt liegen, bis der Gastgeber weitergeht');
  const ev = losgehen(m), z = m.sim.zustand; assert.deepEqual(ev.map(e => e[0]), ['zaehl', 'zaehl', 'zaehl', 'los']); assert.equal(z.spieler.length, n); assert.ok(z.spieler.every(p => p.team === 0 && p.ki === -1)); assert.deepEqual([z.w, z.h], n <= 2 ? [13, 9] : [17, 11]); assert.equal(z.reise.nr, 1); assert.equal(m.reise.blatt, null); assert.equal(m.reise.versuche, 1);
  let e = beende(m, false); assert.deepEqual(e.slice(-2), [['etappe', 1, 0, 0], ['rundenende', []]]); assert.equal(m.reise.geschafft, false); bis(m, () => m.phase === 'post'); assert.equal(m.reise.blatt, 'verloren'); assert.equal(m.reise.nr, 1); losgehen(m); assert.equal(m.reise.versuche, 2); assert.equal(m.sim.zustand.reise.nr, 1);
  e = beende(m, true); assert.deepEqual(e.at(-2), ['etappe', 1, 1, 3]); assert.deepEqual([...m.letzteSieger].sort(), m.spieler.map(p => p.id).sort()); assert.ok(m.reise.geschafft); m.weiter(); assert.deepEqual(m.reise, { nr: 2, blatt: 'vorher', geschafft: true, siegel: 3, versuche: 0 });
  losgehen(m); beende(m, true); m.weiter(); losgehen(m); assert.equal(m.sim.zustand.reise.ziel, 'boss'); assert.ok(m.sim.zustand.wesen.some(q => q.art === 'boss')); beende(m, true); m.weiter(); assert.deepEqual([m.phase, m.reise.blatt, m.reise.nr], ['post', 'ende', 3]); assert.equal(m.preise(), m.preise()); assert.ok(m.zeigtPreise);
  m.weiter(); assert.deepEqual([m.reise.blatt, m.reise.nr, m.welt], ['vorher', 4, ETAPPEN[4].welt]); assert.equal(m.punkte.t0, 3); assert.equal(m.statistik[a.id].siege, 3); assert.equal(m.cfg.etappe, 1, 'den Fortschritt merkt sich die Oberfläche');
});
test('Reise: nach der letzten Etappe Karte, dann Siegerehrung, danach sauberer Neuanfang', () => {
  const [m, a, b] = reise(2, { etappe: 31 }); m.start(); losgehen(m); m.statistik[a.id].viecher = 9; beende(m, true); m.weiter(); assert.deepEqual([m.phase, m.reise.blatt], ['post', 'ende']); m.weiter(); assert.equal(m.phase, 'sieger'); assert.deepEqual(m.nimmEreignisse().at(-1), ['sieger', [a.id, b.id]]); assert.equal(m.reise.nr, 31); const p = m.preise(); assert.ok(p.length >= 3 && p.length <= 5);
  m.setzeCfg({ etappe: 0 }); assert.equal(m.start(), true); assert.deepEqual(m.reise, { nr: 0, blatt: 'vorher', geschafft: false, siegel: 0, versuche: 0 }); assert.equal(m.statistik[a.id].viecher, 0); assert.deepEqual(m.punkte, { t0: 0, t1: 0 }); assert.equal(m.runde, 0); assert.deepEqual(m.letzteSieger, []); m.abbruch(); assert.equal(m.reise, null);
});
test('Reise: weiter, Abbruch und Start in jeder Phase', () => {
  const [m] = reise(1), nach = f => { m.abbruch(); m.start(); f(); m.abbruch(); assert.deepEqual([m.phase, m.reise, m.sim, m.pause, m.regel], ['lobby', null, null, false, null]); }; m.weiter(); assert.equal(m.phase, 'lobby');
  nach(() => { assert.equal(m.start(), false); }); nach(() => { m.weiter(); assert.equal(m.start(), false); m.weiter(); assert.equal(m.phase, 'start'); }); nach(() => { losgehen(m); m.weiter(); assert.equal(m.phase, 'spiel'); m.pause = true; }); nach(() => { losgehen(m); beende(m, true); m.pause = true; m.weiter(); assert.deepEqual([m.phase, m.pause], ['post', false]); }); nach(() => { losgehen(m); beende(m, false); m.weiter(); assert.equal(m.reise.blatt, 'verloren'); });
});
test('Reise: Begleiter mit Stärke 2, höchstens vier Figuren, fuellen zählt nicht; zurück im normalen Modus gilt wieder alles', () => {
  const [m, a] = reise(1, { begleiter: 3, fuellen: 8, staerke: 0 }); assert.equal(m.spieler.length, 4); assert.ok(m.spieler.every(p => p.team === 0 && p.ki === (p === a ? -1 : 2))); mensch(m, 'X'); mensch(m, 'Y'); assert.equal(m.spieler.length, 4); assert.equal(m.menschen().length, 3); m.setzeCfg({ begleiter: 0 }); assert.equal(m.spieler.length, 3); mensch(m, 'Z'); assert.equal(m.spieler.length, 4);
  m.setzeCfg({ modus: 'alle' }); assert.equal(m.spieler.length, 8); assert.ok(m.spieler.every(p => p.team === -1 && (p.uid || p.ki === 0))); m.setzeCfg({ fuellen: 5, staerke: 2 }); assert.equal(m.spieler.length, 5); assert.ok(m.spieler.every(p => p.uid || p.ki === 2)); stimmig(m);
  m.setzeCfg({ modus: 'reise', begleiter: 9, etappe: 99, staerke: 2, siegel: '3120' }); assert.deepEqual([m.cfg.begleiter, m.cfg.etappe, m.cfg.siegel], [3, 31, '3120']); m.start(); losgehen(m); assert.equal(m.sim.reise.schwierig, 2); m.setzeCfg({ siegel: '1'.repeat(40), modus: 'alle', fuellen: 0 }); assert.deepEqual([m.cfg.siegel.length, m.cfg.modus, m.cfg.fuellen], [32, 'reise', 5]); for (const s of ['12a', 5, null, '4']) { m.setzeCfg({ siegel: s }); assert.equal(m.cfg.siegel, ''); }
  const [n, c] = reise(2, { begleiter: 1, staerke: 0 }); n.start(); losgehen(n); const bot = n.spieler.find(p => !p.uid); n.setzeCfg({ staerke: 2 }); assert.equal(figur(n, bot).ki, 2); assert.equal(n.sim.reise.schwierig, 0); beende(n, false); n.weiter(); n.setzeCfg({ begleiter: 2 }); assert.equal(n.spieler.length, 4); losgehen(n); assert.equal(n.sim.reise.schwierig, 2); assert.equal(n.sim.zustand.spieler.length, 4); assert.ok(n.statistik[n.spieler.at(-1).id].geholt === 0); void c;
});
test('Reise: mehr als vier Menschen starten nicht, Getrennte zählen nicht mit', () => {
  const [m, , , , , e] = reise(5); assert.equal(m.start(), false); assert.deepEqual([m.phase, m.reise, m.spieler.length], ['lobby', null, 5]); m.verbunden(e.id, false); assert.equal(m.start(), true); assert.equal(m.spieler.length, 4);
});
test('Reise: Ausfall und Rückkehr, auch über Karten hinweg; Rausgeworfene verschwinden zur nächsten Etappe', () => {
  const [m, , b, c] = reise(3, { staerke: 2 }); m.start(); losgehen(m); m.verbunden(b.id, false); assert.equal(figur(m, b).ki, 1); for (let i = 0; i < 90; i++) m.schritt({}); m.verbunden(b.id, true); assert.equal(figur(m, b).ki, -1); m.verbunden(b.id, false); beende(m, false); m.weiter(); for (let i = 0; i < sek(30); i++) m.schritt({}); assert.ok(m.finde(b.id), 'kein Rauswurf auf der Karte'); losgehen(m); assert.equal(figur(m, b).ki, 1); assert.equal(figur(m, b).team, 0);
  m.entferne(c.id); assert.equal(figur(m, c).ki, 1); assert.equal(m.spieler.length, 3); beende(m, true); m.weiter(); m.verbunden(b.id, true); losgehen(m); assert.equal(m.spieler.length, 2); assert.equal(figur(m, b).ki, -1); assert.deepEqual(m.sim.zustand.w, 13);
});
test('Reise: Nachzügler übernimmt einen Begleiter, wartet sonst bis zur nächsten Etappe, der fünfte bleibt draußen', () => {
  const [m, a] = reise(1, { begleiter: 1 }); m.start(); losgehen(m); const bot = m.spieler.find(p => !p.uid), b = mensch(m, 'B'); assert.equal(b.id, bot.id); assert.equal(figur(m, b).ki, -1); const c = mensch(m, 'C'); assert.ok(c.wartet && c.team === 0 && !figur(m, c)); const d = mensch(m, 'D'); assert.ok(d.wartet); assert.equal(mensch(m, 'E'), null); stimmig(m);
  beende(m, false); m.weiter(); assert.ok(!c.wartet); losgehen(m); assert.equal(m.sim.zustand.spieler.length, 4); assert.ok(m.spieler.every(p => p.uid)); assert.equal(m.statistik[c.id].raus, 0); assert.equal(mensch(m, 'E'), null);
  m.verbunden(d.id, false); for (let i = 0; i < sek(21); i++) { for (const p of m.sim.zustand.spieler) p.schutz = 99; m.schritt({}); } assert.equal(m.phase, 'spiel'); assert.equal(mensch(m, 'E').id, d.id, 'wer lange weg ist, macht Platz');
  const [n] = reise(1); n.start(); const f = mensch(n, 'F'); assert.ok(f && !f.wartet, 'auf der Karte ist man gleich dabei'); losgehen(n); assert.equal(n.sim.zustand.spieler.length, 2); void a;
});
test('Reise: Siegel, Statistik und Auszeichnungen', () => {
  const [m, a, b] = reise(2, { etappe: 0, staerke: 0 }); m.start(); losgehen(m); const A = figur(m, a), B = figur(m, b), z = m.sim.zustand, steh = n => { for (let i = 0; i < n; i++) { A.schutz = Math.max(A.schutz, 50); m.schritt({}); } };
  m.sim.toete(B, -2); const q = z.wesen.find(w => w.art === 'marke'); steh(60); A.x = q.x; A.y = q.y; steh(2); assert.ok(B.lebt); assert.deepEqual([m.statistik[a.id].geholt, m.statistik[b.id].geholt, m.statistik[b.id].raus, m.statistik[b.id].vonViech], [1, 0, 1, 1]);
  beende(m, true); assert.equal(m.reise.siegel, 2, 'jemand war raus, Porto blieb'); assert.ok(m._vergib().some(p => p.titel === 'Rückholdienst' && p.id === a.id)); assert.ok(m._vergib().every(p => p.titel !== 'Schlechter Umgang' && p.titel !== 'Frühbucher')); m.weiter(); losgehen(m);
  for (const p of m.sim.zustand.spieler) m.sim.toete(p, -3); for (let i = 0; i < sek(2); i++) m.schritt({}); assert.ok(m.sim.zustand.spieler.every(p => p.lebt)); assert.equal(m.statistik[a.id].geholt + m.statistik[b.id].geholt, 1, 'ein Neuanfang ist keine Rettung'); assert.equal(m.statistik[a.id].vonBoss, 1); beende(m, true); assert.equal(m.reise.siegel, 1); assert.equal(m.statistik[b.id].siege, 2);
  for (let saat = 0; saat < 40; saat++) { m.zufall = wuerfel(saat); Object.assign(m.statistik[a.id], { viecher: 8, boss: 4, briefe: 5, raus: 6, vonViech: 3, vonBoss: 4 }); const l = m._vergib(); assert.ok(l.length >= 3 && l.length <= 5); for (const p of l) assert.ok(p.text && !/undefined|NaN|[!–—]/.test(p.titel + p.text), p.text); }
});
test('Reise: Computer spielen eine Etappe mit Begleitern, ohne Absturz', () => {
  const [m, a] = reise(1, { begleiter: 2, etappe: 0, staerke: 0 }); m.start(); losgehen(m); m.verbunden(a.id, false); let i = 0; while (m.phase === 'spiel' && i++ < sek(45)) m.schritt({}); assert.ok(Object.values(m.statistik).reduce((s, q) => s + q.bumms, 0) > 0); assert.equal(m.spieler.length, 3);
});
test('Reise: die Dinge-Einstellung des Raums verschiebt die Schwierigkeit nicht', () => {
  const m = new Match({ modus: 'reise', dinge: 2, etappe: 4 }); mensch(m, 'A'); assert.ok(m.start()); assert.equal(m.phase, 'post'); m.weiter(); assert.equal(m.phase, 'start'); assert.equal(m.sim.cfg.dinge, 1); assert.equal(m.cfg.dinge, 2);
});
