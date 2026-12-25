/* Verrückte Runden: genau eine Regel je Runde, frei kombinierbar mit jeder Welt-Eigenheit.
   Haken wie in eigenheiten.js. Nebel zeichnet die Bühne, Spiegelwelt und Turbo-Tempo rechnet bewegung.js. */
import { FELD, BODEN, DING, DINGE, RX, RY, gegen, sek } from './konfig.js';
import { gleite, gleiten, begehbar, liegt, raeume, tausche, trittAufGleitende } from './eigenheiten.js';

const KARTOFFEL = { von: 7, bis: 11, erste: sek(2.5), pause: sek(2), schonfrist: sek(0.8), weite: 2, beruehrt: 0.75 };
const BEINE = { warten: sek(0.8), tempo: 1.5, geradeaus: 0.7 };
const REGEN = { ab: sek(5), anfang: 0.3, grenze: 0.45, ding: 0.88, abstandFigur: 2, abstandBombe: 3 };
const abstand = (o, x, y) => Math.abs(o.x - x) + Math.abs(o.y - y);

/* ---------- Heiße Kartoffel ---------- */
const kartoffel = {
  aufbau(sim) { sim.regelwerk = { b: null, wer: null, pause: KARTOFFEL.erste, schon: 0 }; },
  nachher(sim) {
    const z = sim.zustand, k = sim.regelwerk;
    const gib = p => { if (k.wer) k.wer.kartoffel = 0; k.wer = p; p.kartoffel = 1; k.schon = KARTOFFEL.schonfrist; sim.ereignis(['kartoffel', p.id]); };
    const weg = () => { if (k.wer) k.wer.kartoffel = 0; const n = z.bomben.indexOf(k.b); if (n >= 0) z.bomben.splice(n, 1); k.b = k.wer = null; k.pause = KARTOFFEL.pause; };
    if (sim.entschieden || sim.lebende().length < 2) { if (k.b) weg(); return; }
    if (!k.b) {
      if (--k.pause > 0) return;
      const zuender = sek(KARTOFFEL.von + sim.zufall() * (KARTOFFEL.bis - KARTOFFEL.von));
      for (const p of sim.zufall.misch(sim.lebende())) {                    // wer gerade auf einer Bombe steht, bekommt sie nicht
        const b = sim.legeBombe(null, { x: Math.round(p.x), y: Math.round(p.y), art: 1, weite: KARTOFFEL.weite, zuender, stachel: 0, fern: 0, gratis: true });
        if (b) { k.b = b; gib(p); break; }
      }
      if (!k.b) return;
    }
    if (!k.wer.lebt) { weg(); return; }
    if (k.schon > 0) k.schon--;
    else {
      let naechster = null, d0 = KARTOFFEL.beruehrt;
      for (const p of z.spieler) { if (!p.lebt || p === k.wer) continue; const d = abstand(p, k.wer.x, k.wer.y); if (d < d0) { d0 = d; naechster = p; } }
      if (naechster) { k.b.besitzer = k.wer.id; gib(naechster); }           // wer sie weitergibt, bekommt den Treffer gutgeschrieben
    }
    const b = k.b; b.x = k.wer.x; b.y = k.wer.y; if (--b.rest > 0) return;
    k.wer.kartoffel = 0; sim.zuende(b); k.b = k.wer = null; k.pause = KARTOFFEL.pause;
  },
};

