/* Die Eigenheit jeder Welt. Sim ruft die Haken auf (siehe Bauplan). Zufall nur aus sim.zufall, Zeit nur aus z.tick.
   Nichts hier verletzt jemanden: Ausscheiden kann man weiterhin nur durch Bomben und Torschluss. */
import { FELD, BODEN, DING, RX, RY, DT, gegen, sek } from './konfig.js';

const LIEGEZEIT = 20;                                       // Schritte, die eine frische Bombe erst einmal liegen bleibt
const TREIBTEMPO = 1.43;                                    // Felder pro Sekunde: alle 0,7 s ein Feld
export const TAKT = {                                       // Schritte: erst = erstes Mal, alle = Abstand, vor = Ankündigung
  dunkel:    { erst: sek(15), alle: sek(22), vor: sek(1.5), dauer: sek(4.5), blende: sek(0.45) },
  schleuder: { erst: sek(13), alle: sek(16), vor: sek(2),   dauer: sek(0.6) },
  welle:     { erst: sek(13), alle: sek(18), vor: sek(2.5), dauer: sek(1.9), front: 12 },
};
const SAUGER = { tempo: 1.6, erwacht: sek(2), kaputt: sek(5), ruhe: sek(3), blick: 4, beruehrt: 0.65 };
const WUCHERN = { von: sek(14), bis: sek(24), spross: sek(2), ding: 0.15, brand: sek(10), abstand: 3 };

const drin = (z, x, y) => x >= 0 && y >= 0 && x < z.w && y < z.h;
const waag = r => r === 2 || r === 4;
const mitte = b => Number.isInteger(b.x) && Number.isInteger(b.y);
const auf = (o, x, y) => Math.round(o.x) === x && Math.round(o.y) === y;
const figurAuf = (z, x, y) => z.spieler.some(p => p.lebt && auf(p, x, y));
export const liegt = b => !b.flug && !b.r && b.art !== 1;

/* ---------- Gleiten: liegende Bomben langsam feldweise verschieben. r bleibt dabei 0, x/y wandern ---------- */
function offen(z, b, x, y) {
  if (!drin(z, x, y) || z.feld[y * z.w + x] !== FELD.LEER || figurAuf(z, x, y)) return false;
  return !z.bomben.some(o => o !== b && !o.flug && o.art !== 1 && auf(o, x, y));
}
export function begehbar(sim, b, r) {
  const z = sim.zustand, x = Math.round(b.x) + RX[r], y = Math.round(b.y) + RY[r];
  return offen(z, b, x, y) && !z.bomben.some(o => o !== b && o.gleit && o.gleit.x1 === x && o.gleit.y1 === y);
}
export function gleite(sim, b, r, tempo) {
  if (!liegt(b) || b.gleit || !mitte(b) || !begehbar(sim, b, r)) return false;
  b.gleit = { r, tempo, x0: b.x, y0: b.y, x1: b.x + RX[r], y1: b.y + RY[r], u: 0 }; return true;
}
export function gleiten(sim) {
  const z = sim.zustand; if (sim.gleitTick === z.tick) return; sim.gleitTick = z.tick;    // Eigenheit und Regel rufen beide
  for (const b of z.bomben) {
    const g = b.gleit; if (!g) continue;
    if (b.flug || b.r) { b.gleit = null; continue; }
    const vorher = g.u; g.u += g.tempo * DT;
    if (vorher < 0.5 && g.u >= 0.5) {
      g.u = Math.max(g.u, 0.501);                                                         // nie genau auf der Feldgrenze, dort rundet es je nach Richtung anders
      if (!offen(z, b, g.x1, g.y1)) { [g.x0, g.x1, g.y0, g.y1] = [g.x1, g.x0, g.y1, g.y0]; g.r = gegen(g.r); g.u = 0.501; }   // Ziel ist inzwischen belegt: zurück
    }
    if (g.u >= 1) { b.x = g.x1; b.y = g.y1; b.gleit = null; } else { b.x = g.x0 + (g.x1 - g.x0) * g.u; b.y = g.y0 + (g.y1 - g.y0) * g.u; }
  }
}
/* Gleitende Bombe so übergeben, dass Sim.rolle sie sauber auf dem Gitter übernimmt */
function uebergib(sim, b, r) {
  const g = b.gleit; if (!g) return;
  if (waag(g.r) !== waag(r)) { b.gleit = null; b.r = g.r; } else if (offen(sim.zustand, b, Math.round(b.x) + RX[r], Math.round(b.y) + RY[r])) b.gleit = null;
}
export function schubse(sim, b, r) { uebergib(sim, b, r); return sim.rolle(b, r); }
export const trittAufGleitende = (sim, b, r) => { uebergib(sim, b, r); return false; };

