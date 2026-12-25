# Tohuwabumm – Bauplan

Bomben-Arena für 1–8 Figuren in acht kuriosen Welten. Statische Seite in `docs/` (GitHub Pages), **kein Build**, reine ES-Module, keine Laufzeit-Abhängigkeiten außer PeerJS (`docs/js/extern/`). Spieltexte, Kommentare und Bezeichner deutsch, Bezeichner ohne Umlaute. Kommentare sparsam, nur das Warum.

## Grundsätze
- **Eigenständiges Werk.** Genre-Regeln (Bomben im Gitter, Kettenreaktion, Aufwerten) sind frei, alles andere ist neu: keine Figuren, Grafiken, Namen, Karten, Symbole, Melodien oder Klänge, die an Bomberman oder ein anderes bestehendes Spiel erinnern. Also keine weißen Helmfiguren mit Bommelantenne, keine nachgebauten Level, keine zitierten Melodien.
- `konfig.js`, `welten.js`, `bewegung.js` sind gesetzt. Änderungen daran nur, wenn sonst etwas kaputt ist; dann klein halten und im Abschlussbericht nennen.
- Jede Datei hat genau einen Besitzer (Tabelle unten). Fremde Dateien nicht ändern, sondern den Besitzer nennen und im Bericht melden.
- Der Gastgeber rechnet die Wahrheit (`Sim`), alle anderen zeigen sie an und sagen nur die eigene Bewegung voraus.
- Zielgeräte: iPhone/Android quer und hochkant, Laptop, Fernseher. 60 Bilder/s auf einem Mittelklasse-Handy: Statisches vorrendern, im Bildtakt keine Objekte anhäufen, kein `shadowBlur`/`filter` pro Figur.
- Safari ab 16.4, Chrome, Firefox.

## Dateien und Besitzer
| Datei | Besitzer |
|---|---|
| `docs/js/konfig.js`, `welten.js`, `bewegung.js`, `ARCHITEKTUR.md` | Leitung |
| `docs/js/sim.js`, `docs/js/karten.js`, `tests/sim.test.mjs` | sim |
| `docs/js/eigenheiten.js`, `docs/js/regeln.js`, `tests/kurios.test.mjs` | kurios |
| `docs/js/ki.js`, `tests/ki.test.mjs` | ki |
| `docs/js/netz.js`, `docs/js/match.js`, `docs/js/sitzung.js`, `server/*`, `wrangler.jsonc`, `tests/netz.test.mjs`, `tests/match.test.mjs` | netz |
| `docs/js/buehne.js`, `docs/js/effekte.js`, `docs/js/dingbilder.js`, `docs/js/huete.js` | buehne |
| `docs/js/welten/<id>.js` | je zwei Welten ein Besitzer |
| `docs/js/ton.js`, `docs/js/lieder.js` | ton |
| `docs/index.html`, `docs/css/*`, `docs/js/main.js`, `ui.js`, `eingabe.js`, `speicher.js`, `qr.js`, `docs/bilder/*`, `docs/app.webmanifest`, `werkzeug/version.mjs` | oberflaeche |

## Koordinaten
Feld `i = y * w + x`. Ganze Zahl = Feldmitte. `w`,`h` = Innenmaß ohne Rand. Rand (Ring bei x=-1..w, y=-1..h) ist nur Bild und Laufweg der Geister. Zeit in Schritten (`TPS` = 60).

## Zustand (die gemeinsame Währung)
`Sim.zustand` beim Gastgeber, `sitzung.bild()` überall. Bühne, Ton, KI, Oberfläche lesen nur das hier:

