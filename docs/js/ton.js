/* Ton von Tohuwabumm: Geräusche, Mischpult und Musiksteuerung. Alles entsteht im Browser, es gibt keine Klangdateien.
   Geräusche werden einmal im Hintergrund gebacken (OfflineAudioContext) und dann nur noch abgespielt; das kostet im Bildtakt fast nichts.
   Ist ein Klang noch nicht fertig, baut ihn derselbe Bauplan live. */
import { TPS, DINGE, LEIDEN } from './konfig.js';
import { LIEDER, SCHLAG, Kapelle, baueLied, schwing, rausch, quassel, blasen } from './lieder.js';

const mitte = (a, b, u) => a + (b - a) * u;
const metall = (k, t, f, reihe, h, v) => reihe.forEach((r, i) => schwing(k, t, 'sine', f * r, [.001, v / (1 + i * .5), 0, h / (1 + i * .35)]));
const troete = (k, t, f, d, v, o = {}) => { schwing(k, t, 'sawtooth', f, [.018, v, d, .06], { filter: ['lowpass', [700, .05, 2600, .3, 1500], 2.5], ...o }); schwing(k, t, 'square', f, [.018, v * .5, d, .06], { cent: 11, filter: ['lowpass', 1500, 1] }); };
const plopp = (k, t, f, v = .6) => schwing(k, t, 'sine', [f, .05, f * 2.4], [.003, v, .005, .06]);

