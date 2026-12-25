import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../docs/js/sim.js';
import { baueKarte } from '../docs/js/karten.js';
import { WELTIDS } from '../docs/js/welten.js';
import { ARENEN, CFG, DING, DINGE, FELD, LEIDEN, REGELWERK as R, RX, RY, TPS, sek, wuerfel } from '../docs/js/konfig.js';

const LEIDEN_NR = Object.fromEntries(LEIDEN.map((l, i) => [l?.id, i]));
const figur = (id, mehr = {}) => ({ id, name: 'F' + id, farbe: id, hut: 0, team: id % 2, ki: -1, ...mehr });
/* Leere Arena, Figuren stehen auf den genannten Feldern */
function arena(orte = [[0, 0], [12, 8]], { cfg = {}, spieler, ...mehr } = {}) {
  const sim = new Sim({ welt: 'teich', w: 13, h: 9, saat: 7, spieler: spieler || orte.map((_, i) => figur(i)), cfg, ...mehr }), z = sim.zustand;
  z.feld.fill(FELD.LEER); sim.versteckt.fill(-1); z.dinge.length = 0; orte.forEach(([x, y], i) => Object.assign(z.spieler[i], { x, y }));
  return { sim, z, p: z.spieler, i: (x, y) => y * z.w + x };
}
const laufe = (sim, n, e = {}) => { const l = []; for (let k = 0; k < n; k++) { sim.schritt(e); l.push(...sim.nimmEreignisse()); } return l; };
const hat = (l, art) => l.filter(e => e[0] === art);
const flamme = (z, i) => z.flammen.find(f => f.i === i);

/* ---------- Karten ---------- */
const alleKarten = f => { for (const welt of WELTIDS) for (const [name, m] of Object.entries(ARENEN)) f(welt, m.w, m.h, `${welt}/${name}`); };
const nachbarn = (w, h, i) => [1, 2, 3, 4].map(r => [i % w + RX[r], ((i / w) | 0) + RY[r]]).filter(([x, y]) => x >= 0 && y >= 0 && x < w && y < h).map(([x, y]) => y * w + x);

test('Karten: feste Blöcke punktsymmetrisch, alles zusammenhängend, keine Sackgassen', () => alleKarten((welt, w, h, wo) => {
  const { feld } = baueKarte({ welt, w, h, saat: 1, cfg: CFG, starts: 8 }), offen = i => feld[i] !== FELD.FEST;
  for (let i = 0; i < w * h; i++) assert.equal(offen(i), offen(w * h - 1 - i), `${wo}: Feld ${i} nicht symmetrisch`);
  const frei = [...feld.keys()].filter(offen), gesehen = new Set([frei[0]]);
  for (const i of gesehen) for (const j of nachbarn(w, h, i)) if (offen(j)) gesehen.add(j);
  assert.equal(gesehen.size, frei.length, `${wo}: nicht zusammenhängend`);
  for (const i of frei) assert.ok(nachbarn(w, h, i).filter(offen).length >= 2, `${wo}: Sackgasse bei ${i % w},${(i / w) | 0}`);
  for (let y = 0; y < h - 2; y++) for (let x = 0; x < w - 2; x++) {
    let fest = 0; for (let k = 0; k < 9; k++) if (!offen((y + ((k / 3) | 0)) * w + x + k % 3)) fest++;
    assert.ok(fest > 0, `${wo}: zu offen bei ${x},${y}`);
  }
}));

test('Karten: jede Welt hat ihren eigenen Grundriss, keiner ist ein bloßes Pfeilergitter', () => {
  for (const { w, h } of Object.values(ARENEN)) {
    const bilder = new Set(), gitter = [...Array(w * h).keys()].map(i => (i % w % 2 && ((i / w) | 0) % 2 ? 1 : 0)).join('');
    for (const welt of WELTIDS) bilder.add([...baueKarte({ welt, w, h, saat: 1, cfg: CFG, starts: 8 }).feld].map(f => (f === FELD.FEST ? 1 : 0)).join(''));
    assert.equal(bilder.size, WELTIDS.length); assert.ok(!bilder.has(gitter));
  }
});