```
{
  welt: 'teich', regel: null | 'nebel' | …, eigenheit: bool,
  w, h, tick,                       // tick zählt ab Rundenbeginn (nach dem Countdown)
  rest,                             // Schritte bis Torschluss (<=0: Blöcke fallen)
  feld:  Uint8Array(w*h),           // FELD.*
  boden: Uint8Array(w*h),           // BODEN.*
  rohre: [{x,y}],                   // Rohrpost oder []
  dinge: [{i, art}],                // art = Index in DINGE
  bomben: [{id, x, y, r, besitzer, rest, zuender, weite, stachel, fern, flug, art}],
                                    // r: Rollrichtung (0 liegt), rest/zuender: Schritte übrig/gesamt
                                    // flug: null | {x0,y0,x1,y1,u}  u 0..1, art: 0 normal, 1 Kartoffel (am Träger), 2 Geisterbömbchen
  flammen: [{i, form, rest, besitzer}],   // form: Bitmaske 1 hoch 2 rechts 4 runter 8 links; rest von REGELWERK.flamme bis 0
  brennt: [{i, rest}],              // weiche Blöcke, die gerade zerfallen (Feld bleibt so lange WEICH)
  schatten: [{i, rest, art}],       // gleich fällt hier etwas: art FELD.FEST | FELD.WEICH
  sprossen: [{i, rest}],            // nachwachsende Hecke
  wesen: [{id, art, x, y, r}],      // art 'sauger'
  welle: null | {r, von, dauer},    // Wellenbad, von/dauer in tick
  warnung: null | {art, r, rest},   // angekündigtes Ereignis: 'welle' | 'schleuder' | 'dunkel'
  dunkel: 0..1,                     // Kühlschranktür zu
  spieler: [{
    id, name, farbe, hut, team, ki,           // ki: -1 Mensch, 0..2 Computer
    x, y, blick, laeuft, lebt, geist,         // geist: läuft auf dem Rand
    tempo, bomben, weite, stiefel, schleuder, stachel, fern, schild, super,   // Ausrüstung
    leiden, leidenRest, schutz, starr, rr, rv, rohr,
    gelegt,                                   // Bomben, die gerade draußen sind
    totSeit,                                  // Schritte seit dem Ausscheiden oder -1
    kartoffel, geisterPause
  }]
}
```

## Eingabe
`{ r: 0..4, b: bool, a: bool }` pro Schritt: Richtung, Bombe, Aktion. `b`/`a` sind Flanken (nur im Schritt des Drückens wahr).
Aktion, erste passende: Bombe unter/vor der Figur werfen (`schleuder`) → eigene rollende Bombe anhalten (`stiefel`) → älteste eigene Bombe zünden (`fern`).
Geister: `r` läuft auf dem Rand, `b` oder `a` wirft ein Bömbchen (Weite 1) drei Felder nach innen.

## Module

### sim.js
```js
export class Sim {
  constructor({ welt, w, h, spieler, saat, cfg, regel })  // spieler: [{id,name,farbe,hut,team,ki}], cfg: CFG-Form
  schritt(eingaben)           // Map oder Objekt id → Eingabe; genau ein Schritt
  zustand                     // lebendes Objekt in der Form oben (immer dasselbe Objekt)
  nimmEreignisse()            // seit dem letzten Aufruf, leert die Liste
  vorbei, sieger              // bool, [ids]; [] = unentschieden. Runde endet 1,2 s nach der Entscheidung
  // Werkzeuge für eigenheiten.js / regeln.js:
  zufall, ereignis(ev), frei(x,y), legeBombe(p, opt), rolle(bombe, r), wirf(bombe, r, weite), zuende(bombe),
  toete(p, taeterId), setzeFeld(i, wert), lassFallen(i, art), streue(p, anzahl), lebende()
}
```
Einhängepunkte: `eigenheiten.js` und `regeln.js` exportieren je `EIGENHEIT[weltId]` bzw. `REGEL[regelId]` mit beliebigen dieser Funktionen, die `Sim` aufruft, wenn vorhanden: `aufbau(sim)` (nach dem Aufbau der Karte), `vorher(sim, eingaben)` (Schrittbeginn), `nachher(sim)` (Schrittende), `tritt(sim, bombe, r)` → true, wenn selbst behandelt, `prallt(sim, bombe)` → true: Bombe dreht am Hindernis um statt zu stoppen, `beiTod(sim, p)`, `beiFeldWeg(sim, i)`. Eigenheiten nur bei `cfg.eigenheiten`. Privater Zustand in `sim.eigen` / `sim.regelwerk`.

