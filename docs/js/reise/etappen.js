/* Die Reise: acht Kapitel, je drei Etappen und ein Endgegner. Inhalt steht in kapitel/<welt>.js, hier nur die Reihenfolge. */
import teich from './kapitel/teich.js';
import schrebergarten from './kapitel/schrebergarten.js';
import freibad from './kapitel/freibad.js';
import wohnzimmer from './kapitel/wohnzimmer.js';
import waschsalon from './kapitel/waschsalon.js';
import kuehlschrank from './kapitel/kuehlschrank.js';
import finanzamt from './kapitel/finanzamt.js';
import mond from './kapitel/mond.js';

export const KAPITEL = [teich, schrebergarten, freibad, wohnzimmer, waschsalon, kuehlschrank, finanzamt, mond];
export const JE_KAPITEL = 4;                                // drei Etappen und der Endgegner
/* nr 0..31, kapitel 0..7, stufe 0..3 (3 = Endgegner) */
export const ETAPPEN = KAPITEL.flatMap((k, i) => k.etappen.map((e, s) => ({ dicht: 0.55, zeit: 0, eigenheit: false, regel: null, viecher: [0, 0, 0], ...e, nr: i * JE_KAPITEL + s, kapitel: i, stufe: s, welt: k.welt })));
export const etappe = nr => ETAPPEN[Math.max(0, Math.min(ETAPPEN.length - 1, nr | 0))];

/* Was auf dem Schild steht, solange die Etappe läuft */
export const ZIELE = {
  putz:    { name: 'Aufräumen',   text: 'Alle Viecher wegpusten.' },
  briefe:  { name: 'Briefe',      text: 'Alle Briefe finden. Sie stecken unter weichen Blöcken und brennen nicht.' },
  ausgang: { name: 'Ausgang',     text: 'Den Briefkasten freisprengen, dann alle hinein.' },
  halte:   { name: 'Durchhalten', text: 'Überleben, bis die Zeit um ist.' },
  boss:    { name: 'Endgegner',   text: 'Der Schnipsel muss her.' },
};

export const PROLOG = {
  titel: 'Unzustellbar',
  text: 'Jemand hat einen Brief an alle acht Welten geschickt, frankiert mit einer Knallerbse. Unterwegs ist er geplatzt. Acht Schnipsel, acht Finder, und keiner rückt seinen heraus. Das Postamt sucht Freiwillige mit eigenem Sprengstoff.',
};
export const EPILOG = {
  titel: 'Zugestellt',
  brief: ['Liebe alle,', 'am Samstag', 'wird gefeiert,', 'und zwar laut.', 'Bringt Kuchen mit,', 'aber bitte frischen.', 'Quittungen braucht niemand.', 'Eure Oma'],
  text: 'P.S.: Ich war nur kurz einkaufen. Wer hat mein Wohnzimmer so zugerichtet?',
};
