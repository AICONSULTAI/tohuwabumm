/* Endgegner von Waschsalon und Kühlschrank, ohne Bild: laufen durch, sind zu schlagen, sagen alles an, und der Kniff zählt */
import test from 'node:test'; import assert from 'node:assert/strict';
import { Sim } from '../docs/js/sim.js'; import { Ki } from '../docs/js/ki.js'; import { ETAPPEN, KAPITEL } from '../docs/js/reise/etappen.js'; import { CFG, TAT, FELD, RX, RY, sek, arenaFuer } from '../docs/js/konfig.js';

const VORHER = sek(0.8), LEER = new Map(), boss = z => z.wesen.find(q => q.art === 'boss');
function baue(welt, leute, saat, staerke = 1, ki = 2) {
  const E = ETAPPEN.find(e => e.welt === welt && e.ziel === 'boss'), { w, h } = arenaFuer(leute <= 2 ? 4 : 8), spieler = Array.from({ length: leute }, (_, i) => ({ id: i, name: 'P' + i, farbe: i, hut: 0, team: 0, ki }));
  return new Sim({ welt, w, h, spieler, saat, regel: E.regel, etappe: E, cfg: { ...CFG, modus: 'reise', zeit: E.zeit || 6000, eigenheiten: E.eigenheit, geister: true, staerke } });
}
/* Kommt p in fünf Feldern irgendwohin, wo nichts angekündigt ist und der Endgegner nicht liegt? */
function kommtWeg(z, p, b, zu) {
  const start = Math.round(p.y) * z.w + Math.round(p.x), l = [[start, 0]], da = new Set([start]), unter = i => Math.max(Math.abs(i % z.w - b.x), Math.abs(((i / z.w) | 0) - b.y)) < b.gross / 2 + 0.1;
  for (const [i, d] of l) { if (!zu.has(i) && !unter(i)) return true; if (d < 5) for (let r = 1; r <= 4; r++) { const x = i % z.w + RX[r], y = ((i / z.w) | 0) + RY[r], j = y * z.w + x; if (x >= 0 && y >= 0 && x < z.w && y < z.h && z.feld[j] === FELD.LEER && !da.has(j)) { da.add(j); l.push([j, d + 1]); } } }
  return false;
}
/* Eine Partie unter Aufsicht. Mit reichlich Porto, weil hier der Endgegner geprüft wird und nicht der Mitspieler. */
function partie(welt, leute, saat, staerke, max = sek(300)) {
  const sim = baue(welt, leute, saat, staerke), z = sim.zustand, ki = z.spieler.map(p => new Ki(p.id, 2, saat + p.id)), seit = new Map(), m = { sim, t: 0, taten: new Set(), gross: new Set(), treffer: 0, prall: 0, zone: 1e9, wurf: 1e9, eng: 0, angesagt: 0 }; let tatseit = 0; z.reise.porto = 9;
  while (!sim.vorbei && m.t++ < max) {
    const e = new Map(); for (const q of ki) e.set(q.id, q.denke(z)); const vor = new Set(z.wesen.map(q => q.id)); sim.schritt(e); const b = boss(z), jetzt = new Set(); let neu = false;
    for (const v of sim.nimmEreignisse()) { if (v[0] === 'bosstat') { m.taten.add(v[1]); tatseit = m.t; } if (v[0] === 'bosstreffer') m.treffer++; if (v[0] === 'abgeprallt') m.prall++; }
    for (const q of z.zonen) { assert.ok(Number.isInteger(q.i) && q.i >= 0 && q.i < z.feld.length && Number.isFinite(q.warn + q.heiss), 'Zone kaputt'); if (q.warn > 0) { jetzt.add(q.i); if (!seit.has(q.i)) { seit.set(q.i, m.t); neu = true; } } else if (seit.has(q.i)) { m.zone = Math.min(m.zone, m.t - seit.get(q.i)); seit.delete(q.i); } }
    for (const i of [...seit.keys()]) if (!jetzt.has(i)) seit.delete(i);
    for (const q of z.wesen) { assert.ok([q.x, q.y, q.hp, q.uhr, q.tat, q.gross ?? 1].every(Number.isFinite), `${welt}: kaputte Zahl in ${JSON.stringify(q)}`); if (q.art === 'geschoss' && !vor.has(q.id)) m.wurf = Math.min(m.wurf, m.t - tatseit); }
    if (b) { const h = b.gross / 2 - 0.5 - 1e-6; m.gross.add(b.gross); assert.ok(b.x >= h && b.y >= h && b.x <= z.w - 1 - h && b.y <= z.h - 1 - h, `${welt}: außerhalb bei ${b.x}/${b.y}, gross ${b.gross}`); if (neu) for (const p of z.spieler) if (p.lebt) { m.angesagt++; if (!kommtWeg(z, p, b, jetzt)) m.eng++; } }
  }
  return m;
}
/* Stellt Endgegner und eine unverwundbare Figur in eine leere Arena und wartet den Auftritt ab */
function labor(welt, staerke = 1) {
  const sim = baue(welt, 1, 7, staerke, -1), z = sim.zustand, R = sim.reise, p = z.spieler[0]; z.feld.fill(FELD.LEER); const weiter = () => { p.schutz = 9; sim.schritt(LEER); }; while (boss(z).tat === TAT.KOMMT) weiter(); sim.nimmEreignisse();
  return { sim, z, R, p, b: boss(z), stelle(x, y) { p.x = x; p.y = y; }, lauf(n, bis) { const l = []; for (let k = 0; k < n && !(bis && bis()); k++) { weiter(); l.push(...sim.nimmEreignisse()); } return l; } };
}
const bombe = (L, x, y) => { const { p } = L, [a, c] = [p.x, p.y]; L.stelle(x, y); L.sim.legeBombe(p); L.stelle(a, c); return L.z.bomben.at(-1); };

