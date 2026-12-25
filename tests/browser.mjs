/* Ganze Partien im echten Browser: ein Laptop eröffnet, zwei Handys (quer und hochkant) treten bei.
     node tests/browser.mjs            über den eigenen Server (WebSocket)
     node tests/browser.mjs --direkt   ohne Server, Browser zu Browser wie auf der GitHub-Seite (braucht 0.peerjs.com)
     node tests/browser.mjs --url <adresse>   gegen eine laufende Seite, z. B. die veröffentlichte
     --bilder <ordner>                 legt Bildschirmfotos ab */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict'; import { spawn, execSync } from 'node:child_process'; import { createRequire } from 'node:module';
const req = createRequire(import.meta.url); let pw; try { pw = req('playwright'); } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); }
const u = process.argv.indexOf('--url'), ZIEL = u > 0 ? process.argv[u + 1] : '', DIREKT = !!ZIEL || process.argv.includes('--direkt'), k = process.argv.indexOf('--bilder'), ORDNER = k > 0 ? process.argv[k + 1] : '', WELT = process.env.WELT || 'reihum', STUFE = JSON.parse(process.env.STUFE || '{}');
const docs = path.resolve(import.meta.dirname, '../docs'), ART = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const pause = ms => new Promise(r => setTimeout(r, ms)), port = 8200 + Math.floor(Math.random() * 700); let server, kind;
if (ZIEL) { /* läuft schon woanders */ } else if (DIREKT) server = http.createServer((q, a) => { let p = path.join(docs, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (p.endsWith('/')) p += 'index.html'; if (!p.startsWith(docs) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'content-type': ART[path.extname(p)] || 'application/octet-stream' }); a.end(fs.readFileSync(p)); }).listen(port);
else { kind = spawn(process.execPath, [path.resolve(import.meta.dirname, '../server/local.mjs')], { env: { ...process.env, PORT: String(port) }, stdio: 'ignore' }); await pause(700); }

const url = ZIEL || `http://localhost:${port}/`, browser = await pw.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), fehler = [], seiten = [];
const foto = async (s, name) => { if (ORDNER) { fs.mkdirSync(ORDNER, { recursive: true }); await s.screenshot({ path: path.join(ORDNER, name + '.png') }); } };
const cfg = { welt: WELT, siege: 1, zeit: 60, arena: 'auto', modus: 'alle', fuellen: 5, staerke: 1, dinge: 2, eigenheiten: false, verrueckt: 0, geister: false, ...STUFE };
async function geraet(name, farbe, opt) {
  const kontext = await browser.newContext(opt), s = await kontext.newPage(); s.name = name; seiten.push(s);
  if (ZIEL) await kontext.route(/\/js\/main\.js/, async w => { const r = await w.fetch(), t = await r.text(), n = t.replace(/if \(\/\^\(localhost[^)]*\)\/\.test\(location\.hostname\)\) /, ''); assert.notEqual(n, t, 'Prüffenster in main.js nicht gefunden'); await w.fulfill({ response: r, body: n }); });   // das Prüffenster öffnet sich sonst nur auf localhost
  s.on('pageerror', e => fehler.push(`${name}: ${e.message}`)); s.on('console', m => m.type() === 'error' && !/favicon|ERR_|status of 404/.test(m.text()) && fehler.push(`${name} Konsole: ${m.text()}`));
  await s.addInitScript(([p, c]) => { localStorage.setItem('tohuwabumm.profile', JSON.stringify([p])); localStorage.setItem('tohuwabumm.cfg', JSON.stringify(c)); localStorage.setItem('tohuwabumm.einst', JSON.stringify({ musikAn: true })); }, [{ name, farbe, hut: farbe + 1 }, cfg]); return s;
}
const schirm = s => s.evaluate(() => document.body.dataset.schirm), warteAuf = (s, was, ms = 20000) => s.waitForFunction(w => document.body.dataset.schirm === w, was, { timeout: ms });
const bunt = s => s.evaluate(() => { const a = document.querySelector('#arena'), t = document.createElement('canvas'); t.width = 40; t.height = 24; const c = t.getContext('2d'); c.drawImage(a, 0, 0, 40, 24); const d = c.getImageData(0, 0, 40, 24).data, f = new Set(); for (let i = 0; i < d.length; i += 4) f.add((d[i] >> 4) << 8 | (d[i + 1] >> 4) << 4 | d[i + 2] >> 4); return f.size; });

