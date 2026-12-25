/* Gemeinsame Festlegungen. Alle Module lesen von hier, niemand erfindet eigene Zahlen. */

export const PROTO = 2;                 // Netzprotokoll: erhöhen, sobald sich das Format ändert
export const TPS = 60;                  // Simulationsschritte pro Sekunde
export const DT = 1 / TPS;
export const sek = s => Math.round(s * TPS);

export const MAX_SPIELER = 8;           // Menschen und Computer zusammen
export const REISE_MAX = 4;             // so viele gehen zusammen auf die Reise
export const MAX_PLAETZE = 4;           // so viele dürfen an EINEM Gerät spielen (Tastatur, Gamepads, Finger)

/* Innenmaß der Arena in Feldern. Der Rand (1 Feld breit) kommt nur im Bild dazu; auf ihm laufen die Geister. */
export const ARENEN = { klein: { w: 13, h: 9 }, gross: { w: 17, h: 11 } };
export const arenaFuer = (n, wahl = 'auto') => ARENEN[wahl] || (n <= 4 ? ARENEN.klein : ARENEN.gross);

/* Richtungen: 0 steht, 1 hoch, 2 rechts, 3 runter, 4 links */
export const RX = [0, 0, 1, 0, -1], RY = [0, -1, 0, 1, 0];
export const gegen = r => (r ? ((r + 1) % 4) + 1 : 0);

export const FELD = { LEER: 0, FEST: 1, WEICH: 2 };
/* Besondere Böden der Welt-Eigenheiten. STROM + Richtung ergibt 1..4. */
export const BODEN = { NORMAL: 0, STROM: 0, STROM_HOCH: 1, STROM_RECHTS: 2, STROM_RUNTER: 3, STROM_LINKS: 4, EIS: 5, ROHR: 6 };

/* Dinge, die unter weichen Blöcken liegen. Reihenfolge = Kennzahl im Netz, nicht umsortieren. */
export const DINGE = [
  { id: 'bombe',     name: 'Noch eine',      text: 'Eine Bombe mehr gleichzeitig.',                        gewicht: 24, max: 8 },
  { id: 'weite',     name: 'Mehr Wumms',     text: 'Die Explosion reicht ein Feld weiter.',                gewicht: 24, max: 10 },
  { id: 'tempo',     name: 'Flinke Socken',  text: 'Du läufst schneller.',                                 gewicht: 18, max: 8 },
  { id: 'stiefel',   name: 'Gummistiefel',   text: 'Lauf gegen eine Bombe, und sie rollt los.',            gewicht: 9,  max: 1 },
  { id: 'schleuder', name: 'Suppenkelle',    text: 'Aktion: Bombe vor dir oder unter dir drei Felder weit werfen.', gewicht: 8, max: 1 },
  { id: 'stachel',   name: 'Kaktus',         text: 'Deine Explosionen gehen durch weiche Blöcke hindurch.', gewicht: 4, max: 1 },
  { id: 'fern',      name: 'Klingelknopf',   text: 'Aktion: Deine Bomben gehen hoch, wann du willst.',     gewicht: 4,  max: 1 },
  { id: 'schild',    name: 'Topfdeckel',     text: 'Fängt eine Explosion ab.',                             gewicht: 5,  max: 1 },
  { id: 'super',     name: 'Vollfett',       text: 'Volle Reichweite auf einen Schlag.',                   gewicht: 2,  max: 1 },
  { id: 'pech',      name: 'Pechvogel',      text: 'Gibt dir acht Sekunden lang ein Leiden. Ansteckend.',  gewicht: 7,  max: 0 },
  { id: 'brief',     name: 'Verlorener Brief', text: 'Nur auf der Reise: einsammeln. Brennt nicht.',        gewicht: 0,  max: 0 },
  { id: 'porto',     name: 'Porto',          text: 'Nur auf der Reise: ein Neuanfang mehr für alle.',      gewicht: 0,  max: 0 },
];
export const DING = Object.fromEntries(DINGE.map((d, i) => [d.id, i]));

