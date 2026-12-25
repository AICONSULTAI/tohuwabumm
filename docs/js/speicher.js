/* Was der Browser sich merkt. Im privaten Fenster oder bei gesperrtem Speicher gilt es nur bis zum Neuladen. */
const VOR = 'tohuwabumm.', notiz = new Map();
export const speicher = {
  lies(k, sonst) { try { const v = localStorage.getItem(VOR + k); if (v !== null) return JSON.parse(v); } catch { /* gesperrt oder kaputt */ } return notiz.has(k) ? notiz.get(k) : sonst; },
  setze(k, v) { notiz.set(k, v); try { localStorage.setItem(VOR + k, JSON.stringify(v)); } catch { /* gesperrt */ } },
};
