/* Anfang und Taktgeber: verbindet Sitzung, Bühne, Ton, Eingabe und Oberfläche. */
import { CFG, STUFEN, FARBEN, HUETE, MAX_PLAETZE } from './konfig.js';
import { WELTIDS } from './welten.js';
import { gastgeben, beitreten } from './sitzung.js';
import { Buehne } from './buehne.js';
import { ton } from './ton.js';
import { eingabe } from './eingabe.js';
import { speicher, reisestand, offeneEtappe } from './speicher.js';
import { JE_KAPITEL, ETAPPEN } from './reise/etappen.js';
import { Schriftzug } from './schriftzug.js';
import { maleBilder, farbwelt, ruhig } from './post.js';
import { Ui, namensvorschlag } from './ui.js';

const $ = s => document.querySelector(s), zahl = n => Math.random() * n | 0;
const EINST = { effekte: 0.8, musik: 0.6, musikAn: false, wackeln: true, vibration: true, fingerart: 'stick', groesse: 1, linkshaender: false, grafik: 'auto' };
const codeAus = () => { const c = (new URLSearchParams(location.search).get('raum') || location.hash.slice(1)).toUpperCase(); return /^[A-Z0-9]{4}$/.test(c) ? c : ''; };
const heil = p => ({ name: String(p?.name || '').trim().slice(0, 14) || namensvorschlag(), farbe: FARBEN[p?.farbe] ? p.farbe : zahl(FARBEN.length), hut: HUETE[p?.hut] !== undefined ? p.hut : 1 + zahl(HUETE.length - 1) });

