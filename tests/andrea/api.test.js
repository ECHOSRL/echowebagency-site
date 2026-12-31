const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { avvia } = require('../../scripts/andrea/server');
const select = require('../../api/andrea/select');
const prenota = require('../../api/questionario/prenota');
const { apriStore } = require('../../api/_andrea/store');
const { creaLimite, attivo } = require('../../api/_andrea/http');

const largo = () => creaLimite({ max: 1e6, finestraMs: 1e6 });
const env = { ANDREA_ENABLED: '1' };
const DTO = { version: '1.0', sessionId: '11111111-1111-4111-8111-111111111111', nameRole: 'Demo, titolare', email: 'demo@example.org', companySite: 'Demo', sectorSize: 'Tessile, 10–49', goalPriority: 'Ordini, alta', sitesTeams: 'Una sede, produzione', tools: 'Excel', digitalLevel: 'Carta o fogli separati', availability: 'Mattina', privacyVersion: 'test-v1', marketing: false };
const K1 = '22222222-2222-4222-8222-222222222222';
const K2 = '33333333-3333-4333-8333-333333333333';

async function ambiente(t, opz = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'andrea-'));
  const db = path.join(dir, 'coda.sqlite');
  const store = apriStore(db);
  const server = await avvia({ rotte: {
    '/api/andrea/select': select.creaHandler({ env, limite: largo(), ...opz.select }),
    '/api/questionario/prenota': prenota.creaHandler({ env, store: () => store, limite: largo(), ...opz.prenota }),
  } });
  t.after(() => { server.close(); server.closeAllConnections(); store.chiudi(); fs.rmSync(dir, { recursive: true }); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const chiama = async (url, method, body, headers = {}) => {
    const r = await fetch(base + url, { method, headers: { ...(body !== undefined && { 'Content-Type': 'application/json' }), ...headers }, body: typeof body === 'string' ? body : body && JSON.stringify(body) });
    return { s: r.status, b: await r.json(), h: r.headers };
  };
  return {
    store, db, base,
    sel: (b, h) => chiama('/api/andrea/select', 'POST', b, h),
    pre: (b, k = K1, m = 'POST', h = {}) => chiama('/api/questionario/prenota', m, b, { 'Idempotency-Key': k, ...h }),
  };
}
const Q = { version: '1.0', requestId: 'demo-1', question: 'Chi siete?', confirmedId: null };

test('select: risposta identica al contratto', async (t) => {
  const { sel } = await ambiente(t);
  const r = await sel(Q);
  assert.equal(r.s, 200);
  assert.deepEqual(r.b, { version: '1.0', requestId: 'demo-1', kind: 'video', ids: ['E01'] });
  assert.equal(r.h.get('cache-control'), 'no-store');
  assert.equal((await sel({ ...Q, question: 'è'.repeat(300) })).s, 200);
});
test('select: richieste non valide → 422 con fallback', async (t) => {
  const { sel } = await ambiente(t);
  for (const b of [{ ...Q, version: '2.0' }, { ...Q, question: '' }, { ...Q, question: '   ' }, { ...Q, question: 'a'.repeat(301) }, { ...Q, question: 5 }, { ...Q, confirmedId: 'E99' }, { ...Q, requestId: '<b>' }, { ...Q, email: 'a@example.org' }, { ...Q, audio: 'x' }, [], '{rotto']) {
    const r = await sel(b);
    assert.equal(r.s, 422);
    assert.deepEqual([r.b.kind, r.b.ids], ['fallback', []]);
  }
});
test('altri siti, metodo sbagliato e limite', async (t) => {
  const { sel, pre } = await ambiente(t, { select: { limite: creaLimite({ max: 1, finestraMs: 60000 }) }, prenota: { limite: creaLimite({ max: 1, finestraMs: 60000 }) } });
  assert.equal((await sel(Q, { Origin: 'https://altro.example' })).s, 403);
  assert.equal((await pre(DTO, K1, 'POST', { Origin: 'https://altro.example' })).s, 403);
  assert.equal((await sel(Q)).s, 200);
  const r = await sel(Q);
  assert.equal(r.s, 429);
  assert.ok(Number(r.h.get('retry-after')) > 0);
  assert.equal((await pre(DTO)).s, 201);
  const p = await pre(DTO);
  assert.equal(p.s, 429);
  assert.equal(p.b.calendar, undefined);
});
test('produzione sempre spenta, interruttore generale, nessuna coda = 503', async (t) => {
  assert.equal(attivo({ VERCEL_ENV: 'production', ANDREA_ENABLED: '1' }), false);
  assert.equal(attivo({ VERCEL_ENV: 'preview' }), true);
  assert.equal(attivo({ VERCEL_ENV: 'preview', ANDREA_ENABLED: '0' }), false);
  assert.equal(attivo({}), false);
  const spento = await ambiente(t, { select: { env: { VERCEL_ENV: 'production' } }, prenota: { env: { VERCEL_ENV: 'production' } } });
  assert.equal((await spento.sel(Q)).s, 503);
  assert.equal((await spento.pre(DTO)).s, 503);
  assert.equal(spento.store.elenco().length, 0);
  const senza = await ambiente(t, { prenota: { store: () => null } });
  assert.deepEqual((await senza.pre(DTO)).b, { saved: false, error: 'unavailable' });
});
test('prenota: 201, replay 200 con la stessa ricevuta, un solo record', async (t) => {
  const { pre, store } = await ambiente(t);
  const a = await pre(DTO);
  const atteso = { saved: true, receiptId: 'demo-001', calendar: 'https://calendar.app.google/Ffq46UTad1amrEzL7' };
  assert.equal(a.s, 201);
  assert.deepEqual(a.b, atteso);
  const b = await pre(DTO);
  assert.equal(b.s, 200);
  assert.deepEqual(b.b, atteso);
  assert.equal(store.elenco().length, 1);
});
test('prenota: conflitti 409, le risposte salvate non cambiano', async (t) => {
  const { pre, store } = await ambiente(t);
  await pre(DTO);
  const altraSessione = { ...DTO, sessionId: '44444444-4444-4444-8444-444444444444' };
  for (const r of [await pre({ ...DTO, tools: 'ERP' }), await pre(DTO, K2), await pre(altraSessione, K1)]) {
    assert.equal(r.s, 409);
    assert.deepEqual(r.b, { saved: false, error: 'conflict' });
  }
  assert.equal(store.elenco().length, 1);
  assert.equal(store.elenco()[0].dati.tools, 'Excel');
});
test('prenota: dati errati 422 con il campo indicato', async (t) => {
  const { pre, store } = await ambiente(t);
  const prova = async (mod, campo, k) => {
    const r = await pre({ ...DTO, ...mod }, k);
    assert.equal(r.s, 422, campo);
    assert.ok(r.b.fields[campo], campo);
    assert.equal(r.b.calendar, undefined);
  };
  await prova({ version: '9' }, 'version');
  await prova({ sessionId: 'x' }, 'sessionId');
  await prova({ nameRole: ' ' }, 'nameRole');
  await prova({ tools: 'x'.repeat(301) }, 'tools');
  await prova({ tools: { a: 1 } }, 'tools');
  await prova({ email: 'non-email' }, 'email');
  await prova({ email: 'persona@azienda-vera.it' }, 'email');
  await prova({ privacyVersion: 'v0' }, 'privacyVersion');
  await prova({ marketing: 'true' }, 'marketing');
  await prova({ prezzo: 1 }, 'body');
  await prova({}, 'idempotencyKey', 'non-uuid');
  assert.equal(store.elenco().length, 0);
});
test('email facoltativa; marketing separato e spento se manca', async (t) => {
  const { pre, store } = await ambiente(t);
  const { marketing, email, ...resto } = DTO;
  assert.equal((await pre(resto)).s, 201);
  assert.equal(store.elenco()[0].dati.marketing, false);
  assert.equal(store.elenco()[0].dati.email, '');
});
test('se il salvataggio fallisce: 503, nessun record; il nuovo tentativo riesce', async (t) => {
  let guasto = true;
  let vero;
  const amb = await ambiente(t, { prenota: { store: () => { if (guasto) throw new Error('disco pieno'); return vero; } } });
  vero = amb.store;
  const r = await amb.pre(DTO);
  assert.equal(r.s, 503);
  assert.deepEqual(r.b, { saved: false, error: 'unavailable' });
  assert.equal(amb.store.elenco().length, 0);
  guasto = false;
  assert.equal((await amb.pre(DTO)).s, 201);
});
test('errore a metà transazione: tutto annullato', async (t) => {
  const { store, db, pre } = await ambiente(t);
  const { DatabaseSync } = require('node:sqlite');
  const altro = new DatabaseSync(db);
  altro.exec("CREATE TRIGGER rompi BEFORE INSERT ON storia BEGIN SELECT RAISE(ABORT, 'guasto'); END");
  assert.equal((await pre(DTO)).s, 503);
  assert.equal(store.elenco().length, 0);
  altro.exec('DROP TRIGGER rompi');
  altro.close();
  assert.equal((await pre(DTO)).s, 201);
});
test('ripresa, rettifica e revoca solo per il titolare', async (t) => {
  const { pre, store, db } = await ambiente(t);
  const S = { 'X-Echo-Session': DTO.sessionId };
  await pre(DTO);
  for (const m of ['GET', 'DELETE']) assert.equal((await pre(undefined, K2, m, S)).s, 404);
  assert.equal((await pre(undefined, K1, 'GET')).s, 404);
  assert.equal((await pre({ ...DTO, tools: 'ERP' }, K2, 'PUT')).s, 404);
  assert.deepEqual((await pre(undefined, K1, 'GET', S)).b, { receiptId: 'demo-001', revision: 1, dto: DTO });
  const r = await pre({ ...DTO, tools: 'ERP' }, K1, 'PUT');
  assert.deepEqual([r.s, r.b.receiptId, r.b.revision], [200, 'demo-001', 2]);
  assert.equal((await pre({ ...DTO, tools: 'ERP' }, K1, 'PUT')).b.revision, 2);
  assert.equal((await pre(DTO)).b.receiptId, 'demo-001'); // vecchio reinvio in ritardo
  assert.equal(store.elenco()[0].dati.tools, 'ERP'); // e non riporta indietro i dati
  assert.deepEqual(store.elenco()[0].storia.map((x) => [x.evento, x.campi]), [['confermata', ''], ['rettificata', 'tools']]);
  assert.deepEqual((await pre(undefined, K1, 'DELETE', S)).b, { revoked: true });
  assert.equal((await pre(undefined, K1, 'DELETE', S)).s, 200);
  assert.equal((await pre(undefined, K1, 'GET', S)).s, 404);
  assert.equal((await pre(DTO)).s, 409); // un reinvio non ricrea i dati cancellati
  assert.equal(store.elenco()[0].dati, null);
  assert.ok(!fs.readFileSync(db).includes('demo@example.org'));
});
test('la chiave non è salvata in chiaro e i log non contengono dati', async (t) => {
  const righe = [];
  t.mock.method(console, 'error', (...a) => righe.push(a.join(' ')));
  const { pre, db } = await ambiente(t);
  await pre(DTO);
  assert.ok(!fs.readFileSync(db).includes(K1));
  const rotto = await ambiente(t, { prenota: { store: () => { throw new Error('demo@example.org'); } } });
  await rotto.pre(DTO);
  assert.equal(righe.length, 1);
  assert.ok(!righe[0].includes('demo@example.org'));
});
test('20 conferme insieme da 4 processi diversi: un solo record', async (t) => {
  const { db, store } = await ambiente(t);
  const codice = `const s=require(${JSON.stringify(path.resolve(__dirname, '../../api/_andrea/store'))}).apriStore(process.argv[1]);
    const e=[];for(let i=0;i<5;i++)e.push(s.conferma(${JSON.stringify(K1)},${JSON.stringify(DTO)}));console.log(JSON.stringify(e))`;
  const uscite = await Promise.all([1, 2, 3, 4].map(() => new Promise((ok, no) => {
    const p = spawn(process.execPath, ['--no-warnings', '-e', codice, db]);
    let o = ''; p.stdout.on('data', (d) => { o += d; }); p.on('close', (c) => (c ? no(new Error(`uscita ${c}`)) : ok(JSON.parse(o))));
  })));
  const tutte = uscite.flat();
  assert.equal(tutte.length, 20);
  assert.equal(tutte.filter((x) => x.esito === 'creata').length, 1);
  assert.ok(tutte.every((x) => x.receiptId === 'demo-001'));
  assert.equal(store.elenco().length, 1);
});
