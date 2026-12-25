/* Tasten, Finger und Gamepads. eingabe.lies(platz) liefert je Bild { r, b, a }.
   b und a sind Flanken: Sie werden gesammelt und erst beim Lesen gelöscht, ein kurzer Tipper geht also nie verloren. */
import { speicher } from './speicher.js';

export const HANDGRIFFE = [['hoch', 'Hoch'], ['links', 'Links'], ['runter', 'Runter'], ['rechts', 'Rechts'], ['bombe', 'Bombe'], ['aktion', 'Aktion']];
const VORGABE = {
  links: { hoch: ['KeyW'], links: ['KeyA'], runter: ['KeyS'], rechts: ['KeyD'], bombe: ['Space'], aktion: ['KeyE'] },
  rechts: { hoch: ['ArrowUp'], links: ['ArrowLeft'], runter: ['ArrowDown'], rechts: ['ArrowRight'], bombe: ['Enter', 'NumpadEnter'], aktion: ['ShiftRight'] },
};
const RICHTUNG = { hoch: 1, rechts: 2, runter: 3, links: 4 };
const TASTENNAMEN = { Space: 'Leertaste', Enter: 'Enter', NumpadEnter: 'Enter (Block)', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', ShiftLeft: 'Umschalt', ShiftRight: 'Umschalt rechts', ControlLeft: 'Strg', ControlRight: 'Strg rechts', AltLeft: 'Alt', AltRight: 'Alt Gr', Tab: 'Tab', CapsLock: 'Feststell', Backspace: 'Rück', Delete: 'Entf', Insert: 'Einfg', Home: 'Pos 1', End: 'Ende', PageUp: 'Bild ↑', PageDown: 'Bild ↓', Comma: 'Komma', Period: 'Punkt' };
const DEUTSCH = { KeyZ: 'Y', KeyY: 'Z', Semicolon: 'Ö', Quote: 'Ä', BracketLeft: 'Ü', BracketRight: '+', Minus: 'ß', Equal: '´', Slash: '-', Backquote: '^', Backslash: '#', IntlBackslash: '<' };

/* Eine Quelle ist etwas, womit genau eine Hand (oder ein Gamepad) spielt */
const quelle = () => ({ r: 0, tipp: 0, b: false, a: false, stapel: [], seit: 0 });
let uhr = 0;                                                              // zählt Richtungswechsel, die jüngste Quelle gewinnt
const setzR = (q, r) => { if (q.r !== r) { q.r = r; q.seit = ++uhr; if (r) q.tipp = r; } };   // tipp: kurzer Antipper, gilt mindestens ein Bild lang

/* Aus einem Ausschlag eine von vier Richtungen. Die alte Richtung bleibt, bis die andere Achse deutlich stärker ist. */
export function vierWege(dx, dy, alt, tot) {
  const ax = Math.abs(dx), ay = Math.abs(dy); if (Math.max(ax, ay) < tot) return 0;
  const altW = alt === 2 || alt === 4, altS = alt === 1 || alt === 3, waag = altW ? ay < ax * 1.28 : altS ? ax >= ay * 1.28 : ax >= ay;
  return waag ? (dx > 0 ? 2 : 4) : dy > 0 ? 3 : 1;
}

const liste = v => (Array.isArray(v) ? v.filter(c => typeof c === 'string').slice(0, 2) : null);
function ladeTasten() { const eigen = speicher.lies('tasten', {}) || {}, m = {}; for (const [h, g] of Object.entries(VORGABE)) { m[h] = {}; for (const [k, v] of Object.entries(g)) m[h][k] = liste(eigen[h]?.[k]) || [...v]; } return m; }

export const eingabe = {
  aktiv: false,                                                           // nur im Spiel; in den Menüs gehören die Tasten dem Browser
  quellen: { links: quelle(), rechts: quelle(), finger: quelle() },
  tasten: ladeTasten(),
  geraete: ['alle'],                                                      // Platz → 'alle' | 'links' | 'rechts' | 'pad0'…
  zuletzt: 'tasten',                                                      // 'tasten' | 'finger' | 'pad': wonach sich Bedienhilfen richten
  umlegen: null,                                                          // wartet auf eine neue Taste: code => …
  beiMenue: null, beiPad: null, beiWechsel: null, beiSpruch: null,

  setzeGeraete(g) { this.geraete = g.length ? g : ['alle']; this.loslassen(); },
  /* Welche Quellen gehören diesem Platz? Der erste Platz bekommt außerdem die Finger und alles, was sonst keiner beansprucht. */
  quellenVon(platz) {
    const g = this.geraete[platz]; if (g === undefined) return []; const q = this.quellen, l = [];
    if (g === 'alle' || g === 'links') l.push(q.links); if (g === 'alle' || g === 'rechts') l.push(q.rechts);
    for (const k of Object.keys(q)) if (k.startsWith('pad') && (g === k || (platz === 0 && !this.geraete.includes(k)))) l.push(q[k]);
    if (platz === 0) l.push(q.finger); return l;
  },
  lies(platz) {
    if (platz === 0) this._pads();
    let r = 0, seit = -1, b = false, a = false;
    for (const q of this.quellenVon(platz)) { const w = q.r || q.tipp; if (w && q.seit > seit) { r = w; seit = q.seit; } b ||= q.b; a ||= q.a; q.b = q.a = false; q.tipp = 0; }
    return this.aktiv ? { r, b, a } : { r: 0, b: false, a: false };
  },
  loslassen() { for (const q of Object.values(this.quellen)) { q.r = q.tipp = 0; q.b = q.a = false; q.stapel.length = 0; } this._finger?.weg(); },
  _nutzt(art) { if (this.zuletzt !== art) { this.zuletzt = art; this.beiWechsel?.(art); } },

  /* Tasten */
  _griff(code) { for (const h of ['links', 'rechts']) for (const [k, l] of Object.entries(this.tasten[h])) if (l.includes(code)) return [h, k]; return null; },
  _runter(e) {
    if (this.umlegen) { e.preventDefault(); e.stopPropagation(); const f = this.umlegen; this.umlegen = null; f(e.code === 'Escape' ? null : e.code); return; }
    if (e.key === 'Meta' || e.metaKey || (e.ctrlKey && !this._griff(e.code))) { this.loslassen(); return; }         // Kürzel des Browsers
    if (!this.aktiv || e.target.closest?.('input,textarea,select,dialog')) return;
    if (e.code === 'Escape' || (e.code === 'KeyP' && !this._griff('KeyP'))) { if (!e.repeat) this.beiMenue?.(); e.preventDefault(); return; }
    const g = this._griff(e.code); if (!g) { if (/^Digit[1-8]$/.test(e.code) && !e.repeat) this.beiSpruch?.(+e.code[5] - 1); return; }
    e.preventDefault(); if (e.repeat) return; this._nutzt('tasten'); const q = this.quellen[g[0]], r = RICHTUNG[g[1]];
    if (r) { q.stapel = q.stapel.filter(x => x.code !== e.code); q.stapel.push({ code: e.code, r }); setzR(q, r); } else if (g[1] === 'bombe') q.b = true; else q.a = true;
  },
  _hoch(e) { for (const h of ['links', 'rechts']) { const q = this.quellen[h], n = q.stapel.length; q.stapel = q.stapel.filter(x => x.code !== e.code); if (q.stapel.length !== n) setzR(q, q.stapel.at(-1)?.r || 0); } },
  tastenname(code) { if (!code) return ''; if (TASTENNAMEN[code]) return TASTENNAMEN[code]; const l = this._beschriftung?.get(code); if (l) return l.toUpperCase(); if (/^de/i.test(navigator.language || 'de') && DEUTSCH[code]) return DEUTSCH[code]; return code.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Block '); },
  /* Taste vergeben. War sie schon belegt, tauschen die beiden. Rückgabe: Name des anderen Handgriffs oder '' */
  setzeTaste(hand, griff, code) {
    const l = this.tasten[hand][griff], alt = l[0], war = this._griff(code); if (war && war[0] === hand && war[1] === griff) return '';
    if (war) { const w = this.tasten[war[0]][war[1]]; w[w.indexOf(code)] = alt; } l[0] = code; speicher.setze('tasten', this.tasten);
    return war ? HANDGRIFFE.find(h => h[0] === war[1])[1] : '';
  },
  tastenZurueck() { this.tasten = structuredClone(VORGABE); speicher.setze('tasten', this.tasten); },

  /* Gamepads */
  pads() { return [...(navigator.getGamepads?.() || [])].filter(p => p && p.connected).map(p => ({ id: 'pad' + p.index, name: 'Gamepad ' + (p.index + 1) })); },
  _pads() {
    const da = navigator.getGamepads?.() || [];
    for (let i = 0; i < da.length; i++) {
      const p = da[i], k = 'pad' + i; if (!p || !p.connected) { if (this.quellen[k]) delete this.quellen[k]; continue; }
      const q = this.quellen[k] ||= { ...quelle(), knoepfe: [] }, an = n => !!p.buttons[n]?.pressed, kreuz = an(12) ? 1 : an(15) ? 2 : an(13) ? 3 : an(14) ? 4 : 0;
      const r = kreuz || vierWege(p.axes[0] || 0, p.axes[1] || 0, q.r, 0.42), alt = q.knoepfe, jetzt = p.buttons.map(b => b.pressed), neu = n => jetzt[n] && !alt[n];
      if (r !== q.r) { setzR(q, r); if (r) this._nutzt('pad'); }
      if (neu(0) || neu(3)) { q.b = true; this._nutzt('pad'); } if (neu(1) || neu(2)) { q.a = true; this._nutzt('pad'); }
      if (neu(9) || neu(8)) this.beiMenue?.(k); if (!this.aktiv && (r !== q.menueR || jetzt.some((x, n) => x && !alt[n]))) { q.menueR = r; this.beiPad?.(k, r, neu(0) ? 'ja' : neu(1) ? 'nein' : ''); if (q.b || q.a) q.b = q.a = false; }
      q.knoepfe = jetzt;
    }
  },

  /* Finger: el = { flaeche, stick, knauf, bombe, aktion }, wahl() = { art: 'stick'|'kreuz', links: Linkshänder } */
  richteFinger(el, wahl) {
    const q = this.quellen.finger; let steuer = null; const knopf = new Map(), ruhe = () => { const b = el.stick.getBoundingClientRect(); return [b.left + b.width / 2 - versatz[0], b.top + b.height / 2 - versatz[1], b.width / 2]; }; let versatz = [0, 0], R = 60;
    const zeig = (dx, dy) => { el.stick.style.transform = `translate(${versatz[0]}px,${versatz[1]}px)`; const n = Math.hypot(dx, dy) || 1, f = Math.min(1, R * 0.62 / n); el.knauf.style.transform = `translate(${dx * f}px,${dy * f}px)`; el.stick.dataset.r = q.r; };
    const lenke = (x, y) => {
      let dx = x - steuer.x, dy = y - steuer.y; const n = Math.hypot(dx, dy), max = R * 0.72;
      if (steuer.schwebt && n > max) { const f = (n - max) / n; steuer.x += dx * f; steuer.y += dy * f; versatz[0] += dx * f; versatz[1] += dy * f; dx = x - steuer.x; dy = y - steuer.y; }   // Mitte läuft mit, sonst wird Umkehren träge
      setzR(q, vierWege(dx, dy, q.r, steuer.schwebt ? 9 : R * 0.16)); zeig(dx, dy);
    };
    const an = e => {
      this._nutzt('finger'); const t = e.target.closest('[data-knopf]')?.dataset.knopf;
      if (t) { knopf.set(e.pointerId, t); el[t].classList.add('druck'); q[t === 'bombe' ? 'b' : 'a'] = true; return; }
      const seite = e.clientX < innerWidth / 2; if (seite === !!wahl().links) { nahe(e); return; }
      if (steuer) return; const [mx, my, rad] = ruhe(); R = rad; const kreuz = wahl().art === 'kreuz'; steuer = { id: e.pointerId, x: kreuz ? mx : e.clientX, y: kreuz ? my : e.clientY, schwebt: !kreuz }; versatz = kreuz ? [0, 0] : [e.clientX - mx, e.clientY - my]; el.stick.classList.add('druck'); lenke(e.clientX, e.clientY);
    };
    /* Knapp daneben getippt gilt trotzdem: der nähere der beiden Knöpfe */
    const nahe = e => { let best = null, d = 110; for (const t of ['bombe', 'aktion']) { const b = el[t].getBoundingClientRect(), a = Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2) - b.width / 2; if (b.width && a < d) { d = a; best = t; } } if (best) { knopf.set(e.pointerId, best); el[best].classList.add('druck'); q[best === 'bombe' ? 'b' : 'a'] = true; } };
    const ab = e => {
      if (steuer?.id === e.pointerId) { steuer = null; versatz = [0, 0]; setzR(q, 0); el.stick.classList.remove('druck'); zeig(0, 0); }
      const t = knopf.get(e.pointerId); if (t) { knopf.delete(e.pointerId); if (![...knopf.values()].includes(t)) el[t].classList.remove('druck'); }
    };
    el.flaeche.addEventListener('pointerdown', e => { if (!this.aktiv || e.pointerType === 'mouse' || e.target.closest('#sprueche, #spielknoepfe, #ansage button')) return; e.preventDefault(); an(e); });
    addEventListener('pointermove', e => { if (steuer?.id !== e.pointerId) return; for (const p of e.getCoalescedEvents?.() || []) lenke(p.clientX, p.clientY); lenke(e.clientX, e.clientY); }, { passive: true });
    addEventListener('pointerup', ab); addEventListener('pointercancel', ab);
    for (const n of ['touchstart', 'touchmove']) el.flaeche.addEventListener(n, e => { if (this.aktiv && e.cancelable && !e.target.closest('#sprueche, #spielknoepfe, #ansage button')) e.preventDefault(); }, { passive: false });   // iOS: weder Lupe noch Doppeltipp-Zoom
    this._finger = { weg: () => { steuer = null; versatz = [0, 0]; knopf.clear(); el.bombe.classList.remove('druck'); el.aktion.classList.remove('druck'); el.stick.classList.remove('druck'); zeig(0, 0); } };
  },

  starte() {
    addEventListener('keydown', e => this._runter(e), true); addEventListener('keyup', e => this._hoch(e), true);
    addEventListener('blur', () => this.loslassen()); document.addEventListener('visibilitychange', () => { if (document.hidden) this.loslassen(); });
    addEventListener('contextmenu', e => { if (this.aktiv) e.preventDefault(); }); for (const n of ['gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
    navigator.keyboard?.getLayoutMap?.().then(m => { this._beschriftung = m; }).catch(() => {});                       // nur manche Browser verraten die Beschriftung
    if (matchMedia('(pointer:coarse)').matches) this.zuletzt = 'finger';
  },
};