/* ───────── Geräusche für alle Welten: [Dauer, Pegel, Bauplan, Varianten] ───────── */
const KLAENGE = {
  klick:    [.09, .478, (k, t) => { schwing(k, t, 'sine', [620, .03, 880], [.002, .6, 0, .05]); rausch(k, t, 'bandpass', 2600, 1.5, [.001, .2, 0, .012]); }],
  zaehl:    [.3, .392, (k, t) => { schwing(k, t, 'triangle', [392, .02, 415], [.003, .7, .05, .16]); schwing(k, t, 'sine', 830, [.002, .3, .02, .1]); rausch(k, t, 'bandpass', 1500, 1.2, [.001, .4, 0, .03]); }],
  los:      [.95, .348, (k, t) => { troete(k, t, [311, .06, 466], .1, .5); troete(k, t + .19, [440, .07, 622, .4, 640], .42, .7, { zitter: [7, 35] }); schwing(k, t + .19, 'sine', [160, .08, 55], [.002, .7, .02, .22]); }],
  ding:     [.34, .391, (k, t) => { plopp(k, t, 390, .5); schwing(k, t + .055, 'triangle', 988, [.003, .5, .03, .2]); schwing(k, t + .055, 'sine', 1976, [.002, .15, 0, .12]); }],
  ding_bombe:     [.42, .569, (k, t) => { plopp(k, t, 330, .6); plopp(k, t + .1, 440, .6); rausch(k, t + .2, 'highpass', 4200, .7, [.01, .22, .06, .1]); }],
  ding_weite:     [.5, .345, (k, t) => { schwing(k, t, 'sawtooth', [150, .26, 620], [.02, .5, .2, .1], { filter: ['lowpass', [500, .26, 3200], 3] }); schwing(k, t + .27, 'sine', [190, .1, 70], [.002, .8, .01, .16]); }],
  ding_tempo:     [.42, .657, (k, t) => { for (let i = 0; i < 5; i++) { const z = t + .055 * i; schwing(k, z, 'triangle', [500 * 1.16 ** i, .03, 620 * 1.16 ** i], [.003, .5, .01, .06]); rausch(k, z, 'highpass', 5000, .7, [.001, .1, 0, .02]); } }],
  ding_stiefel:   [.45, 1.97, (k, t) => { schwing(k, t, 'square', [300, .07, 210], [.004, .3, .03, .07], { filter: ['bandpass', [700, .07, 1500], 4] }); schwing(k, t + .15, 'square', [260, .08, 420], [.004, .35, .04, .1], { filter: ['bandpass', [900, .1, 2100], 4] }); rausch(k, t, 'lowpass', 900, 1, [.002, .3, 0, .05]); }],
  ding_schleuder: [.6, .317, (k, t) => { metall(k, t, 760, [1, 2.42, 4.1], .4, .5); schwing(k, t + .07, 'sine', [400, .2, 1500], [.02, .3, .1, .14]); }],
  ding_stachel:   [.42, .802, (k, t) => { for (let i = 0; i < 4; i++) schwing(k, t + i * .05, 'square', [1900 - i * 210, .02, 2500 - i * 210], [.001, .25, 0, .045]); quassel(k, t + .2, [[0, 420, 700, .12, 1000, 2400]], .7); }],
  ding_fern:      [.55, .398, (k, t) => { for (let i = 0; i < 8; i++) metall(k, t + i * .038, 1720, [1, 1.51], .1, .4); metall(k, t + .31, 1720, [1, 1.51, 2.6], .24, .4); }],
  ding_schild:    [.8, .244, (k, t) => { metall(k, t, 410, [1, 2.19, 3.4, 4.9], .7, .6); rausch(k, t, 'bandpass', 2400, 1, [.001, .3, 0, .03]); }],
  ding_super:     [.95, .378, (k, t) => { [349, 440, 523, 659, 880].forEach((f, i) => troete(k, t + i * .075, f, i === 4 ? .28 : .02, .42)); schwing(k, t + .3, 'sine', [220, .3, 52], [.004, .7, .05, .3]); }],
  ding_pech:      [.75, 1.30, (k, t) => { [370, 349, 330, 262].forEach((f, i) => schwing(k, t + i * .11, 'sawtooth', [f, .1, f * (i === 3 ? .62 : .94)], [.01, .5, i === 3 ? .15 : .05, .07], { filter: ['bandpass', [500 + i * 60, .12, 900], 3], zitter: [9, 40] })); }],
  ding_fremd:     [.14, .278, (k, t) => plopp(k, t, 520, .6)],
  dingweg:  [.24, .341, (k, t) => { rausch(k, t, 'bandpass', [2200, .16, 500], 1.2, [.006, .6, .02, .14]); schwing(k, t, 'sine', [700, .14, 240], [.004, .3, 0, .13]); }],
  tod:      [.95, .533, (k, t) => { schwing(k, t, 'triangle', [1250, .5, 190], [.01, .6, .4, .1], { zitter: [11, 55] }); schwing(k, t, 'sine', [1260, .5, 195], [.01, .3, .4, .1]); quassel(k, t + .02, [[0, 480, 300, .16, 850, 1500]], .5); schwing(k, t + .6, 'sine', [130, .06, 58], [.002, .9, .02, .2]); plopp(k, t + .66, 240, .5); }],
  tod_fremd:[.6, .394, (k, t) => { schwing(k, t, 'triangle', [980, .3, 230], [.008, .6, .2, .1], { zitter: [13, 60] }); plopp(k, t + .36, 260, .7); rausch(k, t + .36, 'lowpass', 700, 1, [.002, .4, 0, .08]); }],
  schild:   [.85, .35, (k, t) => { metall(k, t, 318, [1, 1.73, 2.61, 3.9, 5.3], .75, .7); rausch(k, t, 'bandpass', 1800, .8, [.001, .7, .005, .05]); schwing(k, t, 'sine', [210, .05, 120], [.001, .5, 0, .12]); }],
  tritt:    [.26, .439, (k, t) => { schwing(k, t, 'sine', [230, .05, 95], [.001, .8, .01, .1]); rausch(k, t, 'lowpass', 1100, 1, [.001, .5, 0, .04]); schwing(k, t + .035, 'square', [420, .1, 760], [.006, .22, .04, .08], { filter: ['bandpass', [900, .1, 2000], 5] }); }],
  wurf:     [.42, .254, (k, t) => { schwing(k, t, 'triangle', [340, .22, 1150, .12, 980], [.02, .6, .2, .14]); rausch(k, t, 'bandpass', [700, .25, 2600], 1.3, [.05, .35, .06, .2]); }],
  landet:   [.26, .458, (k, t) => { schwing(k, t, 'sine', [260, .04, 110], [.001, .8, .005, .09]); rausch(k, t, 'bandpass', 900, .9, [.001, .4, 0, .04]); schwing(k, t + .1, 'sine', [330, .04, 180], [.002, .35, 0, .08]); }],
  leiden:       [.8, 1.28, (k, t) => schwing(k, t, 'sawtooth', [220, .3, 300, .3, 180], [.03, .5, .4, .2], { zitter: [8, 160], filter: ['bandpass', 800, 2] })],
  leiden_lahm:  [.95, .252, (k, t) => { troete(k, t, [116, .3, 98], .24, .8); troete(k, t + .4, [98, .4, 65], .36, .9); }],
  leiden_blitz: [.6, 1.25, (k, t) => { schwing(k, t, 'sawtooth', [190, .5, 340], [.02, .5, .4, .08], { zitter: [31, 260], filter: ['bandpass', [900, .5, 2400], 2] }); for (let i = 0; i < 9; i++) schwing(k, t + i * .055, 'triangle', 880 * 1.07 ** i, [.002, .25, .005, .03]); }],
  leiden_schiss:[.8, .425, (k, t) => { for (const [z, f, d] of [[0, 92, .16], [.24, 118, .1], [.4, 78, .28]]) { schwing(k, t + z, 'sawtooth', [f, d, f * .7], [.008, .8, d, .05], { zitter: [27, 300], filter: ['lowpass', [900, d, 380], 3] }); rausch(k, t + z, 'bandpass', 520, 1, [.01, .3, d * .7, .06], { ruettel: [f * .4, .9] }); } }],
  leiden_dreh:  [.95, .311, (k, t) => { schwing(k, t, 'triangle', [420, .2, 840, .2, 420, .2, 840, .25, 360], [.03, .6, .7, .18]); schwing(k, t, 'triangle', [840, .2, 420, .2, 840, .2, 420, .25, 720], [.03, .35, .7, .18]); }],
  leiden_mickrig:[.75, 1.06, (k, t) => { schwing(k, t, 'square', [1500, .55, 300], [.02, .3, .45, .1], { zitter: [22, 190], filter: ['bandpass', [2300, .55, 700], 3] }); rausch(k, t, 'bandpass', [3600, .55, 900], 1.5, [.02, .3, .4, .15]); }],
  leiden_sperre:[.5, .503, (k, t) => { for (const [z, v] of [[0, .6], [.11, .9]]) { rausch(k, t + z, 'bandpass', 1900, 1.4, [.001, v, 0, .03]); metall(k, t + z, 560, [1, 2.7, 4.3], .09, v * .6); } schwing(k, t + .26, 'square', [105, .1, 98], [.004, .4, .08, .06], { filter: ['lowpass', 900, 1] }); }],
  faellt:   [.4, .465, (k, t) => { schwing(k, t, 'sine', [150, .05, 52], [.001, 1, .02, .2]); rausch(k, t, 'lowpass', [2400, .12, 300], .8, [.001, .7, .01, .14]); schwing(k, t, 'triangle', 236, [.001, .25, 0, .07]); }],
  faellt_weich: [.36, .42, (k, t) => { schwing(k, t, 'sine', [190, .06, 80], [.003, .7, .01, .12]); rausch(k, t, 'bandpass', [1500, .2, 500], .7, [.004, .6, .02, .2]); }],
  warnung:         [.5, 1.24, (k, t) => { for (const z of [0, .2]) schwing(k, t + z, 'square', 740, [.005, .3, .08, .05], { filter: ['bandpass', 1400, 1.5] }); }],
  warnung_welle:   [1.25, .567, (k, t) => { for (let i = 0; i < 12; i++) metall(k, t + i * .06, 1240, [1, 1.48, 2.36], .13, .4); metall(k, t + .74, 1240, [1, 1.48, 2.36], .45, .4); }],
  warnung_schleuder:[1.2, .673, (k, t) => { for (let i = 0; i < 3; i++) schwing(k, t + i * .24, 'square', 523 + i * 87, [.004, .28, .1, .04], { filter: ['bandpass', 1500, 1] }); schwing(k, t, 'sawtooth', [60, 1.05, 290], [.2, .5, .75, .2], { filter: ['lowpass', [250, 1, 1500], 2] }); }],
  warnung_dunkel:  [1.15, 2.88, (k, t) => { schwing(k, t, 'sawtooth', [74, .35, 118, .3, 92, .35, 168], [.08, .6, .8, .2], { zitter: [17, 120], filter: ['bandpass', [700, .5, 1700, .5, 1100], 6] }); rausch(k, t, 'bandpass', [900, .9, 2100], 3, [.1, .25, .7, .25], { ruettel: [[13, .9, 31], .9] }); }],
  welle:    [1.7, .488, (k, t) => { rausch(k, t, 'lowpass', [350, .5, 2600, .9, 320], .8, [.4, .9, .15, 1.1]); rausch(k, t + .15, 'highpass', 3800, .6, [.35, .22, .1, .9]); schwing(k, t, 'sine', [62, .5, 105, .8, 48], [.3, .6, .2, .8]); blasen(k, t + .6, 9, 300, 1100, .7, .25); }],
  schleuder:[1.6, .845, (k, t) => { rausch(k, t, 'lowpass', [380, .5, 900, .9, 260], 1.3, [.15, .9, .7, .7], { ruettel: [[7, .7, 19, .7, 6], 1] }); schwing(k, t, 'sawtooth', [78, .6, 215, .8, 62], [.2, .4, .6, .7], { filter: ['lowpass', 700, 1.5] }); for (let i = 0; i < 5; i++) metall(k, t + .1 + i * .22, 390 + 30 * (i % 2), [1, 2.4], .12, .25); }],
  dunkel_zu:[.8, .472, (k, t) => { schwing(k, t, 'sine', [120, .06, 46], [.001, 1, .03, .4]); rausch(k, t, 'lowpass', [1800, .1, 240], 1, [.001, .8, .02, .22]); rausch(k, t + .05, 'bandpass', 1500, 2, [.001, .5, 0, .025]); schwing(k, t + .12, 'sawtooth', [50, .5, 38], [.05, .3, .2, .3], { filter: ['lowpass', 300, 1] }); }],
  dunkel_auf:[.75, .364, (k, t) => { rausch(k, t, 'bandpass', [600, .07, 2400], 3, [.004, .6, .02, .06]); for (const [z, d] of [[.1, .03], [.17, .02], [.27, .3]]) schwing(k, t + z, 'square', 1480, [.002, .16, d, .08], { filter: ['bandpass', 3000, 2] }); metall(k, t + .27, 1864, [1, 2.76], .4, .4); }],
  sauger:   [.6, .473, (k, t) => { schwing(k, t, 'sawtooth', [150, .3, 310, .12, 190], [.04, .4, .36, .1], { filter: ['bandpass', [700, .3, 1600], 2] }); rausch(k, t, 'bandpass', [500, .32, 3400], 2.2, [.05, .7, .24, .04]); plopp(k, t + .38, 300, .7); }],
  saugerkaputt: [1.1, .807, (k, t) => { rausch(k, t, 'bandpass', 1700, 1, [.001, .7, .01, .06]); schwing(k, t + .03, 'sawtooth', [300, .25, 210, .6, 42], [.02, .5, .55, .25], { zitter: [21, 260], filter: ['bandpass', [1700, .8, 380], 2] }); metall(k, t + .1, 690, [1, 2.6, 4.1], .16, .4); metall(k, t + .42, 520, [1, 2.4], .2, .3); rausch(k, t + .8, 'bandpass', [1500, .2, 500], 1, [.02, .4, .02, .2]); }],
  gezupft:  [.5, .498, (k, t) => { rausch(k, t, 'bandpass', [600, .1, 2800], 2.5, [.02, .5, .06, .04]); schwing(k, t + .11, 'triangle', [1350, .03, 700, .12, 520], [.001, .7, .01, .14], { zitter: [34, 240] }); [640, 470, 330].forEach((f, i) => plopp(k, t + .2 + i * .07, f / 2, .5)); }],
  gezupft_leer: [.3, .394, (k, t) => { rausch(k, t, 'bandpass', [900, .12, 2300], 2.5, [.02, .5, .07, .05]); schwing(k, t + .14, 'square', [150, .06, 120], [.004, .4, .03, .06], { filter: ['lowpass', 800, 1] }); }],
  gewachsen:[.34, .472, (k, t) => { schwing(k, t, 'triangle', [180, .11, 520], [.01, .6, .05, .08], { filter: ['bandpass', [600, .12, 1700], 1.5] }); for (let i = 0; i < 8; i++) rausch(k, t + .05 + i * .018, 'bandpass', 2800 + k.r() * 3000, 1.4, [.002, .4, 0, .04]); plopp(k, t + .1, 210, .5); }],
  prallt:   [.3, .287, (k, t) => { schwing(k, t, 'triangle', [310, .03, 190, .1, 390, .1, 300], [.002, .8, .04, .16], { zitter: [24, 180] }); rausch(k, t, 'lowpass', 1500, 1, [.001, .4, 0, .03]); }],
  schubs:   [.24, .468, (k, t) => { rausch(k, t, 'bandpass', [900, .14, 2100], 1.6, [.02, .6, .04, .1]); schwing(k, t + .09, 'triangle', [700, .03, 560], [.002, .4, 0, .06]); }],
  huepft:   [.36, .168, (k, t) => { schwing(k, t, 'sine', [290, .08, 640, .16, 420], [.006, .8, .07, .18]); schwing(k, t, 'triangle', [145, .05, 90], [.002, .5, 0, .1]); }],
  verpufft: [.6, .468, (k, t) => { rausch(k, t, 'bandpass', [3200, .4, 600], 1.1, [.01, .7, .12, .3]); schwing(k, t, 'square', [620, .4, 130], [.02, .25, .24, .12], { zitter: [26, 200], filter: ['bandpass', [1500, .4, 600], 3] }); }],
  streut:   [.22, .3, (k, t) => { schwing(k, t, 'sine', [820, .06, 430], [.002, .6, .005, .07]); schwing(k, t + .08, 'triangle', [560, .03, 460], [.001, .35, 0, .06]); }],
  rohr:     [.6, .471, (k, t) => { rausch(k, t, 'lowpass', 900, 1, [.001, .7, 0, .05]); rausch(k, t + .02, 'bandpass', [420, .2, 2300, .2, 700], 3, [.05, .9, .2, .15]); schwing(k, t + .02, 'sine', [180, .2, 620, .2, 240], [.05, .3, .2, .14]); schwing(k, t + .45, 'sine', [320, .05, 130], [.002, .8, 0, .1]); }],
  spross:   [.42, .553, (k, t) => { for (let i = 0; i < 5; i++) schwing(k, t + i * .06, 'triangle', [260 + i * 70, .04, 420 + i * 95], [.008, .4, .01, .05], { filter: ['bandpass', 1100 + i * 200, 2] }); rausch(k, t, 'bandpass', [2500, .3, 5200], 1, [.08, .25, .1, .2], { ruettel: [24, .9] }); }],
  kartoffel:[.5, .363, (k, t) => { rausch(k, t, 'highpass', 3600, .7, [.004, .5, .05, .25]); quassel(k, t, [[0, 330, 560, .1, 900, 1700], [.13, 520, 300, .16, [1000, .16, 600], 1500]], .9); }],
  kartoffel_fremd: [.3, .193, (k, t) => { rausch(k, t, 'highpass', 3900, .7, [.004, .5, .02, .18]); plopp(k, t, 420, .4); }],
  geist:    [1.1, .245, (k, t) => { schwing(k, t, 'sine', [310, .4, 540, .55, 260], [.15, .6, .5, .4], { zitter: [5.5, 60] }); schwing(k, t, 'triangle', [465, .4, 810, .55, 390], [.2, .15, .4, .4], { zitter: [5, 60] }); rausch(k, t, 'bandpass', [700, .4, 1500, .5, 600], 4, [.2, .35, .3, .5]); }],
  torschluss:[1.3, .346, (k, t) => { for (const z of [0, .42]) { troete(k, t + z, [277, .05, 294], .26, .6); troete(k, t + z, [392, .05, 415], .26, .5); } troete(k, t + .84, [294, .3, 440], .3, .8, { zitter: [9, 45] }); }],
  bereit:   [.3, .346, (k, t) => { schwing(k, t, 'triangle', 660, [.003, .5, .02, .08]); schwing(k, t + .08, 'triangle', 990, [.003, .5, .03, .14]); }],
  gewonnen: [1.5, .293, (k, t) => { [[0, 392, .05], [.12, 494, .05], [.24, 587, .05], [.38, 784, .12], [.58, 698, .05], [.7, 784, .42]].forEach(([z, f, d]) => troete(k, t + z, f, d, .55, z > .6 ? { zitter: [6.5, 28] } : {})); troete(k, t + .7, 494, .42, .35); schwing(k, t + .7, 'sine', [170, .07, 60], [.002, .7, .02, .3]); rausch(k, t + .7, 'highpass', 5200, .6, [.002, .25, .02, .6]); }],
  verloren: [1.2, .598, (k, t) => { [[0, 392, .1], [.2, 370, .1], [.4, 349, .1], [.6, 294, .34]].forEach(([z, f, d], i) => schwing(k, t + z, 'sawtooth', i === 3 ? [f, .4, f * .86] : f, [.015, .5, d, .1], { filter: ['lowpass', [500, .08, 1500, .1, 600], 4], zitter: [6, i === 3 ? 45 : 8] })); }],
  unentschieden: [1.15, .65, (k, t) => { quassel(k, t, [[0, 165, 208, .2, [500, .2, 700], 1100], [.3, 205, 160, .22, [700, .2, 450], 1050]], .9); plopp(k, t + .66, 300, .4); [[.72, 311], [.86, 294]].forEach(([z, f]) => schwing(k, t + z, 'triangle', f, [.004, .5, .03, .14])); }],
  sieger:   [2.3, .295, (k, t) => { for (let i = 0; i < 26; i++) rausch(k, t + i * .028, 'bandpass', 2000, .7, [.001, .1 + i * .012, 0, .05], { hoch: 400 }); [[.75, 523, .06], [.88, 659, .06], [1.01, 784, .06], [1.16, 1047, .6]].forEach(([z, f, d]) => { troete(k, t + z, f / 2, d, .5); troete(k, t + z, f * .749 / 2, d, .3); }); schwing(k, t + 1.16, 'sine', [180, .08, 52], [.002, .9, .05, .45]); rausch(k, t + 1.16, 'highpass', 4800, .6, [.002, .4, .02, .95]); }],
  tick:     [.05, .251, (k, t) => { schwing(k, t, 'triangle', [1500, .012, 1150], [.001, .6, 0, .03]); rausch(k, t, 'bandpass', 3000, 1.4, [.001, .3, 0, .012]); }],
};
/* Sprüche: Brabbelstimmen, Melodie der Silben passend zu SPRUECHE */
[ [[0, 330, 390, .08, 420, 2300], [.13, 370, 440, .08, 420, 2400], [.26, 400, 300, .12, 420, 2200]],                              // Hihi
  [[0, 280, 190, .26, [420, .1, 480], [2100, .2, 1500]], [.28, 0, 0, 0, 0, 0]],                                                     // Mist!
  [[0, 210, 150, .24, [420, .2, 330], 900]],                                                                                        // Rumms!
  [[0, 260, 300, .13, 760, 1250], [.17, 300, 280, .08, 500, 1500], [.28, 330, 210, .2, 780, 1300]],                                 // Angsthase
  [[0, 230, 240, .15, 400, 2100], [.2, 260, 400, .2, 460, 1700]],                                                                   // Frieden?
  [[0, 400, 250, .3, [800, .25, 420], [1300, .25, 900]]],                                                                           // Autsch
  [[0, 180, 200, .14, 760, 1250], [.18, 200, 150, .13, 760, 1200], [.35, 190, 130, .2, 520, 1500]],                                 // Na warte
  [[0, 300, 350, .14, 760, 1300], [.18, 360, 270, .18, 480, 1800]],                                                                 // Danke!
].forEach((s, i) => { const l = s.filter(x => x[3]); KLAENGE['spruch' + i] = [Math.max(...l.map(x => x[0] + x[3])) + .12, [.43, .61, .36, .88, 1.03, .60, .91, .91][i], (k, t) => { quassel(k, t, l, .9); if (i === 2) { schwing(k, t, 'sine', [140, .06, 60], [.002, .8, .02, .2]); rausch(k, t + .2, 'highpass', 4500, .7, [.02, .2, .04, .1]); } if (i === 1 || i === 5) rausch(k, t + .26, 'highpass', 4200, .7, [.02, .22, .05, .06]); }]; });