### karten.js
`export function baueKarte({ welt, w, h, saat, cfg, starts })` → `{ feld, starts:[{x,y}], schutz:Set<i> }`. Jede Welt hat einen eigenen, punktsymmetrischen Grundriss der festen Blöcke (beide Größen), alle freien Felder zusammenhängend, um jeden Start mindestens 3 freie Felder in L-Form.

### ki.js
`export class Ki { constructor(id, staerke, saat); denke(zustand) → Eingabe }` – wird jeden Schritt aufgerufen, darf intern seltener planen. Liest nur `zustand`, ändert nichts.

### match.js
```js
export class Match {
  constructor(cfg)
  cfg, setzeCfg(teil), spieler /* [{id,uid,platz,name,farbe,hut,team,ki,verbunden,bereit}] */
  neuerSpieler({uid,platz,name,farbe,hut}) → spieler | null, entferne(id), profil(id, {name,farbe,hut,team}), verbunden(id, ja)
  start(), weiter(), abbruch(), schritt(eingaben)      // ein Schritt, auch in den Pausenphasen
  phase   // 'lobby' | 'start' | 'spiel' | 'rundenende' | 'sieger'
  restPhase, runde, welt, regel, punkte /* id → Siege, bei Teams 't0','t1' */, letzteSieger, statistik /* id → {bumms,opfer,eigentore,bloecke,dinge,gerannt} */, preise() /* 3–5 alberne Auszeichnungen */
  sim, pause
}
```
Bots füllen in der Lobby automatisch auf `cfg.fuellen` auf und machen Menschen Platz. Jede Farbe kommt nur einmal vor (freie Farbe suchen).

### sitzung.js – die Naht zwischen Netz und Oberfläche
```js
export async function gastgeben({ plaetze, cfg, online }) → Sitzung   // online:false = nur dieses Gerät
export async function beitreten(code, { plaetze }) → Sitzung           // wirft Error mit deutschem Klartext
Sitzung {
  istGastgeber, code, plaetze /* [{name,farbe,hut}] lokale Plätze */, ids /* Platz → Spieler-ID oder -1 */
  lobby    // { cfg, spieler:[…wie Match.spieler, ping], phase, restPhase, runde, welt, regel, punkte, letzteSieger, preise, statistik, pause }
  tick(dt, eingaben)   // eingaben[platz] = {r,b,a}; rechnet intern in festen Schritten, Flanken gehen nie verloren
  bild()   // Zustand zum Zeichnen: fremde Figuren interpoliert, eigene vorhergesagt; null in der Lobby
  ereignisse()   // neue Ereignisse seit dem letzten Aufruf (für Bühne, Ton, Oberfläche)
  befehl(name, ...args)   // alle: 'profil'(platz,{name,farbe,hut}), 'team'(platz,t), 'spruch'(platz,nr), 'bereit'(platz,ja)
                          // Gastgeber: 'cfg'(teil), 'start', 'weiter', 'abbruch', 'pause'(ja), 'raus'(id)
  fehler   // '' oder deutscher Klartext, wenn die Sitzung zu Ende ist; hinweis: '' oder z. B. 'Verbindung hakt …'
  schliessen()
}
```

### Ereignisse
Arrays, Kennung zuerst: `['los']`, `['zaehl', n]`, `['bombe', x, y, id]`, `['bumm', x, y, besitzer, weite]`, `['weg', i]`, `['ding', id, art, x, y]`, `['dingweg', i]`, `['tod', id, taeter, x, y]`, `['schild', id]`, `['tritt', x, y]`, `['wurf', x, y]`, `['landet', x, y]`, `['leiden', id, art]`, `['faellt', i, art]`, `['warnung', art]`, `['welle', r]`, `['schleuder', r]`, `['dunkel', 0|1]`, `['sauger', x, y]`, `['rohr', id, x0, y0, x1, y1]`, `['spross', i]`, `['kartoffel', id]`, `['geist', id]`, `['torschluss']`, `['spruch', id, nr]`, `['rundenende', siegerIds]`, `['sieger', ids]`. Neue Arten sind erlaubt, wer sie nicht kennt, ignoriert sie.

