/* Musik von Tohuwabumm: dreizehn eigene Stücke als Noten-Daten, die Instrumente dazu und ein kleiner Sequenzer.
   Schreibweise
     Melodie   'c5/4 e5 r/2 | …'  Note/Länge in Sechzehnteln, die Länge gilt bis zur nächsten Angabe, r = Pause, | = Takt
     Akkorde   'Am7 | D7 G7 | …'  mehrere je Takt teilen ihn gleichmäßig
     Bass      ein Zeichen je Sechzehntel: 1 3 5 7 Akkordton, 8 Oktave, 6 Sexte, t tiefe Quinte, a Halbton unter dem nächsten Grundton, - halten
     Akkord    x anschlagen, - halten;  Arpeggio: 1..9 = Akkordtöne aufwärts
     Schlag    x normal, X betont, o leise
   Muster wiederholen sich innerhalb eines Teils, { '*': Muster, 7: … } ersetzt einzelne Takte (ab 0). */

const LEER = '................';

export const LIEDER = {
  /* Froschteich: schlurfender Bläsersatz über einem quakenden Bass */
  teich: {
    bpm: 98, schlagV: 1.01, schwung: .13, form: 'A A2 B A2',
    spuren: {
      melodie: { art: 'noten', st: 'daempfer', v: .300, pan: -.12, satz: 2, satzV: .5 },
      bass:    { art: 'bass', st: 'quak', v: .194, lage: 34 },
      akk:     { art: 'akkord', st: 'orgel', v: .075, lage: 55, pan: .3 },
    },
    teile: {
      A: {
        akkorde: 'F7 | F7 | Bb7 | F7 | Gm7 | C7 | F7 D7 | Gm7 C7',
        melodie: `r/2 a4 c5 a4 eb5/4 d5/2 c5 | a4/6 f4/2 r/8 | r/2 bb4 d5 bb4 f5/4 d5/2 bb4 | c5/6 a4/2 r/8 |
                  bb4/2 d5 f5 d5 g5/4 f5/2 d5 | e5/6 c5/2 g4/4 bb4 | a4/2 c5 eb5/4 d5/2 c5 a4 f#4 | g4/4 bb4/2 d5 c5/4 r`,
        bass: { '*': '1...5...1...3.5.|1...5...8.7.5.3.', 6: '1...3...1.....a.', 7: '1.....a.1...5.1.' },
        akk: '..x...x...x...x.',
        schlag: { kick: 'x.......x.......', besen: '....x.......x.o.', hut: 'x.o.x.o.x.o.x.o.', tropf: `${LEER}|..............x.|${LEER}|........x.x.....` },
      },
      A2: {
        wie: 'A',
        akkorde: 'F7 | F7 | Bb7 | Bdim7 | F7 | D7 | Gm7 C7 | F6',
        melodie: { 3: 'ab4/2 b4 d5/4 f5 d5', 4: 'c5/6 a4/2 c5 a4 g4 f4', 5: 'f#4/2 a4 c5/4 d5/8', 6: 'bb4/2 g4 d5/4 c5/2 bb4 g4 e4', 7: 'f4/4 r c5/2 f4 r/4' },
        bass: { '*': '1...5...1...3.5.|1...5...8.7.5.3.', 5: '1...3...5.....a.', 6: '1.....a.1.....a.', 7: '1...5...1.....t.' },
        schlag: { kick: 'x.......x.......', besen: '....x.......x.o.', hut: 'x.o.x.o.x.o.x.o.', holz: `${LEER}|..........x.x...|${LEER}|......x...x.....`, froesche: `${LEER}|${LEER}|${LEER}|${LEER}|${LEER}|${LEER}|${LEER}|........x...x...` },
      },
      B: {
        akkorde: 'Dm | A7 | Dm | D7 | Gm | Gm6 | G7 | C7',
        melodie: `d5/4 a4/2 f4 a4/4 r | c#5/4 a4/2 e4 g4/4 r | d5/4 a4/2 f4 d5 e5 f5/4 | f#5/6 d5/2 c5/4 a4 |
                  bb4/2 a4 bb4 d5 g5/4 d5 | e5/6 d5/2 bb4/4 g4 | b4/2 d5 f5 d5 b4/4 g4 | c5/2 r c5 r e5 r g5 r`,
        bass: { '*': '1...1.5.3...5...|1...1.5.8...5...', 7: '1.......1...5...' },
        akk: { '*': '....x.......x...', 7: 'x...x...x...x...' },
        schlag: { kick: 'x.....x.x.......', besen: '....x.......x...', hut: 'o.x.o.x.o.x.o.x.', holz: `....x.......x...|${LEER}`, froesche: `${LEER}|............x...|${LEER}|${LEER}|${LEER}|............x...|${LEER}|${LEER}` },
      },
    },
  },

  /* Kühlschrank um Mitternacht: Barmusik im Gemüsefach. Der Kompressor läuft in A und schaltet sich in B ab. */
  kuehlschrank: {
    bpm: 82, schlagV: 2.57, schwung: .1, form: 'A B A2 B2', echo: { schlaege: .75, zurueck: .32, ton: 2600 },
    spuren: {
      melodie: { art: 'noten', st: 'glas', v: .276, pan: .12, echo: .35 },
      gegen:   { art: 'noten', st: 'flasche', v: .077, pan: -.35, echo: .25 },
      bass:    { art: 'bass', st: 'kontra', v: .307, lage: 31 },
      akk:     { art: 'akkord', st: 'epiano', v: .063, lage: 53, pan: -.2 },
      brumm:   { art: 'frei', st: 'brumm', v: .045 },
    },
    teile: {
      A: {
        akkorde: 'Gm9 | Ebmaj7 | Cm9 | D7b9 | Gm9 | Ebmaj7 | Am7b5 | D7b9',
        melodie: `r/4 d5/2 f5 a5/6 f5/2 | g5/8 r/4 bb4/2 d5 | eb5/4 d5/2 c5 g5/6 eb5/2 | f#5/8 r/2 eb5 d5 c5 |
                  bb4/4 r/2 d5 a5/6 g5/2 | d5/6 bb4/2 g4/8 | c5/2 eb5 g5/4 eb5/2 c5 a4/4 | d5/2 r c5 r f#4/4 r`,
        bass: { '*': '1-----5-1---5---|1-----5-8-----a-', 3: '1-----3-1-----a-', 7: '1-----5-t-----a-' },
        akk: '....x-----..x-..|......x-----....',
        brumm: 'g1/126 r/2',
        schlag: { besen2: 'o...x...o...x...', hut: '..o...o...o...o.', kick: 'o.........o.....', klirr: `${LEER}|${LEER}|${LEER}|............o...` },
      },
      A2: {
        wie: 'A',
        melodie: { 1: 'g5/6 bb5/2 a5/4 g5/2 d5', 4: 'bb4/2 d5 f5 a5 d6/6 a5/2', 5: 'bb5/6 g5/2 d5/4 r', 7: 'd5/2 eb5 d5 c5 a4/4 f#4' },
        gegen: `d4/14 r/2 | eb4/14 r/2 | eb4/8 d4 | c4/8 f#4 | f4/14 r/2 | g4/14 r/2 | eb4/14 r/2 | c4/8 a3`,
      },
      B: {
        akkorde: 'Cm9 | F13 | Bbmaj7 | Ebmaj7 | Am7b5 | D7b9 | Gm9 | Gm6',
        melodie: `g5/6 f5/2 eb5/4 d5 | d5/6 c5/2 a4/8 | f5/6 eb5/2 d5/4 a4 | bb4/6 g4/2 d5/8 |
                  c5/4 eb5 g5 eb5 | f#5/2 a5 c6/8 a5/4 | bb5/6 a5/2 g5/4 d5 | e5/8 r`,
        bass: { '*': '1---3---5-----a-|1---5---8-----a-', 7: '1-----5-1---....' },
        akk: 'x-----..x-----..|..x-----..x---..',
        schlag: { besen2: 'o...x...o...x.o.', hut: 'o.o.o.o.o.o.o.o.', rim: '......o...o.....', schalter: { 0: 'x...............', 7: '............x...' } },
      },
      B2: {
        wie: 'B', gegen: `eb4/14 r/2 | c4/14 r/2 | d4/14 r/2 | bb3/14 r/2 | eb4/14 r/2 | c4/14 r/2 | d4/14 r/2 | bb3/14 r/2`,
        melodie: { 1: 'd5/2 c5 a4 c5 eb5/8', 3: 'd5/2 bb4 g4 bb4 eb5/4 g5', 6: 'a5/2 bb5 a5 g5 d5/8' },
      },
    },
  },

  /* Maulwurf-Finanzamt: Amtsschimmel-Marsch mit Schreibmaschine und Stempel */
  finanzamt: {
    bpm: 114, schlagV: 1.04, form: 'A A2 B A2',
    spuren: {
      melodie: { art: 'noten', st: 'fagott', v: .287, pan: -.1, kurz: .72 },
      gegen:   { art: 'noten', st: 'pfeife', v: .106, pan: .3, kurz: .8 },
      bass:    { art: 'bass', st: 'tuba', v: .211, lage: 34, kurz: .7 },
      akk:     { art: 'akkord', st: 'buero', v: .141, lage: 55, pan: .22, kurz: .6 },
    },
    teile: {
      A: {
        akkorde: 'Bb | Bb | F7 | F7 | Gm | D7 | Eb6 F7 | Bb',
        melodie: `d5/2 r d5/1 d5 d5/2 f5 d5 bb4 r | c#5/2 d5 f5 d5 bb4/4 r | c5/2 r c5/1 c5 c5/2 eb5 c5 a4 r | b4/2 c5 eb5 c5 a4/4 r |
                  bb4/2 r d5/1 d5 d5/2 g5 d5 bb4 r | f#4/2 a4 c5 a4 d5/4 r | eb5/2 g5 c5 eb5 c5 a4 f4 a4 | bb4/4 f4/2 r bb4/4 r`,
        bass: { '*': '1...t...1...t...', 6: '1...3...1...t...', 7: '1...t...1.......' },
        akk: '..x...x...x...x.',
        schlag: { kick: 'x.......x.......', trommel: '....x..x....x...', tipp: 'x.xxx.x.xx.x.xx.|xx.x.xxx.x......', pling: `${LEER}|............x...|${LEER}|............x...`, stempel: { 1: '............x...', 3: '............x...', 7: '............X...' }, ratsch: { 5: '............x...' } },
      },
      A2: {
        wie: 'A',
        gegen: `r/8 f5/4 g5/2 f5 | r/8 d6/2 bb5 f5 r | r/8 eb5/4 f5/2 eb5 | r/8 c6/2 a5 eb5 r | r/8 g5/4 a5/2 g5 | r/8 a5/2 f#5 d5 r | g5/4 bb5 a5 eb5 | d5/4 r d5 r`,
        melodie: { 5: 'f#4/2 g4 a4 bb4 c5 d5 r/4', 6: 'eb5/2 r c5/1 c5 eb5/2 c5 r a4/1 a4 c5/2' },
      },
      B: {
        akkorde: 'Eb | Eb | Fm7 | Bb7 | Gm7 | Cm7 | F7 | F7',
        melodie: `g5/6 f5/2 eb5/4 bb4 | c5/2 bb4 g4/4 bb4/8 | ab4/2 c5 f5/4 eb5 c5 | d5/6 c5/2 bb4/4 ab4 |
                  bb4/4 d5/2 f5 f5/4 d5 | eb5/6 d5/2 c5/4 g4 | a4/2 c5 eb5 c5 f5/4 eb5 | c5/2 r c5/1 c5 c5/2 a4 r f4 r`,
        bass: { '*': '1-------t-------|1-------t---3---', 7: '1...t...1...5...' },
        akk: { '*': '....x-......x-..', 7: '..x...x...x...x.' },
        schlag: { kick: 'x.......o.......', trommel: { 7: 'x.xxx.x.xxxxx.x.' }, tipp: `${LEER}|......x.x.xx.x..`, pling: { 3: '............o...' }, stempel: { 6: 'x...............', 7: '........x.......' }, seufzer: { 1: '........x.......', 5: '........x.......' } },
      },
    },
  },

  /* Omas Wohnzimmer: leiernde Spieluhr im Dreivierteltakt, läuft am Ende aus und wird neu aufgezogen */
  wohnzimmer: {
    bpm: 128, schlagV: 5.11, schlaege: 3, leiern: .025, form: 'A B A2 B2',
    spuren: {
      melodie: { art: 'noten', st: 'spieluhr', v: .283, pan: .08 },
      gegen:   { art: 'noten', st: 'spieluhr', v: .183, pan: -.4 },
      bass:    { art: 'bass', st: 'zither', v: .261, lage: 43 },
      akk:     { art: 'akkord', st: 'spieluhr2', v: .116, lage: 62, pan: -.15 },
    },
    teile: {
      A: {
        akkorde: 'G | Em | Am | D7 | Bm | Em | A7 | D7 | G | Em | C | Cm | G | D7 | G | G',
        melodie: `d5/2 g5 b5/4 a5/2 g5 | e5/2 g5 b5/6 r/2 | c6/4 b5/2 a5 e5/4 | f#5/2 a5 c6/6 r/2 | d6/4 b5/2 f#5 b5/4 | g5/2 e5 b5/4 g5 | c#6/4 a5/2 e5 g5/4 | f#5/2 g5 a5/4 d5 |
                  d5/2 g5 b5/4 a5/2 g5 | e5/2 g5 b5/6 r/2 | e6/4 d6/2 c6 g5/4 | eb6/4 d6/2 c6 g5/4 | d6/4 b5/2 g5 d5/4 | c6/2 a5 f#5/4 a5 | g5/2 b5 d6 b5 g5/4 | g5/4 r/8`,
        bass: { '*': '1-----------|5-----------', 14: '1-----------', 15: '1---t---1---' },
        akk: '....x---x---',
        schlag: { tick: 'x...o...o...' },
      },
      A2: {
        wie: 'A',
        gegen: `r/4 b4/8 | r/4 g4/8 | r/4 c5/8 | r/4 a4/8 | r/4 d5/8 | r/4 b4/8 | r/4 c#5/8 | r/4 c5/8 | r/4 b4/8 | r/4 g4/8 | c5/4 e5 c5 | c5/4 eb5 c5 | b4/4 d5 b4 | a4/4 c5 a4 | b4/8 d5/4 | b4/4 r/8`,
        melodie: { 0: 'd6/2 b5 g5/4 a5/2 b5', 3: 'c6/2 a5 f#5/6 r/2', 7: 'a5/2 f#5 d5/4 f#5', 9: 'b5/2 g5 e5/6 r/2' },
        schlag: { tick: 'x...o...o...', kuckuck: { 7: '......x.....' } },
      },
      B: {
        akkorde: 'Em | B7 | Em | E7 | Am | D7 | G | G | C | G | Am7 | B7 | Em | A7 | D7 | D7',
        melodie: `e5/4 g5 b5 | a5/4 f#5 d#5 | e5/2 f#5 g5/4 b5 | d6/6 b5/2 g#5/4 | c6/2 b5 a5/4 e5 | f#5/2 a5 c6/4 a5 | b5/6 a5/2 g5/4 | d5/8 r/4 |
                  e5/4 g5 c6 | b5/4 g5 d5 | c6/2 a5 g5/4 e5 | d#5/2 f#5 a5/4 b5 | g5/6 f#5/2 e5/4 | c#6/6 a5/2 g5/4 | f#5/4 a5 c6 | d6/4 r/2 c6 a5 f#5`,
        bass: { '*': '1-----------|5-----------', 7: '1---5---3---', 14: '1-----------', 15: '1-----------' },
        akk: { '*': '....x---x---', 15: LEER.slice(4) },
        tempo: { 13: .95, 14: .84, 15: .7 },
        schlag: { tick: { '*': 'x...o...o...', 14: 'x...........', 15: 'x...........' }, aufzug: { 15: '......x.....' } },
      },
      B2: {
        wie: 'B', gegen: `b4/12 | b4/12 | b4/12 | b4/12 | c5/12 | a4/12 | b4/8 g4/4 | b4/8 r/4 | c5/12 | b4/12 | c5/12 | a4/12 | b4/12 | c#5/12 | a4/12 | a4/8 r/4`,
      },
    },
  },

  /* Mondkäserei: Bossa für ein Wabergerät, mit Kuhglocke */
  mond: {
    bpm: 128, schlagV: .845, form: 'A A2 B A3', echo: { schlaege: 1.5, zurueck: .38, ton: 1800 },
    spuren: {
      melodie: { art: 'noten', st: 'waber', v: .105, pan: 0, echo: .3, kurz: 1 },
      gegen:   { art: 'noten', st: 'glas', v: .144, pan: .45, echo: .4 },
      bass:    { art: 'bass', st: 'kontra', v: .251, lage: 34 },
      akk:     { art: 'akkord', st: 'nylon', v: .125, lage: 54, pan: -.28 },
    },
    teile: {
      A: {
        akkorde: 'Cm9 | Abmaj7 | Fm9 | G7b9 | Cm9 | Abmaj7 | Dbmaj7 | G7',
        melodie: `eb5/12 d5/2 c5 | g5/12 r/4 | ab5/8 g5/4 f5 | b4/4 d5 f5/8 | eb5/6 d5/2 c5/4 g5 | c6/10 ab5/2 g5/4 | f5/8 ab5/4 c6 | b5/10 r/2 g5/4`,
        bass: { '*': '1-----5-5-----1-', 7: '1-----5-5-----a-' },
        akk: '..x-..x-..x-....|x-....x-..x-..x-',
        schlag: { kick: 'x.....x.x.....x.', rim: 'x.....x.....x...|....x.....x.....', shaker: 'x.o.x.o.x.o.x.o.', kuhglocke: `${LEER}|${LEER}|${LEER}|........x.x.....` },
      },
      A2: {
        wie: 'A',
        melodie: { 0: 'g5/8 eb5/4 d5', 1: 'c5/6 eb5/2 g5/8', 4: 'g5/6 f5/2 eb5/4 d5', 6: 'c6/6 ab5/2 f5/8', 7: 'd5/6 f5/2 g5/8' },
        gegen: `r/12 g5/4 | r/16 | r/8 c6/2 ab5 f5/4 | r/16 | r/16 | r/12 eb6/4 | r/16 | r/8 b5/2 d6 f6/4`,
      },
      A3: {
        wie: 'A2', melodie: { 5: 'eb5/4 g5 c6/8', 7: 'b5/4 g5 d5 b4' },
        schlag: { kick: 'x.....x.x.....x.', rim: 'x.....x.....x...|....x.....x.....', shaker: 'x.o.x.o.x.o.x.o.', kuhglocke: `${LEER}|x...x.x.........`, muh: { 7: 'x...............' } },
      },
      B: {
        akkorde: 'Ebmaj7 | C7b9 | Fm7 | Bb7 | Ebmaj7 | Abmaj7 | Dm7b5 | G7b9',
        melodie: `bb5/6 g5/2 d5/4 g5 | e5/6 g5/2 bb5/4 db6 | c6/8 ab5/4 f5 | d5/4 f5 ab5/6 r/2 | g5/6 f5/2 eb5/4 bb4 | c5/4 eb5 g5/8 | ab5/6 f5/2 d5/4 c5 | b4/8 d5/4 f5`,
        bass: { '*': '1-----5-5-----a-' },
        akk: '..x-..x-..x---..|x---..x-..x-..x-',
        gegen: `r/16 | r/16 | r/12 c5/4 | r/8 bb4/2 d5 f5/4 | r/16 | r/8 eb5/2 g5 c6/4 | r/16 | r/8 ab5/2 f5 d5/4`,
        schlag: { kick: 'x.....x.x.....x.', rim: 'x.....x.....x...|....x.....x.....', shaker: 'x.o.x.o.x.o.x.o.', kuhglocke: 'x.....o...x.....|....x.....o.....' },
      },
    },
  },

  /* Waschsalon Tiefsee: Dub unter Wasser, die Trommel dreht mit */
  waschsalon: {
    bpm: 76, schlagV: 1.44, form: 'A B A2', echo: { schlaege: .75, zurueck: .52, ton: 1300 },
    spuren: {
      melodie: { art: 'noten', st: 'blasharfe', v: .169, pan: .15, echo: .45 },
      gegen:   { art: 'noten', st: 'blubb', v: .320, pan: -.4, echo: .4 },
      bass:    { art: 'noten', st: 'tiefsee', v: .164 },
      akk:     { art: 'akkord', st: 'skank', v: .151, lage: 57, pan: -.15, echo: .35, kurz: .6 },
    },
    teile: {
      A: {
        akkorde: 'Am7 | Am7 | Dm7 | Am7 | Am7 | Am7 | Fmaj7 | E7',
        melodie: `r/4 e5/2 g5 a5/6 g5/2 | e5/4 r/12 | r/4 d5/2 f5 a5/4 f5/2 d5 | c5/4 a4 r/8 | r/4 e5/2 g5 c6/6 b5/2 | a5/2 g5 e5/4 r/8 | c5/2 e5 a5/4 g5/2 e5 r/4 | g#4/4 b4/2 d5 e5/8`,
        bass: `a1/4 r/2 a1 c2 d2 e2 r | a1/4 r g1/2 r a1 r | d2/4 r/2 d2 f2 e2 d2 r | a1/4 r e2/2 d2 c2 r | a1/4 r/2 a1 c2 d2 e2 r | a1/4 r g1/2 r a1 r | f1/4 r/2 f1 a1 c2 f1 r | e1/4 r g#1/2 b1 d2 r`,
        akk: '..x-..x-..x-..x-',
        gegen: { 1: 'r/8 a4/1 c5 e5 g5 r/4', 3: 'r/8 e5/1 c5 a4 e4 r/4', 5: 'r/8 g5/1 e5 c5 a4 r/4' },
        schlag: { kick: '........x.......', rim: '........x.....o.', hut: 'x.o.x.oox.o.x.o.', waesche: 'x.......o.......', klonk: `..............x.|${LEER}|......x.........|${LEER}`, blasen: `${LEER}|....x...........|${LEER}|${LEER}` },
      },
      A2: {
        wie: 'A',
        melodie: { 0: 'a5/4 g5/2 e5 r/8', 1: 'r/4 g5/2 e5 d5 c5 a4/4', 3: 'r/4 c5/2 d5 c5 a4 r/4', 4: 'e5/2 g5 a5 c6 r/8', 7: 'b4/4 d5 g#5 e5' },
        schlag: { kick: 'x.......x.......', rim: '........x.....o.', hut: 'x.o.x.oox.o.x.o.', waesche: 'x...o...x...o...', klonk: '..............x.|......o.........', blasen: `${LEER}|....x...........|${LEER}|............x...` },
      },
      B: {
        akkorde: 'Dm7 | Em7 | Am7 | Am7 | Dm7 | Em7 | Fmaj7 | E7',
        melodie: `a4/2 d5 f5/4 e5/2 d5 c5/4 | b4/2 e5 g5/4 e5/2 d5 b4/4 | c5/6 d5/2 e5/8 | r/8 a5/2 g5 e5 c5 | d5/2 f5 a5/4 g5/2 f5 d5/4 | g5/2 e5 b4/4 d5 r | a4/2 c5 e5/4 c5 a4 | b4/4 g#4 r/8`,
        bass: `d2/4 r/2 d2 a1 c2 d2 r | e2/4 r/2 e2 b1 d2 e2 r | a1/4 r/2 a1 c2 d2 e2 r | a1/4 r e2/2 c2 a1 r | d2/4 r/2 d2 a1 c2 d2 r | e2/4 r/2 e2 b1 d2 e2 r | f1/4 r/2 f1 a1 c2 f1 r | e1/2 r e1 r e1 g#1 b1 r`,
        akk: { '*': '..x...x-..x...x-', 7: '..x.............' },
        schlag: { kick: '........x.......', rim: '........x..o....', hut: 'x.xox.oox.xox.o.', waesche: { '*': 'x.......o.......', 6: 'x...x...x...x...', 7: 'x.x.x.x.xxxxxxxx' }, klonk: `${LEER}|......x.........`, blasen: { 3: 'x...............', 7: '........x.......' } },
      },
    },
  },

  /* Freibad 1987: sonnige Synthesizer, Pfiff vom Beckenrand */
  freibad: {
    bpm: 122, schlagV: .912, form: 'A A2 B A2', echo: { schlaege: .75, zurueck: .3, ton: 3800 },
    spuren: {
      melodie: { art: 'noten', st: 'strahl', v: .179, pan: 0, echo: .25 },
      gegen:   { art: 'noten', st: 'quietsch', v: .194, pan: .4, echo: .2 },
      bass:    { art: 'bass', st: 'knatter', v: .182, lage: 33, kurz: .75 },
      arp:     { art: 'arp', st: 'funkel', v: .134, lage: 64, pan: -.35, kurz: .7 },
      akk:     { art: 'akkord', st: 'flaeche', v: .066, lage: 57, pan: .2 },
    },
    teile: {
      A: {
        akkorde: 'A | C#m7 | D | E | F#m7 | D | Bm7 | E',
        melodie: `e5/3 c#5 a4/2 b4 c#5/4 r/2 | e5/3 g#5 b5/2 g#5/4 e5 | f#5/3 d5 a5/2 f#5 d5/4 r/2 | g#5/3 b5 e5/2 r b4 e5 g#5 |
                  a5/3 f#5 c#5/2 e5 f#5/4 r/2 | a5/3 f#5 d6/2 a5/4 f#5 | d5/3 f#5 a5/2 f#5 d5 b4/4 | b4/2 e5 g#5 b5 e5/4 r`,
        bass: { '*': '1.8.1.8.1.8.1.8.', 7: '1.8.1.8.1.3.5.8.' },
        arp: '1.3.5.6.5.3.4.2.',
        akk: 'x---------------',
        schlag: { kick: 'x...x...x...x...', knall: '....x.......x...', hut: '..x...x...x...x.', toms: { 7: '........x.x.xxx.' } },
      },
      A2: {
        wie: 'A',
        melodie: { 1: 'b5/3 g#5 e5/2 g#5/4 b5', 3: 'b5/3 g#5 e5/2 r e5 g#5 b5', 6: 'b5/3 a5 f#5/2 d5 f#5 b4/4', 7: 'g#5/2 e5 b4 e5 b5/4 r' },
        gegen: `r/8 c#6/2 e6 c#6 a5 | r/16 | r/8 d6/2 f#6 d6 a5 | r/16 | r/8 c#6/2 e6 c#6 a5 | r/16 | r/16 | r/8 b5/2 e6 g#6 r`,
        schlag: { kick: 'x...x...x...x...', knall: '....x.......x...', hut: '..x...x...x...x.', klatsch: '....x.......x.x.', toms: { 7: '........x.x.xxx.' } },
      },
      B: {
        akkorde: 'F#m | D | A | E | F#m | D | Bm7 | E',
        melodie: `c#6/8 a5/4 f#5 | d6/6 c#6/2 a5/8 | e5/2 a5 c#6/4 b5/2 a5 e5/4 | b5/12 g#5/4 | a5/6 g#5/2 f#5/4 c#5 | f#5/2 a5 d6/4 a5 f#5 | b5/4 a5/2 f#5 d5/4 f#5 | g#5/2 r g#5 r b5 r e6 r`,
        bass: { '*': '1..1..8.1..1..5.', 7: '1...1...1...1...' },
        arp: '1234323412343234',
        akk: { '*': 'x---------------', 7: 'x-..x-..x-..x-..' },
        schlag: { kick: { '*': 'x.....x.x.......', 7: 'x...x...x...x...' }, knall: { '*': '....x.......x...', 7: '....x.......xxxx' }, hut: 'x.o.x.o.x.o.x.o.', pfiff: { 7: '........x.......' }, becken: { 0: 'x...............' } },
      },
    },
  },

  /* Schrebergarten-Aufstand: Polka, im Mittelteil fliegen die Töpfe */
  schrebergarten: {
    bpm: 126, schlagV: 1.41, form: 'A A2 B A2',
    spuren: {
      melodie: { art: 'noten', st: 'klarinette', v: .138, pan: -.12, kurz: .86 },
      gegen:   { art: 'noten', st: 'balg', v: .137, pan: .28, kurz: .85 },
      bass:    { art: 'bass', st: 'tuba', v: .189, lage: 34, kurz: .75 },
      akk:     { art: 'akkord', st: 'balg', v: .089, lage: 57, pan: .22, kurz: .7 },
    },
    teile: {
      A: {
        akkorde: 'D | G | A7 | D | D | G | E7 | A7',
        melodie: `f#5/2 a5/1 f#5 d5/2 f#5 a5/4 f#5/2 d5 | b5/2 g5 b5/1 g5 d5/2 b5/4 r | e5/2 g5/1 e5 c#5/2 e5 a5 g5 e5 c#5 | d5/2 f#5 a5 r d5/4 r |
                  f#5/2 g5/1 f#5 e5 f#5 a5/2 d6/4 a5 | d6/2 b5/1 d6 g5/2 b5 d6/4 b5 | e5/2 g#5 b5 g#5 d6/4 b5 | c#6/2 b5/1 a5 g5/2 e5 a5/4 r`,
        bass: { '*': '1...t...1...t...', 7: '1...t...1.3.5.a.' },
        akk: '..x...x...x...x.',
        schlag: { kick: 'x...o...x...o...', trommel: '..x...x...x...xx', hut: '..x...x...x...x.', topf: { 3: '........x.x.x...', 7: '..........x.x...' } },
      },
      A2: {
        wie: 'A',
        melodie: { 1: 'b5/1 a5 g5/2 b5/1 g5 d5/2 g5 b5 r/4', 3: 'd5/2 a5/1 f#5 d5/2 r d5/4 r', 6: 'b5/2 g#5 e5 g#5 b5 d6 b5/4', 7: 'a5/2 c#6/1 a5 g5/2 e5 a4/4 r' },
        gegen: `a4/8 d5 | b4/8 d5 | c#5/8 e5/4 c#5 | f#5/4 d5 a4 r | a4/8 f#5 | g5/8 d5 | b4/8 g#4 | e5/4 c#5 a4 r`,
      },
      B: {
        akkorde: 'Bm | F#7 | Bm | F#7 | Em | Bm | C#7 | A7',
        melodie: `b4/2 b4 d5 b4 f#5/4 d5/2 b4 | a#4/2 a#4 c#5 a#4 e5/4 c#5/2 a#4 | b4/2 d5 f#5 b5 f#5/4 d5 | c#5/2 e5 f#5 a#5 f#5/4 r |
                  g5/2 g5 e5 g5 b5/4 g5/2 e5 | f#5/2 f#5 d5 f#5 b5/4 f#5/2 d5 | f5/2 g#5 b5 g#5 c#6/4 b5/2 g#5 | a5/2 r a5 g5 e5 c#5 a4 r`,
        bass: { '*': '1.1.1.1.t.t.1.1.', 7: '1...1...1.3.5.a.' },
        akk: { '*': 'x.....x.x.....x.', 7: 'x...x...x...x...' },
        schlag: { kick: 'x...x...x...x...', trommel: { '*': 'x.xxx.xxx.xxx.xx', 3: 'x.xxx.x.xxxxxxxx', 7: 'x...x...xxxxxxxx' }, topf: '....x.......x...|....x.x.....x.xx', deckel: { 0: 'x...............', 4: 'x...............' }, trillerpfeife: { 3: '........x.......', 7: 'x...............' } },
      },
    },
  },

  /* Titel: To-hu-wa-BUMM, und aus jeder Welt schaut jemand herein */
  titel: {
    bpm: 116, schlagV: .835, schwung: .06, form: 'A A2 B A2',
    spuren: {
      melodie: { art: 'noten', st: 'kasper', v: .248, pan: -.08, kurz: .8 },
      gegen:   { art: 'noten', st: 'fagott', v: .154, pan: .3, kurz: .7 },
      bass:    { art: 'bass', st: 'tuba', v: .201, lage: 34, kurz: .7 },
      akk:     { art: 'akkord', st: 'zupf', v: .159, lage: 57, pan: .2 },
    },
    teile: {
      A: {
        akkorde: 'Cm | Cm | Fm | Cm | Ab | Eb | D7 | G7',
        melodie: `c5/2 eb5 g5 r r g5/1 f#5 g5/2 eb5 | c5/2 d5 eb5 r r eb5/1 d5 c5/2 g4 | f5/2 ab5 c6 r r c6/1 b5 c6/2 ab5 | g5/4 eb5/2 c5 g4/4 r |
                  ab4/2 c5 eb5 r r eb5/1 d5 eb5/2 c5 | bb4/2 eb5 g5 r r g5/1 f5 g5/2 eb5 | f#5/2 a5 c6/4 a5/2 f#5 d5/4 | g5/2 r f5 r d5 r b4 r`,
        bass: { '*': '1.......t...1...', 3: '1...5...t...1...', 6: '1...3...5.....a.', 7: '1...1...1.5.t.a.' },
        akk: { '*': '..x.x.....x...x.', 7: 'x...x...x...x...' },
        schlag: { kick: 'x...............', bumms: { '*': '........X.......', 7: LEER }, besen: { '*': '....x.......x...', 7: 'x...x...x...x.xx' }, hut: 'o.x.o.x.o.x.o.x.', quak: { 1: '..............x.' }, stempel: { 3: '............x...' }, glocke2: { 5: '..............x.' } },
      },
      A2: {
        wie: 'A',
        melodie: { 1: 'g5/2 f5 eb5 r r eb5/1 d5 eb5/2 c5', 3: 'eb5/2 c5 g4 c5 eb5/4 r', 5: 'g5/2 bb5 eb6 r r eb6/1 d6 eb6/2 bb5', 6: 'a5/2 c6 a5 f#5 d5/4 f#5' },
        gegen: `r/6 g4/2 c4/4 r | r/6 g4/2 c4/4 r | r/6 c4/2 f4/4 r | r/8 g4/2 eb4 c4 r | r/6 eb4/2 ab3/4 r | r/6 bb3/2 eb4/4 r | d4/4 f#4 a4 c5 | b4/2 r g4 r f4 r d4 r`,
        schlag: { kick: 'x...............', bumms: { '*': '........X.......', 7: LEER }, besen: { '*': '....x.......x...', 7: 'x...x...x...x.xx' }, hut: 'o.x.o.x.o.x.o.x.', kuckuck: { 1: '............x...' }, kuhglocke: { 3: '............x.x.' }, blasen: { 4: '............x...' }, topf: { 6: '............x.x.' } },
      },
      B: {
        akkorde: 'Eb | Cm | Fm7 | Bb7 | Eb | Ab | Fm7 | G7',
        melodie: `bb5/6 g5/2 eb5/4 g5 | g5/6 eb5/2 c5/8 | ab5/6 f5/2 c5/4 f5 | d5/2 f5 ab5/4 bb5/8 | bb5/6 g5/2 eb5/4 bb5 | c6/6 ab5/2 eb5/8 | ab5/2 g5 f5 eb5 c5/4 f5 | d5/2 f5 b5 r g5/8`,
        bass: { '*': '1...5...t...5...|1...5...8.....a.', 7: '1.......1.5.t.a.' },
        akk: '..x...x...x...x.',
        gegen: `eb4/8 g4 | c4/8 eb4 | f4/8 ab4 | d4/8 f4 | g4/8 eb4 | ab4/8 c5 | f4/8 c4 | b3/8 d4`,
        schlag: { kick: 'x.......x.......', besen: '....x.......x...', hut: 'x.o.x.o.x.o.x.o.', holz: '......x...x.....|..........x.x.x.', klatsch: '....o.......o...' },
      },
    },
  },

  /* Siegerehrung: schiefe Festkapelle mit Konfetti */
  sieger: {
    bpm: 124, schlagV: 1.30, form: 'A B A2 B', schwung: .04,
    spuren: {
      melodie: { art: 'noten', st: 'blech', v: .235, pan: -.1, satz: 2, satzV: .6, kurz: .88 },
      gegen:   { art: 'noten', st: 'pfeife', v: .093, pan: .35 },
      bass:    { art: 'bass', st: 'tuba', v: .194, lage: 34, kurz: .75 },
      akk:     { art: 'akkord', st: 'balg', v: .088, lage: 57, pan: .2, kurz: .7 },
    },
    teile: {
      A: {
        akkorde: 'F | C7 | Dm | Bb | F | D7 | Gm7 C7 | F',
        melodie: `f5/2 a5 c6/4 r/2 a5 c6/4 | bb5/2 g5 e5/4 r/2 g5 bb5/4 | a5/2 f5 d5/4 r/2 f5 a5/4 | d6/6 c6/2 bb5/8 | c6/2 a5 f5/4 r/2 a5 c6/4 | d6/2 c6 a5/4 f#5/8 | g5/2 bb5 d6/4 c6/2 bb5 g5 e5 | f5/4 r/2 c5 f5/4 r`,
        bass: { '*': '1...t...1...t...', 5: '1...3...5.....a.', 6: '1.....a.1...t...', 7: '1...t...1.......' },
        akk: '..x...x...x...x.',
        schlag: { kick: 'x.......x.......', knall2: '....x.......x...', trommel: '......xx......xx', hut: 'x.x.x.x.x.x.x.x.', becken: { 0: 'x...............', 7: '........x.......' }, konfetti: { 3: '........x.......' } },
      },
      A2: {
        wie: 'A',
        gegen: `r/8 f5/1 g5 a5 c6 f6/4 | r/8 e5/1 g5 bb5 c6 e6/4 | r/8 d5/1 f5 a5 d6 f6/4 | r/8 f6/4 d6 | r/8 f5/1 g5 a5 c6 f6/4 | r/8 a5/2 c6 d6/4 | r/8 e6/2 d6 c6 bb5 | a5/4 r/2 c6 a5/4 r`,
      },
      B: {
        akkorde: 'Bb | F | Gm7 | C7 | Bb | Bdim7 | F D7 | Gm7 C7',
        melodie: `d5/4 f5 bb5/8 | a5/6 g5/2 f5/8 | bb5/4 g5 d5 g5 | e5/6 g5/2 c6/8 | d6/4 bb5 f5 bb5 | ab5/4 f5 d5 b4 | c5/2 f5 a5/4 f#5/2 a5 c6/4 | bb5/2 g5 d5/4 e5/2 g5 bb5/4`,
        bass: { '*': '1...5...1...5...|1...5...8.7.5.3.', 6: '1.....a.1.....a.', 7: '1.....a.1.5.t.5.' },
        akk: '..x...x...x...x.',
        gegen: { 1: 'r/8 c6/2 a5 f5/4', 3: 'r/8 e6/2 c6 g5/4' },
        schlag: { kick: 'x.......x.......', knall2: '....x.......x...', hut: 'x.o.x.o.x.o.x.o.', klatsch: '....x.......x...', konfetti: { 7: '........x.......' } },
      },
    },
  },

  /* Endgegner: ein Brocken stapft und stolpert, zwei Freche äffen ihn nach. C ist Schleichen, damit drei Minuten nicht ermüden. */
  boss: {
    bpm: 134, schlagV: .953, form: 'A A2 B C A3 B2',
    spuren: {
      melodie: { art: 'noten', st: 'brummbart', v: .295, pan: -.15, kurz: .8 },
      gegen:   { art: 'noten', st: 'kazoo', v: .384, pan: .28, kurz: .78 },
      zeh:     { art: 'noten', st: 'zupf', v: .382, pan: .1 },
      bass:    { art: 'bass', st: 'tuba', v: .177, lage: 34, kurz: .7 },
      akk:     { art: 'akkord', st: 'balg', v: .093, lage: 57, pan: .2, kurz: .55 },
    },
    teile: {
      A: {
        akkorde: 'Em | Em | F7 | Em | Am | F7 | B7 | Em',
        melodie: `e4/2 e3 r g3/1 g#3 a3/2 a#3 b3 r | d4/2 b3 r/12 | f4/2 f3 r a3/1 bb3 b3/2 c4 eb4 r | d4/2 b3 r/12 |
                  a3/3 c4 e4/2 c4/3 a3 r/2 | a3/3 c4 eb4/2 c4/3 a3 r/2 | b3/2 d#4 f#4 a4 r a4/1 g4 f#4/2 d#4 | e4/2 r b3 r e3/4 r`,
        gegen: { 1: 'r/6 b4/1 b4 e5/2 g5 f#5 b4', 3: 'r/6 b5/1 a5 f#5/2 g5 d5 e5', 5: 'r/8 f5/2 eb5 c5/4', 6: 'r/8 f#5/2 a5 b5/4', 7: 'g5/2 r f#5 r e5/4 r' },
        bass: { '*': '1..1..5.1..1..5.', 2: '1..1..5.1..1..a.', 6: '1..1..5.1.3.5.a.', 7: '1..1..5.1.......' },
        akk: '..x..x..x..x..x.',
        schlag: { kick: 'x.....x.x.......|x.....x.x...x...', trommel: '....x.......x..o', hut: '..x...x...x...x.', bumms: { 0: 'x...............', 2: 'x...............' }, holz: { 1: '......x.x...x...', 3: '......x.x...x.x.' }, topf: { 7: '..........x.x.x.' } },
      },
      A2: {
        wie: 'A',
        akkorde: 'Em | Em | F7 | Em | Am | F7 | B7 | Em E7',
        melodie: { 0: 'e4/2 e3 r g3/1 g#3 a3/2 a#3 b3 d4', 2: 'f4/2 f3 r a3/1 bb3 b3/2 c4 eb4 f4', 4: 'c4/3 a3 e3/2 a3/3 c4 e4/2', 5: 'eb4/3 c4 a3/2 f3/3 a3 c4/2', 7: 'e4/2 r b3 r g#3 r b3 r' },
        gegen: { 1: 'r/6 e5/1 e5 g5/2 b5 a5 f#5', 3: 'r/6 g5/1 a5 b5/2 e5 d5 b4', 4: 'e5/2 r/4 e5/1 e5 a5/2 r e5 r', 5: 'eb5/2 r/4 eb5/1 eb5 a5/2 r f5 r', 6: 'f#5/2 r d#5 r b4/1 d#5 f#5 a5 b5/2 r', 7: 'g5/2 r e5 r g#5 r d5 r' },
        schlag: { kick: 'x.....x.x.......|x.....x.x...x...', trommel: '....x..o....x.oo', hut: 'o.x.o.x.o.x.o.x.', bumms: { 0: 'x...............', 2: 'x...............' }, holz: { 1: '......x.x...x...', 3: '......x.x...x.x.' }, klatsch: { 4: '..x..x..x..x....', 5: '..x..x..x..x....' }, toms: { 7: '........x.x.xxx.' } },
      },
      B: {
        akkorde: 'Am | Em | F | C | Dm | Am | F7 | B7',
        melodie: `r/12 a3/2 e3 | r/12 b3/2 e3 | r/12 c4/2 f3 | c4/2 r c4 r g3/4 r | r/12 a3/2 d4 | r/12 a3/2 e3 | f4/3 eb4 c4/2 a3/3 c4 f3/2 | b3/4 r b3/2 a3 f#3 d#3`,
        gegen: `a5/1 a5 r/2 g#5/1 a5 r/2 e5 c5 a4/4 | b5/1 b5 r/2 a#5/1 b5 r/2 g5 e5 b4/4 | c6/1 c6 r/2 b5/1 c6 r/2 a5 f5 c5/4 | g5/2 e5/1 g5 c6/2 g5 e5/4 r |
                d5/1 d5 r/2 c#5/1 d5 r/2 f5 a5 d6/4 | c6/1 c6 r/2 b5/1 c6 r/2 a5 e5 c5/4 | a5/2 f5 eb5 c5 f5 eb5 c5 a4 | b4/1 b4 r/2 a#4/1 b4 r/2 d#5 f#5 a5/4`,
        bass: { '*': '1.8.1.8.1.8.5.8.', 6: '1.8.1.8.1.8.1.a.', 7: '1...1...1.3.5.a.' },
        akk: { '*': '..x...x...x...x.', 7: 'x...x...x...x...' },
        schlag: { kick: 'x...x...x...x...', trommel: { '*': '..o.x.o...o.x.oo', 7: 'x...x...xoxoxxxx' }, hut: 'x.o.x.o.x.o.x.o.', topf: { 3: '............x.x.', 6: '............x.x.' } },
      },
      B2: {
        wie: 'B',
        melodie: { 0: 'a3/2 r/8 a3/2 c4 e4', 1: 'g4/2 r/8 b3/2 a#3 b3', 2: 'c4/2 r/8 f3/2 a3 c4', 4: 'd4/2 r/8 d4/2 c#4 d4', 5: 'e4/2 r/8 a3/2 g#3 a3' },
        schlag: { kick: 'x...x...x...x...', trommel: { '*': '..o.x.o...o.x.oo', 7: 'x...x...xoxoxxxx' }, hut: 'x.o.x.o.x.o.x.o.', klatsch: '....x.......x...', deckel: { 0: 'x...............', 4: 'x...............' }, topf: { 1: '..............x.', 3: '............x.x.', 5: '..............x.', 6: '............x.x.' } },
      },
      C: {
        akkorde: 'Em | C7 | Am6 | B7 | Em | C7 | F7 | B7',
        zeh: `e5/2 r g5 r b5 r a#5 b5 | g5/2 r e5 r c5 r/6 | a4/2 r c5 r e5 r f#5 e5 | d#5/2 r b4 r/10 | e5/2 r g5 r b5 r d6 r | c6/2 r bb5 r g5 r e5 r | eb5/2 r f5 r a5 r c6 r | b5/2 r b4/1 b4 r/2 d#5 f#5 a5 r`,
        melodie: { 1: 'r/12 c4/2 bb3', 3: 'r/8 b3/2 a3 f#3 r', 7: 'r/8 b3/2 r b3 r' },
        bass: { '*': '1.......5.......', 6: '1.......1.....a.', 7: '1.......1...1...' },
        schlag: { rim: 'x.......x.......|x.......x...x...', besen: { '*': '....o.......o...', 7: '....x.......x...' }, tropf: { 1: '........x.......', 5: '..........x.....' }, trommel: { 7: '........o.o.xxxx' } },
      },
      A3: {
        wie: 'A2',
        gegen: `r/6 b4/1 b4 c5/2 c#5 d5 f#5 | g5/2 b5 r/4 b5/2 a5 f#5 e5 | r/6 c5/1 c5 d5/2 eb5 f5 a5 | b5/2 g5 r/4 g5/2 f#5 d5 b4 | e5/3 a5 c6/2 a5/3 e5 r/2 | eb5/3 a5 c6/2 a5/3 f5 r/2 | f#5/2 a5 b5 f#5 r c6/1 b5 a5/2 f#5 | g5/2 r e5 r d5 r e5 r`,
        schlag: { kick: 'x.....x.x...x...', trommel: '..o.x..o..o.x.oo', hut: 'x.o.x.o.x.o.x.o.', bumms: { 0: 'x...............', 2: 'x...............', 4: 'x...............' }, holz: '..x..x..x..x..x.', topf: { 1: '..x.............', 3: '..x.............' }, toms: { 7: '........x.x.xxx.' } },
      },
    },
  },

  /* Letzter Endgegner: derselbe Brocken, eine kleine Terz höher und mit ganzer Kapelle. D ist die Stelle, an der das Ding nur über der Käserei schwebt. */
  finale: {
    bpm: 148, schlagV: .991, form: 'A B D A2 C B2', echo: { schlaege: .75, zurueck: .28, ton: 2600 },
    spuren: {
      melodie: { art: 'noten', st: 'blech', v: .275, pan: -.12, satz: 2, satzAb: 65, satzV: .5, kurz: .8 },
      gegen:   { art: 'noten', st: 'kazoo', v: .322, pan: .3, kurz: .78 },
      waber:   { art: 'noten', st: 'waber', v: .105, pan: .05, echo: .3, kurz: 1 },
      bass:    { art: 'bass', st: 'tuba', v: .172, lage: 34, kurz: .7 },
      akk:     { art: 'akkord', st: 'balg', v: .088, lage: 57, pan: .22, kurz: .55 },
    },
    teile: {
      A: {
        akkorde: 'Gm | Gm | Ab7 | Gm | Cm | Ab7 | D7 | Gm G7',
        melodie: `g4/2 g3 r bb3/1 b3 c4/2 c#4 d4 f4 | g4/4 d4 r/8 | ab4/2 ab3 r c4/1 db4 d4/2 eb4 gb4 ab4 | g4/4 d4 r/8 |
                  c5/3 g4 eb4/2 c5/3 d5 eb5/2 | eb5/3 c5 ab4/2 gb4/3 ab4 c5/2 | d5/2 c5/1 d5 f#4/2 a4 c5 a4/1 c5 d5/2 f#5 | g5/4 d5/2 bb4 b4 r d5 r`,
        gegen: { 1: 'r/8 d5/1 d5 g5/2 bb5 a5', 3: 'r/8 d6/1 c6 a5/2 bb5 g5', 5: 'r/6 eb5/1 eb5 ab5/2 r c6 r' },
        bass: { '*': '1..1..5.1..1..5.', 2: '1..1..5.1..1..a.', 6: '1..1..5.1.3.5.a.', 7: '1..1..5.1..1..5.' },
        akk: '..x..x..x..x..x.',
        schlag: { kick: 'x.....x.x...x...', trommel: '....x..o..o.x.oo', hut: 'o.x.o.x.o.x.o.x.', bumms: { 0: 'x...............', 2: 'x...............', 4: 'x...............' }, holz: { 1: '......x.x...x...', 3: '......x.x...x.x.' }, toms: { 7: '........x.x.xxx.' }, deckel: { 0: 'x...............' } },
      },
      A2: {
        wie: 'A',
        akkorde: 'Gm | Gm | Ab7 | Gm | Cm | Ab7 | D7 | Gm Bb7',
        melodie: { 1: 'g4/4 d4 bb4/2 a4 f4 d4', 3: 'g4/4 d4 d5/2 c5 bb4 g4', 7: 'g5/4 d5/2 bb4 ab4 r d5 r' },
        gegen: `r/6 d5/1 d5 eb5/2 e5 f5 a5 | bb5/2 d6 r/4 g5/2 f5 d5 bb4 | r/6 eb5/1 eb5 f5/2 gb5 ab5 c6 | d6/2 bb5 r/4 bb5/2 a5 f5 d5 | eb5/2 r/4 eb5/1 eb5 g5/2 r c6 r | c6/2 r/4 c6/1 c6 ab5/2 r eb5 r | a5/2 r f#5 r d5/1 f#5 a5 c6 d6/2 r | bb5/2 r g5 r f5 r bb5 r`,
        schlag: { kick: 'x.....x.x...x...', trommel: '..o.x..o..o.x.oo', hut: 'x.o.x.o.x.o.x.o.', bumms: { 0: 'x...............', 2: 'x...............', 4: 'x...............' }, holz: '..x..x..x..x..x.', kuhglocke: { 1: 'x...x...........', 3: 'x...x...........' }, toms: { 7: '........x.x.xxx.' }, deckel: { 0: 'x...............', 4: 'x...............' } },
      },
      B: {
        akkorde: 'Cm | Gm | Ab | Eb | Fm | Cm | Ab7 | D7',
        melodie: `r/12 c4/2 g4 | r/12 d4/2 g4 | r/12 eb4/2 ab4 | bb4/2 r bb4 r eb4/4 r | r/12 c4/2 f4 | r/12 g4/2 eb4 | ab4/3 gb4 eb4/2 c4/3 eb4 ab4/2 | d4/4 r d4/2 f#4 a4 c5`,
        gegen: `c5/1 c5 r/2 b4/1 c5 r/2 eb5 g5 c6/4 | d5/1 d5 r/2 c#5/1 d5 r/2 g5 bb5 d6/4 | eb5/1 eb5 r/2 d5/1 eb5 r/2 ab5 c6 eb6/4 | bb5/2 g5/1 bb5 eb6/2 bb5 g5/4 r |
                f5/1 f5 r/2 e5/1 f5 r/2 ab5 f5 c5/4 | eb5/1 eb5 r/2 d5/1 eb5 r/2 g5 eb5 c5/4 | c5/2 eb5 gb5 ab5 c6 ab5 gb5 eb5 | d5/1 d5 r/2 c#5/1 d5 r/2 f#5 a5 c6/4`,
        bass: { '*': '1.8.1.8.1.8.5.8.', 6: '1.8.1.8.1.8.1.a.', 7: '1...1...1.3.5.a.' },
        akk: { '*': '..x...x...x...x.', 7: 'x...x...x...x...' },
        schlag: { kick: 'x...x...x...x...', trommel: { '*': '..o.x.o...o.x.oo', 7: 'x...x...xoxoxxxx' }, hut: 'x.o.x.o.x.o.x.o.', topf: { 3: '............x.x.', 6: '............x.x.' } },
      },
      B2: {
        wie: 'B',
        melodie: { 0: 'c5/6 g4/2 eb4/4 r', 1: 'd5/6 bb4/2 g4/4 r', 2: 'eb5/6 c5/2 ab4/4 r', 4: 'f5/6 c5/2 ab4/4 r', 5: 'eb5/6 c5/2 g4/4 r' },
        schlag: { kick: 'x...x...x...x...', trommel: { '*': 'o.o.x.o.o.o.x.oo', 7: 'x...x...xoxoxxxx' }, hut: 'x.o.x.o.x.o.x.o.', klatsch: '....x.......x...', deckel: { 0: 'x...............', 4: 'x...............' }, topf: { 3: '............x.x.', 6: '............x.x.' }, muh: { 7: '........o.......' } },
      },
      C: {
        akkorde: 'Eb | F | Gm | Gm | Eb | F | D7 | G7',
        melodie: `bb4/6 g4/2 eb5/8 | c5/6 a4/2 f5/8 | g5/6 d5/2 bb4/4 d5 | a4/2 bb4 d5 bb4 g4/8 | bb4/6 eb5/2 g5/4 eb5 | a4/6 c5/2 f5/4 a5 | f#5/2 d5 a4 d5 f#5 a5 c6/4 | b5/2 r g5 r f5 r d5 r`,
        gegen: { 3: 'r/8 g5/1 g5 bb5/2 d6 bb5', 5: 'r/12 f5/1 a5 c6/2' },
        waber: { 0: 'g5/16', 1: 'a5/16', 2: 'bb5/16', 4: 'bb5/16', 5: 'c6/16' },
        bass: { '*': '1.1.1.1.5.5.5.5.', 3: '1.1.1.1.8.7.5.3.', 6: '1.1.1.1.5.5.3.3.', 7: '1...1...1.3.5.a.' },
        akk: { '*': '..x...x...x...x.', 7: 'x...x...x...x...' },
        schlag: { kick: 'x...x...x...x...', trommel: { '*': 'xoooxoooxoooxoxo', 7: 'x...x...xoxoxxxx' }, hut: '..x...x...x...x.', becken: { 0: 'x...............', 4: 'x...............' }, kuhglocke: { 2: 'x...x.x.x.......', 3: '....x.x.x.......' } },
      },
      D: {
        akkorde: 'Gm | Ebmaj7 | Cm7 | D7 | Gm | Ebmaj7 | Ab7 | D7',
        waber: `d5/8 g5/6 a5/2 | bb5/12 g5/4 | g5/6 f5/2 eb5/4 c5 | f#5/12 r/4 | bb5/8 a5/2 g5 d5/4 | g5/12 bb5/4 | c6/6 ab5/2 gb5/4 eb5 | d5/8 f#5/4 a5`,
        gegen: { 3: 'r/6 a4/1 a4 c5/2 f#5 r/4', 7: 'r/8 a5/2 f#5 d5 c5' },
        bass: { '*': '1.....1.5.......', 6: '1.....1.5.....a.', 7: '1.......1.3.5.a.' },
        akk: { '*': '........x-......', 7: '........x...x...' },
        schlag: { kick: 'x.....x.........', trommel: { '*': '........x.......', 7: '........o.o.xxxx' }, shaker: 'x.o.x.o.x.o.x.o.', kuhglocke: { 1: '..........x.x...', 5: '..........x.x...' }, muh: { 3: 'x...............' } },
      },
    },
  },

  /* Reisekarte und Ansichtskarten: der Postkarren zuckelt. Man hört es oft und kurz, darum fängt es jedes Mal bei einem anderen Teil an. */
  reise: {
    bpm: 86, schlagV: 5.064, schwung: .08, form: 'A B A2 C', einstieg: true, echo: { schlaege: .75, zurueck: .3, ton: 2400 },
    spuren: {
      melodie: { art: 'noten', st: 'okarina', v: .178, pan: -.1, echo: .3, kurz: .95 },
      gegen:   { art: 'noten', st: 'glas', v: .193, pan: .35, echo: .4 },
      bass:    { art: 'bass', st: 'kontra', v: .275, lage: 34 },
      arp:     { art: 'arp', st: 'nylon', v: .190, lage: 58, pan: -.3 },
      akk:     { art: 'akkord', st: 'epiano', v: .067, lage: 55, pan: .2 },
    },
    teile: {
      A: {
        akkorde: 'Ebmaj7 | Cm7 | Fm7 | Bb7 | Gm7 | Abmaj7 | Fm7 Bb7 | Eb6',
        melodie: `f5/6 d5/2 eb5/4 bb4 | g5/4 eb5/2 d5 c5/4 r | ab4/2 c5 eb5/4 f5/8 | d5/6 f5/2 bb4/4 r | f5/6 d5/2 bb4/4 d5 | eb5/2 g5 c6/8 r/4 | ab5/4 c5 d5 f5 | eb5/10 r/6`,
        gegen: { 3: 'r/8 f5/2 ab5 d6/4', 7: 'r/8 g5/2 bb5 c6/4' },
        bass: { '*': '1-------5-----..', 6: '1-----a-1-----a-', 7: '1-------5-----..' },
        arp: '1...3...4...3.2.|1...3...4...2.3.',
        akk: 'x-------........',
        schlag: { holz: 'x..o....x..o....', shaker: 'o...x...o...x...' },
      },
      A2: {
        wie: 'A',
        melodie: { 0: 'f5/6 d5/2 eb5 g5 bb5/4', 1: 'bb5/6 g5/2 eb5/4 r', 4: 'd6/6 bb5/2 f5/4 d5', 5: 'c6/6 g5/2 eb5/4 r' },
        gegen: { 1: 'r/8 bb5/2 c6 eb6/4', 3: 'r/8 f5/2 ab5 d6/4', 5: 'r/8 c6/2 eb6 g6/4', 7: 'r/8 g5/2 bb5 c6/4' },
        schlag: { holz: 'x..o....x..o....', shaker: 'o...x...o...x...', glocke2: { 0: 'o...............' } },
      },
      B: {
        akkorde: 'Cm7 | F7 | Bbmaj7 | Gm7 | Cm7 | Abmaj7 | Fm7 | Bb7',
        melodie: `g5/4 eb5/2 c5 bb4/8 | a4/2 c5 eb5/4 f5/8 | a5/6 f5/2 d5/8 | bb4/2 d5 f5 d5 g5/8 | eb5/4 g5 bb5/6 g5/2 | ab5/4 g5/2 eb5 c5/8 | c5/2 f5 ab5/4 c6/6 ab5/2 | bb5/4 f5 d5 r`,
        bass: { '*': '1-------5-----..', 3: '1-------1-----a-', 7: '1-------5---3---' },
        arp: '1.2.3.4.3.2.3.2.',
        akk: 'x-------........',
        schlag: { holz: 'x..o..o.x..o....', shaker: 'o...x...o...x...' },
      },
      C: {
        akkorde: 'Abmaj7 | Gm7 | Fm7 | Ebmaj7 | Abmaj7 | Gm7 | F7 | Bb7',
        gegen: `c6/4 eb6 g5/8 | bb5/4 d6 f5/8 | ab5/4 c6 eb5/8 | d5/4 g5 bb5/8 | c6/4 g5 eb6/8 | d6/4 bb5 f5/8 | a5/4 c6 eb6/8 | d6/4 bb5 ab5 f5`,
        melodie: { 4: 'eb5/12 r/4', 5: 'd5/12 r/4', 6: 'eb5/6 f5/2 a5/8', 7: 'ab5/8 f5/4 d5' },
        bass: '1-------5-----..',
        arp: '..3...4...3...2.',
        akk: 'x-------........',
        schlag: { holz: 'o.......o.......', shaker: 'o...o...o...o...' },
      },
    },
  },
};