/* ---------- Karte ---------- */
const spiegelfeld = (z, i) => z.w * z.h - 1 - i;
/* Start- und Schutzfelder samt Gegenüber */
function tabu(sim, mitNachbarn) {
  const z = sim.zustand, t = new Set();
  for (const i of mitNachbarn ? sim.karte.schutz : sim.karte.starts.map(s => s.y * z.w + s.x)) { t.add(i); t.add(spiegelfeld(z, i)); }
  return t;
}
/* Weiche Blöcke wegnehmen, ihr Inhalt zieht unter andere um */
export function raeume(sim, felder) {
  const z = sim.zustand, dinge = [];
  for (const i of felder) if (z.feld[i] === FELD.WEICH) { if (sim.versteckt[i] >= 0) dinge.push(sim.versteckt[i]); sim.versteckt[i] = -1; sim.setzeFeld(i, FELD.LEER); }
  const leer = []; for (let i = 0; i < z.feld.length; i++) if (z.feld[i] === FELD.WEICH && sim.versteckt[i] < 0) leer.push(i);
  sim.zufall.misch(leer); for (const art of dinge) if (leer.length) sim.versteckt[leer.pop()] = art;
}
/* Dinge, die in dieser Runde sinnlos sind, gegen nützliche tauschen */
export function tausche(sim, sinnlos, ersatz) {
  const v = sim.versteckt; for (let i = 0; i < v.length; i++) if (sinnlos.includes(v[i])) v[i] = sim.zufall.aus(ersatz);
}