/* Leiden vom Pechvogel. Reihenfolge = Kennzahl (0 = gesund). */
export const LEIDEN = [
  null,
  { id: 'lahm',    name: 'Bleifüße' },
  { id: 'blitz',   name: 'Hummeln im Hintern' },
  { id: 'schiss',  name: 'Bombendurchfall' },
  { id: 'dreh',    name: 'Linksrum ist rechts' },
  { id: 'mickrig', name: 'Rohrkrepierer' },
  { id: 'sperre',  name: 'Ladehemmung' },
];

export const REGELWERK = {
  zuender: sek(2.6),        // Zeit bis zur Explosion
  flamme: sek(0.5),         // so lange brennt es
  kette: 4,                 // Schritte Verzögerung, wenn eine Bombe die nächste zündet
  bombenAnfang: 1, weiteAnfang: 2, tempoAnfang: 0,
  tempoGrund: 3.7, tempoStufe: 0.42, tempoLahm: 1.9, tempoBlitz: 8.5,   // Felder pro Sekunde
  rollen: 7.5,              // Tempo einer getretenen Bombe
  wurfWeite: 3, wurfDauer: sek(0.45),
  leiden: sek(8), schutz: sek(1.6),
  startDauer: sek(3),       // Countdown vor der Runde (Phase 'start')
  torschluss: sek(0.36),    // Abstand der fallenden Blöcke am Rundenende
  schatten: sek(0.9),       // Vorwarnung, bevor etwas von oben fällt
  geisterPause: sek(6),
};

/* Vom Gastgeber einstellbar */
export const CFG = {
  welt: 'zufall',           // Welt-Kennung, 'zufall' oder 'reihum'
  siege: 3,                 // Rundensiege bis zum Gesamtsieg (1..9)
  zeit: 120,                // Sekunden bis zum Torschluss (60, 90, 120, 180)
  arena: 'auto',            // auto | klein | gross
  modus: 'alle',            // alle | teams (2 Teams) | menschen (alle Menschen gegen die Computer) | reise (Story, siehe reise/)
  etappe: 0,                // Reise: Nummer der Etappe, bei der es losgeht (0..31)
  begleiter: 0,             // Reise: so viele Computer kommen mit (0..3)
  siegel: '',               // Reise: Siegel des Gastgebers je Etappe ('0' offen, '1'..'3'), nur zur Anzeige bei den Gästen
  fuellen: 4,               // mit Computern auf so viele Figuren auffüllen (0 = keine)
  staerke: 1,               // Computer: 0 Schlafmütze, 1 Nachbar, 2 Nervensäge. Auf der Reise: 0 gemütlich, 1 normal, 2 happig
  dinge: 1,                 // 0 wenig, 1 normal, 2 viel
  eigenheiten: false,       // Eigenheit der jeweiligen Welt
  verrueckt: 0,             // verrückte Runden: 0 nie, 1 manchmal (jede dritte), 2 immer
  geister: false,           // Ausgeschiedene spuken am Rand weiter
};
export const STUFEN = {     // die drei großen Knöpfe im Raum
  klassisch: { eigenheiten: false, verrueckt: 0, geister: false },
  kurios:    { eigenheiten: true,  verrueckt: 0, geister: true },
  irrsinn:   { eigenheiten: true,  verrueckt: 2, geister: true },
};

/* Reise: was ein Wesen gerade tut (wesen[].tat). Ab 6 eigene Taten der Endgegner. */
export const TAT = { NORMAL: 0, HOLTAUS: 1, ANGRIFF: 2, BETAEUBT: 3, KOMMT: 4, STIRBT: 5 };

