/* Kapitel 8: Mondkäserei */
import { FELD, DING, TAT, sek, klemme } from '../../konfig.js';
import { frist, feldVon, entkommt, fair, stapele, schone, benimm, erwache } from './finanzamt.js';

/* ---------- Das Unbekannte Fladen-Objekt ---------- */
export const FLADEN = { KLAPPE: 6, STRAHL: 7, METEORE: 8, MAEUSE: 9, KREISEL: 10, TOBT: 11, OFFEN: 12, KREISEL_LINKS: 13 };
/* Der kreisende Strahl in Schritten: anlauf, bis er brennt; vor, so lange leuchtet jedes Feld vorher; runde, einmal herum. Das Bild rechnet mit denselben Zahlen aus uhr. */
export const KREIS = { anlauf: sek(2.4), vor: sek(1.25), runde: sek(6.8) };
const { KLAPPE, STRAHL, METEORE, MAEUSE, KREISEL, TOBT, OFFEN, KREISEL_LINKS } = FLADEN, KLAPPE_AUF = [TAT.BETAEUBT, KLAPPE, STRAHL, OFFEN], RUND = Math.PI * 2;

/* Ablauf je Abschnitt. jagd: zu jemandem hin, dann Strahl. streu: Käse gezielt. reihen: Käse in Streifen. */
const PLAN = [['jagd', 'streu'], ['jagd', 'reihen', 'jagd', 'maeuse', 'streu'], ['kreisel', 'jagd', 'streu', 'maeuse']];
const strahlradius = b => (b.stufe === 2 ? 2.9 : 2.5), abstand = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const strahlfelder = (R, b) => R.umkreis(b.x, b.y, 2.9).filter(i => Math.hypot(i % R.z.w - b.x, ((i / R.z.w) | 0) - b.y) <= strahlradius(b));
const loesche = (R, art) => { const z = R.z; if (z.zonen.length) z.zonen = z.zonen.filter(q => q.art !== art); };