/* ───────── Reise: Viecher, Endgegner, Post. Gebacken wird erst, wenn jemand auf Reisen geht. ─────────
   Zum Unterscheiden: Ankündigungen steigen und enden offen, Einschläge fallen und haben Bauch. Ein Treffer hat Bauch und geht nach oben,
   ein Abpraller ist blechern, dünn und geht nach unten. 'luecke' klingt bei allen Endgegnern gleich: jetzt tut es ihm weh. */
const glocke = (k, t, f, v, h) => { schwing(k, t, 'triangle', f, [.003, v, .02, h]); schwing(k, t, 'sine', f * 2, [.002, v * .35, 0, h * .7]); schwing(k, t, 'sine', f * 3.01, [.001, v * .12, 0, h * .35]); };
const stempel = (k, t, v = 1) => { rausch(k, t, 'lowpass', [2600, .04, 480], 1, [.001, .8 * v, .005, .07]); schwing(k, t, 'sine', [190, .05, 72], [.001, v, .02, .17]); schwing(k, t, 'triangle', 390, [.001, .22 * v, 0, .05]); };
const REISEKLANG = {
  viechneu: [.36, .376, (k, t) => { for (let i = 0; i < 4; i++) rausch(k, t + i * .032 + k.r() * .01, 'bandpass', 2400 + k.r() * 1500, 2, [.001, .5, 0, .022]); plopp(k, t + .14, 250, .6); schwing(k, t + .19, 'triangle', [820, .06, 1320, .05, 1080], [.006, .3, .03, .05]); }],
  viechtreffer: [.26, .391, (k, t) => { rausch(k, t, 'bandpass', 1700, 1, [.001, .7, .002, .04]); schwing(k, t, 'sine', [220, .04, 120], [.001, .5, 0, .07]); schwing(k, t + .02, 'triangle', [740, .05, 1280, .1, 610], [.004, .5, .07, .07], { zitter: [31, 90] }); }],
  viechtot: [.6, .501, (k, t) => { rausch(k, t, 'bandpass', [2100, .12, 500], .9, [.001, .8, .008, .12]); schwing(k, t, 'sine', [250, .05, 82], [.001, .8, .01, .12]); schwing(k, t + .05, 'triangle', [1380, .24, 300], [.004, .45, .14, .09], { zitter: [17, 90] }); plopp(k, t + .33, 270, .7); rausch(k, t + .36, 'highpass', 4600, .7, [.004, .2, .02, .14]); }],
  bossda: [1.75, .481, (k, t) => { quassel(k, t, [[0, 82, 100, .22, 520, 950], [.3, 100, 88, .2, 420, 1050], [.6, 90, 56, .8, [780, .7, 360], [1350, .7, 800]]], 2.2); schwing(k, t + .55, 'sine', [70, .8, 38], [.12, .45, .5, .35]); rausch(k, t + .58, 'lowpass', [600, .3, 1500, .6, 300], 1.2, [.1, .4, .4, .5], { ruettel: [[23, .9, 11], .9] }); }],
  holtaus: [.86, .766, (k, t) => { quassel(k, t, [[0, 104, 124, .12, 430, 900], [.17, 112, 236, .46, [430, .4, 1000], [900, .4, 1950]]], 1.1); schwing(k, t + .1, 'sawtooth', [66, .6, 290], [.35, .45, .22, .07], { filter: ['lowpass', [220, .6, 1700], 4] }); for (let i = 0; i < 9; i++) rausch(k, t + .7 * (i / 9) ** .6, 'bandpass', 1400 + i * 190, 2.5, [.001, .22 + i * .03, 0, .022]); }],
  angriff: [.56, .497, (k, t) => { rausch(k, t, 'bandpass', [600, .14, 3100, .24, 620], 1.3, [.06, .9, .07, .3]); schwing(k, t + .03, 'sawtooth', [330, .32, 96], [.02, .5, .14, .2], { filter: ['lowpass', [1900, .3, 500], 2] }); quassel(k, t + .02, [[0, 270, 128, .3, [980, .25, 420], [1700, .25, 1000]]], .6); }],
  aufprall: [.75, .370, (k, t) => { schwing(k, t, 'sine', [140, .09, 40], [.001, 1, .04, .36]); schwing(k, t, 'triangle', [250, .06, 90], [.001, .4, .01, .12]); rausch(k, t, 'lowpass', [2200, .25, 170], .8, [.001, .8, .02, .32]); for (let i = 0; i < 6; i++) rausch(k, t + .14 + k.r() * .4, 'bandpass', 900 + k.r() * 1500, 2.5, [.001, .28, 0, .03]); }],
  luecke: [1.15, .478, (k, t) => { plopp(k, t, 300, .5); schwing(k, t + .06, 'triangle', [520, .24, 660, .24, 500, .24, 620, .22, 440], [.04, .4, .7, .22], { zitter: [6, 45] }); for (let i = 0; i < 6; i++) schwing(k, t + .12 + i * .15, 'sine', [1560 + 230 * (i % 2), .035, 2150 + 230 * (i % 2)], [.004, .24, .01, .045]); }],
  bosstreffer: [.8, .442, (k, t) => { schwing(k, t, 'sine', [205, .07, 56], [.001, .72, .03, .2]); rausch(k, t, 'bandpass', 1350, .7, [.001, 1.3, .015, .11]); quassel(k, t + .03, [[0, 225, 112, .26, [800, .2, 380], [1500, .2, 1050]]], 1.5); glocke(k, t + .17, 523, .6, .2); glocke(k, t + .26, 784, .75, .36); }],
  abgeprallt: [.52, .717, (k, t) => { metall(k, t, 1180, [1, 2.76, 4.4], .22, .26); schwing(k, t, 'triangle', [640, .03, 520, .3, 470], [.002, .5, .12, .2], { zitter: [29, 230] }); quassel(k, t + .23, [[0, 350, 262, .22, [700, .16, 480], 1500]], 1.9); }],
  bosstot: [2.5, .316, (k, t) => { schwing(k, t, 'triangle', [900, 1.35, 92], [.02, .55, 1.1, .2], { zitter: [9, 130] }); rausch(k, t + .02, 'bandpass', [2700, 1.3, 520], 1.4, [.03, .5, 1.05, .2], { ruettel: [[27, 1.3, 9], .9] }); for (let i = 0; i < 5; i++) plopp(k, t + .16 + i * .23, 420 - i * 52, .35); schwing(k, t + 1.48, 'sine', [165, .1, 36], [.001, .95, .06, .55]); rausch(k, t + 1.48, 'lowpass', [3600, .4, 200], .7, [.001, 1.3, .03, .5]); [[1.72, 610], [1.9, 560], [2.03, 640], [2.12, 590]].forEach(([z, f], i) => metall(k, t + z, f, [1, 2.4, 4.1], .12, .34 - i * .06)); plopp(k, t + 2.28, 230, .5); }],
  zone: [.5, .404, (k, t) => { schwing(k, t, 'sine', [165, .06, 52], [.001, .9, .015, .17]); rausch(k, t, 'bandpass', [2700, .22, 620], .8, [.002, 1.15, .02, .22]); rausch(k, t + .03, 'highpass', 4300, .7, [.01, .2, .04, .24], { ruettel: [38, .8] }); }],
  zonetick: [.07, .435, (k, t) => { schwing(k, t, 'sine', [430, .015, 300], [.001, .6, 0, .045]); rausch(k, t, 'bandpass', 1150, 1.6, [.001, .4, 0, .015]); }],
  geschossweg: [.2, .568, (k, t) => { rausch(k, t, 'bandpass', [2500, .08, 800], 1.1, [.001, .7, .004, .07]); schwing(k, t, 'sine', [520, .06, 190], [.001, .4, 0, .07]); }],
  brief: [.62, .492, (k, t) => { rausch(k, t, 'bandpass', [2400, .08, 5400], 1, [.01, .4, .02, .08]); glocke(k, t + .05, 880, .6, .42); }],
  offen: [1.05, .534, (k, t) => { schwing(k, t, 'sawtooth', [88, .2, 176], [.02, .5, .14, .06], { zitter: [21, 260], filter: ['bandpass', [700, .2, 1900], 4] }); rausch(k, t + .25, 'lowpass', 1600, 1, [.001, .8, .002, .06]); metall(k, t + .25, 610, [1, 2.4, 3.9], .14, .5); glocke(k, t + .37, 587, .55, .2); glocke(k, t + .52, 880, .65, .4); }],
  marke: [.48, .766, (k, t) => { rausch(k, t, 'bandpass', [3300, .27, 1300], 1.2, [.02, .5, .18, .08], { ruettel: [25, 1] }); rausch(k, t + .3, 'lowpass', 1300, 1, [.001, .6, 0, .05]); schwing(k, t + .3, 'sine', [250, .03, 150], [.001, .6, 0, .08]); }],
  zurueck: [.78, .547, (k, t) => { schwing(k, t, 'triangle', [230, .24, 920], [.02, .55, .16, .08], { zitter: [13, 60] }); rausch(k, t, 'bandpass', [700, .24, 3400], 1.5, [.04, .3, .14, .08]); plopp(k, t + .25, 320, .6); glocke(k, t + .33, 659, .4, .14); glocke(k, t + .42, 988, .45, .28); }],
  porto: [.8, .500, (k, t) => { stempel(k, t); [[.17, 415], [.31, 349], [.45, 294]].forEach(([z, f], i) => schwing(k, t + z, 'sawtooth', [f, .1, f * .97], [.012, .5, i === 2 ? .12 : .06, .08], { filter: ['lowpass', [600, .05, 1700, .1, 700], 3] })); }],
  porto_rest: [.36, .294, (k, t) => { metall(k, t, 1480, [1, 1.51, 2.62], .3, .5); }],
  porto_leer: [.8, .717, (k, t) => { stempel(k, t, .6); schwing(k, t + .08, 'sawtooth', [139, .45, 88], [.03, .7, .36, .14], { zitter: [14, 90], filter: ['lowpass', [900, .4, 320], 3] }); }],
  ding_porto: [.62, .415, (k, t) => { plopp(k, t, 390, .5); [1180, 1480, 1770].forEach((f, i) => metall(k, t + .06 + i * .08, f, [1, 1.51, 2.62], i === 2 ? .34 : .1, .45)); }],
  schluck: [.62, .271, (k, t) => { schwing(k, t, 'sine', [560, .16, 130], [.012, .9, .1, .07]); blasen(k, t + .16, 4, 180, 420, .16, .6); quassel(k, t + .34, [[0, 150, 104, .2, [700, .15, 330], 1000]], .7); }],
  kuckuck: [.7, .419, (k, t) => { rausch(k, t, 'lowpass', 1500, 1, [.001, .5, 0, .04]); for (const [z, f] of [[.04, 784], [.33, 622]]) { schwing(k, t + z, 'triangle', [f * .96, .02, f], [.014, .6, .13, .14]); rausch(k, t + z, 'bandpass', f * 2, 3, [.01, .2, .08, .08]); } }],
  etappe_ja: [1.95, .395, (k, t) => { [[0, 587, .05], [.12, 740, .05], [.24, 494, .06], [.44, 880, .5]].forEach(([z, f, d], i) => { troete(k, t + z, i === 3 ? [f * .94, .06, f] : f, d, .5, i === 3 ? { zitter: [6, 26] } : {}); troete(k, t + z, f * .749, d, .28); }); schwing(k, t + .44, 'sine', [180, .08, 58], [.002, .4, .02, .28]); stempel(k, t + 1.16, 1.15); rausch(k, t + 1.2, 'highpass', 4800, .6, [.01, .22, .05, .5]); glocke(k, t + 1.34, 1175, .32, .4); }],
  etappe_nein: [1.8, .432, (k, t) => { [[0, 294, .06], [.15, 294, .05], [.29, 262, .16]].forEach(([z, f, d]) => troete(k, t + z, f, d, .5)); troete(k, t + .56, [220, .16, 208, .44, 131], .5, .6, { zitter: [5, 40] }); rausch(k, t + 1.1, 'bandpass', [3000, .3, 1300], 1.2, [.03, .4, .2, .1], { ruettel: [22, 1] }); stempel(k, t + 1.44, .8); }],
};