### welten/<id>.js – das Aussehen einer Welt
```js
export default {
  id, schrift,                                   // schrift: CSS-Farbe für Text auf boden
  farben: { boden, boden2, rand, rand2, akzent, licht, tief },
  flammenfarben: [hell, mittel, dunkel],
  boden(c, x, y, s, gx, gy, z)                   // statisch, z = Zufall 0..1 fest je Feld; x,y = linke obere Ecke
  fest(c, x, y, s, gx, gy, z), weich(c, x, y, s, gx, gy, z)   // statisch, dürfen bis 0.4*s nach oben überstehen
  zerfall(c, x, y, s, u, z)                      // weicher Block löst sich auf, u 0..1
  extra(c, x, y, s, code, t)                     // bewegte Böden (BODEN.*) der eigenen Eigenheit
  rand(c, x0, y0, w, h, s)                       // statisch: Umgebung um die Arena. x0,y0 = Pixel der Ecke von Feld (0,0). Ring von 1 Feld gestalten, darüber hinaus ausklingen lassen bis mind. 6 Felder
  bombe(c, cx, cy, s, t, u)                      // Mitte, t Sekunden, u 0..1 = verstrichene Zünderzeit; pulst und wird gegen Ende dringlicher
  flamme(c, cx, cy, s, form, u, t)               // u 0..1 Verlauf; Arme füllen das Feld bis zur Kante, Enden rund
  figur(c, cx, cy, s, f)                         // f: { farbe: FARBEN-Eintrag, hut, blick 1..4, gang: Phase 0..1 oder -1 stehend, t, z: Zufall fest je Figur, stimmung: 'normal'|'jubel'|'angst'|'raus', u /* Verlauf bei 'raus' 0..1 */ }
  sauger/welle/…                                 // eigene Extras, siehe Auftrag
  stimmung(c, B, H, t)                           // sparsame bewegte Luft über dem Ganzen (max. ~12 Teilchen), z. B. Libellen, Dampf
  karte(c, B, H, t)                              // Motiv für die Weltenauswahl: kleine Szene der Welt, füllt B×H
}
```
**Lesbarkeit geht vor Witz.** Rangfolge der Kontraste: Boden ruhig und am schwächsten → feste Blöcke dunkel/kompakt → weiche Blöcke mittel, klar anders geformt → Dinge, Bomben → Figuren am stärksten. In 26 px Feldgröße muss man auf einen Blick erkennen, was fest, weich, Bombe, Ding und wer man selbst ist. Figuren zeigen ihre Spielerfarbe großflächig (Körper oder Kleidung), stehen mit den Füßen bei cy+0.36·s, sind höchstens 1.0·s breit und 1.35·s hoch, Blick von schräg oben, vier Blickrichtungen klar unterscheidbar (hinten = Rücken). Licht von links oben. Jede Welt hat ihr eigenes **Material** (siehe Auftrag), nicht nur andere Farben.

### huete.js
`export function hut(c, nr, x, y, b, blick, farbe)` – zeichnet Hut `nr` (Index in HUETE) mit der Unterkante mittig bei (x,y) und Breite b. Weltfiguren rufen das für ihre Kopfoberseite auf.

### dingbilder.js
`export function ding(c, art, cx, cy, s, t)` – Aufwertung auf einem einheitlichen, klar als „einsammeln" erkennbaren Träger, in jeder Welt gleich, damit man sie lernt.

### buehne.js
```js
export class Buehne {
  constructor(canvas)
  setzeWelt(id)                                  // lädt/prägt vor
  zeichne(zustand, lobby, { ids, dt, einst })    // ids: eigene Figuren; einst: { wackeln: bool, sparsam: bool }
  ereignis(ev, zustand)
  flaeche: { x, y, b, h }                        // wo auf dem Canvas die Arena liegt
  setzeRaender({ oben, unten, links, rechts })   // Platz, den Bedienung und Punktestand brauchen (CSS-Pixel)
}
export function malFigur(canvas, weltId, { farbe, hut, blick, t, stimmung })   // Vorschau für die Oberfläche
export function malKarte(canvas, weltId, t)
```