test('Karten: Starts, Schutzfelder und Dichte über viele Saaten', () => alleKarten((welt, w, h, wo) => {
  for (let saat = 0; saat < 25; saat++) for (let n = 1; n <= 8; n++) {
    const { feld, starts, schutz } = baueKarte({ welt, w, h, saat, cfg: CFG, starts: n });
    assert.equal(starts.length, n, wo); assert.equal(new Set(starts.map(s => s.y * w + s.x)).size, n);
    for (const i of schutz) assert.equal(feld[i], FELD.LEER, `${wo}: Schutzfeld belegt`);
    for (const s of starts) {
      const i = s.y * w + s.x, weg = new Set([i]); assert.ok(schutz.has(i));
      for (const a of nachbarn(w, h, i)) if (schutz.has(a)) { weg.add(a); for (const b of nachbarn(w, h, a)) if (schutz.has(b)) weg.add(b); }
      const xs = new Set([...weg].map(k => k % w)), ys = new Set([...weg].map(k => (k / w) | 0));
      assert.ok(weg.size >= 3 && xs.size > 1 && ys.size > 1, `${wo}: kein Winkel um Start ${s.x},${s.y}`);
    }
    if (n % 2 === 0) for (const s of starts) assert.ok(starts.some(t => t.x === w - 1 - s.x && t.y === h - 1 - s.y), `${wo}: Start ohne Gegenüber bei ${n}`);
    const ecken = starts.filter(s => s.x % (w - 1) === 0 && s.y % (h - 1) === 0).length; if (n !== 3) assert.equal(ecken, Math.min(n, 4), `${wo}: Ecken zuerst bei ${n}`);
    if (n === 2) assert.ok(Math.abs(starts[0].x - starts[1].x) + Math.abs(starts[0].y - starts[1].y) >= w - 1);
    let weich = 0, rest = 0; feld.forEach((f, i) => { if (f !== FELD.FEST && !schutz.has(i)) { rest++; if (f === FELD.WEICH) weich++; } });
    assert.ok(weich / rest > 0.68 && weich / rest < 0.84, `${wo}: Dichte ${weich / rest}`);
  }
}));

/* ---------- Bomben und Flammen ---------- */
test('Bombe legen: Limit, belegtes Feld, Zünder', () => {
  const { sim, z, p } = arena(); let l = laufe(sim, 1, { 0: { r: 0, b: true } });
  assert.equal(hat(l, 'bombe').length, 1); assert.equal(p[0].gelegt, 1); assert.equal(sim.legeBombe(p[0]), null);
  p[0].bomben = 3; assert.equal(sim.legeBombe(p[0]), null, 'Feld ist belegt'); p[0].x = 3; assert.ok(sim.legeBombe(p[0]));
  p[0].x = 8; l = laufe(sim, R.zuender - 2); assert.equal(hat(l, 'bumm').length, 0); l = laufe(sim, 3); assert.equal(hat(l, 'bumm').length, 2); assert.equal(p[0].gelegt, 0);
  assert.equal(z.bomben.length, 0);
});

test('Flammen: Kreuz mit Formen, feste Blöcke halten, Dauer', () => {
  const { sim, z, i } = arena(); z.feld[i(6, 3)] = FELD.FEST;
  sim.zuende(sim.legeBombe(null, { x: 6, y: 4, weite: 2 }));
  assert.equal(z.flammen.length, 7); assert.equal(flamme(z, i(6, 4)).form, 2 | 4 | 8); assert.equal(flamme(z, i(7, 4)).form, 8 | 2); assert.equal(flamme(z, i(8, 4)).form, 8);
  assert.equal(flamme(z, i(6, 5)).form, 1 | 4); assert.equal(flamme(z, i(6, 3)), undefined);
  laufe(sim, R.flamme - 1); assert.equal(z.flammen.length, 7); laufe(sim, 1); assert.equal(z.flammen.length, 0);
});

test('Überlappende Flammen vereinigen Form und längere Restzeit', () => {
  const { sim, z, i } = arena(); sim.zuende(sim.legeBombe(null, { x: 5, y: 4, weite: 1 })); laufe(sim, 10);
  assert.equal(flamme(z, i(6, 4)).form, 8); sim.zuende(sim.legeBombe(null, { x: 6, y: 5, weite: 1 }));
  assert.equal(flamme(z, i(6, 4)).form, 8 | 4); assert.equal(flamme(z, i(6, 4)).rest, R.flamme); assert.equal(z.flammen.filter(f => f.i === i(6, 4)).length, 1);
});

test('Weiche Blöcke stoppen, brennen und legen ihr Ding frei; Kaktus geht hindurch', () => {
  for (const stachel of [0, 1]) {
    const { sim, z, i } = arena(); z.feld[i(5, 4)] = z.feld[i(6, 4)] = FELD.WEICH; sim.versteckt[i(5, 4)] = DING.tempo;
    sim.zuende(sim.legeBombe(null, { x: 4, y: 4, weite: 4, stachel }));
    assert.equal(z.brennt.length, 1 + stachel); assert.equal(!!flamme(z, i(7, 4)), !!stachel); assert.equal(z.feld[i(5, 4)], FELD.WEICH);
    const l = laufe(sim, R.flamme); assert.equal(z.feld[i(5, 4)], FELD.LEER); assert.equal(z.feld[i(6, 4)], stachel ? FELD.LEER : FELD.WEICH);
    assert.equal(hat(l, 'weg').length, 1 + stachel); assert.equal(sim.dingAuf(i(5, 4)), DING.tempo);
  }
});