/* ---------- Froschteich: Strömung ---------- */
/* Kürzeste Runde durch Feld c um den Block s herum: Breitensuche mit Merker, ob der Strahl von s nach oben gekreuzt wurde */
const BAHN = { kurz: 8, lang: 22, umkreis: 4 };
function rundeUm(z, gesperrt, c, s, von, tiefe) {
  const n = z.w * z.h, sx = s % z.w, sy = (s / z.w) | 0, schlange = [c]; von.fill(-1); von[c] = c; tiefe[c] = 0;
  for (let k = 0; k < schlange.length; k++) {
    const a = schlange[k]; if (tiefe[a] >= BAHN.lang) return null;
    const i = a % n, seite = a >= n ? 1 : 0, x = i % z.w, y = (i / z.w) | 0;
    for (let r = 1; r <= 4; r++) {
      const X = x + RX[r], Y = y + RY[r], j = Y * z.w + X; if (!drin(z, X, Y) || z.feld[j] === FELD.FEST || gesperrt.has(j)) continue;
      const kreuzt = Y < sy && ((x === sx && X === sx + 1) || (x === sx + 1 && X === sx)), q = j + (seite ^ (kreuzt ? 1 : 0)) * n;
      if (von[q] >= 0) continue; von[q] = a; tiefe[q] = tiefe[a] + 1;
      if (q === c + n) { const weg = []; let e = q; while (e !== c) { weg.push(e % n); e = von[e]; } return new Set(weg).size === weg.length ? weg.reverse() : null; }
      schlange.push(q);
    }
  }
  return null;
}
function stroemung(sim) {
  const z = sim.zustand, n = z.w * z.h, zu = tabu(sim, false), bekannt = new Map(), von = new Int16Array(2 * n), tiefe = new Uint8Array(2 * n); let frei = 0;
  for (let i = 0; i < n; i++) if (z.feld[i] !== FELD.FEST) frei++;
  for (let s = 0; s < (n + 1) >> 1; s++) if (z.feld[s] === FELD.FEST) for (let c = 0; c < n; c++) {   // die andere Hälfte ist das Spiegelbild
    if (z.feld[c] === FELD.FEST || zu.has(c) || Math.abs(c % z.w - s % z.w) > BAHN.umkreis || Math.abs(((c / z.w) | 0) - ((s / z.w) | 0)) > BAHN.umkreis) continue;
    const weg = rundeUm(z, zu, c, s, von, tiefe); if (!weg || weg.length < BAHN.kurz) continue;
    const name = weg.slice().sort((a, b) => a - b).join(); if (!bekannt.has(name)) bekannt.set(name, weg);
  }
  const wahl = [...bekannt.values()].map(weg => {
    let knicke = 0; for (let k = 0; k < weg.length; k++) if (weg[(k + 1) % weg.length] - weg[k] !== weg[k] - weg[(k + weg.length - 1) % weg.length]) knicke++;
    return { weg, wert: Math.min(weg.length, 14) - knicke * 0.9 + sim.zufall() * 5 };     // lange, ruhige Bahnen zuerst, aber nicht immer dieselben
  }).sort((a, b) => b.wert - a.wert);
  const belegt = new Set();
  for (const { weg } of wahl) {
    if (belegt.size > frei * 0.34) break;
    const gegenueber = weg.map(i => spiegelfeld(z, i)), selbst = weg.includes(gegenueber[0]), alle = new Set([...weg, ...gegenueber]);
    if (alle.size !== (selbst ? 1 : 2) * weg.length) continue;                            // überlappt halb mit dem eigenen Spiegelbild
    if ([...alle].some(i => belegt.has(i)) || belegt.size + alle.size > frei * 0.46) continue;
    const bahn = sim.zufall() < 0.5 ? weg : weg.slice().reverse();
    bahn.forEach((i, k) => {
      const d = bahn[(k + 1) % bahn.length] - i, r = d === 1 ? 2 : d === -1 ? 4 : d > 0 ? 3 : 1;
      z.boden[i] = r; if (!selbst) z.boden[spiegelfeld(z, i)] = gegen(r); belegt.add(i); belegt.add(spiegelfeld(z, i));
    });
  }
}
const teich = {
  aufbau: stroemung,
  tritt: trittAufGleitende,
  nachher(sim) {
    const z = sim.zustand;
    for (const b of z.bomben) if (liegt(b) && !b.gleit && b.zuender - b.rest >= LIEGEZEIT) { const r = z.boden[Math.round(b.y) * z.w + Math.round(b.x)]; if (r >= 1 && r <= 4) gleite(sim, b, r, TREIBTEMPO); }
    gleiten(sim);
  },
};

/* ---------- Angekündigte Ereignisse ---------- */
function takt(sim, art, mitRichtung, los) {
  const z = sim.zustand, e = sim.eigen, t = TAKT[art]; e.uhr ??= t.erst;
  if (z.warnung) { if (--z.warnung.rest <= 0) { const r = z.warnung.r; z.warnung = null; e.uhr = t.alle; los(r); } return; }
  if (--e.uhr - t.vor > 0 || z.rest < t.vor + t.dauer || sim.entschieden) return;         // im Torschluss kommt nichts Neues dazu
  let r = 0; if (mitRichtung) { do r = 1 + sim.zufall.zahl(4); while (r === e.letzte); e.letzte = r; }
  z.warnung = { art, r, rest: t.vor }; sim.ereignis(['warnung', art, r]);
}

