import test from 'node:test'; import assert from 'node:assert/strict';
import { bewege } from '../docs/js/bewegung.js'; import { LEIDEN, wuerfel, FELD, BODEN } from '../docs/js/konfig.js';

const w = 13, h = 9, feld = new Uint8Array(w * h); for (let y = 1; y < h; y += 2) for (let x = 1; x < w; x += 2) feld[y * w + x] = FELD.FEST;
const umg = o => ({ w, h, feld, bomben: [], tick: 0, ...o }), figur = o => ({ x: 4, y: 4, blick: 3, tempo: 0, leiden: 0, starr: 0, rr: 0, rv: 0, rohr: 0, ki: -1, ...o });
const DREH = LEIDEN.findIndex(l => l?.id === 'dreh');

test('Spiegelwelt und „Linksrum ist rechts“ treffen nur Menschen', () => {
  for (const [was, u, l] of [['spiegel', { regel: 'spiegel' }, 0], ['dreh', {}, DREH]]) for (const ki of [-1, 0, 1, 2]) {
    const p = figur({ ki, leiden: l }); bewege(p, 2, umg(u)); assert.equal(Math.sign(p.x - 4), ki < 0 ? -1 : 1, `${was}, ki ${ki}`);
  }
  const p = figur({ leiden: DREH }); bewege(p, 2, umg({ regel: 'spiegel' })); assert.ok(p.x > 4, 'doppelt gedreht hebt sich auf');
});

test('Figuren bleiben auf Gitterlinien und in freien Feldern, auch auf Eis und in der Strömung', () => {
  for (const code of [BODEN.NORMAL, BODEN.EIS, BODEN.STROM_RECHTS, BODEN.STROM_HOCH]) {
    const z = wuerfel(7 + code), u = umg({ boden: new Uint8Array(w * h).fill(code) }), p = figur({ x: 0, y: 0, tempo: 8 }); let r = 0;
    for (let i = 0; i < 60000; i++) {
      if (z() < 0.08) r = z.zahl(5); bewege(p, r, u); const X = Math.round(p.x), Y = Math.round(p.y);
      assert.ok(Math.abs(p.x - X) < 1e-5 || Math.abs(p.y - Y) < 1e-5); assert.ok(p.x >= 0 && p.y >= 0 && p.x <= w - 1 && p.y <= h - 1 && feld[Y * w + X] === FELD.LEER);
    }
  }
});

test('Bomben versperren den Weg, die heiße Kartoffel nicht', () => {
  for (const [art, weit] of [[0, false], [1, true], [2, false]]) {
    const p = figur({ x: 2, y: 4 }), u = umg({ bomben: [{ id: 1, x: 4, y: 4, art, flug: null }] }); let stoss = 0;
    for (let i = 0; i < 60; i++) stoss = bewege(p, 2, u).stoss || stoss;
    assert.equal(p.x > 4, weit, `art ${art}: x ${p.x}`); assert.equal(stoss, weit ? 0 : 2);
  }
  const p = figur({ x: 4, y: 4 }); bewege(p, 2, umg({ bomben: [{ id: 1, x: 4, y: 4, art: 0, flug: null }] })); assert.ok(p.x > 4, 'von der eigenen Bombe herunterlaufen geht');
});