test('Offene Dinge verbrennen, ein Haken darf sie retten', () => {
  const { sim, z, i } = arena(); sim.legeDing(i(5, 4), DING.bombe); sim.zuende(sim.legeBombe(null, { x: 4, y: 4 }));
  assert.equal(z.dinge.length, 0); assert.deepEqual(hat(sim.nimmEreignisse(), 'dingweg'), [['dingweg', i(5, 4)]]);
  const rufe = []; sim.haken.push({ beiDingBrand: (_, k, r) => { rufe.push([k, r]); return true; } });
  sim.legeDing(i(7, 4), DING.bombe); sim.legeDing(i(6, 3), DING.weite); sim.zuende(sim.legeBombe(null, { x: 6, y: 4, weite: 3 }));
  assert.deepEqual(rufe, [[i(6, 3), 1], [i(7, 4), 2]]); assert.equal(z.dinge.length, 2); assert.equal(hat(sim.nimmEreignisse(), 'dingweg').length, 0);
});

test('Kettenreaktion mit Verzögerung', () => {
  const { sim } = arena(); for (const x of [2, 4, 6]) sim.legeBombe(null, { x, y: 4, weite: 2, zuender: x === 2 ? 1 : 500 });
  const wann = []; for (let k = 1; k < 30; k++) if (hat(laufe(sim, 1), 'bumm').length) wann.push(k);
  assert.deepEqual(wann, [1, 1 + R.kette, 1 + 2 * R.kette]);
});

/* ---------- Treten, Werfen, Fernzünden ---------- */
test('Treten: rollt mit richtigem Tempo und hält mittig vor dem Hindernis', () => {
  const { sim, z, p, i } = arena([[2, 4], [12, 8]]); z.feld[i(9, 4)] = FELD.FEST; const b = sim.legeBombe(null, { x: 3, y: 4, zuender: 900 });
  laufe(sim, 5, { 0: { r: 2 } }); assert.equal(b.r, 0, 'ohne Stiefel bleibt sie liegen'); assert.equal(p[0].x, 2);
  p[0].stiefel = 1; const l = laufe(sim, 1, { 0: { r: 2 } }); assert.deepEqual(hat(l, 'tritt'), [['tritt', 3, 4]]);
  laufe(sim, 19); assert.ok(Math.abs(b.x - (3 + 20 * R.rollen / TPS)) < 1e-3); laufe(sim, 60); assert.deepEqual([b.x, b.y, b.r], [8, 4, 0]); assert.ok(b.rest < 830, 'Zünder läuft weiter');
});

test('Rollende Bombe hält vor Bombe und Figur', () => {
  const { sim, z } = arena([[2, 2], [8, 4]]); const a = sim.legeBombe(null, { x: 3, y: 4, zuender: 900 }), b = sim.legeBombe(null, { x: 3, y: 6, zuender: 900 }); sim.legeBombe(null, { x: 7, y: 6, zuender: 900 });
  assert.ok(sim.rolle(a, 2) && sim.rolle(b, 2)); laufe(sim, 80); assert.deepEqual([a.x, a.r, b.x, b.r], [7, 0, 6, 0]); assert.equal(sim.rolle(b, 2), false); assert.equal(z.bomben.length, 3);
});

test('Rollen aus schiefer Lage: erst zur Feldmitte, dann abbiegen; liegende bleiben unberührt', () => {
  const { sim } = arena(); const b = sim.legeBombe(null, { x: 3, y: 4, zuender: 900 }); b.x = 3.3; laufe(sim, 5); assert.equal(b.x, 3.3);
  assert.ok(sim.rolle(b, 3)); laufe(sim, 60); assert.deepEqual([b.x, b.y, b.r], [3, 8, 0]);
  sim.rolle(b, 2); laufe(sim, 6); sim.rolle(b, 1); laufe(sim, 90); assert.deepEqual([b.x, b.y, b.r], [4, 0, 0]);
});

test('Rollende Bombe geht in der Flamme hoch', () => {
  const { sim } = arena(); const a = sim.legeBombe(null, { x: 2, y: 4, zuender: 900 }); sim.zuende(sim.legeBombe(null, { x: 5, y: 4, weite: 1 })); sim.nimmEreignisse(); sim.rolle(a, 2);
  assert.equal(hat(laufe(sim, 25), 'bumm').length, 1);
});

