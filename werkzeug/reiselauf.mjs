/* Etappen der Reise von Computern durchspielen lassen, ohne Bild:
     node werkzeug/reiselauf.mjs [--etappe 0,3 | --welt teich] [--leute 1,2,4] [--runden 12] [--stufe 1] [--ki 2] [--max 300 (Sekunden Spielzeit)]
   Zeigt je Etappe und Personenzahl: geschafft in Prozent, mittlere Dauer, Tode je Figur, Restporto. */
import { Sim } from '../docs/js/sim.js'; import { Ki } from '../docs/js/ki.js'; import { ETAPPEN } from '../docs/js/reise/etappen.js'; import { CFG, arenaFuer } from '../docs/js/konfig.js';
const arg = (n, v) => { const k = process.argv.indexOf('--' + n); return k > 0 ? process.argv[k + 1] : v; }, liste = s => String(s).split(',').map(Number);
const N = +arg('runden', 12), stufe = +arg('stufe', 1), staerke = +arg('ki', 2), welt = arg('welt', ''), wahl = arg('etappe', ''), MAX = 60 * +arg('max', 300);
for (const E of ETAPPEN) { if (welt ? E.welt !== welt : wahl !== '' && !liste(wahl).includes(E.nr)) continue;
  for (const n of liste(arg('leute', '1,2,4'))) { let ja = 0, dauer = [], tode = 0, porto = 0, offen = 0;
    for (let k = 0; k < N; k++) { const { w, h } = arenaFuer(n <= 2 ? 4 : 8), spieler = Array.from({ length: n }, (_, i) => ({ id: i, name: 'K' + i, farbe: i, hut: 0, team: 0, ki: staerke })), saat = 9000 + k * 101 + E.nr;
      const sim = new Sim({ welt: E.welt, w, h, spieler, saat, regel: E.regel, etappe: E, cfg: { ...CFG, modus: 'reise', zeit: E.zeit || 6000, eigenheiten: E.eigenheit, geister: true, staerke: stufe } }), ki = spieler.map(p => new Ki(p.id, staerke, saat + p.id)); let t = 0;
      while (!sim.vorbei && t++ < MAX) { const e = new Map(); for (const q of ki) e.set(q.id, q.denke(sim.zustand)); sim.schritt(e); for (const v of sim.nimmEreignisse()) if (v[0] === 'tod') tode++; }
      if (sim.geschafft) { ja++; dauer.push(t / 60); porto += sim.zustand.reise.porto; } if (!sim.vorbei) offen++; }
    dauer.sort((a, b) => a - b); console.log(`${String(E.nr).padStart(2)} ${E.welt.padEnd(14)} ${E.ziel.padEnd(8)} ${n}P  ${String(Math.round(ja / N * 100)).padStart(3)} %  ${dauer.length ? Math.round(dauer[dauer.length >> 1]) + ' s' : '–'}  Tode/Figur ${(tode / N / n).toFixed(1)}  Restporto ${ja ? (porto / ja).toFixed(1) : '–'}${offen ? `  NICHT FERTIG ${offen}` : ''}`); } }
