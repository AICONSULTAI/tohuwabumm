/* Aufwertungen: jede liegt auf demselben Träger, einem großen Kronkorken in Creme und Gold.
   Das Symbol sagt, was drin ist. Der Pechvogel hockt als Einziger ohne Korken da, in einer Unwetterwolke.
   Gezeichnet wird in Feldgrößen um (0,0). */
const TAU = Math.PI * 2, UMRISS = '#251a22';
let c, L = 0.04;

function form(f, u = UMRISS, d = 1) { if (f) { c.fillStyle = f; c.fill(); } if (u) { c.strokeStyle = u; c.lineWidth = L * d; c.stroke(); } }
const kreis = (x, y, r, f, u, d) => { c.beginPath(); c.arc(x, y, r, 0, TAU); form(f, u, d); };
const oval = (x, y, rx, ry, f, u, dreh = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, dreh, 0, TAU); form(f, u); };
const strich = (f, d, ...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.strokeStyle = f; c.lineWidth = d; c.stroke(); };
const vieleck = (...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };

/* Kronkorken: 18 Zacken */
const ZACKEN = [];
for (let k = 0; k < 36; k++) { const a = k / 36 * TAU, r = k % 2 ? 0.405 : 0.45; ZACKEN.push(Math.cos(a) * r, Math.sin(a) * r); }
function korken(innen) { vieleck(...ZACKEN); form('#f2b01e', '#5a3608'); kreis(0, 0, 0.345, innen, '#b87a0c', 0.8); c.beginPath(); c.arc(0, 0, 0.385, 3.3, 4.6); c.strokeStyle = '#ffeaa0'; c.lineWidth = 0.035; c.stroke(); }

