import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../docs/js/sim.js';
import { EIGENHEIT, TAKT, gleite, vorhersage } from '../docs/js/eigenheiten.js';
import { REGEL } from '../docs/js/regeln.js';
import { WELTIDS } from '../docs/js/welten.js';
import { FELD, BODEN, DING, REGELN, REGELWERK as R, RX, RY, sek, wuerfel } from '../docs/js/konfig.js';

const neu = (welt, { regel = null, n = 2, gross = false, saat = 5, cfg = {} } = {}) => new Sim({
  welt, w: gross ? 17 : 13, h: gross ? 11 : 9, saat, regel, cfg: { eigenheiten: true, ...cfg }, spieler: Array.from({ length: n }, (_, id) => ({ id, ki: -1 })),
});
const lauf = (sim, n, e = {}) => { const l = []; for (let k = 0; k < n && !sim.vorbei; k++) { sim.schritt(typeof e === 'function' ? e(k) : e); l.push(...sim.nimmEreignisse()); } return l; };
/* Alles frei, Figuren in die Ecken, unverwundbar */
function leer(sim, { boden = false } = {}) {
  const z = sim.zustand; z.feld.fill(FELD.LEER); sim.versteckt.fill(-1); if (!boden) z.boden.fill(0);
  z.spieler.forEach((p, k) => { p.x = k % 2 ? z.w - 1 : 0; p.y = k % 4 > 1 ? 0 : z.h - 1; p.schutz = 1e6; }); return z;
}
const bombe = (sim, x, y, opt = {}) => sim.legeBombe(null, { x, y, ...opt });
const arten = (l, a) => l.filter(e => e[0] === a);

/* ---------- Eigenheiten ---------- */
test('Jede Welt hat eine Eigenheit, jede Regel einen Eintrag', () => {
  assert.deepEqual(Object.keys(EIGENHEIT).sort(), [...WELTIDS].sort());
  assert.deepEqual(Object.keys(REGEL).sort(), REGELN.map(r => r.id).sort());
});

test('Böden sind punktsymmetrisch, nie auf festen Blöcken oder Starts', () => {
  for (const [welt, von, bis] of [['teich', 1, 4], ['kuehlschrank', 5, 5], ['finanzamt', 6, 6]]) for (const gross of [false, true]) for (let saat = 1; saat <= 12; saat++) {
    const sim = neu(welt, { gross, saat, n: gross ? 8 : 4 }), z = sim.zustand, n = z.boden.length; let da = 0;
    for (let i = 0; i < n; i++) {
      const b = z.boden[i], g = z.boden[n - 1 - i]; if (!b) { assert.equal(g, 0); continue; } da++;
      assert.ok(b >= von && b <= bis); assert.notEqual(z.feld[i], FELD.FEST); assert.equal(g, b <= 4 ? (b + 1) % 4 + 1 : b);
    }
    for (const s of sim.karte.starts) assert.equal(z.boden[s.y * z.w + s.x], 0);
    assert.ok(welt === 'finanzamt' ? da === 4 : da >= n * 0.12, `${welt} ${gross} ${saat}: nur ${da} Felder`);
  }
});

test('Teich: Strömung läuft in geschlossenen Bahnen und trägt Bomben mit', () => {
  const sim = neu('teich'), z = sim.zustand;
  for (let i = 0; i < z.boden.length; i++) if (z.boden[i]) assert.ok(z.boden[i + RY[z.boden[i]] * z.w + RX[z.boden[i]]] > 0, 'Bahn endet im Nichts');
  leer(sim, { boden: true }); const i = z.boden.findIndex((b, k) => b && !z.spieler.some(p => p.y * z.w + p.x === k)), b = bombe(sim, i % z.w, (i / z.w) | 0), ziel = vorhersage(z, b, 150);
  let groesster = 0, x = b.x, y = b.y; lauf(sim, 150, () => { groesster = Math.max(groesster, Math.abs(b.x - x) + Math.abs(b.y - y)); x = b.x; y = b.y; return {}; });
  assert.ok(groesster < 0.06, 'gleitet weich'); assert.ok(Math.abs(b.x - ziel.x) + Math.abs(b.y - ziel.y) <= 1.01, 'Vorhersage stimmt ungefähr');
  assert.ok(Math.abs(b.x - i % z.w) + Math.abs(b.y - ((i / z.w) | 0)) > 0.5);
});

