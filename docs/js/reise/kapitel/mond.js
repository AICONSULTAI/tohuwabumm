/* Kapitel 8: Mondkäserei */
export default {
  welt: 'mond', titel: 'Endstation Käse', schnipsel: 'Eure Oma',
  karte: 'Der letzte Schnipsel kreist um den Mond, in einem Unbekannten Fladen-Objekt. Die Kühe sagen, es gehöre nicht zu ihnen. Sie sagen es sehr schnell.',
  ende: 'Der Brief ist vollständig. Kurz durchatmen. Und dann vorlesen.',
  viecher: [
    { name: 'Mondmaus', art: 'jaeger', hp: 1, tempo: 2.2 },
    { name: 'Weltraumschrott', art: 'renner', hp: 2, tempo: 2.0 },
    { name: 'Schmelzkäsefledermaus', art: 'flieger', hp: 2, tempo: 2.2 },
  ],
  etappen: [
    { titel: 'Kleine Schritte', text: 'Die Mäuse waren zuerst hier. Das sehen nur sie so.', ziel: 'putz', viecher: [4, 2, 1], eigenheit: true, start: { bomben: 4, weite: 4, tempo: 3 } },
    { titel: 'Reifezeit', text: 'Hundert Sekunden, dann ist der Käse durch und das Tor geht auf.', ziel: 'halte', soll: 100, viecher: [2, 2, 1], nachschub: { alle: 9, typ: [0, 1, 2, 0], bis: 9 }, start: { bomben: 4, weite: 4, tempo: 3 } },
    { titel: 'Rampe frei', text: 'Der Briefkasten ist diesmal eine Rakete. Eigentlich ist es ein Briefkasten.', ziel: 'ausgang', viecher: [3, 2, 2], eigenheit: true, nachschub: { alle: 14, typ: [0, 1, 2], bis: 8 }, start: { bomben: 4, weite: 4, tempo: 4 } },
    { titel: 'Das Unbekannte Fladen-Objekt', text: 'Es schwebt, es strahlt, es riecht. Nur wenn die Klappe offen ist, kann ihm jemand etwas.', ziel: 'boss', dicht: 0.3, start: { bomben: 5, weite: 4, tempo: 4 } },
  ],
  boss: { name: 'Das Unbekannte Fladen-Objekt', spruch: 'Muh kommt in Frieden.', gross: 3, hp: 10, tempo: 1.8 },
};