/* Verrückte Runden */
export const REGELN = [
  { id: 'nebel',     name: 'Nebelsuppe',        text: 'Du siehst nur, was direkt um dich herum ist.' },
  { id: 'riesen',    name: 'Riesenwumms',       text: 'Alle Bomben haben volle Reichweite.' },
  { id: 'turbo',     name: 'Espresso-Runde',    text: 'Alle rennen, die Zünder sind kurz.' },
  { id: 'flummi',    name: 'Flummi-Runde',      text: 'Alle können treten, und Bomben prallen überall ab.' },
  { id: 'kartoffel', name: 'Heiße Kartoffel',   text: 'Eine tickt. Berühr jemanden, dann hat er sie.' },
  { id: 'spiegel',   name: 'Spiegelwelt',       text: 'Rechts ist links, oben ist unten.' },
  { id: 'beine',     name: 'Bomben mit Beinen', text: 'Bomben bleiben nicht liegen. Sie gehen spazieren.' },
  { id: 'regen',     name: 'Sperrmüll',         text: 'Es regnet Blöcke, und in jedem steckt etwas.' },
];

/* Acht Spielerfarben, auch bei Farbfehlsichtigkeit unterscheidbar durch Zeichen + Hut */
export const FARBEN = [
  { id: 'tomate',   name: 'Tomate',   hell: '#FF7A66', voll: '#E8382D', dunkel: '#8E1712', zeichen: '●' },
  { id: 'tinte',    name: 'Tinte',    hell: '#7FA8FF', voll: '#2F62E8', dunkel: '#17308A', zeichen: '■' },
  { id: 'senf',     name: 'Senf',     hell: '#FFE27A', voll: '#F5B80F', dunkel: '#8A5F00', zeichen: '▲' },
  { id: 'minze',    name: 'Minze',    hell: '#7FF0C4', voll: '#12B886', dunkel: '#066046', zeichen: '◆' },
  { id: 'pflaume',  name: 'Pflaume',  hell: '#D29BFF', voll: '#9240E0', dunkel: '#4B1585', zeichen: '★' },
  { id: 'rosa',     name: 'Kaugummi', hell: '#FFB0DA', voll: '#F2559F', dunkel: '#8F1D59', zeichen: '♥' },
  { id: 'kreide',   name: 'Kreide',   hell: '#FFFFFF', voll: '#DDE3EE', dunkel: '#6B7488', zeichen: '✚' },
  { id: 'kohle',    name: 'Kohle',    hell: '#7C8196', voll: '#3A3F55', dunkel: '#151827', zeichen: '⬢' },
];

/* Hüte: Kennung = Index */
export const HUETE = ['keiner', 'melone', 'pudel', 'krone', 'kochtopf', 'propeller', 'blumentopf', 'zylinder', 'badekappe', 'wikinger', 'party', 'fernsehantenne'];
export const HUTNAMEN = ['Ohne', 'Melone', 'Pudelmütze', 'Krone', 'Kochtopf', 'Propeller', 'Blumentopf', 'Zylinder', 'Badekappe', 'Wikinger', 'Partyhut', 'Antenne'];

/* Kurze Sprüche, die alle im Spiel schicken können. Index geht übers Netz. */
export const SPRUECHE = ['Hihi', 'Mist!', 'Rumms!', 'Angsthase', 'Frieden?', 'Autsch', 'Na warte', 'Danke!'];
export const TEAMS = [{ name: 'Team Senf', farbe: '#F5B80F' }, { name: 'Team Ketchup', farbe: '#E8382D' }];

export const BOTNAMEN = ['Herr Knister', 'Frau Doktor Bumm', 'Onkel Zunder', 'Kerstin', 'Der Praktikant', 'Opa Rakete', 'Uschi', 'Graf Funk', 'Lunte', 'Zwiebel-Toni', 'Tante Peng', 'Kevin'];

export const klemme = (v, a, b) => (v < a ? a : v > b ? b : v);
export const misch = (a, b, u) => a + (b - a) * u;
/* Zufall mit Saat: gleiche Saat, gleiche Folge */
export function wuerfel(saat) { let a = saat >>> 0; const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.zahl = n => (f() * n) | 0; f.aus = l => l[(f() * l.length) | 0]; f.misch = l => { for (let i = l.length - 1; i > 0; i--) { const j = (f() * (i + 1)) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; }; return f; }