test('Gleitende Bombe: Tritt quer dazu landet sauber auf dem Gitter', () => {
  const sim = neu('teich'), z = leer(sim), b = bombe(sim, 4, 4); assert.ok(gleite(sim, b, 2, 1.43)); lauf(sim, 12); assert.ok(b.x > 4.1 && b.x < 4.5);
  const p = z.spieler[0]; p.x = 4; p.y = 5; p.stiefel = 1; lauf(sim, 40, { 0: { r: 1 } });
  assert.equal(b.x, 4); assert.ok(b.y < 3, 'rollt nach oben');
});

test('Gleitende Bombe kehrt um, wenn ihr Ziel zugeht', () => {
  for (const r of [1, 2, 3, 4]) {
    const sim = neu('teich'), z = leer(sim), b = bombe(sim, 5, 4); gleite(sim, b, r, 1.43); lauf(sim, 8); z.feld[(4 + RY[r]) * z.w + 5 + RX[r]] = FELD.WEICH;
    lauf(sim, 60, () => { assert.equal(Math.round(b.x) + Math.round(b.y) * 100, 405); return {}; }); assert.deepEqual([b.x, b.y], [5, 4]);
  }
});

test('Kühlschrank: Warnung, dann dunkel, dann wieder hell', () => {
  const sim = neu('kuehlschrank'), z = leer(sim), t = TAKT.dunkel; let l = lauf(sim, t.erst - 5);
  assert.deepEqual(arten(l, 'warnung').map(e => e[1]), ['dunkel']); assert.equal(z.dunkel, 0); assert.ok(z.warnung.rest <= t.vor);
  l = lauf(sim, 5 + t.blende + 10); assert.equal(z.dunkel, 1); assert.equal(z.warnung, null); assert.deepEqual(arten(l, 'dunkel'), [['dunkel', 1]]);
  l = lauf(sim, t.dauer + t.blende); assert.equal(z.dunkel, 0); assert.deepEqual(arten(l, 'dunkel'), [['dunkel', 0]]);
});

test('Rohrpost: Figuren und rollende Bomben reisen mit', () => {
  const sim = neu('finanzamt'), z = leer(sim); z.rohre = [{ x: 3, y: 2 }, { x: 8, y: 6 }];
  const p = z.spieler[0]; p.x = 1; p.y = 2; const l = lauf(sim, 40, { 0: { r: 2 } }), rohr = arten(l, 'rohr');
  assert.deepEqual(rohr[0], ['rohr', 0, 3, 2, 8, 6]); assert.equal(p.y, 6);
  p.x = 0; p.y = 8; p.rohr = 0; const b = bombe(sim, 1, 2); sim.rolle(b, 2); const m = lauf(sim, 30);
  assert.deepEqual(arten(m, 'rohr')[0], ['rohr', -1, 3, 2, 8, 6]); assert.equal(b.y, 6); assert.ok(b.x > 8 && Number.isFinite(b.x)); assert.equal(b.r, 2);
});

test('Rohrpost: jedes Rohr ist frei und hat einen Winkel zum Ausweichen', () => {
  for (let saat = 1; saat <= 20; saat++) for (const gross of [false, true]) {
    const sim = neu('finanzamt', { saat, gross, n: gross ? 8 : 4 }), z = sim.zustand; assert.equal(z.rohre.length, 4);
    for (const q of z.rohre) { assert.ok(sim.frei(q.x, q.y)); const o = r => sim.frei(q.x + RX[r], q.y + RY[r]); assert.ok((o(1) || o(3)) && (o(2) || o(4))); }
  }
});

test('Saugroboter frisst, zupft mit Ruhepause und spuckt bei Explosion alles aus', () => {
  const sim = neu('wohnzimmer'), z = leer(sim), w = z.wesen[0]; w.x = 6; w.y = 4; sim.legeDing(4 * z.w + 8, DING.bombe);
  const l = lauf(sim, sek(5)); assert.equal(arten(l, 'sauger').length, 1); assert.equal(w.voll, 1); assert.equal(z.dinge.length, 0);
  const p = z.spieler[0]; p.schutz = 0; sim.gib(p, DING.tempo); sim.gib(p, DING.tempo); assert.equal(p.tempo, 2);
  const m = lauf(sim, sek(2), () => { p.x = Math.round(w.x); p.y = Math.round(w.y); return {}; });
  assert.equal(p.tempo, 1); assert.equal(arten(m, 'gezupft').length, 1); assert.equal(w.voll, 2); assert.ok(p.lebt); p.x = 0; p.y = 8; p.schutz = 1e6;
  bombe(sim, Math.round(w.x), Math.round(w.y), { zuender: 1, weite: 1 }); const k = lauf(sim, 60);
  assert.equal(arten(k, 'saugerkaputt').length, 1); assert.ok(w.kaputt > 0); assert.equal(w.voll, 0); assert.equal(z.dinge.length, 2);
  const x = w.x; lauf(sim, 60); assert.equal(w.x, x); lauf(sim, sek(5)); assert.equal(w.kaputt, 0);
});

