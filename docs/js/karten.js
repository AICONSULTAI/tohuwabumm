/* Grundrisse der acht Welten. Notiert ist nur die obere Hälfte samt Mittelzeile, die untere entsteht
   durch Drehung um 180 Grad. '#' fester Block, 'o' möglicher Start, '.' frei. */
import { FELD, CFG, RX, RY, wuerfel } from './konfig.js';

const RISSE = {
  /* Steinkreise mit einem Findling in der Mitte */
  teich: [`
o..#..o..#..o
......#......
..#.#...#.#..
.#...#.#...#.
o..#.....#..o`, `
o.......o.......o
...#.#..#..#.#...
..#...#...#...#..
....#...#...#....
..#...#...#...#..
o...#...#...#...o`],
  /* Eiswürfel, mal im Viererpack, mal lose */
  kuehlschrank: [`
o.....o.....o
.##.#...#.##.
.##...#...##.
....#.#.#....
o.#.......#.o`, `
o.......o.......o
.##.##.....##.##.
.##....#.#....##.
....##.....##....
.#..##.#.#.##..#.
o...............o`],
  /* Büros mit Nischen, in der Mitte der lange Flur */
  finanzamt: [`
o...#.o.#...o
.##.#...#.##.
.#....#....#.
...##.#.##...
o#.........#o`, `
o...#...o...#...o
.##.#.#...#.#.##.
.#....#.#.#....#.
...##...#...##...
.#..#.#...#.#..#.
o.....##.##.....o`],
  /* Vitrinen in senkrechten Reihen */
  wohnzimmer: [`
o.....o.....o
.#.#.#.#.#.#.
.#.#.....#.#.
...#.#.#.#...
o#.........#o`, `
o.......o.......o
.#.#.##.#.##.#.#.
.#.#.........#.#.
.....#.#.#.#.....
...#.#.#.#.#.#...
o#.#.........#.#o`],
  /* Käselaibe, kreuz und quer um die Krater gerollt */
  mond: [`
o.....o..#..o
.##.#..#...#.
.#...#...#...
...#...##..#.
o.#..#.#..#.o`, `
o....#..o.......o
.##.....#.##..#..
.#..#.#......##..
...#...##.#......
.#...#.....#.##..
o.##...#.#...##.o`],
  /* Maschinen in langen Zeilen, dazwischen Gänge */
  waschsalon: [`
o.....o.....o
.###.#.#.###.
.............
.#.###.###.#.
o...........o`, `
o.......o.......o
.###.##.#.##.###.
.................
.#.####.#.####.#.
.................
o###.#..#..#.###o`],
  /* Schwimmbahnen, an den Enden die Startblöcke */
  freibad: [`
o.....o.....o
..#.#...#.#..
#.#...#...#.#
..#.#.#.#.#..
o...#...#...o`, `
o.......o.......o
..#.#.#...#.#.#..
#.#.#...#...#.#.#
..#...#.#.#...#..
....#.#...#.#....
o.#.#...#...#.#.o`],
  /* Parzellen, windschief abgesteckt */
  schrebergarten: [`
o.....o.....o
.#.##....#...
.#...#.#..#..
...#......#.#
o.#..#.#..#.o`, `
o......#o.......o
.##.#.....#.###..
.#....##.#.......
...#.#......#.##.
.#.#...#.##.#....
o...#.......#...o`],
};

/* Beide Hälften zu einem Feld zusammensetzen */
function grundriss(welt, w, h) {
  const oben = (RISSE[welt] || RISSE.teich)[w >= 17 ? 1 : 0].trim().split('\n'), feld = new Uint8Array(w * h), starts = [];
  if (oben[0].length !== w || oben.length * 2 - 1 !== h) throw new Error(`Keine Karte für ${w}x${h}`);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = y < oben.length ? oben[y][x] : oben[h - 1 - y][w - 1 - x];
    if (o === '#') feld[y * w + x] = FELD.FEST; else if (o === 'o') starts.push({ x, y });
  }
  return { feld, starts };
}