/* ---------- Kühlschrank: Glatteis, und die Tür geht zu ---------- */
function eisflaechen(sim) {
  const z = sim.zustand, zu = tabu(sim, true), n = z.w * z.h, felder = []; let frei = 0;
  for (let i = 0; i < n; i++) if (z.feld[i] !== FELD.FEST) { frei++; if (!zu.has(i)) felder.push(i); }
  const ziel = frei * 0.3; let da = 0;
  for (let versuch = 0; versuch < 14 && da < ziel; versuch++) {
    const start = sim.zufall.aus(felder); if (z.boden[start] === BODEN.EIS) continue;
    const fleck = [start], gross = 6 + sim.zufall.zahl(5);
    for (let k = 0; k < 60 && fleck.length < gross; k++) {
      const i = sim.zufall.aus(fleck), r = 1 + sim.zufall.zahl(4), X = i % z.w + RX[r], Y = ((i / z.w) | 0) + RY[r], j = Y * z.w + X;
      if (drin(z, X, Y) && z.feld[j] !== FELD.FEST && !zu.has(j) && z.boden[j] !== BODEN.EIS && !fleck.includes(j)) fleck.push(j);
    }
    if (fleck.length < 4) continue;
    for (const i of fleck) for (const j of [i, spiegelfeld(z, i)]) if (z.boden[j] !== BODEN.EIS) { z.boden[j] = BODEN.EIS; da++; }
  }
}
const kuehlschrank = {
  aufbau: eisflaechen,
  vorher(sim) {
    const z = sim.zustand, e = sim.eigen, t = TAKT.dunkel;
    takt(sim, 'dunkel', false, () => { e.zu = t.dauer; sim.ereignis(['dunkel', 1]); });
    if (e.zu > 0 && (--e.zu <= 0 || z.rest <= 0)) { e.zu = 0; sim.ereignis(['dunkel', 0]); }
    const nach = z.dunkel + (e.zu > 0 ? 1 : -1) / t.blende; z.dunkel = nach < 0 ? 0 : nach > 1 ? 1 : nach;
  },
};

/* ---------- Finanzamt: Rohrpost ---------- */
/* Ein Rohrfeld braucht zwei Nachbarn übers Eck, sonst kommt man an und sitzt mit der ersten Bombe in der Falle */
function winkel(z, i) {
  const x = i % z.w, y = (i / z.w) | 0, geht = r => drin(z, x + RX[r], y + RY[r]) && z.feld[i + RY[r] * z.w + RX[r]] !== FELD.FEST, l = [];
  for (const a of [1, 3]) for (const b of [2, 4]) if (geht(a) && geht(b)) l.push([i + RY[a] * z.w, i + RX[b]]);
  return l;
}
function rohrpost(sim) {
  const z = sim.zustand, zu = tabu(sim, true), n = z.w * z.h, feld = i => ({ x: i % z.w, y: (i / z.w) | 0 }), starts = sim.karte.starts;
  const weit = (a, b) => { const p = feld(a), q = feld(b); return Math.abs(p.x - q.x) + Math.abs(p.y - q.y); };
  const zumStart = i => { const p = feld(i); let d = 99; for (const s of starts) d = Math.min(d, Math.abs(s.x - p.x) + Math.abs(s.y - p.y)); return d; };
  const orte = []; for (let i = 0; i < n >> 1; i++) if (z.feld[i] !== FELD.FEST && !zu.has(i) && winkel(z, i).length) orte.push(i);
  let beste = null, wert = -1;
  for (const a of orte) for (const b0 of orte) for (const b of [b0, spiegelfeld(z, b0)]) {
    if (b0 <= a) continue; const A = spiegelfeld(z, a), B = spiegelfeld(z, b);
    const v = Math.min(weit(a, b), weit(a, B), weit(a, A), weit(b, B)) + 0.8 * Math.min(3, zumStart(a), zumStart(b), zumStart(A), zumStart(B)) + sim.zufall() * 2;
    if (v > wert) { wert = v; beste = [a, b, A, B]; }
  }
  if (!beste) return;
  const frei = new Set();
  for (const i of beste) { frei.add(i); for (const j of sim.zufall.aus(winkel(z, i))) frei.add(j); z.boden[i] = BODEN.ROHR; }
  raeume(sim, frei); z.rohre = beste.map(feld);
}
const finanzamt = {
  aufbau: rohrpost,
  tritt: trittAufGleitende,
  vorher(sim) { const v = sim.eigen.vorher ??= new Map(); for (const p of sim.zustand.spieler) v.set(p.id, [p.x, p.y]); },
  nachher(sim) {
    const z = sim.zustand, v = sim.eigen.vorher;
    for (const p of z.spieler) if (p.lebt && p.rohr) { const [x, y] = v.get(p.id); if (Math.abs(p.x - x) + Math.abs(p.y - y) > 1.5) sim.ereignis(['rohr', p.id, Math.round(x), Math.round(y), p.x, p.y]); }
    if (z.rohre.length < 2) return;                                                       // z.rohre bleibt die ganze Runde gleich: Mitspieler erfahren es nur am Rundenanfang
    for (const b of z.bomben) {
      if (b.flug || b.art === 1) continue;
      const k = z.rohre.findIndex(q => Math.abs(q.x - b.x) + Math.abs(q.y - b.y) < 0.55); if (k < 0) { b.imRohr = false; continue; }
      const q = z.rohre[k]; if (!b.r || b.halt || b.imRohr || Math.abs(q.x - b.x) + Math.abs(q.y - b.y) > 0.07) continue;
      const a = z.rohre[(k + 1) % z.rohre.length]; b.imRohr = true;
      if (sim.frei(a.x, a.y) && !figurAuf(z, a.x, a.y)) { b.x = a.x; b.y = a.y; sim.ereignis(['rohr', -1, q.x, q.y, a.x, a.y]); }
    }
  },
};

