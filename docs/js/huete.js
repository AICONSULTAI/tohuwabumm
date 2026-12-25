/* Elf Hüte. Gezeichnet wird in Hutbreiten: x von -0.5 bis 0.5, Unterkante y = 0, oben ist negativ.
   Die vordere Krempe darf leicht unter 0 durchhängen, Henkel, Hörner und Antennen dürfen seitlich überstehen.
   farbe: Eintrag aus FARBEN (oder eine CSS-Farbe). */
const TAU = Math.PI * 2, UMRISS = '#251a22';
const GRAU = { hell: '#fff', voll: '#cfd4de', dunkel: '#5d6475' };
let c, L = 0.06;

function form(fuellung, umriss = UMRISS) { if (fuellung) { c.fillStyle = fuellung; c.fill(); } if (umriss) { c.strokeStyle = umriss; c.lineWidth = L; c.stroke(); } }
const oval = (x, y, rx, ry, f, u, dreh = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, dreh, 0, TAU); form(f, u); };
/* Kuppel von Rand zu Rand, unten vorn gewölbt */
const kuppel = (b, h, bauch = 0.07) => { c.beginPath(); c.moveTo(-b, 0); c.bezierCurveTo(-b, -h * 0.86, -b * 0.62, -h, 0, -h); c.bezierCurveTo(b * 0.62, -h, b, -h * 0.86, b, 0); c.quadraticCurveTo(0, bauch * 2, -b, 0); c.closePath(); };
/* Trapez mit gewölbtem Boden: oben bei yo halb so breit wie bo, unten bei yu wie bu */
const stumpf = (bo, yo, bu, yu, bauch = 0.07) => { c.beginPath(); c.moveTo(-bo, yo); c.lineTo(-bu, yu); c.quadraticCurveTo(0, yu + bauch * 2, bu, yu); c.lineTo(bo, yo); c.quadraticCurveTo(0, yo + bauch * 2, -bo, yo); c.closePath(); };
const band = (bo, yo, bu, yu, f, bauch = 0.07) => { stumpf(bo, yo, bu, yu, bauch); form(f, null); };
const glanz = (x, y, rx, ry, dreh, a) => { c.save(); c.globalAlpha *= a; oval(x, y, rx, ry, '#fff', null, dreh); c.restore(); };
const linie = (farbe, breite, ...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.strokeStyle = farbe; c.lineWidth = breite; c.stroke(); };
const tupfen = (n, x, y, rx, ry, r, dreh = 0) => { c.beginPath(); for (let k = 0; k < n; k++) { const a = dreh + k / n * TAU, X = x + Math.cos(a) * rx, Y = y + Math.sin(a) * ry; c.moveTo(X + r, Y); c.arc(X, Y, r, 0, TAU); } };
const bluete = (x, y, r, f, mitte, n = 5, dreh = 0) => { tupfen(n, x, y, r * 0.62, r * 0.62, r * 0.45, dreh); c.strokeStyle = UMRISS; c.lineWidth = L * 1.3; c.stroke(); c.fillStyle = f; c.fill(); oval(x, y, r * 0.36, r * 0.36, mitte, null); };