/* Bomben fliegen in die Klappe, weiche Blöcke in den Laderaum */
function sauge(R, b) {
  const { z, sim } = R, felder = new Set(strahlfelder(R, b));
  for (const o of z.bomben) if (!o.flug && o.art !== 1 && felder.has(feldVon(z, o))) { sim.ereignis(['wurf', Math.round(o.x), Math.round(o.y)]); Object.assign(o, { r: 0, halt: false, dann: 0, gleit: null, wurf: null, sog: true, flug: { x0: o.x, y0: o.y, x1: Math.round(b.x), y1: Math.round(b.y), u: 0, dauer: sek(0.55) } }); }
  if (b.uhr % 8 === 0) { const i = [...felder].find(k => z.feld[k] === FELD.WEICH); if (i !== undefined) { sim.setzeFeld(i, FELD.LEER); sim.ereignis(['weg', i, -1]); b.ladung++; } }
}
function schlucke(R, b) {
  const l = R.z.bomben.filter(o => o.sog && o.flug && o.flug.u > 0.8); if (!l.length) return false;
  for (const o of l) { R.sim._entferne(o); R.sim.ereignis(['bumm', Math.round(b.x), Math.round(b.y), o.besitzer, 0]); }
  b.immun = 0; b.satt = true; R.verwunde(b, 2, l[0].besitzer); b.satt = false; b.getroffen = 0; loesche(R, 0); if (b.hp > 0) benimm(R, b); return true;
}
const kreuz = (z, x, y) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < z.w && b < z.h).map(([a, b]) => b * z.w + a);
function welle(R, b, k) {
  const z = R.z, l = []; if (b.reihen) { for (let i = 0; i < z.feld.length; i++) if (((b.quer ? (i / z.w) | 0 : i % z.w) + b.dreh + k) % 3 === 0) l.push(i); }
  else { for (const p of z.spieler) if (p.lebt) l.push(...kreuz(z, Math.round(p.x), Math.round(p.y))); for (let n = 0; n < 1 + R.n; n++) l.push(...kreuz(z, R.zufall.zahl(z.w), R.zufall.zahl(z.h))); }
  R.zone(fair(R, l), { art: 1, warn: sek(1.1), heiss: sek(0.35) });
}
/* Welche Felder trifft der kreisende Strahl? Käselaibe und Kisten werfen Schatten. */
function lichtfelder(R, b) {
  const z = R.z, l = new Set();
  for (let i = 0; i < z.feld.length; i++) {
    const x = i % z.w, y = (i / z.w) | 0, dx = x - b.x, dy = y - b.y, d = Math.hypot(dx, dy); if (d < 1.9 || z.feld[i] === FELD.FEST) continue; let frei = true;
    for (let s = 1.6; s < d - 0.3 && frei; s += 0.15) { const j = Math.round(b.y + dy / d * s) * z.w + Math.round(b.x + dx / d * s); if (j !== i && z.feld[j] !== FELD.LEER) frei = false; } if (frei) l.add(i);
  }
  for (const p of z.spieler) if (p.lebt && !entkommt(R, p, l, 5)) for (const i of kreuz(z, Math.round(p.x), Math.round(p.y))) l.delete(i);   // ohne Deckung in Reichweite bleibt eine Lücke
  return l;
}
function kreisel(R, b) {
  const z = R.z, links = b.tat === KREISEL_LINKS, w0 = (b.r - 2) * RUND / 4; if (b.uhr === 1) stapele(R, Math.min(9, 3 + R.n + (b.ladung >> 1)), { ding: 0.2 }); if (b.uhr === sek(1)) b.licht = lichtfelder(R, b);
  if (b.licht?.size) for (const i of [...b.licht]) {
    const dx = i % z.w - b.x, dy = ((i / z.w) | 0) - b.y; let w = (Math.atan2(dy, dx) - w0) * (links ? -1 : 1) % RUND; if (w < -0.02) w += RUND;
    const heiss = klemme(Math.round(KREIS.runde / RUND / Math.hypot(dx, dy) * 1.05), 12, 30), start = Math.round(KREIS.anlauf + w / RUND * KREIS.runde - heiss / 2); if (b.uhr < start - KREIS.vor) continue;
    b.licht.delete(i); R.zone([i], { art: 2, warn: Math.max(sek(0.85), start - b.uhr) / [1.25, 1, 0.85][R.schwierig], heiss });
  }
  if (b.uhr >= KREIS.anlauf + KREIS.runde + 10) { b.ladung = 0; R.tu(b, OFFEN, sek([4, 3.4, 3][R.schwierig])); }
}
function maeuse(R, b) {
  const z = R.z, ab = (p, i) => Math.abs(p.x - i % z.w) + Math.abs(p.y - ((i / z.w) | 0)), l = R.umkreis(b.x, b.y, 3.4).filter(i => z.feld[i] === FELD.LEER && Math.hypot(i % z.w - b.x, ((i / z.w) | 0) - b.y) > 1.8 && !z.spieler.some(p => p.lebt && ab(p, i) < 2)); R.zufall.misch(l);
  for (let n = Math.min(1 + (R.n >> 1) + (b.stufe === 2 ? 1 : 0), 1 + R.n - R.viecher().length); n > 0 && l.length; n--) { const i = l.pop(); R.viech(0, i % z.w, (i / z.w) | 0); }
}
/* Zwischen den Abschnitten fällt ihm etwas aus der Tasche */
function schenke(R, b) {
  const l = b.stufe === 2 ? [DING.porto, DING.schild] : [DING.schild, DING.weite]; for (let k = 1; k < R.n; k += 2) l.push(DING.schild, DING.bombe);
  for (const art of l) { const i = R.platz(3); if (i >= 0 && R.sim.legeDing(i, art)) R.sim.ereignis(['streut', -1, i, art]); }
}

