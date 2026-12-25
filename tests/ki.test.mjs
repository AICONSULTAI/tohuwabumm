import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../docs/js/sim.js';
import { Ki } from '../docs/js/ki.js';
import { WELTIDS } from '../docs/js/welten.js';
import { ARENEN, DING, FELD, sek } from '../docs/js/konfig.js';

const figur = (id, ki, team = -1) => ({ id, name: 'F' + id, farbe: id, hut: 0, team, ki });
/* Leere Arena, nur die festen Blöcke der Karte bleiben stehen. orte: Startfelder, ki -1 = steht still */
function arena(orte, { staerke = [], ...mehr } = {}) {
  const sim = new Sim({ welt: 'mond', w: 13, h: 9, saat: 5, cfg: { modus: 'alle' }, spieler: orte.map((_, i) => figur(i, staerke[i] ?? -1)), ...mehr }), z = sim.zustand;
  for (let i = 0; i < z.feld.length; i++) if (z.feld[i] === FELD.WEICH) z.feld[i] = FELD.LEER;
  sim.versteckt.fill(-1); z.dinge.length = 0; orte.forEach(([x, y], i) => Object.assign(z.spieler[i], { x, y, schutz: 0 }));
  return { sim, z, p: z.spieler };
}
/* Spielt mit den Bots, bis die Runde aus ist oder die Schritte um sind; ruft je Tod f(opfer, täter) */
function spiele(sim, saat, schritte, f = () => {}, je = null) {
  const z = sim.zustand, kis = z.spieler.map(p => (p.ki >= 0 ? new Ki(p.id, p.ki, saat * 31 + p.id) : null));
  for (let t = 0; t < schritte && !sim.vorbei; t++) {
    const e = {}; if (je) je(z, kis, e); else for (const k of kis) if (k && z.spieler[k.id].lebt) e[k.id] = k.denke(z);
    sim.schritt(e); for (const v of sim.nimmEreignisse()) if (v[0] === 'tod') f(v[1], v[2]);
  }
  return sim;
}
const runde = (g, staerken, mehr = {}) => {
  const n = staerken.length, { w, h } = n <= 4 ? ARENEN.klein : ARENEN.gross, { cfg = {}, teams, welt = WELTIDS[g % WELTIDS.length], ...rest } = mehr;
  return new Sim({ welt, w, h, saat: 4000 + g * 7919, cfg: { zeit: 90, modus: teams ? 'teams' : 'alle', ...cfg }, regel: null, spieler: staerken.map((s, i) => figur(i, s, teams ? i % 2 : -1)), ...rest });
};
/* Kommt die Figur zu Fuß auf ein Feld, das keine liegende Bombe trifft? Eingemauerte Lagen prüfen nichts */
function ausweg(z, p, weite) {
  const heiss = new Set(), bomben = new Set(z.bomben.map(b => b.y * z.w + b.x)), leer = (x, y) => x >= 0 && y >= 0 && x < z.w && y < z.h && z.feld[y * z.w + x] === FELD.LEER;
  for (const b of z.bomben) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let n = 0; n <= weite && leer(b.x + dx * n, b.y + dy * n); n++) heiss.add((b.y + dy * n) * z.w + b.x + dx * n);
  const weg = new Set([Math.round(p.y) * z.w + Math.round(p.x)]);
  for (const i of weg) { if (!heiss.has(i)) return true; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = (i % z.w) + dx, y = ((i / z.w) | 0) + dy; if (leer(x, y) && !bomben.has(y * z.w + x)) weg.add(y * z.w + x); } }
  return false;
}
const abbild = z => JSON.stringify(z, (_, v) => (ArrayBuffer.isView(v) ? [...v] : v));

test('Flucht: fremde Bomben neben dem Bot kosten ihn nicht das Leben', () => {
  let tot = [0, 0, 0], faelle = 0;
  for (let g = 0; g < 40; g++) {
    for (const s of [0, 1, 2]) {
      const orte = [[4, 4], [12, 0]], { sim, z, p } = arena(orte, { staerke: [s] }), frei = []; let i = 0;
      for (let y = 1; y < 8; y++) for (let x = 1; x < 12; x++) if (z.feld[y * z.w + x] === FELD.LEER) frei.push([x, y]);
      [p[0].x, p[0].y] = frei[(g * 13) % frei.length];
      for (const [x, y] of frei) if (i < 3 && Math.abs(x - p[0].x) + Math.abs(y - p[0].y) <= 2 && (x * 3 + y + g) % 3 === 0 && sim.legeBombe(null, { x, y, weite: 3 })) i++;
      if (!ausweg(z, p[0], 3)) continue; if (s === 2) faelle++;
      p[0].bomben = 0; spiele(sim, g, sek(4)); if (!p[0].lebt) tot[s]++;
    }
  }
  assert.ok(faelle >= 30, `nur ${faelle} brauchbare Lagen`);
  assert.equal(tot[2], 0, `Nervensäge stirbt in ${tot[2]} von ${faelle} Lagen`);
  assert.ok(tot[1] <= 6, `Nachbar stirbt in ${tot[1]} von ${faelle} Lagen`);
  assert.ok(tot[0] >= tot[2], 'die Schlafmütze ist nicht die bessere Flüchterin');
});

