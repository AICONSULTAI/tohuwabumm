/* Kapitel 6: Kühlschrank um Mitternacht */
import { FELD, TAT, RX, RY, sek } from '../../konfig.js';
import { luft, naehere, rettung } from './waschsalon.js';

/* Der Eintopf von 2009. Schwappt dorthin, wo es gleich dunkel wird, und liegt danach platt da. Mit jedem Drittel Kraft
   verliert er eine Portion: gross 3, 2, 1, dafür schneller. Die Zahlen gehören zu den Bildern in bilder/kuehlschrank.js. */
const HOLT = 6, SCHWAPPT = 7, TRAEGE = 8, WIRFT = 9, TEILT = 10, SPUCKT = 11;
const ANLAUF = 60, PLATZT = 40, GETEILT = 76, SPUCK = 60;
const KLECKS = 0, LANDUNG = 1;                              // Zonenbilder
const dehnung = R => [1.25, 1, 0.85][R.schwierig];          // so streckt R.zone die Vorwarnung
const portion = b => (b.hp * 3 > b.max * 2 ? 3 : b.hp * 3 > b.max ? 2 : 1);
const WEIT = [0, 6, 5, 4], FLUG = [0, 8, 6.5, 5.2], KRIECH = [0, 2.3, 1.6, 1.1];   // je gross

/* Mitten, auf denen er liegen darf: ganz im Feld, bei geradem gross halbzahlig, und mindestens die Hälfte offen. Sonst läge er
   unerreichbar auf einem Block aus vier Eiswürfeln. */
function plaetze(R, g) {
  const z = R.z, l = [], h = g / 2 - 0.5; for (let y = h; y <= z.h - 1 - h; y++) for (let x = h; x <= z.w - 1 - h; x++) { let n = 0; for (const i of R.umkreis(x, y, h + 0.01)) if (z.feld[i] !== FELD.FEST) n++; if (n * 2 >= g * g) l.push([x, y]); } return l;
}
function naechsterPlatz(R, g, x, y, gut = () => true) { let beste = null, wert = 1e9; for (const p of plaetze(R, g)) { const d = Math.hypot(p[0] - x, p[1] - y); if (d < wert && gut(p)) { wert = d; beste = p; } } return beste; }
/* Alles, worüber er gleich schwappt, in der Reihenfolge, in der er dort ankommt: [Felder, Anteil des Wegs] */
function strecke(R, b, x, y) {
  const n = Math.max(1, Math.ceil(Math.hypot(x - b.x, y - b.y) * 3)), da = new Set(R.unter(b)), l = []; for (let k = 1; k <= n; k++) { const u = k / n, neu = R.umkreis(b.x + (x - b.x) * u, b.y + (y - b.y) * u, b.gross / 2 + 0.15).filter(i => !da.has(i)); for (const i of neu) da.add(i); if (neu.length) l.push([neu, u]); } return l;
}
/* Ein gutes Ziel ist nicht zu nah, sperrt niemanden ein, und jeder kommt noch von der Bahn herunter */
function gutesZiel(R, b, [x, y]) { if (Math.hypot(x - b.x, y - b.y) < 1.2 || !luft(R, b.gross, x, y)) return false; const l = strecke(R, b, x, y).flatMap(q => q[0]); return rettung(R, l, b).length === l.length; }
function kleckse(R, b) {
  const z = R.z, mitten = z.spieler.filter(p => p.lebt).map(p => [Math.round(p.x), Math.round(p.y)]), l = []; for (let k = 0; k < 2 + R.n + Math.round(R.wut * 3); k++) mitten.push([R.zufall.zahl(z.w), R.zufall.zahl(z.h)]);
  for (const [x, y] of mitten) for (let r = 0; r <= 4; r++) if ((!r || R.zufall() < 0.6) && R.drin(x + RX[r], y + RY[r])) l.push((y + RY[r]) * z.w + x + RX[r]); return rettung(R, l, b);
}
function broeckchen(R, b, n) {                              // was abfällt, läuft weiter
  const z = R.z, l = R.zufall.misch(R.umkreis(b.x, b.y, b.gross / 2 + 1.6).filter(i => { const x = i % z.w, y = (i / z.w) | 0; return R.offen(x, y) && R.naechster(x, y)[1] > 1.6; })); for (const i of l.slice(0, n)) R.viech(0, i % z.w, (i / z.w) | 0, sek(1));
}
function schwappe(R, b) {
  const g = b.gross, wut = R.wut, f = dehnung(R);
  if (b.tat !== TEILT && portion(b) < g) { const l = R.z.zonen; for (let i = l.length - 1; i >= 0; i--) if (l[i].art === LANDUNG && l[i].warn > 0) l.splice(i, 1); R.tu(b, TEILT); return; }   // den angesagten Sprung gibt es jetzt nicht mehr
  if (b.tat === TAT.NORMAL) {
    R.zerquetsche(b); if (b.uhr < sek(1.5 - wut * 0.6)) { b.halt = null; naehere(R, b, KRIECH[g]); return; }
    b.halt ||= naechsterPlatz(R, g, b.x, b.y) || [b.x, b.y]; if (!R.schwebe(b, b.halt[0], b.halt[1], KRIECH[g])) return;   // nie von einem Block herunter angreifen, da käme keine Bombe hin
    const l = g === 3 ? [HOLT, WIRFT] : g === 2 ? [HOLT, SPUCKT, HOLT, WIRFT] : [HOLT, SPUCKT]; b.gang = (b.gang + 1) % l.length; R.tu(b, l[b.gang]);
  } else if (b.tat === HOLT) {                              // lehnt sich zurück, das Ziel wird dunkel
    if (b.uhr === 1) {
      const l = R.sim.lebende(), p = l.length ? (R.zufall() < 0.6 ? R.naechster(b.x, b.y)[0] : R.zufall.aus(l)) : b, dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, WEIT[g] / d);
      const [x, y] = naechsterPlatz(R, g, b.x + dx * k, b.y + dy * k, q => gutesZiel(R, b, q)) || naechsterPlatz(R, g, (R.z.w - 1) / 2, (R.z.h - 1) / 2) || [b.x, b.y]; b.zielX = x; b.zielY = y; b.r = Math.abs(x - b.x) > Math.abs(y - b.y) ? (x > b.x ? 2 : 4) : y > b.y ? 3 : 1;
      const weg = Math.hypot(x - b.x, y - b.y); for (const [l, u] of strecke(R, b, x, y)) R.zone(l, { art: LANDUNG, warn: ANLAUF + weg * u / FLUG[g] * 60 / f, heiss: 14 });
    }
    if (b.uhr >= Math.round(ANLAUF * f)) R.tu(b, SCHWAPPT);
  } else if (b.tat === SCHWAPPT) { const da = R.schwebe(b, b.zielX, b.zielY, FLUG[g]); R.zerquetsche(b); if (da || b.uhr > sek(2)) { R.sim.ereignis(['platsch', b.x, b.y]); R.tu(b, TRAEGE); } }
  else if (b.tat === TRAEGE) { if (b.uhr >= sek(3.2 - wut * 0.3) * (R.schwierig ? 1 : 1.2)) R.tu(b, TAT.NORMAL); }
  else if (b.tat === WIRFT) { if (b.uhr === 1) R.zone(kleckse(R, b), { art: KLECKS, warn: sek(1.1), heiss: sek(1.7) }); if (b.uhr >= Math.round(sek(1.1) * f) + 24) R.tu(b, TAT.NORMAL); }
  else if (b.tat === SPUCKT) {
    if (b.uhr === 1) { const [p] = R.naechster(b.x, b.y); if (p) { const dx = p.x - b.x, dy = p.y - b.y; b.r = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 4) : dy > 0 ? 3 : 1; } }
    if (b.uhr === SPUCK) for (const k of [-1, 0, 1]) { const a = Math.atan2(RY[b.r], RX[b.r]) + k * 0.4, v = 4.6 + wut; R.geschoss({ typ: k ? 1 : 0, r: b.r, x: b.x + RX[b.r] * (g / 2 + 0.1), y: b.y + RY[b.r] * (g / 2 + 0.1), vx: Math.cos(a) * v, vy: Math.sin(a) * v }); }
    if (b.uhr >= SPUCK + 30) R.tu(b, TAT.NORMAL);
  } else if (b.tat === TEILT) {
    b.immun = Math.max(b.immun, 2);
    if (b.uhr === PLATZT) { const neu = portion(b), p = naechsterPlatz(R, neu, b.x, b.y); b.gross = neu; b.tempo = KRIECH[neu]; b.gang = -1; if (p) { b.x = p[0]; b.y = p[1]; } R.sim.ereignis(['portion', b.x, b.y, neu]); broeckchen(R, b, R.menge(2)); }
    if (b.uhr >= GETEILT) R.tu(b, TAT.NORMAL);
  }
}

