// La homepage vera, con le intestazioni di vercel.json: film, slide, sottotitoli, preparazione della call.
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const R = path.resolve(__dirname, '../..');
let chromium; try { ({ chromium } = require('playwright')); } catch { /* senza browser la prova si salta */ }
const film = fs.existsSync(path.join(R, 'andrea/film/E01.mp4'));

test('le regole nella pagina sono allineate al catalogo', () => {
  const c = require('../../api/_andrea/catalog.json'), w = {};
  new Function('window', fs.readFileSync(path.join(R, 'andrea/scelta.js'), 'utf8'))(w);
  assert.deepEqual(w.AndreaFilm.map((f) => [f.id, f.testo]), c.films.map((f) => [f.id, f.transcript]));
  const r = require('../../api/_andrea/router').creaRouter();
  for (const q of ['Chi siete?', 'Usiamo Excel', 'Quanto costa?', 'formazione e prezzi', 'Che meteo fa?']) assert.deepEqual(w.AndreaScelta.scegli(q), r.scegli(q));
});

for (const [largo, alto] of [[1440, 900], [1024, 700], [390, 844], [320, 640]]) test(`homepage a ${largo} px`, { skip: !chromium || !film }, async () => {
  const db = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'home-')), 't.sqlite');
  const server = await require('../../scripts/andrea/server').avvia({ db }), b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: largo, height: alto } }), guai = [], esterni = [], scritti = [];
    p.setDefaultTimeout(12000);
    p.on('pageerror', (e) => guai.push(e.message));
    // Le statistiche esistono solo su Vercel; il 422 e' il rifiuto atteso di un indirizzo vero.
    p.on('console', (m) => /Content Security|Refused/.test(m.text()) && !/_vercel/.test(m.text()) && guai.push(m.text()));
    p.on('response', (r) => r.status() > 399 && !/_vercel/.test(r.url()) && !(r.status() === 422 && /prenota/.test(r.url())) && guai.push(r.status() + r.url()));
    const base = `http://127.0.0.1:${server.address().port}`;
    p.on('request', (r) => { if (r.method() !== 'GET') scritti.push(r.method() + new URL(r.url()).pathname); else if (!r.url().startsWith(base) && !/^(data|blob):|fonts\.g/.test(r.url())) esterni.push(r.url()); });
    await p.goto(base + '/');
    assert.ok(await p.evaluate(() => v.paused && !v.currentSrc), 'nessun film prima della domanda');
    assert.ok(!(await p.isVisible('.schermo')), 'Andrea non e\' in copertina');
    await p.fill('#q', 'Che meteo fa domani?'); await p.press('#q', 'Enter'); assert.match(await p.textContent('#esito'), /^Non ho/); assert.ok(!(await p.isVisible('.schermo')));
    const grande = largo > 900;
    for (let i = 0; i < 13; i++) {
      const id = 'E' + String(i + 1).padStart(2, '0');
      await p.click('.domande summary'); await p.locator('#tutti button').nth(i).click();
      await p.waitForFunction(([n, g]) => v.currentSrc.endsWith((g ? 'grigio-' : 'film/') + n + '.mp4') && v.currentTime > 0.3 && !v.muted && v.querySelector('track').track.cues?.length > 3, [id, grande]);
      if (!grande) assert.equal(await p.evaluate(() => v.querySelector('track').track.mode), 'showing');
    }
    for (const [q, id] of [['Cosa fate?', 'E01'], ['Usiamo Excel', 'E04'], ['Vorrei un appuntamento', 'E09']]) { await p.fill('#q', q); await p.press('#q', 'Enter'); await p.waitForFunction((n) => v.currentSrc.includes(n) && v.currentTime > 0.2, id); }
    assert.equal(await p.getAttribute('#esito a', 'href'), '#prepara');
    await p.fill('#q', 'formazione e prezzi'); await p.press('#q', 'Enter'); await p.locator('#esito button').nth(1).click(); await p.waitForFunction(() => v.currentSrc.includes('E08') && v.currentTime > 0.2);
    await p.fill('#q', 'Che meteo fa domani?'); await p.press('#q', 'Enter'); assert.match(await p.textContent('#esito'), /^Non ho/);
    assert.deepEqual(scritti, [], 'le domande non escono dal browser');
    await p.fill('#c-nameRole', 'Nome di prova'); await p.fill('#c-companySite', 'Azienda di prova'); await p.fill('#c-email', 'vera@azienda.it');
    await p.click('#raccolta button'); await p.check('#letta'); await p.click('#conferma'); await p.waitForFunction(() => /Ambiente di prova/.test(ricevuta.textContent)); assert.equal(await p.locator('#ricevuta a').count(), 0);
    await p.click('#modifica'); await p.fill('#c-email', 'demo@example.org'); await p.click('#raccolta button'); await p.check('#letta'); await p.dblclick('#conferma');
    await p.waitForSelector('#ricevuta a'); assert.match(await p.getAttribute('#ricevuta a', 'href'), /Ffq46UTad1amrEzL7$/);
    await p.reload(); await p.waitForFunction(() => /recuperata/.test(ricevuta.textContent)); assert.equal(await p.inputValue('#c-nameRole'), 'Nome di prova');
    await p.click('#revoca'); await p.waitForFunction(() => /cancellati/.test(ricevuta.textContent)); assert.equal(await p.inputValue('#c-nameRole'), '');
    if (!grande) { await p.evaluate(() => scrollTo(0, 0)); await p.click('#menu'); await p.click('#voci a[href="#metodo"]'); assert.ok(!(await p.isVisible('#voci'))); }
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'niente scorrimento laterale');
    assert.deepEqual(guai, []); assert.deepEqual(esterni, []);
  } finally { await b.close(); server.close(); server.closeAllConnections(); }
});

test('senza film la risposta arriva scritta', { skip: !chromium }, async () => {
  const server = await require('../../scripts/andrea/server').avvia({ db: path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'home-')), 't.sqlite') }), b = await chromium.launch();
  try {
    for (const width of [1280, 390]) {
      const p = await b.newPage({ viewport: { width, height: 800 } }); p.setDefaultTimeout(8000);
      await p.route('**/*.mp4', (r) => r.fulfill({ status: 404 }));
      await p.goto(`http://127.0.0.1:${server.address().port}/`);
      await p.fill('#q', 'Usiamo Excel'); await p.press('#q', 'Enter');
      await p.waitForFunction(() => /non è disponibile/.test(esito.textContent));
      assert.match(await p.textContent('#tras'), /Se cambiate una misura/); assert.ok(await p.isVisible('#tras')); assert.ok(!(await p.isVisible('.schermo')));
    }
  } finally { await b.close(); server.close(); server.closeAllConnections(); }
});

test('i video muti partono quando si vedono e si fermano', { skip: !chromium }, async () => {
  const server = await require('../../scripts/andrea/server').avvia({ db: path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'home-')), 't.sqlite') }), b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); p.setDefaultTimeout(8000);
    for (const pagina of ['/', '/formazione-ai', '/blog/']) {
      await p.goto(`http://127.0.0.1:${server.address().port}${pagina}`);
      const v = p.locator('figure.vid video').first(); await v.scrollIntoViewIfNeeded();
      await p.waitForFunction(() => document.querySelector('figure.vid video').currentTime > 0.1);
      assert.ok(await v.evaluate((x) => x.muted)); await p.locator('figure.vid button').first().click(); assert.ok(await v.evaluate((x) => x.paused));
    }
  } finally { await b.close(); server.close(); server.closeAllConnections(); }
});
