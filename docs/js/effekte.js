/* Teilchen und Wackeln. Fester Vorrat, im Bildtakt entsteht kein neues Objekt.
   Orte in Feldern, z ist die Höhe über dem Boden (ebenfalls in Feldern). */
const N = 460, TAU = Math.PI * 2;
const FUNKE = 0, RAUCH = 1, BROCKEN = 2, STERN = 3, RING = 4, SCHNIPSEL = 5;
const BUNT = ['#ff5a4a', '#ffd23e', '#38b6ff', '#7be07b', '#ff8fc4', '#ffffff'];
const zuf = (a, b) => a + Math.random() * (b - a);

export class Effekte {
  constructor() {
    const f = () => new Float32Array(N);
    this.x = f(); this.y = f(); this.z = f(); this.vx = f(); this.vy = f(); this.vz = f(); this.alter = f(); this.dauer = f(); this.gr = f(); this.dreh = f(); this.vd = f();
    this.art = new Uint8Array(N); this.farbe = new Array(N).fill('#fff'); this.n = 0; this.menge = 1; this.stoss = 0; this.zeit = 0; this.dx = 0; this.dy = 0;
  }
  leere() { this.dauer.fill(0); this.stoss = 0; this.dx = this.dy = 0; }
  /* wackeln: darf das Bild rütteln; menge: 0..1 Teilchenanteil */
  stelle(wackeln, menge) { this.wackelt = wackeln; this.menge = menge; if (!wackeln) this.stoss = 0; }
  neu(art, x, y, z, vx, vy, vz, dauer, gr, farbe) {
    const i = this.n; this.n = (i + 1) % N; this.art[i] = art; this.x[i] = x; this.y[i] = y; this.z[i] = z; this.vx[i] = vx; this.vy[i] = vy; this.vz[i] = vz; this.alter[i] = 0; this.dauer[i] = dauer; this.gr[i] = gr;
    this.dreh[i] = Math.random() * TAU; this.vd[i] = zuf(-9, 9); this.farbe[i] = farbe;
  }
  wackle(kraft) { if (this.wackelt) this.stoss = Math.min(1, this.stoss + kraft); }

