/* Kapitel 5: Waschsalon Tiefsee */
import { TAT, RX, RY, sek } from '../../konfig.js';

/* Trommel-Trude. Die Türe ist zu, alles prallt ab. Nach jedem Waschgang steht sie kurz offen und saugt Bomben aus ihren drei
   Reihen und Spalten an. Was sie verschluckt, geht in ihr hoch. Die Zahlen gehören zu den Bildern in bilder/waschsalon.js. */
const VIER = 6, ACHT = 7, SCHLEUDERT = 8, OFFEN = 9, SCHLUCKT = 10, KLAPPT = 11;
const WURF = 60, AUFSCHLAG = 80, WELLE = 24, SAUGT = 30, WUMMS = 45, TUER = 24;
const dehnung = R => [1.25, 1, 0.85][R.schwierig];         // so streckt R.zone die Vorwarnung
const programm = wut => (wut < 0.35 ? [VIER, SCHLEUDERT, OFFEN] : wut < 0.7 ? [ACHT, SCHLEUDERT, OFFEN] : [VIER, ACHT, SCHLEUDERT, OFFEN]);

/* Bleibt jedem Lebenden genug Platz, wenn ein Endgegner der Größe g bei x, y steht? Sonst sperrt er Leute in Sackgassen ein. */
export function luft(R, g, x, y, genug = 8) {
  const z = R.z, zu = new Set(R.umkreis(x, y, g / 2 + 0.3));
  return z.spieler.every(p => { if (!p.lebt) return true; const i0 = Math.round(p.y) * z.w + Math.round(p.x), war = new Set([i0]), l = [i0]; for (let k = 0; k < l.length && l.length < genug; k++) for (let r = 1; r <= 4; r++) { const X = l[k] % z.w + RX[r], Y = ((l[k] / z.w) | 0) + RY[r], j = Y * z.w + X; if (R.offen(X, Y) && !zu.has(j) && !war.has(j)) { war.add(j); l.push(j); } } return l.length >= genug; });
}
/* Kriecht auf den Nächsten zu, weicht aber zur Mitte aus, bevor jemand in der Ecke festsitzt */
export function naehere(R, b, tempo) {
  const [p] = R.naechster(b.x, b.y); if (!p) return; const d = Math.hypot(p.x - b.x, p.y - b.y) || 1; if (b.uhr % 10 === 1) b.eng = !luft(R, b.gross, b.x + (p.x - b.x) / d, b.y + (p.y - b.y) / d);
  if (b.eng) R.schwebe(b, (R.z.w - 1) / 2, (R.z.h - 1) / 2, tempo); else R.schwebe(b, p.x, p.y, tempo);
}
/* Nimmt Felder heraus, bis jeder Lebende nach höchstens vier Schritten trocken steht. Der Endgegner selbst zählt als Wand. */
export function rettung(R, felder, b) {
  const z = R.z, alt = new Set(z.zonen.map(q => q.i)), frei = new Set(felder.filter(i => !alt.has(i))), nass = new Set(felder), wand = new Set(R.umkreis(b.x, b.y, b.gross / 2 + 0.15)); for (const i of alt) nass.add(i);
  for (const p of z.spieler) if (p.lebt) {
    const i0 = Math.round(p.y) * z.w + Math.round(p.x), war = new Map([[i0, 0]]), l = [i0]; let da = false;
    for (let k = 0; k < l.length && !da; k++) { const i = l[k], d = war.get(i); if (!nass.has(i) && !wand.has(i)) da = true; else if (d < 4) for (let r = 1; r <= 4; r++) { const X = i % z.w + RX[r], Y = ((i / z.w) | 0) + RY[r], j = Y * z.w + X; if (!war.has(j) && !wand.has(j) && R.offen(X, Y)) { war.set(j, d + 1); l.push(j); } } }
    if (!da) nass.delete(l.slice(1).find(i => frei.has(i)) ?? i0);
  }
  return felder.filter(i => nass.has(i));
}
function schleuder(R, b, acht) {
  const v = 4.4 + R.wut * 1.4; for (let i = 0; i < (acht ? 8 : 4); i++) { const a = acht ? i * Math.PI / 4 : i * Math.PI / 2, e = acht && i % 2 ? 1 : 0, dx = Math.cos(a), dy = Math.sin(a); R.geschoss({ typ: e, x: b.x + Math.round(dx) * 1.6, y: b.y + Math.round(dy) * 1.6, vx: dx * v, vy: dy * v }); }
}
const ring = (R, b, d) => R.umkreis(b.x, b.y, d + 0.01).filter(i => Math.max(Math.abs(i % R.z.w - b.x), Math.abs(((i / R.z.w) | 0) - b.y)) > d - 0.99);
function sauge(R, b) {
  for (const q of R.z.bomben.slice()) {
    if (q.flug || q.art === 1) continue; const dx = q.x - b.x, dy = q.y - b.y, ax = Math.abs(dx), ay = Math.abs(dy);
    if (Math.min(ax, ay) < 1.6 && Math.max(ax, ay) < 2.1) { R.z.bomben.splice(R.z.bomben.indexOf(q), 1); b.magen++; b.von = q.besitzer; R.sim.ereignis(['schluck', q.x, q.y]); if (b.tat === OFFEN) R.tu(b, SCHLUCKT); }
    else { const r = ay < 1.5 ? (dx > 0 ? 4 : 2) : ax < 1.5 ? (dy > 0 ? 1 : 3) : 0; if (r && q.r !== r) R.sim.rolle(q, r); }
  }
}
function waschgang(R, b) {
  const wut = R.wut;
  if (b.tat === TAT.NORMAL) {                               // rumpelt auf den Nächsten zu, rückt sich gerade und legt los
    const tempo = 0.9 + wut * 0.8; R.zerquetsche(b);
    if (b.uhr < sek(2.2 - wut * 0.9)) { naehere(R, b, tempo); return; }
    if (!R.schwebe(b, Math.round(b.x), Math.round(b.y), tempo)) return;
    const l = programm(wut); b.gang = b.gang >= l.length ? 0 : b.gang; b.r = 3; R.tu(b, l[b.gang]); b.gang = (b.gang + 1) % l.length;
  } else if (b.tat === VIER || b.tat === ACHT) { if (b.uhr === WURF) schleuder(R, b, b.tat === ACHT); if (b.uhr >= WURF + 36) R.tu(b, TAT.NORMAL); }
  else if (b.tat === SCHLEUDERT) {
    const n = wut < 0.35 ? 1 : wut < 0.7 ? 2 : 3, vor = Math.round(sek(1) * dehnung(R));
    for (let k = 0; k < n; k++) if (b.uhr === AUFSCHLAG + k * WELLE - vor) R.zone(rettung(R, ring(R, b, k + 2), b), { warn: sek(1), heiss: 20 });
    if (b.uhr === AUFSCHLAG) { R.sim.ereignis(['stampf', b.x, b.y]); if (wut > 0.3 && R.viecher().length < R.menge(1)) R.viechIrgendwo(0, sek(1.2), false); }   // beim Schleudern geht immer eine Socke verloren
    if (b.uhr >= AUFSCHLAG + (n - 1) * WELLE + 40) R.tu(b, TAT.NORMAL);
  } else if (b.tat === OFFEN) { if (b.uhr === 1) b.magen = 0; if (b.uhr >= SAUGT) sauge(R, b); if (b.tat === OFFEN && b.uhr >= SAUGT + sek(3.6 * dehnung(R))) R.tu(b, KLAPPT); }
  else if (b.tat === SCHLUCKT) {
    b.immun = 2; if (b.uhr < 14) sauge(R, b); if (b.uhr < WUMMS) return;
    b.immun = 0; b.innen = true; R.verwunde(b, Math.min(4, b.magen + 1), b.von); b.innen = false; if (b.hp > 0) R.betaeube(b, sek(2.8));
  } else if (b.tat === KLAPPT) { if (b.uhr >= TUER) R.tu(b, TAT.NORMAL); }
}

