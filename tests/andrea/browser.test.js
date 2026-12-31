// Prova in Chromium vero, passando dal server HTTP e dalle intestazioni del sito.
// Usa un banco senza grafica: l'interfaccia di Andrea si collauda dopo l'integrazione.
const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright');
const { avvia } = require('../../scripts/andrea/server');

const FILM = path.join(__dirname, 'tmp-film.webm');
let server, browser, base, dir, db;

test.before(async () => {
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'testsrc=size=90x160:rate=10:duration=8', '-c:v', 'libvpx', FILM]);
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'andrea-b-'));
  db = path.join(dir, 'coda.sqlite');
  server = await avvia({ db });
  base = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch();
});
test.after(async () => {
  await browser?.close();
  server?.close(); server?.closeAllConnections();
  fs.rmSync(FILM, { force: true });
  fs.rmSync(dir, { recursive: true, force: true });
});

const coda = () => { const s = require('../../api/_andrea/store').apriStore(db); const e = s.elenco(); s.chiudi(); return e; };
async function apri(t) {
  const ctx = await browser.newContext();
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  page.fuori = []; page.errori = [];
  page.on('request', (r) => { if (!r.url().startsWith(base)) page.fuori.push(r.url()); });
  page.on('pageerror', (e) => page.errori.push(e.message));
  page.on('console', (m) => { if (/Content Security Policy/.test(m.text())) page.errori.push(m.text()); });
  await page.goto(`${base}/tests/andrea/harness`);
  return page;
}
const chiedi = async (page, q) => { await page.fill('#q', q); await page.click('#chiedi'); };
const attendi = (page, sel, testo) => page.waitForFunction(([s, v]) => document.querySelector(s).textContent.startsWith(v), [sel, testo], { timeout: 5000 });
const compila = async (page) => { await page.fill('[name=nameRole]', 'Demo, CEO'); await page.fill('[name=companySite]', 'Maglificio Demo'); await page.fill('[name=email]', 'demo@example.org'); };

test('accettazione, conferma e interruzione del film', async (t) => {
  const page = await apri(t);
  await chiedi(page, 'Chi siete?');
  await attendi(page, '#esito', 'video E01');
  await page.waitForFunction(() => document.querySelector('#film').currentTime > 0.1, null, { timeout: 5000 });
  await chiedi(page, 'Usiamo Excel');
  await attendi(page, '#esito', 'draft E04');
  assert.equal(await page.evaluate(() => document.querySelector('#film').paused), true);
  await chiedi(page, 'formazione e prezzi');
  await attendi(page, '#esito', 'clarify E10/E08');
  await page.click('#proposte button:has-text("E08")');
  await attendi(page, '#esito', 'draft E08');
  await chiedi(page, 'che meteo fa?');
  await attendi(page, '#esito', 'fallback');
  assert.deepEqual(page.fuori, []);
  assert.deepEqual(page.errori, []);
});

test('una risposta in ritardo non copre la domanda nuova', async (t) => {
  const page = await apri(t);
  let prima = true;
  await page.route('**/api/andrea/select', async (r) => {
    if (prima) { prima = false; await new Promise((ok) => setTimeout(ok, 700)); }
    await r.continue().catch(() => {});
  });
  await chiedi(page, 'Chi siete?');
  await chiedi(page, 'Usiamo Excel');
  await attendi(page, '#esito', 'draft E04');
  await page.waitForTimeout(900);
  assert.equal(await page.textContent('#esito'), 'draft E04');
  prima = true;
  await chiedi(page, 'Chi siete?');
  await page.click('#stop');
  await page.waitForTimeout(900);
  assert.equal(await page.textContent('#esito'), 'draft E04');
});

test('risposte sconosciute, errori e attese troppo lunghe → fallback', async (t) => {
  const page = await apri(t);
  const ok = (r, mod) => ({ status: 200, contentType: 'application/json', body: JSON.stringify({ version: '1.0', requestId: r.request().postDataJSON().requestId, kind: 'video', ids: ['E01'], ...mod }) });
  const finte = [
    (r) => r.fulfill(ok(r, { version: '2.0' })), (r) => r.fulfill(ok(r, { ids: ['E99'] })), (r) => r.fulfill(ok(r, { requestId: 'altro' })),
    (r) => r.fulfill(ok(r, { ids: ['E02'] })), (r) => r.fulfill(ok(r, { ids: ['E01', 'E02'] })), (r) => r.fulfill(ok(r, { kind: 'boh' })),
    (r) => r.fulfill({ status: 500, body: 'x' }), (r) => r.abort(), () => {},
  ];
  for (const f of finte) {
    await page.route('**/api/andrea/select', f);
    await page.evaluate(() => { document.querySelector('#esito').textContent = ''; });
    await chiedi(page, 'Chi siete?');
    await attendi(page, '#esito', 'fallback');
    await page.unroute('**/api/andrea/select');
  }
});