  bumm(x, y, weite, farben) {
    this.wackle(0.3 + Math.min(weite, 8) * 0.035); this.neu(RING, x, y, 0, 0, 0, 0, 0.32, 0.9 + Math.min(weite, 6) * 0.12, farben[0]);
    const n = Math.round(12 * this.menge); for (let k = 0; k < n; k++) { const a = zuf(0, TAU), v = zuf(1.5, 5); this.neu(k % 4 === 3 ? STERN : FUNKE, x, y, 0.1, Math.cos(a) * v, Math.sin(a) * v * 0.7, zuf(1, 4.5), zuf(0.3, 0.65), zuf(0.05, 0.11), farben[k % 3]); }
    for (let k = Math.round(4 * this.menge); k > 0; k--) this.neu(RAUCH, x + zuf(-0.3, 0.3), y + zuf(-0.2, 0.2), 0.1, zuf(-0.4, 0.4), 0, zuf(0.4, 1.1), zuf(0.6, 1), zuf(0.2, 0.32), '#4a4350');
  }
  brocken(x, y, f1, f2) { for (let k = Math.round(7 * this.menge); k > 0; k--) this.neu(BROCKEN, x + zuf(-0.3, 0.3), y + zuf(-0.2, 0.2), 0.2, zuf(-2.4, 2.4), zuf(-1, 1.4), zuf(2, 4.6), zuf(0.45, 0.8), zuf(0.09, 0.17), k % 2 ? f1 : f2); }
  staub(x, y, n, farbe = '#efe6d6') { for (let k = Math.ceil(n * this.menge); k > 0; k--) { const a = zuf(0, TAU); this.neu(RAUCH, x + Math.cos(a) * 0.3, y + 0.3 + Math.sin(a) * 0.12, 0, Math.cos(a) * zuf(0.5, 1.6), Math.sin(a) * 0.5, zuf(0.1, 0.5), zuf(0.25, 0.5), zuf(0.08, 0.17), farbe); } }
  qualm(x, y) { for (let k = Math.ceil(12 * this.menge); k > 0; k--) this.neu(RAUCH, x + zuf(-0.3, 0.3), y + zuf(-0.2, 0.1), 0.2, zuf(-0.9, 0.9), 0, zuf(0.6, 1.8), zuf(0.7, 1.4), zuf(0.18, 0.34), k % 3 ? '#4a4350' : '#8d8794'); }
  glitzer(x, y, farbe, n = 8) { for (let k = Math.ceil(n * this.menge); k > 0; k--) { const a = k / n * TAU; this.neu(STERN, x, y, 0.25, Math.cos(a) * 1.8, Math.sin(a) * 1.1, zuf(0.6, 2), zuf(0.35, 0.6), zuf(0.08, 0.13), k % 2 ? farbe : '#fff'); } }
  ring(x, y, farbe, gr = 0.8, dauer = 0.35) { this.neu(RING, x, y, 0.2, 0, 0, 0, dauer, gr, farbe); }
  beben(kraft) { if (this.wackelt) this.stoss = Math.max(this.stoss, kraft); }   // wie wackle, aber viele gleichzeitig schaukeln sich nicht auf
  /* Reise: Treffer sitzt (Sterne und Brocken in alle Richtungen), Abpraller (nur kalte Funken, flach zur Seite), Zerplatzen, Zurückgeholt */
  sterne(x, y, weit, farben, n = 14) { for (let k = Math.ceil(n * this.menge); k > 0; k--) { const a = k / n * TAU + zuf(-0.2, 0.2), v = zuf(2.2, 4.6) * weit; this.neu(k % 3 ? STERN : BROCKEN, x + Math.cos(a) * weit * 0.4, y + Math.sin(a) * weit * 0.3, 0.4, Math.cos(a) * v, Math.sin(a) * v * 0.7, zuf(1.5, 4.5), zuf(0.4, 0.75), zuf(0.1, 0.17), farben[k % farben.length]); } }
  klonk(x, y, weit) { for (let k = Math.ceil(14 * this.menge); k > 0; k--) { const m = k % 2 ? 1 : -1; this.neu(FUNKE, x + m * weit * 0.8, y - 0.2, 0.3, m * zuf(3, 7), zuf(-0.8, 0.8), zuf(0.5, 3), zuf(0.18, 0.38), zuf(0.04, 0.07), k % 3 ? '#cfe0f2' : '#8ea3bd'); } }
  puff(x, y, farben, gross = 1) { this.neu(RING, x, y, 0.1, 0, 0, 0, 0.3, 0.75 * gross, '#fff'); for (let k = Math.ceil(7 * this.menge); k > 0; k--) { const a = k / 7 * TAU; this.neu(RAUCH, x, y, 0.15, Math.cos(a) * 2 * gross, Math.sin(a) * 1.3 * gross, zuf(0.2, 0.9), zuf(0.35, 0.6), zuf(0.14, 0.24) * gross, '#efe6d6'); } for (let k = Math.ceil(8 * this.menge); k > 0; k--) this.neu(k % 2 ? STERN : BROCKEN, x, y, 0.3, zuf(-2.6, 2.6), zuf(-1.6, 1.6), zuf(1.5, 4.2), zuf(0.4, 0.7), zuf(0.08, 0.14), farben[k % farben.length]); }
  knall(x, y, gr, farben) { this.neu(RING, x, y, 0.3, 0, 0, 0, 0.34, gr, farben[0]); for (let k = Math.ceil(8 * this.menge); k > 0; k--) { const a = zuf(0, TAU), v = zuf(1.5, 4.5); this.neu(k % 3 ? FUNKE : STERN, x, y, 0.3, Math.cos(a) * v, Math.sin(a) * v * 0.7, zuf(1, 4), zuf(0.3, 0.6), zuf(0.08, 0.16), farben[k % farben.length]); } for (let k = Math.ceil(3 * this.menge); k > 0; k--) this.neu(RAUCH, x + zuf(-0.3, 0.3), y, 0.4, zuf(-0.5, 0.5), 0, zuf(0.6, 1.4), zuf(0.6, 1), zuf(0.24, 0.4), '#4a4350'); }
  /* Endgegner: schwerer Aufsatz (Staub und Spritzer flach nach außen, Ring am Boden), Hinunterschlucken (alles strömt von x,y nach zx,zy) */
  aufsatz(x, y, weit, staub, farben) {
    this.neu(RING, x, y + weit * 0.3, 0, 0, 0, 0, 0.4, weit * 1.5, staub);
    for (let k = Math.ceil(14 * this.menge); k > 0; k--) { const a = k / 14 * TAU, C = Math.cos(a), S = Math.sin(a); this.neu(RAUCH, x + C * weit * 0.8, y + weit * 0.3 + S * weit * 0.35, 0, C * 4 * weit, S * 2 * weit, zuf(0.1, 0.6), zuf(0.35, 0.6), zuf(0.16, 0.28), staub); if (farben) this.neu(k % 3 ? FUNKE : BROCKEN, x + C * weit * 0.6, y + weit * 0.25 + S * weit * 0.3, 0.1, C * zuf(1.5, 3.6) * weit, S * zuf(0.8, 2) * weit, zuf(2, 5), zuf(0.4, 0.7), zuf(0.08, 0.16), farben[k % farben.length]); }
  }
  schluck(x, y, zx, zy, farben) {
    const T = 0.42, q = 2.5 / (1 - Math.exp(-2.5 * T)); for (let k = Math.ceil(14 * this.menge); k > 0; k--) { const a = k / 14 * TAU, X = x + Math.cos(a) * 0.75, Y = y + Math.sin(a) * 0.55, d = zuf(0.75, 1); this.neu(RAUCH, X, Y, 0.2, (zx - X) * q * d, (zy - Y) * q * d, 0, T, zuf(0.13, 0.24), farben[k % farben.length]); }
  }
  finale(x, y, weit, farben) {
    for (let k = 0; k < 3; k++) this.neu(RING, x, y, 0.3, 0, 0, 0, 0.5 + k * 0.22, weit * (1.1 + k * 0.7), k === 1 ? farben[1] : '#fff'); this.sterne(x, y, weit, farben, 30);
    for (let k = Math.ceil(16 * this.menge); k > 0; k--) { const a = k / 16 * TAU; this.neu(RAUCH, x + Math.cos(a) * weit * 0.5, y + Math.sin(a) * weit * 0.4, 0.3, Math.cos(a) * 4 * weit, Math.sin(a) * 2.6 * weit, zuf(0.3, 1.6), zuf(0.7, 1.3), zuf(0.3, 0.55), k % 3 ? '#5a5260' : '#d9cfc4'); } this.konfetti(x, y, 50);
  }
  zurueck(x, y, farbe) {
    this.neu(RING, x, y, 0, 0, 0, 0, 0.5, 1.5, farbe); this.neu(RING, x, y, 0, 0, 0, 0, 0.35, 0.9, '#fff');
    for (let k = Math.ceil(18 * this.menge); k > 0; k--) { const a = k / 18 * TAU; this.neu(k % 2 ? STERN : SCHNIPSEL, x + Math.cos(a) * 0.45, y + Math.sin(a) * 0.3, 0, Math.cos(a) * 0.6, Math.sin(a) * 0.4, zuf(2.5, 5.5), zuf(0.5, 0.95), zuf(0.09, 0.14), k % 3 ? farbe : '#fff'); }
  }
  konfetti(x, y, n = 26) { for (let k = Math.ceil(n * this.menge); k > 0; k--) this.neu(SCHNIPSEL, x + zuf(-0.3, 0.3), y, 0.6, zuf(-2.2, 2.2), zuf(-0.7, 0.7), zuf(3, 6.5), zuf(1.2, 2.2), zuf(0.08, 0.14), BUNT[k % BUNT.length]); }

