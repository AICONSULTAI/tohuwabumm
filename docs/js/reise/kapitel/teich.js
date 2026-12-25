/* Kapitel 1: Froschteich */
import { FELD, TAT, DT, RX, RY, REGELWERK, sek, klemme } from '../../konfig.js';

/* Taten des Dicken Unkerich. bilder/teich.js zeichnet nach denselben Zeiten. */
export const UNK = { DUCKT: 6, FLIEGT: 7, PLATSCHT: 8, ZIELT: 9, LECKT: 10, BAUCH: 11 };
export const UNKZEIT = { flug: sek(0.6), platsch: sek(0.6), aus: 8, halt: 12, ein: 18, bauch: sek(1.15) };
const REICHT = 6, BENOMMEN = 3.6, WELLE = 16;            // so viele Schritte nach der Landung schwappt es über die Nachbarfelder
export const TAKT = [1.25, 1, 0.85];                        // so streckt R.zone die Vorwarnung je Schwierigkeit
export const dauer = (R, s) => Math.round(sek(s) * TAKT[R.schwierig]);

/* Kommt jeder Lebende aus diesen Feldern heraus, bevor es kracht? Laufwege über freie Felder, mit einer halben Schrecksekunde.
   Was bis dahin eine Bombe trifft, gilt als versperrt: Niemand soll zwischen seiner eigenen Bombe und dem Gegner festsitzen. */
export function entkommt(R, felder, schritte) {
  const z = R.z, heiss = new Set(felder), zu = new Set(), ort = p => Math.round(p.y) * z.w + Math.round(p.x); for (const q of z.zonen) heiss.add(q.i);
  if (!z.spieler.some(p => p.lebt && heiss.has(ort(p)))) return true;
  for (const f of z.flammen) zu.add(f.i);
  for (const b of z.bomben) if (!b.flug && b.rest < schritte + 40) { const x = Math.round(b.x), y = Math.round(b.y); zu.add(y * z.w + x); for (let r = 1; r <= 4; r++) for (const i of R.linie(x, y, r, b.weite)) zu.add(i); }
  return z.spieler.every(p => {
    if (!p.lebt || !heiss.has(ort(p))) return true;
    let weit = Math.max(1, Math.floor((schritte * DT - 0.5) * (REGELWERK.tempoGrund + REGELWERK.tempoStufe * p.tempo))), rand = [ort(p)]; const da = new Set(rand);
    while (weit-- > 0) { const neu = []; for (const i of rand) for (let r = 1; r <= 4; r++) { const x = i % z.w + RX[r], y = ((i / z.w) | 0) + RY[r], j = y * z.w + x; if (!R.offen(x, y) || da.has(j) || zu.has(j)) continue; if (!heiss.has(j)) return true; da.add(j); neu.push(j); } rand = neu; }
    return false;
  });
}
/* Nach Auftritt und Benommenheit tut Berühren kurz noch nichts: Wer ihm gerade eine Bombe untergeschoben hat, kommt weg */
export const schone = (b, s = 0.7) => { if (b.harmlos && b.tat === TAT.NORMAL && b.uhr > sek(s)) b.harmlos = false; };
export const blickZu = (b, p) => { const dx = p.x - b.x, dy = p.y - b.y; b.r = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 4) : (dy > 0 ? 3 : 1); };