### ton.js
```js
export const ton = { wecke() /* nach der ersten Berührung */, musik(name|null) /* welt-id, 'titel', 'sieger' */, eile(ja) /* Torschluss: schneller */, ereignis(ev, zustand, eigeneIds), klick(), laut({ effekte, musik }) }
```
Alles im Browser erzeugt (WebAudio), eigene Melodien.

### eingabe.js
Tastatur (zwei Belegungen), Finger (Steuerkreuz/Schiebestick + zwei Knöpfe), Gamepads. `eingabe.lies(platz)` → `{r,b,a}` je Bild, Flanken einmalig. Zuletzt gedrückte Richtung gewinnt.

## Tests
`npm test` (node:test, ohne Pakete). Browser: Playwright ist global vorhanden (`import { chromium } from 'playwright'` über `createRequire`/globalen Pfad; Chromium liegt bereit). Server: `node server/local.mjs` (Port per `PORT`).

# Reise (Story-Modus)
Acht Kapitel (eine Welt je Kapitel), je drei Etappen und ein Endgegner, für 1 bis `REISE_MAX` (4) Menschen gemeinsam, auf Wunsch mit Computern als Begleitern. `cfg.modus === 'reise'`. Alle sind Team 0. Handlung: Ein Brief an alle acht Welten ist unterwegs geplatzt, jeder Endgegner hat einen Schnipsel. Zum Schluss ist der Brief vollständig (`EPILOG` in `etappen.js`).

## Dateien und Besitzer (nur für diesen Ausbau)
| Datei | Besitzer |
|---|---|
| `konfig.js`, `sim.js`, `karten.js`, `reise/ablauf.js`, `reise/viecher.js`, `reise/etappen.js`, `tests/reise.test.mjs`, dieser Bauplan | Leitung |
| `reise/kapitel/<welt>.js`, `reise/bilder/<welt>.js` | je zwei Welten ein Besitzer |
| `ki.js`, `tests/ki.test.mjs` | ki |
| `match.js`, `netz.js`, `sitzung.js`, `server/*`, `tests/match.test.mjs`, `tests/netz.test.mjs` | netz |
| `buehne.js`, `effekte.js`, `dingbilder.js`, `werkzeug/buehnenprobe.html` | buehne |
| `ui.js`, `main.js`, `eingabe.js`, `post.js`, `speicher.js`, `css/*`, `index.html`, `tests/browser-reise.mjs` | oberflaeche |
| `ton.js`, `lieder.js` | ton |

## Etappe (reise/etappen.js, reise/kapitel/<welt>.js)
`ETAPPEN[nr]`, nr 0..31: `{ nr, kapitel, stufe, welt, titel, text, ziel, soll, viecher:[n0,n1,n2], nachschub:{alle /* s */, typ:[…], bis, je}, start:{bomben,weite,tempo,…}, eigenheit, regel, dicht /* Anteil weicher Blöcke */, zeit /* s bis Torschluss, 0 = keiner */, porto }`. `viecher` zählt für eine Person, `Ablauf.menge()` rechnet hoch. Ziele: `putz` alle Viecher weg · `briefe` alle Briefe (Ding `brief`) · `ausgang` Briefkasten freisprengen, alle hinein · `halte` soll Sekunden überleben · `boss`.
`KAPITEL[i]`: `{ welt, titel, karte /* Text der Ansichtskarte zu Beginn */, ende /* nach dem Endgegner */, schnipsel, viecher:[{name, art /* Verhalten: bummler jaeger renner flieger leger */, hp, tempo}]×3, etappen×4, vorbereiten?(R, E), boss:{ name, spruch, gross /* Kantenlänge in Feldern */, hp /* für eine Person */, tempo, aufbau?(R,b), schritt?(R,b), treffer?(R,b,taeter) → false = prallt ab, tod?(R,b) } }`.
`new Sim({ …, etappe: ETAPPEN[nr], regel: E.regel, cfg: { …cfg, modus: 'reise', zeit: E.zeit || 6000, eigenheiten: E.eigenheit, geister: true } })`. Arena klein bei 1–2 Figuren, groß bei 3–4.