/* Unter etwas so Breitem darf es keine Sackgassen geben: Nur Laibe, die für sich stehen, bleiben liegen, immer samt Gegenüber */
function lichte(R) {
  const z = R.z, n = z.feld.length, da = new Set(), nah = (i, j) => Math.abs(i % z.w - j % z.w) < 2 && Math.abs(((i / z.w) | 0) - ((j / z.w) | 0)) < 2;
  for (let i = (n - 1) >> 1; i >= 0; i--) if (z.feld[i] === FELD.FEST) { const g = n - 1 - i; if ((g !== i && nah(i, g)) || [...da].some(j => nah(i, j))) z.feld[i] = z.feld[g] = FELD.LEER; else da.add(i).add(g); }
}

const boss = {
  name: 'Das Unbekannte Fladen-Objekt', spruch: 'Muh kommt in Frieden.', gross: 3, hp: 13, tempo: 1.9,
  wund: KLAPPE_AUF, koeder: [KLAPPE, STRAHL],
  aufbau(R, b) {
    lichte(R); b.hp = b.max = R.z.reise.soll = Math.max(1, Math.round(b.hp * (1 - 0.1 * (R.n - 1))));   // je Klappe zählen nur wenige Treffer, zu viert dauerte es sonst ewig
    Object.assign(b, { stufe: 0, nr: 0, ziel: 'jagd', opfer: -1, ladung: 0, getroffen: 0, satt: false, reihen: false, quer: false, dreh: 0, wellen: 0, licht: null });
  },
  schritt(R, b) {
    if (schlucke(R, b)) return; erwache(b);
    const naechstes = () => { b.getroffen = 0; R.tu(b, TAT.NORMAL); };
    if (b.getroffen > R.n >> 1 && KLAPPE_AUF.includes(b.tat)) { b.getroffen = 0; loesche(R, 0); b.reihen = false; b.wellen = 1; R.tu(b, METEORE, frist(R, 0.85)); return; }   // Klappe zu, beleidigt
    if (b.tat === TAT.NORMAL) {
      const stufe = R.wut < 0.34 ? 0 : R.wut < 0.67 ? 1 : 2; if (stufe > b.stufe) { b.stufe = stufe; b.nr = 0; R.tu(b, TOBT, sek(2.4)); return; }
      if (b.uhr === 1) { const l = R.z.spieler.filter(p => p.lebt); b.ziel = PLAN[b.stufe][b.nr++ % PLAN[b.stufe].length]; b.opfer = l.length ? R.zufall.aus(l).id : -1; }
      const pause = sek([0.7, 0.5, 0.4][b.stufe]);
      if (b.ziel === 'jagd') {
        const p = R.z.spieler.find(q => q.lebt && q.id === b.opfer) || R.naechster(b.x, b.y)[0], da = !p || abstand(p, b) < 2.2 || R.schwebe(b, p.x, p.y, [1.9, 2.5, 2.8][b.stufe]);
        if (b.uhr > sek(2.6) || (da && b.uhr > pause)) { R.tu(b, KLAPPE, frist(R, 1.15)); R.zone(fair(R, strahlfelder(R, b), 4), { art: 0, warn: sek(1.15), heiss: sek(1.4) }); } return;
      }
      if (b.ziel === 'kreisel') { if (R.schwebe(b, (R.z.w - 1) / 2, (R.z.h - 1) / 2, 3.4) && b.uhr > pause) { b.r = 1 + R.zufall.zahl(4); b.licht = null; R.tu(b, R.zufall() < 0.5 ? KREISEL : KREISEL_LINKS); } return; }
      if (b.uhr < pause) return; if (b.ziel === 'maeuse') { R.tu(b, MAEUSE, frist(R, 0.9)); return; }
      b.reihen = b.ziel === 'reihen'; b.quer = R.zufall() < 0.5; b.dreh = R.zufall.zahl(3); b.wellen = b.reihen ? 3 : 2 + (b.stufe >> 1); R.tu(b, METEORE, frist(R, 0.85)); return;
    }
    if (b.tat === KLAPPE) { if (b.uhr >= b.dauer) R.tu(b, STRAHL, sek(1.4)); return; }
    if (b.tat === STRAHL) { sauge(R, b); if (b.uhr >= b.dauer) R.tu(b, OFFEN, sek([2.6, 2.3, 2.1][R.schwierig])); return; }
    if (b.tat === OFFEN) { if (b.uhr >= b.dauer) naechstes(); return; }
    if (b.tat === METEORE) {
      const n = b.uhr - b.dauer, takt = sek(0.8); if (n === 0 && b.ladung) { stapele(R, Math.min(b.ladung, 4 + R.n)); b.ladung = 0; }
      if (n >= 0 && n % takt === 0 && n / takt < b.wellen) welle(R, b, n / takt); if (n >= takt * b.wellen) naechstes(); return;
    }
    if (b.tat === MAEUSE) { if (b.uhr === b.dauer) maeuse(R, b); if (b.uhr > b.dauer + sek(0.5)) naechstes(); return; }
    if (b.tat === KREISEL || b.tat === KREISEL_LINKS) { kreisel(R, b); return; }
    if (b.tat === TOBT) { b.immun = 2; if (b.uhr === sek(1.2)) schenke(R, b); if (b.uhr >= b.dauer) naechstes(); return; }
    naechstes();
  },
  treffer(R, b) { if (!b.satt && !KLAPPE_AUF.includes(b.tat)) return false; if (b.tat !== TAT.BETAEUBT) b.getroffen++; return true; },
  /* Letzter Gegner der Reise: Zum langen Abgang sind alle wieder da */
  tod(R, b) {
    const z = R.z; b.dauer = sek(6.4); b.harmlos = true; z.schatten.length = 0;
    for (const p of z.spieler) if (!p.lebt) { const m = z.wesen.find(q => q.art === 'marke' && q.besitzer === p.id), s = m || R.sim.karte.starts[0]; R.hole(p, Math.round(s.x), Math.round(s.y)); }
    schone(R, b.dauer + sek(1));
  },
};