/* Zungenbahn: zwei Felder breit, endet am ersten Stein */
function bahn(R, b, r) {
  const z = R.z, l = []; let n = 0;
  for (; n < REICHT; n++) {
    const reihe = [-0.5, 0.5].map(q => [b.x + RX[r] * (1.5 + n) + (RX[r] ? 0 : q), b.y + RY[r] * (1.5 + n) + (RY[r] ? 0 : q)]);
    if (reihe.some(([x, y]) => !R.drin(x, y) || z.feld[y * z.w + x] === FELD.FEST)) break; for (const [x, y] of reihe) l.push(y * z.w + x);
  }
  return { r, n, felder: l };
}
const liegende = (R, felder) => R.z.bomben.filter(q => !q.flug && q.art !== 1 && felder.includes(Math.round(q.y) * R.z.w + Math.round(q.x)));
/* Wohin mit der Zunge? Bomben riecht er sofort, Leute nur manchmal. */
function appetit(R, b, warn) {
  let beste = null;
  for (let r = 1; r <= 4; r++) {
    const B = bahn(R, b, r); if (!B.n || !entkommt(R, B.felder, warn)) continue;
    const happen = liegende(R, B.felder).filter(q => q.rest > warn + UNKZEIT.aus + 4 || q.fern).length, leute = R.z.spieler.filter(p => p.lebt && B.felder.includes(Math.round(p.y) * R.z.w + Math.round(p.x))).length;
    const wert = happen * 10 + leute; if (wert && (!beste || wert > beste.wert)) beste = { ...B, wert, happen };
  }
  return beste;
}
/* Ringe um die Landestelle: [darunter, erste Welle, zweite Welle]. Steine brechen die Welle. */
function wellen(R, o, weit) {
  const z = R.z, ringe = [R.umkreis(o.x, o.y, 0.6), [], []];
  for (let r = 1; r <= 4; r++) for (const q of [-0.5, 0.5]) for (let n = 1; n <= (weit ? 2 : 1); n++) {
    const x = o.x + RX[r] * (0.5 + n) + (RX[r] ? 0 : q), y = o.y + RY[r] * (0.5 + n) + (RY[r] ? 0 : q); if (!R.drin(x, y) || z.feld[y * z.w + x] === FELD.FEST) break; ringe[n].push(y * z.w + x);
  }
  return ringe;
}
/* Landeplatz: in die Nähe des Ziels, ungern auf Steine, nie so, dass jemand nicht mehr wegkommt */
function landeplatz(R, b, warn) {
  const z = R.z, l = z.spieler.filter(p => p.lebt); if (!l.length) return null; const [nah] = R.naechster(b.x, b.y), p = R.zufall() < 0.7 ? nah : R.zufall.aus(l), daneben = R.zufall() < 0.45 + R.wut * 0.4 ? 0 : 2.2, plaetze = [];
  for (let y = 0.5; y < z.h - 1; y++) for (let x = 0.5; x < z.w - 1; x++) {
    const weg = Math.hypot(x - b.x, y - b.y); if (weg < 1 || weg > 6.5) continue; const steine = R.umkreis(x, y, 0.6).filter(i => z.feld[i] === FELD.FEST).length;
    plaetze.push({ x, y, wert: Math.abs(Math.hypot(x - p.x, y - p.y) - daneben) + steine * 1.4 + R.zufall() });
  }
  plaetze.sort((a, c) => a.wert - c.wert);
  return plaetze.slice(0, 24).find(o => { const l = wellen(R, o, R.wut >= 0.7); return entkommt(R, l[0], warn) && entkommt(R, l.flat(), warn + WELLE); }) || null;
}
function springe(R, b) {
  const warn = dauer(R, 1.5 - R.wut * 0.3), o = landeplatz(R, b, warn); if (!o) return false;
  wellen(R, o, R.wut >= 0.7).forEach((l, n) => R.zone(l, { art: n ? 1 : 0, warn: (warn + (n ? WELLE + (n - 1) * 8 : 0)) / TAKT[R.schwierig], heiss: n ? sek(0.25) : 12 }));
  b.ziel = o; b.duckt = warn - UNKZEIT.flug; blickZu(b, o); b.sprung++; R.tu(b, UNK.DUCKT); return true;
}
/* besitzer trägt die Länge der Zunge in Feldern bis ins Bild */
function zuenge(R, b, B, warn) { b.r = B.r; b.bahn = B; b.besitzer = B.n; b.warn = warn; b.sprung = 0; R.zone(B.felder, { art: 2, warn: warn / TAKT[R.schwierig], heiss: UNKZEIT.aus + UNKZEIT.halt }); R.tu(b, UNK.ZIELT); }