/* ───────── Weltklänge: Explosion (drei Spielarten), Bombe ablegen, weicher Block weg ─────────
   raum: [Nachhall in s, Helligkeit 0..1, Anteil]; tief: [Start, Ende, Dauer] des Bauchtritts; koerper: Filterfahrt des Rauschens */
const wumm = (k, t, [a, b, d], [f0, f1, rd, v], druck = 1) => {
  schwing(k, t, 'sine', [a, d * .18, b * 1.35, d * .82, b * .8], [.002, 1.05 * druck, .04, d * 1.7]); schwing(k, t, 'triangle', [a * 1.7, d * .3, b * 2], [.002, .42 * druck, .02, d * .8]);
  rausch(k, t, 'lowpass', [f0, rd * .7, f1], .7, [.002, v, .03, rd * 1.9]); rausch(k, t, 'bandpass', [f0 * .5, rd, f1 * 1.6], .8, [.002, v * .5, .02, rd * 1.1]);
};
const PECH = DINGE.findIndex(d => d.id === 'pech');
const WELTKLANG = {
  teich: { raum: [.8, .5, .3], dauer: 1.35, pegel: .52,          // Papierknall eines Knallfroschs, dann ein beleidigter Quaker
    bumm(k, t, n) { wumm(k, t, [165, 46, .42], [5200, 260, .4, .7]); rausch(k, t, 'highpass', 2600, .7, [.0008, .8, .004, .05]); const z = [0, .055, .1, .17, .21]; z.slice(0, 3 + n).forEach(x => rausch(k, t + .05 + x + k.r() * .02, 'bandpass', 2200 + k.r() * 2200, .8, [.001, .5, .002, .035])); quassel(k, t + .3 + n * .03, [[0, 150 + n * 22, 105, .17, [900, .15, 420], 1600]], .45); plopp(k, t + .5, 260 + 60 * n, .22); },
    bombe: [.3, .398, (k, t) => { quassel(k, t, [[0, 190, 250, .07, [450, .07, 1000], 1700]], 1); plopp(k, t + .07, 230, .5); rausch(k, t + .1, 'highpass', 5000, .7, [.02, .16, .04, .1]); }],
    weg: [.36, .518, (k, t) => { for (let i = 0; i < 9; i++) rausch(k, t + i * .024 + k.r() * .012, 'bandpass', 1500 + k.r() * 2600, 1.6, [.001, .5, 0, .03]); rausch(k, t, 'bandpass', 900, .7, [.004, .4, .02, .16]); }] },
  kuehlschrank: { raum: [.55, .75, .32], dauer: 1.4, pegel: .488,   // Glasplopp, Gärschwall, Blubbern und Splitter
    bumm(k, t, n) { plopp(k, t, 180, .9); wumm(k, t + .02, [150, 44, .4], [3000, 200, .42, .65]); rausch(k, t + .03, 'bandpass', [2600, .4, 600], .9, [.03, .45, .08, .35]); blasen(k, t + .14, 9 + n * 2, 240, 950, .75, .34); [2210, 3120, 4480].forEach((f, i) => metall(k, t + .04 + i * .05 + k.r() * .03, f * (1 + n * .06), [1, 1.61], .28, .16)); },
    bombe: [.34, .185, (k, t) => { metall(k, t, 1870, [1, 2.3], .22, .5); schwing(k, t, 'sine', [240, .05, 150], [.002, .5, 0, .08]); blasen(k, t + .09, 3, 420, 900, .16, .35); }],
    weg: [.3, .452, (k, t) => { rausch(k, t, 'bandpass', 2900, 1.2, [.001, .7, .002, .03]); schwing(k, t, 'square', [340, .05, 190], [.001, .25, 0, .05], { filter: ['bandpass', 1300, 2] }); rausch(k, t + .04, 'lowpass', [1400, .14, 400], 2.5, [.01, .6, .02, .13]); }] },
  finanzamt: { raum: [1.05, .4, .26], dauer: 1.3, pegel: .529,      // trockener Stempelknall, Papier flattert durchs Amt, die Klingel protestiert
    bumm(k, t, n) { wumm(k, t, [205, 54, .34], [3400, 300, .26, .8], 1.05); schwing(k, t, 'triangle', [420, .03, 300], [.001, .5, 0, .07]); rausch(k, t + .012, 'bandpass', 1150, 1.4, [.001, .7, .004, .04]); rausch(k, t + .12, 'bandpass', [3400, .6, 1900], .9, [.05, .34, .2, .45], { ruettel: [[34 + n * 5, .6, 15], 1] }); if (n !== 1) metall(k, t + .16, 2380 + n * 60, [1, 2.03], .4, .13); if (n === 1) { rausch(k, t + .24, 'lowpass', 1700, 1, [.001, .45, .003, .05]); schwing(k, t + .24, 'sine', [180, .04, 90], [.001, .4, 0, .1]); } },
    bombe: [.3, .522, (k, t) => { rausch(k, t, 'lowpass', 1300, 1, [.001, .7, .002, .05]); schwing(k, t, 'sine', [170, .04, 110], [.001, .6, 0, .08]); for (const z of [.09, .13]) { rausch(k, t + z, 'bandpass', 3300, 2, [.001, .5, 0, .015]); schwing(k, t + z, 'triangle', 1450, [.001, .3, 0, .03]); } }],
    weg: [.42, .279, (k, t) => { rausch(k, t, 'bandpass', [2100, .3, 3600], .9, [.01, .7, .08, .26], { ruettel: [[42, .35, 21], 1] }); schwing(k, t, 'sine', [190, .05, 105], [.002, .4, 0, .08]); }] },
  wohnzimmer: { raum: [.35, .3, .2], dauer: 1.3, pegel: .596,       // Kissenpuff, Sprungfeder, und der Kuckuck meldet sich
    bumm(k, t, n) { wumm(k, t, [150, 48, .4], [1700, 180, .4, .95]); rausch(k, t + .02, 'bandpass', [1300, .5, 3000], .6, [.05, .32, .1, .5]); if (n < 2) { const f = 760 - n * 70; for (const [z, h] of [[.24, f], [.46, f * .78]]) { schwing(k, t + z, 'triangle', [h * .95, .02, h], [.012, .4, .08, .1]); rausch(k, t + z, 'bandpass', h * 2, 3, [.01, .14, .05, .06]); } } else schwing(k, t + .16, 'triangle', [170, .1, 340, .5, 210], [.004, .42, .1, .5], { zitter: [19, 420], filter: ['bandpass', 1100, 1.2] }); },
    bombe: [.24, .664, (k, t) => { schwing(k, t, 'triangle', [520, .03, 400], [.001, .6, 0, .05]); schwing(k, t + .09, 'triangle', [610, .03, 480], [.001, .5, 0, .05]); rausch(k, t, 'lowpass', 900, 1, [.002, .4, 0, .05]); }],
    weg: [.4, .258, (k, t) => { rausch(k, t, 'lowpass', [1500, .2, 350], .8, [.012, .9, .03, .2]); rausch(k, t + .05, 'highpass', 3800, .6, [.06, .16, .06, .2]); }] },
  mond: { raum: [1.9, .22, .42], dauer: 2, pegel: .473,             // dumpfer Bumm ohne Luft, dann klatscht die Milch
    bumm(k, t, n) { wumm(k, t, [118, 36, .75], [900, 120, .6, .95], 1.15); rausch(k, t + .1, 'bandpass', [900, .1, 2600, .3, 900], .9, [.02, .5, .03, .28]); rausch(k, t + .17 + n * .02, 'highpass', 2600, .7, [.004, .24, .02, .16]); blasen(k, t + .3, 5 + n, 380, 1200, .5, .3); metall(k, t + .01, 335 + n * 22, [1, 2.32, 3.7], .35, .2); },
    bombe: [.4, .209, (k, t) => { metall(k, t, 392, [1, 2.32, 3.7], .24, .6); rausch(k, t, 'lowpass', 800, 1, [.002, .5, 0, .05]); schwing(k, t + .08, 'sine', [300, .06, 420, .08, 260], [.02, .35, .05, .12]); }],
    weg: [.42, .417, (k, t) => { rausch(k, t, 'lowpass', [1300, .15, 260], 1.2, [.002, .9, .01, .16]); for (let i = 0; i < 5; i++) schwing(k, t + .04 + i * .05 + k.r() * .02, 'triangle', [260 + k.r() * 200, .03, 190], [.001, .35, 0, .04]); }] },
  waschsalon: { raum: [1.1, .25, .3], dauer: 1.6, pegel: .538,      // Unterwasserwumms, dann knistert der Schaum
    bumm(k, t, n) { wumm(k, t, [138, 40, .5], [1500, 170, .5, .9], 1.05); blasen(k, t + .06, 8 + 2 * n, 170, 620, .6, .4); for (let i = 0; i < 26; i++) { const z = .16 + 1 * (i + k.r()) / 26; rausch(k, t + z, 'bandpass', 3200 + k.r() * 4200, 4, [.001, .4 * (1.25 - z), 0, .018]); } rausch(k, t + .12, 'highpass', 5200, .6, [.12, .1, .3, .6]); if (n === 2) metall(k, t + .2, 415, [1, 2.4, 3.9], .25, .25); },
    bombe: [.32, .212, (k, t) => { blasen(k, t, 3, 200, 420, .12, .7); schwing(k, t, 'sine', [210, .06, 120], [.003, .6, 0, .1]); rausch(k, t + .08, 'highpass', 5500, .7, [.02, .14, .04, .1]); }],
    weg: [.36, .393, (k, t) => { rausch(k, t, 'lowpass', [900, .16, 260], 1.8, [.006, 1, .02, .16]); rausch(k, t + .07, 'bandpass', [700, .1, 1500], 2, [.01, .45, .01, .1]); }] },
  freibad: { raum: [1.2, .8, .3], dauer: 1.65, pegel: .531,         // Klatsch, Fontäne, Tropfenregen
    bumm(k, t, n) { wumm(k, t, [178, 50, .4], [4200, 320, .42, .7]); rausch(k, t, 'bandpass', 1250, .7, [.001, .9, .008, .06]); rausch(k, t + .05, 'bandpass', [1400, .15, 3600, .6, 1500], .7, [.07, .55, .06, .75]); rausch(k, t + .1, 'highpass', 5200, .6, [.1, .2, .08, .7]); for (let i = 0; i < 9 + n * 2; i++) schwing(k, t + .45 + k.r() * .8, 'sine', [700 + k.r() * 900, .03, 1500 + k.r() * 900], [.002, .12, 0, .035]); if (n === 1) quassel(k, t + .55, [[0, 620, 420, .12, 1100, 2300]], .3); },
    bombe: [.5, .222, (k, t) => { schwing(k, t, 'triangle', [150, .04, 230, .36, 165], [.003, .7, .03, .38], { zitter: [16, 330] }); rausch(k, t, 'lowpass', 1200, 1, [.001, .5, 0, .04]); }],
    weg: [.32, .226, (k, t) => { rausch(k, t, 'bandpass', 1700, 1, [.001, .7, .003, .04]); metall(k, t + .02, 690, [1, 2.6, 4.1], .13, .4); rausch(k, t + .09, 'bandpass', 1300, 1.2, [.001, .5, .002, .05]); metall(k, t + .11, 600, [1, 2.5], .1, .3); }] },
  schrebergarten: { raum: [.6, .45, .22], dauer: 1.35, pegel: .551, // hohler Kürbis, viel Matsch, die Kerne prasseln
    bumm(k, t, n) { wumm(k, t, [172, 52, .4], [2700, 210, .36, .85]); schwing(k, t, 'triangle', [310, .06, 190], [.001, .6, .005, .12]); for (const [z, v] of [[.07, .8], [.2, .6], [.33 + n * .04, .45]]) rausch(k, t + z, 'lowpass', [520, .05, 1500 + n * 160, .09, 380], 7, [.012, v * .55, .02, .1]); for (let i = 0; i < 12; i++) rausch(k, t + .36 + k.r() * .6, 'bandpass', 1900 + k.r() * 1700, 3, [.001, .4, 0, .016]); },
    bombe: [.3, .254, (k, t) => { schwing(k, t, 'sine', [250, .04, 175], [.001, .8, .005, .12]); schwing(k, t, 'triangle', 520, [.001, .25, 0, .05]); rausch(k, t, 'bandpass', 700, 1, [.001, .4, 0, .04]); }],
    weg: [.42, .392, (k, t) => { for (let i = 0; i < 14; i++) rausch(k, t + i * .022 + k.r() * .02, 'bandpass', 2600 + k.r() * 3600, 1.4, [.002, .42, 0, .035]); rausch(k, t + .02, 'bandpass', 1300, .8, [.02, .35, .04, .2]); }] },
};
const MUSIKPEGEL = .5;                                       // Musik liegt gut 10 dB unter dem Geschehen
const klang = name => {
  const w = /^(bumm|bombe|weg):(\w+)(?::(\d))?$/.exec(name); if (!w) return KLAENGE[name] || REISEKLANG[name];
  const e = WELTKLANG[w[2]]; return w[1] === 'bumm' ? [e.dauer, e.pegel, (k, t) => e.bumm(k, t, +w[3])] : e[w[1]];
};
const weltnamen = w => [0, 1, 2].map(n => `bumm:${w}:${n}`).concat(`bombe:${w}`, `weg:${w}`);
const klirrfrei = (() => { const n = 1025, a = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i / (n - 1) * 2 - 1) * 2, s = Math.abs(x); a[i] = Math.sign(x) * (s < .6 ? s : .6 + .34 * Math.tanh((s - .6) / .34)); } return a; })();
const saettigung = (() => { const n = 513, a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = Math.tanh((i / (n - 1) * 2 - 1) * 2.2) / 1.2; return a; })();