for (const [welt, taten, faelle] of [['waschsalon', [6, 7, 8, 9, 10], [[1, 31, 1], [1, 32, 2], [4, 33, 1]]], ['kuehlschrank', [6, 7, 8, 9, 10, 11], [[1, 41, 1], [1, 42, 2], [4, 43, 1]]]])
  test(`${welt}: Endgegner ist zu schlagen und sagt jede Attacke mindestens 0,8 s vorher an`, () => {
    const alle = new Set();
    for (const [leute, saat, staerke] of faelle) {
      const m = partie(welt, leute, saat, staerke), wo = `${leute}P, Stärke ${staerke}`; m.taten.forEach(t => alle.add(t)); assert.ok(m.sim.geschafft, `${wo}: nach ${Math.round(m.t / 60)} s nicht besiegt`); assert.ok(m.t > sek(30), `${wo}: nach ${Math.round(m.t / 60)} s schon vorbei`);
      assert.ok(m.zone >= VORHER, `${wo}: Zone nur ${m.zone} Schritte angesagt`); assert.ok(m.wurf >= VORHER, `${wo}: Wurf nur ${m.wurf} Schritte angesagt`); assert.ok(m.eng === 0, `${wo}: ${m.eng} von ${m.angesagt} Mal kein Ausweg`); if (welt === 'kuehlschrank') assert.deepEqual([...m.gross], [3, 2, 1]);
    }
    for (const t of taten) assert.ok(alle.has(t), `Tat ${t} kam nie vor`);
  });