test('Saugroboter schubst liegende Bomben los', () => {
  const sim = neu('wohnzimmer'), z = leer(sim), w = z.wesen[0]; w.x = 2; w.y = 4; w.r = 2; lauf(sim, sek(2) - 1); w.x = 2; w.y = 4; w.r = 2; sim.eigen.dreh = 0;
  z.feld.fill(FELD.FEST); for (let x = 0; x < z.w; x++) z.feld[4 * z.w + x] = FELD.LEER; z.spieler.forEach(p => { p.x = 0; p.y = 4; });
  const b = bombe(sim, 5, 4, { zuender: sek(6) }); lauf(sim, sek(4)); assert.ok(b.x > 8, `Bombe bei ${b.x}`);
});

test('Mond: alle treten, Bomben fliegen über Hindernisse, Dinge werden geschubst', () => {
  const sim = neu('mond'), z = leer(sim), p = z.spieler[0]; assert.ok(z.spieler.every(q => q.stiefel === 1));
  p.x = 3; p.y = 4; const b = bombe(sim, 4, 4); z.feld[4 * z.w + 5] = z.feld[4 * z.w + 6] = FELD.FEST;
  lauf(sim, 5, { 0: { r: 2 } }); assert.ok(b.flug); lauf(sim, sek(1)); assert.deepEqual([b.x, b.y, b.flug], [7, 4, null]);
  z.bomben.length = 0; sim.legeDing(2 * z.w + 5, DING.tempo); bombe(sim, 4, 2, { zuender: 1, weite: 2 });
  const l = lauf(sim, 3); assert.equal(arten(l, 'dingweg').length, 0); assert.deepEqual(z.dinge, [{ i: 2 * z.w + 7, art: DING.tempo }]);
});

test('Schleudergang: alle liegenden Bomben rollen gemeinsam bis zum Hindernis', () => {
  const sim = neu('waschsalon'), z = leer(sim), t = TAKT.schleuder; z.spieler.forEach((p, k) => { p.x = k ? 12 : 0; p.y = 4; });
  let l = lauf(sim, t.erst - 5); assert.equal(arten(l, 'warnung').length, 1); const r = z.warnung.r; assert.ok(r >= 1 && r <= 4);
  const bs = [bombe(sim, 5, 2), bombe(sim, 6, 2), bombe(sim, 6, 3), bombe(sim, 5, 3)]; l = lauf(sim, sek(2)); assert.deepEqual(arten(l, 'schleuder'), [['schleuder', r]]);
  for (const b of bs) assert.ok(r === 1 ? b.y <= 1 : r === 3 ? b.y >= 7 : r === 2 ? b.x >= 11 : b.x <= 1, `${r}: ${b.x},${b.y}`);
});

test('Wellenbad: Welle schiebt Figuren und nimmt Bomben ein bis zwei Felder mit', () => {
  const sim = neu('freibad'), z = leer(sim), t = TAKT.welle; lauf(sim, t.erst - 5); const r = z.warnung.r, p = z.spieler[0], b = bombe(sim, 6, 4); p.x = 4; p.y = 4;
  const l = lauf(sim, sek(2.2)); assert.deepEqual(arten(l, 'welle'), [['welle', r]]); assert.equal(z.welle, null);
  const wegB = Math.abs(b.x - 6) + Math.abs(b.y - 4), wegP = (p.x - 4) * RX[r] + (p.y - 4) * RY[r]; assert.ok(wegB >= 1 && wegB <= 2, `Bombe ${wegB}`); assert.equal(b.r, 0); assert.ok(wegP > 1, `Figur ${wegP}`);
});