const SYMBOLE = {
  bombe() { /* dunkle Kugel mit Pluszeichen */
    strich(UMRISS, 0.05, 0.07, -0.15, 0.11, -0.22, 0.18, -0.24); kreis(0.2, -0.24, 0.055, '#ff6a2b', '#fff3b0', 0.8);
    kreis(-0.03, 0.03, 0.21, '#3a3148'); strich('#fff', 0.085, -0.14, 0.03, 0.08, 0.03); strich('#fff', 0.085, -0.03, -0.08, -0.03, 0.14);
  },
  weite() { /* vier Flammenarme */
    const stern = g => { c.beginPath(); for (let k = 0; k < 4; k++) { const cs = Math.cos(k * TAU / 4), sn = Math.sin(k * TAU / 4), p = (x, y) => [(x * cs - y * sn) * g, (x * sn + y * cs) * g]; if (!k) c.moveTo(...p(0.09, -0.09)); c.quadraticCurveTo(...p(0.19, -0.13), ...p(0.31, 0)); c.quadraticCurveTo(...p(0.19, 0.13), ...p(0.09, 0.09)); } c.closePath(); };
    stern(1); form('#f0381c', '#7c1408'); stern(0.62); form('#ffc62e', null); kreis(0, 0, 0.055, '#fff', null);
  },
  tempo() { /* geringelte Socke mit Windstrichen */
    for (const [x, y] of [[-0.28, -0.1], [-0.31, 0.02], [-0.26, 0.14]]) strich('#2f7fd6', 0.045, x, y, -0.16, y);
    const s = () => { c.beginPath(); c.moveTo(-0.09, -0.24); c.lineTo(0.1, -0.24); c.lineTo(0.1, 0.01); c.quadraticCurveTo(0.28, 0.04, 0.27, 0.15); c.quadraticCurveTo(0.26, 0.23, 0.14, 0.23); c.lineTo(-0.02, 0.23); c.quadraticCurveTo(-0.12, 0.2, -0.1, 0.06); c.closePath(); };
    s(); form('#fff'); c.save(); s(); c.clip(); c.fillStyle = '#e8382d'; c.fillRect(-0.2, -0.25, 0.4, 0.08); c.fillRect(-0.2, -0.1, 0.4, 0.075); kreis(0.27, 0.16, 0.09, '#e8382d', null); kreis(-0.08, 0.2, 0.085, '#e8382d', null); c.restore(); s(); form(null);
  },
  stiefel() { /* gelber Gummistiefel mit Profilsohle */
    c.beginPath(); c.moveTo(-0.16, -0.25); c.lineTo(0.05, -0.25); c.lineTo(0.05, 0.01); c.quadraticCurveTo(0.27, 0.02, 0.27, 0.17); c.lineTo(-0.17, 0.17); c.closePath(); form('#ffcb1f');
    vieleck(-0.19, 0.16, 0.28, 0.16, 0.28, 0.24, 0.05, 0.24, 0.05, 0.21, -0.02, 0.21, -0.02, 0.24, -0.19, 0.24); form('#7a4a12'); vieleck(-0.18, -0.26, 0.07, -0.26, 0.07, -0.17, -0.18, -0.17); form('#fff0ae'); strich('#fff6cf', 0.04, -0.1, -0.1, -0.1, 0.07);
  },
  schleuder() { /* Suppenkelle mit Schwungbogen */
    c.beginPath(); c.arc(-0.02, 0.02, 0.27, 3.5, 5.1); c.strokeStyle = '#2f7fd6'; c.lineWidth = 0.05; c.stroke(); vieleck(0.13, -0.3, 0.2, -0.19, 0.06, -0.18); form('#2f7fd6', null);
    strich(UMRISS, 0.07 + L * 1.6, 0.22, -0.12, 0.02, 0.06); strich('#c9d2df', 0.07, 0.22, -0.12, 0.02, 0.06);
    c.beginPath(); c.arc(-0.07, 0.07, 0.165, -0.3, Math.PI - 0.3); c.closePath(); form('#aeb9c9'); oval(-0.07, 0.065, 0.165, 0.06, '#e2542c', UMRISS, -0.3);
  },
  stachel() { /* Kaktus im Topf */
    c.beginPath(); c.moveTo(-0.17, -0.09); c.lineTo(-0.17, 0); c.quadraticCurveTo(-0.17, 0.05, 0, 0.05); c.moveTo(0.17, -0.15); c.lineTo(0.17, -0.06); c.quadraticCurveTo(0.17, -0.01, 0, -0.01); c.strokeStyle = '#0f4a26'; c.lineWidth = 0.08 + L * 1.6; c.stroke(); c.strokeStyle = '#2fa355'; c.lineWidth = 0.08; c.stroke();
    strich('#0f4a26', 0.15 + L * 1.6, 0, -0.17, 0, 0.12); strich('#2fa355', 0.15, 0, -0.17, 0, 0.12); strich('#a8ecb0', 0.028, -0.03, -0.18, -0.03, 0.08); strich('#a8ecb0', 0.028, 0.035, -0.18, 0.035, 0.08);
    vieleck(-0.14, 0.1, 0.14, 0.1, 0.1, 0.27, -0.1, 0.27); form('#d9693c'); kreis(0.01, -0.25, 0.05, '#ff6fb0', null);
  },
  fern() { /* Klingelknopf mit Schallwellen */
    c.beginPath(); c.roundRect(-0.15, -0.21, 0.3, 0.42, 0.06); form('#c9d2df'); kreis(0, -0.02, 0.1, '#e8382d'); kreis(-0.03, -0.05, 0.03, '#ffc3b8', null); strich('#6b7488', 0.035, -0.07, 0.14, 0.07, 0.14);
    for (const m of [0, Math.PI]) { c.beginPath(); c.arc(0, -0.02, 0.24, m - 0.5, m + 0.5); c.strokeStyle = '#2f7fd6'; c.lineWidth = 0.05; c.stroke(); }
  },
  schild() { /* Topfdeckel mit Knauf, an dem gerade etwas abprallt */
    kreis(0, -0.17, 0.065, '#2b2430'); c.beginPath(); c.moveTo(-0.25, 0.09); c.bezierCurveTo(-0.24, -0.12, -0.1, -0.13, 0, -0.13); c.bezierCurveTo(0.1, -0.13, 0.24, -0.12, 0.25, 0.09); c.closePath(); form('#c3cddc');
    c.beginPath(); c.arc(0.02, 0.13, 0.2, 3.5, 4.35); c.strokeStyle = '#fff'; c.lineWidth = 0.05; c.stroke();
    c.beginPath(); c.roundRect(-0.29, 0.06, 0.58, 0.09, 0.045); form('#8f9cb1'); for (const x of [-0.17, 0, 0.17]) strich('#e8382d', 0.05, x, 0.28, x * 0.9, 0.2);
  },
  super() { /* fettige Pommestüte im Strahlenkranz */
    c.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; c.moveTo(0, 0); c.lineTo(Math.cos(a - 0.13) * 0.33, Math.sin(a - 0.13) * 0.33); c.lineTo(Math.cos(a + 0.13) * 0.33, Math.sin(a + 0.13) * 0.33); } form('#ff8a1f', null);
    for (const [x, y, d] of [[-0.12, -0.17, -0.16], [-0.045, -0.24, -0.05], [0.045, -0.2, 0.06], [0.12, -0.22, 0.16]]) { c.save(); c.translate(x, y); c.rotate(d); c.beginPath(); c.rect(-0.035, 0, 0.07, 0.26); form('#ffdd4f', '#7a4a00', 0.8); c.restore(); }
    vieleck(-0.18, -0.03, 0.18, -0.03, 0.12, 0.25, -0.12, 0.25); form('#e8382d'); strich('#fff', 0.045, -0.07, 0.03, -0.045, 0.2); strich('#fff', 0.045, 0.07, 0.03, 0.045, 0.2);
  },
};
const FOLGE = ['bombe', 'weite', 'tempo', 'stiefel', 'schleuder', 'stachel', 'fern', 'schild', 'super'];

