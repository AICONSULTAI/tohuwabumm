/* Endgegner von Freibad und Wohnzimmer: laufen durch, sind zu schlagen, kündigen alles an, und der Kniff zählt */
import test from 'node:test'; import assert from 'node:assert/strict';
import { stunde, takt, SCHLAEGE } from '../docs/js/reise/kapitel/wohnzimmer.js'; import { Sim } from '../docs/js/sim.js'; import { ETAPPEN, KAPITEL } from '../docs/js/reise/etappen.js'; import { CFG, TAT, FELD, RX, RY, sek, arenaFuer } from '../docs/js/konfig.js';

const VORHER = sek(0.8);
export function baue(welt, leute, saat, staerke = 1, extra = {}) {
  const E = ETAPPEN.find(e => e.welt === welt && e.ziel === 'boss'), { w, h } = arenaFuer(leute <= 2 ? 4 : 8), spieler = Array.from({ length: leute }, (_, i) => ({ id: i, name: 'P' + i, farbe: i, hut: 0, team: 0, ki: -1 }));
  return new Sim({ welt, w, h, spieler, saat, etappe: E, cfg: { ...CFG, modus: 'reise', zeit: 6000, eigenheiten: false, geister: true, staerke, ...extra } });
}
/* Ein mittelguter Mitspieler: weicht Angekündigtem aus, legt Bomben, solange der Kniff zählt, sonst hält er Abstand. traege: so viele Schritte schaut er zwischendurch nicht hin. */
export class Drehbuch {
  constructor(sim, id, traege = 9) { this.sim = sim; this.id = id; this.traege = traege; this.weg = []; this.warte = 0; }
  denke() {
    const { sim } = this, z = sim.zustand, p = z.spieler.find(q => q.id === this.id), e = { r: 0, b: false, a: false }; if (!p.lebt) return e;
    const W = z.w, X = Math.round(p.x), Y = Math.round(p.y), hier = Y * W + X, b = z.wesen.find(q => q.art === 'boss');
    if (--this.warte <= 0) { this.warte = this.traege; this.plane(z, p, b, X, Y, hier); }
    if (this.lege && hier === this.lege) { e.b = true; this.lege = 0; this.warte = 0; return e; }
    while (this.weg.length && this.weg[0] === hier && Math.abs(p.x - X) + Math.abs(p.y - Y) < 0.2) this.weg.shift();
    if (this.weg.length) { const i = this.weg[0], dx = i % W - p.x, dy = ((i / W) | 0) - p.y; e.r = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 4) : dy > 0 ? 3 : 1; }
    return e;
  }
  plane(z, p, b, X, Y, hier) {
    const W = z.w, n = W * z.h, nie = new Uint8Array(n), boese = new Uint8Array(n), wund = b && KAPITEL[ETAPPEN[z.reise.nr].kapitel].boss.wund.includes(b.tat), frei = (x, y) => x >= 0 && y >= 0 && x < W && y < z.h && z.feld[y * W + x] === FELD.LEER;
    for (const q of z.zonen) { boese[q.i] = 1; if (q.warn < 18) nie[q.i] = 1; }
    for (const f of z.flammen) { boese[f.i] = nie[f.i] = 1; }
    const strahl = (x, y, weit, mal) => { mal(y * W + x); for (let r = 1; r <= 4; r++) for (let k = 1; k <= weit; k++) { const a = x + RX[r] * k, c = y + RY[r] * k; if (!frei(a, c)) break; mal(c * W + a); } };
    for (const o of z.bomben) { const x = Math.round(o.x), y = Math.round(o.y); strahl(x, y, o.weite, i => { boese[i] = 1; if (o.rest < 24) nie[i] = 1; }); if (y * W + x !== hier) nie[y * W + x] = 1; }
    const nah = (q, rad, t, mal) => { for (let i = 0; i < n; i++) if (Math.abs(i % W - q.x - (q.vx || 0) * t) < rad && Math.abs(((i / W) | 0) - q.y - (q.vy || 0) * t) < rad) mal(i); };
    if (b && b.tat !== TAT.KOMMT && b.tat !== TAT.STIRBT && !(b.harmlos && b.uhr < sek(b.tat === 9 ? 0.1 : 3))) { nah(b, b.gross / 2 + 1.1, 0, i => { boese[i] = 1; }); if (!b.harmlos) nah(b, b.gross / 2 + 0.2, 0, i => { nie[i] = 1; }); }
    for (const q of z.wesen) if (q.art === 'geschoss' && !q.harmlos) for (const t of [0, 0.2, 0.4, 0.6]) nah(q, 0.9, t, i => { boese[i] = 1; });
    const von = new Int16Array(n).fill(-1), schlange = [hier], tiefe = new Uint8Array(n); von[hier] = hier; for (let k = 0; k < schlange.length; k++) { const i = schlange[k], x = i % W, y = (i / W) | 0; for (let r = 1; r <= 4; r++) { const a = x + RX[r], c = y + RY[r], j = c * W + a; if (frei(a, c) && von[j] < 0 && !nie[j]) { von[j] = i; tiefe[j] = tiefe[i] + 1; schlange.push(j); } } }
    const pfad = i => { const l = []; while (i !== hier) { l.push(i); i = von[i]; } return l.reverse(); }; this.lege = 0; this.weg = [];
    if (boese[hier]) { const i = schlange.find(j => !boese[j]); if (i !== undefined) this.weg = pfad(i); return; }
    const sicher = schlange.filter(i => !boese[i] && !pfad(i).some(j => boese[j])), meine = z.bomben.filter(o => o.besitzer === this.id).length;
    const flieht = i => { const tot = new Set(); strahl(i % W, (i / W) | 0, p.weite, j => tot.add(j)); return schlange.some(j => !tot.has(j) && !boese[j] && Math.abs(j % W - i % W) + Math.abs(((j / W) | 0) - ((i / W) | 0)) < 5); };
    if (b && wund && b.uhr < sek(2) && meine < p.bomben) {
      const trifft = i => { let ja = false; strahl(i % W, (i / W) | 0, p.weite, j => { if (Math.abs(j % W - b.x) < b.gross / 2 && Math.abs(((j / W) | 0) - b.y) < b.gross / 2) ja = true; }); return ja; };
      const i = sicher.find(j => trifft(j) && flieht(j)); if (i !== undefined) { this.weg = pfad(i); this.lege = i; this.warte = 0 + 6; return; }
    }
    if (!b || z.bomben.length) return;                      // sonst: in der Nähe auf freiem Feld warten, oder sich dorthin durchsprengen
    const ab = i => Math.max(Math.abs(i % W - b.x), Math.abs(((i / W) | 0) - b.y)), nachbarn = i => [1, 2, 3, 4].map(r => [i % W + RX[r], ((i / W) | 0) + RY[r]]).filter(([x, y]) => x >= 0 && y >= 0 && x < W && y < z.h).map(([x, y]) => z.feld[y * W + x]);
    const da = sicher.some(i => ab(i) < b.gross / 2 + 2), wert = i => (da ? -Math.abs(ab(i) - b.gross / 2 - 1.6) * 2 + nachbarn(i).filter(f => f === FELD.LEER).length : nachbarn(i).includes(FELD.WEICH) && flieht(i) ? 20 - ab(i) : -99) - tiefe[i] * 0.3;
    let best = hier, w0 = wert(hier) + (da ? 1.5 : 0); for (const i of sicher) if (wert(i) > w0) { w0 = wert(i); best = i; } this.weg = pfad(best); if (!da && w0 > -50) this.lege = best;
  }
}