  schritt(dt) {
    this.zeit += dt; this.stoss = Math.max(0, this.stoss - dt * 2.6); const w = this.stoss * this.stoss * 0.13; this.dx = w * Math.sin(this.zeit * 71); this.dy = w * Math.sin(this.zeit * 59 + 1.7);
    for (let i = 0; i < N; i++) {
      if (this.alter[i] >= this.dauer[i]) continue; const a = this.art[i]; this.alter[i] += dt;
      this.x[i] += this.vx[i] * dt; this.y[i] += this.vy[i] * dt; this.z[i] += this.vz[i] * dt; this.dreh[i] += this.vd[i] * dt;
      if (a === BROCKEN || a === FUNKE || a === STERN) { this.vz[i] -= 13 * dt; if (this.z[i] < 0) { this.z[i] = 0; this.vz[i] *= -0.4; this.vx[i] *= 0.5; this.vy[i] *= 0.5; } }
      else if (a === SCHNIPSEL) { this.vz[i] = Math.max(-1.3, this.vz[i] - 9 * dt); if (this.z[i] < 0) { this.z[i] = 0; this.vx[i] = this.vy[i] = this.vd[i] = 0; } }
      else if (a === RAUCH) { const r = Math.exp(-2.5 * dt); this.vx[i] *= r; this.vy[i] *= r; }
    }
  }

