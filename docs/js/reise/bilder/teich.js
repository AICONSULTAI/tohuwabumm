/* Bilder der Reise, Kapitel 1: Papierschnitt wie welten/teich.js. Alles in Feldeinheiten, Licht von links oben. */
import { TAT, klemme } from '../../konfig.js';
import { UNK, UNKZEIT } from '../kapitel/teich.js';

const TAU = Math.PI * 2, PAPIER = '#FBF3DF', RISS = '#F3E9D2', RUSS = '#2A2430';
const zu = (z, n) => { const v = Math.sin(z * 91.73 + n * 47.31 + 1.7) * 43758.5453; return v - Math.floor(v); };
const weich = u => u * u * (3 - 2 * u), feder = u => 1 - Math.pow(1 - u, 3), rampe = (v, a, b) => klemme((v - a) / (b - a), 0, 1);
const lager = new Map(), form = (name, bau) => { let p = lager.get(name); if (!p) lager.set(name, p = bau()); return p; };
const pfad = (pkt, zu_ = true) => { const q = new Path2D(); pkt.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); if (zu_) q.closePath(); return q; };
const rund = (cx, cy, rx, ry, n = 16, wackel = .03, z = .5, dreh = 0) => { const p = []; for (let i = 0; i < n; i++) { const a = dreh + (i + (zu(z, i) - .5) * .35) / n * TAU, k = 1 + (zu(z, i + 40) - .5) * 2 * wackel; p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } return p; };
/* Rechte Hälfte von oben nach unten, die linke entsteht gespiegelt mit etwas anderer Scherenführung */
const beide = (re, z = .3) => re.concat(re.slice().reverse().filter(([x]) => x > .001).map(([x, y], i) => [-x + (zu(z, i) - .5) * .03, y + (zu(z, i + 20) - .5) * .03]));
/* Ein Bogen Tonpapier: Schlagschatten, dunkle Unterlage als Umriss, helle Schnittkante links oben */
const bogen = (c, q, f, dick = .05, schatten = .04) => {
  c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = f.tief; if (schatten) { c.save(); c.translate(schatten * .7, schatten); c.fill(q); c.restore(); } c.lineWidth = dick * 1.7; c.stroke(q);
  c.fillStyle = c.strokeStyle = f.hell; c.fill(q); c.lineWidth = .014; c.stroke(q); c.save(); c.translate(.02, .03); c.scale(.985, .985); c.fillStyle = f.voll; c.fill(q); c.restore();
};
const flach = (c, q, farbe, rand, dick = .03) => { c.fillStyle = farbe; c.fill(q); if (rand) { c.strokeStyle = rand; c.lineWidth = dick; c.lineJoin = 'round'; c.stroke(q); } };
const strich = (c, farbe, dick, mal) => { c.strokeStyle = farbe; c.lineWidth = dick; c.lineCap = c.lineJoin = 'round'; c.beginPath(); mal(c); c.stroke(); };
const STERN = () => { const q = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - 1.57, r = i % 2 ? .45 : 1; q.push([Math.cos(a) * r, Math.sin(a) * r]); } return pfad(q); };
/* Sternchen und Seerosenblüten kreisen um einen dröhnenden Schädel */
function schwindel(c, x, y, rx, g, t, n = 4) { for (let i = 0; i < n; i++) { const a = t * 3.4 + i / n * TAU, vorn = Math.sin(a); c.save(); c.translate(x + Math.cos(a) * rx, y + vorn * rx * .3); c.rotate(a * 1.3); const k = g * (1 + vorn * .25); c.scale(k, k); flach(c, form('stern', STERN), i % 2 ? '#FFE27A' : PAPIER, '#5A3A12', .22); c.restore(); } }
/* Ringe im Wasser, wo etwas auf- oder abtaucht */
function ringe(c, y, rx, u, n = 3) { for (let i = 0; i < n; i++) { const k = (u + i / n) % 1; c.strokeStyle = `rgba(244,255,248,${.75 * (1 - k)})`; c.lineWidth = .05 * (1.2 - k); c.beginPath(); c.ellipse(0, y, rx * (.5 + k * .7), rx * (.5 + k * .7) * .34, 0, 0, TAU); c.stroke(); } }
function fetzen(c, u, r, farben, n = 10, z = .3, g = 1) { for (let i = 0; i < n; i++) { const a = i / n * TAU + zu(z, i) * .8, d = r * (.25 + feder(u) * (.6 + zu(z, i + 9) * .7)); c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d * .8 - Math.sin(u * Math.PI) * r * .4 + u * u * r * .3); c.rotate(u * 7 * (zu(z, i + 5) - .5) + i); c.scale(g * (1 - u * .4), g * (1 - u * .4) * (.4 + .6 * Math.abs(Math.cos(u * 9 + i)))); flach(c, form('fetzen' + i % 3, () => pfad([[-.13, -.07], [.02, -.1], [.13, -.03], [.08, .08], [-.07, .1]].map(([a, b], k) => [a + (zu(i % 3, k) - .5) * .05, b + (zu(i % 3, k + 7) - .5) * .05]))), farben[i % farben.length], 'rgba(255,250,232,.8)', .02); c.restore(); } }