/* ───────── Noten lesen ───────── */

const STAMM = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const ARTEN = {
  '': [0, 4, 7], m: [0, 3, 7], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11],
  m9: [0, 3, 7, 10, 14], '7b9': [0, 4, 7, 10, 13], 13: [0, 4, 7, 10, 14, 21], m7b5: [0, 3, 6, 10], dim7: [0, 3, 6, 9],
};
export const hz = m => 440 * 2 ** ((m - 69) / 12);
export function midi(name) {
  const m = /^([a-g])([#b]?)(\d)$/.exec(name); if (!m) throw new Error('Note? ' + name);
  return 12 * (+m[3] + 1) + STAMM[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}
export function akkord(name) {
  const m = /^([A-G])([#b]?)(.*)$/.exec(name), t = m && ARTEN[m[3]]; if (!t) throw new Error('Akkord? ' + name);
  return { name, grund: (STAMM[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? 11 : 0)) % 12, toene: t };
}
/* nächster Ton der Tonklasse pc ab der Lage aufwärts */
const ab = (pc, lage) => lage + ((pc - lage) % 12 + 12) % 12;
const takte = s => s.split('|').map(x => x.trim());
const LAUT = { x: .8, X: 1, o: .42 };

/* Muster eines Taktes: Zeichenkette mit |, oder { '*': …, 3: … }; mit Vorlage aus dem Teil, den 'wie' nennt */
function takt(muster, n) {
  if (muster == null) return null;
  if (typeof muster === 'string') { const l = takte(muster); return l[n % l.length]; }
  return muster[n] ?? takt(muster['*'], n);
}
function teilHolen(l, name) {
  const t = l.teile[name]; if (!t.wie) return t;
  const v = teilHolen(l, t.wie), e = { ...v, ...t };
  if (typeof t.melodie === 'object') e.melodie = { '*': v.melodie, ...t.melodie };
  return e;
}

/* Macht aus den Notendaten eine Liste je Sechzehntel: { s: Spur, o: Versatz, m: Töne, d: Dauer, v, von } bzw. { p: Schlag, o, v } */
const FERTIG = {};
export function baueLied(id) {
  if (FERTIG[id]) return FERTIG[id];
  const l = LIEDER[id]; if (!l) return null;
  const S = (l.schlaege || 4) * 4, q = l.schwung || 0, namen = Object.keys(l.spuren);
  const warp = p => { const b = Math.floor(p / 4) * 4, r = (p - b) / 4, h = .5 + q; return b + 4 * (r < .5 ? r / .5 * h : h + (r - .5) / .5 * (1 - h)); };
  const plan = [], tempo = [], akkorde = [], teile = [];
  for (const name of l.form.split(' ')) {
    const t = teilHolen(l, name), ak = takte(t.akkorde);
    teile.push({ name, t, ab: plan.length / S, takte: ak.length });
    ak.forEach((zeile, k) => { const a = zeile.split(/\s+/).map(akkord); for (let s = 0; s < S; s++) { plan.push([]); akkorde.push(a[Math.floor(s * a.length / S)]); tempo.push((t.tempo && t.tempo[k]) || 1); } });
  }
  for (const { name, t, ab: a0, takte: anzahl } of teile) {
    const n0 = a0 * S, ak = { length: anzahl };
    const dazu = (pos, e, d) => { const w = warp(pos), i = Math.floor(pos); e.o = w - i; if (d) e.d = warp(pos + d) - w; plan[i].push(e); };
    namen.forEach((sn, s) => {
      const sp = l.spuren[sn], m = t[sn]; if (m == null) return;
      if (sp.art === 'noten' || sp.art === 'frei') {
        let pos = n0, len = 4, von = 0, ende = -1;
        for (let k = 0; k < ak.length; k++) {
          const z = takt(m, k), anfang = pos; if (!z || (sp.art === 'frei' && k)) { pos = n0 + (k + 1) * S; continue; }
          for (const w of z.split(/\s+/)) {
            const [no, le] = w.split('/'); if (le) len = +le;
            if (no !== 'r') { const h = midi(no), a = akkorde[pos], e = { s, m: [h], v: 1, von: ende === pos ? von : 0 };
              if (sp.satz && h >= (sp.satzAb || 0)) { let g = h; for (let i = 0; i < sp.satz; i++) { g -= 3; while (!a.toene.some(x => (a.grund + x - g) % 12 === 0)) g--; e.m.push(g); } }
              dazu(pos, e, len); von = h; ende = pos + len; }
            pos += len;
          }
          if (sp.art === 'noten' && pos !== anfang + S) throw new Error(`${id} ${name}.${sn} Takt ${k + 1}: ${pos - anfang} statt ${S}`);
        }
        return;
      }
      for (let k = 0; k < ak.length; k++) {
        const z = takt(m, k); if (!z) continue; if (z.length !== S) throw new Error(`${id} ${name}.${sn} Takt ${k + 1}: Muster ${z.length} statt ${S}`);
        for (let i = 0; i < S; i++) {
          const c = z[i]; if (c === '.' || c === '-') continue;
          let d = 1; while (i + d < S && z[i + d] === '-') d++; if (d === 1 && sp.art !== 'arp') { while (d < 4 && i + d < S && z[i + d] === '.') d++; }
          const pos = n0 + k * S + i, a = akkorde[pos], g = ab(a.grund, sp.lage), ton = j => a.toene[Math.min(j, a.toene.length - 1)];
          let noten;
          if (sp.art === 'bass') {
            let j = pos; while (c === 'a' && j < pos + S && akkorde[j % akkorde.length] === a) j++;
            noten = [c === 'a' ? ab((akkorde[j % akkorde.length].grund + 11) % 12, sp.lage - 1) : g + ({ 1: 0, 3: ton(1), 5: ton(2), 6: 9, 7: a.toene[3] ?? 12, 8: 12, t: ton(2) - 12 })[c]];
            if (noten[0] < 28) noten[0] += 12;
          } else {
            const pcs = a.toene.length > 4 ? a.toene.slice(1).filter((x, n) => !(a.toene.length > 5 && n === 1)) : a.toene.length === 4 && sp.art === 'akkord' ? a.toene.slice(a.toene[3] >= 10 ? 1 : 0) : a.toene;
            const lage = pcs.map(x => ab((a.grund + x) % 12, sp.lage)).sort((x, y) => x - y);
            noten = sp.art === 'arp' ? [lage[(+c - 1) % lage.length] + 12 * Math.floor((c - 1) / lage.length)] : lage;
          }
          dazu(pos, { s, m: noten, v: 1, von: 0 }, d);
        }
      }
    });
    for (const [p, m] of Object.entries(t.schlag || {})) for (let k = 0; k < ak.length; k++) {
      const z = takt(m, k); if (!z) continue; if (z.length !== S) throw new Error(`${id} ${name}.${p} Takt ${k + 1}: Schlagmuster ${z.length} statt ${S}`);
      for (let i = 0; i < S; i++) if (LAUT[z[i]]) dazu(n0 + k * S + i, { p, v: LAUT[z[i]] });
    }
  }
  /* Begleittöne, die sich mit einer Stimme um einen Halbton (oder eine Oktave mehr) reiben, fallen weg */
  const klingt = plan.map(() => []), n = plan.length, rund = f => plan.forEach((e, i) => e.forEach(x => { if (x.m) f(x, i, l.spuren[namen[x.s]].art); }));
  rund((x, i, art) => { if (art === 'noten' || art === 'bass') for (let j = 0; j < Math.round(x.d); j++) klingt[(i + j) % n].push(...x.m); });
  rund((x, i, art) => { if (art !== 'akkord' && art !== 'arp') return; const da = []; for (let j = 0; j < Math.round(x.d); j++) da.push(...klingt[(i + j) % n]);
    x.m = x.m.filter((m, k, alle) => !da.some(o => Math.abs(o - m) === 1 || Math.abs(o - m) === 13) && !(alle[k + 1] - m === 1)); });
  const schlaege = new Set(); for (const e of plan) for (const x of e) if (x.p) schlaege.add(x.p);
  return FERTIG[id] = { id, lied: l, S, plan, tempo, akkorde, teile: teile.map(t => ({ name: t.name, ab: t.ab, takte: t.takte })), namen, schlaege: [...schlaege, 'hast'], sekunden: tempo.reduce((a, t) => a + 15 / l.bpm / t, 0) };
}

/* ───────── Klangbausteine (auch für die Geräusche in ton.js) ─────────
   k = { ctx, aus, r }: Kontext, Zielknoten, Zufallsfunktion. Jeder Baustein löst seine Knoten selbst, wenn er verklungen ist. */

const RAUSCHEN = new WeakMap();
function rauschen(ctx) {
  let b = RAUSCHEN.get(ctx); if (b) return b;
  b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  RAUSCHEN.set(ctx, b); return b;
}
/* Verlauf: Zahl oder [Start, Dauer, Ziel, Dauer, Ziel …], exponentiell */
function weg(p, w, t) {
  if (typeof w === 'number') { p.setValueAtTime(w, t); return; }
  p.setValueAtTime(w[0], t); let z = t; for (let i = 1; i < w.length; i += 2) { z += w[i]; p.exponentialRampToValueAtTime(w[i + 1], z); }
}
/* Hüllkurve [Anstieg, Spitze, Halten, Abklingen bis -60 dB]; endet immer genau auf null, sonst knackt es */
function huelle(p, t, [an, v, halt, aus]) {
  p.setValueAtTime(0, t); p.linearRampToValueAtTime(v, t + an); if (halt) p.setValueAtTime(v, t + an + halt);
  const e = t + an + halt + aus; p.exponentialRampToValueAtTime(v * .001, e); p.linearRampToValueAtTime(0, e + .004); return e + .004;
}
const loesen = (q, knoten) => { q.onended = () => { q.disconnect(); for (const n of knoten) n.disconnect(); }; };
function filter(k, [typ, f, q = .7], t) { const b = k.ctx.createBiquadFilter(); b.type = typ; b.Q.value = q; weg(b.frequency, f, t); return b; }

/* Ein Oszillator. o: { filter, fm:[Verhältnis, Index, Abklingen], zitter:[Hz, Cent], cent } */
export function schwing(k, t, welle, f, h, o = {}) {
  const c = k.ctx, q = c.createOscillator(), g = c.createGain(), kn = [g], ende = huelle(g.gain, t, h), f0 = typeof f === 'number' ? f : f[0];
  q.type = welle; weg(q.frequency, f, t); if (o.cent) q.detune.value = o.cent;
  if (o.filter) { const b = filter(k, o.filter, t); q.connect(b); b.connect(g); kn.push(b); } else q.connect(g);
  const nebenher = (hz, tiefe, ziel, aus) => { const m = c.createOscillator(), a = c.createGain(); m.frequency.value = hz; a.gain.setValueAtTime(tiefe, t); if (aus) a.gain.exponentialRampToValueAtTime(tiefe * .001, t + aus); m.connect(a); a.connect(ziel); m.start(t); m.stop(ende); kn.push(m, a); };
  if (o.fm) nebenher(f0 * o.fm[0], f0 * o.fm[0] * o.fm[1], q.frequency, o.fm[2]);
  if (o.zitter) nebenher(o.zitter[0], o.zitter[1], q.detune);
  g.connect(o.ziel || k.aus); q.start(t); q.stop(ende); loesen(q, kn); return ende;
}
/* Gefiltertes Rauschen. o: { hoch: zusätzlicher Hochpass, ruettel:[Hz, Tiefe 0..1] } */
export function rausch(k, t, typ, f, q, h, o = {}) {
  const c = k.ctx, s = c.createBufferSource(), g = c.createGain(), b = filter(k, [typ, f, q], t), kn = [g, b], ende = huelle(g.gain, t, h);
  s.buffer = rauschen(c); s.loop = true; s.connect(b); let l = b;
  if (o.hoch) { const n = filter(k, ['highpass', o.hoch, .5], t); l.connect(n); kn.push(n); l = n; }
  if (o.ruettel) { const n = c.createGain(), m = c.createOscillator(), a = c.createGain(); n.gain.value = 1 - o.ruettel[1] / 2; a.gain.value = o.ruettel[1] / 2; weg(m.frequency, o.ruettel[0], t); m.connect(a); a.connect(n.gain); m.start(t); m.stop(ende); l.connect(n); kn.push(n, m, a); l = n; }
  l.connect(g); g.connect(o.ziel || k.aus); s.start(t, k.r() * 1.9); s.stop(ende); loesen(s, kn); return ende;
}
/* Mundwerk: Sägezahn durch zwei Formanten. silben: [[Abstand, f0, f1, Dauer, Formant1, Formant2, laut], …]; Formanten dürfen Verläufe sein */
export function quassel(k, t, silben, laut = 1, welle = 'sawtooth') {
  for (const [ab, f0, f1, d, a, b, v = 1] of silben) {
    const s = t + ab, h = [Math.min(.02, d * .25), v * laut, d * .45, d * .4], f = [f0, d * .95, f1];
    schwing(k, s, welle, f, h, { filter: ['bandpass', a, 5] }); schwing(k, s, welle, f, [h[0], h[1] * .6, h[2], h[3]], { filter: ['bandpass', b, 7] });
  }
}
/* Blasen: n aufsteigende Tropfen */
export function blasen(k, t, n, tief, hoch, dauer, v) {
  for (let i = 0; i < n; i++) { const f = tief * (hoch / tief) ** k.r(), z = t + dauer * (i + k.r() * .8) / n; schwing(k, z, 'sine', [f, .05, f * (1.5 + k.r())], [.004, v * (.5 + k.r() * .5), .01, .06]); }
}

/* ───────── Instrumente ─────────
   o: Schwinger [Form, Verhältnis, Cent, Anteil]; f: Filter [Art, Start, Spitze, Halten, Anstieg, Abfall, Güte, Mitlauf];
   h: [Anstieg, Abfall, Haltepegel, Ausklang]; vib: [Hz, Cent, Verzug]; fm: [Verhältnis, Index, Abklingen];
   rutsch: [Halbtöne, Dauer] von unten/oben in den Ton; gleit: vom vorigen Ton; klingt: Notenlänge egal */
const STIMMEN = {
  daempfer:   { o: [['sawtooth', 1, 0, .6], ['sawtooth', 1, 8, .5]], f: ['lowpass', 420, 2100, 1000, .07, .16, 3, .4], h: [.03, .14, .7, .07], vib: [5.2, 14, .25], rutsch: [-1, .06] },
  quak:       { o: [['sawtooth', 1, 0, .8], ['square', 1, 5, .3]], f: ['lowpass', 260, 1250, 330, .05, .07, 8, .3], h: [.008, .22, .45, .05], rutsch: [2, .04] },
  orgel:      { o: [['triangle', 1, 0, .7], ['sine', 2, 3, .4], ['sine', 3, -3, .2]], h: [.01, .06, .75, .05] },
  glas:       { o: [['sine', 1, 0, 1], ['sine', 2.76, 0, .1]], fm: [3.5, .5, .3], h: [.004, 1.9], klingt: true },
  flasche:    { o: [['sine', 1, 0, 1], ['triangle', 2, 0, .08]], hauch: .1, h: [.12, .2, .8, .22], vib: [4.5, 9, .4] },
  kontra:     { o: [['triangle', 1, 0, .8], ['sawtooth', 1, 0, .55]], f: ['lowpass', 500, 2300, 760, .01, .22, 1.2, .2], h: [.008, 1.5, .001, .06], rutsch: [-1, .03] },
  epiano:     { o: [['sine', 1, 0, 1], ['sine', 1, 6, .5]], fm: [1, 1.3, .7], h: [.005, 1.8, .02, .15] },
  brumm:      { o: [['sawtooth', 1, 0, .7], ['sawtooth', 1, 7, .7], ['square', 2, 0, .2]], f: ['lowpass', 240, 330, 330, .9, .5, .8, 0], h: [.9, .1, 1, .7] },
  fagott:     { o: [['sawtooth', 1, 0, .7], ['square', 1, 4, .4]], f: ['lowpass', 500, 1600, 850, .03, .1, 1.8, .4], h: [.016, .1, .7, .04] },
  pfeife:     { o: [['sine', 1, 0, 1], ['triangle', 2, 0, .15]], hauch: .06, h: [.02, .08, .8, .05], vib: [6, 16, .12] },
  tuba:       { o: [['sawtooth', 1, 0, .7], ['triangle', 1, 4, .7]], f: ['lowpass', 300, 1500, 700, .035, .14, 1, .25], h: [.022, .14, .7, .05] },
  buero:      { o: [['square', 1, 0, .8]], f: ['lowpass', 900, 1500, 700, .01, .06, 1, .3], h: [.004, .14, .15, .03] },
  spieluhr:   { o: [['sine', 1, 0, 1], ['sine', 3, 4, .14]], fm: [5, .24, .08], h: [.002, 1.3], klingt: true },
  spieluhr2:  { o: [['triangle', 1, 0, 1]], h: [.002, .9], klingt: true },
  zither:     { o: [['triangle', 1, 0, 1], ['triangle', 2, 3, .3]], fm: [2, .4, .15], h: [.003, 1.3], klingt: true },
  waber:      { o: [['sine', 1, 0, 1], ['sine', 2, 0, .2], ['sine', 3, 0, .07]], h: [.06, .1, .92, .09], vib: [5.6, 26, .12], gleit: .11 },
  nylon:      { o: [['triangle', 1, 0, 1], ['sawtooth', 1, 4, .2]], f: ['lowpass', 700, 2600, 800, .006, .12, .8, .3], h: [.004, .7, .01, .05] },
  blasharfe:  { o: [['square', 1, 0, .5], ['sawtooth', 1, 6, .5]], f: ['lowpass', 900, 1900, 1500, .06, .2, .8, .4], h: [.04, .1, .85, .06], vib: [5, 10, .22] },
  blubb:      { o: [['sine', 1, 0, 1], ['sine', 2, 0, .12]], h: [.005, .3, .001, .04], rutsch: [-9, .05] },
  tiefsee:    { o: [['sine', 1, 0, .7], ['triangle', 1, 0, .6], ['square', 1, 0, .45]], f: ['lowpass', 500, 1500, 700, .02, .25, 1.4, .1], h: [.01, .5, .5, .05] },
  skank:      { o: [['sawtooth', 1, 0, .6], ['square', 1, 9, .5]], f: ['lowpass', 700, 1900, 800, .012, .06, 1.2, .3], h: [.004, .16, .1, .03] },
  strahl:     { o: [['sawtooth', 1, 0, .6], ['sawtooth', 1, 13, .6], ['square', .5, 0, .3]], f: ['lowpass', 1300, 4600, 2300, .02, .2, 1, .3], h: [.008, .16, .7, .08], vib: [5.5, 10, .2] },
  quietsch:   { o: [['square', 1, 0, .7], ['sine', 2, 0, .4]], f: ['bandpass', 1500, 2600, 1900, .03, .08, 1.2, .5], h: [.008, .12, .5, .04], rutsch: [-4, .05] },
  knatter:    { o: [['sawtooth', 1, 0, .8], ['square', 1, 7, .4]], f: ['lowpass', 380, 1900, 520, .012, .08, 3, .3], h: [.004, .15, .55, .035] },
  funkel:     { o: [['square', 1, 0, .8]], f: ['lowpass', 1200, 4200, 1500, .006, .05, 1, .3], h: [.003, .2, .05, .03] },
  flaeche:    { o: [['sawtooth', 1, -9, .6], ['sawtooth', 1, 9, .6]], f: ['lowpass', 500, 1300, 1000, .4, .6, .7, .2], h: [.18, .3, .85, .3] },
  klarinette: { o: [['square', 1, 0, .8], ['sine', 1, 0, .4]], f: ['lowpass', 900, 2000, 1500, .03, .12, .8, .5], h: [.014, .08, .8, .035], vib: [5, 7, .25] },
  balg:       { o: [['sawtooth', 1, -7, .6], ['sawtooth', 1, 8, .6]], f: ['lowpass', 1200, 2300, 2000, .03, .1, .7, .3], h: [.018, .06, .9, .035] },
  kasper:     { o: [['square', 1, 0, .6], ['sawtooth', 1, 7, .5]], f: ['lowpass', 800, 2700, 1500, .03, .1, 2.2, .4], h: [.01, .1, .72, .045], vib: [6.5, 15, .14], rutsch: [-1, .035] },
  zupf:       { o: [['triangle', 1, 0, 1]], fm: [3, .35, .06], h: [.003, .35, .01, .035] },
  blech:      { o: [['sawtooth', 1, 0, .6], ['sawtooth', 1, 9, .55]], f: ['lowpass', 700, 3400, 1700, .045, .2, 1, .35], h: [.022, .12, .8, .06], vib: [5.4, 11, .25] },
  brummbart:  { o: [['sawtooth', 1, 0, .7], ['sawtooth', 1, 11, .4], ['square', .5, 0, .25]], f: ['lowpass', 380, 2100, 800, .05, .13, 3.2, .3], h: [.014, .12, .75, .05], vib: [5, 18, .2], rutsch: [-2, .05] },
  kazoo:      { o: [['sawtooth', 1, 0, .7], ['square', 1, 14, .4]], f: ['bandpass', 1000, 1900, 1450, .03, .1, .9, .5], h: [.012, .08, .8, .035], vib: [6.8, 22, .1], rutsch: [-1.5, .04] },
  okarina:    { o: [['sine', 1, 0, 1], ['triangle', 2, 3, .1], ['sine', 3, 0, .04]], hauch: .05, h: [.045, .15, .85, .12], vib: [4.7, 11, .3] },
  eilpuls:    { o: [['square', 1, 0, .7], ['sawtooth', 1, 6, .4]], f: ['lowpass', 500, 1300, 500, .01, .05, 2, .3], h: [.004, .1, .1, .03] },
};

export function stimme(k, name, t, m, d, v, von = 0, lfo = null, leier = null) {
  const i = STIMMEN[name], c = k.ctx, f = hz(m), g = c.createGain(), kn = [g], p = g.gain, [an, abf, halt = .001, aus = .02] = i.h;
  if (i.klingt) d = an + abf; d = Math.max(d, an + .02);
  const e1 = an + abf, bis = Math.min(d, e1), pegel = v * halt ** ((bis - an) / abf), ende = t + d + aus;
  p.setValueAtTime(0, t); p.linearRampToValueAtTime(v, t + an); p.exponentialRampToValueAtTime(pegel, t + bis); if (d > bis) p.setValueAtTime(pegel, t + d);
  if (pegel > v * .0011) p.exponentialRampToValueAtTime(v * .001, ende - .004); p.linearRampToValueAtTime(0, ende);
  let ziel = g;
  if (i.f) { const [typ, a, s, h, ta, td, q, lauf] = i.f, w = (f / 440) ** lauf, b = c.createBiquadFilter(); b.type = typ; b.Q.value = q;
    b.frequency.setValueAtTime(a * w, t); b.frequency.exponentialRampToValueAtTime(s * w, t + ta); b.frequency.setTargetAtTime(h * w, t + ta, td); b.connect(g); kn.push(b); ziel = b; }
  let vib = null; if (i.vib && lfo && d > i.vib[2] + .1) { vib = c.createGain(); vib.gain.setValueAtTime(0, t + i.vib[2]); vib.gain.linearRampToValueAtTime(i.vib[1], t + i.vib[2] + .2); lfo.connect(vib); kn.push(vib); }
  let erster = null;
  for (const [form, verh, cent, teil] of i.o) {
    const q = c.createOscillator(), a = c.createGain(), fr = f * verh; q.type = form; q.detune.value = cent; a.gain.value = teil; q.connect(a); a.connect(ziel); kn.push(a);
    if (i.gleit && von) { q.frequency.setValueAtTime(hz(von) * verh, t); q.frequency.exponentialRampToValueAtTime(fr, t + i.gleit); }
    else if (i.rutsch) { q.frequency.setValueAtTime(fr * 2 ** (i.rutsch[0] / 12), t); q.frequency.exponentialRampToValueAtTime(fr, t + i.rutsch[1]); }
    else q.frequency.setValueAtTime(fr, t);
    if (vib) vib.connect(q.detune); if (leier) leier.connect(q.detune);
    if (i.fm && !erster) { const mo = c.createOscillator(), ma = c.createGain(), tiefe = f * i.fm[0] * i.fm[1]; mo.frequency.value = f * i.fm[0]; ma.gain.setValueAtTime(tiefe, t); ma.gain.exponentialRampToValueAtTime(tiefe * .001, t + i.fm[2]); mo.connect(ma); ma.connect(q.frequency); mo.start(t); mo.stop(ende); kn.push(mo, ma); }
    q.start(t); q.stop(ende);
    if (!erster) { erster = q; const alle = kn; q.onended = () => { q.disconnect(); if (vib) try { lfo.disconnect(vib); } catch {} for (const n of alle) n.disconnect(); }; }
    if (leier) { const weiter = q.onended; q.onended = () => { try { leier.disconnect(q.detune); } catch {} if (weiter) weiter(); }; }
  }
  if (i.hauch) rausch(k, t, 'bandpass', Math.min(f * 2, 9000), 2, [an, v * i.hauch, Math.max(0, d - an), aus]);
  g.connect(k.aus); return ende;
}

/* ───────── Schlagwerk: [Dauer, Pegel, Stereolage, Bauplan] ───────── */
const metall = (k, t, f, reihe, h, v) => reihe.forEach((r, i) => schwing(k, t, 'sine', f * r, [.001, v / (1 + i * .5), 0, h / (1 + i * .35)]));
export const SCHLAG = {
  kick:     [.32, 1, 0, (k, t) => { schwing(k, t, 'sine', [150, .05, 62, .2, 44], [.002, .9, .02, .26]); schwing(k, t, 'triangle', [330, .03, 160], [.001, .3, 0, .07]); rausch(k, t, 'bandpass', 1700, .7, [.001, .3, 0, .03]); }],
  bumms:    [.75, 1, 0, (k, t) => { schwing(k, t, 'sine', [170, .07, 60, .5, 34], [.002, 1, .05, .6]); schwing(k, t, 'triangle', [95, .4, 48], [.002, .35, .03, .4]); rausch(k, t, 'lowpass', [2600, .35, 180], .6, [.002, .6, .02, .5]); }],
  besen:    [.2, 1, .1, (k, t) => { rausch(k, t, 'bandpass', 2600, .5, [.006, .5, .01, .14], { hoch: 700 }); schwing(k, t, 'sine', [210, .05, 170], [.002, .16, 0, .06]); }],
  besen2:   [.42, 1, .15, (k, t) => rausch(k, t, 'bandpass', [3200, .3, 5200], .5, [.05, .32, .04, .3], { hoch: 1500 })],
  hut:      [.07, 1, .3, (k, t) => rausch(k, t, 'highpass', 7800, .7, [.001, .4, 0, .055])],
  rim:      [.06, 1, -.3, (k, t) => { schwing(k, t, 'triangle', [1750, .02, 1500], [.001, .5, 0, .035]); rausch(k, t, 'bandpass', 3200, 1, [.001, .3, 0, .012]); }],
  holz:     [.11, 1, -.35, (k, t) => { schwing(k, t, 'sine', [980, .03, 900], [.001, .6, 0, .09]); schwing(k, t, 'sine', 1510, [.001, .2, 0, .04]); }],
  tropf:    [.16, 1, .4, (k, t) => { schwing(k, t, 'sine', [420, .07, 1300], [.004, .5, .02, .09]); }],
  froesche: [.34, 1, .45, (k, t) => quassel(k, t, [[0, 150, 190, .12, [500, .1, 1100], 1700], [.15, 165, 130, .16, [1100, .15, 450], 1600]], 1.6)],
  quak:     [.26, 1, .4, (k, t) => quassel(k, t, [[0, 170, 210, .09, [450, .08, 1000], 1700], [.1, 200, 140, .14, [1100, .13, 500], 1500]], 1.6)],
  klirr:    [.7, 1, .4, (k, t) => { metall(k, t, 2130, [1, 1.52, 2.61], .6, .3); metall(k, t + .06, 2660, [1, 1.7], .4, .18); }],
  schalter: [.8, 1, -.2, (k, t) => { rausch(k, t, 'lowpass', 1400, 1, [.001, .7, 0, .04]); rausch(k, t + .02, 'lowpass', 300, 1.5, [.01, .6, .1, .6], { ruettel: [[34, .6, 11], .9] }); metall(k, t + .05, 780, [1, 1.47], .25, .1); }],
  trommel:  [.16, 1, -.05, (k, t) => { rausch(k, t, 'bandpass', 2100, .6, [.001, .5, 0, .13], { hoch: 500 }); schwing(k, t, 'triangle', [230, .03, 185], [.001, .35, 0, .08]); }],
  tipp:     [.05, 1, .45, (k, t) => { rausch(k, t, 'highpass', 3000, .8, [.001, .5, 0, .016]); schwing(k, t, 'triangle', [1300, .01, 900], [.001, .3, 0, .02]); rausch(k, t + .018, 'bandpass', 1600, 1, [.001, .25, 0, .015]); }],
  pling:    [1, 1, .5, (k, t) => metall(k, t, 2410, [1, 2.03, 2.9], .9, .4)],
  glocke2:  [.8, 1, -.4, (k, t) => metall(k, t, 1580, [1, 2.03, 2.71], .7, .4)],
  stempel:  [.24, 1, .1, (k, t) => { rausch(k, t, 'lowpass', [2600, .04, 500], 1, [.001, .8, .005, .06]); schwing(k, t, 'sine', [190, .04, 88], [.001, .9, .02, .16]); schwing(k, t, 'triangle', 410, [.001, .22, 0, .05]); }],
  ratsch:   [.5, 1, .35, (k, t) => { rausch(k, t, 'bandpass', [1800, .32, 3600], 1.5, [.01, .6, .24, .08], { ruettel: [52, 1] }); rausch(k, t + .36, 'lowpass', 1500, 1, [.001, .6, 0, .05]); schwing(k, t + .36, 'sine', [260, .05, 150], [.001, .4, 0, .08]); }],
  seufzer:  [.85, 1, -.45, (k, t) => { quassel(k, t, [[0, 185, 118, .7, [700, .6, 420], [1200, .6, 900]]], .8); rausch(k, t, 'bandpass', [1300, .6, 600], 1.2, [.1, .25, .2, .45]); }],
  tick:     [.05, 1, -.5, (k, t) => { schwing(k, t, 'triangle', [2300, .01, 1800], [.001, .4, 0, .025]); rausch(k, t, 'bandpass', 3600, 1.5, [.001, .3, 0, .012]); }],
  kuckuck:  [.62, 1, .5, (k, t) => { for (const [z, f] of [[0, 740], [.27, 588]]) { schwing(k, t + z, 'triangle', [f * .97, .02, f], [.015, .5, .11, .13]); rausch(k, t + z, 'bandpass', f * 2, 3, [.01, .12, .06, .08]); } }],
  aufzug:   [.7, 1, -.2, (k, t) => { for (let i = 0; i < 9; i++) { const z = t + i * .07; rausch(k, z, 'bandpass', 2100 + i * 130, 2, [.001, .5, 0, .02]); schwing(k, z, 'triangle', 620 + i * 45, [.001, .3, 0, .03]); } }],
  shaker:   [.09, 1, .4, (k, t) => rausch(k, t, 'bandpass', 6400, .9, [.018, .4, 0, .055])],
  kuhglocke:[.3, 1, -.45, (k, t) => { for (const [f, v] of [[498, .5], [741, .4], [1390, .15]]) schwing(k, t, 'square', f, [.001, v, 0, .24], { filter: ['bandpass', f * 1.6, 1.2] }); }],
  muh:      [1.25, 1, .5, (k, t) => quassel(k, t, [[0, 104, 128, .3, [260, .25, 480], 850], [.24, 128, 92, .85, [560, .8, 380], [950, .8, 700]]], 1.5)],
  waesche:  [.62, 1, 0, (k, t) => { rausch(k, t, 'lowpass', [180, .16, 420, .36, 150], 1.4, [.12, .9, .06, .38]); schwing(k, t + .05, 'sine', [70, .3, 48], [.06, .45, .06, .3]); }],
  klonk:    [.35, 1, .35, (k, t) => { metall(k, t, 430, [1, 2.37, 3.9], .22, .45); rausch(k, t, 'bandpass', 1300, 1.5, [.001, .2, 0, .03]); metall(k, t + .13, 455, [1, 2.4], .14, .18); }],
  blasen:   [.55, 1, -.4, (k, t) => blasen(k, t, 6, 330, 900, .42, .5)],
  knall:    [.28, 1, 0, (k, t) => { rausch(k, t, 'bandpass', 1900, .4, [.001, .6, .11, .05], { hoch: 350 }); schwing(k, t, 'triangle', [260, .05, 175], [.001, .5, .01, .12]); }],
  knall2:   [.22, 1, 0, (k, t) => { rausch(k, t, 'bandpass', 2300, .5, [.001, .6, .02, .16], { hoch: 450 }); schwing(k, t, 'triangle', [240, .04, 190], [.001, .4, 0, .09]); }],
  klatsch:  [.2, 1, .2, (k, t) => { for (const [z, v] of [[0, .4], [.012, .4], [.026, .6]]) rausch(k, t + z, 'bandpass', 1450, 1.1, [.001, v, 0, z > .02 ? .14 : .015], { hoch: 600 }); }],
  toms:     [.32, 1, -.2, (k, t) => { schwing(k, t, 'sine', [240, .06, 150, .2, 108], [.002, .8, .02, .24]); rausch(k, t, 'bandpass', 900, .8, [.001, .2, 0, .05]); }],
  pfiff:    [.45, 1, .5, (k, t) => { schwing(k, t, 'square', [2250, .05, 2480], [.012, .35, .28, .08], { zitter: [38, 90], filter: ['bandpass', 2500, 2] }); rausch(k, t, 'bandpass', 2600, 4, [.01, .25, .28, .08]); }],
  trillerpfeife: [.72, 1, -.5, (k, t) => { for (const [z, d] of [[0, .12], [.2, .38]]) { schwing(k, t + z, 'square', [2050, .04, 2310], [.01, .35, d, .06], { zitter: [44, 120], filter: ['bandpass', 2300, 2] }); rausch(k, t + z, 'bandpass', 2400, 4, [.01, .25, d, .06]); } }],
  becken:   [1.3, 1, -.3, (k, t) => { rausch(k, t, 'highpass', 5200, .6, [.001, .5, .02, 1.1]); rausch(k, t, 'bandpass', 3300, .7, [.001, .3, 0, .5]); }],
  topf:     [.32, 1, .45, (k, t) => { metall(k, t, 540, [1, 2.31, 3.77, 5.2], .27, .5); rausch(k, t, 'bandpass', 2700, 1, [.001, .3, 0, .02]); }],
  deckel:   [1.1, 1, -.4, (k, t) => { metall(k, t, 610, [1, 1.61, 2.83, 4.17, 6.1], .95, .35); rausch(k, t, 'highpass', 4200, .7, [.001, .35, 0, .5]); }],
  konfetti: [.8, 1, .3, (k, t) => { rausch(k, t, 'lowpass', [6000, .05, 900], .8, [.001, .9, 0, .08]); schwing(k, t, 'sine', [420, .06, 110], [.001, .6, 0, .1]); for (let i = 0; i < 12; i++) rausch(k, t + .08 + k.r() * .6, 'bandpass', 4000 + k.r() * 4500, 3, [.002, .22, 0, .03]); }],
  hast:     [.045, 1, .25, (k, t) => { rausch(k, t, 'highpass', 6200, .8, [.001, .35, 0, .03]); schwing(k, t, 'triangle', 1900, [.001, .14, 0, .02]); }],
};
/* Pegel je Stück, damit Seltenes auffällt und Dauerndes nicht nervt */
const SCHLAGPEGEL = { kick: .34, bumms: .4, besen: .2, besen2: .16, hut: .08, rim: .16, holz: .14, tropf: .16, froesche: .2, quak: .2, klirr: .1, schalter: .2, trommel: .13, tipp: .13, pling: .1, glocke2: .1, stempel: .4, ratsch: .15, seufzer: .13, tick: .3, kuckuck: .15, aufzug: .15, shaker: .09, kuhglocke: .12, muh: .16, waesche: .3, klonk: .13, blasen: .15, knall: .24, knall2: .18, klatsch: .16, toms: .3, pfiff: .09, trillerpfeife: .09, becken: .11, topf: .15, deckel: .12, konfetti: .16, hast: .12 };

/* ───────── Der Sequenzer: spielt ein Stück in Schleife ───────── */
export class Kapelle {
  /* probe(name) liefert einen fertig gebackenen Schlag als AudioBuffer oder null (dann wird er live gebaut) */
  constructor(ctx, ziel, id, probe = () => null) {
    const L = baueLied(id), l = L.lied; Object.assign(this, { ctx, id, L, l, probe, s: 0, t: 0, versatz: 0, eil: false, eilZiel: false, stumm: false, aus: 0, lfos: {}, quellen: [] });
    this.bus = ctx.createGain(); this.bus.gain.value = 0; this.bus.connect(ziel);
    if (l.echo) {
      const d = ctx.createDelay(1.5), z = ctx.createGain(), f = ctx.createBiquadFilter(), h = ctx.createBiquadFilter(); this.echo = ctx.createGain();
      d.delayTime.value = Math.min(1.4, l.echo.schlaege * 60 / l.bpm); z.gain.value = l.echo.zurueck; f.type = 'lowpass'; f.frequency.value = l.echo.ton; h.type = 'highpass'; h.frequency.value = 220;
      this.echo.connect(d); d.connect(f); f.connect(h); h.connect(z); z.connect(d); h.connect(this.bus); this.verzug = d;
    }
    this.kanaele = L.namen.map(n => this.kanal(l.spuren[n].pan || 0, l.spuren[n].echo || 0));
    this.schlaege = {}; for (const p of L.schlaege) this.schlaege[p] = SCHLAG[p][2];
    this.orte = new Map(); this.eilKanal = this.kanal(-.2, 0);
    if (l.leiern) { this.leier = ctx.createGain(); this.leier.gain.value = 1; for (const [f, c] of [[.47, 13], [3.9, 3]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; g.gain.value = c; o.connect(g); g.connect(this.leier); o.start(); this.quellen.push(o); } }
  }
  kanal(pan, echo) {
    const c = this.ctx, g = c.createGain(); let e = g; if (pan && c.createStereoPanner) { e = c.createStereoPanner(); e.pan.value = pan; g.connect(e); } e.connect(this.bus);
    if (echo && this.echo) { const x = c.createGain(); x.gain.value = echo; g.connect(x); x.connect(this.echo); }
    return { ctx: c, aus: g, r: Math.random };
  }
  lfo(f) { if (!this.lfos[f]) { const o = this.lfos[f] = this.ctx.createOscillator(); o.frequency.value = f; o.start(); this.quellen.push(o); } return this.lfos[f]; }
  start(t, ein = .3) { this.t = t; this.bus.gain.setValueAtTime(0, t); this.bus.gain.linearRampToValueAtTime(1, t + ein); return this; }
  eile(ja) { this.eilZiel = !!ja; }
  /* Alles bis zum Zeitpunkt 'bis' einreihen. Wurde der Takt verschlafen (Tab gedrosselt), geht es ab jetzt weiter, nichts wird nachgeholt. */
  plane(bis) {
    if (this.aus) return; const jetzt = this.ctx.currentTime; if (this.t < jetzt - .03) this.t = jetzt + .06;
    while (this.t < bis) this.schritt();
  }
  schritt() {
    const { L, l } = this, s = this.s, t = this.t;
    if (s % 4 === 0 && this.eil !== this.eilZiel) { this.eil = this.eilZiel; if (this.verzug) this.verzug.delayTime.setTargetAtTime(Math.min(1.4, l.echo.schlaege * 60 / l.bpm / (this.eil ? 1.24 : 1)), t, .2); }
    if (s % L.S === 0) this.versatz = this.eil ? 1 : 0;
    const welle = l.leiern ? 1 + l.leiern * Math.sin(s / (L.S * 4) * 2 * Math.PI) : 1;
    const dt = 15 / l.bpm / (this.eil ? 1.24 * Math.max(.95, L.tempo[s]) : L.tempo[s]) * welle;
    if (!this.stumm) {
      for (const e of L.plan[s]) {
        const z = t + e.o * dt; if (e.p) { this.schlag(e.p, z, e.v); continue; }
        const n = L.namen[e.s], sp = l.spuren[n], st = STIMMEN[sp.st], d = e.d * dt * (sp.kurz || .92);
        e.m.forEach((m, i) => stimme(this.kanaele[e.s], sp.st, z, m + this.versatz, d, sp.v * e.v * (i && sp.satz ? sp.satzV : 1), e.von && !i ? e.von + this.versatz : 0, st.vib ? this.lfo(st.vib[0]) : null, this.leier));
      }
      if (this.eil && s % 2 === 0) { this.schlag('hast', t, s % 4 ? .55 : 1); stimme(this.eilKanal, 'eilpuls', t, 48 + (L.akkorde[s].grund + this.versatz) % 12, dt * 1.2, s % 4 ? .07 : .11); }
    }
    this.t += dt; this.s = (s + 1) % L.plan.length;
  }
  schlag(name, t, v) {
    const pan = this.schlaege[name], k = this.orte.get(pan) || this.orte.set(pan, this.kanal(pan, 0)).get(pan), b = this.probe('s:' + name), g = this.ctx.createGain(); g.gain.value = v * SCHLAGPEGEL[name] * (this.l.schlagV || 1) * SCHLAG[name][1]; g.connect(k.aus);
    if (b) { const q = this.ctx.createBufferSource(); q.buffer = b; q.playbackRate.value = 1 + (Math.random() - .5) * .04; q.connect(g); q.start(t); loesen(q, [g]); return; }
    SCHLAG[name][3]({ ctx: this.ctx, aus: g, r: Math.random }, t); const q = this.ctx.createConstantSource ? this.ctx.createConstantSource() : this.ctx.createOscillator(); q.start(t); q.stop(t + SCHLAG[name][0] + .1); loesen(q, [g]);
  }
  ende(t, dauer) { if (this.aus) return; const g = this.bus.gain; if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t); else { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); } g.setTargetAtTime(0, t, dauer / 4); this.aus = t + dauer * 1.6; }
  /* true, wenn ausgeklungen und abgeräumt */
  fort() { if (!this.aus || this.ctx.currentTime < this.aus) return false; for (const q of this.quellen) try { q.stop(); q.disconnect(); } catch {} this.bus.disconnect(); if (this.echo) this.echo.disconnect(); return true; }
}