const app = {
  einst: { ...EINST, ...speicher.lies('einst', {}) }, sitzung: null, geraete: ['alle'], titelwelt: WELTIDS[zahl(WELTIDS.length)],
  modus: ['runden', 'reise'].includes(speicher.lies('modus', '')) ? speicher.lies('modus', '') : speicher.lies('cfg', null) ? 'runden' : 'reise',   // wer zum ersten Mal da ist, sieht die Reise zuerst
  profile: Array.from({ length: MAX_PLAETZE }, (_, i) => heil((speicher.lies('profile', []) || [])[i])),

  setzeProfil(platz, teil) { Object.assign(this.profile[platz], teil); speicher.setze('profile', this.profile); if (this.sitzung) this.sitzung.befehl('profil', platz, teil); else if (platz === 0) this.gewaehlt = true; },
  merkeEinst() { speicher.setze('einst', this.einst); const e = this.einst; ton.laut({ effekte: e.effekte, musik: e.musikAn ? e.musik : 0 }); raender(); },
  brumm(m) { if (this.einst.vibration && eingabe.zuletzt === 'finger') try { navigator.vibrate?.(m); } catch { /* egal */ } },
  befehl(...a) { this.sitzung?.befehl(...a); },
  cfg(teil) {
    const s = this.sitzung; if (!s?.istGastgeber) return; s.befehl('cfg', teil); const c = s.lobby.cfg;
    if (c.modus === 'reise') reisestand.setze({ staerke: c.staerke, begleiter: c.begleiter }); else speicher.setze('cfg', { ...c });   // die beiden Spielarten merken sich ihre Einstellungen getrennt
  },
  rundenCfg() { const c = { ...CFG, ...speicher.lies('cfg', STUFEN.klassisch) }; if (c.modus === 'reise') c.modus = CFG.modus; return c; },
  reiseCfg() { const r = reisestand.lies(); return { modus: 'reise', etappe: offeneEtappe(r.siegel), ...r }; },
  merkeModus(m) { this.modus = m; speicher.setze('modus', m); },
  setzeModus(m) { const s = this.sitzung; if (!s?.istGastgeber || s.lobby.phase !== 'lobby') return; this.merkeModus(m); s.befehl('cfg', m === 'reise' ? this.reiseCfg() : this.rundenCfg()); },
  waehleKapitel(k) { const von = k * JE_KAPITEL, offen = offeneEtappe(reisestand.lies().siegel); this.cfg({ etappe: offen >= von && offen < von + JE_KAPITEL ? offen : von }); },
  /* Liest bei jedem Ereignis mit, damit auch zählt, was im verdeckten Fenster geschafft wird */
  merkeReise([art, nr, ja, siegel]) { if (art === 'etappe' && ja && this.sitzung?.istGastgeber) this.sitzung.befehl('cfg', { siegel: reisestand.geschafft(nr, siegel) }); },

  async eroeffne(online) {
    if (this.dabei) return; this.dabei = true; if (online) ui.beschaeftigt(true, 'Der Raum wird aufgeschlossen …');
    try { this.beginne(await gastgeben({ plaetze: [this.profile[0]], cfg: { ...this.rundenCfg(), ...(this.modus === 'reise' ? this.reiseCfg() : {}) }, online })); } catch (e) { ui.zettel(e.message || 'Der Raum klemmt. Versuch es noch einmal.', 7000); } finally { this.dabei = false; ui.beschaeftigt(false, ''); }
  },
  async trittBei(code) {
    if (this.dabei) return; this.dabei = true; ui.beschaeftigt(true, `Suche Raum ${code} …`); let fehler = '';
    try { this.beginne(await beitreten(code, { plaetze: [this.profile[0]] })); } catch (e) { fehler = e.message || 'Den Raum gibt es gerade nicht.'; $('#code').value = code; history.replaceState(null, '', location.pathname); } finally { this.dabei = false; ui.beschaeftigt(false, ''); } if (fehler) ui.zettel(fehler, 8000);
  },
  /* Aus der Partie allein wird ein Raum im Netz */
  async oeffne() {
    const s = this.sitzung; if (!s || s.code || this.dabei) return; this.dabei = true; ui.zettel('Der Raum wird aufgeschlossen …', 15000);
    try { await s.befehl('oeffnen'); $('#zettel').hidden = true; this.adresse(); } catch (e) { ui.zettel(e.message || 'Das Netz mag gerade nicht.', 7000); } finally { this.dabei = false; }
  },
  beginne(s) { this.sitzung = s; this.geraete = ['alle']; eingabe.setzeGeraete(this.geraete); this.phase = ''; this.profile.slice(0, 1).forEach((p, i) => Object.assign(p, s.plaetze[i] || {})); ui.baueRaum(); this.adresse(); ui.zeige('raum'); $('#raum').scrollTop = 0; },
  adresse() { const c = this.sitzung?.code; history.replaceState(null, '', location.pathname + (c ? '#' + c : '')); },
  linkZu() { const s = this.sitzung; return s?.code ? (s.basis || location.origin + location.pathname) + '#' + s.code : ''; },
  async teilen() {
    const url = this.linkZu(), text = `Schöne Grüße aus dem Tohuwabumm. Komm rüber, Raum ${this.sitzung.code}:`;
    if (navigator.share && matchMedia('(pointer:coarse)').matches) try { await navigator.share({ title: 'Tohuwabumm', text, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); ui.zettel('Link kopiert. Kleb ihn irgendwo hin, wo Leute sind.'); } catch { ui.zettel(url, 12000); }
  },
  /* Zweiter Mensch am selben Gerät: Teilen sich zwei die Tastatur, bekommt der erste die linke Hälfte */
  platzNeu(geraet) { const n = this.sitzung.ids.length; if (n >= MAX_PLAETZE) return; this.sitzung.befehl('platzNeu', { ...this.profile[n] }); if (this.sitzung.ids.length === n) { ui.zettel('Hier passt gerade niemand mehr dazu.'); return; } this.geraete.push(geraet); this.teile(); },
  platzWeg(k) { this.sitzung.befehl('platzWeg', k); this.geraete.splice(k, 1); this.profile.push(...this.profile.splice(k, 1)); this.teile(); },
  teile() { this.geraete[0] = this.geraete.includes('rechts') ? 'links' : 'alle'; eingabe.setzeGeraete(this.geraete); },
  starte() { this.befehl('start'); ton.klick(); },
  verlassen() {
    const s = this.sitzung; if (!s) return; const raus = () => { this.schluss(); }, mitten = !['lobby', 'sieger'].includes(s.lobby.phase), andere = s.code && s.istGastgeber && s.lobby.spieler.some(p => p.ki < 0 && !s.ids.includes(p.id));
    if (andere) ui.frage('Wirklich weg?', 'Der Raum gehört dir. Gehst du, ist für alle Schluss.', 'Raum schließen', raus, 'Dableiben'); else if (mitten) { if (!s.code) this.befehl('pause', true); ui.frage('Wirklich weg?', s.code ? 'Die anderen spielen ohne dich weiter. Deine Figur übernimmt ein Computer.' : s.lobby.cfg.modus === 'reise' ? 'Geschaffte Etappen bleiben geschafft. Diese hier fängt beim nächsten Mal von vorn an.' : 'Diese Partie ist dann verloren.', 'Verlassen', raus, 'Dableiben', () => { if (!s.code && this.sitzung === s) s.befehl('pause', false); }); } else raus();
  },
  schluss(text) { const s = this.sitzung; this.sitzung = null; s?.schliessen(); this.adresse(); ui.zu(); $('#name').value = this.profile[0].name; ui.zeige('titel'); ui.titelfigur.zeig(); wach(false); if (text) ui.zettel(text, 9000); },
  vollbild() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); },
};