export default {
  welt: 'kuehlschrank', titel: 'Mindestens haltbar bis', schnipsel: 'aber bitte frischen.',
  karte: 'Ganz hinten im Kühlschrank steht eine Dose von 2009. Sie hat Schnipsel sechs gegessen und Geschmack daran gefunden.',
  ende: 'Frischen Kuchen, verstanden. Die Dose kommt in den Restmüll, Abteilung Sondergenehmigung. Dafür braucht man ein Formular.',
  viecher: [
    { name: 'Schimmelfleck', art: 'bummler', hp: 1, tempo: 1.6 },
    { name: 'Flitzende Wurst', art: 'renner', hp: 1, tempo: 2.0 },
    { name: 'Frostbeule', art: 'jaeger', hp: 3, tempo: 1.3 },
  ],
  etappen: [
    { titel: 'Gemüsefach', text: 'Der Briefkasten steckt in einem Joghurtbecher. Im Sommer war das noch lustig.', ziel: 'ausgang', viecher: [3, 2, 0], nachschub: { alle: 17, typ: [0, 0, 1], bis: 7 }, start: { bomben: 3, weite: 3, tempo: 3 } },
    { titel: 'Licht aus', text: 'Sieben Briefe. Manchmal geht die Tür zu, dann ist es dunkel. Der Boden bleibt glatt.', ziel: 'briefe', soll: 7, viecher: [2, 2, 1], eigenheit: true, start: { bomben: 3, weite: 3, tempo: 2 } },
    { titel: 'Eiszeit', text: 'Neunzig Sekunden. Frostbeulen vertragen drei Treffer und keinen Spaß.', ziel: 'halte', soll: 90, viecher: [2, 1, 2], nachschub: { alle: 11, typ: [0, 1, 0, 2], bis: 8 }, start: { bomben: 3, weite: 4, tempo: 3 } },
    { titel: 'Der Eintopf von 2009', text: 'Wo es dunkel wird, schwappt er gleich hin. Danach liegt er platt da und verdaut. Je kleiner die Portion, desto flinker.', ziel: 'boss', dicht: 0.3, porto: 1, start: { bomben: 3, weite: 4, tempo: 3 } },
  ],
  boss: {
    name: 'Der Eintopf von 2009', spruch: 'Blubb. Nachschlag?', gross: 3, hp: 15, tempo: 1.1, koeder: [TRAEGE],   // verwundbar ist er immer, träge trifft man ihn nur leichter
    aufbau(R, b) { b.gang = -1; b.halt = null; b.zielX = b.x; b.zielY = b.y; },
    schritt: schwappe,
  },
};