/* Raumantwort: gefiltertes, abklingendes Rauschen mit ein paar frühen Echos */
function raumAntwort(ctx, [dauer, hell]) {
  const n = Math.round(ctx.sampleRate * dauer), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const u = i / n, a = mitte(.15 + hell * .7, .04 + hell * .25, u); y += a * ((Math.random() * 2 - 1) - y); d[i] = y * Math.exp(-6.5 * u) * Math.min(1, i / 180); } for (const e of [.011, .019, .031, .047]) { const i = Math.round((e + c * .0023) * ctx.sampleRate); if (i < n) d[i] += .5 * (1 - e * 12) * (.4 + hell); } }
  return b;
}

/* ───────── Mischpult ───────── */
export class Klangwerk {
  constructor(ctx) {
    this.ctx = ctx; const g = v => { const n = ctx.createGain(); n.gain.value = v; return n; };
    /* Geräusche: eigener Kompressor hält viele Bomben zusammen. Musik: Türfilter (dunkel) und Wegducken. Am Ende Begrenzer und weiche Kante, die nie über 0,94 lässt. */
    this.fx = g(1); this.fxLaut = g(1); const kk = ctx.createDynamicsCompressor(); kk.threshold.value = -15; kk.knee.value = 10; kk.ratio.value = 5; kk.attack.value = .004; kk.release.value = .16;
    this.fx.connect(kk); const ausgleich = g(.62); kk.connect(ausgleich); ausgleich.connect(this.fxLaut);
    this.mu = g(1); this.tuer = ctx.createBiquadFilter(); this.tuer.type = 'lowpass'; this.tuer.frequency.value = 18000; this.tuer.Q.value = .5; this.duck = g(1); this.muLaut = g(MUSIKPEGEL);
    this.mu.connect(this.tuer); this.tuer.connect(this.duck); this.duck.connect(this.muLaut);
    const summe = g(1), be = ctx.createDynamicsCompressor(); be.threshold.value = -5; be.knee.value = 4; be.ratio.value = 14; be.attack.value = .002; be.release.value = .1;
    const halb = g(.5 * .82), form = ctx.createWaveShaper(); form.curve = klirrfrei; this.fxLaut.connect(summe); this.muLaut.connect(summe); summe.connect(be); be.connect(halb); halb.connect(form); form.connect(ctx.destination);
    this.proben = new Map(); this.stimmen = []; this.zuletzt = new Map(); this.serien = new Map(); this.bumms = []; this.kapellen = [];
  }