## Zustand, zusätzlich
```
reise: null | { nr, ziel, da, soll, porto /* gemeinsame Neuanfänge */, offen: 0|1, ausgang: i | -1 },
zonen: [{ i, art, warn, heiss }],       // warn > 0: angekündigt, noch so viele Schritte; warn 0: heiss Schritte lang tödlich
wesen: [{ id, art: 'viech'|'boss'|'geschoss'|'marke' (| 'sauger' wie bisher), typ, x, y, r, hp, max, tat, uhr, gross, immun, besitzer }]
```
`tat` = `TAT.*` (konfig.js): NORMAL, HOLTAUS, ANGRIFF, BETAEUBT, KOMMT (harmlos, unverwundbar), STIRBT (harmlos); ab 6 eigene Taten der Endgegner. `uhr` = Schritte seit Beginn der Tat. `x,y` ist die Mitte, bei geradem `gross` halbzahlig. `marke`: Briefmarke eines Ausgeschiedenen (`besitzer`): Wer darüberläuft, holt ihn zurück. Sind alle ausgeschieden, kostet es ein Porto und alle stehen wieder am Start; ohne Porto ist die Etappe verloren. Ohne Zeitlimit steht `rest` bei rund 360000: keine Uhr zeigen.
`sim.geschafft` (bool) sagt am Ende, ob es geklappt hat; `sim.sieger` = alle oder [].
Im Ereignis `tod` steht als Täter -2 für ein Viech und -3 für Endgegner, Geschoss oder Zone (-1 wie bisher: von oben).

## Neue Ereignisse
`['viechneu', x, y, typ]`, `['viechtreffer', x, y, hp, taeter]`, `['viechtot', x, y, typ, taeter]`, `['bosstat', tat, x, y]`, `['bosstreffer', x, y, hp, taeter]`, `['abgeprallt', x, y]`, `['bosstot', x, y, typ, taeter]`, `['zone', i, art]` (wird gerade heiß), `['geschossweg', x, y, typ]`, `['brief', id, x, y, da]`, `['offen', i]`, `['marke', id, x, y]`, `['zurueck', id, x, y]`, `['porto', rest]`. Kapitel dürfen eigene melden.

## Werkzeug für Endgegner (R = Ablauf, siehe reise/ablauf.js)
`R.sim, R.z, R.n, R.schwierig 0..2, R.wut 0..1, R.zufall, R.tu(b, tat, dauer)`, `R.betaeube(b, dauer)`, `R.schwebe(b, x, y, tempo) → angekommen`, `R.zerquetsche(b)`, `R.zone(felder, {art, warn, heiss})`, `R.linie(x,y,r,weit,ueberFest)`, `R.umkreis(x,y,rad)`, `R.unter(b)`, `R.naechster(x,y) → [figur, abstand]`, `R.sicht(b, weit)`, `R.viech(typ,x,y)`, `R.viechIrgendwo(typ)`, `R.geschoss({typ,x,y,vx,vy,durch})`, `R.verwunde(b,n)`, `R.platz(ab)`. Eigener Zustand in Feldern von `b`. Zufall nur aus `R.zufall`, Zeit nur aus `b.uhr`/`R.uhr`.
**`boss.wund`** (Pflicht, falls nicht immer verwundbar): Liste der Taten, in denen ein Treffer zählt, z. B. `wund: [TAT.BETAEUBT, 8]`. Fehlt sie, zählt jeder Treffer. `treffer()` muss dazu passen. Computer (`ki.js`) und Hinweise der Oberfläche lesen sie über `KAPITEL[i].boss.wund`. Lockt der Kniff mit einer Bombe (verschlucken, ansaugen, hochziehen), zusätzlich `koeder: [Taten, in denen eine Bombe in seiner Nähe oder Linie nützt]`.
**Fairness:** Jeder Angriff ist mindestens 0,8 s vorher zu sehen (Zone oder Ausholbewegung), es gibt immer ein sicheres Feld in Laufnähe, nach jedem Angriff kommt eine Lücke zum Bombenlegen. Jeder Endgegner hat genau einen Kniff, den man ohne Erklärung nach zwei, drei Versuchen begreift, und wird mit sinkender Kraft wilder (`R.wut`).