export default {
  welt: 'waschsalon', titel: 'Sechzig Grad, Buntes', schnipsel: 'Bringt Kuchen mit,',
  karte: 'Der fünfte Schnipsel steckte in einer Hosentasche. Die Hose ist seit Dienstag in der Wäsche.',
  ende: 'Es gibt Kuchen. Der Schnipsel ist etwas eingelaufen, aber lesbar. Kuchen steht meistens kalt.',
  viecher: [
    { name: 'Einzelsocke', art: 'bummler', hp: 1, tempo: 2.2 },
    { name: 'Klammerkrabbe', art: 'jaeger', hp: 2, tempo: 1.9 },
    { name: 'Schaumblase', art: 'flieger', hp: 1, tempo: 1.6 },
  ],
  etappen: [
    { titel: 'Vorwäsche', text: 'Achtzig Sekunden durchhalten, dann ist der Vorwaschgang vorbei.', ziel: 'halte', soll: 80, viecher: [3, 1, 1], nachschub: { alle: 11, typ: [0, 0, 2, 1], bis: 7 }, start: { bomben: 3, weite: 3, tempo: 2 } },
    { titel: 'Taschen leeren', text: 'Sieben Briefe wurden mitgewaschen. Das passiert, wenn man vorher nicht in die Taschen schaut.', ziel: 'briefe', soll: 7, viecher: [2, 1, 2], eigenheit: true, start: { bomben: 3, weite: 3, tempo: 2 } },
    { titel: 'Flusensieb', text: 'Alles muss raus. Im Schleudergang prallen die Bomben heute überall ab.', ziel: 'putz', viecher: [3, 2, 3], regel: 'flummi', start: { bomben: 3, weite: 3, tempo: 3 } },
    { titel: 'Trommel-Trude', text: 'Eine Industriemaschine mit Meinung. Manchmal steht ihre Tür offen, und dann schluckt sie alles, was in einer Reihe mit ihr liegt.', ziel: 'boss', dicht: 0.3, start: { bomben: 3, weite: 3, tempo: 3 } },
  ],
  boss: {
    name: 'Trommel-Trude', spruch: 'Noch 40 Minuten.', gross: 3, hp: 13, tempo: 1.0, wund: [TAT.BETAEUBT, OFFEN], koeder: [OFFEN],
    aufbau(R, b) { b.gang = 0; b.magen = 0; b.von = -1; b.innen = false; },
    schritt: waschgang,
    treffer(R, b) { if (b.tat !== OFFEN && b.tat !== TAT.BETAEUBT && !b.innen) return false; },
  },
};