/* ---------- Omas Wohnzimmer: Saugroboter ---------- */
const STUFEN = [DING.tempo, DING.bombe, DING.weite];
function spucke(sim, w) {
  const z = sim.zustand, bauch = sim.eigen.bauch, start = Math.round(w.y) * z.w + Math.round(w.x), da = new Set([start]), schlange = [start];
  for (let k = 0; k < schlange.length && bauch.length; k++) {
    const i = schlange[k], x = i % z.w, y = (i / z.w) | 0;
    if (sim.frei(x, y) && sim.dingAuf(i) < 0 && !figurAuf(z, x, y) && !z.flammen.some(f => f.i === i) && !z.schatten.some(s => s.i === i)) {
      const art = bauch.shift(); sim.legeDing(i, art); sim.ereignis(['streut', -1, i, art]);
    }
    for (const r of sim.zufall.misch([1, 2, 3, 4])) { const X = x + RX[r], Y = y + RY[r], j = Y * z.w + X; if (drin(z, X, Y) && !da.has(j) && z.feld[j] === FELD.LEER) { da.add(j); schlange.push(j); } }
  }
  w.voll = bauch.length;
}
const saugerFrei = (z, x, y) => drin(z, x, y) && z.feld[y * z.w + x] === FELD.LEER;
/* Kann der Sauger von (x,y) in Richtung r? Eine liegende Bombe schubst er los. */
function saugerWeg(sim, x, y, r, schieben) {
  const z = sim.zustand, X = x + RX[r], Y = y + RY[r]; if (!saugerFrei(z, X, Y)) return false;
  const b = z.bomben.find(o => !o.flug && o.art !== 1 && auf(o, X, Y)); if (!b) return true;
  if (b.r) return b.r === r;
  if (!schieben || !schubse(sim, b, r)) return false;
  sim.ereignis(['tritt', X, Y]); return true;
}
function saugerDreht(sim, w) {
  const z = sim.zustand, x = w.x, y = w.y, offen = [1, 2, 3, 4].filter(r => saugerWeg(sim, x, y, r, false)), seiten = offen.filter(r => r !== gegen(w.r));
  for (const r of seiten) for (let n = 1; n <= SAUGER.blick; n++) {                       // riecht Dinge in gerader Linie
    const X = x + RX[r] * n, Y = y + RY[r] * n; if (!saugerFrei(z, X, Y)) break;
    if (sim.dingAuf(Y * z.w + X) >= 0) return r;
  }
  if (w.r && sim.zufall() < 0.82 && saugerWeg(sim, x, y, w.r, true)) return w.r;
  const zur = seiten.filter(r => r !== w.r); if (zur.length) return sim.zufall.aus(zur);
  if (w.r && saugerWeg(sim, x, y, w.r, true)) return w.r;
  return offen.length ? sim.zufall.aus(offen) : 0;
}
const wohnzimmer = {
  aufbau(sim) {
    const z = sim.zustand, cx = (z.w - 1) / 2, cy = (z.h - 1) / 2, platz = [], schutz = tabu(sim, true), abstand = i => Math.hypot(i % z.w - cx, ((i / z.w) | 0) - cy);
    for (let i = 0; i < z.feld.length; i++) if (z.feld[i] !== FELD.FEST && Math.max(Math.abs(i % z.w - cx), Math.abs(((i / z.w) | 0) - cy)) <= 2) platz.push(i);
    raeume(sim, platz);
    const nah = platz.filter(i => !schutz.has(i)).sort((a, b) => abstand(a) - abstand(b) || a - b), i = nah[sim.zufall.zahl(Math.min(2, nah.length))];
    z.wesen.push({ id: 1, art: 'sauger', x: i % z.w, y: (i / z.w) | 0, r: 0, kaputt: 0, voll: 0 });
    sim.eigen.bauch = []; sim.eigen.ruhe = new Map(); sim.eigen.dreh = 0;
  },
  tritt: trittAufGleitende,
  nachher(sim) {
    const z = sim.zustand, e = sim.eigen, w = z.wesen.find(o => o.art === 'sauger'); if (!w) return;
    const x = Math.round(w.x), y = Math.round(w.y), i = y * z.w + x;
    if (z.feld[i] !== FELD.LEER) { sim.ereignis(['saugerkaputt', x, y]); z.wesen.splice(z.wesen.indexOf(w), 1); spucke(sim, w); return; }
    if (w.kaputt > 0) { w.kaputt--; if (e.bauch.length) spucke(sim, w); return; }
    if (z.tick < SAUGER.erwacht) return;
    if (z.flammen.some(f => f.i === i)) { w.kaputt = SAUGER.kaputt; w.x = x; w.y = y; w.r = 0; sim.ereignis(['saugerkaputt', x, y]); spucke(sim, w); return; }
    if (mitte(w)) {
      if (e.dreh > 0) e.dreh--;
      else { const r = saugerDreht(sim, w); if (!r) e.dreh = 15; else if (w.r && r !== w.r) e.dreh = 8; w.r = r; }                       // dreht sichtbar auf der Stelle
    }
    if (w.r && !(e.dreh > 0)) {
      const a = waag(w.r) ? 'x' : 'y', d = waag(w.r) ? RX[w.r] : RY[w.r], hinter = (w[a] - Math.round(w[a])) * d;
      if (hinter > 0 && !saugerWeg(sim, x, y, w.r, true)) w.r = gegen(w.r);                // unterwegs zugebaut worden
      else { const vor = w[a], ziel = d > 0 ? Math.floor(vor) + 1 : Math.ceil(vor) - 1; w[a] = vor + d * SAUGER.tempo * DT; if ((w[a] - ziel) * d >= -1e-9) w[a] = ziel; }
    }
    const X = Math.round(w.x), Y = Math.round(w.y), art = Math.abs(w.x - X) + Math.abs(w.y - Y) < 0.3 ? sim.nimmDing(Y * z.w + X) : -1;
    if (art >= 0) { e.bauch.push(art); sim.ereignis(['sauger', X, Y, art]); }
    for (const p of z.spieler) {
      if (!p.lebt || p.schutz > 0 || (e.ruhe.get(p.id) || 0) > z.tick || Math.abs(p.x - w.x) + Math.abs(p.y - w.y) >= SAUGER.beruehrt) continue;
      e.ruhe.set(p.id, z.tick + SAUGER.ruhe); let weg = -1;
      for (const s of sim.zufall.misch(STUFEN.slice())) if (sim.nimmStufe(p, s)) { weg = s; e.bauch.push(s); break; }
      sim.ereignis(['gezupft', p.id, weg, X, Y]);
    }
    w.voll = e.bauch.length;
  },
};

