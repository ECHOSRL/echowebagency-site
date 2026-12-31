// Coda commerciale di PROVA su file SQLite locale.
// Una transazione per operazione; chiave e sessione uniche garantite dal database.
// La chiave di conferma non viene salvata in chiaro: vale come prova di titolarità.

const { sha256, impronta } = require('./lead');

function apriStore(percorso) {
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(percorso);
  db.exec(`
    PRAGMA busy_timeout = 3000;
    PRAGMA secure_delete = ON;
    CREATE TABLE IF NOT EXISTS richieste (
      n INTEGER PRIMARY KEY AUTOINCREMENT,
      chiave TEXT NOT NULL UNIQUE,
      sessione TEXT NOT NULL UNIQUE,
      impronta_originale TEXT NOT NULL,
      impronta_attuale TEXT NOT NULL,
      dati TEXT,
      revisione INTEGER NOT NULL DEFAULT 1,
      stato TEXT NOT NULL DEFAULT 'nuovo inbound (prova)',
      creata TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS storia (
      richiesta INTEGER NOT NULL REFERENCES richieste(n),
      quando TEXT NOT NULL,
      evento TEXT NOT NULL,
      campi TEXT NOT NULL DEFAULT ''
    );
  `);

  const adesso = () => new Date().toISOString();
  const ricevuta = (n) => `demo-${String(n).padStart(3, '0')}`;
  const annota = (n, evento, campi = '') =>
    db.prepare('INSERT INTO storia (richiesta, quando, evento, campi) VALUES (?, ?, ?, ?)').run(n, adesso(), evento, campi);

  function transazione(fn) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const esito = fn();
      db.exec('COMMIT');
      return esito;
    } catch (e) {
      try { db.exec('ROLLBACK'); } catch { /* già annullata */ }
      throw e;
    }
  }

  // Titolare = chi presenta insieme la chiave di conferma e la sessione.
  const propria = (chiave, sessione) => {
    const r = db.prepare('SELECT * FROM richieste WHERE chiave = ? AND sessione = ?').get(sha256(chiave), sessione);
    return r && r.dati !== null ? r : null;
  };

  return {
    conferma(chiave, dto) {
      return transazione(() => {
        const h = sha256(chiave);
        const imp = impronta(dto);
        const r = db.prepare('SELECT * FROM richieste WHERE chiave = ? OR sessione = ?').all(h, dto.sessionId);
        if (r.length) {
          const uguale = r.length === 1 && r[0].chiave === h && r[0].sessione === dto.sessionId
            && r[0].dati !== null && [r[0].impronta_originale, r[0].impronta_attuale].includes(imp);
          return uguale ? { esito: 'replay', receiptId: ricevuta(r[0].n) } : { esito: 'conflitto' };
        }
        const { lastInsertRowid } = db.prepare(
          'INSERT INTO richieste (chiave, sessione, impronta_originale, impronta_attuale, dati, creata) VALUES (?, ?, ?, ?, ?, ?)',
        ).run(h, dto.sessionId, imp, imp, JSON.stringify(dto), adesso());
        annota(lastInsertRowid, 'confermata');
        return { esito: 'creata', receiptId: ricevuta(lastInsertRowid) };
      });
    },
    riprendi(chiave, sessione) {
      const r = propria(chiave, sessione);
      return r && { receiptId: ricevuta(r.n), revision: r.revisione, dto: JSON.parse(r.dati) };
    },
    rivedi(chiave, dto) {
      return transazione(() => {
        const r = propria(chiave, dto.sessionId);
        if (!r) return null;
        const imp = impronta(dto);
        if (imp === r.impronta_attuale) return { receiptId: ricevuta(r.n), revision: r.revisione };
        const prima = JSON.parse(r.dati);
        const campi = Object.keys(dto).filter((k) => dto[k] !== prima[k]).join(',');
        db.prepare('UPDATE richieste SET dati = ?, impronta_attuale = ?, revisione = revisione + 1 WHERE n = ?')
          .run(JSON.stringify(dto), imp, r.n);
        annota(r.n, 'rettificata', campi);
        return { receiptId: ricevuta(r.n), revision: r.revisione + 1 };
      });
    },
    // Cancella le risposte e tiene solo le impronte, così un vecchio reinvio non le ricrea.
    revoca(chiave, sessione) {
      return transazione(() => {
        const r = db.prepare('SELECT * FROM richieste WHERE chiave = ? AND sessione = ?').get(sha256(chiave), sessione);
        if (!r) return false;
        if (r.dati !== null) {
          db.prepare("UPDATE richieste SET dati = NULL, impronta_originale = '', impronta_attuale = '', stato = 'revocata' WHERE n = ?").run(r.n);
          annota(r.n, 'revocata');
        }
        return true;
      });
    },
    elenco() {
      return db.prepare('SELECT * FROM richieste ORDER BY n').all().map((r) => ({
        receiptId: ricevuta(r.n), stato: r.stato, revisione: r.revisione, creata: r.creata,
        dati: r.dati && JSON.parse(r.dati),
        storia: db.prepare('SELECT quando, evento, campi FROM storia WHERE richiesta = ? ORDER BY rowid').all(r.n).map((x) => ({ ...x })),
      }));
    },
    chiudi() { db.close(); },
  };
}

module.exports = { apriStore };
