// Controlli comuni alle due rotte di prova di Andrea.

const { isIP } = require('node:net');

// In produzione le rotte restano spente, qualunque sia la configurazione.
// ANDREA_ENABLED=0 le spegne subito anche in anteprima.
function attivo(env = process.env) {
  if (env.VERCEL_ENV === 'production' || env.ANDREA_ENABLED === '0') return false;
  return env.VERCEL_ENV === 'preview' || env.ANDREA_ENABLED === '1';
}

function stessaOrigine(req) {
  const sito = req.headers['sec-fetch-site'];
  if (sito && sito !== 'same-origin') return false;
  const origine = req.headers.origin;
  if (!origine) return true;
  try {
    return new URL(origine).host === req.headers.host;
  } catch {
    return false;
  }
}

function indirizzo(req, env = process.env) {
  // x-real-ip lo scrive Vercel; altrove chiunque può inventarlo.
  const ip = env.VERCEL ? req.headers['x-real-ip'] : req.socket && req.socket.remoteAddress;
  return isIP(String(ip || '')) ? ip : 'sconosciuto';
}

// Limite in memoria: vale per singola istanza. Basta per la prova,
// prima della produzione va sostituito con un contatore condiviso.
function creaLimite({ max, finestraMs, ora = Date.now }) {
  const conti = new Map();
  return function consenti(chiave) {
    const adesso = ora();
    if (conti.size > 5000) {
      for (const [k, v] of conti) if (v.fine <= adesso) conti.delete(k);
      if (conti.size > 5000) return { ok: conti.has(chiave), attesa: Math.ceil(finestraMs / 1000) };
    }
    let c = conti.get(chiave);
    if (!c || c.fine <= adesso) {
      c = { n: 0, fine: adesso + finestraMs };
      conti.set(chiave, c);
    }
    c.n += 1;
    return { ok: c.n <= max, attesa: Math.ceil((c.fine - adesso) / 1000) };
  };
}

// Su Vercel leggere req.body può lanciare un errore se il JSON è rotto.
function corpoJson(req, maxByte) {
  if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) return null;
  if (Number(req.headers['content-length'] || 0) > maxByte) return null;
  try {
    const b = req.body;
    if (!b || typeof b !== 'object' || Array.isArray(b)) return null;
    return Buffer.byteLength(JSON.stringify(b)) <= maxByte ? b : null;
  } catch {
    return null;
  }
}

function intestazioni(res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
}

module.exports = { attivo, stessaOrigine, indirizzo, creaLimite, corpoJson, intestazioni };