/* ---------- Mondkäserei: Schwerelos ---------- */
const mond = {
  aufbau(sim) { for (const p of sim.zustand.spieler) p.stiefel = 1; tausche(sim, [DING.stiefel], [DING.bombe, DING.weite, DING.schleuder]); },
  tritt(sim, b, r) {
    const z = sim.zustand, x = Math.round(b.x), y = Math.round(b.y);
    for (const n of [3, 4, 2, 5, 1]) {
      const X = x + RX[r] * n, Y = y + RY[r] * n; if (!sim.frei(X, Y) || figurAuf(z, X, Y)) continue;
      if (!sim.wirf(b, r, n)) return false;
      b.gleit = null; b.flug.dauer = sek(0.5 + 0.1 * n); b.flug.hoch = true; return true;
    }
    return false;
  },
  beiDingBrand(sim, i, r) {
    const z = sim.zustand, x = i % z.w + RX[r], y = ((i / z.w) | 0) + RY[r], j = y * z.w + x;
    if (!r || !sim.frei(x, y) || sim.dingAuf(j) >= 0) return false;
    const art = sim.nimmDing(i); sim.legeDing(j, art); sim.ereignis(['schubs', i, j, art]); return true;
  },
};

/* ---------- Waschsalon: Schleudergang ---------- */
const waschsalon = {
  tritt: trittAufGleitende,
  vorher(sim) {
    const z = sim.zustand, e = sim.eigen;
    takt(sim, 'schleuder', true, r => { e.r = r; e.fenster = TAKT.schleuder.dauer; e.offen = new Set(z.bomben.filter(liegt).map(b => b.id)); sim.ereignis(['schleuder', r]); });
    if (!(e.fenster > 0)) return; e.fenster--;                                            // kurzes Zeitfenster: Bomben hintereinander machen erst Platz
    for (const b of z.bomben) if (e.offen.has(b.id) && (b.r || b.flug || schubse(sim, b, e.r))) e.offen.delete(b.id);
  },
};

