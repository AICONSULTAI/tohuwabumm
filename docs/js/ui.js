/* Bildschirme: Titel, Raum, Spielanzeige, Telegramm, Bögen. Zeigt nur an und fragt; entschieden wird in main.js (app). */
import { DINGE, DING, FARBEN, HUETE, HUTNAMEN, STUFEN, REGELN, LEIDEN, SPRUECHE, TEAMS, MAX_PLAETZE, MAX_SPIELER, TPS } from './konfig.js';
import { WELTEN, WELT, WELTIDS } from './welten.js';
import { BILDER } from './welten/index.js';
import { ding } from './dingbilder.js';
import { h, zeichen, stempel, bild, bildAendern, farbwelt, zufallsmotiv, reihummotiv, weltname, ruhig } from './post.js';
import { eingabe, HANDGRIFFE } from './eingabe.js';
import { QR } from './qr.js';

const $ = s => document.querySelector(s);
const STAERKEN = ['Schlafmütze', 'Nachbar', 'Nervensäge'];
const NAMEN = ['Gurkenbaron', 'Lady Knödel', 'Sir Brösel', 'Dr. Zwieback', 'Baron Socke', 'Kalle Krümel', 'Wanda Wumms', 'Prof. Pömpel', 'Graf Rettich', 'Olga Ofen', 'Herr Nudel', 'Die Rosine', 'Fritz Fussel', 'Frau Puddel', 'Toni Toast', 'Uwe Unfug', 'Berta Beule', 'Knut Knall'];
export const namensvorschlag = nicht => { const l = NAMEN.filter(n => n !== nicht); return l[Math.random() * l.length | 0]; };
const punktschluessel = (l, p) => (l.cfg.modus === 'alle' ? p.id : 't' + p.team);
const teamname = (l, t) => (l.cfg.modus === 'menschen' ? ['Die Menschen', 'Die Computer'][t] : TEAMS[t]?.name || '');
const zeit = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const grundton = f => (FARBEN[f].id === 'kreide' ? '#A9B4CB' : FARBEN[f].hell);
const farbstil = f => `--fv:${FARBEN[f].voll};--fd:${FARBEN[f].dunkel};--fh:${FARBEN[f].hell}`;

const marke = (inhalt, klasse = '') => h('span', { class: 'marke ' + klasse }, h('span', { class: 'innen' }, inhalt));
/* Eins von mehreren. liste: [[wert, text], …] */
function streifen(name, liste, wert, beiWahl, aus) {
  return h('div', { class: 'streifen', role: 'radiogroup', 'aria-label': name }, liste.map(([v, t]) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(v === wert), 'data-k': name + v, disabled: aus, onclick: () => beiWahl(v) }, t)));
}
/* Neu gebautes bekommt den Fokus zurück, wenn das Alte ihn hatte */
function tausche(wo, ...neu) { const k = wo.contains(document.activeElement) ? document.activeElement.dataset.k : null; wo.replaceChildren(...neu.flat().filter(Boolean)); if (k) wo.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll: true }); }
const dingbild = (id, klasse) => bild((c, t) => { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); ding(x, DING[id], c.width / 2, c.height / 2, c.width * 1.02, t); }, '', {}, klasse);

export class Ui {
  constructor(app) { this.app = app; this.sig = {}; this.schirm = ''; this.baueTitel(); this.baueSpiel(); $('#blatt').addEventListener('close', () => { if ($('#blatt').open) return; /* kommt verspätet: hier liegt schon der nächste Bogen */ const f = this.nachBlatt; this.nachBlatt = null; f?.(); eingabe.umlegen = null; eingabe.aktiv = this.schirm === 'spiel'; }); addEventListener('keydown', e => this.pfeile(e)); }

  zeige(name) {
    if (this.schirm === name) return; this.schirm = name; document.body.dataset.schirm = name; for (const id of ['titel', 'raum', 'spiel', 'telegramm']) $('#' + id).hidden = id !== name && !(id === 'spiel' && name === 'telegramm');
    if (name === 'titel') farbwelt(this.app.titelwelt); if (name === 'raum') this.sig.raum = ''; if (name !== 'spiel') { this.ansage(null); $('#sprueche').hidden = true; } eingabe.aktiv = name === 'spiel' && !$('#blatt').open;
    if (name === 'raum' && eingabe.zuletzt !== 'finger') setTimeout(() => { if (this.schirm === 'raum' && !$('#blatt').open && document.activeElement === document.body) $('.start .anhaenger')?.focus({ preventScroll: true }); }, 120);
  }
  zettel(text, ms = 4200) { const z = $('#zettel'); z.textContent = text; z.hidden = !text; clearTimeout(this._z); this._z = setTimeout(() => { z.hidden = true; }, ms); }