farbwelt(app.titelwelt); const ui = new Ui(app); app.ui = ui; const buehne = new Buehne($('#arena')), schriftzug = new Schriftzug($('#schriftzug'));
eingabe.beiMenue = () => ui.menue(); eingabe.beiPad = (k, r, knopf) => ui.padMenue(r, knopf); eingabe.beiSpruch = nr => { if (app.sitzung) app.befehl('spruch', 0, nr); };
eingabe.beiWechsel = art => { document.body.classList.toggle('finger', art === 'finger'); raender(); }; eingabe.starte(); document.body.classList.toggle('finger', eingabe.zuletzt === 'finger');
eingabe.richteFinger({ flaeche: $('#spiel'), stick: $('#stick'), knauf: $('#knauf'), bombe: $('#fbombe'), aktion: $('#faktion') }, () => ({ art: app.einst.fingerart, links: app.einst.linkshaender }));

/* Platz für Bedienung und Punktestand: quer liegt sie neben der Arena, hochkant darunter */
const messlatte = document.createElement('div'); messlatte.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:var(--o) var(--r) var(--u) var(--l)'; document.body.append(messlatte);
function raender() {
  const e = app.einst, b = document.body, finger = eingabe.zuletzt === 'finger', B = innerWidth, H = innerHeight, quer = B > H, flach = quer && H <= 520, m = getComputedStyle(messlatte), [o, r, u, l] = ['Top', 'Right', 'Bottom', 'Left'].map(k => parseFloat(m['padding' + k]) || 0), f = [0.84, 1, 1.18][e.groesse] * (Math.min(B, H) < 350 ? 0.86 : Math.min(B, H) > 700 ? 1.2 : 1);
  b.classList.toggle('haende-links', e.linkshaender); b.dataset.stick = e.fingerart; const sg = 128 * f, bg = 92 * f, ag = bg * 0.72, setz = (k, v) => b.style.setProperty('--' + k, Math.round(v) + 'px'); setz('sg', sg); setz('bg', bg);
  let sx, sy, bx, by, ax, ay; if (quer) { sx = 8 + l; sy = (flach ? 12 : 90) + u; bx = 10 + r; by = (flach ? 14 : 90) + u; ax = 10 + r + (flach ? bg - ag : (bg - ag) / 2); ay = by + bg + 8; } else { const fuss = Math.min(48, Math.max(16, (H - B * 1.05 - 330) / 2)); sx = Math.max(12, B * 0.07) + l; sy = fuss + u; bx = Math.max(12, B * 0.06) + r; by = fuss + 4 + u; ax = bx + bg * 0.95; ay = by + bg * 0.62; }
  if (flach) { ax = 10 + r; } if (e.linkshaender) { sx = B - sg - sx - r + l; bx = B - bg - bx - l + r; ax = quer ? B - ag - ax : B - ag - ax; }
  setz('sx', sx); setz('sy', sy); setz('bx', bx); setz('by', by); setz('ax', ax); setz('ay', ay);
  const mehrere = b.classList.contains('mehrere') ? 46 : 0; let R;
  if (finger && flach) R = { oben: 4 + o, unten: 4 + u, links: sg + 14 + l, rechts: Math.max(bg + 18, 132) + r }; else if (finger && quer) R = { oben: 54 + o, unten: 8 + u + mehrere, links: sg + 20 + l, rechts: bg + 34 + r };
  else if (quer) R = { oben: (flach ? 40 : 52) + o, unten: 6 + u + mehrere, links: 6 + l, rechts: 6 + r }; else R = { oben: 154 + o, unten: (finger ? sy + sg + 14 : 8 + u) + mehrere, links: 2 + l, rechts: 2 + r };
  if (e.linkshaender && finger && quer) [R.links, R.rechts] = [R.rechts - r + l, R.links - l + r]; buehne.setzeRaender(R);
}
addEventListener('resize', raender); addEventListener('orientationchange', () => setTimeout(raender, 250)); new MutationObserver(raender).observe(document.body, { attributes: true, attributeFilter: ['class'] });

