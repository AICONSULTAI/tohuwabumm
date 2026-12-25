/* Die Post: Farben je Welt, Briefmarken, Poststempel. Alles, was aussieht, als käme es aus einem Umschlag. */
import { WELT, WELTIDS } from './welten.js';
import { malFigur, malKarte } from './buehne.js';

/* grund: Fläche, tinte: Schrift darauf (Kontrast mind. 4,5), zweit: Stempelfarbe/Akzent, knopf + knopftinte: Anhänger */
export const POST = {
  teich:          { grund: '#3DBE7B', tinte: '#06281F', zweit: '#A30D4C', knopf: '#0A4A3A', knopftinte: '#F4FFB8' },
  kuehlschrank:   { grund: '#9DBBFF', tinte: '#141B5C', zweit: '#B52A08', knopf: '#1B2A9E', knopftinte: '#FFFFFF' },
  finanzamt:      { grund: '#D9A036', tinte: '#2C1606', zweit: '#5B1FA0', knopf: '#4A2410', knopftinte: '#FFE9A8' },
  wohnzimmer:     { grund: '#F08BA9', tinte: '#430A2B', zweit: '#0A5546', knopf: '#7A1147', knopftinte: '#FFE36B' },
  mond:           { grund: '#5A3FD0', tinte: '#FFFFFF', zweit: '#FFD63D', knopf: '#FFD63D', knopftinte: '#23125F' },
  waschsalon:     { grund: '#0B6A80', tinte: '#EAFDFF', zweit: '#FFB199', knopf: '#FF9170', knopftinte: '#04303B' },
  freibad:        { grund: '#38BDEB', tinte: '#062A45', zweit: '#B01016', knopf: '#FFE04A', knopftinte: '#062A45' },
  schrebergarten: { grund: '#F2743A', tinte: '#2E0B02', zweit: '#0B4F2E', knopf: '#0B4F2E', knopftinte: '#FFE9C9' },
};
const wurzel = document.documentElement;
export function farbwelt(id) {
  const p = POST[id] || POST.teich; if (wurzel.dataset.welt === id) return; wurzel.dataset.welt = id;
  for (const k of ['grund', 'tinte', 'zweit', 'knopf', 'knopftinte']) wurzel.style.setProperty('--' + k, p[k]); document.querySelector('meta[name=theme-color]')?.setAttribute('content', p.grund);
}

