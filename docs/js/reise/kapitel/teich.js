/* Kapitel 1: Froschteich */
export default {
  welt: 'teich', titel: 'Post am Teich', schnipsel: 'Liebe alle,',
  karte: 'Im Schilf klemmt der erste Schnipsel. Die Frösche sagen, sie wüssten von nichts. Dabei haben sie Tinte am Kinn.',
  ende: 'Zwei Wörter, ein Komma. Das ist noch kein Brief, aber ein Anfang. Weiter geht es über den Zaun.',
  viecher: [
    { name: 'Plagemücke', art: 'bummler', hp: 1, tempo: 1.7 },
    { name: 'Hechtsprung', art: 'renner', hp: 1, tempo: 1.5 },
    { name: 'Blutegel', art: 'jaeger', hp: 1, tempo: 1.8 },
  ],
  etappen: [
    { titel: 'Erst mal lüften', text: 'Die Mücken haben den Steg besetzt. Bombe legen, um die Ecke gehen, warten.', ziel: 'putz', viecher: [3, 0, 0], start: { bomben: 1, weite: 2, tempo: 1 } },
    { titel: 'Nasse Post', text: 'Vier Briefe stecken in den Schilfkörben. Bitte vor den Hechten finden.', ziel: 'briefe', soll: 4, viecher: [2, 1, 0], start: { bomben: 1, weite: 2, tempo: 1 } },
    { titel: 'Der Briefkasten im Schilf', text: 'Irgendwo steht ein Briefkasten. Freisprengen, hineinklettern. Die Strömung hilft, manchmal auch den anderen.', ziel: 'ausgang', viecher: [2, 1, 1], eigenheit: true, nachschub: { alle: 22, typ: [0], bis: 4 }, start: { bomben: 1, weite: 2, tempo: 1 } },
    { titel: 'Der Dicke Unkerich', text: 'Er sitzt auf dem Schnipsel und frisst alles, was vor seiner Zunge liegt. Auch Bomben.', ziel: 'boss', dicht: 0.35, start: { bomben: 2, weite: 2, tempo: 2 } },
  ],
  boss: { name: 'Der Dicke Unkerich', spruch: 'Quak heißt nein.', gross: 2, hp: 5, tempo: 1.4 },
};