const WELTEN = ['freibad', 'wohnzimmer'], boss = z => z.wesen.find(q => q.art === 'boss');
/* Eine ganze Partie mit Aufpasser: misst jede Ankündigung und sucht nach kaputten Zahlen */
function partie(welt, leute, saat, staerke, max = 60 * 260) {
  const sim = baue(welt, leute, saat, staerke), z = sim.zustand, l = z.spieler.map(p => new Drehbuch(sim, p.id)), seit = new Map(), m = { treffer: 0, prall: 0, taten: new Set(), zonen: 0, frueh: 1e9, holt: 1e9, eng: 0, sim }; let t = 0, vor = 0;
  while (!sim.vorbei && t++ < max) {
    const e = {}; for (const q of l) e[q.id] = q.denke(); sim.schritt(e); const b = boss(z), ev = sim.nimmEreignisse();
    for (const v of ev) {
      if (v[0] === 'zone') { m.zonen++; m.frueh = Math.min(m.frueh, t - (seit.get(v[1]) ?? t)); }
      if (v[0] === 'bosstreffer') m.treffer++; if (v[0] === 'abgeprallt') m.prall++; if (v[0] === 'bosstat') { m.taten.add(v[1]); if (v[1] === 7 && welt === 'freibad') m.holt = Math.min(m.holt, t - vor); vor = t; }
    }
    const jetzt = new Set(z.zonen.map(q => q.i)); for (const i of [...seit.keys()]) if (!jetzt.has(i)) seit.delete(i); let neu = false; for (const i of jetzt) if (!seit.has(i)) { seit.set(i, t); neu = true; }
    for (const q of z.wesen) { if (![q.x, q.y, q.hp, q.uhr, q.tat].every(Number.isFinite)) assert.fail(`${welt}: kaputte Zahl in ${JSON.stringify(q)}`); if (q.art === 'geschoss' && !q.harmlos && q.uhr < 2) { const kl = (v, a) => Math.max(0, Math.min(a - 1, Math.round(v))), i = kl(q.y, z.h) * z.w + kl(q.x, z.w), o = z.zonen.find(k => k.i === i); assert.ok(z.feld[i] === FELD.FEST || (o && t - seit.get(i) >= VORHER), `${welt}: Geschoss ohne Ansage`); } }
    for (const q of z.zonen) assert.ok(q.i >= 0 && q.i < z.feld.length && Number.isInteger(q.i) && Number.isFinite(q.warn) && Number.isFinite(q.heiss));
    if (neu && b) for (const p of z.spieler) if (p.lebt && !kommtWeg(z, p, b, jetzt)) m.eng++;
  }
  return m;
}
/* Erreicht p in fünf Feldern eins, das nicht angekündigt ist? */
function kommtWeg(z, p, b, zonen) {
  const W = z.w, start = Math.round(p.y) * W + Math.round(p.x), da = new Set([start]), l = [[start, 0]], unter = i => Math.abs(i % W - b.x) < b.gross / 2 && Math.abs(((i / W) | 0) - b.y) < b.gross / 2;
  for (const [i, d] of l) { if (!zonen.has(i) && !unter(i)) return true; if (d < 5) for (let r = 1; r <= 4; r++) { const x = i % W + RX[r], y = ((i / W) | 0) + RY[r], j = y * W + x; if (x >= 0 && y >= 0 && x < W && y < z.h && z.feld[j] === FELD.LEER && !da.has(j) && !unter(j) && !z.bomben.some(o => Math.round(o.x) === x && Math.round(o.y) === y)) { da.add(j); l.push([j, d + 1]); } } }
  return false;
}
for (const welt of WELTEN) test(`${welt}: Endgegner ist zu schlagen, zeigt alle Taten und sagt jede Attacke mindestens 0,8 s vorher an`, () => {
  const l = [[1, 500], [1, 574], [2, 537], [4, 500]].map(([n, saat], k) => partie(welt, n, saat, k === 2 ? 2 : 1)), taten = new Set(l.flatMap(m => [...m.taten])), zonen = l.reduce((a, m) => a + m.zonen, 0);
  assert.ok(l.filter(m => m.sim.geschafft).length >= 2, 'geschafft: ' + l.map(m => m.sim.geschafft)); assert.ok(l.every(m => m.treffer > 0));
  for (const m of l) { assert.ok(m.frueh >= VORHER, `Zone nach ${m.frueh} Schritten`); assert.ok(m.holt >= VORHER, `Bricht nach ${m.holt} Schritten`); }
  for (const tat of welt === 'freibad' ? [0, 6, 7, 8, 9, 10, 11] : [0, 6, 7, 9, 10]) assert.ok(taten.has(tat), 'fehlt: Tat ' + tat);
  const eng = l.reduce((a, m) => a + m.eng, 0); assert.ok(eng <= zonen / 1500, `${eng} mal kein sicheres Feld in Reichweite`);
});
for (const welt of WELTEN) test(`${welt}: der Kniff zählt, sonst prallt alles ab`, () => {
  const sim = baue(welt, 1, 3), z = sim.zustand, b = boss(z), wund = KAPITEL[b.typ].boss.wund; for (let k = 0; k < sek(2.6); k++) { z.spieler[0].schutz = 99; sim.schritt({}); }
  for (let tat = 0; tat <= 11; tat++) { if (tat === TAT.KOMMT || tat === TAT.STIRBT) continue; b.tat = tat; b.uhr = 5; b.immun = 0; b.hp = b.max; sim.nimmEreignisse(); const ja = sim.reise.verwunde(b, 1, 0), ev = sim.nimmEreignisse().map(e => e[0]); assert.equal(ja, wund.includes(tat), 'Tat ' + tat); assert.equal(b.hp, b.max - (ja ? 1 : 0)); assert.ok(ev.includes(ja ? 'bosstreffer' : 'abgeprallt')); }
});
test('Freibad: das Wellenbad schiebt, verletzt niemanden und räumt sich weg', () => {
  const sim = baue('freibad', 1, 3), z = sim.zustand, b = boss(z), p = z.spieler[0]; for (let i = 0; i < z.feld.length; i++) sim.setzeFeld(i, FELD.LEER); for (let k = 0; k < sek(2.6); k++) sim.schritt({});
  b.hp = 2; b.nr = 3; b.kurz = true; let warn = 0, schub = 0; for (let k = 0; k < sek(3) && b.tat !== 11; k++) { p.schutz = 99; sim.schritt({}); } assert.equal(b.tat, 11); p.x = 6; p.y = 4; p.schutz = 0; const bombe = sim.legeBombe(null, { x: 3, y: 4, zuender: 9999 });
  for (let k = 0; k < sek(14) && b.tat !== 9; k++) { const x = p.x, y = p.y, w = !!z.welle; sim.schritt({}); if (z.warnung) warn++; if (w) schub += Math.abs(p.x - x) + Math.abs(p.y - y); if (z.warnung || z.welle) assert.ok(p.lebt); }
  assert.equal(b.tat, 9); assert.ok(warn >= VORHER); assert.ok(schub > 0.8, 'geschoben: ' + schub); assert.ok(Math.abs(bombe.x - 3) + Math.abs(bombe.y - 4) > 0.5, 'Bombe schwimmt mit'); assert.equal(z.welle, null); assert.equal(z.warnung, null);
});
test('Wohnzimmer: rund um die Uhr ist Platz, und der Zeiger steht zur vollen Stunde oben', () => {
  for (const n of [1, 4]) { const sim = baue('wohnzimmer', n, 9), z = sim.zustand, b = boss(z); for (let y = b.y - 2; y <= b.y + 2; y++) for (let x = b.x - 2; x <= b.x + 2; x++) assert.equal(z.feld[y * z.w + x], FELD.LEER); assert.equal(b.x, (z.w - 1) / 2); assert.equal(b.y, (z.h - 1) / 2); }
  for (const r of [2, 4]) for (let hp = 1; hp <= 6; hp++) { const q = { r, hp, max: 6 }; assert.equal(stunde(q, SCHLAEGE) % 12, 0); assert.ok(takt(q) >= sek(0.55) && takt(q) <= sek(1)); }
});