/* Bildschirm wachhalten, solange gespielt wird */
let sperre = null; async function wach(ja) { try { if (ja && !sperre && !document.hidden) { sperre = 1; sperre = await navigator.wakeLock?.request('screen'); sperre?.addEventListener('release', () => { sperre = null; }); } else if (!ja && sperre?.release) { sperre.release(); sperre = null; } } catch { sperre = null; } }

/* Ein Takt der Sitzung. Läuft auch ohne Bild weiter, wenn der Gastgeber kurz woanders hinschaut. */
const leer = [];
function takt(dt) {
  const s = app.sitzung; if (!s) return; leer.length = 0; for (let k = 0; k < s.ids.length; k++) leer.push(eingabe.lies(k)); s.tick(dt, leer);
  const z = s.bild(); for (const ev of s.ereignisse()) { app.merkeReise(ev); if (z && !document.hidden) buehne.ereignis(ev, z); ton.ereignis(ev, z, s.ids); ui.ereignis(ev, z, s.ids); } ton.horch?.(z, s.ids);
  if (s.fehler) { const t = s.fehler; app.schluss(t); }
}
function phasen() {
  const s = app.sitzung; if (!s) { ton.musik('titel'); return; } const l = s.lobby, p = l.phase;
  if (l.reise) app.etappe = l.reise.nr;
  if (p !== app.phase || l.runde !== app.runde) { const neu = p !== app.phase, ausRaum = app.phase === 'lobby' || app.phase === 'sieger'; app.phase = p; app.runde = l.runde; bremse.neu(); if (p === 'lobby') { ui.zu(); ui.zeige('raum'); app.sig = ''; wach(false); if (s.istGastgeber && l.cfg.modus === 'reise' && app.etappe >= 0) app.cfg({ etappe: Math.min(app.etappe, offeneEtappe(l.cfg.siegel)) }); app.etappe = -1; }
    else if (p === 'post') { if (ausRaum) ui.zu(); ui.zeige('postkarte'); wach(true); } else if (p === 'sieger') { clearTimeout(app.tg); ui.zu(); ui.telegramm(s); } else { if (ausRaum) ui.zu(); if (p === 'start') { ui.neueRunde(); buehne.setzeWelt(l.welt); if (neu) document.activeElement?.blur(); } ui.zeige('spiel'); raender(); wach(true); } }
  const E = l.cfg.modus === 'reise' && ETAPPEN[l.reise?.nr];
  ton.musik(p === 'lobby' ? (l.cfg.modus === 'reise' ? 'reise' : 'titel') : p === 'sieger' ? 'sieger' : p === 'post' ? 'reise' : E?.ziel === 'boss' ? (E.nr === ETAPPEN.length - 1 ? 'finale' : 'boss') : l.welt);
}
/* Kommt ein Gerät im Spiel nicht mit, malt die Bühne für den Rest dieser Sitzung sparsam. Nur in diese Richtung und nur einmal:
   Zurückschalten würde pendeln, und bei fest 30 Bildern je Sekunde (Stromsparmodus) ändert es ohnehin nichts. */