test('conferma: errore, ricarica, nuovo tentativo, doppio clic, un solo record', async (t) => {
  const page = await apri(t);
  const inizio = coda().length;
  await page.fill('[name=companySite]', 'Maglificio Demo');
  await page.click('#invia');
  await attendi(page, '#ricevuta', 'correggi nameRole');
  await compila(page);
  // Salvataggio riuscito ma risposta persa per strada: il caso più insidioso.
  const chiavi = [];
  await page.route('**/api/questionario/prenota', async (r) => { chiavi.push(r.request().headers()['idempotency-key']); await r.fetch(); await r.abort(); });
  await page.click('#invia');
  await attendi(page, '#ricevuta', 'riprova');
  assert.equal(await page.locator('#ricevuta a').count(), 0);
  await page.unroute('**/api/questionario/prenota');
  await page.reload();
  assert.equal(await page.inputValue('[name=nameRole]'), 'Demo, CEO');
  let invii = 0;
  page.on('request', (r) => { if (r.url().endsWith('/prenota')) { invii++; chiavi.push(r.headers()['idempotency-key']); } });
  await page.dblclick('#invia');
  await attendi(page, '#ricevuta', 'salvata demo-');
  assert.equal(await page.getAttribute('#ricevuta a', 'href'), 'https://calendar.app.google/Ffq46UTad1amrEzL7');
  assert.equal(new Set(chiavi).size, 1);
  assert.ok(invii >= 1);
  const righe = coda();
  assert.equal(righe.length, inizio + 1);
  assert.equal(righe.at(-1).dati.marketing, false);
  // Modifica dopo la conferma: conflitto, risposte conservate, poi rettifica e revoca.
  await page.fill('[name=tools]', 'Excel');
  await page.click('#invia');
  await attendi(page, '#ricevuta', 'conflitto');
  assert.equal(await page.inputValue('[name=tools]'), 'Excel');
  assert.equal(await page.locator('#ricevuta a').count(), 0);
  const d = { nameRole: 'Demo, CEO', companySite: 'Maglificio Demo', tools: 'Excel', privacyVersion: 'test-v1' };
  assert.equal((await page.evaluate((x) => conf.rettifica(x), d)).esito, 'salvata');
  assert.equal((await page.evaluate(() => conf.riprendi())).dto.tools, 'Excel');
  assert.equal(await page.evaluate(() => conf.revoca()), true);
  assert.equal(coda().at(-1).dati, null);
  assert.equal(await page.evaluate(() => sessionStorage.getItem('echo-andrea-conferma-v1').includes('Demo')), false);
  assert.deepEqual(page.fuori, []);
  assert.deepEqual(page.errori, []);
});

test('503, 429, 409 e indirizzo di calendario alterato: mai il calendario', async (t) => {
  const page = await apri(t);
  await compila(page);
  const j = (status, b) => ({ status, contentType: 'application/json', body: JSON.stringify(b) });
  const buono = { saved: true, receiptId: 'demo-1', calendar: 'https://calendar.app.google/Ffq46UTad1amrEzL7' };
  for (const [risposta, atteso] of [[j(503, buono), 'riprova'], [j(429, buono), 'attendi'], [j(409, buono), 'conflitto'], [j(200, { ...buono, calendar: 'https://altro.example/' }), 'riprova'], [j(200, { ...buono, saved: false }), 'riprova']]) {
    await page.route('**/api/questionario/prenota', (r) => r.fulfill(risposta));
    await page.evaluate(() => { document.querySelector('#ricevuta').textContent = ''; });
    await page.click('#invia');
    await attendi(page, '#ricevuta', atteso);
    assert.equal(await page.locator('#ricevuta a').count(), 0);
    await page.unroute('**/api/questionario/prenota');
  }
});

test('la stima non mostra mai importi', async (t) => {
  const page = await apri(t);
  const s = await page.evaluate(() => AndreaClient.stimaOrientativa({ sectorSize: 'Tessile, 10–49' }));
  assert.equal(s.importo, null);
  assert.equal(s.stato, 'Stima da validare');
  assert.equal(s.mancano.length, 3);
  assert.doesNotMatch(JSON.stringify(s), /€|euro/);
});
