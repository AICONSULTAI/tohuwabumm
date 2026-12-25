/* Die beiden letzten Endgegner der Reise, ohne Bild: Oberfinanzrat Dr. Wühl und das Unbekannte Fladen-Objekt */
import test from 'node:test'; import assert from 'node:assert/strict';
import { Sim } from '../docs/js/sim.js'; import { CFG, FELD, TAT, RX, RY, arenaFuer, sek, wuerfel } from '../docs/js/konfig.js'; import { ETAPPEN, KAPITEL } from '../docs/js/reise/etappen.js';
import { WUEHL, feldVon } from '../docs/js/reise/kapitel/finanzamt.js'; import { FLADEN, KREIS } from '../docs/js/reise/kapitel/mond.js';

const AMT = 27, MOND = 31, KNAPP = sek(0.8);
function baue(nr, n = 1, staerke = 1, saat = 7) {
  const E = ETAPPEN[nr], { w, h } = arenaFuer(n <= 2 ? 4 : 8), spieler = Array.from({ length: n }, (_, i) => ({ id: i, name: 'P' + i, farbe: i, hut: 0, team: 0, ki: -1 }));
  return new Sim({ welt: E.welt, w, h, spieler, saat, regel: E.regel, etappe: E, cfg: { ...CFG, modus: 'reise', zeit: 6000, eigenheiten: E.eigenheit, geister: true, staerke } });
}
const bis = (s, ja, max = sek(60)) => { const ev = []; for (let k = 0; k < max && !s.vorbei; k++) { if (ja()) return ev; for (const p of s.zustand.spieler) p.schutz = 60; s.schritt({}); ev.push(...s.nimmEreignisse()); } assert.ok(ja(), 'nicht eingetreten'); return ev; };
const art = (ev, a) => ev.filter(e => e[0] === a);
/* Alles, was zahlen soll, ist auch eine Zahl */
function heil(z, wo) {
  for (const q of z.wesen) { for (const k of ['id', 'typ', 'x', 'y', 'r', 'hp', 'max', 'tat', 'uhr', 'gross', 'immun']) assert.ok(Number.isFinite(q[k]), `${wo}: ${q.art}.${k} ist ${q[k]}`); if (q.art === 'boss') { const g = q.gross / 2 - 0.5; assert.ok(q.x >= g && q.y >= g && q.x <= z.w - 1 - g && q.y <= z.h - 1 - g, wo + ': Endgegner außerhalb'); assert.ok(q.tat >= 0 && q.tat <= 13); } }
  for (const q of z.zonen) assert.ok(q.i >= 0 && q.i < z.feld.length && Number.isFinite(q.warn) && Number.isFinite(q.heiss) && z.feld[q.i] !== FELD.FEST, wo + ': Zone');
  for (const b of z.bomben) assert.ok(Number.isFinite(b.x) && Number.isFinite(b.y), wo + ': Bombe');
}

/* Kommt man in fünf Feldern aus allem heraus, was gerade angekündigt ist, ohne durch Brennendes oder den Endgegner zu müssen? */
const nebenan = (b, p) => !b.harmlos && Math.abs(p.x - b.x) < b.gross / 2 + 0.3 && Math.abs(p.y - b.y) < b.gross / 2 + 0.3;
function ausweg(z, b, p, zonen = z.zonen) {
  const zone = new Map(zonen.map(q => [q.i, q])), start = feldVon(z, p), da = new Set([start]); let rand = [start]; if (!zone.has(start)) return true;
  for (let n = 0; n < 5; n++) { const neu = []; for (const i of rand) for (let r = 1; r <= 4; r++) { const X = i % z.w + RX[r], Y = ((i / z.w) | 0) + RY[r], j = Y * z.w + X; if (X < 0 || Y < 0 || X >= z.w || Y >= z.h || da.has(j) || z.feld[j] !== FELD.LEER || nebenan(b, { x: X, y: Y }) || (zone.has(j) && !zone.get(j).warn) || z.bomben.some(o => !o.flug && feldVon(z, o) === j)) continue; if (!zone.has(j)) return true; da.add(j); neu.push(j); } rand = neu; }
  return false;
}