test('Aktion hält die eigene rollende Bombe auf einer Feldmitte an', () => {
  const { sim, p } = arena([[2, 4], [12, 8]]); p[0].stiefel = 1; const b = sim.legeBombe(p[0], { x: 3, y: 4, zuender: 900 }); sim.rolle(b, 2); laufe(sim, 13); laufe(sim, 1, { 0: { r: 0, a: true } }); laufe(sim, 10);
  assert.equal(b.r, 0); assert.ok(Number.isInteger(b.x) && b.x < 7);
});

test('Werfen: drei Felder über Hindernisse, Zünder steht im Flug still', () => {
  const { sim, z, p, i } = arena([[2, 4], [12, 8]]); z.feld[i(3, 4)] = z.feld[i(4, 4)] = FELD.FEST; Object.assign(p[0], { schleuder: 1, blick: 2 });
  const b = sim.legeBombe(p[0]), rest = b.rest; sim.nimmEreignisse(); let l = laufe(sim, 1, { 0: { r: 0, a: true } }); assert.equal(hat(l, 'wurf').length, 1); assert.ok(b.flug);
  l = laufe(sim, R.wurfDauer); assert.deepEqual(hat(l, 'landet'), [['landet', 5, 4]]); assert.equal(b.flug, null); assert.ok(b.rest >= rest - 2);
});

test('Werfen: belegtes Ziel überhüpfen, am Rand gegenüber wieder herein, volle Reihe endet', () => {
  const { sim, z, i } = arena([[0, 0], [6, 4]]); z.feld[i(5, 4)] = FELD.WEICH; const b = sim.legeBombe(null, { x: 2, y: 4, zuender: 900 }); sim.wirf(b, 2, 3); laufe(sim, 90); assert.deepEqual([b.x, b.y, b.flug], [7, 4, null]);
  sim.wirf(b, 2, 3); laufe(sim, 40); assert.equal(b.x, 10); sim.wirf(b, 2, 3); laufe(sim, 60); assert.deepEqual([b.x, b.y], [0, 4]);
  sim.wirf(b, 1, 3); laufe(sim, 40); assert.deepEqual([b.x, b.y], [0, 1]);
  for (let x = 0; x < 13; x++) z.feld[i(x, 1)] = FELD.FEST; sim.wirf(b, 2, 3); const l = laufe(sim, 700); assert.equal(hat(l, 'verpufft').length, 1); assert.equal(z.bomben.length, 0);
});

test('Fernzündung: Knopf, älteste zuerst, Notbremse, Ausscheiden', () => {
  const { sim, z, p } = arena([[2, 4], [12, 8]]); Object.assign(p[0], { fern: 1, bomben: 3 }); sim.legeBombe(p[0], { x: 5, y: 0 }); sim.legeBombe(p[0], { x: 9, y: 0 }); sim.nimmEreignisse();
  assert.equal(hat(laufe(sim, R.zuender + 30), 'bumm').length, 0); assert.deepEqual(hat(laufe(sim, 1, { 0: { r: 0, a: true } }), 'bumm').map(e => e[1]), [5]);
  assert.equal(hat(laufe(sim, sek(12)), 'bumm').length, 1, 'Notbremse');
  sim.legeBombe(p[0], { x: 9, y: 0 }); sim.toete(p[0], 1); assert.equal(z.bomben.length, 1); assert.equal(hat(laufe(sim, R.kette + 1), 'bumm').length, 1);
});

/* ---------- Dinge, Treffer, Leiden ---------- */
test('Dinge wirken, Obergrenzen gelten, nimmStufe nimmt nur Aufgesammeltes', () => {
  const { sim, p, i } = arena([[2, 4], [12, 8]]); assert.equal(sim.nimmStufe(p[0], DING.weite), false);
  for (const id of ['bombe', 'weite', 'tempo', 'stiefel', 'schleuder', 'stachel', 'fern', 'schild', 'super']) { sim.legeDing(i(2, 4), DING[id]); assert.deepEqual(hat(laufe(sim, 1), 'ding'), [['ding', 0, DING[id], 2, 4]]); assert.ok(p[0][id === 'bombe' ? 'bomben' : id] >= 1, id); }
  assert.equal(sim.nimmStufe(p[0], DING.weite), true); assert.equal(p[0].weite, R.weiteAnfang);
  for (let k = 0; k < 20; k++) for (const id of ['bombe', 'weite', 'tempo']) sim.gib(p[0], DING[id]);
  assert.deepEqual([p[0].bomben, p[0].weite, p[0].tempo], [DINGE[0].max, DINGE[1].max, DINGE[2].max]); assert.equal(sim.legeBombe(p[0]).weite, 13, 'Vollfett');
});