test('Wuchern: Hecke kommt mit Vorwarnung zurück, aber nie auf etwas drauf', () => {
  const sim = neu('schrebergarten'), z = sim.zustand; z.spieler.forEach(p => { p.schutz = 1e6; }); lauf(sim, 1);
  const p = z.spieler[0], weg = []; for (let i = 0; i < z.feld.length && weg.length < 6; i++) if (z.feld[i] === FELD.WEICH && Math.abs(i % z.w - p.x) + Math.abs(((i / z.w) | 0) - p.y) > 4) weg.push(i);
  for (const i of weg) { sim.versteckt[i] = -1; sim._entzuende(i, 0); } const l = lauf(sim, sek(1)); assert.equal(arten(l, 'weg').length, 6);
  sim.legeDing(weg[0], DING.bombe); let gesehen = 0; const m = lauf(sim, sek(27), () => { gesehen = Math.max(gesehen, z.sprossen.length); return {}; });
  assert.ok(gesehen > 0); assert.equal(arten(m, 'spross').length, 5); assert.equal(arten(m, 'gewachsen').length, 5); assert.equal(z.feld[weg[0]], FELD.LEER);
  for (const [, i] of arten(m, 'gewachsen')) assert.ok(m.findIndex(e => e[0] === 'spross' && e[1] === i) < m.findIndex(e => e[0] === 'gewachsen' && e[1] === i));
});

/* ---------- Verrückte Runden ---------- */
test('Riesenwumms, Espresso, Flummi stellen die Runde um', () => {
  const s = neu('teich', { regel: 'riesen' }); assert.ok(s.zustand.spieler.every(p => p.weite === 10 && p.super)); assert.ok(![...s.versteckt].includes(DING.weite));
  const t = neu('teich', { regel: 'turbo' }); assert.equal(t.legeBombe(t.zustand.spieler[0]).zuender, sek(1.5));
  const f = neu('teich', { regel: 'flummi' }), z = leer(f); assert.ok(z.spieler.every(p => p.stiefel === 1));
  const b = bombe(f, 6, 4); f.rolle(b, 2); let kehrt = 0, r = b.r; const l = lauf(f, sek(2.9), () => { if (b.r !== r) { kehrt++; r = b.r; } return {}; }); assert.ok(kehrt >= 1); assert.ok(b.r, 'rollt noch'); assert.ok(arten(l, 'prallt').length >= 1);
});

test('Heiße Kartoffel: folgt dem Träger, wechselt bei Berührung, explodiert, kommt wieder', () => {
  const sim = neu('teich', { regel: 'kartoffel', n: 3, cfg: { eigenheiten: false } }), z = leer(sim); z.spieler.forEach((p, k) => { p.x = [0, 6, 12][k]; p.y = 8; });
  lauf(sim, sek(2.6)); const b = z.bomben.find(q => q.art === 1), a = z.spieler.find(p => p.kartoffel); assert.ok(b && a); assert.equal(b.weite, 2); assert.ok(b.zuender >= sek(7) && b.zuender <= sek(11));
  assert.ok(sim.frei(a.x, a.y), 'blockiert niemanden');
  a.y = 4; lauf(sim, 1); assert.equal(b.y, 4); lauf(sim, sek(0.8)); const n = z.spieler.find(p => p !== a); n.x = a.x; n.y = a.y;
  lauf(sim, 1); assert.equal(n.kartoffel, 1); assert.equal(a.kartoffel, 0); assert.equal(b.besitzer, a.id);
  lauf(sim, sek(0.6)); assert.equal(n.kartoffel, 1, 'Schonfrist'); a.y = 0;
  n.schutz = 0; const l = lauf(sim, sek(12)); assert.equal(n.lebt, false); assert.deepEqual(arten(l, 'tod').map(e => e.slice(0, 3)), [['tod', n.id, a.id]]); assert.equal(arten(l, 'kartoffel').length >= 1, true, 'die nächste kommt');
});

test('Heiße Kartoffel lässt den Sieger in Ruhe', () => {
  const sim = neu('teich', { regel: 'kartoffel' }); lauf(sim, sek(3)); const a = sim.zustand.spieler.find(p => p.kartoffel), b = sim.zustand.spieler.find(p => !p.kartoffel);
  sim.zustand.bomben[0].rest = 20; sim.toete(b, -1); lauf(sim, sek(2)); assert.ok(a.lebt); assert.deepEqual(sim.sieger, [a.id]);
});

