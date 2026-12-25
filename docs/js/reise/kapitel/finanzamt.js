/* Kapitel 7: Maulwurf-Finanzamt */
import { FELD, DING, TAT, RX, RY, sek } from '../../konfig.js';

/* ---------- Gemeinsames für die beiden letzten Endgegner ---------- */
/* Vorlauf einer Ausholbewegung in Schritten, je nach Schwierigkeit, nie unter 0,8 s. Zonen rechnen in R.zone genauso. */
export const frist = (R, s) => Math.max(sek(0.8), Math.round(sek(s) * [1.25, 1, 0.85][R.schwierig]));
export const feldVon = (z, p) => Math.round(p.y) * z.w + Math.round(p.x);
/* Kommt p in höchstens weit Schritten auf ein Feld, das nicht in zu liegt, ohne dem Endgegner in die Arme zu laufen? */
export function entkommt(R, p, zu, weit = 3) {
  const z = R.z, start = feldVon(z, p), da = new Set([start]), b = R.boss, dick = b && !b.harmlos ? b.gross / 2 + 0.3 : 0; let rand = [start]; if (!zu.has(start)) return true;
  for (let n = 0; n < weit; n++) { const neu = [];
    for (const i of rand) for (let r = 1; r <= 4; r++) { const X = i % z.w + RX[r], Y = ((i / z.w) | 0) + RY[r], j = Y * z.w + X; if (da.has(j) || !R.offen(X, Y) || (Math.abs(X - b?.x) < dick && Math.abs(Y - b?.y) < dick) || z.zonen.some(q => q.i === j && q.warn < 20)) continue; if (!zu.has(j)) return true; da.add(j); neu.push(j); }
    rand = neu; }
  return false;
}
/* Eine Ankündigung, der jeder ausweichen kann: Wer sonst nicht mehr herauskäme, um den bleibt ein Loch. */
export function fair(R, felder, weit = 3) {
  const z = R.z; let l = [...new Set(felder)].filter(i => i >= 0 && i < z.feld.length && z.feld[i] !== FELD.FEST);
  for (const p of z.spieler) if (p.lebt) for (let loch = 1; loch < 6 && !entkommt(R, p, new Set([...l, ...z.zonen.map(q => q.i)]), weit); loch++) { const x = Math.round(p.x), y = Math.round(p.y); l = l.filter(i => Math.abs(i % z.w - x) + Math.abs(((i / z.w) | 0) - y) > loch); }
  return l;
}
/* n weiche Blöcke von oben, nah bei den Menschen, aber so, dass niemand eingemauert wird */
export function stapele(R, n, { nah = 6, tabu = [], ding = 0.3 } = {}) {
  const { z, sim } = R, l = z.spieler.filter(p => p.lebt), gesperrt = new Set([...tabu, ...z.schatten.map(s => s.i), ...z.zonen.map(q => q.i)]), frei = [];
  for (let i = 0; i < z.feld.length; i++) {
    const x = i % z.w, y = (i / z.w) | 0; if (gesperrt.has(i) || !sim.frei(x, y) || sim.dingAuf(i) >= 0 || z.flammen.some(f => f.i === i) || z.wesen.some(q => q.art === 'marke' && q.x === x && q.y === y)) continue;
    const d = Math.min(99, ...l.map(p => Math.abs(p.x - x) + Math.abs(p.y - y))); if (d >= 1.5 && d <= nah) frei.push(i);
  }
  R.zufall.misch(frei); const mauer = new Set(z.schatten.map(s => s.i)); let da = 0;
  const luft = p => { const start = feldVon(z, p), s = new Set([start]), q = [start]; for (let k = 0; k < q.length && q.length < 9; k++) for (let r = 1; r <= 4; r++) { const X = q[k] % z.w + RX[r], Y = ((q[k] / z.w) | 0) + RY[r], j = Y * z.w + X; if (!s.has(j) && !mauer.has(j) && R.offen(X, Y)) { s.add(j); q.push(j); } } return Math.min(9, q.length); };
  const vorher = l.map(luft);
  for (const i of frei) { if (da >= n) break; mauer.add(i); if (l.every((p, k) => luft(p) >= vorher[k])) { sim.lassFallen(i, FELD.WEICH, R.zufall() < ding ? R.zufall.aus([DING.bombe, DING.weite, DING.tempo, DING.weite, DING.schild]) : -1); da++; } else mauer.delete(i); }
  return da;
}
/* Benommen: Wer dann unter ihm steht, hat nach dem Aufwachen noch einen Moment zum Weglaufen */
export const BENOMMEN = sek(3.4);
export const benimm = (R, b) => { b.harmlos = true; b.wach = sek(0.6); R.betaeube(b, BENOMMEN); };
export const erwache = b => { if (b.wach > 0 && --b.wach === 0) b.harmlos = false; };
/* Wer noch steht, soll den Abgang auch erleben */
export const schone = (R, dauer) => { for (const p of R.z.spieler) if (p.lebt) p.schutz = Math.max(p.schutz, dauer); };

