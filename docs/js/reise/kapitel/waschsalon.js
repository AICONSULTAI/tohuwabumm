/* Kapitel 5: Waschsalon Tiefsee */
export default {
  welt: 'waschsalon', titel: 'Sechzig Grad, Buntes', schnipsel: 'Bringt Kuchen mit,',
  karte: 'Der fünfte Schnipsel steckte in einer Hosentasche. Die Hose ist seit Dienstag in der Wäsche.',
  ende: 'Es gibt Kuchen. Der Schnipsel ist etwas eingelaufen, aber lesbar. Kuchen steht meistens kalt.',
  viecher: [
    { name: 'Einzelsocke', art: 'bummler', hp: 1, tempo: 2.2 },
    { name: 'Klammerkrabbe', art: 'jaeger', hp: 2, tempo: 1.9 },
    { name: 'Schaumblase', art: 'flieger', hp: 1, tempo: 1.6 },
  ],
  etappen: [
    { titel: 'Vorwäsche', text: 'Achtzig Sekunden durchhalten, dann ist der Vorwaschgang vorbei.', ziel: 'halte', soll: 80, viecher: [3, 1, 1], nachschub: { alle: 11, typ: [0, 0, 2, 1], bis: 7 }, start: { bomben: 3, weite: 3, tempo: 2 } },
    { titel: 'Taschen leeren', text: 'Sieben Briefe wurden mitgewaschen. Das passiert, wenn man vorher nicht in die Taschen schaut.', ziel: 'briefe', soll: 7, viecher: [2, 1, 2], eigenheit: true, start: { bomben: 3, weite: 3, tempo: 2 } },
    { titel: 'Flusensieb', text: 'Alles muss raus. Im Schleudergang prallen die Bomben heute überall ab.', ziel: 'putz', viecher: [3, 2, 3], regel: 'flummi', start: { bomben: 3, weite: 3, tempo: 3 } },
    { titel: 'Trommel-Trude', text: 'Eine Industriemaschine mit Meinung. Ihre Tür geht ab und zu auf. Das ist die Gelegenheit.', ziel: 'boss', dicht: 0.3, start: { bomben: 3, weite: 3, tempo: 3 } },
  ],
  boss: { name: 'Trommel-Trude', spruch: 'Noch 40 Minuten.', gross: 3, hp: 7, tempo: 1.0 },
};