test('Trude: geschlossen prallt alles ab, offen und benommen zählt es', () => {
  const B = KAPITEL[4].boss, L = labor('waschsalon'), { R, b, z } = L; assert.deepEqual(B.wund, [TAT.BETAEUBT, 9]); assert.deepEqual(B.koeder, [9]);
  for (const t of [TAT.NORMAL, 6, 7, 8, 9, 10, 11, TAT.BETAEUBT]) { b.immun = 0; b.hp = b.max; b.tat = t; L.sim.nimmEreignisse(); const traf = R.verwunde(b, 1, 0), ev = L.sim.nimmEreignisse().map(v => v[0]); assert.equal(traf, B.wund.includes(t), 'Tat ' + t); assert.equal(ev.includes('abgeprallt'), !traf); assert.equal(b.hp, b.max - (traf ? 1 : 0)); }
  assert.equal(z.reise.ziel, 'boss');
});
test('Trude: die offene Trommel saugt Bomben in ihren Reihen an, eine verschluckte trifft doppelt', () => {
  const L = labor('waschsalon'), { R, b, z } = L; b.x = 6; b.y = 4; L.stelle(0, 0); R.tu(b, 9); L.lauf(20); const drin = bombe(L, 1, 4), fern = bombe(L, 1, 7), hp = b.hp, y = fern.y; drin.rest = fern.rest = 999;
  const ev = L.lauf(sek(3), () => b.tat === TAT.BETAEUBT); assert.ok(ev.some(v => v[0] === 'schluck')); assert.ok(!z.bomben.includes(drin), 'verschluckt'); assert.equal(b.hp, hp - 2); assert.equal(b.tat, TAT.BETAEUBT); assert.ok(z.bomben.includes(fern) && fern.x === 1 && fern.y === y, 'außerhalb der Reihen bleibt sie liegen');
  const M = labor('waschsalon'); M.b.x = 6; M.b.y = 4; M.stelle(0, 0); M.z.feld[4 * M.z.w + 3] = FELD.FEST; M.R.tu(M.b, 9); M.lauf(20); const zu = bombe(M, 1, 4); zu.rest = 9999; M.lauf(sek(5), () => M.b.tat !== 9); assert.equal(M.b.tat, 11, 'nichts bekommen, Tür zu'); assert.ok(M.z.bomben.includes(zu) && zu.x < 3, 'ein Block hält die Bombe auf');
});
test('Eintopf: verliert mit jedem Drittel eine Portion, sitzt danach richtig, wird schneller, und was abfällt, läuft weiter', () => {
  const L = labor('kuehlschrank'), { R, b, z } = L, tempo = [b.tempo]; L.stelle(0, 0); assert.equal(b.gross, 3); assert.equal(KAPITEL[5].boss.wund, undefined);
  for (const g of [2, 1]) {
    b.hp = Math.floor(b.max * (g / 3)); b.x = 7; b.y = 4; const vor = R.viecher().length; L.lauf(200, () => b.gross === g); assert.equal(b.gross, g); const rest = g % 2 ? 0 : 0.5; assert.equal(b.x % 1, rest); assert.equal(b.y % 1, rest); assert.equal(R.unter(b).length, g * g, 'liegt auf ganzen Feldern'); assert.ok(R.viecher().length > vor, 'Bröckchen'); L.lauf(sek(1)); tempo.push(b.tempo);
  }
  assert.ok(tempo[2] > tempo[1] && tempo[1] > tempo[0]);
});
test('Eintopf: nach jedem Schwappen liegt er mindestens so lange träge da, wie eine Bombe braucht', () => {
  const L = labor('kuehlschrank'), { R, b } = L; L.stelle(1, 1); let n = 0;
  for (let k = 0; k < 4; k++) { R.tu(b, 6); L.lauf(sek(4), () => b.tat === 8); assert.equal(b.tat, 8); const [x, y] = [b.x, b.y], wo = `${x}/${y}`; assert.equal(x % 1, 0, wo); let t = 0; while (b.tat === 8 && t++ < 999) L.lauf(1); assert.ok(t > 156, `nur ${t} Schritte`); assert.equal(`${b.x.toFixed(0)}/${b.y.toFixed(0)}`, wo); n++; } assert.equal(n, 4);
});
test('Eintopf: greift nie von einem Block herunter an, wo ihn keine Bombe erreicht', () => {
  for (const g of [2, 1]) for (const [x, y] of [[4, 3], [5.4, 4.6], [6.5, 3.5]]) {
    const L = labor('kuehlschrank'), { R, b, z } = L; L.stelle(0, 0); for (let i = 0; i < z.feld.length; i++) if (((i % z.w) >> 1) % 2 && (((i / z.w) | 0) >> 1) % 2) z.feld[i] = FELD.FEST;
    b.max = 300; b.hp = g * 100; b.gross = g; b.x = x; b.y = y; b.gang = 0; R.tu(b, TAT.NORMAL); L.lauf(sek(8), () => b.tat !== TAT.NORMAL); assert.ok(b.tat > 5, 'greift an'); assert.equal(b.gross, g); assert.ok(R.unter(b).filter(i => z.feld[i] !== FELD.FEST).length * 2 >= g * g, `gross ${g} bei ${b.x}/${b.y}`);
  }
});
test('Beide lassen Luft: niemand wird in einer Sackgasse eingesperrt', async () => {
  const { luft } = await import('../docs/js/reise/kapitel/waschsalon.js'), L = labor('waschsalon'), { R, z } = L; L.stelle(0, 0); for (let y = 0; y < 3; y++) z.feld[y * z.w + 1] = FELD.FEST;
  assert.equal(luft(R, 3, 1, 4), false, 'Gang nach unten zugestellt'); assert.equal(luft(R, 3, 8, 4), true);
});