test('In einer Sackgasse ohne Ausweg legt kein Bot eine Bombe', () => {
  for (const s of [1, 2]) for (let g = 0; g < 6; g++) {
    const { sim, z, p } = arena([[0, 0], [12, 8]], { staerke: [s] });
    for (const i of [2, z.w, z.w + 1, 2 * z.w]) if (z.feld[i] === FELD.LEER) z.feld[i] = FELD.WEICH;       // nur (0,0) und (1,0) sind offen
    spiele(sim, g, sek(8)); assert.ok(p[0].lebt, `Stärke ${s}, Saat ${g}`); assert.equal(p[0].gelegt, 0);
  }
});

test('Allein mit Blöcken: Bots räumen auf und sprengen sich dabei nicht selbst', () => {
  for (const [s, erlaubt] of [[2, 0], [1, 1]]) {
    let eigen = 0, weg = 0;
    for (let g = 0; g < 16; g++) {
      const sim = runde(g, [s, -1]), z = sim.zustand, weich = () => z.feld.reduce((n, f) => n + (f === FELD.WEICH), 0), vorher = weich();
      spiele(sim, g, sek(40), (wer, von) => { if (wer === 0 && von === 0) eigen++; }); weg += vorher - weich();
    }
    assert.ok(eigen <= erlaubt, `Stärke ${s}: ${eigen} von 16 sterben an der eigenen Bombe`);
    assert.ok(weg / 16 >= 8, `Stärke ${s}: nur ${(weg / 16).toFixed(1)} Blöcke je Runde`);
  }
});

test('Bots holen Dinge, die offen herumliegen', () => {
  for (const s of [1, 2]) { const { sim, z, p } = arena([[0, 0], [12, 8]], { staerke: [s] }), vorher = p[0].bomben; sim.legeDing(4, DING.bombe); assert.equal(z.dinge.length, 1); spiele(sim, 3, sek(10)); assert.ok(p[0].bomben > vorher, `Stärke ${s}`); }
});

test('Stärkeordnung: Nervensäge vor Nachbar vor Schlafmütze', () => {
  for (const [stark, schwach] of [[2, 1], [1, 0]]) {
    const siege = {}; const dauer = [];
    for (let g = 0; g < 40; g++) {
      const st = g % 2 ? [stark, schwach, stark, schwach] : [schwach, stark, schwach, stark], sim = spiele(runde(g, st), g, sek(200));
      dauer.push(sim.zustand.tick); if (sim.sieger.length === 1) { const s = st[sim.sieger[0]]; siege[s] = (siege[s] || 0) + 1; }
    }
    dauer.sort((a, b) => a - b); const m = dauer[20] / 60;
    assert.ok((siege[stark] || 0) >= 1.6 * (siege[schwach] || 0), `${stark} gegen ${schwach}: ${JSON.stringify(siege)}`);
    assert.ok(m > 35 && m < 130, `Rundendauer im Mittel ${m.toFixed(0)} s`);
  }
});

test('Teams: Partner werden seltener getroffen als Gegner', () => {
  let freund = 0, feind = 0;
  for (let g = 0; g < 12; g++) { const sim = runde(g, [2, 2, 2, 2], { teams: true }); spiele(sim, g, sek(150), (wer, von) => { if (von >= 0 && von !== wer) (wer % 2 === von % 2 ? freund++ : feind++); }); }
  assert.ok(feind >= 3 * freund, `Partner ${freund}, Gegner ${feind}`);
});

test('Denken verändert den Zustand nicht und hängt nur an der Saat', () => {
  const lauf = (g, saat) => {
    const sim = runde(g, [2, 1, 0, 2], { cfg: { eigenheiten: true, geister: true }, regel: ['flummi', 'beine', 'kartoffel', 'nebel'][g % 4] });
    spiele(sim, saat, sek(30), undefined, (z, kis, e) => {
      const pruefen = z.tick % 7 === 0, vorher = pruefen && abbild(z);
      for (const k of kis) if (z.spieler[k.id].lebt || z.spieler[k.id].geist) e[k.id] = k.denke(z);
      if (pruefen) assert.equal(abbild(z), vorher, `Zustand verändert bei Schritt ${z.tick}`);
    });
    return abbild(sim.zustand);
  };
  for (let g = 0; g < 8; g++) assert.equal(lauf(g, 9), lauf(g, 9), `Welt ${WELTIDS[g]}`);
  assert.notEqual(lauf(0, 9), lauf(0, 10));
});

test('Zeitbudget: acht Bots bleiben je Schritt weit unter einer halben Millisekunde', () => {
  let ms = 0, n = 0;
  for (let g = 0; g < 4; g++) spiele(runde(g, Array(8).fill(2), { cfg: { eigenheiten: true } }), g, sek(60), undefined, (z, kis, e) => {
    const t = performance.now(); for (const k of kis) if (z.spieler[k.id].lebt) e[k.id] = k.denke(z); if (z.tick > 120) { ms += performance.now() - t; n++; }
  });
  assert.ok(ms / n < 0.35, `${(ms / n).toFixed(3)} ms je Schritt`);
});