test('Treffer nach dem Feld der Figurenmitte', () => {
  const { sim, p } = arena([[4.4, 4], [4.6, 4], [12, 8]]); sim.zuende(sim.legeBombe(null, { x: 2, y: 4, weite: 2 }));
  const l = laufe(sim, 1); assert.equal(p[0].lebt, false); assert.equal(p[1].lebt, true); assert.ok(p[0].totSeit >= 0); assert.deepEqual(hat(l, 'tod').map(e => e[1]), [0]);
});

test('Topfdeckel fängt einen Treffer, danach Schonzeit', () => {
  const { sim, p } = arena([[4, 4], [12, 8]]); p[0].schild = 1; sim.zuende(sim.legeBombe(null, { x: 3, y: 4, weite: 2 }));
  const l = laufe(sim, R.flamme + 2); assert.equal(hat(l, 'schild').length, 1); assert.ok(p[0].lebt && p[0].schutz > 0 && !p[0].schild);
  laufe(sim, R.schutz); sim.zuende(sim.legeBombe(null, { x: 3, y: 4, weite: 2 })); laufe(sim, 1); assert.equal(p[0].lebt, false);
});

test('Leiden: enden von selbst, Durchfall legt, Ladehemmung sperrt, Rohrkrepierer kürzt', () => {
  const { sim, p, z, i } = arena([[4, 4], [12, 8]]); p[0].weite = 6; const setz = id => sim.leide(p[0], LEIDEN_NR[id]);
  setz('sperre'); assert.equal(sim.legeBombe(p[0]), null); setz('mickrig'); const b = sim.legeBombe(p[0]); assert.equal(b.weite, 1); z.bomben.length = 0; laufe(sim, 1);
  setz('schiss'); assert.equal(hat(laufe(sim, 1), 'bombe').length, 1); z.bomben.length = 0; setz('lahm'); laufe(sim, R.leiden - 1); assert.ok(p[0].leiden); laufe(sim, 1); assert.equal(p[0].leiden, 0);
  sim.legeDing(i(4, 4), DING.pech); const l = laufe(sim, 1); assert.equal(hat(l, 'leiden').length, 1); assert.ok(p[0].leiden >= 1 && p[0].leiden <= 6);
});

test('Leiden: verkehrte Richtung nur bei Menschen, Tempo stimmt', () => {
  const { sim, p } = arena([[4, 2], [4, 6]], { spieler: [figur(0), figur(1, { ki: 1 })] }); for (const q of p) sim.leide(q, LEIDEN_NR.dreh);
  laufe(sim, 10, { 0: { r: 2 }, 1: { r: 2 } }); assert.ok(p[0].x < 4); assert.ok(p[1].x > 4);
  p[1].x = 4; sim.leide(p[1], LEIDEN_NR.lahm); laufe(sim, 30, { 1: { r: 2 } }); assert.ok(Math.abs(p[1].x - 4 - R.tempoLahm / 2) < 1e-3);
});

test('Anstecken bei Berührung, nur mit der Restzeit', () => {
  const { sim, p } = arena([[4, 4], [4.6, 4], [6, 4]]); sim.leide(p[0], 1, 100); const l = laufe(sim, 1);
  assert.equal(p[1].leiden, 1); assert.ok(p[1].leidenRest < 100); assert.equal(p[2].leiden, 0); assert.equal(hat(l, 'leiden').filter(e => e[1] === 1).length, 1);
  assert.equal(hat(laufe(sim, 400), 'leiden').length, 0); assert.ok(p.every(q => q.leiden === 0));
});

test('Ausgeschiedene streuen einen Teil ihrer Dinge auf freie Felder', () => {
  const { sim, z, p } = arena([[4, 4], [12, 8], [12, 0]]); for (let k = 0; k < 6; k++) sim.gib(p[0], DING.weite); sim.toete(p[0], 1);
  assert.equal(z.dinge.length, 3); assert.equal(new Set(z.dinge.map(d => d.i)).size, 3); assert.ok(z.dinge.every(d => z.feld[d.i] === FELD.LEER && d.art === DING.weite));
});