  /* Backt Klänge im Hintergrund zu fertigen Puffern, nacheinander in kleinen Schüben: in einem großen Kontext rechnen alle Knoten die ganze Länge mit. */
  backe(namen, stereo) { const n = this.schlange = (this.schlange || Promise.resolve()).then(async () => { for (let i = 0; i < namen.length; i += 5) await this.schub(namen.slice(i, i + 5), stereo); }); this.schlange = n.catch(() => {}); return n; }
  async schub(namen, stereo) {
    const O = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext, fr = this.ctx.sampleRate; namen = namen.filter(n => !this.proben.has(n)); if (!O || !namen.length) return;
    const liste = []; let t = .02; for (const n of namen) { const e = n.startsWith('s:') ? SCHLAG[n.slice(2)] : klang(n), w = /^bumm:(\w+)/.exec(n), d = e[0]; liste.push({ n, e, t, d, w: w && w[1] }); t += d + (w ? WELTKLANG[w[1]].raum[0] * .5 : 0) + .06; }
    const c = new O(stereo ? 2 : 1, Math.ceil(t * fr), fr), raeume = {}, quellen = [];
    for (const m of ['createOscillator', 'createBufferSource']) { const alt = c[m].bind(c); c[m] = () => { const q = alt(); quellen.push(q); return q; }; }
    for (const x of liste) {
      const g = c.createGain(), k = { ctx: c, aus: g, r: Math.random }, bau = x.e[x.e.length > 3 && typeof x.e[3] === 'function' ? 3 : 2];
      g.gain.setValueAtTime(1, 0); g.gain.setValueAtTime(1, x.t + x.d - .03); g.gain.linearRampToValueAtTime(0, x.t + x.d - .001);
      if (x.w) {
        const s = c.createWaveShaper(); s.curve = saettigung; g.connect(s); s.connect(c.destination);
        const r = WELTKLANG[x.w].raum; if (!raeume[x.w]) { const v = c.createConvolver(), p = c.createGain(), h = c.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 170; v.buffer = raumAntwort(c, r); p.gain.value = r[2] * 3.6; h.connect(v); v.connect(p); raeume[x.w] = [h, p]; } s.connect(raeume[x.w][0]);
        const z = c.createGain(); z.gain.setValueAtTime(0, 0); z.gain.setValueAtTime(1, x.t); z.gain.setValueAtTime(1, x.t + x.d - .25); z.gain.linearRampToValueAtTime(0, x.t + x.d - .001); raeume[x.w][1].connect(z); z.connect(c.destination);
      } else g.connect(c.destination);
      bau(k, x.t);
    }
    const alles = await c.startRendering(); for (const q of quellen) { q.onended = null; q.disconnect(); }   // sonst hält eine wartende Quelle den ganzen Kontext fest
    for (const x of liste) {
      const a = Math.floor(x.t * fr), len = Math.ceil(x.d * fr), b = this.ctx.createBuffer(alles.numberOfChannels, len, fr);
      for (let i = 0; i < alles.numberOfChannels; i++) b.getChannelData(i).set(alles.getChannelData(i).subarray(a, a + len));
      this.proben.set(x.n, b);
    }
  }
  vergiss(davor) { for (const n of this.proben.keys()) if (n.startsWith(davor)) this.proben.delete(n); }

  /* Wievielter dieser Art seit 'fenster' Sekunden, ab 0 */
  serie(s, fenster) { const t = this.ctx.currentTime, l = (this.serien.get(s) || []).filter(x => t - x < fenster); this.serien.set(s, l); return l.push(t) - 1; }
  /* Spielt einen Klang. o: { v, pan, nach (pan am Ende), rate, rein (Tonhöhe genau halten), rang, abstand (s, sonst zusammengefasst), schluessel, warte } */
  spiele(name, o = {}) {
    const c = this.ctx, jetzt = c.currentTime, e = klang(name); if (!e) return;
    const s = o.schluessel || name; if (jetzt - (this.zuletzt.get(s) ?? -9) < (o.abstand ?? .05)) return;
    const rang = o.rang ?? 3; this.stimmen = this.stimmen.filter(x => x.ende > jetzt);
    if (this.stimmen.length >= 18) { const w = this.stimmen.reduce((a, b) => (b.rang < a.rang || (b.rang === a.rang && b.ende < a.ende) ? b : a)); if (w.rang > rang) return; w.g.gain.cancelScheduledValues(jetzt); w.g.gain.setTargetAtTime(0, jetzt, .008); w.ende = jetzt; }
    this.zuletzt.set(s, jetzt);
    const t = jetzt + (o.warte || 0), g = c.createGain(), kn = [g]; g.gain.value = (o.v ?? 1) * e[1]; let l = g;
    if (c.createStereoPanner) { l = c.createStereoPanner(); l.pan.setValueAtTime(o.pan || 0, t); if (o.nach != null) l.pan.linearRampToValueAtTime(o.nach, t + e[0] * .8); g.connect(l); kn.push(l); } l.connect(this.fx);
    const b = this.proben.get(name), rate = (o.rate || 1) * (o.rein ? 1 : 1 + (Math.random() - .5) * .07), x = { rang, g, ende: t + e[0] / rate }; this.stimmen.push(x);
    if (b) { const q = c.createBufferSource(); q.buffer = b; q.playbackRate.value = rate; q.connect(g); q.start(t); q.onended = () => { q.disconnect(); kn.forEach(n => n.disconnect()); }; return; }
    e[2]({ ctx: c, aus: g, r: Math.random }, t + .005); const w = c.createOscillator(); w.start(t); w.stop(t + e[0] + .2); w.onended = () => { w.disconnect(); kn.forEach(n => n.disconnect()); };
  }
  /* Musik kurz zurücknehmen, damit der Knall Platz hat */
  ducken(tiefe, dauer) { const p = this.duck.gain, t = this.ctx.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(tiefe, t, .015); p.setTargetAtTime(1, t + dauer, .22); }
  bumm(welt, pan, weite = 2) {
    const t = this.ctx.currentTime; this.bumms = this.bumms.filter(x => t - x < .5); const n = this.bumms.length; if (n >= 7) return;
    const gleich = this.bumms.filter(x => t - x < .03).length; if (gleich >= 3) return; this.bumms.push(t);
    const w = Math.min(10, weite), nr = this.letzterBumm = ((this.letzterBumm ?? 0) + 1 + (Math.random() < .3 ? 1 : 0)) % 3;
    this.spiele(`bumm:${welt}:${nr}`, { v: (.78 + w * .025) * [1, .8, .68, .58, .52, .47, .43][n], rate: 1.1 - w * .022, pan, rang: 7 - Math.min(3, n), abstand: 0, warte: gleich * .012 });
    if (n < 3) this.ducken(.55, .16);
  }

  /* ─── Musik ─── */
  stueck(id) { return this.kapellen.find(k => !k.aus && k.id === id); }
  musik(id, eil, blende = 1) {
    const t = this.ctx.currentTime, alt = this.kapellen.find(k => !k.aus); if (alt && alt.id === id) return; if (alt) alt.ende(t, blende);
    if (!id || !LIEDER[id]) return; const k = new Kapelle(this.ctx, this.mu, id, n => this.proben.get(n) || null); k.eil = k.eilZiel = !!eil; k.stumm = !!this.stummeMusik; this.kapellen.push(k); if (LIEDER[id].einstieg) { this.einstieg = ((this.einstieg ?? -1) + 1) % k.L.teile.length; k.s = k.L.teile[this.einstieg].ab * k.L.S; } k.start(t + (alt ? blende * .45 : .06), alt ? .5 : .15);
  }
  plane(vorlauf = .25) { const bis = this.ctx.currentTime + vorlauf; for (const k of this.kapellen) k.plane(bis); if (this.kapellen.some(k => k.aus)) this.kapellen = this.kapellen.filter(k => !k.fort()); }
}

/* ───────── Steuerung ───────── */
const zustandJetzt = { werk: null, wunsch: null, eil: false, laut: { effekte: 1, musik: .8 }, zustand: null, ids: null, gehoert: 0, letzterTick: 0, takt: null, haengt: 0, zeit: -1, horcht: false, geweckt: false };
const Z = zustandJetzt, fuehle = v => v * v;                 // Regler nach Gehör statt linear
const laeuft = () => Z.werk && Z.werk.ctx.state === 'running';
const eigen = (ids, id) => !!ids && id >= 0 && (ids.includes ? ids.includes(id) : ids.has ? ids.has(id) : false);
const ort = (x, z) => { const w = (z && z.w) || 13; return Math.max(-.75, Math.min(.75, ((x + .5) / w * 2 - 1) * .75)); };

function laut(sofort) {
  const w = Z.werk; if (!w) return; const t = w.ctx.currentTime, k = sofort ? .001 : .04;
  w.fxLaut.gain.setTargetAtTime(fuehle(Z.laut.effekte), t, k); w.muLaut.gain.setTargetAtTime(fuehle(Z.laut.musik) * MUSIKPEGEL, t, k);
  w.stummeMusik = Z.laut.musik <= 0; for (const m of w.kapellen) m.stumm = w.stummeMusik;
}
function backeStueck(id) { const w = Z.werk, l = id && baueLied(id); if (w && l) w.backe(l.schlaege.map(s => 's:' + s), false).catch(() => {}); }
function backeWelt(id) { const w = Z.werk; if (!w || !WELTKLANG[id] || w.welt === id) return; if (w.welt) for (const n of weltnamen(w.welt)) w.vergiss(n); w.welt = id; w.backe(weltnamen(id), true).catch(() => {}); }
const REISESTUECK = new Set(['reise', 'boss', 'finale']);
function backeReise() { const w = Z.werk; if (!w || w.reise) return; w.reise = true; w.backe(Object.keys(REISEKLANG), false).catch(() => {}); }
function aufbau() {
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
  let ctx; try { ctx = new A({ latencyHint: 'interactive' }); } catch { try { ctx = new A(); } catch { return false; } }
  const alt = Z.werk; Z.werk = new Klangwerk(ctx); Z.zeit = -1; Z.haengt = 0; laut(true);
  if (alt) { Z.werk.proben = alt.proben; Z.werk.welt = alt.welt; Z.werk.reise = alt.reise; Z.werk.einstieg = alt.einstieg; try { alt.ctx.close(); } catch {} }
  else { const haeufig = ['klick', 'zaehl', 'los', 'ding', 'ding_fremd', 'tick', 'tritt', 'tod', 'tod_fremd', 'bereit'], w = Z.werk;
    w.backe(haeufig, false).then(() => { backeWelt(Z.wunsch && WELTKLANG[Z.wunsch] ? Z.wunsch : 'teich'); return w.backe(Object.keys(KLAENGE), false); }).catch(() => {}); }
  backeStueck(Z.wunsch); if (REISESTUECK.has(Z.wunsch)) backeReise(); if (Z.wunsch) Z.werk.musik(Z.wunsch, Z.eil);
  if (!Z.takt) Z.takt = setInterval(herzschlag, 60); return true;
}
/* Läuft 16-mal je Sekunde: Noten vorausplanen, ticken lassen, hängenden Ton erkennen */
function herzschlag() {
  try {
    const w = Z.werk; if (!w) return;
    if (!laeuft() || document.hidden) return;
    const t = w.ctx.currentTime; Z.haengt = t === Z.zeit ? Z.haengt + 1 : 0; Z.zeit = t;
    w.plane(); if (!Z.horcht || performance.now() - Z.gehoert > 400) ticken();
  } catch {}
}
function anlassen() { const c = Z.werk && Z.werk.ctx; if (c && c.state !== 'running' && c.state !== 'closed' && !document.hidden) { const p = c.resume(); if (p && p.catch) p.catch(() => {}); } }