export default {
  welt: 'mond', titel: 'Endstation Käse', schnipsel: 'Eure Oma',
  karte: 'Der letzte Schnipsel kreist um den Mond, in einem Unbekannten Fladen-Objekt. Die Kühe sagen, es gehöre nicht zu ihnen. Sie sagen es sehr schnell.',
  ende: 'Der Brief ist vollständig. Kurz durchatmen. Und dann vorlesen.',
  viecher: [
    { name: 'Mondmaus', art: 'jaeger', hp: 1, tempo: 2.2 },
    { name: 'Weltraumschrott', art: 'renner', hp: 2, tempo: 2.0 },
    { name: 'Schmelzkäsefledermaus', art: 'flieger', hp: 2, tempo: 2.2 },
  ],
  etappen: [
    { titel: 'Kleine Schritte', text: 'Die Mäuse waren zuerst hier. Das sehen nur sie so.', ziel: 'putz', viecher: [4, 2, 1], eigenheit: true, start: { bomben: 4, weite: 4, tempo: 3 } },
    { titel: 'Reifezeit', text: 'Hundert Sekunden, dann ist der Käse durch und das Tor geht auf.', ziel: 'halte', soll: 100, viecher: [2, 2, 1], nachschub: { alle: 12, typ: [0, 1, 2, 0], bis: 6 }, start: { bomben: 4, weite: 4, tempo: 3 } },
    { titel: 'Rampe frei', text: 'Der Briefkasten ist diesmal eine Rakete. Eigentlich ist es ein Briefkasten.', ziel: 'ausgang', viecher: [3, 1, 1], eigenheit: true, nachschub: { alle: 20, typ: [0, 1, 2], bis: 6 }, start: { bomben: 4, weite: 4, tempo: 4 } },
    { titel: 'Das Unbekannte Fladen-Objekt', text: 'Es schwebt, es strahlt, es riecht. Nur wenn die Klappe offen ist, kann ihm jemand etwas.', ziel: 'boss', dicht: 0.3, start: { bomben: 5, weite: 4, tempo: 4 } },
  ],
  boss,
};