/* ---------- Torschluss, Rundenende, Geister ---------- */
test('Torschluss: Wer als Letzter steht, wird im Nachlauf nicht noch erschlagen', () => {
  const { sim, z, p, i } = arena([[6, 4], [0, 0]]); z.rest = 0; laufe(sim, 5); sim.lassFallen(i(6, 4), FELD.FEST); assert.ok(z.schatten.length);
  sim.toete(p[1], -1); const l = laufe(sim, sek(3)); assert.ok(sim.vorbei); assert.equal(hat(l, 'faellt').length, 0); assert.ok(p[0].lebt); assert.deepEqual(sim.sieger, [p[0].id]);
});
test('Torschluss: Schatten warnt, Block zerquetscht trotz Topfdeckel, Bomben und Dinge weg', () => {
  const { sim, z, p, i } = arena([[4, 4], [12, 8], [12, 0]]); p[0].schild = 1; sim.legeBombe(null, { x: 5, y: 4 }); sim.legeDing(i(6, 4), 1);
  for (const x of [4, 5, 6]) sim.lassFallen(i(x, 4), FELD.FEST); assert.equal(z.schatten.length, 3); laufe(sim, R.schatten - 1); assert.ok(p[0].lebt);
  const l = laufe(sim, 1); assert.equal(p[0].lebt, false); assert.equal(hat(l, 'faellt').length, 3); assert.equal(z.bomben.length + z.dinge.length, 0); assert.equal(z.feld[i(5, 4)], FELD.FEST);
});

test('Torschluss: von außen nach innen, Kern bleibt, zuletzt fällt alles', () => {
  for (const m of Object.values(ARENEN)) for (const welt of WELTIDS) {
    const sim = new Sim({ welt, ...m, saat: 4, spieler: [figur(0), figur(1)], cfg: { zeit: 1 } }), z = sim.zustand, cx = (m.w - 1) / 2, cy = (m.h - 1) / 2;
    const mitte = [...z.feld.keys()].find(i => z.feld[i] !== FELD.FEST && Math.abs(i % m.w - cx) <= 2 && Math.abs(((i / m.w) | 0) - cy) <= 1);
    for (const p of z.spieler) Object.assign(p, { x: mitte % m.w, y: (mitte / m.w) | 0, schutz: 1e9 });
    let l = laufe(sim, sek(1)); assert.equal(hat(l, 'torschluss').length, 1); let k = 0; l = [];
    while (sim._spirale.length && k++ < 9000) l.push(...laufe(sim, 1)); l.push(...laufe(sim, R.schatten + 5));
    assert.equal(hat(l, 'faellt')[0][1] < m.w, true, 'beginnt außen'); assert.ok(z.spieler.every(p => p.lebt), `${welt}: Mitte hält zunächst`); assert.ok([...z.feld].filter(f => f !== FELD.FEST).length >= 6);
    laufe(sim, sek(20) + 16 * R.torschluss + R.schatten + sek(2)); assert.ok(sim.vorbei, welt);
  }
});

test('Rundenende: Nachlauf, Sieger, Unentschieden', () => {
  let { sim, p } = arena(); assert.equal(sim.entschieden, false); sim.toete(p[0], 1); laufe(sim, sek(1.2)); assert.equal(sim.vorbei, false); assert.equal(sim.entschieden, true);
  const l = laufe(sim, 1); assert.ok(sim.vorbei); assert.deepEqual(sim.sieger, [1]); assert.deepEqual(hat(l, 'rundenende'), [['rundenende', [1]]]);
  sim.schritt({}); assert.equal(sim.toete(p[1]), false, 'nach dem Ende stirbt niemand mehr');
  ({ sim, p } = arena()); sim.toete(p[0], 1); laufe(sim, 30); sim.toete(p[1], 0); laufe(sim, 60); assert.ok(sim.vorbei); assert.deepEqual(sim.sieger, []);
});

test('Rundenende: Teams und Menschen gegen Computer', () => {
  let { sim, p } = arena([[0, 0], [12, 8], [12, 0], [0, 8]], { cfg: { modus: 'teams' } }); sim.toete(p[1]); laufe(sim, 90); assert.equal(sim.vorbei, false); sim.toete(p[3]); sim.toete(p[0]); laufe(sim, 90); assert.deepEqual(sim.sieger, [0, 2]);
  ({ sim, p } = arena([[0, 0], [12, 8], [12, 0]], { cfg: { modus: 'menschen' }, spieler: [figur(0, { team: 0 }), figur(1, { team: 0 }), figur(2, { ki: 1, team: 1 })] })); p[1].ki = 1; laufe(sim, 90); assert.equal(sim.vorbei, false, 'Bot übernimmt, Seite bleibt'); sim.toete(p[2]); laufe(sim, 90); assert.deepEqual(sim.sieger, [0, 1]);
});