/* Die gefährlichste Bombe in Reichweite einer eigenen Figur tickt, je näher am Knall, desto dichter und höher */
function ticken() {
  const z = Z.zustand, w = Z.werk; if (!z || !z.bomben || !z.bomben.length || !z.spieler || !laeuft()) return;
  const vorbei = Z.horcht && performance.now() - Z.gehoert < 60 ? 0 : (performance.now() - Z.gehoert) / 1000 * TPS; if (vorbei > 200) return;
  let schlimm = null, not = 1e9;
  for (const p of z.spieler) if (p.lebt && eigen(Z.ids, p.id)) for (const b of z.bomben) {
    const rest = b.rest - vorbei; if (rest <= 0 || rest > 400 || b.fern || b.flug) continue;
    const dx = Math.abs(b.x - p.x), dy = Math.abs(b.y - p.y), linie = (dx < .6 && dy <= b.weite + .5) || (dy < .6 && dx <= b.weite + .5); if (!linie && dx + dy > 3) continue;
    const n = rest + (linie ? 0 : 60) + (dx + dy) * 4; if (n < not) { not = n; schlimm = { rest, x: b.x, nah: linie ? 1 : .55 }; }
  }
  if (!schlimm) return; const t = w.ctx.currentTime, abstand = schlimm.rest > 95 ? .5 : schlimm.rest > 45 ? .25 : .125; if (t - Z.letzterTick < abstand - .02) return;
  Z.letzterTick = t; w.spiele('tick', { v: schlimm.nah * mitte(1.1, .6, Math.min(1, schlimm.rest / 150)), rate: mitte(1.35, .95, Math.min(1, schlimm.rest / 150)), pan: ort(schlimm.x, z), rang: 2, abstand: 0 });
}

/* Angekündigte Zone unter oder neben einer eigenen Figur: dumpfes Pochen, das in den Einschlag hineinläuft */
function pochen() {
  const z = Z.zustand, w = Z.werk; if (!z || !z.zonen || !z.zonen.length || !z.spieler || !laeuft()) return; let warn = 0, wert = 1e9, x = 0, drauf = false;
  for (const p of z.spieler) if (p.lebt && eigen(Z.ids, p.id)) for (const q of z.zonen) { if (!q.warn) continue; const d = Math.max(Math.abs(q.i % z.w - p.x), Math.abs(((q.i / z.w) | 0) - p.y)); if (d > 1.6) continue; const n = q.warn + (d < .6 ? 0 : 45); if (n < wert) { wert = n; warn = q.warn; drauf = d < .6; x = q.i % z.w; } }
  if (!warn) return; const t = w.ctx.currentTime; if (t - (Z.letztesPochen || 0) < (warn > 42 ? .24 : warn > 18 ? .15 : .09) - .02) return;
  Z.letztesPochen = t; w.spiele('zonetick', { v: drauf ? 1 : .5, rate: mitte(1.45, .9, Math.min(1, warn / 80)), pan: ort(x, z), rang: 2, abstand: 0 });
}
/* Stimmlage der Endgegner und was ihre eigenen Taten (ab 6, siehe reise/kapitel/<welt>.js) bedeuten: Klang oder [Klang, Tempo, Verzug]; '' bleibt still. Was hier fehlt, gilt als Ausholen. */
const LAGE = { teich: .86, schrebergarten: 1.06, freibad: .96, wohnzimmer: 1.2, waschsalon: .9, kuehlschrank: .76, finanzamt: 1.12, mond: .72 };
const BOSSTAT = {
  teich:          { 6: 'holtaus', 7: ['angriff', 1.15], 8: 'aufprall', 9: ['holtaus', 1.3], 10: ['angriff', .9], 11: '' },                              // duckt, fliegt, platscht, zielt, leckt, Bauch (dazu kommt 'schluck')
  schrebergarten: { 6: 'holtaus', 7: 'angriff', 8: '', 9: ['holtaus', 1.35] },                                                                         // dreht auf, mäht, bremst, Paragraf
  freibad:        { 6: 'holtaus', 7: ['angriff', .8], 8: 'luecke', 9: '', 10: ['holtaus', 1.25], 11: ['schluck', .8] },                                 // türmt, bricht, flach, steht auf, spuckt, taucht
  wohnzimmer:     { 6: 'holtaus', 7: ['holtaus', 1.25], 9: ['luecke', 1, .6], 10: '' },                                                                 // schlägt, rasselt, offen (nach dem 'kuckuck'), zu
  waschsalon:     { 6: 'holtaus', 7: ['holtaus', 1.12], 8: ['holtaus', .8], 9: 'luecke', 10: '', 11: '' },                                               // vier, acht, schleudert (dazu 'stampf'), offen, schluckt (dazu 'schluck'), klappt zu
  kuehlschrank:   { 6: 'holtaus', 7: ['angriff', 1.1], 8: ['luecke', 1, .35], 9: ['holtaus', 1.2], 10: '', 11: ['holtaus', 1.35] },                     // holt, schwappt, träge (nach dem 'platsch'), wirft, teilt (dazu 'portion'), spuckt
  finanzamt:      { 6: '', 7: '', 8: 'holtaus', 9: 'aufprall', 10: ['holtaus', 1.2], 11: ['holtaus', .9] },                                             // gräbt, Spur, Beben, kommt hoch, Wurf, Akten
  mond:           { 6: 'holtaus', 7: ['angriff', .9], 8: ['holtaus', 1.2], 9: ['holtaus', 1.4], 10: ['holtaus', .9], 11: 'bossda', 12: 'luecke', 13: ['holtaus', .9] },   // Klappe, Strahl, Meteore, Mäuse, Kreisel, tobt, offen, Kreisel links
};
/* Tonleiter zur Briefsuche, vom letzten Brief aus rückwärts: Der letzte landet immer auf dem Grundton, egal wie viele es sind */
const LEITER = [0, -1, -3, -5, -7, -8, -10, -12, -13, -15, -17, -19];

