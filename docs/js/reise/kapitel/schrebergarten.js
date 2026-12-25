/* Kapitel 2: Schrebergarten */
import { FELD, TAT, DT, RX, RY, sek } from '../../konfig.js';
import { entkommt, schone, blickZu, dauer, TAKT } from './teich.js';

/* Taten von Vorstand Heckmann. bilder/schrebergarten.js zeichnet nach denselben Zeiten. */
export const HEK = { DREHT_AUF: 6, MAEHT: 7, BREMST: 8, PARAGRAF: 9 };
export const HEKZEIT = { bremst: sek(0.55), paragraf: sek(1.3), pfiff: sek(0.6), spross: sek(1.6) };

/* Sein Musterrasen: wenige Regentonnen, um die ein Aufsitzmäher überall herumkommt. Gut die Hälfte aller Bahnen endet an einer. */
const RASEN = { 13: '...T.........|.........T...|.............|.T....T......|.............|......T....T.|.............|...T.........|.........T...', 17: '.................|..T....T.........|............T....|.................|.....T.........T.|.................|.T.........T.....|.................|....T............|.........T....T..|.................' };

const bombeBei = (R, x, y) => R.z.bomben.find(q => !q.flug && q.art !== 1 && Math.round(q.x) === x && Math.round(q.y) === y);
/* Passt er mit der Mitte auf (x, y)? Er ist zwei Felder breit, Hecken mäht er einfach um. */
function passt(R, x, y, bomben = true) { for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) { const X = x + a, Y = y + b; if (!R.drin(X, Y) || R.z.feld[Y * R.z.w + X] === FELD.FEST || (bomben && bombeBei(R, X, Y))) return false; } return true; }
/* Mähbahn von (x, y) in Richtung r bis zur Tonne oder zum Rand */
function bahn(R, x, y, r) {
  const z = R.z, l = []; let n = 0; while (passt(R, x + RX[r], y + RY[r], false)) { x += RX[r]; y += RY[r]; n++; for (const q of [-0.5, 0.5]) l.push((y + (RY[r] ? RY[r] * 0.5 : q)) * z.w + x + (RX[r] ? RX[r] * 0.5 : q)); }
  return { r, n, tonne: R.drin(x + RX[r] * 1.5 + (RX[r] ? 0 : 0.5), y + RY[r] * 1.5 + (RY[r] ? 0 : 0.5)), felder: l, leute: z.spieler.filter(p => p.lebt && l.includes(Math.round(p.y) * z.w + Math.round(p.x))).length };
}
/* Nach sauberen Fahrten wird er übermütig und nimmt sich Bahnen vor, an deren Ende eine Tonne steht. Je leichter die Stufe, desto früher. */
const kuehn = (R, b) => b.sauber >= R.schwierig;
const besteBahn = (R, b, warn) => [1, 2, 3, 4].map(r => bahn(R, b.x, b.y, r)).filter(B => B.n >= 2 && B.leute && entkommt(R, B.felder, warn)).sort((a, c) => (kuehn(R, b) ? c.tonne - a.tonne : 0) || c.leute - a.leute || a.n - c.n)[0];
/* Nächster Schritt zu einem Platz, von dem aus eine Bahn jemanden trifft. Fährt um Bomben und Leute herum. */
function rangiere(R, b) {
  const z = R.z, k = (x, y) => (y - 0.5) * z.w + x - 0.5, von = new Map([[k(b.x, b.y), 0]]), schlange = [[b.x, b.y]]; let ersatz = 0;
  for (let q = 0; q < schlange.length; q++) {
    const [x, y] = schlange[q], erst = von.get(k(x, y)), gut = q ? [1, 2, 3, 4].map(r => bahn(R, x, y, r)).filter(B => B.n >= 3 && B.leute) : []; if (gut.length) { if (!kuehn(R, b) || gut.some(B => B.tonne)) return erst; ersatz ||= erst; }
    for (const r of R.zufall.misch([1, 2, 3, 4])) { const X = x + RX[r], Y = y + RY[r]; if (von.has(k(X, Y)) || !passt(R, X, Y) || z.spieler.some(p => p.lebt && Math.abs(p.x - X) < 1.2 && Math.abs(p.y - Y) < 1.2)) continue; von.set(k(X, Y), erst || r); schlange.push([X, Y]); }
  }
  return ersatz;
}
const fegeBahn = R => { const l = R.z.zonen; let n = 0; for (const q of l) if (q.art > 1) l[n++] = q; l.length = n; };
function drehAuf(R, b, B, warn) {
  b.r = B.r; b.warn = warn; b.tempoMaeht = (7 + R.wut * 2) * [0.9, 1, 1.1][R.schwierig]; b.fahrten++;
  B.felder.forEach((i, k) => R.zone([i], { art: B.r % 2 ? 1 : 0, warn: (warn + Math.floor(k / 2) / b.tempoMaeht / DT) / TAKT[R.schwierig], heiss: 5 })); R.tu(b, HEK.DREHT_AUF);
}
/* Rumms: Tonne oder Bombe im Mähwerk */
function kracht(R, b, s) { fegeBahn(R); b.harmlos = true; b.sauber = 0; R.sim.ereignis(['kracht', b.x + RX[b.r], b.y + RY[b.r]]); R.betaeube(b, sek(s)); }
/* Ein Stück geradeaus. Rückgabe: 'bombe', 'tonne', 'rand' oder '' */
function fahre(R, b, tempo) {
  const waag = RX[b.r] !== 0, a = waag ? 'x' : 'y', q = waag ? 'y' : 'x', d = RX[b.r] + RY[b.r], weg = tempo * DT, vor = o => (Math.round(o[a]) - b[a]) * d;
  const o = R.z.bomben.find(o => !o.flug && o.art !== 1 && Math.abs(Math.round(o[q]) - b[q]) < 1 && vor(o) > 0 && vor(o) <= 1.5 + weg); if (o) { b[a] = Math.round(o[a]) - d * 1.5; return 'bombe'; }
  const hier = Math.round(b[a] - 0.5) + 0.5, amPlatz = Math.abs(b[a] - hier) < 1e-6; if (amPlatz) b[a] = hier;
  if (amPlatz && !passt(R, b.x + RX[b.r], b.y + RY[b.r], false)) return R.drin(b.x + RX[b.r] * 1.5 + (waag ? 0 : 0.5), b.y + RY[b.r] * 1.5 + (waag ? 0.5 : 0)) ? 'tonne' : 'rand';
  const ziel = amPlatz ? hier + d : d > 0 ? Math.floor(b[a] - 0.5) + 1.5 : Math.ceil(b[a] - 0.5) - 0.5; b[a] = Math.abs(ziel - b[a]) <= weg ? ziel : b[a] + d * weg;
  R.zerquetsche({ x: b.x + RX[b.r] * 0.4, y: b.y + RY[b.r] * 0.4, gross: 2 }); return '';
}
/* Hecken nach Satzung: kurze Reihen, nie auf Leute, nie mehr als ein Viertel des Gartens */
function saeHecken(R, b) {
  const z = R.z, darf = (x, y) => R.offen(x, y) && R.sim.dingAuf(y * z.w + x) < 0 && Math.max(Math.abs(b.x - x), Math.abs(b.y - y)) > 1.6 && !z.sprossen.some(s => s.i === y * z.w + x) && !z.wesen.some(q => q.art === 'marke' && q.x === x && q.y === y) && !z.spieler.some(p => p.lebt && Math.abs(p.x - x) + Math.abs(p.y - y) < 2.4);
  let platz = Math.round(z.feld.length * 0.24) - z.feld.reduce((n, f) => n + (f === FELD.WEICH ? 1 : 0), 0) - z.sprossen.length, reihen = 2 + (R.n > 2 ? 1 : 0);
  for (let v = 0; v < 30 && reihen > 0 && platz > 0; v++) {
    let x = R.zufall.zahl(z.w), y = R.zufall.zahl(z.h), n = 0; const r = R.zufall() < 0.5 ? 2 : 3;
    for (; n < 3 && platz > 0 && darf(x, y); n++, x += RX[r], y += RY[r]) { z.sprossen.push({ i: y * z.w + x, rest: HEKZEIT.spross }); R.sim.ereignis(['spross', y * z.w + x]); platz--; } if (n) reihen--;
  }
}
function wachse(R) {
  const z = R.z; if (!z.sprossen.length) return;
  for (const s of z.sprossen.slice()) {
    const x = s.i % z.w, y = (s.i / z.w) | 0, weg = () => { const k = z.sprossen.indexOf(s); if (k >= 0) z.sprossen.splice(k, 1); }; if (z.flammen.some(f => f.i === s.i)) { weg(); continue; } if (--s.rest > 0) continue;
    weg(); if (R.offen(x, y) && !z.spieler.some(p => p.lebt && Math.abs(p.x - x) < 0.95 && Math.abs(p.y - y) < 0.95) && !z.wesen.some(q => q.art !== 'geschoss' && Math.abs(q.x - x) < q.gross / 2 + 0.4 && Math.abs(q.y - y) < q.gross / 2 + 0.4)) { R.sim.setzeFeld(s.i, FELD.WEICH, R.zufall() < 0.3 ? R.sim.wuerfleDing() : -1); R.sim.ereignis(['gewachsen', s.i]); }
  }
}

