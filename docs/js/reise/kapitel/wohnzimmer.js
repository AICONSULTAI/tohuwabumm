/* Kapitel 4: Omas Wohnzimmer */
import { FELD, TAT, RX, RY, sek, gegen } from '../../konfig.js';
import { raeume } from '../../eigenheiten.js';
import { dehnung, rettung } from './freibad.js';

/* ---------- Kunigunde, die Kuckucksuhr ---------- */
/* Kniff: Zur vollen Stunde fliegt der Kuckuck aus. Nur solange das Türchen offen steht, tut ihr etwas weh. Man sieht am Zifferblatt, wann es so weit ist. */
const SCHLAEGT = 6, RASSELT = 7, OFFEN = 9, ZU = 10;
const WARN = sek(1), HOLT = sek(1.15), SCHLIESST = sek(0.7), FLUG = 11, HEIM = 9, HART = 1.6;   // FLUG, HEIM: Tempo des Kuckucks; HART: so weit reicht sie von der Mitte
const ZEIGER = 0, GEWICHT = 1, KUCKUCK = 2;                 // Zonenbilder
export const VORLAUF = sek(1), SCHLAEGE = 8;

/* Was das Zifferblatt in Tat 0 zeigt, rechnen Verhalten und Bild (bilder/wohnzimmer.js) aus denselben Zahlen: q.r 2 läuft vor, 4 zurück */
export const takt = q => sek(0.95 - 0.35 * (1 - q.hp / Math.max(1, q.max)));
export const stunde = (q, k) => (q.r === 4 ? 8 - k : 4 + k);                                   // Schlag 0..8, beim letzten steht der Zeiger auf zwölf
export const zweiter = q => 1 - q.hp / Math.max(1, q.max) > 0.3;                               // dann schlägt auch der kleine Zeiger, genau gegenüber

/* Alle Felder unter einem Zeiger, der von der Mitte nach außen zeigt */
function strahl(R, b, std, weit = 99, breit = 0.56) {
  const z = R.z, w = std / 12 * Math.PI * 2, ux = Math.sin(w), uy = -Math.cos(w), l = [];
  for (let i = 0; i < z.feld.length; i++) {
    const dx = i % z.w - b.x, dy = ((i / z.w) | 0) - b.y, vor = dx * ux + dy * uy; if (Math.max(Math.abs(dx), Math.abs(dy)) < HART || vor <= 0 || vor > weit) continue;
    if (Math.abs(dx * uy - dy * ux) <= breit) l.push(i);
  }
  return l;
}
/* Tannenzapfen von der Kette: über jedem einer, der Rest irgendwo */
function gewichte(R, b) {
  const z = R.z, l = z.spieler.filter(p => p.lebt).map(p => [Math.round(p.x), Math.round(p.y)]);
  for (let k = 0; k < 1 + Math.round(R.wut * 3); k++) l.push([R.zufall.zahl(z.w), R.zufall.zahl(z.h)]);
  const bahnfrei = (X, Y) => b.tat !== OFFEN || (b.r === 2 || b.r === 4 ? Y !== b.y : X !== b.x);   // die Heimflugbahn braucht ihre eigene Ansage
  return l.flatMap(([x, y]) => [0, 1, 2, 3, 4].map(r => [x + RX[r], y + RY[r]]).filter(([X, Y]) => R.drin(X, Y) && bahnfrei(X, Y) && Math.max(Math.abs(X - b.x), Math.abs(Y - b.y)) > HART).map(([X, Y]) => Y * z.w + X));
}
const zurWand = (R, b) => (b.r === 2 || b.r === 4 ? R.z.w : R.z.h) / 2 - HART;                  // Felder zwischen ihr und dem Rand
/* Flugbahn des Kuckucks: hin wird es von ihr aus heiß, heim vom Rand aus */
function bahn(R, b, warn, tempo, heim) {
  const f = dehnung(R), l = R.linie(b.x, b.y, b.r, 99, true).filter(i => Math.max(Math.abs(i % R.z.w - b.x), Math.abs(((i / R.z.w) | 0) - b.y)) > HART); if (heim) l.reverse();
  l.forEach((i, n) => R.zone([i], { art: KUCKUCK, warn: (warn + n / tempo * 60) / f, heiss: sek(0.22) }));
}
function kuckuck(R, b, r, ab, tempo, leben) { R.geschoss({ typ: 0, r, x: b.x + RX[b.r] * ab, y: b.y + RY[b.r] * ab, vx: RX[r] * tempo, vy: RY[r] * tempo, durch: true, leben }); }
function uhrwerk(R, b) {
  const wut = R.wut, warn = Math.round(WARN * dehnung(R)), T = takt(b);
  if (b.tat === TAT.NORMAL) {
    if (b.uhr === 1) { b.runde = (b.runde ?? -1) + 1; b.r = b.runde % 2 ? 4 : 2; }
    for (let k = 1; k <= SCHLAEGE; k++) {
      if (b.uhr !== VORLAUF + k * T - warn) continue;
      if (k < SCHLAEGE) { const l = strahl(R, b, stunde(b, k), 99, 0.8); if (zweiter(b)) l.push(...strahl(R, b, stunde(b, k) + 6, 5)); R.zone(rettung(R, l), { art: ZEIGER, warn: WARN, heiss: sek(0.3) }); }
      if (k < SCHLAEGE && (k % 2 === 0 || wut > 0.6)) R.zone(rettung(R, gewichte(R, b)), { art: GEWICHT, warn: WARN + sek(0.25), heiss: sek(0.28) });
    }
    if (b.uhr < VORLAUF + SCHLAEGE * T) return;             // zwölf Uhr
    const [p] = R.naechster(b.x, b.y); if (p) { const dx = (p.x - b.x) / R.z.w, dy = (p.y - b.y) / R.z.h; b.r = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 4) : dy > 0 ? 3 : 1; } else b.r = 3;
    R.tu(b, SCHLAEGT); b.los = Math.round(HOLT * dehnung(R)); bahn(R, b, b.los, FLUG, false);
  } else if (b.tat === SCHLAEGT) {
    if (b.uhr < b.los) return;
    kuckuck(R, b, b.r, HART, FLUG, Math.ceil(zurWand(R, b) / FLUG * 60)); R.tu(b, OFFEN); b.heim = sek(5.2 - wut * 0.8); R.sim.ereignis(['kuckuck', b.x, b.y]);
  } else if (b.tat === OFFEN) {
    const flug = Math.ceil(zurWand(R, b) / HEIM * 60); if (R.n > 2) b.immun = Math.min(b.immun, sek(1));   // zu viert geht auch mehr auf einmal
    if (wut > 0.3 && (b.uhr === sek(0.9) || b.uhr === sek(2.7))) R.zone(rettung(R, gewichte(R, b)), { art: GEWICHT, warn: WARN + sek(0.25), heiss: sek(0.28) });   // sie wehrt sich mit dem, was sie noch hat
    if (b.uhr === b.heim - flug - warn) bahn(R, b, warn, HEIM, true);
    if (b.uhr === b.heim - flug) kuckuck(R, b, gegen(b.r), HART + zurWand(R, b), HEIM, flug);
    if (b.uhr >= b.heim) R.tu(b, ZU);
  } else if (b.tat === ZU) { if (b.uhr >= SCHLIESST) R.tu(b, wut > 0.3 ? RASSELT : TAT.NORMAL); }
  else if (b.tat === RASSELT) {                             // Wecker: erst kreuz, dann quer, dann noch mal kreuz
    [0, 1.5, 0].forEach((ab, k) => { if (b.uhr === 1 + k * sek(1.1)) R.zone(rettung(R, [0, 3, 6, 9].flatMap(h => strahl(R, b, h + ab))), { art: ZEIGER, warn: WARN, heiss: sek(0.3) }); });
    if (b.uhr >= warn + sek(2.5)) R.tu(b, TAT.NORMAL);
  }
}