test('Bomben mit Beinen warten kurz und laufen dann los, aber nicht dem Besitzer ins Versteck', () => {
  const sim = neu('mond', { regel: 'beine', cfg: { eigenheiten: false } }), z = leer(sim), b = bombe(sim, 6, 4, { zuender: sek(6) }); lauf(sim, sek(0.75)); assert.deepEqual([b.x, b.y], [6, 4]);
  let weg = 0, x = b.x, y = b.y; lauf(sim, sek(4), () => { weg += Math.abs(b.x - x) + Math.abs(b.y - y); x = b.x; y = b.y; return {}; }); assert.ok(weg > 4.5 && weg < 6.5, `gelaufen ${weg}`);
  z.bomben.length = 0; z.feld.fill(FELD.FEST); for (const i of [0, 1, z.w]) z.feld[i] = FELD.LEER; const p = z.spieler[0]; p.x = 0; p.y = 1; z.spieler[1].x = 0; z.spieler[1].y = 1;
  const c = sim.legeBombe(p, { x: 1, y: 0 }); lauf(sim, sek(2.4)); assert.deepEqual([c.x, c.y], [1, 0]);
});

test('Sperrmüll: fällt mit Vorwarnung, nie auf Figuren, höchstens 45 % belegt', () => {
  const sim = neu('mond', { regel: 'regen', n: 2, cfg: { eigenheiten: false } }), z = sim.zustand; z.spieler.forEach(p => { p.schutz = 1e6; });
  const boden = z.feld.reduce((n, f) => n + (f !== FELD.FEST), 0); let schatten = 0, meist = 0;
  assert.equal(arten(lauf(sim, sek(4.9)), 'faellt').length, 0);
  const l = lauf(sim, sek(70), () => { schatten = Math.max(schatten, z.schatten.length); meist = Math.max(meist, z.feld.reduce((n, f) => n + (f === FELD.WEICH), 0)); return {}; });
  assert.ok(schatten > 0); assert.ok(arten(l, 'faellt').length > 8); assert.equal(arten(l, 'tod').length, 0); assert.ok(meist <= boden * 0.45 + 1e-9);
});

/* ---------- Dauerlauf ---------- */
function zufallsrunde(welt, regel, saat) {
  const gross = saat % 2 === 0, sim = neu(welt, { regel, gross, saat, n: gross ? 8 : 4, cfg: { zeit: 60, geister: true } }), z = sim.zustand, wurf = wuerfel(saat * 77), e = {}; let pruef = 0;
  z.spieler.forEach((p, k) => { p.stiefel = p.schleuder = 1; p.bomben = 3; p.schutz = k % 2 ? 900 : 0; e[p.id] = { r: 0 }; });
  while (!sim.vorbei) {
    assert.ok(z.tick < sek(180), `${welt}/${regel}/${saat} endet nicht`);
    for (const p of z.spieler) { const q = e[p.id]; if (wurf() < 0.12) q.r = wurf.zahl(5); q.b = wurf() < 0.02; q.a = wurf() < 0.03; }
    sim.schritt(e); const belegt = new Set();
    for (const p of z.spieler) if (p.lebt) assert.ok(Number.isFinite(p.x + p.y) && (Number.isInteger(p.x) || Number.isInteger(p.y)), `Figur ${welt}/${regel}: ${p.x},${p.y}`);
    for (const b of z.bomben) {
      assert.ok(Number.isFinite(b.x + b.y + b.rest), `Bombe ${welt}/${regel}`); if (b.flug || b.art === 1) continue; const i = Math.round(b.y) * z.w + Math.round(b.x);
      assert.ok(Number.isInteger(b.x) || Number.isInteger(b.y)); assert.ok(!belegt.has(i), `zwei Bomben auf einem Feld ${welt}/${regel}/${saat}`); belegt.add(i); assert.equal(z.feld[i], FELD.LEER);
    }
    for (const w of z.wesen) assert.ok(Number.isInteger(w.x) || Number.isInteger(w.y));
    pruef = (Math.imul(pruef, 31) + z.tick % 7 + Math.round(z.spieler.reduce((s, p) => s + p.x * 100 + p.y * 10, 0)) + z.bomben.length) | 0;
  }
  return pruef + ':' + z.tick + ':' + sim.sieger.join();
}
for (const welt of WELTIDS) test(`Dauerlauf ${welt} mit allen Regeln: sauber, endlich und wiederholbar`, () => {
  for (const regel of [null, ...REGELN.map(r => r.id)]) for (let saat = 1; saat <= 3; saat++) { const a = zufallsrunde(welt, regel, saat); if (saat === 1) assert.equal(zufallsrunde(welt, regel, saat), a, `${welt}/${regel} nicht wiederholbar`); }
});