/* Laufwege von einem Feld aus, weiche Blöcke zählen als frei */
function wege(feld, w, h, von) {
  const d = new Int16Array(w * h).fill(-1), schlange = [von.y * w + von.x]; d[schlange[0]] = 0;
  for (let k = 0; k < schlange.length; k++) {
    const i = schlange[k], x = i % w, y = (i / w) | 0;
    for (let r = 1; r <= 4; r++) {
      const X = x + RX[r], Y = y + RY[r], j = Y * w + X;
      if (X < 0 || Y < 0 || X >= w || Y >= h || feld[j] === FELD.FEST || d[j] >= 0) continue;
      d[j] = d[i] + 1; schlange.push(j);
    }
  }
  return d;
}

/* n Starts aussuchen: größter kleinster Abstand, dann möglichst viele Gegenüber, dann größte Summe.
   Ecken gehen vor, weil dort alle gleich gut stehen. Nur zu dritt ist das weite Dreieck gerechter. */
function auswahl(feld, w, h, alle, n) {
  if (n >= alle.length) return alle;
  const d = alle.map(s => wege(feld, w, h, s)), ab = alle.map((_, a) => alle.map(s => d[a][s.y * w + s.x]));
  let beste = null, wert = -1;
  for (let maske = 0; maske < 1 << alle.length; maske++) {
    const k = []; for (let i = 0; i < alle.length; i++) if (maske >> i & 1) k.push(i);
    if (k.length !== n) continue;
    let eng = 999, summe = 0, paare = 0, ecken = 0;
    if (n !== 3) for (const a of k) if (alle[a].x % (w - 1) === 0 && alle[a].y % (h - 1) === 0) ecken++;
    for (const a of k) for (const b of k) if (a < b) {
      eng = Math.min(eng, ab[a][b]); summe += ab[a][b];
      if (alle[a].x + alle[b].x === w - 1 && alle[a].y + alle[b].y === h - 1) paare++;
    }
    const v = ecken * 1e9 + eng * 1e6 + paare * 1e4 + summe; if (v > wert) { wert = v; beste = k; }
  }
  return beste.map(i => alle[i]);
}

/* Schutzfelder: Start und Nachbarn. Liegen die Nachbarn nur in einer Linie, kommen die Felder ums Eck dazu,
   sonst gäbe es vor der ersten eigenen Bombe kein Versteck. */
function schutzUm(feld, w, h, s, schutz) {
  const offen = (x, y) => x >= 0 && y >= 0 && x < w && y < h && feld[y * w + x] !== FELD.FEST, da = [];
  schutz.add(s.y * w + s.x);
  for (let r = 1; r <= 4; r++) if (offen(s.x + RX[r], s.y + RY[r])) { da.push(r); schutz.add((s.y + RY[r]) * w + s.x + RX[r]); }
  if (da.some(a => da.some(b => a % 2 !== b % 2))) return;
  for (const r of da) for (const q of [r % 4 + 1, (r + 2) % 4 + 1]) {
    const x = s.x + RX[r] + RX[q], y = s.y + RY[r] + RY[q]; if (offen(x, y)) schutz.add(y * w + x);
  }
}

/* Auf der Reise starten alle beieinander: die n Starts, die einer zufälligen Ecke am nächsten liegen */
function beisammen(alle, n, w, h, z) { const ex = z() < 0.5 ? 0 : w - 1, ey = z() < 0.5 ? 0 : h - 1, ab = s => Math.abs(s.x - ex) + Math.abs(s.y - ey) * 0.9; return alle.slice().sort((a, b) => ab(a) - ab(b)).slice(0, n); }

/* starts = Anzahl der Figuren (1..8). Die Starts kommen in zufälliger Reihenfolge zurück. */
export function baueKarte({ welt, w, h, saat = 1, cfg = CFG, starts = 8, nah = false, dicht = 0 }) {
  const z = wuerfel((saat ^ 0x5EED) >>> 0), { feld, starts: alle } = grundriss(welt, w, h);
  const wahl = z.misch((nah ? beisammen(alle, Math.max(1, starts | 0), w, h, z) : auswahl(feld, w, h, z.misch(alle), Math.max(1, starts | 0))).slice()), schutz = new Set();
  for (const s of wahl) schutzUm(feld, w, h, s, schutz);
  const offen = []; for (let i = 0; i < feld.length; i++) if (feld[i] === FELD.LEER && !schutz.has(i)) offen.push(i);
  const dichte = (dicht || 0.72) + z() * 0.08; z.misch(offen).length = Math.round(offen.length * dichte);
  for (const i of offen) feld[i] = FELD.WEICH;
  return { feld, starts: wahl.map(s => ({ x: s.x, y: s.y })), schutz };
}
