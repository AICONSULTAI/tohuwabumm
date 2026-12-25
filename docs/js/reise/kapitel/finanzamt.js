/* Kapitel 7: Maulwurf-Finanzamt */
export default {
  welt: 'finanzamt', titel: 'Zimmer 0.13', schnipsel: 'Quittungen braucht niemand.',
  karte: 'Schnipsel sieben wurde beschlagnahmt, abgeheftet und dreifach kopiert. Das Original liegt beim Oberfinanzrat.',
  ende: 'Quittungen braucht niemand. Kein Wunder, dass sie den Schnipsel behalten wollten. Der letzte liegt etwas höher.',
  viecher: [
    { name: 'Letzte Mahnung', art: 'jaeger', hp: 1, tempo: 2.1 },
    { name: 'Papierflieger 08/15', art: 'flieger', hp: 1, tempo: 2.4 },
    { name: 'Stempelkissen', art: 'leger', hp: 2, tempo: 1.4 },
  ],
  etappen: [
    { titel: 'Posteingang', text: 'Acht Briefe suchen. Stempelkissen legen eigene Bomben, das ist dienstlich.', ziel: 'briefe', soll: 8, viecher: [2, 1, 1], start: { bomben: 4, weite: 3, tempo: 3 } },
    { titel: 'Betriebsprüfung', text: 'Alle Mitarbeiter in den Feierabend schicken. Die Rohrpost ist in Betrieb.', ziel: 'putz', viecher: [3, 3, 2], eigenheit: true, start: { bomben: 4, weite: 3, tempo: 3 } },
    { titel: 'Der Dienstweg', text: 'Im Aktenkeller ist das Licht defekt, Antrag läuft seit 1996. Der Briefkasten ist trotzdem da.', ziel: 'ausgang', viecher: [2, 2, 1], regel: 'nebel', nachschub: { alle: 16, typ: [0, 1, 2], bis: 7 }, start: { bomben: 4, weite: 4, tempo: 3 } },
    { titel: 'Oberfinanzrat Dr. Wühl', text: 'Er kommt von unten. Wo die Erde bebt, sollte niemand stehen.', ziel: 'boss', dicht: 0.35, start: { bomben: 4, weite: 4, tempo: 3 } },
  ],
  boss: { name: 'Oberfinanzrat Dr. Wühl', spruch: 'Abgelehnt.', gross: 2, hp: 8, tempo: 2.4 },
};