test('Geister: laufen auf dem Ring, werfen Bömbchen, leben nicht wieder auf', () => {
  const { sim, z, p } = arena([[3, 1], [12, 8], [12, 0]], { cfg: { geister: true } }); sim.toete(p[0], 1); const l = laufe(sim, 100); assert.equal(hat(l, 'geist').length, 1); assert.ok(p[0].geist && !p[0].lebt); assert.equal(p[0].y, -1);
  const w = wuerfel(5), seiten = new Set(); let r = 2; for (let k = 0; k < 6000; k++) { if (k % 60 === 0) r = 1 + w.zahl(4); sim.schritt({ 0: { r } }); assert.ok(p[0].x === -1 || p[0].x === z.w || p[0].y === -1 || p[0].y === z.h); assert.ok(p[0].x >= -1 && p[0].x <= z.w && p[0].y >= -1 && p[0].y <= z.h); seiten.add(p[0].y === -1 ? 'o' : p[0].y === z.h ? 'u' : p[0].x === -1 ? 'l' : 'r'); }
  assert.ok(seiten.size > 1, 'kommt um die Ecke'); const a = arena([[3, 1], [12, 8], [12, 0]], { cfg: { geister: true } }); a.sim.toete(a.p[0], 1); laufe(a.sim, 100 + R.geisterPause); Object.assign(a.p[0], { x: 5, y: -1 });
  laufe(a.sim, 1, { 0: { r: 0, b: true } }); const b = a.z.bomben[0]; assert.deepEqual([b.art, b.weite], [2, 1]); laufe(a.sim, 40); assert.deepEqual([b.x, b.y], [5, 2]);
  laufe(a.sim, 1, { 0: { r: 0, b: true } }); assert.equal(a.z.bomben.length, 1, 'Pause'); Object.assign(a.p[1], { x: 5, y: 3 }); laufe(a.sim, 90); assert.equal(a.p[1].lebt, false); assert.equal(a.p[0].lebt, false);
});

/* ---------- Ganze Runden ---------- */
function runde(s, bis = 30000) {
  const n = 2 + s % 7, m = s % 3 ? ARENEN.klein : ARENEN.gross, z = wuerfel(s + 9), r = Array(n).fill(0), prot = [];
  const sim = new Sim({ welt: WELTIDS[s % 8], ...m, saat: s, cfg: { zeit: 60, geister: s % 2 === 0, dinge: s % 3, modus: ['alle', 'teams', 'menschen'][s % 5 % 3] }, spieler: Array.from({ length: n }, (_, i) => figur(i, { ki: i % 2 ? 1 : -1 })) });
  if (s % 4 === 0) for (const p of sim.zustand.spieler) Object.assign(p, { stiefel: 1, schleuder: 1, bomben: 5, schild: 1, fern: s % 8 ? 1 : 0 });
  let k = 0; while (!sim.vorbei && k++ < bis) {
    const e = new Map(); for (let i = 0; i < n; i++) { if (z() < 0.08) r[i] = z.zahl(5); e.set(i, { r: r[i], b: z() < 0.02, a: z() < 0.05 }); }
    sim.schritt(e); prot.push(...sim.nimmEreignisse());
    if (k % 20 === 0) pruefe(sim.zustand);
  }
  return { sim, k, prot };
}
function pruefe(z) {
  for (const p of z.spieler) {
    for (const f of ['x', 'y', 'rv', 'leidenRest', 'schutz', 'gelegt']) assert.ok(Number.isFinite(p[f]), `Figur.${f}`);
    if (p.lebt) assert.ok(p.x >= 0 && p.y >= 0 && p.x <= z.w - 1 && p.y <= z.h - 1 && (Number.isInteger(p.x) || Number.isInteger(p.y)));
  }
  for (const b of z.bomben) { assert.ok(Number.isFinite(b.x) && Number.isFinite(b.y) && Number.isFinite(b.rest)); if (!b.flug) assert.equal(z.feld[Math.round(b.y) * z.w + Math.round(b.x)], FELD.LEER); }
  for (const d of z.dinge) assert.equal(z.feld[d.i], FELD.LEER);
  for (const q of z.brennt) assert.equal(z.feld[q.i], FELD.WEICH);
  assert.equal(new Set(z.dinge.map(d => d.i)).size, z.dinge.length); assert.equal(new Set(z.flammen.map(f => f.i)).size, z.flammen.length);
}
test('200 wilde Zufallsrunden laufen sauber zu Ende', () => { for (let s = 0; s < 200; s++) assert.ok(runde(s).sim.vorbei, `Runde ${s} endet nicht`); });

test('Gleiche Saat und Eingaben ergeben dieselbe Runde', () => {
  for (const s of [0, 4, 9, 16]) { const a = runde(s), b = runde(s); assert.equal(a.k, b.k); assert.deepEqual(a.prot, b.prot); assert.deepEqual(a.sim.zustand, b.sim.zustand); }
  assert.notDeepEqual(new Sim({ welt: 'mond', saat: 1, spieler: [figur(0)] }).zustand.feld, new Sim({ welt: 'mond', saat: 2, spieler: [figur(0)] }).zustand.feld);
});

