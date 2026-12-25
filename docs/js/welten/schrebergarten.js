/* PLATZHALTER – wird vom Besitzer ersetzt */
const f = (c, x, y, s, farbe) => { c.fillStyle = farbe; c.fillRect(x, y, s, s); };
export default {
  id: 'schrebergarten', schrift: '#fff', farben: { boden: '#6a8', boden2: '#5e9b7c', rand: '#354', rand2: '#243', akzent: '#fc4', licht: '#efe', tief: '#122' }, flammenfarben: ['#fff', '#fc4', '#e52'],
  boden(c, x, y, s, gx, gy) { f(c, x, y, s, (gx + gy) % 2 ? '#6a8' : '#5e9b7c'); }, fest(c, x, y, s) { f(c, x, y, s, '#345'); }, weich(c, x, y, s) { f(c, x + s * .06, y + s * .06, s * .88, '#b85'); },
  zerfall(c, x, y, s, u) { c.globalAlpha = 1 - u; f(c, x, y, s, '#b85'); c.globalAlpha = 1; }, extra() {}, rand(c, x0, y0, w, h, s) { c.fillStyle = '#354'; c.fillRect(x0 - 9 * s, y0 - 9 * s, w * s + 18 * s, h * s + 18 * s); },
  bombe(c, cx, cy, s, t) { c.fillStyle = '#111'; c.beginPath(); c.arc(cx, cy, s * (.34 + .04 * Math.sin(t * 8)), 0, 7); c.fill(); }, flamme(c, cx, cy, s) { f(c, cx - s / 2, cy - s / 2, s, '#fc4'); },
  figur(c, cx, cy, s, o) { c.fillStyle = o.farbe.voll; c.beginPath(); c.arc(cx, cy, s * .4, 0, 7); c.fill(); }, stimmung() {}, karte(c, B, H) { c.fillStyle = '#6a8'; c.fillRect(0, 0, B, H); },
};
