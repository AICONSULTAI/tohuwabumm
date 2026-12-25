/* Endgegner von Teich und Schrebergarten: laufen durch, sind zu schlagen, kündigen alles an, und ihr Kniff wirkt */
import test from 'node:test'; import assert from 'node:assert/strict';
import { Sim } from '../docs/js/sim.js'; import { Ki } from '../docs/js/ki.js'; import { ETAPPEN, KAPITEL } from '../docs/js/reise/etappen.js'; import { UNK } from '../docs/js/reise/kapitel/teich.js'; import { HEK } from '../docs/js/reise/kapitel/schrebergarten.js';
import { CFG, FELD, RX, RY, TAT, arenaFuer, sek } from '../docs/js/konfig.js';

const VORHER = sek(0.8), WELTEN = ['teich', 'schrebergarten'], boss = z => z.wesen.find(q => q.art === 'boss'), art = (ev, a) => ev.filter(e => e[0] === a), von = welt => KAPITEL.find(k => k.welt === welt).boss;
function baue(welt, n, saat = 5, staerke = 1) {
  const E = ETAPPEN.find(e => e.welt === welt && e.ziel === 'boss'), { w, h } = arenaFuer(n <= 2 ? 4 : 8), spieler = Array.from({ length: n }, (_, i) => ({ id: i, name: 'P' + i, farbe: i, hut: 0, team: 0, ki: 2 }));
  return new Sim({ welt, w, h, spieler, saat, regel: E.regel, etappe: E, cfg: { ...CFG, modus: 'reise', zeit: 6000, eigenheiten: false, geister: true, staerke } });
}
const laufe = (s, n, bis = () => false) => { const ev = []; for (let k = 0; k < n && !s.vorbei && !bis(); k++) { s.schritt({}); ev.push(...s.nimmEreignisse()); } return ev; };
/* Spieler unverwundbar und abseits, Gegner wach auf einem festen Platz */
function buehne(welt, n = 1) { const s = baue(welt, n), z = s.zustand, b = boss(z); laufe(s, sek(5), () => b.tat === TAT.NORMAL && b.uhr > 2); for (const p of z.spieler) p.schutz = 1e6; assert.equal(b.tat, TAT.NORMAL); return { s, z, b }; }
const raeume = (s, was = [FELD.WEICH]) => { const z = s.zustand; for (let i = 0; i < z.feld.length; i++) if (was.includes(z.feld[i])) s.setzeFeld(i, FELD.LEER); z.dinge.length = 0; };

