/* Kapitel 2: Schrebergarten */
export default {
  welt: 'schrebergarten', titel: 'Betreten nur für Mitglieder', schnipsel: 'am Samstag',
  karte: 'Der Verein hat den zweiten Schnipsel eingezogen. Er lag 1,3 Zentimeter über der Grundstücksgrenze.',
  ende: 'Samstag also. Der Vorstand tritt zurück und in eine Harke. Der Wind weht nach Chlor.',
  viecher: [
    { name: 'Nacktschnecke', art: 'bummler', hp: 2, tempo: 1.0 },
    { name: 'Wühlmaus', art: 'renner', hp: 1, tempo: 1.7 },
    { name: 'Kaffeewespe', art: 'flieger', hp: 1, tempo: 1.9 },
  ],
  etappen: [
    { titel: 'Heckenpost', text: 'Fünf Briefe in fünf Hecken. Der Verein erlaubt Sprengungen zwischen 15 und 17 Uhr.', ziel: 'briefe', soll: 5, viecher: [2, 1, 0], start: { bomben: 1, weite: 2, tempo: 2 } },
    { titel: 'Schneckenalarm', text: 'Schnecken halten zwei Treffer aus. Sie haben ja auch sonst Geduld.', ziel: 'putz', viecher: [3, 1, 1], start: { bomben: 2, weite: 2, tempo: 1 } },
    { titel: 'Kaffee und Wespen', text: 'Eine Minute durchhalten. Den Kuchen dabei bitte ignorieren.', ziel: 'halte', soll: 60, viecher: [0, 1, 2], eigenheit: true, nachschub: { alle: 11, typ: [2, 2, 1, 0], bis: 6 }, start: { bomben: 2, weite: 2, tempo: 2 } },
    { titel: 'Vorstand Heckmann', text: 'Er fährt Aufsitzmäher und kennt die Satzung. An einer Regentonne bleibt er allerdings hängen.', ziel: 'boss', dicht: 0.35, start: { bomben: 2, weite: 3, tempo: 2 } },
  ],
  boss: { name: 'Vorstand Heckmann', spruch: 'Das steht so in Paragraf 7.', gross: 2, hp: 5, tempo: 1.6 },
};
