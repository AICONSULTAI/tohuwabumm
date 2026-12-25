/* Was der Browser sich merkt. Im privaten Fenster oder bei gesperrtem Speicher gilt es nur bis zum Neuladen. */
const VOR = 'tohuwabumm.', notiz = new Map();
export const speicher = {
  lies(k, sonst) { try { const v = localStorage.getItem(VOR + k); if (v !== null) return JSON.parse(v); } catch { /* gesperrt oder kaputt */ } return notiz.has(k) ? notiz.get(k) : sonst; },
  setze(k, v) { notiz.set(k, v); try { localStorage.setItem(VOR + k, JSON.stringify(v)); } catch { /* gesperrt */ } },
};

/* Fortschritt der Reise, liegt beim Gastgeber. siegel: ein Zeichen je Etappe ab der ersten, '0' offen, '1' bis '3' geschafft. */
const LAENGE = 32, ganz = (v, max, sonst) => (Number.isInteger(v) && v >= 0 && v <= max ? v : sonst);
export const offeneEtappe = siegel => { const n = String(siegel || '').search(/[^1-3]/); return Math.min(LAENGE - 1, n < 0 ? String(siegel || '').length : n); };   // die nächste, die noch keiner geschafft hat
export const reisestand = {
  lies() { const r = speicher.lies('reise', null), s = typeof r?.siegel === 'string' && /^[0-3]*$/.test(r.siegel) ? r.siegel.slice(0, LAENGE) : ''; return { siegel: s, staerke: ganz(r?.staerke, 2, 1), begleiter: ganz(r?.begleiter, 3, 0) }; },
  setze(teil) { speicher.setze('reise', { ...this.lies(), ...teil }); },
  /* Merkt sich das bessere Siegel. Wer hier spielt, durfte es: Lücken davor gelten als geschafft. */
  geschafft(nr, n) { const l = [...this.lies().siegel.padEnd(nr, '1')].map((z, i) => (i < nr && z === '0' ? '1' : z)); l[nr] = String(Math.max(+l[nr] || 0, Math.min(3, Math.max(1, n | 0)))); const siegel = l.join('').slice(0, LAENGE); this.setze({ siegel }); return siegel; },
};
