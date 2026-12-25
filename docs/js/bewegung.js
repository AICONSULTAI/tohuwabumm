/* Laufen. Diese Funktion benutzen Gastgeber UND Mitspieler: der Gastgeber rechnet die Wahrheit,
   der Mitspieler damit seine Vorhersage. Sie darf deshalb nur von (p, r, umg) abhängen, ohne Zufall und Uhr.

   Grundsatz: Eine Figur steht immer auf einer Gitterlinie, das heißt mindestens eine ihrer
   Koordinaten ist ganzzahlig. Ganze Zahlen sind Feldmitten. */
import { FELD, BODEN, RX, RY, DT, REGELWERK as R, LEIDEN, gegen } from './konfig.js';

const EPS = 1e-6, HILFE = 0.12;
const ganz = v => Math.abs(v - Math.round(v)) < EPS;

/* p:   { x, y, blick, tempo, leiden, starr, rr, rv, rohr, ki }
   umg: { w, h, feld, boden, rohre, bomben, welle, tick, regel }  (boden, rohre, welle dürfen fehlen) */
/* Liegende oder rollende Bombe auf dem Feld. Die heiße Kartoffel (art 1) klebt am Träger und versperrt nichts. */
export function bombeAuf(umg, x, y) { for (const b of umg.bomben) if (!b.flug && b.art !== 1 && Math.round(b.x) === x && Math.round(b.y) === y) return b; return null; }
export function frei(umg, x, y, p) {
  if (x < 0 || y < 0 || x >= umg.w || y >= umg.h || umg.feld[y * umg.w + x] !== FELD.LEER) return false;
  const b = bombeAuf(umg, x, y); return !b || (p && Math.round(p.x) === x && Math.round(p.y) === y);
}
export function tempoVon(p, umg) {
  const l = LEIDEN[p.leiden | 0]?.id; if (l === 'lahm') return R.tempoLahm; if (l === 'blitz') return R.tempoBlitz;
  return R.tempoGrund + R.tempoStufe * p.tempo + (umg.regel === 'turbo' ? 1.4 : 0);
}

/* Verschiebt p um höchstens weg Felder in Richtung r. Gibt r zurück, wenn ein Hindernis im Weg war. */
function schiebe(p, r, weg, umg, hilfe) {
  const waag = r === 2 || r === 4, d = waag ? RX[r] : RY[r];
  let a = waag ? p.x : p.y, q = waag ? p.y : p.x;                         // a: Laufachse, q: Querachse
  const setz = () => { if (waag) { p.x = a; p.y = q; } else { p.y = a; p.x = q; } };
  const offen = (A, Q) => (waag ? frei(umg, A, Q, p) : frei(umg, Q, A, p));
  let A = Math.round(a), Q = Math.round(q);
  if (!ganz(q)) {                                                        // zwischen zwei Reihen: erst einfädeln
    if (!hilfe) return 0;
    if (!offen(A + d, Q)) { const Q2 = Q + Math.sign(q - Q); if (Math.abs(q - Q) > HILFE && offen(A, Q2) && offen(A + d, Q2)) Q = Q2; else return r; }
    const n = Math.min(weg, Math.abs(Q - q)); q += Math.sign(Q - q) * n; weg -= n; if (ganz(q)) q = Q; setz(); if (weg <= EPS) return 0;
  } else q = Q;
  while (weg > EPS) {
    A = Math.round(a); const vor = (A - a) * d;                           // > 0: Feldmitte liegt noch vor uns
    if (vor > EPS) { const n = Math.min(weg, vor); a += d * n; weg -= n; if (ganz(a)) a = Math.round(a); continue; }
    if (!offen(A + d, Q)) {
      if (-vor > EPS) { const n = Math.min(weg, -vor); a -= d * n; if (ganz(a)) a = A; setz(); return r; }   // Feld ist inzwischen zu: zurück zur Mitte
      a = A; setz();
      return r;
    }
    const n = Math.min(weg, 0.5 + vor + 1e-4); a += d * n; weg -= n;      // bis knapp hinter die Feldgrenze, dann neu prüfen
  }
  if (ganz(a)) a = Math.round(a); setz(); return 0;
}

/* Ein Schritt. r = gewünschte Richtung. Rückgabe: { laeuft, stoss } — stoss = Richtung, in der ein Hindernis blockiert. */
export function bewege(p, r, umg) {
  if (p.starr > 0) return { laeuft: false, stoss: 0 };
  if ((p.ki ?? -1) < 0 && r) {   // nur Menschen; Computer haben ki 0..2
    if (umg.regel === 'spiegel') r = gegen(r); if (LEIDEN[p.leiden | 0]?.id === 'dreh') r = gegen(r); }
  const i = Math.round(p.y) * umg.w + Math.round(p.x), boden = umg.boden ? umg.boden[i] : 0, v = tempoVon(p, umg);
  let stoss = 0; if (r) p.blick = r;
  if (boden === BODEN.EIS) {                                              // Rutschen: Schwung in rr/rv
    if (r && (r === p.rr || p.rv < 0.9)) { p.rr = r; p.rv = Math.min(v * 1.15, Math.max(p.rv, v * 0.45) + 7 * DT); }
    else p.rv = Math.max(0, p.rv - (r ? 11 : 4.2) * DT);
    if (p.rv > 0 && p.rr) { stoss = schiebe(p, p.rr, p.rv * DT, umg, r === p.rr); if (stoss) p.rv = 0; }
  } else { p.rr = r; p.rv = r ? v : 0; if (r) stoss = schiebe(p, r, v * DT, umg, true); }
  if (boden >= 1 && boden <= 4) schiebe(p, boden, 1.25 * DT, umg, false); // Strömung
  const w = umg.welle;                                                    // Wellenbad: { r, von, dauer }, Front läuft einmal durch
  if (w && umg.tick >= w.von && umg.tick < w.von + w.dauer) {
    const waag = w.r === 2 || w.r === 4, L = waag ? umg.w : umg.h, u = (umg.tick - w.von) / w.dauer * (L + 5) - 2.5, wo = w.r === 2 || w.r === 3 ? u : L - 1 - u;
    if (Math.abs((waag ? p.x : p.y) - wo) < 1.6) schiebe(p, w.r, 6.2 * DT, umg, false);
  }
  if (umg.rohre && umg.rohre.length > 1) {                                // Rohrpost: { x, y } im Kreis verbunden
    const k = umg.rohre.findIndex(q => Math.abs(q.x - p.x) + Math.abs(q.y - p.y) < 0.55);
    if (k < 0) p.rohr = 0;
    else if (!p.rohr && Math.abs(umg.rohre[k].x - p.x) + Math.abs(umg.rohre[k].y - p.y) < 0.1) { const z = umg.rohre[(k + 1) % umg.rohre.length]; if (frei(umg, z.x, z.y, null)) { p.x = z.x; p.y = z.y; p.rohr = 1; } }
  }
  return { laeuft: !!r || p.rv > 0.4, stoss };
}