function ereignis(ev, zustand, ids) {
  if (zustand) { Z.zustand = zustand; if (!Z.horcht) Z.gehoert = performance.now(); } if (ids) Z.ids = ids;
  const w = Z.werk, z = zustand || Z.zustand, [art, a, b, c, d, e] = ev;
  if (art === 'torschluss') { Z.eil = true; if (w) for (const k of w.kapellen) k.eile(true); } else if (art === 'los' || art === 'rundenende') { Z.eil = false; if (w) { for (const k of w.kapellen) k.eile(false); w.tuer.frequency.setTargetAtTime(18000, w.ctx.currentTime, .1); } }
  if (!laeuft() || document.hidden) return;                 // nichts anstauen, was später auf einmal losgeht
  const welt = z && WELTKLANG[z.welt] ? z.welt : w.welt || 'teich'; if (welt !== w.welt) backeWelt(welt); if (z && z.reise) backeReise();
  const figur = id => z && z.spieler && z.spieler.find(p => p.id === id), px = id => { const p = figur(id); return p ? ort(p.x, z) : 0; }, ix = i => (z && z.w ? ort(i % z.w, z) : 0), mein = eigen(ids || Z.ids, a);
  const s = (n, o) => w.spiele(n, o), seite = r => (r === 2 ? [-.8, .8] : r === 4 ? [.8, -.8] : [0, 0]);
  /* Dichte Folgen: nichts innerhalb von 'abstand', und je länger es so weitergeht, desto leiser */
  const reihe = (n, o, abstand, fenster = .9) => { if (w.ctx.currentTime - (w.zuletzt.get(n) ?? -9) < abstand) return; s(n, { ...o, abstand, v: (o.v ?? 1) * [1, .76, .6, .5, .42][Math.min(4, w.serie(n, fenster))] }); };
  /* Mehreres im selben Augenblick purzelt nacheinander, höchstens 'max' */
  const purzel = (n, o, max, takt) => { const i = w.serie(n, .1); if (i < max) s(n, { ...o, abstand: 0, warte: i * takt, v: (o.v ?? 1) * .8 ** i, rate: (o.rate || 1) * (1 + i * .09) }); };
  /* Ende einer Etappe: Spiel und Oberfläche dürfen es beide melden, es klingt einmal */
  const tusch = ja => { const t = w.ctx.currentTime; if (t - (Z.tusch ?? -99) < 9) return; Z.tusch = t; w.ducken(.22, ja ? 1.6 : 1.5); s(ja ? 'etappe_ja' : 'etappe_nein', { rang: 9, rein: true }); };
  switch (art) {
    case 'zaehl': Z.tusch = -99; return s('zaehl', { rang: 8, rate: a === 1 ? 1.12 : 1 });
    case 'los': Z.tusch = -99; if (z && z.reise && z.reise.ziel === 'boss') s('bossda', { rang: 8, rate: LAGE[welt], warte: .75 }); return s('los', { rang: 9 });
    case 'bombe': return s('bombe:' + welt, { pan: ort(a, z), rang: 3, v: .8, schluessel: 'bombe', abstand: .04 });
    case 'bumm': return w.bumm(welt, ort(a, z), d);
    case 'weg': return s('weg:' + welt, { pan: ix(a), rang: 1, schluessel: 'weg', abstand: .07, warte: .03 });
    case 'ding': if (DINGE[b] && DINGE[b].id === 'brief') return; if (DINGE[b] && DINGE[b].id === 'porto') return s('ding_porto', { pan: ort(c, z) * .5, rang: 7, v: mein ? 1 : .75 }); return mein ? s(DINGE[b] ? 'ding_' + DINGE[b].id : 'ding', { pan: ort(c, z) * .5, rang: 6, schluessel: 'ding' + a, abstand: .03 }) : s(DINGE[b] && DINGE[b].id === 'pech' ? 'ding_pech' : 'ding_fremd', { pan: ort(c, z), rang: 2, v: DINGE[b] && DINGE[b].id === 'pech' ? .4 : 1 });
    case 'dingweg': return s('dingweg', { pan: ix(a), rang: 1, abstand: .08 });
    case 'tod': if (mein) { w.ducken(.35, .7); return s('tod', { pan: ort(c, z) * .5, rang: 9, warte: .09, abstand: .02 }); } return s('tod_fremd', { pan: ort(c, z), rang: 6, rate: .86 + ((a || 0) % 5) * .08, warte: .07, abstand: .06 });
    case 'schild': return s('schild', { pan: px(a), rang: 7, v: mein ? 1 : .6 });
    case 'tritt': return s('tritt', { pan: ort(a, z), rang: 4 });
    case 'wurf': return s('wurf', { pan: ort(a, z), rang: 4 });
    case 'landet': return s('landet', { pan: ort(a, z), rang: 3 });
    case 'leiden': { const l = LEIDEN[b]; if (!l) return; return s(KLAENGE['leiden_' + l.id] ? 'leiden_' + l.id : 'leiden', { pan: px(a) * .6, rang: mein ? 7 : 2, v: mein ? 1 : .35, warte: mein ? .25 : 0 }); }
    case 'faellt': return s(b === 2 ? 'faellt_weich' : 'faellt', { pan: ix(a), rang: 3, schluessel: 'faellt', abstand: .09 });
    case 'warnung': { const [p, q] = seite(b); return s(KLAENGE['warnung_' + a] ? 'warnung_' + a : 'warnung', { pan: p * .7, nach: q * .7, rang: 8, abstand: .3 }); }
    case 'welle': { const [p, q] = seite(a); w.ducken(.6, .8); return s('welle', { pan: p, nach: q, rang: 7 }); }
    case 'schleuder': { const [p, q] = seite(a); return s('schleuder', { pan: p, nach: q, rang: 7 }); }
    case 'dunkel': w.tuer.frequency.setTargetAtTime(a ? 520 : 18000, w.ctx.currentTime, a ? .12 : .25); return s(a ? 'dunkel_zu' : 'dunkel_auf', { rang: 7 });
    case 'sauger': return s('sauger', { pan: ort(a, z), rang: 3, abstand: .15, rate: c === PECH ? .84 : 1 });
    case 'saugerkaputt': return s('saugerkaputt', { pan: ort(a, z), rang: 6, warte: .06 });
    case 'gezupft': return s(b < 0 ? 'gezupft_leer' : 'gezupft', { pan: ort(c, z) * (mein ? .5 : 1), rang: mein ? 7 : 3, v: mein ? 1 : .5, abstand: .1 });
    case 'gewachsen': return s('gewachsen', { pan: ix(a), rang: 2, abstand: .09 });
    case 'prallt': return s('prallt', { pan: ort(a, z), rang: 3, abstand: .07 });
    case 'schubs': return s('schubs', { pan: ix(a), nach: ix(b), rang: 1, abstand: .1 });
    case 'huepft': return s('huepft', { pan: ort(a, z), rang: 3, abstand: .06 });
    case 'verpufft': return s('verpufft', { pan: ort(a, z), rang: 4 });
    case 'streut': { const t = w.ctx.currentTime, n = Z.gestreut = t - (Z.gestreutUm || 0) < .1 ? Z.gestreut + 1 : 0; Z.gestreutUm = t; if (n < 5) s('streut', { pan: ix(b), rang: 2, abstand: 0, warte: .1 + n * .06, rate: 1.18 - n * .07 }); return; }   // ein Schwall purzelt nacheinander
    case 'rohr': return s('rohr', { pan: ort(b, z), nach: ort(d, z), rang: 4, v: mein ? 1 : a < 0 ? .7 : .55, rate: a < 0 ? .8 : 1, schluessel: 'rohr' + (a < 0) });   // -1: eine Bombe saust durch
    case 'spross': return s('spross', { pan: ix(a), rang: 1, abstand: .15 });
    case 'kartoffel': return s(mein ? 'kartoffel' : 'kartoffel_fremd', { pan: px(a), rang: mein ? 7 : 3 });
    case 'geist': return s('geist', { pan: px(a), rang: 4, v: mein ? 1 : .5 });
    case 'torschluss': return s('torschluss', { rang: 9 });
    case 'spruch': return s('spruch' + b, { pan: px(a) * .7, rang: 5, rate: [1, .82, 1.22, .92, 1.36, .74, 1.1, 1.5][(a || 0) % 8], schluessel: 'spruch' + a, abstand: .15 });
    case 'rundenende': { if (z && z.reise) return tusch(!!(a && a.length)); w.ducken(.4, 1.1); const l = a || []; return s(!l.length ? 'unentschieden' : l.some(i => eigen(ids || Z.ids, i)) || !(ids || Z.ids || []).some?.(i => i >= 0) ? 'gewonnen' : 'verloren', { rang: 9 }); }
    case 'sieger': w.ducken(.35, 1.9); return s('sieger', { rang: 9 });
    /* Reise */
    case 'viechneu': return purzel('viechneu', { pan: ort(a, z), rang: 2, rate: [1, .84, 1.16][c] || 1 }, 4, .08);
    case 'viechtreffer': return c > 0 ? reihe('viechtreffer', { pan: ort(a, z), rang: 4 }, .06) : undefined;      // beim letzten Treffer spricht der Abgang
    case 'viechtot': return purzel('viechtot', { pan: ort(a, z), rang: 6, rate: [1, .85, 1.15][c] || 1 }, 4, .09);
    case 'bosstat': { const [n, f = 1, warte = 0] = [].concat((BOSSTAT[welt] || {})[a] ?? ['', 'holtaus', 'angriff', 'luecke', '', ''][a] ?? 'holtaus'); return n ? s(n, { pan: ort(b, z), rang: 7, rate: n === 'luecke' ? f : LAGE[welt] * f, schluessel: 'boss' + n, abstand: .3, warte }) : undefined; }
    case 'bosstreffer': { if (!(c > 0)) return; const q = z && z.wesen && z.wesen.find(q => q.art === 'boss'); w.ducken(.5, .3); return s('bosstreffer', { pan: ort(a, z) * .7, rang: 8, warte: .09, rate: 1 + (q && q.max ? .24 * (1 - c / q.max) : 0) }); }     // beides kommt mit dem Knall zusammen und muss danach noch zu hören sein
    case 'abgeprallt': return s('abgeprallt', { pan: ort(a, z), rang: 7, abstand: .15, warte: .2 });
    case 'bosstot': w.ducken(.2, 2.3); return s('bosstot', { pan: ort(a, z) * .5, rang: 9 });
    case 'zone': {                                          // ganze Reihen werden im selben Schritt heiß: ein Schlag in ihrer Mitte
      let n = 0, x = 0; if (z && z.zonen) for (const q of z.zonen) if (!q.warn) { n++; x += q.i % z.w; } const o = { pan: n ? ort(x / n, z) : ix(a), rang: 5, v: .78 + .04 * Math.min(6, n || 1) };
      reihe('zone', o, (w.serien.get('zone') || []).length > 3 ? .2 : .12, 1.4); return; }
    case 'geschossweg': return reihe('geschossweg', { pan: ort(a, z), rang: 2, rate: [1, .84, 1.18][c] || 1 }, .07);
    case 'brief': {
      const R = z && z.reise, noch = R && R.soll >= d ? R.soll - d : -1, h = noch >= 0 ? LEITER[Math.min(11, noch)] : LEITER[Math.max(0, 8 - (d || 1))], o = { pan: ort(b, z) * .5, rang: 7, v: mein ? 1 : .8, rein: true, abstand: 0 };
      s('brief', { ...o, rate: 2 ** (h / 12) }); if (!noch) for (const [i, f] of [[1, 4], [2, 7]]) s('brief', { ...o, v: o.v * .8, rate: 2 ** (f / 12), warte: i * .11 }); return; }
    case 'offen': w.ducken(.5, .7); return s('offen', { pan: ix(a), rang: 8 });
    case 'marke': return s('marke', { pan: ort(b, z), rang: 5, warte: .55, abstand: .1 });
    case 'zurueck': { const alle = w.ctx.currentTime - (Z.porto ?? -9) < .3; return s('zurueck', { pan: alle ? 0 : ort(b, z), rang: 6, v: mein || alle ? 1 : .8, warte: alle ? .75 : 0, abstand: .1 }); }   // nach einem Neuanfang kommen alle auf einmal
    case 'porto': { Z.porto = w.ctx.currentTime; w.ducken(.4, .8); if (!(a > 0)) return s('porto_leer', { rang: 8 }); s('porto', { rang: 8 }); for (let i = 0; i < Math.min(5, a); i++) s('porto_rest', { rang: 7, warte: .62 + i * .13, abstand: 0, rein: true }); return; }   // so oft klingelt, was noch übrig ist
    case 'etappe': return tusch(typeof a === 'boolean' ? a : !!b);      // kurz ['etappe', geschafft] oder wie aus dem Match ['etappe', nr, geschafft, siegel]
    case 'kracht': case 'stampf': case 'platsch': case 'portion': return s('aufprall', { pan: ort(a, z), rang: 7, abstand: .2, rate: art === 'portion' ? 1.35 : LAGE[welt] });
    case 'schluck': return s('schluck', { pan: ort(a, z), rang: 7, abstand: .18 });
    case 'kuckuck': return s('kuckuck', { pan: ort(a, z), rang: 7, rein: true });
  }
}

/* Ton darf nie das Spiel anhalten: jeder Aufruf fängt seine Fehler selbst */
const sicher = f => (...a) => { try { return f(...a); } catch (e) { if (globalThis.TON_PRUEFEN) throw e; } };
export const ton = {
  /* Bei jeder Berührung aufrufen ist erlaubt und erwünscht: weckt, holt nach Unterbrechungen zurück, ersetzt einen hängengebliebenen Kontext */
  wecke: sicher(() => {
    if (typeof window === 'undefined') return;
    if (!Z.werk) { if (!aufbau()) return; } else if (Z.haengt > 25 && laeuft()) aufbau();
    const c = Z.werk.ctx;
    if (!Z.geweckt) {
      Z.geweckt = true; const q = c.createBufferSource(); q.buffer = c.createBuffer(1, 1, c.sampleRate); q.connect(c.destination); q.start(0);   // stiller Ton: entsperrt ältere iPhones
      for (const e of ['pointerdown', 'touchend', 'keydown']) window.addEventListener(e, () => { if (!laeuft() || Z.haengt > 25) ton.wecke(); }, { capture: true, passive: true });
      document.addEventListener('visibilitychange', () => { const x = Z.werk && Z.werk.ctx; if (!x) return; if (document.hidden) { Z.zustand = null; x.suspend().catch(() => {}); } else anlassen(); });
      window.addEventListener('pageshow', anlassen);
    }
    anlassen();
  }),
  musik: sicher(name => { name = LIEDER[name] ? name : null; Z.wunsch = name; if (!Z.werk) return; backeStueck(name); if (WELTKLANG[name]) backeWelt(name); if (REISESTUECK.has(name)) backeReise(); Z.werk.musik(name, Z.eil); }),
  eile: sicher(ja => { Z.eil = !!ja; if (Z.werk) for (const k of Z.werk.kapellen) k.eile(Z.eil); }),
  ereignis: sicher((ev, zustand, ids) => { if (Array.isArray(ev) && typeof document !== 'undefined') ereignis(ev, zustand, ids); }),
  /* Einmal je Bild, freiwillig: hält das Ticken der nächsten Bombe genau */
  horch: sicher((zustand, ids) => { Z.zustand = zustand; if (ids) Z.ids = ids; if (!Z.werk || typeof performance === 'undefined') return; Z.horcht = true; Z.gehoert = performance.now(); ticken(); pochen(); }),
  klick: sicher(() => { if (laeuft()) Z.werk.spiele('klick', { rang: 5, abstand: .03 }); }),
  laut: sicher((l = {}) => { for (const k of ['effekte', 'musik']) if (Number.isFinite(l[k])) Z.laut[k] = Math.max(0, Math.min(1, l[k])); laut(); }),
};
/* Für Messungen im Werkzeugkasten, nicht fürs Spiel */
export const pruefstand = { KLAENGE, REISEKLANG, BOSSTAT, WELTKLANG, weltnamen, klang, Z };