/* Ganze Partie mit Aufpasser: keine kaputten Zahlen, kein tödliches Feld ohne Ansage */
function partie(welt, n, saat, staerke, max = sek(280)) {
  const s = baue(welt, n, saat, staerke), z = s.zustand, ki = z.spieler.map(p => new Ki(p.id, 2, saat + p.id)), seit = new Map(), ort = `${welt} ${n}P Stufe ${staerke} Saat ${saat}`; let t = 0, spur = new Set(), kniff = 0, hecken = 0; const taten = new Set();
  while (!s.vorbei && t++ < max) {
    s.schritt(new Map(ki.map(q => [q.id, q.denke(z)]))); const b = boss(z), ev = s.nimmEreignisse(); kniff += art(ev, 'schluck').length + art(ev, 'kracht').length; for (const e of art(ev, 'bosstat')) { taten.add(e[1]); if (e[1] === HEK.DREHT_AUF) spur = new Set(z.zonen.map(q => q.i)); }
    const da = new Set(z.zonen.map(q => q.i)); for (const i of [...seit.keys()]) if (!da.has(i)) seit.delete(i);
    for (const q of z.zonen) { assert.ok(Number.isInteger(q.i) && q.i >= 0 && q.i < z.feld.length && Number.isFinite(q.warn) && Number.isFinite(q.heiss), ort); if (!seit.has(q.i)) seit.set(q.i, t); if (!(q.warn > 0)) assert.ok(t - seit.get(q.i) >= VORHER - 1, `${ort}: Feld ${q.i} nach ${t - seit.get(q.i)} Schritten heiß`); }
    for (const q of z.wesen) for (const k of ['x', 'y', 'hp', 'uhr', 'tat', 'gross', 'immun']) assert.ok(Number.isFinite(q[k]), `${ort}: ${q.art}.${k} = ${q[k]}`);
    if (b) { assert.ok(b.x >= 0.49 && b.y >= 0.49 && b.x <= z.w - 1.49 && b.y <= z.h - 1.49, `${ort}: steht bei ${b.x}, ${b.y}`);
      if (welt === 'schrebergarten') { hecken = Math.max(hecken, z.feld.filter(f => f === FELD.WEICH).length / z.feld.length);
        if (b.tat === HEK.MAEHT) { const d = [RX[b.r], RY[b.r]]; for (const q of [-0.5, 0.5]) { const x = Math.round(b.x + d[0] * 0.5 + (d[0] ? 0 : q)), y = Math.round(b.y + d[1] * 0.5 + (d[1] ? 0 : q)), i = y * z.w + x; if (b.uhr > 9) assert.ok(spur.has(i), `${ort}: mäht außerhalb seiner Bahn`); } } } }
  }
  return { ja: s.geschafft, fertig: s.vorbei, t, kniff, taten, hecken };
}
for (const welt of WELTEN) test(`${welt}: jede Partie läuft durch, alles ist angekündigt, der Gegner ist zu schlagen`, () => {
  const l = [[1, 78, 0], [1, 78, 1], [1, 85, 1], [4, 81, 1], [2, 79, 2], [2, 86, 2]].map(a => partie(welt, ...a));
  assert.ok(l.every(p => p.fertig), 'endet von selbst'); assert.ok(l.filter(p => p.ja).length >= 4, `geschafft ${l.filter(p => p.ja).length} von ${l.length}`); assert.ok(l.filter(p => p.kniff).length >= 5, 'der Kniff kommt fast immer vor');
  const alle = new Set(l.flatMap(p => [...p.taten])); for (const [name, tat] of Object.entries(welt === 'teich' ? UNK : HEK)) assert.ok(alle.has(tat), 'Tat ' + name + ' kommt vor'); assert.ok(l.every(p => p.hecken < 0.32), 'der Garten wächst nicht zu');
});
test('Treffer zählt genau in den Taten, die in wund stehen; koeder nennt vorhandene Taten', () => {
  for (const welt of WELTEN) { const K = von(welt), alle = Object.values(welt === 'teich' ? UNK : HEK); for (const k of K.koeder) assert.ok(k === TAT.NORMAL || alle.includes(k)); for (const k of K.wund || []) assert.ok(k === TAT.BETAEUBT || alle.includes(k));
    for (const tat of [TAT.NORMAL, TAT.BETAEUBT, ...alle]) { const { s, b } = buehne(welt), hp = b.hp; b.tat = tat; b.uhr = 5; b.dauer = 200; b.immun = 0; b.harmlos = false; s.reise.verwunde(b, 1, 0); assert.equal(b.hp, hp - (!K.wund || K.wund.includes(tat) ? 1 : 0), `${welt} Tat ${tat}`); } }
});
test('Unkerich schluckt die Bombe vor seinem Maul: doppelter Treffer, danach benommen', () => {
  for (const n of [1, 3]) { const { s, z, b } = buehne('teich', n); raeume(s, [FELD.WEICH, FELD.FEST]); b.x = 5.5; b.y = 4.5; b.sprung = 2; b.uhr = 30; for (const p of z.spieler) { p.x = z.w - 1; p.y = z.h - 1; }
    s.legeBombe(null, { x: 9, y: 4, zuender: 1, weite: 2 }); z.bomben[0].rest = sek(4); const hp = b.hp, ev = laufe(s, sek(6), () => b.tat === TAT.BETAEUBT);
    assert.equal(b.r, 2, 'schaut zur Bombe'); assert.equal(art(ev, 'schluck').length, 1); assert.equal(hp - b.hp, 2); assert.equal(b.tat, TAT.BETAEUBT); assert.equal(z.bomben.length, 0); assert.ok(b.besitzer >= 4, 'Zunge reicht bis zur Bombe'); }
});
test('Heckmann: Regentonne oder Bombe in der Bahn stoppen ihn, vorher prallt alles ab', () => {
  for (const n of [1, 3]) for (const womit of ['tonne', 'bombe']) {
    const { s, z, b } = buehne('schrebergarten', n); raeume(s, [FELD.WEICH, FELD.FEST]); b.x = 2.5; b.y = 4.5; b.uhr = 90; b.rollt = false; const [p, ...rest] = z.spieler; p.x = 8; p.y = 4; for (const q of rest) { q.x = 9; q.y = 5; }
    if (womit === 'tonne') s.setzeFeld(4 * z.w + 11, FELD.FEST); const ev = laufe(s, sek(4), () => b.tat === HEK.DREHT_AUF); assert.equal(b.tat, HEK.DREHT_AUF, 'nimmt Anlauf'); assert.equal(b.r, 2); if (womit === 'bombe') { s.legeBombe(null, { x: 9, y: 5, zuender: 1, weite: 1 }); z.bomben[0].rest = sek(6); }
    const hp = b.hp; b.immun = 0; s.reise.verwunde(b, 1, 0); assert.equal(b.hp, hp, 'prallt ab'); ev.push(...laufe(s, sek(5), () => b.tat === TAT.BETAEUBT)); assert.equal(b.tat, TAT.BETAEUBT, womit); assert.equal(art(ev, 'kracht').length, 1); assert.ok(b.dauer >= sek(3), 'Zeit genug für eine Bombe'); assert.ok(womit === 'tonne' ? b.x === 9.5 : b.x === 7.5, 'steht davor: ' + b.x);
    b.immun = 0; s.reise.verwunde(b, 1, 0); assert.equal(b.hp, hp - 1); }
});
test('Heckmann: Rechenreste in der Position ergeben trotzdem ganze Feldnummern', () => {
  const { s, z, b } = buehne('schrebergarten'); raeume(s, [FELD.WEICH, FELD.FEST]); b.x = 3.4999999999999964; b.y = 4.500000000000002; b.uhr = 90; z.spieler[0].x = 9; z.spieler[0].y = 4; laufe(s, sek(4), () => b.tat === HEK.DREHT_AUF);
  assert.equal(b.tat, HEK.DREHT_AUF); assert.ok(z.zonen.length > 8); assert.ok(z.zonen.every(q => Number.isInteger(q.i)), z.zonen.map(q => q.i).join());
});
test('Heckmanns Garten: auf beiden Feldgrößen kommt er überall hin, und meistens steht eine Tonne am Ende einer Bahn', () => {
  for (const n of [1, 3]) { const { z, b } = buehne('schrebergarten', n), passt = (x, y) => [-0.5, 0.5].every(a => [-0.5, 0.5].every(c => x + a >= 0 && y + c >= 0 && x + a < z.w && y + c < z.h && z.feld[(y + c) * z.w + x + a] !== FELD.FEST)), da = new Set([b.x + ',' + b.y]), l = [[Math.floor(b.x) + 0.5, Math.floor(b.y) + 0.5]]; da.clear(); da.add(l[0].join());
    for (const [x, y] of l) for (let r = 1; r <= 4; r++) { const X = x + RX[r], Y = y + RY[r]; if (passt(X, Y) && !da.has(X + ',' + Y)) { da.add(X + ',' + Y); l.push([X, Y]); } }
    let alle = 0, tonnen = 0; for (let y = 0.5; y < z.h - 1; y++) for (let x = 0.5; x < z.w - 1; x++) if (passt(x, y)) { alle++; let t = false; for (let r = 1; r <= 4; r++) { let X = x, Y = y; while (passt(X + RX[r], Y + RY[r])) { X += RX[r]; Y += RY[r]; } if (X + RX[r] * 1.5 >= 0 && Y + RY[r] * 1.5 >= 0 && X + RX[r] * 1.5 < z.w && Y + RY[r] * 1.5 < z.h) t = true; } if (t) tonnen++; }
    assert.equal(l.length, alle, 'jeder Platz erreichbar'); assert.ok(tonnen / alle > 0.8, `von ${Math.round(tonnen / alle * 100)} % der Plätze führt eine Bahn zu einer Tonne`); }
});