/* ---------- Der Dicke Unkerich ---------- */
const UN = { hell: '#B5AE63', voll: '#827C3D', dunkel: '#55511F', tief: '#25240F' }, BA = { hell: '#FFC765', voll: '#F08A28', dunkel: '#B0561A', tief: '#25240F' }, KE = { hell: '#F4E7AE', voll: '#DCC983', dunkel: '#A08A48', tief: '#25240F' }, ZU = { hell: '#FFC0C0', voll: '#E8687C', dunkel: '#B23A55', tief: '#5A1426' };
const U_ = {
  rumpf: () => pfad(beide([[0, -.44], [.27, -.48], [.56, -.41], [.78, -.17], [.9, .12], [.98, .44], [.94, .7], [.74, .87], [.36, .93], [0, .94]], .4)),
  bauch: () => pfad(beide([[0, .4], [.36, .4], [.66, .34], [.8, .5], [.72, .74], [.46, .86], [0, .89]], .8)),
  kehle: () => pfad(beide([[0, -.02], [.4, -.02], [.72, .06], [.7, .26], [.48, .42], [.2, .48], [0, .49]], .6)),
  schenkel: () => pfad(rund(0, 0, .33, .37, 13, .04, .4)), fuss: () => pfad([[-.3, .02], [-.12, -.12], [.12, -.12], [.2, -.03], [.4, .02], [.24, .06], [.34, .13], [.12, .1], [.04, .16], [-.06, .09], [-.26, .12], [-.18, .05]]),
  arm: () => pfad([[-.15, -.2], [.1, -.24], [.17, .02], [.15, .2], [.27, .3], [.13, .3], [.1, .38], [-.0, .31], [-.12, .37], [-.13, .28], [-.25, .27], [-.13, .17], [-.18, 0]]),
  hoecker: () => pfad(rund(0, 0, .3, .29, 13, .03, .7)), apfel: () => pfad(rund(0, 0, .215, .21, 14, .02, .2)), iris: () => pfad(rund(0, 0, .15, .145, 12, .02, .9)),
  pupille: () => pfad([[-.105, -.045], [-.05, -.075], [0, -.05], [.05, -.075], [.105, -.045], [.06, .03], [0, .085], [-.06, .03]]),
  seite: () => pfad([[-.3, -.42], [.02, -.52], [.4, -.52], [.72, -.36], [.94, -.16], [1.01, -.03], [.98, .08], [.88, .24], [.84, .48], [.72, .72], [.5, .88], [.05, .94], [-.5, .94], [-.84, .84], [-.98, .56], [-.93, .2], [-.74, -.12], [-.52, -.3]]),
  kehleS: () => pfad([[.98, .06], [.66, .1], [.28, .12], [.2, .3], [.36, .5], [.6, .54], [.8, .4], [.9, .22]]), bauchS: () => pfad([[.2, .46], [.5, .56], [.8, .44], [.8, .62], [.62, .82], [.2, .9], [-.16, .88], [-.1, .62]]),
  fussS: () => pfad([[-.34, -.1], [.02, -.14], [.3, -.06], [.5, .03], [.32, .05], [.42, .12], [.14, .1], [-.34, .1]]), armS: () => pfad([[-.13, -.22], [.12, -.22], [.17, .06], [.18, .2], [.36, .27], [.2, .29], [.24, .36], [.04, .33], [-.12, .32], [-.16, .1]]),
  ruecken: () => pfad(beide([[0, -.43], [.25, -.46], [.52, -.38], [.6, -.26], [.42, -.2], [.3, -.27], [.14, -.21], [0, -.26]], .9)), rueckenS: () => pfad([[-.74, -.1], [-.52, -.29], [-.3, -.41], [.02, -.5], [.14, -.5], [.05, -.34], [-.12, -.3], [-.18, -.16], [-.38, -.16], [-.44, .02], [-.62, .02], [-.7, .2], [-.86, .2]]),
  tarn: () => { const q = new Path2D(); for (const [x, y, a, b, z] of [[-.72, .3, .16, .2, .2], [.76, .36, .17, .19, .7], [-.56, -.06, .13, .09, .4], [.58, -.02, .13, .1, .9]]) q.addPath(pfad(rund(x, y, a, b, 9, .12, z))); return q; }, tarnR: () => { const q = new Path2D(); for (const [x, y, a, b, z] of [[-.5, .1, .24, .26, .2], [.52, .2, .25, .24, .7], [-.34, .6, .2, .14, .4], [.36, .68, .18, .13, .9], [-.3, -.26, .16, .1, .5], [.32, -.22, .17, .11, .3]]) q.addPath(pfad(rund(x, y, a, b, 10, .1, z))); return q; },
  tinte: () => pfad([[-.13, -.06], [-.02, -.09], [.1, -.05], [.15, .02], [.1, .06], [.09, .16], [.05, .18], [.03, .07], [-.03, .09], [-.05, .24], [-.09, .24], [-.1, .06], [-.16, .02]]),
  pflaster: () => pfad([[-.2, -.055], [.2, -.065], [.21, .05], [-.19, .065]]),
  riss1: () => pfad([[0, 0], [-.16, .05], [-.09, .1], [-.27, .17], [-.12, .2], [-.2, .29], [0, .27], [.03, .12]]), riss2: () => pfad([[0, 0], [.14, .02], [.08, .09], [.24, .13], [.1, .18], [.16, .3], [-.03, .22], [-.05, .08]]),
  zungenspitze: () => pfad([[-.1, -.4], [.12, -.45], [.33, -.38], [.44, -.2], [.4, -.03], [.46, .16], [.34, .36], [.12, .45], [-.1, .41]]),
};
const U = n => form('u_' + n, U_[n]);
const WARZEN = [[-.5, -.2, .055], [-.24, -.33, .04], [.18, -.34, .05], [.53, -.18, .045], [.7, .12, .06], [-.74, .1, .055], [.83, .42, .045], [-.86, .4, .05], [0, -.22, .035], [.35, -.2, .03]], WARZEN_R = [[-.55, -.1, .07], [-.3, .15, .085], [.32, .05, .08], [.6, -.02, .06], [-.7, .35, .07], [.66, .4, .085], [-.2, .5, .06], [.24, .42, .07], [-.42, .66, .05], [.45, .7, .055], [.2, -.24, .045], [-.24, -.24, .045]], WARZEN_S = [[-.55, .0, .07], [-.3, -.2, .06], [-.05, -.05, .05], [-.78, .3, .07], [.1, -.3, .045], [-.1, -.36, .04], [-.62, -.16, .045]];
/* Warzen kommen aus dem Locher */
const warzen = (c, l) => { c.fillStyle = UN.tief; c.beginPath(); for (const [x, y, r] of l) { c.moveTo(x + r + .014, y + .02); c.arc(x + .014, y + .02, r, 0, TAU); } c.fill(); c.fillStyle = UN.dunkel; c.beginPath(); for (const [x, y, r] of l) { c.moveTo(x + r, y); c.arc(x, y, r * .92, 0, TAU); } c.fill(); c.fillStyle = UN.hell; c.beginPath(); for (const [x, y, r] of l) { c.moveTo(x, y); c.arc(x - r * .28, y - r * .3, r * .42, 0, TAU); } c.fill(); };
const FLECKE = [[-.45, .56, .13, .08, .3], [-.14, .73, .15, .07, -.2], [.22, .57, .12, .09, .5], [.5, .68, .12, .07, -.4], [.02, .5, .07, .05, 0], [-.6, .72, .08, .05, .2], [.33, .8, .08, .04, .1]], FLECKE_S = [[.46, .68, .12, .08, -.3], [.16, .76, .11, .07, .3], [.66, .56, .08, .06, .2], [.0, .82, .07, .05, 0]];
const flecke = (c, l, q) => { c.save(); c.clip(q); c.fillStyle = '#332B18'; for (const [x, y, a, b, w] of l) { c.beginPath(); c.ellipse(x, y, a, b, w, 0, TAU); c.fill(); } c.restore(); };