const bremse = { an: false, ab: 0, summe: 0, abstaende: [],
  neu(warte = 1500) { this.ab = performance.now() + warte; this.summe = 0; this.abstaende.length = 0; },
  miss(jetzt, ms) {
    if (this.an || app.einst.grafik !== 'auto') return; if (document.hidden || ms > 1000 || app.sitzung?.lobby.phase !== 'spiel' || app.sitzung.lobby.pause || $('#blatt').open) { this.neu(500); return; } if (jetzt < this.ab) return;
    this.abstaende.push(ms); this.summe += ms; if (this.summe < 3000) return; const m = this.abstaende.sort((a, b) => a - b)[this.abstaende.length >> 1]; if (m > 24) this.an = true; this.neu(0);
  } };
const sparsam = () => { const g = app.einst.grafik; return g === 'sparsam' || g === 'auto' && (bremse.an || ruhig.matches); };
addEventListener('resize', () => bremse.neu());
let alt = performance.now(), T = 0;
function bild(jetzt) {
  requestAnimationFrame(bild); const ms = jetzt - alt, dt = Math.min(0.1, Math.max(0, ms / 1000)); alt = jetzt; bremse.miss(jetzt, ms); T += dt;
  if (ui.schirm !== 'spiel') eingabe.lies(0); takt(dt); phasen(); const s = app.sitzung;
  if (ui.schirm === 'titel') schriftzug.zeichne(dt); else if (ui.schirm === 'raum') ui.raumTakt(); else if (ui.schirm === 'postkarte') ui.postTakt(); else if (ui.schirm === 'spiel') { const z = s?.bild(); if (z) { buehne.zeichne(z, s.lobby, { ids: s.ids, dt, einst: { wackeln: app.einst.wackeln && !ruhig.matches, sparsam: sparsam() } }); ui.spielTakt(z); } }
  maleBilder(T);
}
/* Verdeckte Fenster bekommen keine Bilder mehr. Ein Gastgeber muss trotzdem weiterrechnen, das übernimmt so lange ein Wecker im Hintergrund. */
let wecker = null; document.addEventListener('visibilitychange', () => {
  const s = app.sitzung; if (document.hidden) { if (s && !s.code && s.lobby.phase === 'spiel' && !$('#blatt').open) ui.menue(); if (s?.code && !wecker) try { wecker = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'], { type: 'text/javascript' }))); let v = performance.now(); wecker.onmessage = () => { const n = performance.now(); takt(Math.min(0.25, (n - v) / 1000)); v = n; }; } catch { wecker = null; } }
  else { wecker?.terminate(); wecker = null; alt = performance.now(); if (ui.schirm === 'spiel') wach(true); }
});
addEventListener('pagehide', e => { if (!e.persisted) app.sitzung?.schliessen(true); });   // true: Mitspieler merkt sich seinen Platz fürs Neuladen
for (const n of ['pointerdown', 'keydown', 'touchend']) addEventListener(n, () => ton.wecke(), { capture: true, passive: true });
document.addEventListener('click', e => { if (e.target.closest('button')) ton.klick(); });

app.merkeEinst(); speicher.setze('profile', app.profile); ui.zeige('titel'); requestAnimationFrame(bild); addEventListener('hashchange', () => { const c = codeAus(); if (c && c !== app.sitzung?.code) { if (app.sitzung) app.schluss(); app.trittBei(c); } });
if (codeAus()) app.trittBei(codeAus());
document.documentElement.dataset.bereit = '1'; if (/^(localhost|127\.)/.test(location.hostname)) window.tohuwabumm = { app, ui, buehne, eingabe, schriftzug, bremse };
