// Sceglie quale film di Andrea risponde a una domanda.
// Solo regole scritte nel catalogo: niente modelli linguistici, niente rete,
// niente testo generato. In uscita ci sono soltanto ID del catalogo.

const catalogo = require('./catalog.json');

const VERSIONE = catalogo.contractVersion;
const MAX_PROPOSTE = 4;

function normalizza(testo) {
  return ` ${String(testo)
    // "AI" maiuscolo è la tecnologia; "ai" minuscolo di solito è la preposizione.
    .replace(/\bA\.?I\.?(?=\s+act\b)/gi, 'ai')
    .replace(/\b(?:AI|A\.I\.|IA)(?!\s+act\b)(?![\p{L}\d])/gu, 'intelligenza artificiale')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()} `
    .replace(/ (l|un|dell|sull|nell|all|dall) (?:ai|ia) (?!act )/g, ' $1 intelligenza artificiale ');
}

// Trasforma un pattern del catalogo in un'espressione sicura (nessun input utente qui dentro).
function compila(pattern) {
  const parti = pattern.split(' ').map((p) => {
    if (p === '..') return '(?:[a-z0-9]+ ){0,4}';
    return `${p.replace('*', '[a-z0-9]*')} `;
  });
  return new RegExp(` ${parti.join('')}`);
}

function preparaTemi(films) {
  return films.map((f) => ({
    id: f.id,
    strong: f.strong.map(compila),
    weak: f.weak.map(compila),
    exclude: f.exclude.map((p) => new RegExp(compila(p).source, 'g')),
    suppresses: f.suppresses,
  }));
}

const NEGAZIONE = / non (?:mi |ci |vi )?(?:interessa|interessano|voglio|vogliamo|cerco|cerchiamo|serve|servono|parlo di|parliamo di) (?:(?:la|le|il|i|gli|lo|l|di|un|una|dei|delle) )?$/;

function primaPosizione(espressioni, testo) {
  let min = -1;
  for (const re of espressioni) {
    const m = re.exec(testo);
    if (!m) continue;
    if (NEGAZIONE.test(testo.slice(0, m.index + 1))) continue;
    if (min < 0 || m.index < min) min = m.index;
  }
  return min;
}

function creaRouter({ films = catalogo.films, revocati = [] } = {}) {
  const temi = preparaTemi(films);
  const perId = new Map(films.map((f) => [f.id, f]));

  function trova(testo, livello) {
    const trovati = [];
    for (const t of temi) {
      let pulito = testo;
      for (const re of t.exclude) pulito = pulito.replace(re, ' ~ ');
      const pos = primaPosizione(t[livello], pulito);
      if (pos >= 0) trovati.push({ id: t.id, pos, suppresses: t.suppresses });
    }
    const tolti = new Set(trovati.flatMap((t) => t.suppresses));
    return trovati
      .filter((t) => !tolti.has(t.id) && !revocati.includes(t.id))
      .sort((a, b) => a.pos - b.pos || a.id.localeCompare(b.id))
      .map((t) => t.id);
  }

  function singolo(id, confidence) {
    const f = perId.get(id);
    const pronto = f.status === 'ready' && f.testEnabled === true;
    if (pronto) return { kind: 'video', ids: [id], confidence };
    if (f.status === 'to_produce') return { kind: 'draft', ids: [id], confidence };
    return { kind: 'fallback', ids: [], confidence: 0 };
  }

  // confidence resta interna (prove e taratura): il contratto 1.0 non la espone.
  function scegli(domanda, confirmedId = null) {
    const testo = normalizza(domanda);
    const forti = trova(testo, 'strong');
    const deboli = forti.length ? [] : trova(testo, 'weak');
    const candidati = (forti.length ? forti : deboli).slice(0, MAX_PROPOSTE);

    // Il server non tiene sessioni: rifà il conto e accetta la conferma solo se
    // quell'ID era davvero tra quelli proposti per la stessa domanda.
    if (confirmedId !== null) {
      return candidati.includes(confirmedId)
        ? singolo(confirmedId, 1)
        : { kind: 'fallback', ids: [], confidence: 0 };
    }
    if (!candidati.length) return { kind: 'fallback', ids: [], confidence: 0 };
    if (forti.length === 1) return singolo(forti[0], 0.9);
    return { kind: 'clarify', ids: candidati, confidence: forti.length ? 0.6 : 0.4 };
  }

  return { scegli };
}

module.exports = { VERSIONE, catalogo, creaRouter, normalizza };
