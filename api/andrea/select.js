// POST /api/andrea/select — contratto 1.0 (docs/andrea/CONTRATTO.md).
// Riceve una domanda scritta e restituisce solo ID del catalogo.

const { VERSIONE, catalogo, creaRouter } = require('../_andrea/router');
const http = require('../_andrea/http');

const CAMPI = ['version', 'requestId', 'question', 'confirmedId'];
const ID_RICHIESTA = /^[A-Za-z0-9_-]{1,64}$/;
const ID_FILM = new Set(catalogo.films.map((f) => f.id));

function valida(b) {
  if (!b || Object.keys(b).some((k) => !CAMPI.includes(k))) return false;
  if (b.version !== VERSIONE || typeof b.requestId !== 'string' || !ID_RICHIESTA.test(b.requestId)) return false;
  if (typeof b.question !== 'string') return false;
  const lunghezza = [...b.question.trim()].length;
  if (lunghezza < 1 || [...b.question].length > 300) return false;
  return b.confirmedId === undefined || b.confirmedId === null || ID_FILM.has(b.confirmedId);
}

function creaHandler({
  env = process.env,
  limite = http.creaLimite({ max: 60, finestraMs: 60_000 }),
} = {}) {
  return async function select(req, res) {
    http.intestazioni(res);
    let requestId = '';
    const rispondi = (stato, kind = 'fallback', ids = []) =>
      res.status(stato).json({ version: VERSIONE, requestId, kind, ids });

    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return rispondi(405);
    }
    if (!http.stessaOrigine(req)) return rispondi(403);
    if (!http.attivo(env)) return rispondi(503);
    const giro = limite(http.indirizzo(req, env));
    if (!giro.ok) {
      res.setHeader('Retry-After', String(giro.attesa));
      return rispondi(429);
    }
    const corpo = http.corpoJson(req, 4096);
    if (corpo && ID_RICHIESTA.test(String(corpo.requestId))) requestId = String(corpo.requestId);
    if (!valida(corpo)) return rispondi(422);

    try {
      const revocati = String(env.ANDREA_REVOKED_IDS || '').split(',').map((s) => s.trim()).filter(Boolean);
      const esito = creaRouter({ revocati }).scegli(corpo.question, corpo.confirmedId ?? null);
      return rispondi(200, esito.kind, esito.ids);
    } catch {
      console.error('andrea/select: errore interno'); // mai la domanda nei log
      return rispondi(503);
    }
  };
}

module.exports = creaHandler();
module.exports.creaHandler = creaHandler;