export const h = (tag, attr = {}, ...kinder) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attr)) { if (v === undefined || v === null || v === false) continue; if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'stil') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v); }
  e.append(...kinder.flat().filter(x => x !== null && x !== undefined && x !== false)); return e;
};
export const svg = (inhalt, box = '0 0 24 24', klasse = 'zeichen') => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', box); s.setAttribute('class', klasse); s.setAttribute('aria-hidden', 'true'); s.innerHTML = inhalt; return s; };
const L = (d, w = 2.6) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="square" stroke-linejoin="miter"/>`;
export const ZEICHEN = {
  zu: L('M5 5l14 14M19 5L5 19'), links: L('M15 4l-8 8 8 8', 3.2), rechts: L('M9 4l8 8-8 8', 3.2), minus: L('M5 12h14', 3.2), plus: L('M5 12h14M12 5v14', 3.2),
  menue: L('M4 6h16M4 12h16M4 18h16', 3), voll: L('M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5'), wuerfel: L('M4 4h16v16H4z') + '<path d="M7 7h3v3H7zM14 14h3v3h-3zM10.5 10.5h3v3h-3z" fill="currentColor"/>',
  laut: '<path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/>' + L('M16.5 8.5v7M20 6v12', 2.4), stumm: '<path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/>' + L('M16 9l5 6M21 9l-5 6', 2.4),
  note: '<path d="M9 4l11-2v4L9 8z" fill="currentColor"/>' + L('M9 6v12M20 4v12', 2.2) + '<path d="M3 16h6v5H3zM14 14h6v5h-6z" fill="currentColor"/>', spruch: '<path d="M3 4h18v12h-9l-5 5v-5H3z" fill="currentColor"/>',
  uhr: '<circle cx="12" cy="13" r="8.2" fill="none" stroke="currentColor" stroke-width="2.6"/>' + L('M12 8.5V13l3 2M9 2h6', 2.4),
};
export const zeichen = n => svg(ZEICHEN[n]);

/* Poststempel: Rundschrift, Mitte groß, rechts die Wellen, mit denen Marken entwertet werden */
let nr = 0;
export function stempel({ rund = '', mitte = '', unten = '', wellen = true, klasse = '' } = {}) {
  const id = 'sb' + ++nr, sicher = t => t.replace(/[&<>]/g, z => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[z])), g = mitte.length > 4 ? 26 : mitte.length > 3 ? 33 : mitte.length > 2 ? 46 : 58;
  const w = wellen ? Array.from({ length: 6 }, (_, i) => `<path d="M${198 + (i % 2) * 5} ${52 + i * 19}q14 -11 28 0t28 0t28 0t28 0" fill="none" stroke="currentColor" stroke-width="5"/>`).join('') : '';
  return svg(`<defs><path id="${id}" d="M100 172a72 72 0 1 1 .1 0"/></defs><circle cx="100" cy="100" r="93" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="100" cy="100" r="64" fill="none" stroke="currentColor" stroke-width="3"/>
    <text class="rund"><textPath href="#${id}" startOffset="50%" text-anchor="middle" textLength="${Math.min(410, rund.length * 14.5)}" lengthAdjust="spacing">${sicher(rund)}</textPath></text><text class="mitte" x="100" y="${unten ? 106 : 100 + g * 0.36}" text-anchor="middle" font-size="${g}">${sicher(mitte)}</text>${unten ? `<text class="unten" x="100" y="${unten.length > 7 ? 127 : 130}" text-anchor="middle"${unten.length > 7 ? ' style="font-size:12.5px"' : ''}>${sicher(unten)}</text>` : ''}${w}`, wellen ? '0 0 325 200' : '0 0 200 200', 'stempel ' + klasse);
}

/* Lebende Bilder: Leinwände melden sich hier an und werden reihum aufgefrischt, damit acht Weltmotive kein Handy zum Kochen bringen */
const bilder = new Map(); let reihe = [], an = 0;
export const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
export function bild(art, welt, opt = {}, klasse = '') { const c = h('canvas', { class: klasse, 'aria-hidden': 'true' }); bilder.set(c, { art, welt, opt, neu: true, seit: 0 }); reihe = [...bilder.keys()]; return c; }
export function bildAendern(c, neu) { const b = bilder.get(c); if (b) { Object.assign(b, neu); b.neu = true; } }
function male(c, b, t) {
  const B = c.clientWidth, H = c.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!B || !H) return false; const w = Math.round(B * d), z = Math.round(H * d); if (c.width !== w || c.height !== z) { c.width = w; c.height = z; }
  try { if (b.art === 'figur') malFigur(c, b.welt, { ...b.opt, t }); else if (b.art === 'karte') malKarte(c, b.welt, t); else b.art(c, t); } catch (e) { if (!b.gemeldet) { b.gemeldet = true; console.error('Bild', b.welt, e); } }
  b.neu = false; return true;
}
export function maleBilder(t) {
  let frei = 3; for (const [c, b] of bilder) { if (!c.isConnected) { if (++b.seit > 120) { bilder.delete(c); reihe = [...bilder.keys()]; } continue; } b.seit = 0; if (b.neu && frei > -4 && male(c, b, t)) frei--; }
  if (ruhig.matches || !reihe.length) return;
  for (let n = 0; n < reihe.length && frei > 0; n++) { const c = reihe[an = (an + 1) % reihe.length], b = bilder.get(c); if (b && c.isConnected && !b.opt?.still && male(c, b, t)) frei -= b.art === 'figur' ? 0.75 : 1.5; }
}
addEventListener('resize', () => { for (const b of bilder.values()) b.neu = true; });

/* Marken ohne eigene Welt */
export function zufallsmotiv(c, t) {
  const x = c.getContext('2d'), B = c.width, H = c.height, k = Math.floor(t * 1.6) % 8, n = 4; WELTIDS.forEach((id, i) => { x.fillStyle = POST[id].grund; const p = (i + k) % 8; x.fillRect((p % n) * B / n, (p / n | 0) * H / 2, B / n + 1, H / 2 + 1); });
  x.fillStyle = '#fff'; x.font = `${H * 0.8}px Gasoek, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(B / 2, H * 0.54); x.rotate(Math.sin(t * 2.2) * 0.16); x.strokeStyle = '#14101f'; x.lineWidth = H * 0.1; x.lineJoin = 'round'; x.strokeText('?', 0, 0); x.fillText('?', 0, 0); x.restore();
}
export function reihummotiv(c, t) {
  const x = c.getContext('2d'), B = c.width, H = c.height, b = B / 5, v = (t * 0.35) % 8; for (let i = -1; i < 7; i++) { const id = WELTIDS[((i + Math.floor(v)) % 8 + 8) % 8]; x.fillStyle = POST[id].grund; x.fillRect((i - (v % 1)) * b, 0, b + 1, H); x.fillStyle = POST[id].zweit; x.beginPath(); x.arc((i - (v % 1) + 0.5) * b, H / 2, b * 0.28, 0, 7); x.fill(); }
  x.fillStyle = '#14101f'; x.beginPath(); x.moveTo(B * .2, H * .4); x.lineTo(B * .58, H * .4); x.lineTo(B * .58, H * .2); x.lineTo(B * .86, H * .5); x.lineTo(B * .58, H * .8); x.lineTo(B * .58, H * .6); x.lineTo(B * .2, H * .6); x.fill();
}
export const weltname = id => (id === 'zufall' ? 'Zufall' : id === 'reihum' ? 'Reihum' : WELT[id]?.name || '');