/* o: { x, y, g, px, py, lid 0..1, wie: '' | 'irr' | 'gross', blau } */
function uauge(c, o) {
  c.save(); c.translate(o.x, o.y); c.scale(o.g * (o.sp || 1), o.g); bogen(c, U('hoecker'), UN, .05, .03);
  if (o.hinten) { strich(c, UN.tief, .035, d => d.arc(0, .03, .2, 3.6, 5.8)); c.restore(); return; }
  if (o.blau) { c.fillStyle = '#5A3A66'; c.save(); c.scale(1.17, 1.15); c.fill(U('apfel')); c.restore(); }
  flach(c, U('apfel'), '#FFFCEE', UN.tief, .045);
  if (o.wie === 'irr') { strich(c, UN.tief, .034, d => { for (let i = 0; i <= 20; i++) { const a = i * .55 + o.t * 5, r = .015 + i * .0078; d[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } }); }
  else {
    const g = o.wie === 'gross' ? .62 : 1; c.save(); c.beginPath(); c.arc(0, 0, .2, 0, TAU); c.clip(); c.translate(o.px * .07, o.py * .07); c.scale(g, g); flach(c, U('iris'), '#F4BE36', '#8A5A12', .03); c.fillStyle = '#17131F'; c.fill(U('pupille')); c.fillStyle = '#FFFCEE'; c.beginPath(); c.arc(-.05, -.055, .03, 0, TAU); c.fill(); c.restore();
    if (o.lid > .02) { const y = -.23 + o.lid * .42; c.beginPath(); c.arc(0, 0, .225, Math.PI - Math.asin(klemme(y / .225, -1, 1)), TAU + Math.asin(klemme(y / .225, -1, 1))); c.closePath(); c.fillStyle = UN.voll; c.fill(); strich(c, UN.tief, .04, d => { const b = Math.sqrt(Math.max(0, .05 - y * y)); d.moveTo(-b, y + .012 * (o.sp || 1)); d.lineTo(b, y - .03); }); }
  }
  c.restore();
}
/* Schaden: Pflaster, Brandlöcher, abgerissene Kanten. Je Viertel verlorener Kraft kommt etwas dazu. */
function schaden(c, d, seite) {
  const setz = (n, x, y, w, f, r = 1) => { c.save(); c.translate(x, y); c.rotate(w); c.scale(r, r); flach(c, U(n), f, UN.tief, .025); c.restore(); }, pf = (x, y, w) => { setz('pflaster', x, y, w, '#F2C9A0'); setz('pflaster', x, y, w + 1.45, '#F7DDBF'); };
  if (d > .2) pf(seite ? -.3 : .62, seite ? -.12 : -.05, .4); if (d > .4) { c.save(); c.translate(seite ? -.86 : -.93, seite ? .06 : .16); c.scale(-1, 1); setz('riss1', 0, 0, .1, RISS); setz('riss1', -.02, .05, .1, '#1E1B12', .55); c.restore(); }
  if (d > .58) { setz('riss2', seite ? -.2 : .56, seite ? .1 : .28, 0, RISS, .9); pf(seite ? -.02 : -.55, seite ? -.32 : -.12, -.5); } if (d > .78) { c.fillStyle = 'rgba(30,22,30,.55)'; for (const [x, y, r] of seite ? [[-.5, .2, .16], [.1, -.1, .13]] : [[-.3, -.3, .14], [.36, .02, .16], [-.7, .5, .15]]) { c.beginPath(); c.ellipse(x, y, r, r * .7, .4, 0, TAU); c.fill(); } }
}
/* Zunge: Wurzel bei (0,0) im Rachen, nach rechts, L Felder lang */
function zunge(c, L, t) {
  if (L < .05) return; const b = .28, w = Math.sin(t * 30) * .03, g = Math.min(1, .5 + L * .45), k = Math.min(.55, L * .6), rand = () => { c.beginPath(); c.moveTo(-.3, -.12); c.quadraticCurveTo(k * .5, -b * g, k, -b * g); c.quadraticCurveTo(L * .6, -b * g - .05 + w, L, -b * 1.05 * g); c.lineTo(L, b * 1.05 * g); c.quadraticCurveTo(L * .6, b * g + .03 + w, k, b * g); c.quadraticCurveTo(k * .5, b * g, -.3, .12); c.closePath(); }, spitze = f => { c.save(); c.translate(L - .08, 0); c.scale(g, g); f(); c.restore(); }, q = U('zungenspitze');
  c.save(); c.translate(.05, .09); rand(); c.fillStyle = 'rgba(16,40,48,.3)'; c.fill(); spitze(() => c.fill(q)); c.restore();
  c.lineJoin = 'round'; c.strokeStyle = ZU.tief; spitze(() => { c.lineWidth = .11 / g; c.stroke(q); }); rand(); c.lineWidth = .11; c.stroke(); c.fillStyle = ZU.voll; c.fill(); spitze(() => { c.fill(q); c.fillStyle = ZU.hell; c.beginPath(); c.ellipse(.13, -.26, .19, .06, -.1, 0, TAU); c.fill(); });
  strich(c, ZU.hell, .025, d => { d.moveTo(k * .6, -b * g * .84); d.quadraticCurveTo(L * .6, -b * g * .8 + w, L - .05, -b * g * .86); }); strich(c, ZU.dunkel, .045, d => { d.moveTo(0, 0); d.quadraticCurveTo(L * .5, w, L + .1 * g, .02); });
  if (L > .8) { c.fillStyle = ZU.hell; c.beginPath(); for (let i = .6; i < L - .1; i += .42) { c.moveTo(i + .05, -b * .5); c.arc(i, -b * .5, .042, 0, TAU); c.moveTo(i + .22, b * .5); c.arc(i + .18, b * .5, .034, 0, TAU); } c.fill(); }
}
const zungenlaenge = (u, n) => { const T = UNKZEIT; return u < T.aus ? feder(u / T.aus) * n : u < T.aus + T.halt ? n * (1 + Math.sin((u - T.aus) * 1.4) * .015) : n * (1 - weich(rampe(u, T.aus + T.halt, T.aus + T.halt + T.ein))); };

function unkerich(c, s, q, t) {
  const { tat, uhr: u } = q, d = 1 - q.hp / Math.max(1, q.max), fein = s >= 34, seite = q.r === 2 || q.r === 4, hinten = q.r === 1;
  const p = { sq: Math.sin(t * 2.1) * .012, hoch: 0, maul: 0, lid: .42 - d * .1, px: 0, py: .2, kehle: .5 + .5 * Math.sin(t * 4.2), backen: 0, bauch: 0, zit: 0, wie: '', L: 0, kipp: 0, zeh: 0, haengt: 0 };
  if ((t * .31 + .2) % 1 < .04) p.lid = 1;
  if (tat === UNK.DUCKT) { const k = feder(rampe(u, 0, 26)); p.sq = -.24 * k; p.lid = .15; p.py = -.9; p.zit = rampe(u, 20, 50) * .012; p.kehle = 0; p.backen = k * .4; }
  else if (tat === UNK.FLIEGT) { const k = klemme(u / UNKZEIT.flug, 0, 1); p.hoch = Math.sin(k * Math.PI) * 1.5; p.sq = k < .5 ? .2 * (1 - k * 1.4) : -.02 + (k - .5) * .2; p.lid = 0; p.py = k < .5 ? -.8 : 1; p.wie = 'gross'; p.backen = .8; p.zeh = 1; p.kipp = Math.sin(k * TAU) * .05; }
  else if (tat === UNK.PLATSCHT) { const k = u / 36; p.sq = -.34 * Math.exp(-k * 4) * Math.cos(k * 15); p.lid = k < .3 ? 1 : .5; p.kehle = Math.sin(k * 14) * .5 + .5; }
  else if (tat === UNK.ZIELT) { const k = feder(rampe(u, 0, 30)); p.maul = .28 * k + .06 * Math.sin(u * .5); p.lid = .55; p.backen = k; p.sq = -.06 * k; p.kipp = -.07 * k; p.zit = rampe(u, 30, 66) * .012; p.L = .16 * k; p.py = .5; }
  else if (tat === UNK.LECKT) { p.maul = 1; p.L = zungenlaenge(u, (q.besitzer > 0 ? q.besitzer : 3) + .1) + .15; p.lid = .1; p.kipp = .06 * rampe(u, 0, 6); p.sq = .05; p.py = .6; if (u > UNKZEIT.aus + UNKZEIT.halt) p.maul = 1 - rampe(u, 30, 38) * .6; }
  else if (tat === UNK.BAUCH) { const k = rampe(u, 0, UNKZEIT.bauch); p.bauch = k * (.8 + .2 * Math.sin(u * (.3 + k * .7))); p.backen = 1 - k * .5; p.wie = 'gross'; p.lid = 0; p.zit = k * .03; p.sq = -.05 + Math.sin(u * .45) * .04 * (1 - k); p.py = 1; p.kehle = u < 16 ? 1 - u / 16 : 0; }
  else if (tat === TAT.BETAEUBT) { p.sq = -.16 + Math.sin(t * 3) * .015 + (u < 14 ? .3 * Math.exp(-u / 4) * Math.cos(u) : 0); p.wie = 'irr'; p.lid = 0; p.maul = .3; p.haengt = 1; p.kipp = Math.sin(t * 2.4) * .035; }
  else if (tat === TAT.KOMMT) { p.tief = 1.95 * (1 - (u < 46 ? .2 * weich(rampe(u, 12, 40)) : .2 + .8 * feder(rampe(u, 58, 78)))); p.lid = u < 58 ? (u % 40 < 4 ? 1 : .3) : .5; p.px = u < 58 ? Math.sin(u * .12) : 0; p.sq = u > 78 ? -.3 * Math.exp(-(u - 78) / 9) * Math.cos((u - 78) * .35) : u > 58 ? .1 : 0; p.maul = u > 100 ? Math.sin(rampe(u, 100, 132) * Math.PI) * .9 : 0; p.kehle = p.maul * 2; if (u > 100) p.lid = .1; }
  else if (tat === TAT.STIRBT) { p.wie = 'irr'; p.lid = 0; p.maul = .2; p.haengt = 1; p.bauch = feder(rampe(u, 0, 42)) * .8; p.zit = rampe(u, 0, 42) * .05; p.sq = .1 * Math.sin(u * .7); if (u >= 44) { zerplatzt(c, s, q, t); return; } }
  if (p.tief) { ringe(c, .86, 1, t * .7); c.save(); c.beginPath(); c.rect(-1.6, -2.4, 3.2, 3.26); c.clip(); c.translate(0, p.tief); }
  c.save(); c.translate(0, -p.hoch); if (p.zit) c.translate(Math.sin(t * 61) * p.zit, 0); if (q.r === 4) c.scale(-1, 1);
  c.translate(0, .92); if (p.kipp) c.rotate(p.kipp); c.scale((1 - p.sq * .8) * (1 + p.bauch * .1), 1 + p.sq); c.translate(0, -.92);
  const setz = (n, x, y, w = 0, sx = 1, f = UN) => { c.save(); c.translate(x, y); if (w) c.rotate(w); c.scale(sx, 1); bogen(c, U(n), f, .05, .03); c.restore(); };
  if (seite) {
    uauge(c, { x: .7, y: -.46, g: .8, px: .8, py: p.py, lid: p.lid, wie: p.wie, t }); bogen(c, U('seite'), UN, .055, .05); lage2(c, U('rueckenS'));
    if (p.maul > .02) maulS(c, p.maul);
    c.save(); c.translate(.55, .3); c.scale(1 + p.kehle * .07 + p.backen * .12, 1 + p.kehle * .1 + p.backen * .1); c.translate(-.55, -.3 + p.maul * .16); bogen(c, U('kehleS'), KE, .04, 0); if (fein) heft(c, U('kehleS'), .2, 1, .16, .54); c.save(); c.translate(.72, .18); c.scale(.7, .8); c.fillStyle = '#2B4C9A'; c.fill(U('tinte')); c.restore(); c.restore();
    c.save(); c.translate(.35, .7); c.scale(1 + p.bauch * .22, 1 + p.bauch * .16); c.translate(-.35, -.7); bogen(c, U('bauchS'), BA, .04, 0); flecke(c, FLECKE_S, U('bauchS')); if (p.bauch) glut(c, .36, .68, p.bauch, t); c.restore();
    if (p.maul > .02) { c.save(); c.translate(.72, .05 + p.maul * .03); if (p.haengt) { c.rotate(1.15); zunge(c, .42, 0); } else { c.rotate(-.02); zunge(c, tat === UNK.LECKT ? Math.max(.3, p.L - .3) : p.L + .28, t); } c.restore(); strich(c, UN.tief, .05, k => { k.moveTo(1.02, -.05 - p.maul * .1); k.quadraticCurveTo(.6, -.1 - p.maul * .2, .2, .1); }); }
    else strich(c, UN.tief, .055, k => { k.moveTo(1, .02); k.quadraticCurveTo(.62, -.02, .2, .16); });
    strich(c, UN.tief, .035, k => { k.moveTo(.9, -.17); k.lineTo(.93, -.14); }); warzen(c, WARZEN_S); if (d > .2) schaden(c, d, true);
    setz('fussS', -.26, .88 + p.zeh * .12, p.zeh * .5); setz('schenkel', -.46, .54, -.2, 1.2); setz('armS', .36, .56 + p.zeh * .06, p.zeh * -.7); uauge(c, { x: .42, y: -.5, g: 1, px: .8, py: p.py, lid: p.lid, wie: p.wie, blau: d > .58, t });
    if (tat === TAT.BETAEUBT) schwindel(c, .4, -.86, .5, .11, t);
  } else {
    if (hinten && p.maul > .02 && !p.haengt) { c.save(); c.translate(0, -.36); c.rotate(-Math.PI / 2); zunge(c, p.L + (tat === UNK.LECKT ? -.25 : .3), t); c.restore(); }
    for (const k of [-1, 1]) { setz('fuss', k * (.8 + p.zeh * .06), .88 + p.zeh * .14, k * p.zeh * .6, k); setz('schenkel', k * .8, .56, k * .25, k); }
    if (hinten) { uauge(c, { x: -.42, y: -.48, g: .98, hinten: 1 }); uauge(c, { x: .42, y: -.48, g: .98, hinten: 1 }); bogen(c, U('rumpf'), UN, .055, .05); c.fillStyle = UN.dunkel; c.fill(U('tarnR')); strich(c, UN.hell, .06, k => { k.moveTo(0, -.32); k.lineTo(.02, .1); k.lineTo(-.01, .7); }); warzen(c, WARZEN_R); if (d > .2) schaden(c, d, false); if (p.bauch) glut(c, 0, .5, p.bauch * .5, t); }
    else {
      bogen(c, U('rumpf'), UN, .055, .05); c.fillStyle = UN.dunkel; c.fill(U('tarn')); lage2(c, U('ruecken'));
      c.save(); c.translate(0, .64); c.scale(1 + p.bauch * .14, 1 + p.bauch * .42); c.translate(0, -.7); bogen(c, U('bauch'), BA, .04, 0); flecke(c, FLECKE, U('bauch')); if (p.bauch) glut(c, 0, .64, p.bauch, t); c.restore();
      c.save(); c.translate(0, .1); c.scale(1 + p.kehle * .025 + p.backen * .07, 1 + p.kehle * .09 + p.backen * .14); c.translate(0, -.1 + p.maul * .2); bogen(c, U('kehle'), KE, .04, .02); if (fein) heft(c, U('kehle'), -.72, .72, .1, .48); c.save(); c.translate(.24, .14); c.fillStyle = '#2B4C9A'; c.fill(U('tinte')); c.restore(); c.restore();
      if (p.maul > .02) maulV(c, p.maul); else strich(c, UN.tief, .06, k => { k.moveTo(-.76, .1); k.quadraticCurveTo(-.4, -.05, 0, -.045); k.quadraticCurveTo(.4, -.05, .77, .08); k.moveTo(-.8, .02); k.lineTo(-.74, .16); k.moveTo(.82, 0); k.lineTo(.75, .15); });
      strich(c, UN.tief, .04, k => { k.moveTo(-.1, -.16); k.lineTo(-.07, -.13); k.moveTo(.1, -.16); k.lineTo(.07, -.13); }); warzen(c, WARZEN); if (d > .2) schaden(c, d, false);
      for (const k of [-1, 1]) setz('arm', k * (.46 + p.zeh * .24 + Math.min(.26, p.bauch * .5)), .6 - p.zeh * .2, -k * (p.zeh * 1.9 - Math.min(.35, p.bauch)), k);
      if (p.maul > .02) { c.save(); c.translate(0, .1 + p.maul * .12); c.rotate(Math.PI / 2); if (p.haengt) { c.rotate(-.35); zunge(c, .4, 0); } else zunge(c, Math.max(.1, p.L - .1), t); c.restore(); }
      uauge(c, { x: -.42, y: -.5, g: 1, px: p.px + .15, py: p.py, lid: p.lid, wie: p.wie, blau: d > .58, sp: 1, t }); uauge(c, { x: .42, y: -.5, g: 1, px: p.px + .15, py: p.py, lid: p.lid, wie: p.wie, sp: -1, t });
    }
    if (tat === TAT.BETAEUBT) schwindel(c, 0, -.86, .62, .12, t);
  }
  c.restore(); if (p.tief) { c.restore(); if (tat === TAT.KOMMT && u > 40 && u < 96) spritzer(c, .8, rampe(u, 56, 96), 1.1); }
  if (tat === UNK.PLATSCHT && u < 30) spritzer(c, .85, u / 30, 1.35);
}
/* Papierspritzer im Kranz */
function spritzer(c, y, u, r) { if (u <= 0 || u >= 1) return; const h = Math.sin(u * Math.PI); for (let i = 0; i < 9; i++) { const a = Math.PI * (1.02 + i / 8 * .96), x = Math.cos(a) * r * (.6 + u * .6), b = .1 * (1 - u * .5), H = (.3 + zu(.3, i) * .35) * h; c.save(); c.translate(x, y + Math.sin(a) * -.05); c.rotate(Math.cos(a) * .7); c.beginPath(); c.moveTo(-b, 0); c.lineTo(-b * .2, -H); c.lineTo(b * .5, -H * .75); c.lineTo(b, 0); c.closePath(); c.fillStyle = i % 2 ? '#EAF6EE' : '#BFE0DC'; c.fill(); c.strokeStyle = 'rgba(20,70,80,.55)'; c.lineWidth = .025; c.stroke(); c.restore(); } }
/* Geplatzt: Der Bogen, aus dem er war, segelt gefaltet davon */
function zerplatzt(c, s, q, t) {
  const u = q.uhr - 44, k = rampe(u, 0, 86), a = klemme((1 - k) * 3, 0, 1); c.save(); c.globalAlpha *= a; fetzen(c, Math.min(1, k * 1.5), 2.1, [UN.voll, BA.voll, KE.voll, UN.hell, UN.dunkel], 16, .37, 1.9); if (u < 26) spritzer(c, .85, u / 26, 1.7);
  c.translate(Math.sin(k * 9) * .5 * k, .4 - feder(k) * 1.5); c.rotate(Math.cos(k * 9) * .3); const g = 1.5 * Math.min(1, .3 + u / 9); c.scale(g, g * (1 + Math.max(0, .4 - u * .04)));
  const gef = (n, l, f) => flach(c, form('gef' + n, () => pfad(l)), f, UN.tief, .035); gef(1, [[-.5, .3], [-.14, 0], [0, .22]], UN.dunkel); gef(2, [[.5, .3], [.14, 0], [0, .22]], UN.dunkel); gef(3, [[-.46, -.12], [0, -.36], [0, .24]], UN.hell); gef(4, [[.46, -.12], [0, -.36], [0, .24]], UN.voll); gef(5, [[-.12, .02], [0, -.1], [.12, .02], [0, .24]], BA.voll); gef(6, [[-.2, -.26], [0, -.46], [.2, -.26], [0, -.12]], UN.hell);
  strich(c, UN.tief, .03, d => { for (const x of [-.1, .1]) { d.moveTo(x - .03, -.3); d.lineTo(x + .03, -.24); d.moveTo(x + .03, -.3); d.lineTo(x - .03, -.24); } }); c.restore();
}
const lage2 = (c, q) => { c.fillStyle = 'rgba(37,36,15,.45)'; c.save(); c.translate(.02, .035); c.fill(q); c.restore(); flach(c, q, '#97914A', UN.hell, .014); };
const heft = (c, q, a, b, y0, y1) => { c.save(); c.clip(q); c.strokeStyle = 'rgba(70,96,140,.32)'; c.lineWidth = .018; c.beginPath(); for (let y = y0; y < y1; y += .075) { c.moveTo(a, y); c.lineTo(b, y + .012); } c.stroke(); c.restore(); };
const maulV = (c, m) => { const o = .1 + m * .1, h = .1 + m * .42; c.beginPath(); c.moveTo(-.74, .08); c.quadraticCurveTo(0, -.1 - o, .74, .08); c.quadraticCurveTo(.5, h + .08, 0, h + .1); c.quadraticCurveTo(-.5, h + .08, -.74, .08); c.closePath(); c.fillStyle = '#6B1528'; c.fill(); c.strokeStyle = UN.tief; c.lineWidth = .06; c.lineJoin = 'round'; c.stroke(); };
const maulS = (c, m) => { c.beginPath(); c.moveTo(1.01, -.06 - m * .1); c.quadraticCurveTo(.6, -.1 - m * .2, .2, .1); c.quadraticCurveTo(.4, .2 + m * .42, .95, .1 + m * .36); c.closePath(); c.fillStyle = '#6B1528'; c.fill(); c.strokeStyle = UN.tief; c.lineWidth = .05; c.stroke(); };
/* Die Bombe im Bauch schimmert durch */
const glut = (c, x, y, k, t) => { const g = k * (.75 + .25 * Math.sin(t * (14 + k * 30))); c.fillStyle = `rgba(255,236,150,${.75 * g})`; c.beginPath(); c.arc(x, y, .16 + .16 * k, 0, TAU); c.fill(); c.fillStyle = `rgba(255,120,50,${.6 * g})`; c.beginPath(); c.arc(x, y, .1 + .1 * k, 0, TAU); c.fill(); c.fillStyle = '#5A1020'; c.beginPath(); c.ellipse(x, y, .09, .12, .3, 0, TAU); c.fill(); };

/* ---------- Viecher ---------- */
const MU = { hell: '#A79BC4', voll: '#64567F', dunkel: '#433859', tief: '#1C152B' }, HE = { hell: '#D6E283', voll: '#86A33C', dunkel: '#54701F', tief: '#1B2810' }, EG = { hell: '#E59A84', voll: '#93394B', dunkel: '#62202F', tief: '#280B17' }, FL = { hell: '#FFC58A', voll: '#E9772E', dunkel: '#A8481A', tief: '#280B17' };
const V_ = {
  fluegel: () => pfad([[0, 0], [-.05, -.16], [.02, -.34], [.16, -.44], [.29, -.4], [.32, -.26], [.2, -.1]]),
  mrumpf: () => pfad(rund(0, 0, .15, .14, 12, .04, .4)), mkopf: () => pfad(rund(0, 0, .15, .145, 12, .03, .7)), hinterS: () => pfad([[.06, -.1], [-.12, -.1], [-.32, .02], [-.42, .2], [-.36, .22], [-.2, .15], [.02, .1]]), hinterV: () => pfad([[-.12, -.06], [.12, -.07], [.13, .12], [.07, .27], [0, .34], [-.07, .27], [-.13, .11]]),
  hechtS: () => pfad([[.47, -.06], [.3, -.13], [.16, -.22], [-.08, -.23], [-.28, -.15], [-.36, -.06], [-.36, .1], [-.24, .17], [.05, .2], [.24, .16], [.43, .06], [.49, 0]]), schwanz: () => pfad([[.06, -.05], [-.04, -.12], [-.14, -.24], [-.1, -.02], [-.15, .22], [-.02, .12], [.06, .06]]), rueckfl: () => pfad([[.1, 0], [.02, -.18], [-.1, -.2], [-.07, -.1], [-.17, -.12], [-.16, 0]]),
  hechtV: () => pfad(beide([[0, -.3], [.16, -.27], [.27, -.12], [.29, .04], [.23, .2], [.1, .28], [0, .29]], .4)), kieferV: () => pfad(beide([[0, .02], [.2, .0], [.25, .08], [.17, .22], [0, .26]], .2)),
  egelfuss: () => pfad(rund(0, 0, .19, .085, 11, .04, .3)), ring: () => pfad(rund(0, 0, .19, .115, 12, .03, .5)), egelkopf: () => pfad(rund(0, 0, .25, .235, 14, .03, .6)), schlund: () => pfad(rund(0, 0, .165, .155, 13, .03, .8)),
  latz: () => pfad([[-.17, -.05], [.16, -.06], [.2, .08], [.12, .2], [0, .235], [-.13, .2], [-.21, .07]]), zahn: () => pfad([[-.026, 0], [.026, 0], [0, .06]]),
};
const V = n => form('v_' + n, V_[n]);
const stelle = (c, n, f, x, y, w = 0, sx = 1, sy = 1, dick = .036) => { c.save(); c.translate(x, y); if (w) c.rotate(w); c.scale(sx, sy); bogen(c, V(n), f, dick, .025); c.restore(); };
function glotz(c, x, y, r, o) {                             // Auge der Viecher: gelbliches Papier, dunkler Punkt
  c.fillStyle = o.rand; c.beginPath(); c.arc(x, y, r + .026, 0, TAU); c.fill(); c.fillStyle = o.weiss || '#FFF6D8'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  if (o.irr) { strich(c, o.rand, r * .32, d => { const k = r * .5; d.moveTo(x - k, y - k); d.lineTo(x + k, y + k); d.moveTo(x + k, y - k); d.lineTo(x - k, y + k); }); return; }
  c.fillStyle = o.punkt || '#17131F'; c.beginPath(); c.arc(x + (o.px || 0) * r * .4, y + (o.py || 0) * r * .4, r * (o.klein ? .34 : .52), 0, TAU); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(x + (o.px || 0) * r * .4 - r * .18, y + (o.py || 0) * r * .4 - r * .2, r * .17, 0, TAU); c.fill();
  if (o.boese) strich(c, o.rand, r * .42, d => { d.moveTo(x - r * 1.15, y - r * (o.boese > 0 ? 1.15 : .45)); d.lineTo(x + r * 1.15, y - r * (o.boese > 0 ? .45 : 1.15)); });
}
function muecke(c, s, q, t, o) {
  const seite = q.r === 2 || q.r === 4, sir = Math.sin(t * 90 + q.id), schlag = o.irr ? .12 : .55 + .45 * sir, auf = o.irr ? .16 : -.1 + Math.sin(t * 5.3 + q.id) * .045, A = { rand: MU.tief, weiss: '#FFB24A', punkt: '#3A1010', irr: o.irr, py: .2 }; c.translate(0, auf);
  const beine = l => { strich(c, MU.tief, .026, d => { for (const [x, y, a, b, e, f] of l) { d.moveTo(x, y); d.lineTo(a, b); d.lineTo(e, f + Math.sin(t * 7 + x * 9) * .02); } }); }, fl = (x, y, w, sx, k) => { c.save(); c.translate(x, y); c.rotate(w); c.scale(sx, 1 * (.55 + .45 * k)); c.fillStyle = 'rgba(253,247,230,.92)'; c.strokeStyle = MU.tief; c.lineWidth = .03; c.lineJoin = 'round'; c.fill(V('fluegel')); c.stroke(V('fluegel')); strich(c, 'rgba(100,86,127,.6)', .014, d => { d.moveTo(.02, -.04); d.lineTo(.18, -.34); d.moveTo(.06, -.08); d.lineTo(.26, -.24); }); c.restore(); }, streifen = l => { strich(c, '#F0E3C2', .042, d => { for (const [a, b, e, f] of l) { d.moveTo(a, b); d.lineTo(e, f); } }); };
  if (seite) {
    if (q.r === 4) c.scale(-1, 1); c.rotate(o.lehn); beine([[-.02, .08, -.12, .2, -.16, .4], [.05, .1, .02, .24, .06, .43], [.12, .08, .2, .2, .17, .38]]); fl(-.03, -.08, -.75, 1, 1 - schlag); stelle(c, 'hinterS', MU, -.02, .02); streifen([[-.13, -.05, -.1, .09], [-.22, 0, -.18, .12], [-.31, .06, -.27, .16]]); stelle(c, 'mrumpf', MU, .02, 0); fl(.02, -.08, -.35, 1, schlag);
    strich(c, MU.tief, .052, d => { d.moveTo(.3, .05); d.lineTo(.46 + o.stoss * .04, .24 - o.stoss * .12); }); strich(c, '#E9772E', .02, d => { d.moveTo(.31, .06); d.lineTo(.44 + o.stoss * .04, .22 - o.stoss * .11); }); stelle(c, 'mkopf', MU, .22, -.05); glotz(c, .25, -.07, .085, { ...A, px: .7, boese: o.irr ? 0 : 1 });
  } else {
    const h = q.r === 1; beine([[-.08, .06, -.22, .16, -.26, .38], [.08, .06, .22, .16, .26, .38], [-.04, .1, -.1, .26, -.08, .43], [.04, .1, .1, .26, .08, .43]]); if (!h) { fl(.05, -.04, .5, 1, schlag); fl(-.05, -.04, -.5, -1, schlag); }
    stelle(c, 'hinterV', MU, 0, .04 + (h ? .02 : 0)); streifen([[-.085, .1, .085, .09], [-.07, .19, .07, .18], [-.04, .27, .04, .265]]); stelle(c, h ? 'mkopf' : 'mrumpf', MU, 0, h ? -.17 : -.02);
    if (h) { stelle(c, 'mrumpf', MU, 0, 0); fl(.03, -.02, .75, 1, schlag); fl(-.03, -.02, -.75, -1, schlag); }
    else { stelle(c, 'mkopf', MU, 0, -.13, 0, 1.12, 1); strich(c, MU.tief, .055, d => { d.moveTo(0, -.06); d.lineTo(.0, .22 + o.stoss * .06); }); strich(c, '#E9772E', .02, d => { d.moveTo(0, -.04); d.lineTo(0, .2 + o.stoss * .06); }); glotz(c, -.095, -.15, .085, { ...A, boese: o.irr ? 0 : 1, px: .3 }); glotz(c, .095, -.15, .085, { ...A, boese: o.irr ? 0 : -1, px: -.3 }); }
  }
}
function zaehne(c, l) { c.fillStyle = '#FFFDF0'; c.strokeStyle = HE.tief; c.lineWidth = .012; for (const [x, y, k] of l) { c.save(); c.translate(x, y); c.scale(1, k); c.fill(V('zahn')); c.stroke(V('zahn')); c.restore(); } }
function hecht(c, s, q, t, o) {
  const seite = q.r === 2 || q.r === 4, wed = Math.sin(t * (o.rennt ? 30 : 8) + q.id) * (o.irr ? .05 : .3), A = { rand: HE.tief, irr: o.irr, klein: 1 }, m = o.maul, welle = (x, y, b) => { strich(c, 'rgba(240,252,246,.9)', .04, d => { for (let i = 0; i < 3; i++) { const X = x - b + i * b * .8; d.moveTo(X, y); d.quadraticCurveTo(X + b * .2, y - .06, X + b * .4, y); d.quadraticCurveTo(X + b * .55, y + .05, X + b * .7, y); } }); };
  if (seite) {
    if (q.r === 4) c.scale(-1, 1); c.translate(o.rennt ? .02 : -o.lehn * .3, .06 + Math.sin(t * 4 + q.id) * .015); c.rotate(o.lehn * (o.rennt ? 0 : .8)); if (o.irr) c.scale(1, -1);
    c.save(); c.translate(-.32, 0); c.scale(1, 1 + wed * .3); c.rotate(wed * .5); bogen(c, V('schwanz'), FL, .034, .02); c.restore(); stelle(c, 'rueckfl', FL, -.08, -.18, -.1);
    bogen(c, V('hechtS'), HE, .036, .035); c.save(); c.clip(V('hechtS')); c.fillStyle = '#F4E9BD'; c.fillRect(-.5, .09, 1.1, .2); c.fillStyle = HE.dunkel; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(-.26 + i * .1, -.1 + (i % 2) * .08, .032, .055, .5, 0, TAU); c.fill(); } c.restore();
    c.beginPath(); c.moveTo(.5, -.02 - m * .1); c.quadraticCurveTo(.3, .0 - m * .02, .16, .05); c.quadraticCurveTo(.3, .08 + m * .16, .46, .06 + m * .16); c.closePath(); c.fillStyle = '#6B1528'; c.fill(); c.strokeStyle = HE.tief; c.lineWidth = .032; c.lineJoin = 'round'; c.stroke(); if (m > .15) zaehne(c, [[.42, -.02 - m * .05, 1], [.34, 0, 1], [.27, .01, .8], [.4, .07 + m * .13, -1], [.31, .07 + m * .08, -1]]); else zaehne(c, [[.4, .01, .8], [.3, .03, .8]]);
    stelle(c, 'rueckfl', FL, -.02, .13, 3.3, .7, .7); glotz(c, .16, -.1, .062, { ...A, px: .6, boese: o.irr ? 0 : 1 }); if (o.rennt) { welle(-.36, .22, .22); welle(-.1, .26, .2); }
  } else {
    const h = q.r === 1; c.translate(0, -.02 + Math.sin(t * 4 + q.id) * .015 - o.lehn * .2); if (h) { stelle(c, 'hechtV', HE, 0, -.02, 0, .92, 1.05); c.fillStyle = HE.dunkel; for (const [x, y] of [[-.13, -.05], [.12, -.08], [-.1, .12], [.13, .1]]) { c.beginPath(); c.ellipse(x, y, .05, .035, .4, 0, TAU); c.fill(); } stelle(c, 'rueckfl', FL, .03, .02, .05, .6, 1.5); c.save(); c.translate(0, .3); c.rotate(1.57 + wed * .5); c.scale(-1, 1); c.scale(.8, 1); bogen(c, V('schwanz'), FL, .034, .02); c.restore(); }
    else { for (const k of [-1, 1]) stelle(c, 'rueckfl', FL, k * .25, .1, k * 1.9, k * .8, .8); stelle(c, 'rueckfl', FL, .02, -.25, 0, .8, .8); stelle(c, 'hechtV', HE, 0, -.02); c.save(); c.translate(0, m * .05); stelle(c, 'kieferV', { ...HE, voll: '#F4E9BD', hell: '#FFFBE6' }, 0, 0, 0, 1, 1 + m * .3); c.restore(); c.beginPath(); c.moveTo(-.22, .02); c.quadraticCurveTo(0, -.06 - m * .08, .22, .02); c.quadraticCurveTo(.0, .1 + m * .3, -.22, .02); c.closePath(); c.fillStyle = '#6B1528'; c.fill(); c.strokeStyle = HE.tief; c.lineWidth = .03; c.stroke(); zaehne(c, [[-.14, -.005 - m * .02, 1], [-.05, -.02 - m * .04, 1.1], [.05, -.02 - m * .04, 1.1], [.14, -.005 - m * .02, 1]].concat(m > .3 ? [[-.08, .1 + m * .08, -1], [.08, .1 + m * .08, -1]] : []));
      glotz(c, -.13, -.15, .068, { ...A, py: .4, px: .3, boese: o.irr ? 0 : 1 }); glotz(c, .13, -.15, .068, { ...A, py: .4, px: -.3, boese: o.irr ? 0 : -1 }); }
    c.fillStyle = 'rgba(120,180,180,.55)'; c.strokeStyle = 'rgba(244,255,248,.85)'; c.lineWidth = .03; c.beginPath(); c.ellipse(0, h ? .2 : .27, .33, .07, 0, 0, Math.PI); c.stroke();
  }
}
function egel(c, s, q, t, o) {
  const seite = q.r === 2 || q.r === 4, k = o.irr ? .1 : .5 + .5 * Math.sin(t * 6 + q.id), sx = q.r === 4 ? -1 : 1; c.scale(sx, 1);
  /* Raupengang: Fuß bleibt, der Bogen streckt sich nach vorn */
  const K = seite ? [.13 + k * .1 + o.stoss * .12 + o.lehn * .3, -.14 + k * .06 + o.stoss * .06] : [0, -.13 + k * .05 + (o.lehn < 0 ? -.05 : 0) + o.stoss * .06], F = seite ? [-.2 + k * .04, .33] : [0, .34], H = seite ? [-.2 - k * .02, -.06 - (1 - k) * .12] : [Math.sin(t * 3 + q.id) * .05, .1]; if (o.irr) { K[1] = .06; H[1] = .08; }
  stelle(c, 'egelfuss', EG, F[0], F[1]); for (let i = 1; i <= 5; i++) { const u = i / 6, x = (1 - u) * (1 - u) * F[0] + 2 * u * (1 - u) * H[0] + u * u * K[0], y = (1 - u) * (1 - u) * F[1] + 2 * u * (1 - u) * H[1] + u * u * K[1], a = Math.atan2((1 - u) * (H[1] - F[1]) + u * (K[1] - H[1]), (1 - u) * (H[0] - F[0]) + u * (K[0] - H[0])) + 1.57; stelle(c, 'ring', i % 2 ? EG : { ...EG, voll: '#B0523F', hell: '#F2B48C' }, x, y, a, .92 + u * .12, 1, .034); }
  const latz = () => { c.save(); c.translate(K[0] + (seite ? .02 : 0), K[1] + .23); c.rotate((seite ? -.3 : 0) + Math.sin(t * 6 + q.id) * .06); flach(c, V('latz'), '#FBF3DF', EG.tief, .03); if (s >= 20) { c.save(); c.clip(V('latz')); c.strokeStyle = 'rgba(47,98,180,.6)'; c.lineWidth = .034; c.beginPath(); for (let i = -2; i < 3; i++) { c.moveTo(i * .085, -.1); c.lineTo(i * .085, .3); c.moveTo(-.3, .08 + i * .085); c.lineTo(.3, .08 + i * .085); } c.stroke(); c.restore(); } c.restore(); };
  if (q.r === 1) { stelle(c, 'egelkopf', EG, K[0], K[1]); strich(c, '#FBF3DF', .05, d => { d.moveTo(K[0] - .2, K[1] + .1); d.quadraticCurveTo(K[0], K[1] + .2, K[0] + .2, K[1] + .1); }); strich(c, EG.dunkel, .03, d => { for (const y of [-.1, -.02]) { d.moveTo(K[0] - .12, K[1] + y); d.quadraticCurveTo(K[0], K[1] + y + .05, K[0] + .12, K[1] + y); } }); return; }
  latz(); c.save(); c.translate(K[0], K[1]); c.rotate(seite ? .1 + o.lehn * .5 : 0); stelle(c, 'egelkopf', EG, 0, 0); const mx = seite ? .06 : 0, g = .9 + o.maul * .22; c.save(); c.translate(mx, .055); c.scale(g * (seite ? .86 : 1), g); flach(c, V('schlund'), '#4A0E1E', EG.tief, .03); strich(c, '#F2A59A', .024, d => d.arc(0, 0, .135, 0, TAU)); for (let i = 0; i < 8; i++) { c.save(); c.rotate(i / 8 * TAU + t * (o.maul > .5 ? 4 : .6)); c.translate(0, -.138); c.scale(1.15, 1.15); c.fillStyle = '#FFFDF0'; c.fill(V('zahn')); c.restore(); } c.restore();
  for (const e of [-1, 1]) glotz(c, mx + e * .11, -.17, .062, { rand: EG.tief, irr: o.irr, klein: 1, px: seite ? .6 : 0, py: .3, boese: o.irr ? 0 : -e }); c.restore();
}
const VIECH = [muecke, hecht, egel], VFARBEN = [[MU.voll, PAPIER, MU.hell, '#FFB24A'], [HE.voll, FL.voll, '#F4E9BD', HE.hell], [EG.voll, '#FBF3DF', EG.hell, '#B0523F']];
function viech(c, typ, s, q, t) {
  const u = q.uhr, o = { lehn: 0, stoss: 0, maul: 0, irr: false, rennt: false }, mal = VIECH[typ] || muecke; let sx = 1, sy = 1;
  if (q.tat === TAT.STIRBT) {
    const k = rampe(u, 0, 42); if (u < 7) { c.save(); c.scale(1 + u * .05, 1 - u * .05); mal(c, s, q, t, { ...o, irr: true }); c.restore(); } c.globalAlpha *= klemme((1 - k) * 2.5, 0, 1); fetzen(c, k, .75, VFARBEN[typ] || VFARBEN[0], 11, .2 + typ * .3, 1.15); if (k < .5) ringe(c, .25, .5, k * 2, 2);
    if (k > .1) { c.save(); c.translate(0, -.1 - k * .5); c.scale(1, 1); c.fillStyle = 'rgba(251,243,223,.85)'; for (const [x, y, r] of [[-.1, 0, .13], [.09, -.03, .15], [0, -.13, .11]]) { c.beginPath(); c.arc(x * (1 + k), y, r * (.5 + k * .7), 0, TAU); c.fill(); } c.restore(); } return;
  }
  if (q.tat === TAT.HOLTAUS) { const k = feder(rampe(u, 0, 18)); o.lehn = -.32 * k; o.maul = k; o.stoss = -.6 * k; c.translate(Math.sin(t * 70) * .018 * k, 0); sx = 1 - .06 * k; sy = 1 + .05 * k; }
  else if (q.tat === TAT.ANGRIFF) { o.rennt = true; o.maul = .8; o.stoss = 1; o.lehn = .1; const waag = q.r === 2 || q.r === 4; sx = waag ? 1.06 : .94; sy = waag ? .94 : 1.06; }
  else if (q.tat === TAT.BETAEUBT) { o.irr = true; o.maul = .25; sy = u < 12 ? 1 - .3 * Math.exp(-u / 4) : .96; c.rotate(Math.sin(t * 3 + q.id) * .07); }
  c.save();
  if (q.tat === TAT.KOMMT) { const k = rampe(u, 14, 58), h = k < .6 ? weich(k / .6) * .45 : .45 + .55 * feder((k - .6) / .4); ringe(c, .3, .42, t * .9 + q.id, 2); c.beginPath(); c.rect(-.7, -1.2, 1.4, 1.52); c.clip(); c.translate(0, (1 - h) * .95); }
  c.translate(0, .4); c.scale(sx, sy); c.translate(0, -.4); mal(c, s, q, t, o); c.restore();
  if (q.tat === TAT.BETAEUBT) schwindel(c, 0, -.42, .3, .075, t + q.id, 3);
}