/* ---------- Oberfinanzrat Dr. Wühl ---------- */
export const WUEHL = { GRAEBT: 6, SPUR: 7, BEBEN: 8, KOMMTHOCH: 9, WURF: 10, AKTEN: 11 };
const { GRAEBT, SPUR, BEBEN, KOMMTHOCH, WURF, AKTEN } = WUEHL, UNTEN = new Set([SPUR, BEBEN]);

/* Er kommt nur hoch, wo zwei mal zwei Felder ohne Tresor sind */
const plaetze = z => { const l = []; for (let Y = 0; Y + 1 < z.h; Y++) for (let X = 0; X + 1 < z.w; X++) if ([0, 1, z.w, z.w + 1].every(k => z.feld[Y * z.w + X + k] !== FELD.FEST)) l.push([X + 0.5, Y + 0.5]); return l; };
/* So wenige Tresore wie nötig ausräumen, damit jedes Feld nah an einem solchen Platz liegt; immer samt Gegenüber */
function lichte(R) {
  const z = R.z;
  for (let runde = 0; runde < 40; runde++) {
    const da = plaetze(z); let ort = null, wert = 2;
    for (let i = 0; i < z.feld.length; i++) { if (z.feld[i] === FELD.FEST) continue; const x = i % z.w, y = (i / z.w) | 0, d = Math.min(99, ...da.map(([a, b]) => Math.abs(a - x) + Math.abs(b - y))); if (d > wert) { wert = d; ort = [x, y]; } }
    if (!ort) return; let wahl = [], preis = 99;
    for (let Y = ort[1] - 1; Y <= ort[1]; Y++) for (let X = ort[0] - 1; X <= ort[0]; X++) { if (X < 0 || Y < 0 || X + 1 >= z.w || Y + 1 >= z.h) continue; const l = [0, 1, z.w, z.w + 1].map(k => Y * z.w + X + k).filter(i => z.feld[i] === FELD.FEST); if (l.length < preis) { preis = l.length; wahl = l; } }
    for (const i of wahl) z.feld[i] = z.feld[z.w * z.h - 1 - i] = FELD.LEER;
  }
}
/* Platz zum Auftauchen möglichst nah bei (x, y), an dem ihm trotzdem jeder noch entkommt */
function lochBei(R, x, y) {
  const l = plaetze(R.z).map(o => [o, Math.abs(o[0] - x) + Math.abs(o[1] - y) + R.zufall() * 0.2]).sort((a, b) => a[1] - b[1]).slice(0, 10);
  for (const [o] of l) { const zu = new Set(R.umkreis(o[0], o[1], 1.5)); if (R.z.spieler.every(p => !p.lebt || entkommt(R, p, zu, 4))) return o; }
  return l[l.length - 1][0];
}
function taucheAuf(R, b) {
  const { z, sim } = R, felder = new Set(R.umkreis(b.x, b.y, 1.5)), bomben = z.bomben.filter(o => !o.flug && o.art !== 1 && felder.has(feldVon(z, o)));
  b.harmlos = false; b.immun = 0; b.runde = 0; R.zerquetsche(b); R.tu(b, KOMMTHOCH, sek(0.5)); if (!bomben.length) return;
  for (const o of bomben) { o.weite = 1; sim.zuende(o); }   // er sitzt auf dem Knall, deshalb reicht der nicht weit
  R.verwunde(b, 2, bomben[0].besitzer); if (b.hp > 0) { b.flucht = false; benimm(R, b); }
}
function wirf(R, b) {
  const r = b.r, wohin = [[r], [r, r % 4 + 1, (r + 2) % 4 + 1], [1, 2, 3, 4]][b.serie], v = 5 + R.wut * 1.2;
  for (const q of wohin) for (const k of [-0.5, 0.5]) { const x = b.x + RX[q] * 1.3 + (RX[q] ? 0 : k), y = b.y + RY[q] * 1.3 + (RY[q] ? 0 : k); if (R.offen(Math.round(x), Math.round(y))) R.geschoss({ typ: 0, r: q, x, y, vx: RX[q] * v, vy: RY[q] * v }); }
}
/* Was er oben tut, je Abschnitt; die Zahl sagt, in wie viele Richtungen er stempelt */
const PLAN = [[[WURF, 0], [AKTEN]], [[WURF, 0], [AKTEN], [WURF, 1]], [[AKTEN], [WURF, 1], [WURF, 2]]];