const heckmann = {
  name: 'Vorstand Heckmann', spruch: 'Das steht so in Paragraf 7.', gross: 2, hp: 5, tempo: 2.3,
  wund: [TAT.BETAEUBT],                                    // sonst prallt alles an der Motorhaube ab
  koeder: [HEK.DREHT_AUF, HEK.MAEHT],                       // jetzt lohnt eine Bombe in seiner Bahn
  aufbau(R, b) {
    const z = R.z, s = R.sim, l = RASEN[z.w >= 17 ? 17 : 13].split('|'), steht = i => z.spieler.some(p => p.y * z.w + p.x === i);
    for (let i = 0; i < z.feld.length; i++) { const t = l[(i / z.w) | 0]?.[i % z.w] === 'T' && !steht(i); if (t !== (z.feld[i] === FELD.FEST)) s.setzeFeld(i, t ? FELD.FEST : FELD.LEER); }
    let wert = 1e9; for (let y = 0.5; y < z.h - 1; y++) for (let x = 0.5; x < z.w - 1; x++) if (passt(R, x, y)) { const v = Math.hypot(x - (z.w - 1) / 2, y - (z.h - 1) / 2) + Math.max(0, 6 - R.naechster(x, y)[1]) * 2; if (v < wert) { wert = v; b.x = x; b.y = y; } }
    b.harmlos = true; b.fahrten = b.sauber = 0;
  },
  treffer(R, b) { if (b.tat !== TAT.BETAEUBT) return false; b.dauer = Math.min(b.dauer, b.uhr + sek(1)); },   // der Schreck macht ihn wach: ein Treffer je Rumms
  schritt(R, b) {
    schone(b, 1); wachse(R); const T = HEKZEIT, warn = dauer(R, 1.3 - R.wut * 0.3);
    if (b.tat === TAT.NORMAL) {
      const [p] = R.naechster(b.x, b.y); if (!p) return;
      if (Math.abs(b.x % 1 - 0.5) < 1e-6 && Math.abs(b.y % 1 - 0.5) < 1e-6) {
        b.x = Math.floor(b.x) + 0.5; b.y = Math.floor(b.y) + 0.5;   // gerade rücken, sonst bekommt die Bahn krumme Feldnummern
        if (b.uhr < dauer(R, 0.9 - R.wut * 0.4)) { blickZu(b, p); return; } if (!b.rollt && b.uhr % 4) return; b.rollt = false;
        let B = besteBahn(R, b, warn); if (!B && b.uhr > sek(4)) B = [1, 2, 3, 4].map(r => bahn(R, b.x, b.y, r)).filter(o => o.n >= 3 && entkommt(R, o.felder, warn)).sort((a, c) => c.n - a.n)[0];
        if (B) { drehAuf(R, b, B, warn); return; } const r = rangiere(R, b); if (!r) return; b.r = r; b.rollt = true;
      }
      if (fahre(R, b, (b.tempo + R.wut) * [0.9, 1, 1.1][R.schwierig]) === 'bombe') kracht(R, b, 3.6);
    } else if (b.tat === HEK.DREHT_AUF) {
      if (b.uhr >= b.warn) { b.harmlos = false; R.tu(b, HEK.MAEHT); }
    } else if (b.tat === HEK.MAEHT) {
      const w = fahre(R, b, b.tempoMaeht); if (w === 'tonne') kracht(R, b, 4.4); else if (w === 'bombe') kracht(R, b, 3.6); else if (w === 'rand') { fegeBahn(R); b.sauber++; R.tu(b, HEK.BREMST); }
    } else if (b.tat === HEK.BREMST) {
      if (b.uhr < T.bremst) return; const B = R.wut >= 0.5 && b.fahrten % 2 ? besteBahn(R, b, warn) : null; if (B) drehAuf(R, b, B, warn); else R.tu(b, b.fahrten % 2 ? TAT.NORMAL : HEK.PARAGRAF);
    } else if (b.tat === HEK.PARAGRAF) {
      if (b.uhr === T.pfiff) saeHecken(R, b); if (b.uhr >= T.paragraf) R.tu(b, TAT.NORMAL);
    }
  },
  tod(R) { R.z.sprossen.length = 0; },
};

