/* Kapitel 6: Kühlschrank um Mitternacht */
export default {
  welt: 'kuehlschrank', titel: 'Mindestens haltbar bis', schnipsel: 'aber bitte frischen.',
  karte: 'Ganz hinten im Kühlschrank steht eine Dose von 2009. Sie hat Schnipsel sechs gegessen und Geschmack daran gefunden.',
  ende: 'Frischen Kuchen, verstanden. Die Dose kommt in den Restmüll, Abteilung Sondergenehmigung. Dafür braucht man ein Formular.',
  viecher: [
    { name: 'Schimmelfleck', art: 'bummler', hp: 1, tempo: 1.6 },
    { name: 'Flitzende Wurst', art: 'renner', hp: 1, tempo: 2.0 },
    { name: 'Frostbeule', art: 'jaeger', hp: 3, tempo: 1.3 },
  ],
  etappen: [
    { titel: 'Gemüsefach', text: 'Der Briefkasten steckt in einem Joghurtbecher. Im Sommer war das noch lustig.', ziel: 'ausgang', viecher: [3, 2, 0], nachschub: { alle: 17, typ: [0, 0, 1], bis: 7 }, start: { bomben: 3, weite: 3, tempo: 3 } },
    { titel: 'Licht aus', text: 'Sieben Briefe. Manchmal geht die Tür zu, dann ist es dunkel. Der Boden bleibt glatt.', ziel: 'briefe', soll: 7, viecher: [2, 2, 1], eigenheit: true, start: { bomben: 3, weite: 3, tempo: 2 } },
    { titel: 'Eiszeit', text: 'Neunzig Sekunden. Frostbeulen vertragen drei Treffer und keinen Spaß.', ziel: 'halte', soll: 90, viecher: [2, 1, 2], nachschub: { alle: 11, typ: [0, 1, 0, 2], bis: 8 }, start: { bomben: 3, weite: 4, tempo: 3 } },
    { titel: 'Der Eintopf von 2009', text: 'Er wächst. Jeder Treffer macht ihn kleiner und schneller, und was abfällt, läuft weiter.', ziel: 'boss', dicht: 0.3, start: { bomben: 3, weite: 4, tempo: 3 } },
  ],
  boss: { name: 'Der Eintopf von 2009', spruch: 'Blubb. Nachschlag?', gross: 3, hp: 8, tempo: 1.1 },
};