## reise/bilder/<welt>.js
```js
export default {
  viech(c, typ, cx, cy, s, q, t)        // Mitte, Feldgröße s, q = das Wesen (r, tat, uhr, hp, max, immun, id), t Sekunden
  boss(c, cx, cy, s, q, t)              // Mitte, bedeckt q.gross × s, darf nach oben überstehen; Taten müssen klar unterscheidbar sein
  boden(c, cx, cy, s, q, t)             // wahlweise: Bodenanteil des Endgegners (Erdspur, Strahl), über Boden und Zonen, unter Blöcken, Dingen, Bomben und Figuren
  schatten: false                       // wahlweise: die Bühne malt keinen eigenen Schatten unter den Endgegner
  geschoss(c, typ, cx, cy, s, q, t)
  zone(c, x, y, s, art, u, heiss, t)    // linke obere Ecke; u 0..1 Ankündigung, heiss: jetzt tödlich. Fehlt sie, malt die Bühne eine neutrale
  portraet(c, B, H, t)                  // der Endgegner als Motiv einer Ansichtskarte, füllt B×H
}
```
Gleicher Stil und gleiches Material wie `welten/<welt>.js`. Viecher sind höchstens 0,95·s breit, in 26 px erkennbar, von Mitspielern sofort zu unterscheiden (keine Spielerfarben-Figur, kein Hut, eigene Silhouette, dunkler Rand) und zeigen Blickrichtung, Ausholen (tat 1), Benommenheit (3), Schlüpfen (4), Zerplatzen (5, 42 Schritte). `immun > 0`: aufblitzen. Prüfbild: `node werkzeug/knipse.mjs "werkzeug/reisebogen.html?w=teich&s=56" ziel.png 1010 1400`.

## Match und Sitzung
Phasen zusätzlich `'post'`: Ansichtskarte vor der Etappe, nach einer Niederlage, nach dem Endgegner. Ablauf: `start()` → `post(vorher)` → `start` → `spiel` → `rundenende` → geschafft: nächste Etappe `post(vorher)`, nach einem Endgegner erst `post(ende)`; verloren: `post(verloren)` → dieselbe Etappe; nach Etappe 31 `post(ende)` → `sieger`. Der Gastgeber geht mit `befehl('weiter')` weiter, `befehl('abbruch')` führt in den Raum.
`lobby.reise` = null | `{ nr, blatt: 'vorher'|'verloren'|'ende'|null, geschafft: bool, siegel: 0..3, versuche }`; siegel der letzten geschafften Etappe: 3 niemand ausgeschieden, 2 kein Porto verbraucht, 1 geschafft. `cfg.etappe` = wo es losgeht, `cfg.begleiter` = 0..3 Computer (Stärke 2), `cfg.staerke` = Schwierigkeit 0 gemütlich, 1 normal, 2 happig. Der Fortschritt liegt beim Gastgeber im Speicher des Browsers (oberflaeche).
Festlegungen: Auf der Reise gilt immer `CFG.dinge`, nicht die Einstellung des Raums. `begleiter` und `staerke` wirken ab der nächsten Etappe. `bild()` ist in `'post'` null, auf der Reise auch in `'sieger'`. `versuche` zählt, wie oft die Etappe begonnen wurde. `lobby.preise` ist auch auf der Karte `'ende'` gefüllt. Nach einer Niederlage dauert `rundenende` 2,5 s. Ereignis `['etappe', nr, geschafft 0|1, siegel]` direkt vor `rundenende`. `cfg.siegel`: ein Zeichen je Etappe, in jeder Phase setzbar. `wesen.id` ist nur zusammen mit `art` eindeutig.
Ton: `ton.musik('reise' | 'boss' | 'finale')`, Tusch über `['etappe', …]`. Die Klänge je Tat hängen an der Tabelle `BOSSTAT` in `ton.js`; wer Nummern eigener Taten ändert, zieht sie dort nach.