export default {
  welt: 'schrebergarten', titel: 'Betreten nur für Mitglieder', schnipsel: 'am Samstag',
  karte: 'Der Verein hat den zweiten Schnipsel eingezogen. Er lag 1,3 Zentimeter über der Grundstücksgrenze.',
  ende: 'Samstag also. Der Vorstand tritt zurück und in eine Harke. Der Wind weht nach Chlor.',
  viecher: [
    { name: 'Nacktschnecke', art: 'bummler', hp: 2, tempo: 1.0 },
    { name: 'Wühlmaus', art: 'renner', hp: 1, tempo: 1.7 },
    { name: 'Kaffeewespe', art: 'flieger', hp: 1, tempo: 1.9 },
  ],
  etappen: [
    { titel: 'Heckenpost', text: 'Fünf Briefe in fünf Hecken. Der Verein erlaubt Sprengungen zwischen 15 und 17 Uhr.', ziel: 'briefe', soll: 5, viecher: [2, 1, 0], start: { bomben: 1, weite: 2, tempo: 2 } },
    { titel: 'Schneckenalarm', text: 'Schnecken halten zwei Treffer aus. Sie haben ja auch sonst Geduld.', ziel: 'putz', viecher: [3, 1, 1], start: { bomben: 2, weite: 2, tempo: 2 } },
    { titel: 'Kaffee und Wespen', text: 'Eine Minute durchhalten. Den Kuchen dabei bitte ignorieren.', ziel: 'halte', soll: 60, viecher: [0, 1, 2], eigenheit: true, nachschub: { alle: 11, typ: [2, 2, 1, 0], bis: 6 }, start: { bomben: 2, weite: 2, tempo: 2 } },
    { titel: 'Vorstand Heckmann', text: 'Er fährt Aufsitzmäher und kennt die Satzung. An einer Regentonne bleibt er allerdings hängen.', ziel: 'boss', dicht: 0.28, porto: 1, start: { bomben: 2, weite: 3, tempo: 2 } },
  ],
  boss: heckmann,
};