  /* ---------- Figur und Farbe wählen ---------- */
  figurwahl(profil, welt, beiWahl) {
    const c = bild('figur', welt, { farbe: profil().farbe, hut: profil().hut, blick: 3, stimmung: 'normal' }), name = h('span', { class: 'hutname', 'aria-live': 'polite' }), n = HUETE.length;
    const zeig = () => { const p = profil(); name.textContent = HUTNAMEN[p.hut]; bildAendern(c, { opt: { farbe: p.farbe, hut: p.hut, blick: 3, stimmung: 'normal' } }); };
    const dreh = d => { beiWahl({ hut: (profil().hut + d + n) % n }); zeig(); }, feld = marke(c);
    const knopf = (z, d, t) => h('button', { type: 'button', class: 'klein', 'aria-label': t, title: t, onclick: () => dreh(d) }, zeichen(z)); zeig();
    return { teile: [knopf('links', -1, 'Voriger Hut'), feld, knopf('rechts', 1, 'Nächster Hut'), name], zeig };
  }
  farbwahl(wo, farbe, vergeben, beiWahl) {
    tausche(wo, FARBEN.map((f, i) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(i === farbe), 'aria-label': f.name + (vergeben.has(i) ? ' (vergeben)' : ''), title: f.name, 'data-k': 'farbe' + i, class: vergeben.has(i) ? 'vergeben' : '', disabled: vergeben.has(i), stil: farbstil(i), onclick: () => beiWahl(i) }, f.zeichen)));
  }

  /* ---------- Titel ---------- */
  baueTitel() {
    const a = this.app, profil = () => a.profile[0], feld = $('#name'), wahl = this.figurwahl(profil, a.titelwelt, p => a.setzeProfil(0, p)); this.titelfigur = wahl; $('#titelfigur').append(...wahl.teile);
    const farben = () => this.farbwahl($('#titelfarben'), profil().farbe, new Set(), i => { a.setzeProfil(0, { farbe: i }); farben(); wahl.zeig(); }); farben();
    feld.value = profil().name; feld.addEventListener('input', () => a.setzeProfil(0, { name: feld.value.trim() })); feld.addEventListener('blur', () => { if (!feld.value.trim()) { feld.value = namensvorschlag(); a.setzeProfil(0, { name: feld.value }); } }); feld.addEventListener('keydown', e => { if (e.key === 'Enter') feld.blur(); });
    $('#namewuerfeln').append(zeichen('wuerfel')); $('#namewuerfeln').addEventListener('click', () => { feld.value = namensvorschlag(feld.value); a.setzeProfil(0, { name: feld.value }); });
    $('#allein').addEventListener('click', () => a.eroeffne(false)); $('#eroeffnen').addEventListener('click', () => a.eroeffne(true));
    const code = $('#code'); code.addEventListener('input', () => { code.value = code.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); }); $('#mitspielen').addEventListener('submit', e => { e.preventDefault(); if (code.value.length === 4) { code.blur(); a.trittBei(code.value); } else { this.zettel('Der Raumcode hat vier Buchstaben.'); code.focus(); } });
    this.tonknoepfe = []; $('#titelfuss').append(h('button', { type: 'button', class: 'welle', onclick: () => this.anleitung() }, 'So geht’s'), h('button', { type: 'button', class: 'welle', onclick: () => this.einstellungen() }, 'Einstellungen'), this.musikknopf('schub'));
  }
  musikknopf(klasse = '') { const k = h('button', { type: 'button', class: 'welle ' + klasse, onclick: () => { const e = this.app.einst; e.musikAn = !e.musikAn; if (e.musikAn && !e.musik) e.musik = 0.6; this.app.merkeEinst(); this.zeigeTon(); } }); this.tonknoepfe.push(k); this.zeigeTon(); return k; }
  zeigeTon() { const an = this.app.einst.musikAn; this.tonknoepfe = this.tonknoepfe.filter(k => k.isConnected || !k._war); for (const k of this.tonknoepfe) { k._war ||= k.isConnected; k.setAttribute('aria-pressed', String(an)); k.replaceChildren(zeichen('note'), an ? 'Musik an' : 'Musik aus'); } }
  beschaeftigt(ja, text) { for (const k of document.querySelectorAll('#titel .anhaenger')) k.disabled = ja; if (text) this.zettel(text, 15000); else if (!ja) $('#zettel').hidden = true; }

  /* ---------- Raum ---------- */
  baueRaum() {
    const r = this.raum = {}, a = this.app, el = (k, tag, attr, ...kinder) => (r[k] = h(tag, attr, ...kinder));
    r.welten = new Map(['zufall', 'reihum', ...WELTIDS].map(id => { const c = id === 'zufall' ? bild(zufallsmotiv) : id === 'reihum' ? bild(reihummotiv) : bild('karte', id); return [id, h('button', { type: 'button', role: 'radio', 'aria-label': weltname(id), title: weltname(id), 'data-k': 'welt' + id, onclick: () => a.cfg({ welt: id }) }, marke(c))]; }));
    r.weltenwahl = id => { if (r.weltJetzt === id) return; const erst = r.weltJetzt === undefined; r.weltJetzt = id; for (const [k, b] of r.welten) { const an = k === id; b.setAttribute('aria-checked', String(an)); b.querySelector('.stempel')?.remove(); if (an) b.append(stempel({ klasse: erst ? '' : 'frisch' })); } };
    $('#raum').replaceChildren(
      h('header', {}, h('button', { type: 'button', class: 'welle', 'data-k': 'zurueck', onclick: () => a.verlassen() }, zeichen('links'), 'Zurück'), h('button', { type: 'button', class: 'welle', onclick: () => this.anleitung() }, 'So geht’s'), h('button', { type: 'button', class: 'welle', onclick: () => this.einstellungen() }, 'Einstellungen')),
      h('div', { class: 'links' },
        h('section', {}, h('h2', { class: 'frage' }, 'Wohin geht die Reise?'), h('div', { class: 'welten', role: 'radiogroup', 'aria-label': 'Welt' }, [...r.welten.values()]), el('welttext', 'p', { class: 'welttext', 'aria-live': 'polite' })),
        h('section', {}, h('h2', { class: 'frage' }, 'Wie schlimm darf es werden?'), el('stufen', 'div', { class: 'stufen', role: 'radiogroup', 'aria-label': 'Stufe' })),
        h('details', { class: 'fein' }, h('summary', { class: 'welle' }, zeichen('rechts'), 'Das Kleingedruckte', h('small', {}, 'Siege, Zeit, Teams')), el('regler', 'div', { class: 'regler' }))),
      h('div', { class: 'rechts' }, el('anschrift', 'div', { class: 'anschrift' }), h('div', { class: 'leutekasten' }, h('div', { class: 'leutekopf' }, h('h2', { class: 'frage' }, 'Wer kommt mit?'), el('zweiter', 'span')), el('leute', 'ul', { class: 'leute' }), el('besetzung', 'div', { class: 'regler' }))), el('start', 'div', { class: 'start' }));
    this.sig.raum = this.sig.anschrift = this.sig.leute = '';
  }
  raumTakt() {
    const a = this.app, s = a.sitzung, l = s.lobby, cfg = l.cfg, host = s.istGastgeber, r = this.raum;
    const sig = JSON.stringify([cfg, host]); if (sig !== this.sig.raum) { this.sig.raum = sig; this.raumRegeln(cfg, host); }
    const sigA = [s.code, host, a.linkZu(), cfg.welt].join(); if (sigA !== this.sig.anschrift) { this.sig.anschrift = sigA; this.raumAnschrift(s, cfg); }
    const sigL = JSON.stringify([l.spieler.map(p => [p.id, p.name, p.farbe, p.hut, p.team, p.ki, p.verbunden, p.bereit, p.ping > 200]), s.ids, a.geraete, cfg.modus, cfg.fuellen, cfg.staerke, host, r.figurwelt, innerWidth < 1100, innerWidth < 900]); if (sigL !== this.sig.leute) { this.sig.leute = sigL; this.raumLeute(s, l, host); }
  }
  raumRegeln(cfg, host) {
    const a = this.app, r = this.raum, w = WELT[cfg.welt], stufe = Object.keys(STUFEN).find(k => Object.entries(STUFEN[k]).every(([n, v]) => cfg[n] === v)); r.figurwelt = w ? cfg.welt : r.figurwelt || a.titelwelt; farbwelt(r.figurwelt);
    r.weltenwahl(cfg.welt); for (const b of r.welten.values()) b.disabled = !host && b.getAttribute('aria-checked') !== 'true';
    tausche(r.welttext, w ? [h('b', {}, w.name), `${w.text} Es treten an: ${w.figuren}.`] : cfg.welt === 'reihum' ? [h('b', {}, 'Reihum'), 'Jede Runde ein anderer Ort, bis alle acht durch sind.'] : [h('b', {}, 'Zufall'), 'Jede Runde irgendwohin. Nur nie zweimal hintereinander.']);
    const texte = { klassisch: 'Bomben, Blöcke, fertig.', kurios: w ? `${w.eigenheit.name}: ${w.eigenheit.text} Wer raus ist, spukt weiter.` : 'Jeder Ort hat seine Macke. Wer raus ist, spukt am Rand weiter.', irrsinn: 'Wie Kurios, dazu jede Runde eine verrückte Regel.' };
    tausche(r.stufen, Object.keys(STUFEN).map(k => h('button', { type: 'button', role: 'radio', 'aria-checked': String(k === stufe), 'data-k': 'stufe' + k, disabled: !host, onclick: () => a.cfg(STUFEN[k]) }, h('b', {}, { klassisch: 'Klassisch', kurios: 'Kurios', irrsinn: 'Irrsinn' }[k]), h('span', {}, texte[k]))));
    const reg = (t, name, liste, aus) => [h('span', {}, t), streifen(name, liste, cfg[name], v => a.cfg({ [name]: v }), aus || !host)], jn = [[false, 'Nein'], [true, 'Ja']];
    tausche(r.regler, ...reg('Siege bis zum Gesamtsieg', 'siege', [1, 2, 3, 5, 7].map(n => [n, String(n)])), ...reg('Zeit bis zum Torschluss', 'zeit', [60, 90, 120, 180].map(n => [n, zeit(n)])), ...reg('Wer gegen wen', 'modus', [['alle', 'Jeder für sich'], ['teams', 'Zwei Teams'], ['menschen', 'Gegen die Computer']]),
      ...reg('Dinge in den Blöcken', 'dinge', [[0, 'Wenig'], [1, 'Normal'], [2, 'Viel']]), ...reg('Arena', 'arena', [['auto', 'Passend'], ['klein', 'Klein'], ['gross', 'Groß']]), ...reg('Macke der Welt', 'eigenheiten', jn), ...reg('Verrückte Runden', 'verrueckt', [[0, 'Nie'], [1, 'Jede dritte'], [2, 'Immer']]), ...reg('Ausgeschiedene spuken', 'geister', jn));
  }
  raumAnschrift(s, cfg) {
    const a = this.app, r = this.raum, ort = (WELT[cfg.welt] ? WELT[cfg.welt].name.split(' ')[0] : 'UNBEKANNT').toUpperCase(), wo = r.anschrift;
    if (s.code) {
      const link = a.linkZu(), qr = QR.canvas(link, 130);
      tausche(wo, h('div', { role: 'img', 'aria-label': 'Raumcode ' + [...s.code].join(' ') }, stempel({ rund: `POSTAMT ${ort} · RAUM`, mitte: s.code })), qr && h('div', { class: 'qr' }, qr), h('div', { class: 'einladen' }, h('button', { type: 'button', class: 'anhaenger', 'data-k': 'teilen', onclick: () => a.teilen() }, 'Einladung verschicken'), h('span', {}, 'Oder scannen lassen, oder den Code vorlesen.')));
    } else tausche(wo, h('div', { class: 'solo' }, stempel({ rund: `POSTAMT ${ort}`, mitte: 'NIX', unten: 'ZU VERSENDEN' }), h('div', {}, h('p', {}, 'Nur du und die Computer.'), h('button', { type: 'button', class: 'welle', 'data-k': 'oeffnen', onclick: () => a.oeffne() }, 'Leute einladen'))));
  }
  raumLeute(s, l, host) {
    const a = this.app, r = this.raum, eng = innerWidth < (l.cfg.modus === 'teams' ? 1100 : 900), eigen = id => s.ids.indexOf(id);
    const karten = [...l.spieler].sort((x, y) => (x.ki >= 0 && x.verbunden) - (y.ki >= 0 && y.verbunden)).map(p => {
      const k = eigen(p.id), bot = p.ki >= 0 && p.verbunden, was = k >= 0 ? (s.ids.length > 1 ? this.geraetname(a.geraete[k]) : 'Umziehen?') : bot ? STAERKEN[p.ki] : !p.verbunden ? 'Verbindung weg' : p.ping > 200 ? 'Leitung zäh' : 'ist da';
      const m = marke(bild('figur', r.figurwelt, { farbe: p.farbe, hut: p.hut, blick: 3, stimmung: 'normal' })); m.firstChild.style.background = grundton(p.farbe);
      const mitTeam = l.cfg.modus === 'teams', innen = [m, h('span', { class: 'wer' }, p.name), h('span', { class: 'was' }, was, mitTeam && k < 0 ? h('span', { class: 'team', stil: `background:${TEAMS[p.team]?.farbe}` }, TEAMS[p.team]?.name.replace('Team ', '')) : null)];
      return h('li', { class: (k >= 0 ? 'du ' : '') + (p.verbunden ? '' : 'fort') }, k >= 0 ? h('button', { type: 'button', class: 'karte', 'data-k': 'ich' + k, 'aria-label': `${p.name}: Name, Farbe, Hut ändern`, onclick: () => this.umziehen(k) }, innen) : innen,
        mitTeam && k >= 0 ? h('div', { class: 'teamwahl' }, streifen('Team ' + p.name, [[0, 'Senf'], [1, 'Ketchup']], p.team, t => a.befehl('team', k, t))) : null,
        k > 0 ? h('button', { type: 'button', class: 'weg klein', 'aria-label': p.name + ' abmelden', onclick: () => a.platzWeg(k) }, zeichen('zu')) : host && !bot && k < 0 ? h('button', { type: 'button', class: 'weg klein', 'aria-label': p.name + ' rauswerfen', onclick: () => this.frage('Rauswerfen?', `${p.name} landet wieder beim Briefkasten.`, 'Rauswerfen', () => a.befehl('raus', p.id)) }, zeichen('zu')) : null);
    });
    r.leute.classList.toggle('viele', karten.length > 4 || eng); tausche(r.leute, karten); const n = l.cfg.fuellen, m = l.spieler.filter(p => p.ki < 0 || !p.verbunden).length;
    tausche(r.besetzung, h('span', {}, 'Figuren gesamt'), h('div', { class: 'zaehler' }, h('button', { type: 'button', class: 'klein', 'data-k': 'weniger', 'aria-label': 'Weniger Computer', disabled: !host || n <= Math.max(2, m) && n <= m, onclick: () => a.cfg({ fuellen: n - 1 <= Math.max(1, m) ? 0 : n - 1 }) }, zeichen('minus')), h('output', {}, String(l.spieler.length)), h('button', { type: 'button', class: 'klein', 'data-k': 'mehr', 'aria-label': 'Mehr Computer', disabled: !host || l.spieler.length >= MAX_SPIELER, onclick: () => a.cfg({ fuellen: Math.max(l.spieler.length, 1) + 1 }) }, zeichen('plus'))),
      h('span', {}, 'Computer spielen wie'), streifen('staerke', STAERKEN.map((t, i) => [i, t]), l.cfg.staerke, v => a.cfg({ staerke: v }), !host));
    tausche(r.zweiter, s.ids.length < MAX_PLAETZE ? h('button', { type: 'button', class: 'welle', 'data-k': 'neuerplatz', onclick: () => this.neuerPlatz() }, zeichen('plus'), 'Noch wer am Gerät?') : null);
    tausche(r.start, host ? [h('button', { type: 'button', class: 'anhaenger gross', 'data-k': 'los', onclick: () => a.starte() }, 'Los geht’s'), l.spieler.length < 2 ? h('p', {}, 'Ganz allein wird es schnell langweilig. Es kommt ein Computer dazu.') : null] : h('p', { stil: 'font-weight:700' }, 'Gleich geht’s los. Der Gastgeber drückt den Knopf.'));
  }
  geraetname(g) { return g === 'alle' ? 'Tastatur, Finger, Gamepad' : g === 'links' ? 'Tastatur links (WASD)' : g === 'rechts' ? 'Tastatur rechts (Pfeile)' : g?.startsWith('pad') ? 'Gamepad ' + (+g[3] + 1) : ''; }
  neuerPlatz() {
    const a = this.app, frei = [...(a.geraete.includes('rechts') ? [] : [{ id: 'rechts', ...(eingabe.zuletzt === 'finger' ? { name: 'An einer Tastatur', text: 'Falls eine angesteckt ist: Du bleibst beim Finger, der Neue nimmt die Pfeile und Enter.' } : { name: 'An dieser Tastatur', text: 'Du nimmst WASD und Leertaste, der Neue die Pfeile und Enter.' }) }]), ...eingabe.pads().filter(p => !a.geraete.includes(p.id)).map(p => ({ ...p, text: 'Kreuz oder Stick läuft, A legt, B ist die Aktion.' }))];
    this.bogen('Noch jemand an diesem Gerät', [frei.length ? h('div', { class: 'handgriffe' }, frei.map(g => h('div', {}, h('button', { type: 'button', class: 'anhaenger', onclick: () => { this.zu(); a.platzNeu(g.id); } }, g.name), h('p', { stil: 'margin:4px 0 8px' }, g.text)))) : h('p', {}, 'Die Tastatur ist voll.'), h('p', {}, 'Gamepad dabei? Anstecken, eine Taste drücken, diesen Bogen noch einmal öffnen.')], 'schmal');
  }
  umziehen(platz) {
    const a = this.app, s = a.sitzung, ich = () => a.profile[platz], w = this.figurwahl(ich, this.raum.figurwelt, p => a.setzeProfil(platz, p)), feld = h('input', { maxlength: 14, value: ich().name, id: 'name2', autocomplete: 'off', spellcheck: false, oninput: () => { if (feld.value.trim()) a.setzeProfil(platz, { name: feld.value.trim() }); } }), farben = h('div', { class: 'farben', role: 'radiogroup', 'aria-label': 'Farbe' });
    const male = () => { const l = s.lobby.spieler, eigen = l.find(p => p.id === s.ids[platz]), weg = new Set(l.filter(p => p !== eigen && p.ki < 0).map(p => p.farbe)); this.farbwahl(farben, ich().farbe, weg, i => { a.setzeProfil(platz, { farbe: i }); male(); w.zeig(); }); }; male();
    this.bogen('Umziehen', [h('div', { stil: 'display:flex;gap:18px;flex-wrap:wrap;align-items:center;--grund:#fff' }, h('div', { class: 'figurwahl' }, w.teile), h('div', { class: 'angaben', stil: 'flex:1 1 200px' }, h('div', { class: 'zeile' }, h('label', { for: 'name2' }, 'Name'), h('span', { class: 'eingabe' }, feld)), farben)), h('div', { class: 'taten' }, h('button', { type: 'button', class: 'anhaenger', onclick: () => this.zu() }, 'Fertig'))], 'schmal');
  }

  /* ---------- Spiel ---------- */
  baueSpiel() {
    const a = this.app; $('#spielknoepfe').append(...[['spruch', 'Sprüche', () => { if (!($('#sprueche').hidden = !$('#sprueche').hidden)) this.melde(''); }], document.fullscreenEnabled && ['voll', 'Vollbild', () => a.vollbild()], ['menue', 'Menü', () => this.menue()]].filter(Boolean).map(([z, t, f]) => h('button', { type: 'button', class: 'klein', 'aria-label': t, title: t, onclick: e => { e.currentTarget.blur(); f(); } }, zeichen(z))));
    $('#sprueche').append(...SPRUECHE.map((t, i) => h('button', { type: 'button', onclick: () => { $('#sprueche').hidden = true; a.befehl('spruch', 0, i); } }, h('small', {}, String(i + 1)), t)));
    addEventListener('pointerdown', e => { if (!$('#sprueche').hidden && !e.target.closest('#sprueche, #spielknoepfe')) $('#sprueche').hidden = true; }, true);
    $('#fbombe').append(bild((c, t) => { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); BILDER[this.welt || 'teich']?.bombe(x, c.width / 2, c.height * 0.54, c.width * 0.95, t, 0.1); }));
    this.aktionsding = 'schleuder'; $('#faktion').append(bild((c, t) => { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); ding(x, DING[this.aktionsding], c.width / 2, c.height / 2, c.width, t); }));
  }
  neueRunde() { this.sig.stand = this.sig.dinge = this.sig.ansage = ''; }
  spielTakt(z) {
    const a = this.app, s = a.sitzung, l = s.lobby, ich = z.spieler.find(p => p.id === s.ids[0]); if (l.welt && l.welt !== this.welt) { this.welt = l.welt; farbwelt(l.welt); }
    const sig = JSON.stringify([z.spieler.map(p => [p.id, p.name, p.farbe, p.hut, p.lebt, p.team]), l.punkte, l.cfg.modus, l.welt]); if (sig !== this.sig.stand) { this.sig.stand = sig; this.punktestand(z, l, s.ids); }
    const u = $('#uhr'), sek = z.rest / TPS, txt = l.phase === 'start' ? zeit(l.cfg.zeit) : z.rest > 0 ? zeit(sek) : 'Schluss'; if (u.textContent !== txt) { u.textContent = txt; u.classList.toggle('eile', l.phase === 'spiel' && sek <= 10); }
    this.ausruestung(z, s.ids); if (ich) this.aktionsknopf(z, ich); this.ansageTakt(l, s);
    if (l.pause !== this.pause) { this.pause = l.pause; this.melde(l.pause && !s.istGastgeber ? 'Pause. Der Gastgeber holt Kekse.' : '', l.pause ? 1e6 : 0); }
    if (s.hinweis !== this.hinweis) { this.hinweis = s.hinweis; this.melde(s.hinweis || '', s.hinweis ? 1e6 : 0); }
  }
  punktestand(z, l, ids) {
    const teams = l.cfg.modus !== 'alle', eins = p => { const c = bild('figur', l.welt, { farbe: p.farbe, hut: p.hut, blick: 3, stimmung: 'normal', still: true }); return h('div', { class: 'stand' + (ids.includes(p.id) ? ' du' : '') + (p.lebt ? '' : ' raus'), stil: farbstil(p.farbe), 'aria-label': `${p.name}: ${l.punkte[punktschluessel(l, p)] || 0} Siege${p.lebt ? '' : ', ausgeschieden'}` }, h('span', { class: 'kopf' }, c), teams ? null : h('b', {}, String(l.punkte[p.id] || 0)), z.spieler.length <= 5 ? h('i', {}, p.name) : null); };
    const L = [...z.spieler].sort((p, q) => ids.includes(q.id) - ids.includes(p.id)); $('#punktestand').replaceChildren(...(teams ? [0, 1].flatMap(t => [h('div', { class: 'teamstand', stil: `background:${TEAMS[t].farbe}`, title: teamname(l, t) }, String(l.punkte['t' + t] || 0)), ...L.filter(p => p.team === t).map(eins)]) : L.map(eins))); this.ruecke();
  }
  /* Wird es eng, fallen erst die Namen weg, dann rückt die Uhr zur Seite */
  ruecke() { const p = $('#punktestand'), u = $('#uhr'); p.classList.remove('eng'); u.style.marginLeft = ''; if (getComputedStyle(u).transform === 'none') return; const r = () => p.getBoundingClientRect().right + 10 - u.getBoundingClientRect().left; if (r() > 0) p.classList.add('eng'); if (r() > 0) u.style.marginLeft = r() + 'px'; }
  ausruestung(z, ids) {
    const l = ids.map(id => z.spieler.find(p => p.id === id)).filter(Boolean), sig = JSON.stringify(l.map(p => [p.id, p.bomben, p.gelegt, p.weite, p.tempo, p.stiefel, p.schleuder, p.stachel, p.fern, p.schild, p.leiden, Math.ceil((p.leidenRest || 0) / TPS)])); if (sig === this.sig.dinge) return; this.sig.dinge = sig; document.body.classList.toggle('mehrere', l.length > 1);
    /* Leinwände wiederverwenden: sonst entstünden bei jeder gelegten Bombe neue */
    this.dingkiste ||= new Map(); const hol = (k, id) => { let c = this.dingkiste.get(k); if (!c) { c = dingbild(id); bildAendern(c, { opt: { still: true } }); this.dingkiste.set(k, c); } return c; }, teil = (p, id, n) => h('div', { class: 'ding', title: DINGE[DING[id]].name }, hol(p.id + id, id), n === undefined ? null : h('b', {}, String(n)));
    $('#ausruestung').replaceChildren(...l.map(p => h('div', { class: 'satz', stil: farbstil(p.farbe) }, teil(p, 'bombe', Math.max(0, p.bomben - (p.gelegt || 0))), teil(p, 'weite', p.weite), teil(p, 'tempo', p.tempo), ['stiefel', 'schleuder', 'stachel', 'fern', 'schild'].filter(k => p[k]).map(k => teil(p, k)), p.leiden ? h('span', { class: 'leiden' }, `${LEIDEN[p.leiden]?.name} ${Math.ceil(p.leidenRest / TPS)}`) : null)));
  }
  /* Der Aktionsknopf zeigt, was er gerade täte */
  aktionsknopf(z, p) {
    const vor = b => !b.flug && Math.abs(b.x - p.x) + Math.abs(b.y - p.y) < 1.35, was = !p.lebt ? (p.geist ? 'bombe' : '') : p.schleuder && z.bomben.some(vor) ? 'schleuder' : p.stiefel && z.bomben.some(b => b.besitzer === p.id && b.r) ? 'stiefel' : p.fern && z.bomben.some(b => b.besitzer === p.id) ? 'fern' : '';
    const da = was || (p.schleuder ? 'schleuder' : p.fern ? 'fern' : p.stiefel ? 'stiefel' : ''); if (da && da !== this.aktionsding) { this.aktionsding = da; bildAendern($('#faktion canvas'), {}); } const k = $('#faktion'); k.classList.toggle('lahm', !was); k.hidden = !da;
  }
  melde(text, ms = 3000) { const m = $('#meldung'); clearTimeout(this._m); if (text) m.textContent = text; m.classList.toggle('da', !!text); if (text) this._m = setTimeout(() => m.classList.remove('da'), ms); }

  ansage(karte) { $('#ansage').replaceChildren(...(karte ? [karte] : [])); }
  ansageTakt(l, s) {
    const z = Math.ceil(l.restPhase / TPS), sig = l.phase + l.runde; if (sig !== this.sig.ansage) {
      const vor = this.sig.ansage; this.sig.ansage = sig; if (l.phase === 'rundenende') this.melde('');
      if (l.phase === 'start') { const w = WELT[l.welt], r = REGELN.find(x => x.id === l.regel); this.zahl = h('p', { class: 'zahl' }); this.ansage(h('div', { class: 'rundenkarte' }, h('p', { class: 'runde' }, `Runde ${l.runde}`), h('h2', {}, w.name), l.cfg.eigenheiten ? h('p', { class: 'satz' }, `${w.eigenheit.name}: ${w.eigenheit.text}`) : null, r ? h('p', { class: 'regel' }, h('b', {}, r.name), r.text) : null, this.zahl)); }
      else if (l.phase === 'spiel') { if (/^start/.test(vor)) { const los = h('p', { class: 'los' }, 'Los!'); this.ansage(los); setTimeout(() => { if (los.isConnected) this.ansage(null); }, 700); this.tipp(l, s); } else this.ansage(null); }
      else if (l.phase === 'rundenende') setTimeout(() => { if (this.sig.ansage === sig && this.app.sitzung === s) this.rundenende(s.lobby, s); }, ruhig.matches ? 0 : 500); else this.ansage(null);
    }
    if (l.phase === 'start' && this.zahl && this.zahl.textContent !== String(z) && z > 0) { this.zahl.textContent = z; this.zahl.classList.remove('neu'); void this.zahl.offsetWidth; this.zahl.classList.add('neu'); if (z === 1) this.zahl.parentNode.classList.add('knapp'); }
  }
  tipp(l, s) {
    const r = REGELN.find(x => x.id === l.regel), hoch = innerHeight > innerWidth && innerWidth < 700; if (r) this.melde(`${r.name}: ${r.text}`, 4500); else if (l.runde === 1 && hoch && eingabe.zuletzt === 'finger' && !this.app.querGesagt) { this.app.querGesagt = true; this.melde('Quer gehalten ist die Arena größer.', 4500); }
    else if (l.runde === 1 && eingabe.zuletzt === 'tasten' && s.ids.length < 2 && !this.app.tastenGesagt) { this.app.tastenGesagt = true; const t = eingabe.tasten; this.melde(`Laufen mit ${['hoch', 'links', 'runter', 'rechts'].map(k => eingabe.tastenname(t.links[k][0])).join('')} oder Pfeilen, Bombe mit ${eingabe.tastenname(t.links.bombe[0])}.`, 5000); }
  }
  rundenende(l, s) {
    const teams = l.cfg.modus !== 'alle', sieger = l.letzteSieger, figur = id => l.spieler.find(p => p.id === id), wer = !sieger.length ? 'Niemand' : teams ? teamname(l, figur(sieger[0])?.team ?? 0) : figur(sieger[0])?.name || '';
    const kerben = (n, neu) => h('span', { class: 'kerben', 'aria-label': `${n} von ${l.cfg.siege}` }, Array.from({ length: l.cfg.siege }, (_, i) => h('i', { class: (i < n ? 'da' : '') + (neu && i === n - 1 ? ' neu' : '') })));
    const zeilen = teams ? [0, 1].map(t => h('li', {}, h('span', { stil: `width:36px;height:36px;background:${TEAMS[t].farbe}` }), h('span', {}, teamname(l, t)), kerben(l.punkte['t' + t] || 0, sieger.length && figur(sieger[0])?.team === t))) : [...l.spieler].filter(p => !p.wartet).sort((a, b) => (l.punkte[b.id] || 0) - (l.punkte[a.id] || 0)).map(p => h('li', { stil: farbstil(p.farbe) }, bild('figur', l.welt, { farbe: p.farbe, hut: p.hut, blick: 3, stimmung: sieger.includes(p.id) ? 'jubel' : 'normal' }), h('span', {}, p.name), kerben(l.punkte[p.id] || 0, sieger.includes(p.id))));
    this.ansage(h('div', { class: 'rundenkarte' }, h('p', { class: 'runde' }, sieger.length ? `Runde ${l.runde} geht an` : `Runde ${l.runde} gewinnt`), h('h2', {}, wer), sieger.length ? null : h('p', { class: 'satz' }, 'Alle gleichzeitig geplatzt.'), h('ul', { class: 'zwischenstand' }, zeilen), s.istGastgeber ? h('button', { type: 'button', class: 'anhaenger', onclick: () => this.app.befehl('weiter') }, 'Weiter') : null));
  }
  ereignis(ev, z, ids) {
    const [art, a, b] = ev, ich = ids.includes(a);
    if (art === 'torschluss') this.melde('Torschluss! Die Wände kommen näher.', 3000); else if (art === 'leiden' && ich) this.melde(`Pech gehabt: ${LEIDEN[b]?.name}`, 2600);
    else if (art === 'tod' && ich) { this.app.brumm([60, 40, 160]); const l = this.app.sitzung.lobby; if (ids.length < 2 && z?.spieler.some(p => p.lebt && p.id !== a)) this.melde(l.cfg.geister ? 'Du bist raus. Am Rand darfst du weiter ärgern.' : b === a ? 'Selbst erwischt.' : 'Du bist raus.', 3000); }
    else if (art === 'ding' && ich) { this.app.brumm(12); if (ids.length < 2 && DINGE[b]?.max === 1) this.melde(`${DINGE[b].name}: ${DINGE[b].text}`, 2800); } else if (art === 'bumm') { const p = z?.spieler.find(q => q.id === ids[0]); if (p?.lebt && Math.abs(p.x - a) + Math.abs(p.y - b) < 4) this.app.brumm(30); }
  }

  /* ---------- Telegramm ---------- */
  telegramm(s) {
    const l = s.lobby, a = this.app, teams = l.cfg.modus !== 'alle', L = l.letzteSieger.map(id => l.spieler.find(p => p.id === id)).filter(Boolean), p = L.find(q => s.ids.includes(q.id)) || L[0] || l.spieler[0], ich = L.some(q => s.ids.includes(q.id)), punkte = teams ? [0, 1].map(t => l.punkte['t' + t] || 0) : l.spieler.map(q => l.punkte[q.id] || 0);
    const wer = teams ? teamname(l, p.team) : p.name, stand = [...punkte].sort((x, y) => y - x).slice(0, 2).join(':'), STOP = () => h('i', {}, ' stop '), band = (i, ...t) => h('p', { class: 'band' + (i ? '' : ' kopf'), stil: `--n:${i};--w:${[-.8, .5, -.4, .7, -.6, .3, -.5][i % 7]}deg` }, ...t);
    const m = marke(bild('figur', l.welt || 'teich', { farbe: p.farbe, hut: p.hut, blick: 3, stimmung: 'jubel' })); m.firstChild.style.background = grundton(p.farbe); const tag = new Date();
    $('#telegramm').replaceChildren(h('div', { class: 'tg' }, h('header', {}, m, stempel({ rund: `TELEGRAMM · ${(WELT[l.welt]?.name.split(' ')[0] || '').toUpperCase()}`, mitte: `${tag.getDate()}.${tag.getMonth() + 1}.`, unten: `${tag.getHours()}:${String(tag.getMinutes()).padStart(2, '0')}` })),
      band(0, wer, ' ', l.cfg.modus === 'menschen' ? 'gewinnen' : 'gewinnt', ' ', stand), band(1, ich ? 'Hut sitzt noch' : 'Alle anderen nicht', STOP(), ich ? 'Alle anderen beleidigt' : 'Beschwerden bitte schriftlich', STOP()), l.preise.map((q, i) => { const w = l.spieler.find(x => x.id === (q.id ?? q.ids?.[0])); return band(i + 2, h('em', {}, q.titel), ': ', w?.name || '', STOP(), q.text); }),
      h('footer', {}, s.istGastgeber ? [h('button', { type: 'button', class: 'anhaenger gross', id: 'nochmal', onclick: () => a.starte() }, 'Nochmal'), h('button', { type: 'button', class: 'welle', onclick: () => a.befehl('abbruch') }, 'Zurück in den Raum')] : [h('p', { stil: 'font-weight:700' }, 'Der Gastgeber entscheidet, wie es weitergeht.'), h('button', { type: 'button', class: 'welle', onclick: () => a.verlassen() }, 'Raum verlassen')], this.musikknopf())));
    this.zeige('telegramm'); $('#telegramm').scrollTop = 0; setTimeout(() => $('#nochmal')?.focus({ preventScroll: true }), 1800);
  }

  /* ---------- Bögen ---------- */
  bogen(titel, inhalt, klasse = '', nach) {
    const d = $('#blatt'); if (d.open) { this.nachBlatt = null; } this.nachBlatt = nach || null; d.replaceChildren(h('div', { class: 'bogen marke ' + klasse }, h('header', {}, h('h2', {}, titel), h('button', { type: 'button', class: 'klein', 'aria-label': 'Schließen', onclick: () => this.zu() }, zeichen('zu'))), ...inhalt)); if (!d.open) d.showModal(); d.querySelector('.anhaenger.gross')?.focus({ preventScroll: true }); d.firstChild.scrollTop = 0; eingabe.aktiv = false; eingabe.loslassen();
  }
  zu() { const d = $('#blatt'); if (d.open) d.close(); eingabe.aktiv = this.schirm === 'spiel'; eingabe.umlegen = null; }
  frage(titel, text, ja, tu, nein = 'Doch nicht', nach) { this.bogen(titel, [h('p', {}, text), h('div', { class: 'taten' }, h('button', { type: 'button', class: 'anhaenger', onclick: () => { this.zu(); tu(); } }, ja), h('button', { type: 'button', class: 'welle', onclick: () => this.zu() }, nein))], 'schmal', nach); }
  menue() {
    if (this.schirm !== 'spiel') return; $('#sprueche').hidden = true; if ($('#blatt').open) { this.zu(); return; } const a = this.app, s = a.sitzung, host = s.istGastgeber, allein = host && !s.code; if (allein) a.befehl('pause', true);
    this.bogen(allein ? 'Pause' : 'Menü', [h('div', { class: 'handgriffe zwei', stil: 'justify-items:start;margin-top:10px' }, h('button', { type: 'button', class: 'anhaenger gross', onclick: () => this.zu() }, 'Weiterspielen'), host && !allein ? h('button', { type: 'button', class: 'welle', onclick: () => { a.befehl('pause', !s.lobby.pause); this.zu(); } }, s.lobby.pause ? 'Pause beenden' : 'Alle anhalten') : null,
      h('button', { type: 'button', class: 'welle', onclick: () => this.einstellungen() }, 'Einstellungen'), h('button', { type: 'button', class: 'welle', onclick: () => this.anleitung() }, 'So geht’s'), this.musikknopf(), host ? h('button', { type: 'button', class: 'welle', onclick: () => { this.zu(); a.befehl('abbruch'); } }, 'Zurück in den Raum') : null, h('button', { type: 'button', class: 'welle', onclick: () => { this.zu(); a.verlassen(); } }, 'Partie verlassen'))], 'schmal', () => { if (allein && a.sitzung === s) a.befehl('pause', false); eingabe.aktiv = this.schirm === 'spiel'; });
  }
  einstellungen() {
    const a = this.app, e = a.einst, offen = this.nachBlatt, merke = t => { Object.assign(e, t); a.merkeEinst(); this.zeigeTon(); }, wahl = (k, liste) => { const w = h('div'); const m = () => tausche(w, streifen(k, liste, e[k], v => { merke({ [k]: v }); m(); })); m(); return w; }, regler = (k, n) => h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: e[k], 'aria-label': n, oninput: ev => merke({ [k]: +ev.target.value }) }), jn = [[true, 'An'], [false, 'Aus']], tasten = h('div', { class: 'tasten' });
    const maleTasten = () => tausche(tasten, h('b', {}, ''), h('b', {}, 'Links'), h('b', {}, 'Rechts'), HANDGRIFFE.flatMap(([k, n]) => [h('b', {}, n), ...['links', 'rechts'].map(hand => h('button', { type: 'button', 'data-k': hand + k, onclick: ev => { const b = ev.currentTarget; b.textContent = 'Taste drücken …'; b.classList.add('wartet'); eingabe.umlegen = code => { if (code) { const o = eingabe.setzeTaste(hand, k, code); if (o) this.zettel(`Getauscht mit „${o}“.`); } maleTasten(); }; } }, eingabe.tastenname(eingabe.tasten[hand][k][0])))])); maleTasten();
    this.bogen('Einstellungen', [h('h3', {}, 'Ton'), h('div', { class: 'regel2' }, h('span', {}, 'Musik'), wahl('musikAn', jn), h('span', {}, 'Musik: Lautstärke'), regler('musik', 'Lautstärke Musik'), h('span', {}, 'Rumms und Geräusche'), regler('effekte', 'Lautstärke Geräusche')),
      h('h3', {}, 'Bild und Gefühl'), h('div', { class: 'regel2' }, h('span', {}, 'Bild wackelt bei Explosionen'), wahl('wackeln', jn), h('span', {}, 'Handy brummt'), wahl('vibration', jn), h('span', {}, 'Grafik'), wahl('grafik', [['auto', 'Automatisch'], ['schoen', 'Schön'], ['sparsam', 'Sparsam']])),
      h('h3', {}, 'Mit dem Finger'), h('div', { class: 'regel2' }, h('span', {}, 'Laufen mit'), wahl('fingerart', [['stick', 'Schiebestick'], ['kreuz', 'Steuerkreuz']]), h('span', {}, 'Knopfgröße'), wahl('groesse', [[0, 'Klein'], [1, 'Mittel'], [2, 'Groß']]), h('span', {}, 'Bombenknopf'), wahl('linkshaender', [[false, 'Rechts'], [true, 'Links']])),
      h('h3', {}, 'Tasten'), h('p', { stil: 'margin-bottom:9px' }, 'Wer allein spielt, darf beide Hälften benutzen. Zu zweit nimmt jeder eine.'), tasten, h('div', { class: 'taten' }, h('button', { type: 'button', class: 'anhaenger', onclick: () => this.zu() }, 'Fertig'), h('button', { type: 'button', class: 'welle', onclick: () => { eingabe.tastenZurueck(); maleTasten(); } }, 'Tasten zurücksetzen'))], '', offen);
  }
  anleitung() {
    const t = eingabe.tasten, n = (h_, k) => eingabe.tastenname(t[h_][k][0]), k = x => h('kbd', {}, x), hand = [h('p', {}, h('b', {}, 'Handy: '), 'Links irgendwo aufsetzen und schieben, rechts sind Bombe und Aktion.')], finger = eingabe.zuletzt === 'finger';
    this.bogen('So geht’s', [h('p', {}, 'Bombe legen, um die Ecke rennen, abwarten. Weiche Blöcke zerfallen, darunter liegen Dinge. Wer als Letzter steht, gewinnt die Runde. Trödeln hilft nicht: Nach Ablauf der Zeit rücken die Wände näher.'),
      h('h3', {}, 'Steuerung'), h('div', { class: 'handgriffe' }, finger ? hand : null, h('p', {}, k(['hoch', 'links', 'runter', 'rechts'].map(x => n('links', x)).join(' ')), ' laufen, ', k(n('links', 'bombe')), ' Bombe, ', k(n('links', 'aktion')), ' Aktion'), h('p', {}, k(['hoch', 'links', 'runter', 'rechts'].map(x => n('rechts', x)).join(' ')), ' laufen, ', k(n('rechts', 'bombe')), ' Bombe, ', k(n('rechts', 'aktion')), ' Aktion'), finger ? null : hand, h('p', {}, h('b', {}, 'Gamepad: '), 'Kreuz oder Stick läuft, A ist die Bombe, B die Aktion.'), h('p', {}, 'Die Aktion macht, was deine Ausrüstung hergibt: Bombe werfen, rollende Bombe anhalten oder aus der Ferne zünden.')),
      h('h3', {}, 'Was in den Blöcken steckt'), h('ul', { class: 'dinge' }, DINGE.map(d => h('li', {}, dingbild(d.id), h('span', {}, h('b', {}, d.name), d.text)))), h('div', { class: 'taten' }, h('button', { type: 'button', class: 'anhaenger', onclick: () => this.zu() }, 'Verstanden'))], '', this.nachBlatt);
  }

  /* Pfeiltasten und Gamepad springen zum nächsten Knopf in der Richtung */
  pfeile(e) { const r = { ArrowUp: 1, ArrowRight: 2, ArrowDown: 3, ArrowLeft: 4 }[e.key]; if (!r || eingabe.aktiv || e.defaultPrevented || /^(INPUT|SUMMARY)$/.test(e.target.tagName) && (e.target.type === 'range' || r % 2 === 0)) return; if (this.springe(r)) e.preventDefault(); }
  springe(r) {
    const wo = $('#blatt').open ? $('#blatt') : $('#' + this.schirm), l = [...(wo?.querySelectorAll('button:not(:disabled),input,summary') || [])].filter(x => x.offsetParent && x.tabIndex >= 0), jetzt = document.activeElement; if (!l.length) return false; if (!l.includes(jetzt)) { l[0].focus(); return true; }
    const a = jetzt.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, d = 1e9;
    for (const x of l) { if (x === jetzt) continue; const b = x.getBoundingClientRect(), dx = b.left + b.width / 2 - ax, dy = b.top + b.height / 2 - ay, vor = r === 1 ? -dy : r === 2 ? dx : r === 3 ? dy : -dx, quer = r % 2 ? Math.max(0, Math.abs(dx) - (a.width + b.width) / 2) : Math.max(0, Math.abs(dy) - (a.height + b.height) / 2); if (vor < 4) continue; const w = vor + quer * 3; if (w < d) { d = w; best = x; } }
    if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); } return true;
  }
  padMenue(r, knopf) { if (r) this.springe(r); if (knopf === 'ja') { const x = document.activeElement; if (x && x !== document.body) x.click(); else this.springe(3); } if (knopf === 'nein' && $('#blatt').open) this.zu(); }
}