/* ---------- Bomben mit Beinen ---------- */
/* Würde eine Bombe auf (x,y) die Figur p treffen? */
function trifft(z, x, y, weite, p) {
  const X = Math.round(p.x), Y = Math.round(p.y); if (X !== x && Y !== y) return false;
  const dx = Math.sign(X - x), dy = Math.sign(Y - y), n = Math.abs(X - x) + Math.abs(Y - y); if (n > weite) return false;
  for (let k = 1; k < n; k++) if (z.feld[(y + dy * k) * z.w + x + dx * k] !== FELD.LEER) return false;
  return true;
}
const beine = {
  nachher(sim) {
    const z = sim.zustand;
    for (const b of z.bomben) {
      if (!liegt(b) || b.gleit || b.zuender - b.rest < BEINE.warten) continue;
      const x = Math.round(b.x), y = Math.round(b.y), chef = z.spieler.find(p => p.id === b.besitzer && p.lebt);
      const wege = [1, 2, 3, 4].filter(r => begehbar(sim, b, r) && !(chef && trifft(z, x + RX[r], y + RY[r], b.weite, chef))); if (!wege.length) continue;   // sie läuft niemandem ins Versteck nach, der sie gelegt hat
      const scheu = wege.filter(r => !z.spieler.some(p => p.lebt && abstand(p, x + RX[r] * 2, y + RY[r] * 2) < 1.5));   // weicht Figuren aus, solange es geht
      const wahl = scheu.length ? scheu : wege, seiten = wahl.filter(r => r !== gegen(b.geht || 0)), l = seiten.length ? seiten : wahl;
      const r = l.includes(b.geht) && sim.zufall() < BEINE.geradeaus ? b.geht : sim.zufall.aus(l);
      if (gleite(sim, b, r, BEINE.tempo)) b.geht = r;
    }
    gleiten(sim);
  },
  tritt(sim, b, r) { b.geht = r; return trittAufGleitende(sim, b, r); },
};

/* ---------- Sperrmüll ---------- */
const regen = {
  aufbau(sim) {                                                             // vorher Platz schaffen, sonst fiele lange nichts
    const z = sim.zustand, weich = [], boden = z.feld.reduce((n, f) => n + (f !== FELD.FEST), 0);
    for (let i = 0; i < z.feld.length; i++) if (z.feld[i] === FELD.WEICH) weich.push(i);
    sim.zufall.misch(weich); sim.regelwerk = { boden, uhr: REGEN.ab }; raeume(sim, weich.slice(Math.round(boden * REGEN.anfang)));
  },
  nachher(sim) {
    const z = sim.zustand, k = sim.regelwerk; if (z.rest <= 0 || sim.entschieden || --k.uhr > 0) return;
    k.uhr = Math.round(sek(115) / k.boden * (0.7 + 0.6 * sim.zufall()));    // größere Arena, mehr Sperrmüll
    let weich = z.schatten.length; for (const f of z.feld) if (f === FELD.WEICH) weich++;
    if (weich + 1 > k.boden * REGEN.grenze) return;
    const orte = [];
    for (let i = 0; i < z.feld.length; i++) {
      const x = i % z.w, y = (i / z.w) | 0; if (z.boden[i] === BODEN.ROHR || !sim.frei(x, y) || sim.dingAuf(i) >= 0 || z.schatten.some(s => s.i === i)) continue;
      if (z.spieler.some(p => p.lebt && abstand(p, x, y) < REGEN.abstandFigur) || z.bomben.some(b => abstand(b, x, y) < REGEN.abstandBombe)) continue;
      if (!z.wesen.some(w => abstand(w, x, y) < 2)) orte.push(i);
    }
    if (orte.length) sim.lassFallen(sim.zufall.aus(orte), FELD.WEICH, sim.zufall() < REGEN.ding ? sim.wuerfleDing() : -1);
  },
};

export const REGEL = {
  nebel: {},
  riesen: {
    aufbau(sim) { for (const p of sim.zustand.spieler) { p.weite = DINGE[DING.weite].max; p.super = 1; } tausche(sim, [DING.weite, DING.super], [DING.bombe, DING.tempo, DING.schild]); },
  },
  turbo: { aufbau(sim) { sim.zuender = sek(1.5); } },
  flummi: {
    aufbau(sim) { sim.zuender = sek(3.1); for (const p of sim.zustand.spieler) p.stiefel = 1; tausche(sim, [DING.stiefel], [DING.bombe, DING.weite, DING.tempo]); },
    prallt(sim, b) { const t = sim.zustand.tick; if (!(t - b.geprallt < 12)) { b.geprallt = t; sim.ereignis(['prallt', Math.round(b.x), Math.round(b.y)]); } return true; },
  },
  kartoffel, spiegel: {}, beine, regen,
};
