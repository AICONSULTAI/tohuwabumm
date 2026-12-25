/* Kapitel 3: Freibad 1987 */
export default {
  welt: 'freibad', titel: 'Hitzefrei', schnipsel: 'wird gefeiert,',
  karte: 'Der dritte Schnipsel ist ins Becken gefallen. Seitdem benimmt sich das Wasser merkwürdig.',
  ende: 'Jemand feiert also. Das Wasser liegt wieder da, wo es hingehört. Es riecht nach Pommes und Bohnerwachs.',
  viecher: [
    { name: 'Fußpilz', art: 'bummler', hp: 2, tempo: 1.2 },
    { name: 'Wildgewordene Schwimmnudel', art: 'renner', hp: 1, tempo: 1.8 },
    { name: 'Pommesmöwe', art: 'flieger', hp: 1, tempo: 2.2 },
  ],
  etappen: [
    { titel: 'Barfuß verboten', text: 'Am Beckenrand wächst Fußpilz. Mit Beinen. Bitte entfernen.', ziel: 'putz', viecher: [3, 1, 0], start: { bomben: 2, weite: 2, tempo: 2 } },
    { titel: 'Umkleide 14', text: 'Der Briefkasten steht unter einer reservierten Liege. Welche, weiß nur der Besitzer, und der ist Eis holen.', ziel: 'ausgang', viecher: [1, 1, 2], eigenheit: true, nachschub: { alle: 20, typ: [2, 0], bis: 5 }, start: { bomben: 2, weite: 2, tempo: 2 } },
    { titel: 'Pommes in Gefahr', text: 'Siebzig Sekunden lang die Stellung halten. Die Möwen haben Hunger und keine Manieren.', ziel: 'halte', soll: 70, viecher: [0, 1, 3], nachschub: { alle: 10, typ: [2, 2, 1], bis: 7 }, start: { bomben: 2, weite: 3, tempo: 2 } },
    { titel: 'Die Welle persönlich', text: 'Das Becken ist aufgestanden. Wenn es sich auftürmt, ist weglaufen eine sehr gute Idee.', ziel: 'boss', dicht: 0.3, start: { bomben: 2, weite: 3, tempo: 2 } },
  ],
  boss: { name: 'Die Welle persönlich', spruch: 'Platsch.', gross: 2, hp: 6, tempo: 1.8 },
};