/* ---------- Freibad: Wellenbad ---------- */
const freibad = {
  tritt: trittAufGleitende,
  vorher(sim) {
    const z = sim.zustand, e = sim.eigen;
    takt(sim, 'welle', true, r => {
      z.welle = { r, von: z.tick, dauer: sek(((waag(r) ? z.w : z.h) + 5) / TAKT.welle.front) }; e.mit = new Map(); sim.ereignis(['welle', r]);
    });
    if (z.welle && z.tick >= z.welle.von + z.welle.dauer) z.welle = null;
    if (!e.mit) return;
    const w = z.welle; let unterwegs = false;
    for (const b of z.bomben) {
      const m = e.mit.get(b.id);
      if (m) { if (b.r === m.r && !b.flug) { unterwegs = true; if (!b.halt && (b[m.a] - m.ab) * m.d >= m.felder - 0.5) b.halt = true; } continue; }
      if (!w || !liegt(b)) continue;
      const a = waag(w.r) ? 'x' : 'y', d = waag(w.r) ? RX[w.r] : RY[w.r], L = waag(w.r) ? z.w : z.h, u = (z.tick - w.von) / w.dauer * (L + 5) - 2.5, wo = d > 0 ? u : L - 1 - u;
      if (Math.abs(b[a] - wo) < 1 && schubse(sim, b, w.r)) { e.mit.set(b.id, { r: w.r, a, d, ab: Math.round(b[a]), felder: 1 + sim.zufall.zahl(2) }); unterwegs = true; }
    }
    if (!w && !unterwegs) e.mit = null;
  },
};