  /* X0,Y0: Bildpunkt der Mitte von Feld (0,0) */
  male(c, X0, Y0, s) {
    c.save();
    for (let i = 0; i < N; i++) {
      const u = this.alter[i] / this.dauer[i]; if (!(u < 1)) continue;
      const X = X0 + this.x[i] * s, Y = Y0 + (this.y[i] - this.z[i]) * s, g = this.gr[i] * s; c.fillStyle = this.farbe[i];
      switch (this.art[i]) {
        case FUNKE: c.globalAlpha = 1; c.beginPath(); c.arc(X, Y, g * (1 - u * 0.8), 0, TAU); c.fill(); break;
        case RAUCH: c.globalAlpha = 0.5 * (1 - u); c.beginPath(); c.arc(X, Y, g * (0.6 + u * 0.9), 0, TAU); c.fill(); break;
        case BROCKEN: { c.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1; const q = Math.cos(this.dreh[i]) * g * 0.7, p = Math.sin(this.dreh[i]) * g * 0.7; c.beginPath(); c.moveTo(X + q, Y + p); c.lineTo(X - p, Y + q); c.lineTo(X - q, Y - p); c.lineTo(X + p, Y - q); c.fill(); break; }
        case STERN: { c.globalAlpha = 1; const r = g * (1 - u) * 1.5, k = r * 0.28; c.beginPath(); c.moveTo(X, Y - r); c.lineTo(X + k, Y - k); c.lineTo(X + r, Y); c.lineTo(X + k, Y + k); c.lineTo(X, Y + r); c.lineTo(X - k, Y + k); c.lineTo(X - r, Y); c.lineTo(X - k, Y - k); c.fill(); break; }
        case RING: c.globalAlpha = 0.75 * (1 - u); c.strokeStyle = this.farbe[i]; c.lineWidth = Math.max(1, s * 0.13 * (1 - u)); c.beginPath(); c.ellipse(X, Y, g * (0.25 + u), g * (0.25 + u) * 0.8, 0, 0, TAU); c.stroke(); break;
        case SCHNIPSEL: { c.globalAlpha = u > 0.8 ? (1 - u) * 5 : 1; const b = g * Math.cos(this.dreh[i]); c.fillRect(X - b / 2, Y - g * 0.35, b, g * 0.7); break; }
      }
    }
    c.restore();
  }
}