/* ---------- Gefahrenzonen: 0 Schatten der Landung, 1 Welle, 2 Zunge ---------- */
function zone(c, art, u, heiss, t) {
  if (art === 1) {
    c.fillStyle = heiss ? '#DDF1EC' : `rgba(214,240,236,${.18 + .3 * u})`; c.fillRect(0, 0, 1, 1); const f = t * (heiss ? 2.4 : .8);
    for (let i = -1; i < 4; i++) { const y = i * .3 + (f % 1) * .3, q = form('wellenband', () => { const p = []; for (let k = 0; k <= 12; k++) p.push([k / 12 * 1.2 - .1, Math.sin(k / 12 * 1.2 * TAU * 2) * .045]); for (let k = 12; k >= 0; k--) p.push([k / 12 * 1.2 - .1, .11 + Math.sin(k / 12 * 1.2 * TAU * 2) * .045]); return pfad(p); }); c.save(); c.translate(Math.sin(f * 3 + i) * .04, y); if (heiss) { c.fillStyle = 'rgba(16,70,84,.35)'; c.translate(.015, .04); c.fill(q); c.translate(-.015, -.04); } c.fillStyle = heiss ? (i % 2 ? '#5FA7B4' : '#FFFFFA') : `rgba(255,255,250,${.25 + .45 * u})`; c.fill(q); c.restore(); }
  } else if (art === 2) {
    c.fillStyle = heiss ? '#F2A3AE' : `rgba(232,104,124,${.16 + .3 * u})`; c.fillRect(0, 0, 1, 1); const l = [[.2, .25, .1], [.68, .18, .075], [.45, .55, .12], [.82, .62, .09], [.2, .8, .08], [.6, .88, .07]];
    for (const [x, y, r] of l) { const g = r * (heiss ? 1.25 : .5 + u * .6) * (1 + Math.sin(t * 6 + x * 9) * .12); c.fillStyle = heiss ? '#E8687C' : `rgba(178,58,85,${.3 + .35 * u})`; c.beginPath(); c.ellipse(x, y, g, g * .8, 0, 0, TAU); c.fill(); c.fillStyle = `rgba(255,236,236,${heiss ? .95 : .3 + u * .5})`; c.beginPath(); c.arc(x - g * .3, y - g * .3, g * .28, 0, TAU); c.fill(); }
  } else {
    if (heiss) { c.fillStyle = '#F6FCF6'; c.fillRect(0, 0, 1, 1); c.save(); c.translate(.5, .5); const q = form('platsch', () => { const p = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 2 ? .24 : .52; p.push([Math.cos(a) * r, Math.sin(a) * r]); } return pfad(p); }); c.rotate(t * 3); flach(c, q, '#5FA7B4', '#1D5A68', .04); c.scale(.5, .5); flach(c, q, '#FFFFFA'); c.restore(); }
    else { const r = .2 + .3 * u; c.fillStyle = `rgba(37,36,15,${.16 + .22 * u})`; c.fillRect(0, 0, 1, 1); c.fillStyle = `rgba(20,22,12,${.25 + .35 * u})`; c.beginPath(); c.ellipse(.5, .5, r, r, 0, 0, TAU); c.fill(); c.strokeStyle = `rgba(244,255,248,${.35 + .45 * u})`; c.lineWidth = .035; const k = 1 - (t * 1.6 % 1); c.beginPath(); c.arc(.5, .5, r + k * (.48 - r), 0, TAU); c.stroke(); }
  }
}