test('Beide Endgegner laufen durch, kündigen alles mindestens 0,8 s an und lassen jedem einen Ausweg', () => {
  for (const [nr, n, staerke] of [[AMT, 1, 2], [AMT, 4, 1], [MOND, 1, 2], [MOND, 4, 1]]) {
    const s = baue(nr, n, staerke, 11 + n), z = s.zustand, b = s.reise.boss, wo = `${nr}/${n}P/Stufe ${staerke}`, w = wuerfel(nr + n), r = new Array(n).fill(0), da = new Map(), taten = new Set(); let geschosse = 0, sprung = 0;
    for (let k = 0; k < sek(150) && !s.vorbei; k++) {
      const e = {}; for (let i = 0; i < n; i++) { z.spieler[i].schutz = 60; if (w() < 0.08) r[i] = w.zahl(5); e[i] = { r: r[i], b: w() < 0.01 }; }
      if (k % sek(25) === 0) b.hp = Math.max(1, Math.ceil(b.max * [1, 1, 0.6, 0.6, 0.3, 0.3][sprung++ % 6]));                         // alle Abschnitte sehen
      if (b.hp < 3) b.hp = 3;
      const ausgeholt = b.tat === WUEHL.WURF ? b.uhr + 1 : 0; s.schritt(e); s.nimmEreignisse(); taten.add(b.tat); if (k % 10 === 0) heil(z, wo);
      const frisch = new Set(), neu = new Set(); for (const q of z.zonen) { neu.add(q.i); if (!da.has(q.i)) { assert.ok(q.warn >= KNAPP - 1, `${wo}: Zone erst ${q.warn} Schritte vorher`); da.set(q.i, k); frisch.add(q.i); } } for (const i of da.keys()) if (!neu.has(i)) da.delete(i);
      if (frisch.size) for (const p of z.spieler) if (!nebenan(b, p)) assert.ok(ausweg(z, b, p) || !ausweg(z, b, p, z.zonen.filter(q => !frisch.has(q.i))), `${wo}: kein Ausweg bei ${feldVon(z, p)}, Tat ${b.tat}, Schritt ${k}`);
      for (const q of z.wesen) if (q.art === 'geschoss' && !q.gesehen) { q.gesehen = true; geschosse++; assert.ok(b.tat === TAT.ANGRIFF && ausgeholt >= KNAPP, wo + ': Stempel ohne Ausholen'); }
      for (const q of z.schatten) assert.ok(q.gesehen || q.rest >= KNAPP); for (const q of z.schatten) q.gesehen = true;
    }
    assert.ok(!s.vorbei, wo + ': lief bis zum Schluss');
    for (const t of nr === AMT ? Object.values(WUEHL) : Object.values(FLADEN).filter(t => t !== FLADEN.KREISEL && t !== FLADEN.KREISEL_LINKS)) assert.ok(taten.has(t), `${wo}: Tat ${t} kam nie vor`);
    if (nr === AMT) assert.ok(geschosse > 6); else assert.ok(taten.has(FLADEN.KREISEL) || taten.has(FLADEN.KREISEL_LINKS));
  }
});
test('Dr. Wühl: jedes Feld liegt nah an einem Platz ohne Tresor, dort und nur dort kommt er hoch', () => {
  for (const n of [1, 4]) { const s = baue(AMT, n), z = s.zustand, b = s.reise.boss; let mal = 0; for (const p of z.spieler) p.schutz = 9999;
    for (let k = 0; k < sek(80) && mal < 5; k++) { for (const p of z.spieler) p.schutz = 60; s.schritt({}); s.nimmEreignisse(); if (b.tat === WUEHL.KOMMTHOCH && b.uhr === 0) { mal++; for (const i of s.reise.unter(b)) assert.equal(z.feld[i], FELD.LEER); assert.equal(s.reise.unter(b).length, 4); } } assert.ok(mal >= 5); }
});
test('Dr. Wühl: unten unverwundbar und harmlos; sitzt er beim Auftauchen auf einer Bombe, zählt sie doppelt und er ist benommen', () => {
  const s = baue(AMT), z = s.zustand, b = s.reise.boss, p = z.spieler[0]; bis(s, () => b.tat === WUEHL.SPUR && b.uhr > 10); const hp = b.hp;
  assert.equal(s.reise.verwunde(b, 1, 0), false); assert.equal(b.hp, hp); p.schutz = 0; const alt = [p.x, p.y]; p.x = Math.round(b.x); p.y = Math.round(b.y); s.reise._beruehrung(); assert.ok(p.lebt, 'unter der Erde tut er nichts'); [p.x, p.y] = alt;
  bis(s, () => b.tat === WUEHL.BEBEN); assert.ok(z.zonen.length > 0); const i = z.zonen[0].i, x = i % z.w, y = (i / z.w) | 0; for (const o of z.bomben.slice()) s._entferne(o); s.legeBombe(p, { x, y });
  const ev = bis(s, () => b.tat !== WUEHL.BEBEN); assert.equal(b.tat, TAT.BETAEUBT); assert.equal(b.hp, hp - 2); assert.equal(art(ev, 'bumm').length, 1, 'zündet sofort'); assert.equal(z.bomben.length, 0);
});
test('Dr. Wühl: ein gewöhnlicher Treffer zählt einfach, danach gräbt er sich ein', () => {
  const s = baue(AMT), b = s.reise.boss; bis(s, () => b.tat === TAT.NORMAL && b.uhr > 5); const hp = b.hp; assert.ok(s.reise.verwunde(b, 1, 0)); assert.equal(b.hp, hp - 1); bis(s, () => b.tat === WUEHL.GRAEBT, sek(3));
});
test('Fladen-Objekt: Klappe zu prallt ab, Klappe auf trifft, und eine hochgezogene Bombe trifft doppelt', () => {
  const s = baue(MOND), z = s.zustand, b = s.reise.boss, p = z.spieler[0]; bis(s, () => b.tat === TAT.NORMAL && b.uhr > 5); const hp = b.hp;
  assert.equal(s.reise.verwunde(b, 1, 0), false); assert.equal(b.hp, hp); b.immun = 0; bis(s, () => b.tat === FLADEN.KLAPPE); assert.ok(z.zonen.some(q => q.art === 0 && q.warn >= KNAPP));
  const i = z.zonen.find(q => q.art === 0 && z.feld[q.i] === FELD.LEER && Math.hypot(q.i % z.w - b.x, ((q.i / z.w) | 0) - b.y) > 1.5).i; assert.ok(s.legeBombe(p, { x: i % z.w, y: (i / z.w) | 0 }));
  const ev = bis(s, () => b.hp < hp, sek(4)); assert.equal(b.hp, hp - 2); assert.equal(b.tat, TAT.BETAEUBT); assert.equal(z.bomben.length, 0, 'verschluckt'); assert.equal(z.zonen.filter(q => q.art === 0).length, 0, 'der Strahl geht aus'); assert.equal(art(ev, 'bosstreffer').length, 1);
  b.immun = 0; assert.ok(s.reise.verwunde(b, 1, 0), 'benommen ist die Klappe offen'); assert.equal(b.hp, hp - 3);
});
test('Fladen-Objekt: Der kreisende Strahl läuft im Takt des Bildes, und hinter Käse ist man sicher', () => {
  const s = baue(MOND, 1, 1, 5), z = s.zustand, b = s.reise.boss; b.stufe = 2; b.nr = 0; b.hp = Math.max(1, Math.floor(b.max * 0.25)); bis(s, () => (b.tat === FLADEN.KREISEL || b.tat === FLADEN.KREISEL_LINKS) && b.uhr === sek(1) + 1);
  const dreh = b.tat === FLADEN.KREISEL ? 1 : -1, w0 = Math.atan2(RY[b.r], RX[b.r]), licht = new Set(b.licht), heiss = new Set(); assert.ok(licht.size > 15); let gemessen = 0;
  bis(s, () => { for (const q of z.zonen) if (q.art === 2) { licht.add(q.i); if (!q.warn && !heiss.has(q.i)) { heiss.add(q.i); const soll = w0 + dreh * (b.uhr + q.heiss / 2 - KREIS.anlauf) / KREIS.runde * Math.PI * 2, ist = Math.atan2(((q.i / z.w) | 0) - b.y, q.i % z.w - b.x), ab = Math.abs(Math.atan2(Math.sin(ist - soll), Math.cos(ist - soll))); assert.ok(ab < 0.12, `Feld ${q.i} brennt ${ab.toFixed(2)} neben dem Strahl`); gemessen++; } } return b.tat === FLADEN.OFFEN; }, sek(12));
  assert.ok(gemessen > 15); let schatten = 0; for (let i = 0; i < z.feld.length; i++) if (z.feld[i] === FELD.LEER && !licht.has(i) && Math.hypot(i % z.w - b.x, ((i / z.w) | 0) - b.y) > 2.2) schatten++; assert.ok(schatten >= 4, 'Schattenplätze: ' + schatten);
});
test('Beide sind mit ehrlich gelegten Bomben zu besiegen, danach ist die Etappe geschafft', () => {
  for (const nr of [AMT, MOND]) {
    const s = baue(nr, 2, 1, 3), z = s.zustand, b = s.reise.boss, B = KAPITEL[ETAPPEN[nr].kapitel].boss, p = z.spieler[0], ev = []; let gelegt = 0; if (nr === MOND) s.toete(z.spieler[1], -1);
    for (let k = 0; k < sek(400) && !s.vorbei; k++) {
      for (const q of z.spieler) if (q.lebt) q.schutz = Math.max(q.schutz, 60); s.schritt({}); ev.push(...s.nimmEreignisse());
      if (B.koeder.includes(b.tat) && b.uhr === 5 && b.tat !== WUEHL.SPUR) { const ziel = z.zonen.find(q => q.art === 0 && z.feld[q.i] === FELD.LEER && s.frei(q.i % z.w, (q.i / z.w) | 0)); if (ziel && s.legeBombe(p, { x: ziel.i % z.w, y: (ziel.i / z.w) | 0 })) gelegt++; }
    }
    assert.ok(s.vorbei && s.geschafft, `${nr}: nicht besiegt, Kraft ${b.hp}`); assert.ok(gelegt > 3); assert.equal(art(ev, 'bosstot').length, 1); if (nr === MOND) assert.ok(z.spieler.every(q => q.lebt), 'zum Abgang sind alle da');
  }
});
test('Was die Computer lesen, stimmt mit treffer() überein', () => {
  for (const nr of [AMT, MOND]) { const s = baue(nr), b = s.reise.boss, B = KAPITEL[ETAPPEN[nr].kapitel].boss; for (let t = 0; t <= 13; t++) { if (t === TAT.KOMMT || t === TAT.STIRBT || t === TAT.HOLTAUS || (nr === MOND && t === TAT.ANGRIFF) || (nr === AMT && t > 11)) continue; b.tat = t; assert.equal(B.treffer(s.reise, b, 0) !== false, B.wund.includes(t), `${nr} Tat ${t}`); } }
});
test('Abschnittswechsel des Fladen-Objekts: tobt, wirft Geschenke ab, und Porto gibt es genau einmal', () => {
  const s = baue(MOND), b = s.reise.boss, ev = []; for (const teil of [0.6, 0.3]) { bis(s, () => b.tat === TAT.NORMAL); b.hp = Math.max(1, Math.floor(b.max * teil)); ev.push(...bis(s, () => b.tat === FLADEN.TOBT)); ev.push(...bis(s, () => b.tat !== FLADEN.TOBT)); }
  assert.equal(art(ev, 'streut').length, 4); assert.equal(art(ev, 'streut').filter(e => e[3] === 11).length, 1); assert.equal(b.stufe, 2);
});
