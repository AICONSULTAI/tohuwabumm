/* Kapitel 3: Freibad 1987 */
import { FELD, TAT, RX, RY, sek, klemme } from '../../konfig.js';
import { schubse, liegt } from '../../eigenheiten.js';

/* ---------- Die Welle persönlich ---------- */
/* Kniff: Nur solange sie nach dem Brechen flach liegt, tut ihr etwas weh. Sie bleibt dort liegen, wo ihre Front ausläuft. */
const TUERMT = 6, BRICHT = 7, FLACH = 8, STEHTAUF = 9, SPUCKT = 10, TAUCHT = 11;
const ANLAUF = sek(1.2), JE_FELD = 5, AUFSTEHEN = sek(0.95), BACKEN = sek(0.95), SCHWALL = 12, VORWARNUNG = sek(1.7), BOGEN = sek(1.1), ABSTAND = 3.6;   // JE_FELD: Schritte, die die Front für ein Feld braucht
const FRONT = 0, STRUDEL = 4, PLATSCH = 5;                  // Zonenbilder: 0..3 Front in Richtung r - 1
const waag = r => r === 2 || r === 4;
const richtung = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 4) : dy > 0 ? 3 : 1);
/* R.zone streckt die Vorwarnung je nach Schwierigkeit; damit Front und Körper zusammenbleiben, rechnen wir mit derselben Zahl */
export const dehnung = R => [1.25, 1, 0.85][R.schwierig];

/* Laufwege einer Figur bis `weit` Felder, nächste zuerst; gut, sobald ein Feld weder in zu noch in tabu liegt */
function ausweg(R, p, zu, tabu, weit) {
  const z = R.z, weg = [[Math.round(p.y) * z.w + Math.round(p.x), 0]], da = new Set([weg[0][0], ...(R.boss ? R.unter(R.boss) : [])]);   // durch den Endgegner hindurch führt kein Weg
  for (let k = 0; k < weg.length; k++) {
    const [i, d] = weg[k]; if (!zu.has(i) && !tabu?.has(i)) return { gut: true, weg };
    if (d < weit) for (let r = 1; r <= 4; r++) { const x = i % z.w + RX[r], y = ((i / z.w) | 0) + RY[r], j = y * z.w + x; if (R.offen(x, y) && !da.has(j)) { da.add(j); weg.push([j, d + 1]); } }
  }
  return { gut: false, weg };
}
/* Zonen so aussparen, dass jeder Lebende in höchstens `weit` Schritten ein sicheres Feld erreicht. tabu: dort steht er auch ohne Zone nicht sicher. */
export function rettung(R, felder, weit = 3, tabu = null) {
  const zu = new Set(felder); for (const q of R.z.zonen) zu.add(q.i);
  for (const p of R.z.spieler) { if (!p.lebt) continue; const { gut, weg } = ausweg(R, p, zu, tabu, weit); if (!gut) weg.filter(([i]) => !tabu?.has(i)).slice(0, 2).forEach(([i]) => zu.delete(i)); }   // bleibt als trockene Stelle stehen
  return felder.filter(i => zu.has(i));
}