const unkerich = {
  name: 'Der Dicke Unkerich', spruch: 'Quak heißt nein.', gross: 2, hp: 12,
  koeder: [TAT.NORMAL, UNK.PLATSCHT, UNK.ZIELT],            // in diesen Momenten lohnt eine Bombe vor seinem Maul
  aufbau(R, b) {                                            // auf den Platz nahe der Mitte, an dem die wenigsten Steine drücken
    const z = R.z, mx = (z.w - 1) / 2, my = (z.h - 1) / 2; let wert = 1e9;
    for (let y = 1.5; y < z.h - 2; y++) for (let x = 1.5; x < z.w - 2; x++) { const v = Math.hypot(x - mx, y - my) + R.umkreis(x, y, 0.6).filter(i => z.feld[i] === FELD.FEST).length * 3 + Math.max(0, 5 - R.naechster(x, y)[1]) * 2; if (v < wert) { wert = v; b.x = x; b.y = y; } }
    b.harmlos = true; b.sprung = 0; b.besitzer = 0; b.tempo = 0;   // läuft nie, hüpft nur
  },
  schritt(R, b) {
    const T = UNKZEIT; schone(b);
    if (b.tat === TAT.NORMAL) {
      const [p] = R.naechster(b.x, b.y); if (p && b.uhr % 20 === 1) blickZu(b, p); if (!p || b.uhr < sek(0.4)) return;
      const warn = dauer(R, 1.15 - R.wut * 0.15), ruhe = dauer(R, 1.8 - R.wut * 1), B = b.sprung >= 2 && b.uhr % 6 === 0 ? appetit(R, b, warn) : null;   // nach zwei Sprüngen hat er wieder Hunger
      if (B && (B.happen || (b.uhr >= ruhe && R.zufall() < 0.4))) { zuenge(R, b, B, warn); return; }
      if (b.uhr >= ruhe && b.uhr % 6 === 3) springe(R, b);
    } else if (b.tat === UNK.DUCKT) {
      if (b.uhr >= b.duckt) { b.harmlos = true; b.von = { x: b.x, y: b.y }; R.tu(b, UNK.FLIEGT); }
    } else if (b.tat === UNK.FLIEGT) {
      const u = klemme(b.uhr / T.flug, 0, 1); b.x = b.von.x + (b.ziel.x - b.von.x) * u; b.y = b.von.y + (b.ziel.y - b.von.y) * u;
      if (u >= 1) { b.harmlos = false; R.zerquetsche(b); R.tu(b, UNK.PLATSCHT); }
    } else if (b.tat === UNK.PLATSCHT) {
      if (b.uhr < T.platsch) return; if (R.wut >= 0.5 && b.sprung % 2 === 1 && springe(R, b)) return; R.tu(b, TAT.NORMAL);
    } else if (b.tat === UNK.ZIELT) {
      if (b.uhr >= b.warn) R.tu(b, UNK.LECKT);
    } else if (b.tat === UNK.LECKT) {
      const z = R.z;
      if (b.uhr === T.aus) {
        for (const i of b.bahn.felder) if (z.feld[i] === FELD.WEICH) { R.sim.setzeFeld(i, FELD.LEER); R.sim.ereignis(['weg', i, -1]); }
        b.happen = liegende(R, b.bahn.felder); for (const q of b.happen) { q.r = 0; q.halt = false; q.wurf = null; q.flug = { x0: Math.round(q.x), y0: Math.round(q.y), x1: Math.round(b.x + RX[b.r] * 0.7), y1: Math.round(b.y + RY[b.r] * 0.7), u: 0, dauer: T.halt + T.ein }; }
      }
      if (b.uhr >= T.aus + T.halt + T.ein - 3) {
        const satt = (b.happen || []).filter(q => R.sim._entferne(q)); b.happen = null;
        if (satt.length) { b.taeter = satt[0].besitzer; R.sim.ereignis(['schluck', b.x, b.y]); R.tu(b, UNK.BAUCH); } else R.tu(b, TAT.NORMAL);
      }
    } else if (b.tat === UNK.BAUCH && b.uhr >= T.bauch) {
      R.sim.ereignis(['bumm', b.x, b.y, b.taeter, 1]); b.immun = 0; R.verwunde(b, 2, b.taeter); if (b.hp > 0) { b.harmlos = true; R.betaeube(b, sek(BENOMMEN)); }
    }
  },
};

export default {
  welt: 'teich', titel: 'Post am Teich', schnipsel: 'Liebe alle,',
  karte: 'Im Schilf klemmt der erste Schnipsel. Die Frösche sagen, sie wüssten von nichts. Dabei haben sie Tinte am Kinn.',
  ende: 'Zwei Wörter, ein Komma. Das ist noch kein Brief, aber ein Anfang. Weiter geht es über den Zaun.',
  viecher: [
    { name: 'Plagemücke', art: 'bummler', hp: 1, tempo: 1.4 },
    { name: 'Hechtsprung', art: 'renner', hp: 1, tempo: 1.5 },
    { name: 'Blutegel', art: 'jaeger', hp: 1, tempo: 1.8 },
  ],
  etappen: [
    { titel: 'Erst mal lüften', text: 'Die Mücken haben den Steg besetzt. Bombe legen, um die Ecke gehen, warten.', ziel: 'putz', viecher: [4, 0, 0], start: { bomben: 1, weite: 2, tempo: 1, schild: 1 } },
    { titel: 'Nasse Post', text: 'Vier Briefe stecken in den Schilfkörben. Bitte vor den Hechten finden.', ziel: 'briefe', soll: 4, viecher: [2, 1, 0], start: { bomben: 1, weite: 2, tempo: 1, schild: 1 } },
    { titel: 'Der Briefkasten im Schilf', text: 'Irgendwo steht ein Briefkasten. Freisprengen, hineinklettern. Die Strömung hilft, manchmal auch den anderen.', ziel: 'ausgang', viecher: [2, 1, 1], eigenheit: true, nachschub: { alle: 22, typ: [0], bis: 4 }, start: { bomben: 1, weite: 2, tempo: 1, schild: 1 } },
    { titel: 'Der Dicke Unkerich', text: 'Er sitzt auf dem Schnipsel und frisst alles, was vor seiner Zunge liegt. Auch Bomben.', ziel: 'boss', dicht: 0.28, porto: 2, start: { bomben: 2, weite: 2, tempo: 2, schild: 1 } },
  ],
  boss: unkerich,
};