let ende = 1;
try {
  const laptop = await geraet('Laptop-Lotte', 0, { viewport: { width: 1280, height: 800 } }), quer = await geraet('Quer-Kurt', 1, { ...pw.devices['Pixel 7 landscape'] }), hoch = await geraet('Hoch-Heidi', 2, { ...pw.devices['iPhone 14'], defaultBrowserType: undefined });
  await laptop.goto(url); await foto(laptop, '1-titel'); await laptop.click('#eroeffnen'); await warteAuf(laptop, 'raum'); await laptop.waitForFunction(() => /^#[A-Z]{4}$/.test(location.hash), null, { timeout: 20000 });
  const code = await laptop.evaluate(() => location.hash.slice(1)); console.log(`ok  Raum ${code} steht (${DIREKT ? 'direkt' : 'Server'})`);
  await quer.goto(url + '#' + code); await warteAuf(quer, 'raum', 30000); console.log('ok  Handy quer kommt über den Link in den Raum');
  await hoch.goto(url); await hoch.fill('#code', code.toLowerCase()); await hoch.click('#mitspielen button'); await warteAuf(hoch, 'raum', 30000); console.log('ok  Handy hochkant tippt den Code ein');
  const platz = s => s.evaluate(() => window.tohuwabumm.app.sitzung.ids[0]), alt = await platz(quer); await quer.reload(); await warteAuf(quer, 'raum', 30000); assert.equal(await platz(quer), alt, 'nach dem Neuladen ein anderer Platz'); console.log('ok  Neuladen behält den Platz');
  for (const s of seiten) await s.waitForFunction(() => ['Laptop-Lotte', 'Quer-Kurt', 'Hoch-Heidi'].every(n => document.querySelector('#raum').textContent.includes(n) || [...document.querySelectorAll('#raum input')].some(i => i.value === n)), null, { timeout: 10000 }); console.log('ok  alle sehen alle');
  assert.equal(await quer.locator('[data-k=los]').count(), 0, 'nur der Gastgeber darf starten'); await foto(laptop, '2-raum-laptop'); await foto(quer, '2-raum-quer'); await foto(hoch, '2-raum-hoch');

  await laptop.click('[data-k=los]'); for (const s of seiten) await warteAuf(s, 'spiel'); await pause(1500); for (const s of seiten) await foto(s, '3-start-' + s.name); await pause(2500);
  for (const s of seiten) assert.ok(await bunt(s) > 20, `${s.name}: die Arena bleibt leer`); console.log('ok  Partie läuft auf allen drei Geräten');
  // Alle zappeln: Laptop mit Tasten, Handys mit dem Finger auf Stick und Bombenknopf
  const tasten = ['KeyW', 'KeyA', 'KeyS', 'KeyD']; let bilder = 0, fertig = false; const t0 = Date.now(), finger = async s => { const st = await s.locator('#stick').boundingBox(), fb = await s.locator('#fbombe').boundingBox(); assert.ok(st && fb, s.name + ': Fingerbedienung fehlt'); return { st, fb, cdp: await s.context().newCDPSession(s) }; };
  const F = new Map([[quer, await finger(quer)], [hoch, await finger(hoch)]]);
  while (Date.now() - t0 < 200000) {
    const da = await Promise.all(seiten.map(schirm)); if (da.every(x => x === 'telegramm')) { fertig = true; break; }
    if (da[0] === 'spiel') { const t = tasten[Math.random() * 4 | 0]; await laptop.keyboard.down(t); await pause(180); if (Math.random() < 0.3) await laptop.keyboard.press('Space'); await laptop.keyboard.up(t); }
    for (const [s, { st, fb, cdp }] of F) if (await schirm(s) === 'spiel') {
      const w = (Math.random() * 4 | 0) * Math.PI / 2, x = st.x + st.width / 2, y = st.y + st.height / 2, stelle = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
      await stelle('touchStart', [{ x, y, id: 1 }]); await stelle('touchMove', [{ x: x + Math.cos(w) * 45, y: y + Math.sin(w) * 45, id: 1 }]); await pause(160);
      if (Math.random() < 0.3) await stelle('touchStart', [{ x: x + Math.cos(w) * 45, y: y + Math.sin(w) * 45, id: 1 }, { x: fb.x + fb.width / 2, y: fb.y + fb.height / 2, id: 2 }]); await stelle('touchEnd', []);
    }
    if (bilder < 2 && Date.now() - t0 > 6000 * (bilder + 1)) { bilder++; for (const s of seiten) await foto(s, `4-spiel${bilder}-${s.name}`); }
  }
  assert.ok(fertig, 'Partie kommt auf allen Geräten zum Ergebnis: ' + (await Promise.all(seiten.map(schirm))).join(', ')); await pause(1200); for (const s of seiten) await foto(s, '5-telegramm-' + s.name); console.log('ok  Ergebnis auf allen Geräten');
  await laptop.click('#nochmal'); for (const s of seiten) await warteAuf(s, 'spiel'); console.log('ok  Nochmal startet bei allen'); await pause(3800);
  const solo = await geraet('Solo-Susi', 3, { viewport: { width: 1000, height: 700 } }); await solo.goto(url); await solo.click('#allein'); await warteAuf(solo, 'raum'); await solo.click('[data-k=los]'); await warteAuf(solo, 'spiel'); await pause(400); await solo.keyboard.press('Escape'); await solo.click('text=Partie verlassen'); await pause(400);
  assert.deepEqual(await solo.evaluate(() => [window.tohuwabumm.app.sitzung.lobby.pause, window.tohuwabumm.eingabe.aktiv]), [true, false]); await solo.close(); seiten.splice(seiten.indexOf(solo), 1); console.log('ok  Rückfrage beim Verlassen hält die Partie an');
  await quer.close(); await pause(2500); assert.equal(await schirm(laptop), 'spiel'); assert.equal(await schirm(hoch), 'spiel'); console.log('ok  ein Handy fällt aus, die anderen spielen weiter');
  await laptop.close(); await warteAuf(hoch, 'titel', 45000); const zettel = await hoch.locator('#zettel').textContent(); assert.ok(zettel.length > 5, 'Erklärung fehlt'); console.log('ok  Gastgeber weg, der Gast erfährt es: „' + zettel + '“'); await foto(hoch, '6-gastgeber-weg');
  assert.deepEqual(fehler, [], 'Fehler in der Konsole'); console.log('ok  keine Fehler in den Konsolen'); ende = 0;
} catch (e) { console.error('FEHLER', e.message); if (fehler.length) console.error(fehler.slice(0, 10).join('\n')); for (const s of seiten) if (!s.isClosed()) await foto(s, 'fehler-' + s.name).catch(() => {}); } finally { await browser.close(); server?.close(); kind?.kill(); process.exit(ende); }