/* Wie weit rollt sie in Richtung r? Endet nie auf lauter Startblöcken, dort käme keine Bombe hin. */
function auslauf(R, b, r) {
  const z = R.z, a = waag(r) ? b.x : b.y; let n = Math.max(0, Math.round(RX[r] + RY[r] > 0 ? (waag(r) ? z.w : z.h) - 1.5 - a : a - 0.5));
  while (n > 2 && R.unter({ x: b.x + RX[r] * n, y: b.y + RY[r] * n, gross: 2 }).filter(i => z.feld[i] !== FELD.FEST).length < 3) n--;
  return n;
}
/* Front von ihrer Vorderkante bis zum Rand, quer über alle Bahnen, mit einer Lücke in Reichweite der Leute. Reihe für Reihe geordnet. */
function planeFront(R, b, r) {
  const z = R.z, w = waag(r), Q = w ? z.h : z.w, q0 = w ? b.y : b.x, vor = w ? b.x : b.y, d = RX[r] + RY[r], reihen = [];
  for (let n = 1; ; n++) { const a = vor + d * (n + 0.5); if (a < 0 || a >= (w ? z.w : z.h)) break; reihen.push(Array.from({ length: Q }, (_, k) => (w ? k * z.w + a : a * z.w + k))); }
  const spur = new Set(reihen.flatMap(l => l.filter((_, k) => Math.abs(k - q0) < 1))), leute = z.spieler.filter(p => p.lebt && ((w ? p.x : p.y) - vor) * d > 0.4), breit = R.wut < 0.5 ? 2 : 1;
  let beste = -1, wert = -1e9;
  for (let k = 0; k + breit <= Q; k++) {
    if (Math.abs(k - q0) < 1 || Math.abs(k + breit - 1 - q0) < 1) continue; let v = R.zufall() * 2.5;
    for (const p of leute) { const l = w ? p.y : p.x, ab = Math.max(0, k - l, l - (k + breit - 1)); v -= ab > 3 ? 6 : ab < 0.5 ? 1.5 : ab * 0.4; }   // laufen soll man schon, aber es muss reichen
    if (v > wert) { wert = v; beste = k; }
  }
  const nass = new Set(rettung(R, reihen.flatMap(l => l.filter((_, k) => k < beste || k >= beste + breit)), 4, spur));
  return z.spieler.every(p => !p.lebt || ausweg(R, p, nass, spur, 5).gut) ? reihen.map(l => l.filter(i => nass.has(i))) : null;   // null: jemand steckt in ihrer Bahn fest
}
/* false, wenn sie in keine Richtung brechen kann, ohne jemandem jeden Ausweg zu nehmen */
function holeAus(R, b) {
  const z = R.z; z.zonen = z.zonen.filter(q => q.art !== STRUDEL);   // die neue Front reißt alte Strudel mit, sonst versperren sie die Lücke
  const [p] = R.naechster(b.x, b.y), f = dehnung(R), dx = p ? p.x - b.x : 0, dy = p ? p.y - b.y : 0; let reihen = null;
  for (const r of [1, 2, 3, 4].sort((a, c) => dx * (RX[c] - RX[a]) + dy * (RY[c] - RY[a]))) if (auslauf(R, b, r) >= 3 && (reihen = planeFront(R, b, r))) { b.r = r; break; }
  if (!reihen) return false; const r = b.r, weit = auslauf(R, b, r); b.zx = b.x + RX[r] * weit; b.zy = b.y + RY[r] * weit; R.tu(b, TUERMT);
  b.anlauf = Math.round(ANLAUF * f); reihen.forEach((l, n) => R.zone(l, { art: FRONT + r - 1, warn: (b.anlauf + n * JE_FELD) / f, heiss: sek(0.34) }));
  /* Strudel bleiben noch eine Weile stehen, aber nie da, wo man gleich zu ihr hin muss */
  const fern = R.zufall.misch(z.zonen.filter(q => q.art === FRONT + r - 1 && Math.abs(q.i % z.w - b.zx) + Math.abs(((q.i / z.w) | 0) - b.zy) > 4)); for (const q of fern.slice(0, 2 + Math.round(R.wut * 3))) { q.art = STRUDEL; q.heiss = sek(2.6); }
  return true;
}
/* Der ganze Beckeninhalt schwappt einmal durch: schiebt Leute und Bomben, tut aber niemandem etwas */
function wellenbad(R, b) {
  const z = R.z, w = z.welle; if (!w) return; if (z.tick >= w.von + w.dauer) { z.welle = null; return; }
  const a = waag(w.r) ? 'x' : 'y', d = RX[w.r] + RY[w.r], L = waag(w.r) ? z.w : z.h, u = (z.tick - w.von) / w.dauer * (L + 5) - 2.5, wo = d > 0 ? u : L - 1 - u;
  for (const o of z.bomben) {
    const ab = b.mit.get(o.id); if (ab !== undefined) { if (o.r === w.r && !o.halt && (o[a] - ab) * d >= 1.5) o.halt = true; continue; }
    if (liegt(o) && Math.abs(o[a] - wo) < 1) { const von = Math.round(o[a]); if (schubse(R.sim, o, w.r)) b.mit.set(o.id, von); }
  }
}
/* Unter Wasser: erst schwappt es, dann taucht sie auf, wo gerade niemand steht */
function getaucht(R, b) {
  const z = R.z, ab = sek(0.7);
  if (b.uhr === ab) { let r = 1 + R.zufall.zahl(4); if (r === b.schwapp) r = r % 4 + 1; b.schwapp = r; b.weg = 0; z.warnung = { art: 'welle', r, rest: VORWARNUNG }; R.sim.ereignis(['warnung', 'welle', r]); return; }
  if (z.warnung && --z.warnung.rest <= 0) { const r = z.warnung.r; z.warnung = null; b.mit = new Map(); z.welle = { r, von: z.tick, dauer: sek(((waag(r) ? z.w : z.h) + 5) / SCHWALL) }; R.sim.ereignis(['welle', r]); return; }
  if (b.uhr < ab || z.warnung || z.welle) return;
  if (!b.weg) {
    let wert = -1; b.weg = 1;
    for (let k = 0; k < 24; k++) { const x = 0.5 + R.zufall.zahl(z.w - 1), y = 0.5 + R.zufall.zahl(z.h - 1), v = Math.min(5, R.naechster(x, y)[1]) + R.zufall(); if (v > wert) { wert = v; b.zx = x; b.zy = y; } }
  } else if (b.weg === 1) {
    if (!R.schwebe(b, b.zx, b.zy, 7)) return;
    b.weg = 2; b.kurz = true; b.auf = b.uhr + Math.round(sek(1) * dehnung(R)); R.zone(rettung(R, R.umkreis(b.x, b.y, 1.5)), { art: PLATSCH, warn: sek(1), heiss: sek(0.3) });
  } else if (b.uhr >= b.auf) { R.zerquetsche(b); R.tu(b, STEHTAUF); }
}
function welle(R, b) {
  const z = R.z, wut = R.wut; wellenbad(R, b);
  if (b.tat === TAT.NORMAL) {                               // schleicht heran, bleibt aber auf Abstand: gefährlich ist erst, was sie ankündigt
    const [p] = R.naechster(b.x, b.y), l = p ? Math.hypot(b.x - p.x, b.y - p.y) || 1 : 1, halb = (v, max) => klemme(Math.floor(v) + 0.5, 0.5, max - 1.5), fertig = b.uhr >= (b.kurz ? sek(0.9) : sek(2.1 - wut * 0.8));
    if (!fertig && p) R.schwebe(b, p.x + (b.x - p.x) / l * ABSTAND, p.y + (b.y - p.y) / l * ABSTAND, 1.6 + wut * 0.9);
    R.zerquetsche(b); if (!fertig || !R.schwebe(b, halb(b.x, z.w), halb(b.y, z.h), 2)) return;   // brechen kann sie nur genau auf dem Gitter
    b.nr = (b.nr ?? -1) + 1; const was = b.nr % 4; b.kurz = false; b.doppelt = wut > 0.45 && was === 2;
    if (was === 0 && wut > 0.3) R.tu(b, TAUCHT); else if (was % 2 || !holeAus(R, b)) R.tu(b, SPUCKT);
  } else if (b.tat === TUERMT) { if (b.uhr >= b.anlauf) R.tu(b, BRICHT); }
  else if (b.tat === BRICHT) {
    const da = R.schwebe(b, b.zx, b.zy, 60 / JE_FELD); R.zerquetsche(b); if (!da) { b.da = b.uhr; return; }
    if (b.doppelt && b.uhr < b.da + sek(0.45)) return;      // erst muss die alte Front abgelaufen sein, sonst fehlen der neuen Felder
    const noch = b.doppelt; b.doppelt = false; if (!noch || !holeAus(R, b)) { b.wunden = 0; R.tu(b, FLACH); }
  } else if (b.tat === FLACH) {                               // zu dritt und zu viert ist das Becken größer, also liegt sie länger
    if (R.n > 2) b.immun = Math.min(b.immun, sek(1)); if (b.uhr >= sek((R.n > 2 ? 6.8 : 5.2) - wut * 0.8) || (b.wunden >= (R.n > 2 ? 3 : 2) && b.uhr >= b.genug)) R.tu(b, STEHTAUF);
  } else if (b.tat === STEHTAUF) { if (b.uhr >= AUFSTEHEN) R.tu(b, TAT.NORMAL); }
  else if (b.tat === SPUCKT) {                              // Wasserbälle im hohen Bogen: harmlos im Flug, die Zone zeigt, wo sie platzen
    const leute = z.spieler.filter(p => p.lebt), vor = Math.round(BACKEN * dehnung(R)), alle = sek(0.5), n = 2 + Math.round(wut * 2) + (R.n > 2 ? 1 : 0), k = Math.floor((b.uhr - vor) / alle);
    if (b.uhr === 1) { const [p] = R.naechster(b.x, b.y); if (p) b.r = richtung(p.x - b.x, p.y - b.y); }
    if (k >= n || !leute.length) { b.kurz = true; R.tu(b, TAT.NORMAL); return; } if (k < 0 || (b.uhr - vor) % alle) return;
    const p = leute[(b.nr + k) % leute.length], x = Math.round(p.x), y = Math.round(p.y), flug = Math.round(BOGEN * dehnung(R)); b.r = richtung(p.x - b.x, p.y - b.y);
    R.geschoss({ typ: 0, r: b.r, x: b.x, y: b.y, vx: (x - b.x) / flug * 60, vy: (y - b.y) / flug * 60, durch: true, harmlos: true, leben: flug });
    R.zone(rettung(R, [0, 1, 2, 3, 4].map(r => [x + RX[r], y + RY[r]]).filter(([X, Y]) => R.drin(X, Y)).map(([X, Y]) => Y * z.w + X)), { art: PLATSCH, warn: BOGEN, heiss: sek(0.26) });
  } else if (b.tat === TAUCHT) getaucht(R, b);
  b.harmlos = b.tat === FLACH || b.tat === STEHTAUF || b.tat === TAUCHT || b.tat === BRICHT;   // beim Brechen zählen allein die angesagten Felder, nicht der Körper dazwischen
}