const MALE = [
  null,

  function melone(f, v) {
    oval(0, 0, 0.52, 0.12, '#3b2b30');
    c.beginPath(); c.moveTo(-0.36, 0); c.bezierCurveTo(-0.38, -0.42, -0.24, -0.52, 0, -0.52); c.bezierCurveTo(0.24, -0.52, 0.38, -0.42, 0.36, 0); c.quadraticCurveTo(0, 0.1, -0.36, 0); c.closePath(); form('#5a434a');
    band(0.355, -0.19, 0.36, -0.01, f.voll, 0.045);
    if (v !== 1) { const x = v === 2 ? -0.1 : 0.22; c.beginPath(); c.moveTo(x, -0.09); c.lineTo(x - 0.1, -0.19); c.lineTo(x - 0.1, 0.01); c.lineTo(x + 0.1, -0.19); c.lineTo(x + 0.1, 0.01); c.closePath(); form(f.hell, f.dunkel); }
    /* hochgerollte Krempe */
    c.beginPath(); c.moveTo(-0.54, -0.06); c.quadraticCurveTo(-0.46, 0.13, 0, 0.13); c.quadraticCurveTo(0.46, 0.13, 0.54, -0.06); c.quadraticCurveTo(0.36, 0.045, 0, 0.045); c.quadraticCurveTo(-0.36, 0.045, -0.54, -0.06); c.closePath(); form('#6d525a');
    glanz(-0.17, -0.36, 0.09, 0.05, -0.6, 0.45);
  },

  function pudel(f) {
    kuppel(0.45, 0.56); form(f.voll);
    c.save(); kuppel(0.45, 0.56); c.clip(); c.beginPath(); c.moveTo(-0.5, -0.36); for (let k = -5; k < 5; k++) { c.lineTo(k * 0.1 + 0.05, -0.26); c.lineTo(k * 0.1 + 0.1, -0.36); } c.strokeStyle = '#fff'; c.lineWidth = 0.075; c.stroke(); c.restore();
    c.beginPath(); c.moveTo(-0.48, -0.17); c.quadraticCurveTo(0, -0.05, 0.48, -0.17); c.lineTo(0.49, 0); c.quadraticCurveTo(0, 0.17, -0.49, 0); c.closePath(); form('#fff6e6');
    for (let k = -3; k <= 3; k++) { const x = k * 0.125, y = Math.abs(k) * 0.013; linie('#cdbda6', 0.03, x, -0.09 - y, x, 0.055 - y); }
    /* dicker Wollpuschel, sitzt direkt auf */
    tupfen(9, 0, -0.6, 0.15, 0.12, 0.08); c.strokeStyle = UMRISS; c.lineWidth = L * 1.7; c.stroke(); c.fillStyle = '#fff6e6'; c.fill(); oval(0, -0.6, 0.16, 0.13, '#fff6e6', null);
    linie(f.voll, 0.035, -0.1, -0.64, -0.03, -0.57); linie(f.voll, 0.035, 0.03, -0.69, 0.05, -0.61); linie(f.voll, 0.035, 0.13, -0.58, 0.06, -0.52);
  },

  function krone(f, v) {
    c.rotate(0.07);
    oval(0, -0.25, 0.43, 0.1, '#9a6a06', null);
    c.beginPath(); c.moveTo(-0.44, 0); c.lineTo(-0.5, -0.46); c.lineTo(-0.25, -0.2); c.lineTo(0, -0.56); c.lineTo(0.25, -0.2); c.lineTo(0.5, -0.46); c.lineTo(0.44, 0); c.quadraticCurveTo(0, 0.15, -0.44, 0); c.closePath(); form('#ffc928');
    c.beginPath(); c.moveTo(-0.46, -0.13); c.quadraticCurveTo(0, 0, 0.46, -0.13); c.lineTo(0.43, 0); c.quadraticCurveTo(0, 0.12, -0.43, 0); c.closePath(); form('#e8980a', null);
    for (const [x, y] of [[-0.5, -0.47], [0, -0.58], [0.5, -0.47]]) oval(x, y, 0.07, 0.07, '#fff1b0');
    if (v === 1) linie('#9a6a06', 0.045, -0.3, -0.03, -0.12, 0.01, 0.12, 0.01, 0.3, -0.03);
    else { const m = v === 2 ? 0.14 : 0; oval(m, -0.08, 0.12, 0.11, f.voll, UMRISS); oval(m - 0.035, -0.115, 0.035, 0.03, '#fff', null); oval(m - 0.3, -0.09, 0.055, 0.055, f.hell, f.dunkel); if (v === 3) oval(0.3, -0.09, 0.055, 0.055, f.hell, f.dunkel); }
    linie('#fff3b8', 0.045, -0.41, -0.32, -0.38, -0.17);
  },

  function kochtopf(f, v) {
    /* umgedrehter Emailletopf */
    const henkel = x => { c.beginPath(); c.ellipse(x, -0.2, 0.12, 0.09, 0, 0, TAU); c.strokeStyle = UMRISS; c.lineWidth = 0.08 + L * 1.4; c.stroke(); c.strokeStyle = '#b8c2d2'; c.lineWidth = 0.07; c.stroke(); };
    if (v !== 2) { henkel(-0.45); henkel(0.45); }
    stumpf(0.37, -0.5, 0.41, -0.04); form('#f1f4f9'); oval(0, -0.5, 0.37, 0.085, '#ccd4e1');
    band(0.38, -0.41, 0.39, -0.26, f.voll);
    c.fillStyle = f.voll; for (const x of [-0.28, -0.095, 0.095, 0.28]) { c.beginPath(); c.arc(x, -0.09 - x * x * 0.6, 0.045, 0, TAU); c.fill(); }
    c.beginPath(); c.moveTo(-0.46, -0.06); c.quadraticCurveTo(0, 0.08, 0.46, -0.06); c.lineTo(0.46, 0.01); c.quadraticCurveTo(0, 0.17, -0.46, 0.01); c.closePath(); form('#8b95a8');
    if (v === 2) henkel(-0.04);
    linie('#fff', 0.055, -0.3, -0.22, -0.305, -0.09);
  },

  function propeller(f, v) {
    kuppel(0.45, 0.42); form(f.voll);
    c.save(); kuppel(0.45, 0.42); c.clip();
    c.fillStyle = '#ffd23e'; c.beginPath(); c.moveTo(0, -0.44); c.quadraticCurveTo(-0.17, -0.3, -0.17, 0.2); c.lineTo(0.17, 0.2); c.quadraticCurveTo(0.17, -0.3, 0, -0.44); c.fill();
    c.fillStyle = '#fff'; for (const m of [-1, 1]) { c.beginPath(); c.moveTo(0, -0.44); c.quadraticCurveTo(m * 0.34, -0.38, m * 0.35, 0.2); c.lineTo(m * 0.6, 0.2); c.lineTo(m * 0.6, -0.5); c.closePath(); c.fill(); }
    c.restore(); kuppel(0.45, 0.42); form(null);
    if (v === 2) { c.beginPath(); c.moveTo(0.28, -0.08); c.quadraticCurveTo(0.6, -0.08, 0.68, 0.07); c.quadraticCurveTo(0.44, 0.1, 0.25, 0.06); c.closePath(); form(f.dunkel); }
    if (v === 3) { c.beginPath(); c.moveTo(-0.33, 0); c.quadraticCurveTo(0, 0.05, 0.33, 0); c.quadraticCurveTo(0.27, 0.2, 0, 0.2); c.quadraticCurveTo(-0.27, 0.2, -0.33, 0); c.closePath(); form(f.dunkel); }
    linie(UMRISS, 0.1, 0, -0.42, 0, -0.56);
    const w = Math.cos(performance.now() / 90) * 0.42, d = Math.sin(performance.now() / 90) * 0.05;
    oval(w * 0.55, -0.6 + d, Math.abs(w) * 0.55 + 0.05, 0.08, '#ff5a4a'); oval(-w * 0.55, -0.6 - d, Math.abs(w) * 0.55 + 0.05, 0.08, '#38b6ff'); oval(0, -0.6, 0.065, 0.06, '#ffd23e');
  },

  function blumentopf(f) {
    linie('#1f5a2c', 0.06 + L, 0, -0.42, 0.02, -0.62); linie('#4fb553', 0.06, 0, -0.42, 0.02, -0.62);
    oval(-0.2, -0.5, 0.17, 0.08, '#4fb553', '#1f5a2c', 0.5); oval(0.21, -0.49, 0.16, 0.075, '#6acb5e', '#1f5a2c', -0.5);
    stumpf(0.4, -0.36, 0.29, 0); form('#c8623a');
    c.save(); stumpf(0.4, -0.36, 0.29, 0); c.clip(); c.fillStyle = 'rgba(70,20,10,.22)'; c.fillRect(0.12, -0.4, 0.4, 0.6); c.restore();
    c.beginPath(); c.moveTo(-0.45, -0.42); c.quadraticCurveTo(0, -0.3, 0.45, -0.42); c.lineTo(0.43, -0.25); c.quadraticCurveTo(0, -0.1, -0.43, -0.25); c.closePath(); form('#ea8454');
    linie('#ffd0b2', 0.045, -0.37, -0.33, -0.36, -0.27);
    bluete(0.02, -0.72, 0.23, f.id === 'kohle' ? f.hell : f.voll, '#ffdf4a', 6, 0.3);
  },

  function zylinder(f) {
    oval(0, 0, 0.53, 0.12, '#2c2a3a');
    c.beginPath(); c.moveTo(-0.37, -0.74); c.quadraticCurveTo(-0.28, -0.4, -0.33, 0); c.quadraticCurveTo(0, 0.12, 0.33, 0); c.quadraticCurveTo(0.28, -0.4, 0.37, -0.74); c.closePath(); form('#3f3b53');
    oval(0, -0.74, 0.37, 0.08, '#5f5a78');
    band(0.305, -0.26, 0.325, -0.02, f.voll, 0.055); linie(f.hell, 0.035, -0.29, -0.23, -0.1, -0.18);
    glanz(-0.2, -0.47, 0.045, 0.15, 0.04, 0.4);
    c.beginPath(); c.moveTo(-0.53, -0.02); c.quadraticCurveTo(-0.42, 0.13, 0, 0.13); c.quadraticCurveTo(0.42, 0.13, 0.53, -0.02); c.quadraticCurveTo(0.34, 0.055, 0, 0.055); c.quadraticCurveTo(-0.34, 0.055, -0.53, -0.02); c.closePath(); form('#524d69');
  },

  function badekappe(f, v) {
    kuppel(0.49, 0.44, 0.06); form(f.hell);
    c.save(); kuppel(0.49, 0.44, 0.06); c.clip(); c.globalAlpha *= 0.5; oval(0.24, 0.1, 0.42, 0.42, f.voll, null); c.restore();
    /* gewellter Gummirand */
    c.beginPath(); c.moveTo(-0.51, -0.06); for (let k = 0; k < 6; k++) { const x = -0.51 + k * 0.17; c.quadraticCurveTo(x + 0.085, 0.15 - Math.abs(k - 2.5) * 0.025, x + 0.17, 0.035 - Math.abs(k - 2) * 0.02); } c.quadraticCurveTo(0.25, -0.03, 0, -0.03); c.quadraticCurveTo(-0.3, -0.03, -0.51, -0.06); c.closePath(); form(f.voll);
    /* Gummiblumen */
    if (v === 2) { bluete(-0.18, -0.2, 0.17, '#fff', '#ffcf2e'); bluete(0.16, -0.33, 0.14, '#ff8fc4', '#fff', 5, 0.5); }
    else { bluete(-0.25, -0.2, 0.16, '#fff', '#ffcf2e'); bluete(0.25, -0.2, 0.16, '#fff', '#ffcf2e', 5, 0.4); bluete(0, -0.38, 0.16, '#ff8fc4', '#fff', 5, 0.2); }
  },

  function wikinger(f, v) {
    const horn = (x, m) => {
      c.beginPath(); c.moveTo(x, -0.07); c.bezierCurveTo(x + m * 0.28, -0.06, x + m * 0.37, -0.3, x + m * 0.24, -0.6); c.bezierCurveTo(x + m * 0.17, -0.42, x + m * 0.1, -0.31, x, -0.3); c.closePath(); form('#fff0cf');
      c.beginPath(); c.moveTo(x + m * 0.275, -0.4); c.quadraticCurveTo(x + m * 0.28, -0.5, x + m * 0.24, -0.6); c.quadraticCurveTo(x + m * 0.2, -0.5, x + m * 0.165, -0.42); c.closePath(); form('#8a6a45', null);
    };
    if (v !== 2) { horn(-0.38, -1); horn(0.38, 1); }
    kuppel(0.44, 0.48); form('#b3bfd1');
    c.save(); kuppel(0.44, 0.48); c.clip(); c.fillStyle = 'rgba(40,50,80,.25)'; c.fillRect(0.14, -0.6, 0.5, 0.8); c.restore();
    if (v !== 2) { c.beginPath(); c.moveTo(-0.075, -0.47); c.lineTo(-0.075, 0.03); c.lineTo(0.075, 0.03); c.lineTo(0.075, -0.47); c.closePath(); form(f.voll); }
    c.beginPath(); c.moveTo(-0.47, -0.14); c.quadraticCurveTo(0, 0.01, 0.47, -0.14); c.lineTo(0.47, 0); c.quadraticCurveTo(0, 0.17, -0.47, 0); c.closePath(); form(f.voll);
    c.fillStyle = '#ffd75e'; for (const x of [-0.34, -0.12, 0.12, 0.34]) { c.beginPath(); c.arc(x, 0.01 - x * x * 0.62, 0.04, 0, TAU); c.fill(); }
    if (v === 2) horn(-0.12, 1);
    glanz(-0.24, -0.29, 0.06, 0.09, 0.5, 0.6);
  },

  function party(f) {
    c.rotate(0.1);
    const kegel = () => { c.beginPath(); c.moveTo(-0.37, 0); c.lineTo(0, -0.8); c.lineTo(0.37, 0); c.quadraticCurveTo(0, 0.14, -0.37, 0); c.closePath(); };
    kegel(); form('#fff8ea');
    c.save(); kegel(); c.clip(); c.beginPath(); for (let k = 0; k < 4; k++) { c.moveTo(-0.5, 0.12 - k * 0.27); c.lineTo(0.5, -0.12 - k * 0.27); } c.strokeStyle = f.voll; c.lineWidth = 0.13; c.stroke(); c.fillStyle = 'rgba(60,20,60,.16)'; c.beginPath(); c.moveTo(0, -0.8); c.lineTo(0.5, 0.2); c.lineTo(0.12, 0.2); c.fill(); c.restore();
    kegel(); form(null);
    const strahl = k => { const a = -Math.PI * (0.04 + k / 6 * 0.92); return [Math.cos(a) * 0.22, -0.77 + Math.sin(a) * 0.2]; };
    c.beginPath(); for (let k = 0; k < 7; k++) { c.moveTo(0, -0.77); c.lineTo(...strahl(k)); } c.strokeStyle = UMRISS; c.lineWidth = 0.06 + L * 1.4; c.stroke();
    ['#ff5a4a', '#ffd23e', '#38b6ff', '#fff', '#ff8fc4', '#7be07b', '#ffd23e'].forEach((x, k) => linie(x, 0.07, 0, -0.77, ...strahl(k)));
  },

  function antenne(f, v) {
    /* Zimmerantenne: Holzkasten, zwei Teleskopstäbe im V, die Enden in zerknitterter Alufolie */
    const w = v === 2 ? 0.66 : 1, b = v === 2 ? 0.32 : 0.4, k = v === 2 ? 0.09 : 0.19;
    for (const m of [-1, 1]) {
      const x0 = m * 0.07, x = m * 0.44 * w, y = m > 0 ? -0.86 : -0.8;
      linie(UMRISS, 0.06 + L * 1.4, x0, -0.24, x, y); linie('#e6ecf5', 0.065, x0, -0.24, x, y); linie('#97a3b8', 0.09, x0, -0.24, x0 + (x - x0) * 0.4, -0.24 + (y + 0.24) * 0.4);
      c.save(); c.translate(x, y); c.rotate(m * 0.5); c.beginPath(); c.moveTo(-0.11, 0.13); c.lineTo(-0.15, -0.02); c.lineTo(-0.08, -0.15); c.lineTo(0.02, -0.11); c.lineTo(0.13, -0.16); c.lineTo(0.15, 0.03); c.lineTo(0.09, 0.15); c.closePath(); form('#eef2f9'); linie('#9aa6ba', 0.035, -0.05, 0.08, -0.02, -0.02, -0.08, -0.08); linie('#9aa6ba', 0.035, 0.05, 0.08, 0.08, -0.07); c.restore();
    }
    c.beginPath(); c.moveTo(-b + 0.05, -0.3); c.lineTo(b - 0.05, -0.3); c.lineTo(b, -0.19); c.lineTo(b, 0.02); c.quadraticCurveTo(0, 0.1, -b, 0.02); c.lineTo(-b, -0.19); c.closePath(); form('#92603a');
    c.beginPath(); c.moveTo(-b + 0.06, -0.28); c.lineTo(b - 0.06, -0.28); c.lineTo(b - 0.02, -0.19); c.lineTo(-b + 0.02, -0.19); c.closePath(); form('#c48a57', null);
    if (v === 1) for (const x of [-0.17, 0, 0.17]) linie('#4b2e18', 0.045, x, -0.12, x, 0);
    else { oval(k, -0.07, 0.1, 0.095, f.voll); linie('#fff', 0.04, k, -0.07, k + 0.045, -0.13); if (v === 3) { linie('#f3dcbc', 0.04, -0.29, -0.11, -0.02, -0.11); linie('#f3dcbc', 0.04, -0.29, -0.03, -0.02, -0.03); } }
  },
];

/* Wie hoch ein Hut über die Kopfoberseite ragt, in Hutbreiten */
export const HUTHOEHE = [0, 0.52, 0.8, 0.64, 0.58, 0.68, 0.95, 0.82, 0.5, 0.6, 0.98, 1];

export function hut(ziel, nr, x, y, b, blick, farbe) {
  const m = MALE[nr | 0]; if (!m || !(b > 0)) return;
  const f = !farbe ? GRAU : typeof farbe === 'string' ? { hell: farbe, voll: farbe, dunkel: UMRISS } : farbe;
  c = ziel; c.save(); c.translate(x, y); c.scale(blick === 4 ? -b : b, b); c.lineJoin = c.lineCap = 'round';
  L = Math.max(0.05, Math.min(0.1, 1.15 / b)); m(f, blick === 4 ? 2 : blick || 3); c.restore();
}