const WOLKE = [[-0.27, 0.06, 0.15], [-0.14, -0.13, 0.18], [0.1, -0.18, 0.19], [0.27, 0, 0.17], [0.13, 0.16, 0.19], [-0.12, 0.18, 0.18]];
function pechvogel(t) {
  /* zerrupfter Rabe vor einer Gewitterwolke */
  c.beginPath(); for (const [x, y, r] of WOLKE) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.strokeStyle = '#1a1024'; c.lineWidth = L * 2.4; c.stroke(); c.fillStyle = '#8460a8'; c.fill();
  strich('#1a1024', 0.05 + L * 1.5, 0.32, 0.17, 0.26, 0.27, 0.34, 0.28, 0.28, 0.4); strich('#e4f95c', 0.05, 0.32, 0.17, 0.26, 0.27, 0.34, 0.28, 0.28, 0.4);
  c.save(); c.translate(0, Math.sin(t * 2.4) * 0.012);
  strich('#c98a3c', 0.04, 0.0, 0.2, -0.02, 0.33, -0.08, 0.34); strich('#c98a3c', 0.04, 0.1, 0.2, 0.1, 0.33, 0.04, 0.34);
  /* Leib von der Seite, Kopf hängt nach links */
  c.beginPath(); c.moveTo(-0.17, -0.27); c.quadraticCurveTo(-0.03, -0.38, 0.05, -0.2); c.quadraticCurveTo(0.21, -0.1, 0.27, 0.12); c.lineTo(0.36, 0.25); c.lineTo(0.25, 0.22); c.lineTo(0.24, 0.3); c.lineTo(0.15, 0.22); c.quadraticCurveTo(-0.1, 0.27, -0.13, 0.03); c.quadraticCurveTo(-0.13, -0.03, -0.18, -0.07); c.quadraticCurveTo(-0.25, -0.18, -0.17, -0.27); c.closePath(); form('#2a2140', '#0c0714');
  strich('#5b4d80', 0.035, 0.02, -0.02, 0.09, 0.12, 0.2, 0.15); strich('#0c0714', 0.04, -0.06, -0.32, -0.09, -0.42); strich('#0c0714', 0.04, -0.03, -0.31, 0.01, -0.4);
  c.beginPath(); c.moveTo(-0.18, -0.22); c.quadraticCurveTo(-0.34, -0.2, -0.39, -0.04); c.quadraticCurveTo(-0.27, -0.09, -0.17, -0.1); c.closePath(); form('#d7a23c', '#3a2408');
  /* müdes Auge mit schwerem Lid */
  kreis(-0.09, -0.19, 0.08, '#fff4c8', '#0c0714', 0.7); kreis(-0.11, -0.165, 0.035, '#0c0714', null); c.beginPath(); c.arc(-0.09, -0.19, 0.08, Math.PI * 0.98, TAU * 1.01); c.closePath(); form('#6d5c96', '#0c0714', 0.7);
  c.restore();
}

