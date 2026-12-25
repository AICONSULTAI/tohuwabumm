# Tohuwabumm

Bomben legen, wegrennen, wundern: eine Bomben-Arena für bis zu acht Figuren in acht unmöglichen Welten, im Browser, auf Handy und Laptop. Ein eigenständiges Spiel: Figuren, Welten, Karten, Texte, Klänge und Musik sind neu entstanden.

**Spielen:** https://aiconsultai.github.io/tohuwabumm/

- allein gegen Computer in drei Stärken oder mit bis zu acht Leuten auf Handys und Laptops, bunt gemischt
- beitreten über Link, QR-Code oder vierstelligen Raumcode
- bis zu vier Leute an einem Gerät: Tastatur zu zweit, dazu Gamepads
- jeder gegen jeden, zwei Teams oder alle Menschen gegen die Computer
- **Die Reise**: eine gemeinsame Geschichte für einen bis vier, acht Kapitel mit je einem Endgegner
- drei Stufen für einzelne Runden: **Klassisch** (Bomben, Blöcke, fertig), **Kurios** (jeder Ort hat seine Macke, Ausgeschiedene spuken weiter), **Irrsinn** (dazu jede Runde eine verrückte Regel)

| Welt | Wer man dort ist | Macke (ab Kurios) |
|---|---|---|
| Froschteich | Frösche | Strömung trägt Figuren und Bomben mit |
| Kühlschrank um Mitternacht | Essensreste in Dosen | Glatteis, und manchmal geht das Licht aus |
| Maulwurf-Finanzamt | Maulwürfe mit Schlips | Rohrpost |
| Omas Wohnzimmer | Wollmäuse | ein Saugroboter, der alles frisst |
| Mondkäserei | Raumfahrtkühe | Bomben hüpfen über Hindernisse |
| Waschsalon Tiefsee | Kraken | Schleudergang wirbelt alle Bomben in eine Richtung |
| Freibad 1987 | Quietscheenten | Wellenbad |
| Schrebergarten-Aufstand | Gartenzwerge | gesprengte Hecken wachsen nach |

Verrückte Regeln: Nebelsuppe, Riesenwumms, Espresso-Runde, Flummi-Runde, Heiße Kartoffel, Spiegelwelt, Bomben mit Beinen, Sperrmüll.

## Die Reise

Ein Brief an alle acht Welten ist unterwegs geplatzt, frankiert war er mit einer Knallerbse. Acht Schnipsel, acht Finder, und keiner rückt seinen freiwillig heraus. Jede Welt ist ein Kapitel aus drei Etappen und einem Endgegner, der auf dem Schnipsel sitzt.

- **Zusammen:** ein bis vier Leute, auf eigenen Geräten oder an einem. Fehlt jemand, kommen auf Wunsch bis zu drei Computer als Begleiter mit. Bomben tun auch den eigenen Leuten weh.
- **Ziele:** aufräumen (alle Viecher weg), Briefe suchen, den Briefkasten finden und hinein, durchhalten, Endgegner.
- **Raus und zurück:** Wer erwischt wird, lässt eine Briefmarke liegen. Läuft jemand darüber, sind beide wieder im Spiel. Sind alle raus, kostet das ein Porto, und ohne Porto beginnt die Etappe von vorn.
- **Siegel:** eins fürs Schaffen, zwei ohne Porto, drei, wenn niemand ausgeschieden ist.
- **Schwierigkeit:** gemütlich, normal oder happig, jederzeit im Raum zu ändern. Mehr Mitspieler heißt auch mehr Viecher.

Der Stand liegt im Browser der Person, die den Raum eröffnet. Sie kann jede freigespielte Etappe wieder aufrufen, die anderen brauchen nichts mitzubringen.

## Steuerung

| | Handy | Laptop | Zu zweit: links | Zu zweit: rechts |
|---|---|---|---|---|
| Laufen | Stick oder Steuerkreuz | WASD oder Pfeile | WASD | Pfeile |
| Bombe | großer Knopf | Leertaste oder Enter | Leertaste | Enter |
| Aktion (werfen, anhalten, zünden) | kleiner Knopf | E oder Umschalt rechts | E | Umschalt rechts |

Alle Tasten lassen sich in den Einstellungen umlegen. Dort stehen auch Lautstärke, Musik (ab Werk aus), Wackeln, Vibration, Grafik und die Anordnung für Linkshänder. Alles bleibt im Browser gespeichert.

## Veröffentlichen

Es gibt nichts zu bauen, `docs/` ist die fertige Seite. Settings → Pages → „Deploy from a branch" → Branch `main`, Ordner `/docs`. Jeder Push auf `main` geht danach von selbst online.

Auf der GitHub-Seite verbinden sich die Geräte direkt miteinander (WebRTC über [PeerJS](https://peerjs.com)). Zum Finden dient der öffentliche Vermittlungsserver von PeerJS; er und die beteiligten Hilfsserver sehen dabei die IP-Adressen der Mitspieler, und niemand garantiert, dass sie immer laufen. Kommt in einem Firmen- oder Mobilfunknetz keine Verbindung zustande, hilft einer der beiden nächsten Wege.

**Im eigenen WLAN** (nur Node ab Version 18, keine Pakete):

```bash
node server/local.mjs
```

**Auf Cloudflare** (Räume laufen über ein Durable Object, funktioniert auch ohne Direktverbindung):

```bash
npx wrangler deploy
```

Wer den Raum eröffnet, rechnet das Spiel für alle. Schließt diese Person die Seite, ist für alle Schluss, am besten eröffnet also jemand am Laptop. Fällt jemand anderes aus, übernimmt der Computer die Figur, bis die Person zurück ist.

## Entwickeln

Aufbau und Schnittstellen stehen in [ARCHITEKTUR.md](ARCHITEKTUR.md). Nach jeder Änderung an Skripten oder Stilen einmal ausführen, sonst laden Leute nach einem Update alte und neue Teile gemischt:

```bash
npm run version:setzen
```

Tests für Regeln, Karten, Computergegner, Netz und Partieablauf:

```bash
npm test
```

Ganze Partien im Browser mit einem Laptop und zwei Handys (braucht Playwright), mit `--direkt` ohne eigenen Server:

```bash
npm run test:browser
```

Die Reise zu viert, vom ersten Umschlag bis zum ganzen Brief, mit denselben Schaltern:

```bash
node tests/browser-reise.mjs
```

Eine Welt gezielt ansehen: `werkzeug/musterbogen.html?w=teich` (alles auf einen Blick) und `werkzeug/buehnenprobe.html?welt=teich&n=900` (laufende Partie), Bildschirmfotos davon mit `node werkzeug/knipse.mjs`.

## Fremde Bestandteile

PeerJS (MIT, `docs/js/extern/`), Schriften Gasoek One und Familjen Grotesk (SIL Open Font License, `docs/css/schriften/`).