export default {
  welt: 'wohnzimmer', titel: 'Oma ist nicht da', schnipsel: 'und zwar laut.',
  karte: 'Schnipsel vier liegt in Omas Wohnzimmer. Oma ist einkaufen. Bitte nichts anfassen und alles so hinterlassen, wie es war.',
  ende: 'Und zwar laut. Das hat geklappt. Schnell weg, bevor jemand das Porzellan nachzählt.',
  viecher: [
    { name: 'Staubflocke', art: 'bummler', hp: 1, tempo: 2.0 },
    { name: 'Linker Pantoffel', art: 'renner', hp: 1, tempo: 1.9 },
    { name: 'Dicke Motte', art: 'flieger', hp: 2, tempo: 1.8 },
  ],
  etappen: [
    { titel: 'Zwischen den Kissen', text: 'Sechs Briefe stecken in den Häkelkissen, seit ungefähr 1974.', ziel: 'briefe', soll: 6, viecher: [3, 1, 0], start: { bomben: 2, weite: 3, tempo: 2 } },
    { titel: 'Durch die Diele', text: 'Raus durch den Briefschlitz. Der Saugroboter hat andere Pläne.', ziel: 'ausgang', viecher: [2, 2, 1], eigenheit: true, nachschub: { alle: 18, typ: [0, 1], bis: 6 }, start: { bomben: 2, weite: 3, tempo: 2 } },
    { titel: 'Frühjahrsputz', text: 'Oma mag es ordentlich. Alles, was sich bewegt und nicht zur Familie gehört, muss raus.', ziel: 'putz', viecher: [6, 1, 1], start: { bomben: 3, weite: 3, tempo: 2 } },
    { titel: 'Kunigunde, die Kuckucksuhr', text: 'Sie geht elf Minuten vor und duldet keine Verspätung. Zur vollen Stunde steht kurz das Türchen offen.', ziel: 'boss', dicht: 0.3, start: { bomben: 3, weite: 3, tempo: 2 } },
  ],
  boss: {
    name: 'Kunigunde, die Kuckucksuhr', spruch: 'Es ist fünf vor Bumm.', gross: 3, hp: 7, tempo: 0, wund: [TAT.BETAEUBT, OFFEN],
    /* Rundherum ein freier Ring, sonst kommt mit Bomben niemand an sie heran */
    aufbau(R, b) { const l = R.umkreis(b.x, b.y, 2); raeume(R.sim, l); for (const i of l) if (R.z.feld[i] === FELD.FEST) R.sim.setzeFeld(i, FELD.LEER); },
    schritt: uhrwerk,
    treffer(R, b) { if (b.tat !== OFFEN && b.tat !== TAT.BETAEUBT) return false; },
  },
};
