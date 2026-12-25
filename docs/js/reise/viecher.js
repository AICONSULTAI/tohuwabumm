/* Wie sich kleine Gegner bewegen. Aussehen und Namen stehen je Welt im Kapitel und in bilder/, hier steht nur das Verhalten.
   Jede Funktion bekommt den Ablauf R und das Wesen q und wird jeden Schritt gerufen, solange q wach ist. */
import { TAT, RX, RY, sek } from '../konfig.js';

/* Wählt zufällig unter den offenen Nachbarn, am liebsten geradeaus, ungern zurück */
export function streife(R, q, fliegt, treu = 0.72) {
  const frei = [1, 2, 3, 4].filter(r => R.offen(q.zx + RX[r], q.zy + RY[r], fliegt)); if (!frei.length) return 0;
  if (frei.includes(q.r) && R.zufall() < treu) return q.r;
  const vor = frei.filter(r => r !== ((q.r + 1) % 4) + 1); return R.zufall.aus(vor.length ? vor : frei);
}
/* Nächster Schritt zum nächsten Menschen, 0 wenn keiner erreichbar ist */
export function pirsche(R, q, fliegt) {
  const d = R.abstaende(fliegt); let beste = 0, wert = d[q.zy * R.z.w + q.zx]; if (!(wert < 999)) return 0;
  for (let r = 1; r <= 4; r++) { const x = q.zx + RX[r], y = q.zy + RY[r]; if (!R.offen(x, y, fliegt)) continue; const v = d[y * R.z.w + x]; if (v < wert) { wert = v; beste = r; } }
  return beste;
}

export const VERHALTEN = {
  /* Trottet herum */
  bummler(R, q) { R.laufe(q, q.tempo, () => streife(R, q)); },
  /* Folgt dem nächsten Menschen, verliert ihn aber immer wieder aus den Augen */
  jaeger(R, q) { R.laufe(q, q.tempo, () => (R.zufall() < 0.78 && !q.muede ? pirsche(R, q) : 0) || streife(R, q)); if (q.muede > 0) q.muede--; else if (R.zufall() < 0.002) q.muede = sek(2); },
  /* Sieht er jemanden in gerader Linie, holt er aus und rennt, bis er anstößt. Danach ist er kurz benommen. */
  renner(R, q) {
    if (q.tat === TAT.HOLTAUS) { if (q.uhr >= sek(0.55)) R.tu(q, TAT.ANGRIFF); return; }
    if (q.tat === TAT.ANGRIFF) { R.laufe(q, q.tempo * 2.9, () => (R.offen(q.zx + RX[q.r], q.zy + RY[q.r]) ? q.r : 0)); if (q.steht) R.betaeube(q, sek(1.1)); return; }
    const r = q.pause > 0 ? 0 : R.sicht(q, 7); if (q.pause > 0) q.pause--;
    if (r && q.x === q.zx && q.y === q.zy) { q.r = r; q.pause = sek(2.5); R.tu(q, TAT.HOLTAUS); return; }
    R.laufe(q, q.tempo, () => streife(R, q));
  },
  /* Schwebt über weiche Blöcke und Bomben hinweg, oben ist er unerreichbar */
  flieger(R, q) { R.laufe(q, q.tempo, () => (R.zufall() < 0.35 ? pirsche(R, q, true) : 0) || streife(R, q, true, 0.8), true); },
  /* Lässt ab und zu eine kleine Bombe liegen */
  leger(R, q) {
    R.laufe(q, q.tempo, () => streife(R, q)); q.pause = (q.pause ?? sek(3)) - 1;
    if (q.pause <= 0 && q.x === q.zx && q.y === q.zy) { q.pause = sek(5 + R.zufall() * 3); const [p, d] = R.naechster(q.x, q.y); if (p && d < 7 && d > 1.5) R.sim.legeBombe(null, { x: q.x, y: q.y, weite: 1 }); }
  },
};