/* Nur auf der Reise: kein Korken, sondern Post. Beide schweben vor einer Strahlensonne, das hat sonst nichts. */
function sonne(t, farbe) { c.beginPath(); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + t * 0.4; c.moveTo(0, 0); c.lineTo(Math.cos(a - 0.17) * 0.55, Math.sin(a - 0.17) * 0.55); c.lineTo(Math.cos(a + 0.17) * 0.55, Math.sin(a + 0.17) * 0.55); } c.fillStyle = farbe; c.fill(); }
function brief(t) {
  sonne(t, 'rgba(255,214,64,.85)'); c.rotate(-0.1);
  const rand = () => { c.beginPath(); c.roundRect(-0.43, -0.28, 0.86, 0.58, 0.05); }; rand(); form(null, '#fff', 3.4); rand(); form('#fffdf4', UMRISS, 1.2);
  /* Luftpostrand */
  c.save(); rand(); c.clip(); for (let k = -8; k < 12; k++) { const x = k * 0.11; vieleck(x, -0.3, x + 0.055, -0.3, x - 0.06, 0.32, x - 0.115, 0.32); c.fillStyle = k % 2 ? '#e8382d' : '#2f62e8'; c.fill(); } c.fillStyle = '#fffdf4'; c.fillRect(-0.35, -0.2, 0.7, 0.42); c.restore();
  strich(UMRISS, L * 1.1, -0.34, -0.18, 0, 0.09, 0.34, -0.18); rand(); form(null, UMRISS, 1.2);
  c.beginPath(); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, r = k % 2 ? 0.125 : 0.15; c.lineTo(Math.cos(a) * r, 0.05 + Math.sin(a) * r); } c.closePath(); form('#d3202e', '#5e0a12', 0.9); kreis(-0.02, 0.03, 0.055, '#ff8a80', null);
}
/* Umriss einer Briefmarke um (0,0): n Zähne waagerecht, m senkrecht */
export function markenrand(c, b, h, n = 5, m = 6) {
  const x = -b / 2, y = -h / 2, r = b / n * 0.3; c.beginPath(); c.moveTo(x, y);
  for (let k = 0; k < n; k++) c.arc(x + (k + 0.5) * b / n, y, r, Math.PI, 0, true); c.lineTo(x + b, y); for (let k = 0; k < m; k++) c.arc(x + b, y + (k + 0.5) * h / m, r, -Math.PI / 2, Math.PI / 2, true); c.lineTo(x + b, y + h);
  for (let k = 0; k < n; k++) c.arc(x + b - (k + 0.5) * b / n, y + h, r, 0, Math.PI, true); c.lineTo(x, y + h); for (let k = 0; k < m; k++) c.arc(x, y + h - (k + 0.5) * h / m, r, Math.PI / 2, -Math.PI / 2, true); c.closePath();
}
function porto(t) {
  sonne(t, 'rgba(255,255,255,.8)'); c.rotate(0.12); markenrand(c, 0.7, 0.8); form('#fffdf4', UMRISS, 1.2);
  c.beginPath(); c.rect(-0.25, -0.3, 0.5, 0.6); form('#0f8f7c', '#06443b', 0.8); c.beginPath(); c.moveTo(-0.25, 0.3); c.lineTo(-0.25, 0.14); c.quadraticCurveTo(-0.05, 0.02, 0.25, 0.2); c.lineTo(0.25, 0.3); c.closePath(); c.fillStyle = '#ffd23e'; c.fill();
  strich('#fff', 0.085, -0.19, -0.04, 0.01, -0.04); strich('#fff', 0.085, -0.09, -0.14, -0.09, 0.06); strich('#fff', 0.1, 0.06, -0.12, 0.14, -0.19, 0.14, 0.08);
}

export function ding(ziel, art, cx, cy, s, t) {
  c = ziel; const h = Math.sin(t * 3 + art) * 0.025;
  c.save(); c.translate(cx, cy); c.scale(s, s); c.lineCap = c.lineJoin = 'round'; L = Math.max(0.035, Math.min(0.055, 1.2 / s));
  c.fillStyle = 'rgba(15,8,20,.3)'; c.beginPath(); c.ellipse(0.02, 0.4, 0.32 + h, 0.085, 0, 0, TAU); c.fill();
  c.translate(0, h - 0.03);
  if (art === 10) brief(t); else if (art === 11) porto(t);
  else if (art >= 9) { c.scale(0.96, 0.96); pechvogel(t); }
  else { korken(art === 8 ? '#fff0b8' : '#fff9ea'); c.save(); c.scale(1.12, 1.12); SYMBOLE[FOLGE[art] || 'bombe'](); c.restore(); }
  c.restore();
}
