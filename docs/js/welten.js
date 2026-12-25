/* Die acht Welten: Namen und Texte. Bilder stehen in welten/<id>.js, Karten in karten.js, Eigenheiten in eigenheiten.js. */
export const WELTEN = [
  { id: 'teich',         name: 'Froschteich',                figuren: 'Frösche',            bombe: 'Knallfrosch',       fest: 'Bemooste Steine',  weich: 'Schilfkörbe',
    text: 'Dicke Frösche, dünne Nerven.',                         eigenheit: { name: 'Strömung', text: 'Das Wasser trägt dich und deine Bomben mit.' } },
  { id: 'kuehlschrank',  name: 'Kühlschrank um Mitternacht', figuren: 'Essensreste',        bombe: 'Gärendes Einmachglas', fest: 'Eiswürfel',     weich: 'Joghurtbecher',
    text: 'Was hier wohnt, ist schon lange abgelaufen.',          eigenheit: { name: 'Glatteis', text: 'Du rutschst. Und manchmal geht die Tür zu, dann ist es dunkel.' } },
  { id: 'finanzamt',     name: 'Maulwurf-Finanzamt',         figuren: 'Maulwürfe mit Schlips', bombe: 'Tickender Aktenkoffer', fest: 'Tresore',     weich: 'Aktenstapel',
    text: 'Zimmer 0.13, bitte Nummer ziehen.',                    eigenheit: { name: 'Rohrpost', text: 'Rein in ein Rohr, raus aus dem nächsten.' } },
  { id: 'wohnzimmer',    name: 'Omas Wohnzimmer',            figuren: 'Wollmäuse',          bombe: 'Kuckucksei',        fest: 'Porzellanvitrinen', weich: 'Häkelkissen',
    text: 'Schuhe aus. Und nichts anfassen.',                     eigenheit: { name: 'Saugroboter', text: 'Er frisst, was herumliegt, und schubst Bomben vor sich her.' } },
  { id: 'mond',          name: 'Mondkäserei',                figuren: 'Raumfahrtkühe',      bombe: 'Milchkanne',        fest: 'Käselaibe',        weich: 'Mondgesteinskisten',
    text: 'Hier oben reift alles etwas schneller.',               eigenheit: { name: 'Schwerelos', text: 'Alle können treten, und Bomben hüpfen über Hindernisse.' } },
  { id: 'waschsalon',    name: 'Waschsalon Tiefsee',         figuren: 'Kraken',             bombe: 'Waschkugel',        fest: 'Waschmaschinen',   weich: 'Wäscheberge',
    text: 'Acht Arme, keine passende Socke.',                     eigenheit: { name: 'Schleudergang', text: 'Es rumpelt, und alle Bomben sausen in dieselbe Richtung.' } },
  { id: 'freibad',       name: 'Freibad 1987',               figuren: 'Quietscheenten',     bombe: 'Arschbombe',        fest: 'Startblöcke',      weich: 'Reservierte Liegen',
    text: 'Nicht vom Beckenrand springen.',                       eigenheit: { name: 'Wellenbad', text: 'Es klingelt, dann schiebt die Welle alle zur Seite.' } },
  { id: 'schrebergarten', name: 'Schrebergarten-Aufstand',   figuren: 'Gartenzwerge',       bombe: 'Zündkürbis',        fest: 'Regentonnen',      weich: 'Hecken',
    text: 'Die Hecke ist genau 1,25 Meter hoch. Noch.',           eigenheit: { name: 'Wuchern', text: 'Gesprengte Hecken wachsen einfach nach.' } },
];
export const WELT = Object.fromEntries(WELTEN.map(w => [w.id, w]));
export const WELTIDS = WELTEN.map(w => w.id);