const boss = {
  name: 'Oberfinanzrat Dr. Wühl', spruch: 'Abgelehnt.', gross: 2, hp: 20, tempo: 2.7,
  wund: [TAT.NORMAL, TAT.ANGRIFF, TAT.BETAEUBT, GRAEBT, KOMMTHOCH, WURF, AKTEN], koeder: [SPUR, BEBEN],
  aufbau(R, b) { lichte(R); [b.x, b.y] = lochBei(R, b.x, b.y); Object.assign(b, { runde: 0, serie: 0, flucht: false, doppelt: false, mal: 0, loch: null, opfer: -1, lange: 0 }); },
  schritt(R, b) {
    erwache(b); const stufe = R.wut < 0.34 ? 0 : R.wut < 0.67 ? 1 : 2;
    if (b.tat === TAT.NORMAL) {                              // sitzt oben und überlegt, was er dagegen haben könnte
      const [p] = R.naechster(b.x, b.y), plan = PLAN[stufe]; if (p) b.r = Math.abs(p.x - b.x) > Math.abs(p.y - b.y) ? (p.x > b.x ? 2 : 4) : (p.y > b.y ? 3 : 1);
      if (!b.flucht && b.uhr < sek([1, 0.8, 0.55][stufe])) return;
      if (b.flucht || b.runde >= plan.length) { R.tu(b, GRAEBT, frist(R, 0.8)); return; }
      const [was, serie] = plan[b.runde++]; b.serie = serie | 0; R.tu(b, was, frist(R, 0.95)); return;
    }
    if (b.tat === WURF || b.tat === AKTEN) {
      if (b.uhr >= b.dauer) { if (b.tat === WURF) wirf(R, b); else stapele(R, 3 + R.n + stufe * 2, { tabu: R.umkreis(b.x, b.y, 1.5) }); R.tu(b, TAT.ANGRIFF, sek(0.4)); } return;
    }
    if (b.tat === TAT.ANGRIFF) { if (b.uhr >= b.dauer) R.tu(b, TAT.NORMAL); return; }   // Nachschwung, damit das Bild den Wurf am Wechsel der Tat erkennt
    if (b.tat === GRAEBT) {
      if (b.uhr < b.dauer) return; const l = R.z.spieler.filter(p => p.lebt); b.opfer = l.length ? R.zufall.aus(l).id : -1; b.loch = null; b.flucht = false; b.harmlos = true; b.wach = 0;
      b.lange = sek(1.8 + R.zufall() * 1.4); b.doppelt = stufe === 2 && b.mal++ % 2 === 1; R.tu(b, SPUR); return;
    }
    if (UNTEN.has(b.tat)) b.immun = 2;                       // da unten kommt nichts an, auch kein Abprallen
    if (b.tat === SPUR) {
      const p = R.z.spieler.find(q => q.lebt && q.id === b.opfer) || R.naechster(b.x, b.y)[0];
      if (!b.loch && p && b.uhr < b.lange * 1.6 && (b.uhr < b.lange || Math.abs(p.x - b.x) + Math.abs(p.y - b.y) > 2)) { R.schwebe(b, p.x, p.y, 2.7 + R.wut * 1.3); return; }
      b.loch ||= lochBei(R, p ? p.x : b.x, p ? p.y : b.y);
      if (R.schwebe(b, b.loch[0], b.loch[1], 3.4 + R.wut)) { R.tu(b, BEBEN, frist(R, 1.05)); R.zone(fair(R, R.umkreis(b.x, b.y, 1.5), 4), { art: 0, warn: sek(1.05), heiss: sek(0.35) }); }
      return;
    }
    if (b.tat === BEBEN) { if (b.uhr >= b.dauer) taucheAuf(R, b); return; }
    if (b.tat === KOMMTHOCH && b.uhr >= b.dauer) { if (b.doppelt && !b.flucht) { b.doppelt = false; R.tu(b, GRAEBT, frist(R, 0.8)); } else R.tu(b, TAT.NORMAL); return; }
    if (b.tat < 6 || b.tat > AKTEN) R.tu(b, TAT.NORMAL);
  },
  /* Ein Treffer reicht ihm: Er verschwindet, sobald er kann. Wer mehr will, muss ihm eine Bombe unterschieben. */
  treffer(R, b) { if (UNTEN.has(b.tat)) return false; b.flucht = true; return true; },
  tod(R, b) { b.dauer = sek(3.6); b.harmlos = true; schone(R, b.dauer + sek(1)); },
};