/* ---------- Schrebergarten: Wuchern ---------- */
/* Neben tickenden Bomben und um eingesperrte Figuren wächst nichts: die Hecke darf niemandem den Fluchtweg nehmen */
function darfWachsen(sim, i) {
  const z = sim.zustand, x = i % z.w, y = (i / z.w) | 0;
  if (z.feld[i] !== FELD.LEER || sim.dingAuf(i) >= 0 || z.schatten.some(s => s.i === i) || z.flammen.some(f => f.i === i)) return false;
  if (z.bomben.some(b => b.art !== 1 && Math.abs(b.x - x) + Math.abs(b.y - y) <= WUCHERN.abstand)) return false;
  for (const p of z.spieler) {
    if (!p.lebt) continue; const X = Math.round(p.x), Y = Math.round(p.y), d = Math.abs(p.x - x) + Math.abs(p.y - y); if (d < 1) return false;
    if (d > 2) continue; let wege = 0;
    for (let r = 1; r <= 4; r++) if ((X + RX[r] !== x || Y + RY[r] !== y) && sim.frei(X + RX[r], Y + RY[r])) wege++;
    if (wege < 2) return false;
  }
  return true;
}
const schrebergarten = {
  tritt: trittAufGleitende,
  beiFeldWeg(sim, i) {
    const e = sim.eigen; if (!e.hecke?.[i]) return;
    (e.wachsen ??= []).push({ i, bei: sim.zustand.tick + WUCHERN.von + sim.zufall.zahl(WUCHERN.bis - WUCHERN.von), spross: null, warten: 0 });
  },
  vorher(sim) { const e = sim.eigen; if (!e.hecke) e.hecke = sim.zustand.feld.map(f => (f === FELD.WEICH ? 1 : 0)); },   // erst jetzt: Sperrmüll räumt nach uns auf
  nachher(sim) {
    const z = sim.zustand, e = sim.eigen; if (!e.wachsen?.length) return;
    if (z.rest <= WUCHERN.spross) { e.wachsen.length = 0; z.sprossen.length = 0; return; }
    e.wachsen = e.wachsen.filter(q => {
      const welk = () => { const k = z.sprossen.indexOf(q.spross); if (k >= 0) z.sprossen.splice(k, 1); q.spross = null; q.warten = 0; };
      if (z.feld[q.i] !== FELD.LEER) { welk(); return z.feld[q.i] !== FELD.FEST && q.bei > z.tick; }                      // etwas anderes war schneller
      if (!q.spross) {
        if (z.tick < q.bei) return true;
        if (!darfWachsen(sim, q.i)) { q.bei = z.tick + 30; return true; }
        q.spross = { i: q.i, rest: WUCHERN.spross }; z.sprossen.push(q.spross); sim.ereignis(['spross', q.i]); return true;
      }
      if (z.flammen.some(f => f.i === q.i)) { welk(); q.bei = z.tick + WUCHERN.brand; return true; }
      if (q.spross.rest > 1) { q.spross.rest--; return true; }
      if (!darfWachsen(sim, q.i)) { if (++q.warten > sek(4)) { welk(); q.bei = z.tick + sek(4); } return true; }
      welk(); sim.setzeFeld(q.i, FELD.WEICH, sim.zufall() < WUCHERN.ding ? sim.wuerfleDing() : -1); sim.ereignis(['gewachsen', q.i]); return false;
    });
  },
};
/* Auch ohne eigene Bombenbewegung brauchen alle Welten trittAufGleitende: Bomben mit Beinen gibt es überall */
kuehlschrank.tritt = trittAufGleitende;

export const EIGENHEIT = { teich, kuehlschrank, finanzamt, wohnzimmer, mond, waschsalon, freibad, schrebergarten };

/* Für die KI: Auf welchem Feld liegt diese Bombe voraussichtlich in n Schritten? Liest nur den Zustand, Figuren bleiben außen vor. */
export function vorhersage(z, b, n = b.rest) {
  let x = Math.round(b.x), y = Math.round(b.y); if (b.flug || b.art === 1) return { x, y };
  const zu = (X, Y) => !drin(z, X, Y) || z.feld[Y * z.w + X] !== FELD.LEER || z.bomben.some(o => o !== b && !o.flug && !o.r && o.art !== 1 && auf(o, X, Y));
  const rolle = (r, felder) => { while (felder-- > 0 && !zu(x + RX[r], y + RY[r])) { x += RX[r]; y += RY[r]; } };
  if (b.r) { rolle(b.r, 99); return { x, y }; }
  if (!z.eigenheit) return { x, y };
  const w = z.warnung, wechsel = w && w.r && w.rest < n ? w.rest : n;                     // bis dahin treibt sie, danach reißt das Ereignis sie mit
  if (z.welt === 'teich') {
    const g = b.gleit; let weg = (wechsel - Math.max(0, LIEGEZEIT - (b.zuender - b.rest))) * DT * TREIBTEMPO + 0.5;   // ab der halben Strecke zählt das nächste Feld
    if (g) { x = g.x0; y = g.y0; weg += g.u; if (weg >= 1) { x = g.x1; y = g.y1; weg -= 1; } else weg = 0; }
    for (; weg >= 1; weg--) { const r = z.boden[y * z.w + x]; if (!(r >= 1 && r <= 4) || zu(x + RX[r], y + RY[r])) break; x += RX[r]; y += RY[r]; }
  }
  if (wechsel < n) rolle(w.r, w.art === 'schleuder' ? 99 : 2);
  return { x, y };
}