export default {
  welt: 'freibad', titel: 'Hitzefrei', schnipsel: 'wird gefeiert,',
  karte: 'Der dritte Schnipsel ist ins Becken gefallen. Seitdem benimmt sich das Wasser merkwürdig.',
  ende: 'Jemand feiert also. Das Wasser liegt wieder da, wo es hingehört. Es riecht nach Pommes und Bohnerwachs.',
  viecher: [
    { name: 'Fußpilz', art: 'bummler', hp: 2, tempo: 1.2 },
    { name: 'Wildgewordene Schwimmnudel', art: 'renner', hp: 1, tempo: 1.8 },
    { name: 'Pommesmöwe', art: 'flieger', hp: 1, tempo: 2.2 },
  ],
  etappen: [
    { titel: 'Barfuß verboten', text: 'Am Beckenrand wächst Fußpilz. Mit Beinen. Bitte entfernen.', ziel: 'putz', viecher: [4, 1, 0], start: { bomben: 2, weite: 2, tempo: 2 } },
    { titel: 'Umkleide 14', text: 'Der Briefkasten steht unter einer reservierten Liege. Welche, weiß nur der Besitzer, und der ist Eis holen.', ziel: 'ausgang', viecher: [1, 1, 2], eigenheit: true, nachschub: { alle: 20, typ: [2, 0], bis: 5 }, start: { bomben: 2, weite: 2, tempo: 2 } },
    { titel: 'Pommes in Gefahr', text: 'Siebzig Sekunden lang die Stellung halten. Die Möwen haben Hunger und keine Manieren.', ziel: 'halte', soll: 70, viecher: [0, 1, 3], nachschub: { alle: 10, typ: [2, 2, 1], bis: 7 }, start: { bomben: 2, weite: 3, tempo: 2 } },
    { titel: 'Die Welle persönlich', text: 'Das Becken ist aufgestanden. Wenn es sich auftürmt, sucht die Lücke. Danach liegt es eine Weile ganz flach da.', ziel: 'boss', dicht: 0.3, start: { bomben: 2, weite: 3, tempo: 2 } },
  ],
  boss: {
    name: 'Die Welle persönlich', spruch: 'Platsch.', gross: 2, hp: 5, tempo: 1.8, wund: [TAT.BETAEUBT, FLACH],
    schritt: welle,
    treffer(R, b) { if (b.tat !== FLACH && b.tat !== TAT.BETAEUBT) return false; b.wunden = (b.wunden | 0) + 1; b.genug = b.uhr + sek(0.5); },
    tod(R) { R.z.welle = R.z.warnung = null; },
  },
};
