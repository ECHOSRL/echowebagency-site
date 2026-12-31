// Validazione della richiesta di analisi (DTO di prova 1.0).

const crypto = require('node:crypto');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Domini riservati alle prove (RFC 2606): nell'ambiente di prova non entrano recapiti veri.
const EMAIL_DI_PROVA = /@(?:[a-z0-9-]+\.)*(?:example\.(?:org|com|net)|[a-z0-9-]+\.(?:test|example|invalid))$/i;
const INFORMATIVE = ['test-v1'];

const TESTI = {
  nameRole: { max: 160, obbligatorio: true },
  companySite: { max: 200, obbligatorio: true },
  email: { max: 200 },
  sectorSize: { max: 200 },
  goalPriority: { max: 500 },
  sitesTeams: { max: 300 },
  tools: { max: 300 },
  digitalLevel: { max: 200 },
  availability: { max: 200 },
};
const CAMPI = ['version', 'sessionId', 'privacyVersion', 'marketing', ...Object.keys(TESTI)];

function valida(b) {
  const errori = {};
  if (!b) return { errori: { body: 'Richiesta non leggibile.' } };
  if (Object.keys(b).some((k) => !CAMPI.includes(k))) errori.body = 'Campi non previsti.';
  if (b.version !== '1.0') errori.version = 'Versione non riconosciuta.';
  if (typeof b.sessionId !== 'string' || !UUID.test(b.sessionId)) errori.sessionId = 'Sessione non valida.';
  if (!INFORMATIVE.includes(b.privacyVersion)) errori.privacyVersion = 'Conferma di aver letto l’informativa aggiornata.';
  if (b.marketing !== undefined && typeof b.marketing !== 'boolean') errori.marketing = 'Scelta non valida.';

  const dto = { version: '1.0', sessionId: String(b.sessionId).toLowerCase() };
  for (const [campo, regola] of Object.entries(TESTI)) {
    const grezzo = b[campo] ?? '';
    if (typeof grezzo !== 'string') { errori[campo] = 'Testo non valido.'; continue; }
    const v = grezzo.replace(/[\s\p{Cc}]+/gu, ' ').trim();
    if (regola.obbligatorio && !v) errori[campo] = 'Questa risposta serve per continuare.';
    else if ([...v].length > regola.max) errori[campo] = `Massimo ${regola.max} caratteri.`;
    dto[campo] = v;
  }
  if (dto.email && !errori.email) {
    if (!EMAIL.test(dto.email)) errori.email = 'Controlla l’indirizzo email.';
    else if (!EMAIL_DI_PROVA.test(dto.email)) errori.email = 'Ambiente di prova: usa un indirizzo inventato, per esempio demo@example.org.';
  }
  dto.privacyVersion = b.privacyVersion;
  dto.marketing = b.marketing === true; // separato e spento se non scelto
  return Object.keys(errori).length ? { errori } : { dto };
}

const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
// dto è sempre costruito nello stesso ordine: la stringa è stabile.
const impronta = (dto) => sha256(JSON.stringify(dto));

module.exports = { valida, impronta, sha256, UUID };