/* ---------- Ansichtskarte: er sitzt auf dem Schnipsel und hat ihn für ein Blatt gehalten ---------- */
function blatt(c, x, y, r, z, f, bluete) { c.save(); c.translate(x, y); c.scale(1, .42); const q = form('blatt' + z, () => { const p = rund(0, 0, 1, 1, 17, .04, z, .35); p.splice(0, 1, [.12, .06]); return pfad(p); }); c.scale(r, r); bogen(c, q, f, .035, .05); strich(c, f.dunkel, .03, d => { for (let i = 1; i < 8; i++) { const a = .35 + i / 8 * TAU; d.moveTo(.1, .05); d.lineTo(Math.cos(a) * .8, Math.sin(a) * .8); } }); c.restore(); if (bluete) { c.save(); c.translate(x + r * .45, y - r * .1); for (let i = 0; i < 7; i++) { c.save(); c.rotate((i - 3) * .42); flach(c, form('bluetenblatt', () => pfad([[-.09, 0], [-.11, -.22], [0, -.4], [.11, -.22], [.09, 0]])), i % 2 ? '#F7C5CF' : '#FFE9EC', '#A8536B', .02); c.restore(); } flach(c, form('bluetenkern', () => pfad(rund(0, 0, .1, .07, 9, .05, .4))), '#FFC765', '#A8481A', .02); c.restore(); } }
function rohrkolben(c, x, y, h, w) { c.save(); c.translate(x, y); c.rotate(w); strich(c, '#1B2810', .11, d => { d.moveTo(0, 0); d.lineTo(0, -h); }); strich(c, '#86A33C', .06, d => { d.moveTo(0, 0); d.lineTo(0, -h); }); c.translate(0, -h + .1); bogen(c, form('kolben', () => pfad([[-.1, -.3], [.09, -.32], [.11, .28], [-.11, .3]])), { hell: '#B87A4A', voll: '#7A4526', tief: '#280B17' }, .035, .03); c.restore(); }
function portraet(c, B, H, t) {
  const s = Math.min(B / 8, H / 5.4), w = B / s, h = H / s; c.save(); c.scale(s, s); c.fillStyle = '#F6E3B4'; c.fillRect(0, 0, w, h);
  c.save(); c.translate(w * .5, h * .5 + .1); for (let i = 0; i < 14; i += 2) { const a = i / 14 * TAU + .1, b = a + TAU / 14; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * w, Math.sin(a) * w); c.lineTo(Math.cos(b) * w, Math.sin(b) * w); c.closePath(); c.fillStyle = '#F2D08E'; c.fill(); } c.restore();
  const uferz = form('ufer', () => { const p = [[-1, 9]]; for (let i = 0; i <= 14; i++) p.push([i * 1.0 - 1, (zu(.7, i) - .5) * .34]); p.push([14, 9]); return pfad(p); }), wasserz = form('ufer2', () => { const p = [[-1, 9]]; for (let i = 0; i <= 22; i++) p.push([i * .6 - 1, (i % 2 ? .07 : -.07) + (zu(.2, i) - .5) * .08]); p.push([14, 9]); return pfad(p); });
  c.save(); c.translate(0, h * .5); c.fillStyle = 'rgba(16,40,48,.25)'; c.translate(.05, .07); c.fill(uferz); c.translate(-.05, -.07); c.fillStyle = '#5E8A4A'; c.fill(uferz); c.restore();
  for (const [x, y, l, d] of [[.7, h * .72, 2.4, -.08], [1.15, h * .74, 1.8, .06], [w - .75, h * .72, 2.6, .07], [w - 1.25, h * .74, 1.7, -.05], [w - .35, h * .76, 1.9, .14]]) rohrkolben(c, x, y, l, d + Math.sin(t * 1.3 + x) * .015);
  for (const [k, f] of [[.62, '#8FC0BC'], [.76, '#74ABAC'], [.92, '#578F98']]) { c.save(); c.translate(Math.sin(t * .8 + k * 9) * .08, h * k); c.fillStyle = 'rgba(16,40,48,.22)'; c.translate(.03, -.05); c.fill(wasserz); c.translate(-.03, .05); c.fillStyle = f; c.fill(wasserz); c.restore(); }
  blatt(c, 1.15, h * .86, .75, .3, HE); blatt(c, w - 1.2, h * .9, .8, .7, HE, true); blatt(c, w * .5, h * .83, 2.25, .5, HE);
  c.save(); c.translate(w * .5 + .1, h * .87); c.rotate(-.06); bogen(c, form('kartenrest', () => pfad([[-1.75, -.2], [1.1, -.32], [1.3, -.12], [1.62, -.2], [1.72, .2], [-1.62, .3], [-1.5, .1], [-1.8, .02]])), { hell: '#FFFFFF', voll: '#FFF3D6', tief: '#3A2A1C' }, .035, .06); strich(c, 'rgba(58,42,28,.5)', .03, d => { for (const x of [-1.35, 1]) { d.moveTo(x, -.05); d.lineTo(x + .4, -.07); d.moveTo(x + .03, .08); d.lineTo(x + .3, .06); } }); c.restore();
  c.save(); c.translate(w * .5, h * .43); const g = Math.min(1.78, h * .33); c.scale(g, g); unkerich(c, s * g, { id: 1, r: 3, hp: 10, max: 10, tat: 0, uhr: 30, gross: 2 }, t); c.restore();
  c.save(); const f = t * .7; c.translate(w * .5 + 1.1 * g + Math.sin(f) * .3, h * .24 + Math.cos(f * 1.7) * .14); c.scale(1.05, 1.05); muecke(c, s, { id: 2, r: 4 }, t, { lehn: 0, stoss: 0, maul: 0 }); c.restore(); c.restore();
}

export default {
  viech(c, typ, cx, cy, s, q, t) { c.save(); c.translate(cx, cy); c.scale(s, s); viech(c, typ, s, q, t); c.restore(); },
  boss(c, cx, cy, s, q, t) { c.save(); c.translate(cx, cy); c.scale(s, s); unkerich(c, s, q, t); c.restore(); },
  zone(c, x, y, s, art, u, heiss, t) { c.save(); c.translate(x, y); c.scale(s, s); zone(c, art, u, heiss, t); c.restore(); },
  portraet,
};
