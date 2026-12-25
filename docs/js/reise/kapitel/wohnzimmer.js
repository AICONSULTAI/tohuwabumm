/* Kapitel 4: Omas Wohnzimmer */
export default {
  welt: 'wohnzimmer', titel: 'Oma ist nicht da', schnipsel: 'und zwar laut.',
  karte: 'Schnipsel vier liegt in Omas Wohnzimmer. Oma ist einkaufen. Bitte nichts anfassen und alles so hinterlassen, wie es war.',
  ende: 'Und zwar laut. Das hat geklappt. Schnell weg, bevor jemand das Porzellan nachzählt.',
  viecher: [
    { name: 'Staubflocke', art: 'bummler', hp: 1, tempo: 2.0 },
    { name: 'Linker Pantoffel', art: 'renner', hp: 1, tempo: 1.9 },
    { name: 'Dicke Motte', art: 'flieger', hp: 2, tempo: 1.8 },
  ],
  etappen: [
    { titel: 'Zwischen den Kissen', text: 'Sechs Briefe stecken in den Häkelkissen, seit ungefähr 1974.', ziel: 'briefe', soll: 6, viecher: [3, 1, 0], start: { bomben: 2, weite: 3, tempo: 2 } },
    { titel: 'Durch die Diele', text: 'Raus durch den Briefschlitz. Der Saugroboter hat andere Pläne.', ziel: 'ausgang', viecher: [2, 2, 1], eigenheit: true, nachschub: { alle: 18, typ: [0, 1], bis: 6 }, start: { bomben: 2, weite: 3, tempo: 2 } },
    { titel: 'Frühjahrsputz', text: 'Oma mag es ordentlich. Alles, was sich bewegt und nicht zur Familie gehört, muss raus.', ziel: 'putz', viecher: [4, 2, 2], start: { bomben: 3, weite: 3, tempo: 2 } },
    { titel: 'Kunigunde, die Kuckucksuhr', text: 'Sie geht elf Minuten vor und duldet keine Verspätung. Achtet auf die Zeiger.', ziel: 'boss', dicht: 0.3, start: { bomben: 3, weite: 3, tempo: 2 } },
  ],
  boss: { name: 'Kunigunde, die Kuckucksuhr', spruch: 'Es ist fünf vor Bumm.', gross: 3, hp: 7, tempo: 0 },
};