test('Tempo: ein Schritt mit 8 Figuren bleibt weit unter 0,1 ms', () => {
  const sim = new Sim({ welt: 'teich', ...ARENEN.gross, saat: 3, cfg: { dinge: 2 }, spieler: Array.from({ length: 8 }, (_, i) => figur(i)) }), z = wuerfel(1); for (const p of sim.zustand.spieler) Object.assign(p, { schutz: 1e9, bomben: 6, weite: 6, stiefel: 1 });
  const t = performance.now(), n = 6000; for (let k = 0; k < n; k++) { const e = {}; for (let i = 0; i < 8; i++) e[i] = { r: z.zahl(5), b: z() < 0.05, a: false }; sim.schritt(e); sim.nimmEreignisse(); }
  const ms = (performance.now() - t) / n; assert.ok(ms < 0.1, `${ms} ms`);
});

/* ---------- Einhängepunkte ---------- */
test('Einhängepunkte: Reihenfolge, Tritt übernehmen, Abprallen, Tod und Feld weg', () => {
  const { sim, z, p, i } = arena([[2, 4], [12, 8], [12, 0]]), rufe = []; p[0].stiefel = 1; let eigenerTritt = true;
  sim.haken.push({ vorher: () => { rufe.push('vorher'); }, nachher: () => { rufe.push('nachher'); }, tritt: () => eigenerTritt, prallt: () => true, beiTod: (_, q) => { rufe.push('tod' + q.id); }, beiFeldWeg: (_, k) => { rufe.push('weg' + k); } });
  const b = sim.legeBombe(null, { x: 3, y: 4, zuender: 900 }); let l = laufe(sim, 1, { 0: { r: 2 } }); assert.equal(b.r, 0); assert.equal(hat(l, 'tritt').length, 1); assert.deepEqual(rufe, ['vorher', 'nachher']);
  eigenerTritt = false; laufe(sim, 1, { 0: { r: 2 } }); assert.equal(b.r, 2); laufe(sim, 80); assert.equal(b.r, 4, 'am Rand umgedreht');
  z.feld[i(6, 7)] = FELD.WEICH; sim.zuende(sim.legeBombe(null, { x: 6, y: 6, weite: 1 })); laufe(sim, R.flamme); assert.ok(rufe.includes('weg' + i(6, 7))); sim.toete(p[2]); assert.ok(rufe.includes('tod2'));
});

test('Teams starten auf getrennten Hälften', () => {
  for (const { w, h } of Object.values(ARENEN)) for (let saat = 0; saat < 24; saat++) {
    const z = new Sim({ welt: WELTIDS[saat % 8], w, h, saat, cfg: { modus: 'teams' }, spieler: [0, 1, 2, 3].map(k => figur(k)) }).zustand, x = t => z.spieler.filter(p => p.team === t).map(p => p.x);
    assert.ok(Math.max(...x(0)) < Math.min(...x(1)) || Math.max(...x(1)) < Math.min(...x(0)));
  }
});

test('Zusagen an die Vorhersage: Geisterlauf braucht nur zustand, Leiden endet vor dem Laufen, starr danach', () => {
  const g = { x: 5, y: -1, blick: 3, laeuft: false }; Sim.prototype._geistLaeuft.call({ zustand: { w: 13, h: 9 } }, g, 2); assert.ok(g.x > 5 && g.y === -1);
  const { sim, p } = arena([[4, 4], [12, 8]]); sim.leide(p[0], LEIDEN_NR.lahm, 1); laufe(sim, 1, { 0: { r: 2 } }); assert.ok(Math.abs(p[0].x - 4 - R.tempoGrund / TPS) < 1e-3);
  Object.assign(p[0], { x: 4, starr: 1 }); laufe(sim, 1, { 0: { r: 2 } }); assert.equal(p[0].x, 4); assert.equal(p[0].starr, 0);
});

test('Quer getretene rollende Bombe meldet den Tritt nur einmal', () => {
  const { sim, p } = arena([[4, 3], [12, 8]]); p[0].stiefel = 1; const b = sim.legeBombe(null, { x: 3, y: 4, zuender: 900 }); sim.rolle(b, 2); laufe(sim, 5); assert.ok(b.x > 3.5 && b.x < 4);
  const l = laufe(sim, 12, { 0: { r: 3 } }); assert.equal(hat(l, 'tritt').length, 1); assert.equal(b.x, 4); assert.equal(b.r, 3); laufe(sim, 60); assert.deepEqual([b.x, b.y, b.r], [4, 8, 0]);
});
