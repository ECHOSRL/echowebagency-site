// POST /api/questionario/prenota — contratto 1.0 (docs/andrea/CONTRATTO.md).
// Salva la richiesta nella coda di prova e solo dopo mostra il calendario.
// Non prenota, non invia email, non scrive in Echo Hub.
// GET, PUT e DELETE: ripresa, rettifica e revoca da parte del titolare.

const http = require('../_andrea/http');
const { valida, UUID } = require('../_andrea/lead');

const CALENDARIO = 'https://calendar.app.google/Ffq46UTad1amrEzL7';

let predefinito = null;
function storePredefinito(env) {
  // Serve un file che duri: senza, la rotta risponde 503 invece di fingere un salvataggio.
  if (!env.ANDREA_SANDBOX_DB) return null;
  if (!predefinito) predefinito = require('../_andrea/store').apriStore(env.ANDREA_SANDBOX_DB);
  return predefinito;
}

function creaHandler({
  env = process.env,
  store = () => storePredefinito(env),
  limite = http.creaLimite({ max: 20, finestraMs: 10 * 60_000 }),
} = {}) {
  return async function prenota(req, res) {
    http.intestazioni(res);
    const errore = (stato, error, extra = {}) => res.status(stato).json({ saved: false, error, ...extra });

    if (!['POST', 'GET', 'PUT', 'DELETE'].includes(req.method)) {
      res.setHeader('Allow', 'POST, GET, PUT, DELETE');
      return errore(405, 'method');
    }
    if (!http.stessaOrigine(req)) return errore(403, 'origin');
    if (!http.attivo(env)) return errore(503, 'unavailable');
    const giro = limite(http.indirizzo(req, env));
    if (!giro.ok) {
      res.setHeader('Retry-After', String(giro.attesa));
      return errore(429, 'rate_limit');
    }

    const chiave = String(req.headers['idempotency-key'] || '').toLowerCase();
    if (!UUID.test(chiave)) return errore(422, 'validation', { fields: { idempotencyKey: 'Chiave di conferma mancante o non valida.' } });

    let dto = null;
    if (req.method === 'POST' || req.method === 'PUT') {
      const esito = valida(http.corpoJson(req, 8192));
      if (esito.errori) return errore(422, 'validation', { fields: esito.errori });
      dto = esito.dto;
    }

    try {
      const coda = store();
      if (!coda) return errore(503, 'unavailable');

      if (req.method === 'POST') {
        const r = coda.conferma(chiave, dto);
        if (r.esito === 'conflitto') return errore(409, 'conflict');
        return res.status(r.esito === 'creata' ? 201 : 200)
          .json({ saved: true, receiptId: r.receiptId, calendar: CALENDARIO });
      }

      // Risposta identica per "non esiste" e "non è tua".
      if (req.method === 'PUT') {
        const r = coda.rivedi(chiave, dto);
        return r ? res.status(200).json({ saved: true, ...r, calendar: CALENDARIO }) : errore(404, 'not_found');
      }
      const sessione = String(req.headers['x-echo-session'] || '').toLowerCase();
      if (req.method === 'GET') {
        const r = coda.riprendi(chiave, sessione);
        return r ? res.status(200).json(r) : errore(404, 'not_found');
      }
      return coda.revoca(chiave, sessione) ? res.status(200).json({ revoked: true }) : errore(404, 'not_found');
    } catch (e) {
      console.error('questionario/prenota: salvataggio non riuscito', e && e.code); // mai i dati nei log
      return errore(503, 'unavailable');
    }
  };
}

module.exports = creaHandler();
module.exports.creaHandler = creaHandler;
module.exports.CALENDARIO = CALENDARIO;