export default {
  welt: 'finanzamt', titel: 'Zimmer 0.13', schnipsel: 'Quittungen braucht niemand.',
  karte: 'Schnipsel sieben wurde beschlagnahmt, abgeheftet und dreifach kopiert. Das Original liegt beim Oberfinanzrat.',
  ende: 'Quittungen braucht niemand. Kein Wunder, dass sie den Schnipsel behalten wollten. Der letzte liegt etwas höher.',
  viecher: [
    { name: 'Letzte Mahnung', art: 'jaeger', hp: 1, tempo: 2.1 },
    { name: 'Papierflieger 08/15', art: 'flieger', hp: 1, tempo: 2.4 },
    { name: 'Stempelkissen', art: 'leger', hp: 2, tempo: 1.4 },
  ],
  etappen: [
    { titel: 'Posteingang', text: 'Zehn Briefe suchen. Stempelkissen legen eigene Bomben, das ist dienstlich.', ziel: 'briefe', soll: 10, viecher: [2, 1, 1], start: { bomben: 4, weite: 3, tempo: 3 } },
    { titel: 'Betriebsprüfung', text: 'Alle Mitarbeiter in den Feierabend schicken. Die Rohrpost ist in Betrieb.', ziel: 'putz', viecher: [4, 2, 1], eigenheit: true, start: { bomben: 4, weite: 3, tempo: 3 } },
    { titel: 'Der Dienstweg', text: 'Im Aktenkeller ist das Licht defekt, Antrag läuft seit 1996. Der Briefkasten ist trotzdem da.', ziel: 'ausgang', viecher: [2, 2, 1], regel: 'nebel', nachschub: { alle: 16, typ: [0, 1, 2], bis: 7 }, start: { bomben: 4, weite: 4, tempo: 3 } },
    { titel: 'Oberfinanzrat Dr. Wühl', text: 'Er kommt von unten. Wo die Erde bebt, sollte niemand stehen.', ziel: 'boss', dicht: 0.35, start: { bomben: 4, weite: 4, tempo: 3 } },
  ],
  boss,
};
