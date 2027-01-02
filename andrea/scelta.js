// File generato da scripts/andrea/scelta.js: non modificare a mano.
window.AndreaFilm = [
 {
  "id": "E01",
  "titolo": "Chi è Echo",
  "testo": "Radici nella manifattura. Visione digitale. La nostra esperienza nasce da 25 anni di lavoro nei reparti produttivi. Oggi aiutiamo le aziende a digitalizzare i processi, ridurre le attività ripetitive e integrare l’intelligenza artificiale.",
  "secondi": 19.15
 },
 {
  "id": "E02",
  "titolo": "Per chi lavoriamo",
  "testo": "Affianchiamo i titolari e chi dirige le piccole e medie imprese manifatturiere. Le nostre radici sono nella moda. Entriamo in azienda, ascoltiamo chi lavora nei reparti e vi aiutiamo a decidere dove investire e da dove partire.",
  "secondi": 17.04
 },
 {
  "id": "E03",
  "titolo": "L'analisi in sede",
  "testo": "Dopo l’analisi preliminare in azienda, definiamo con voi cinque priorità: formazione, software sartoriale, automazione, intelligenza artificiale e comunicazione B2B. Poi affrontiamo la prima, a piccoli passi, ogni giorno, senza fermare la produzione. Formiamo le persone sui processi che introduciamo, perché possano gestirli in autonomia, senza dipendere da noi.",
  "secondi": 27.05
 },
 {
  "id": "E04",
  "titolo": "La digitalizzazione",
  "testo": "Se cambiate una misura e in produzione arriva ancora la vecchia scheda, partiamo da lì. Sviluppiamo per la vostra azienda un software su misura che collega gli strumenti che usate già. È la tecnologia che deve adattarsi all’azienda, non l’azienda alla tecnologia.",
  "secondi": 18.04
 },
 {
  "id": "E05",
  "titolo": "Automazione e agenti AI",
  "testo": "Prendiamo un ordine che viene ricopiato a mano. Possiamo valutare come estrarre i dati, controllarli e passarli al gestionale. Prima di procedere decidiamo quali eccezioni richiedono il controllo di una persona.",
  "secondi": 15
 },
 {
  "id": "E06",
  "titolo": "Formazione sull'AI e AI Act",
  "testo": "In aula lavoriamo su attività del reparto. Chi usa l’intelligenza artificiale impara quali dati proteggere e come verificare il risultato. Adattiamo l’alfabetizzazione prevista dall’AI Act ai ruoli e al contesto.",
  "secondi": 16
 },
 {
  "id": "E07",
  "titolo": "Un caso manifatturiero",
  "testo": "Immagina un maglificio: la programmazione deve suddividere i colli per la messa in macchina. Possiamo tradurre la regola del reparto in un flusso digitale. Il punto di partenza è la competenza di chi quel lavoro lo fa ogni giorno.",
  "secondi": 16
 },
 {
  "id": "E08",
  "titolo": "La stima indicativa",
  "testo": "Per una prima stima dobbiamo capire quanti reparti e sedi sono coinvolti, quali strumenti usate e cosa volete ottenere. Raccogliamo queste informazioni insieme. Il team verifica il perimetro prima di indicare un importo.",
  "secondi": 16
 },
 {
  "id": "E09",
  "titolo": "Parliamone in una call",
  "testo": "Raccontaci in breve come lavorate e cosa vorresti migliorare. Puoi correggere il riepilogo prima di confermarlo. Dopo il salvataggio, scegli l’orario della call di trenta minuti con Echo.",
  "secondi": 14
 },
 {
  "id": "E10",
  "titolo": "Formazione: persone autonome",
  "testo": "Lavoriamo con le persone su un’attività del loro reparto. Proviamo lo strumento insieme e verifichiamo che sappiano usarlo e controllarne il risultato in autonomia.",
  "secondi": 11
 },
 {
  "id": "E11",
  "titolo": "Visione: decidere cosa cambiare",
  "testo": "Seguiamo una commessa dall’ordine alla consegna. Con la direzione scegliamo dove intervenire prima e come misurare il risultato.",
  "secondi": 10
 },
 {
  "id": "E12",
  "titolo": "Comunicazione: dare voce alla manifattura",
  "testo": "Una manifattura ha valore perché sa fare. Aiutiamo le aziende a raccontare quel valore con una comunicazione B2B coerente, dal posizionamento di marca al sito, ai contenuti e al tono di voce.",
  "secondi": 15
 },
 {
  "id": "E13",
  "titolo": "L'analisi si scomputa",
  "testo": "Iniziamo dall’analisi preliminare in azienda. Il costo dell’analisi preliminare è scomputabile dall’investimento complessivo sostenuto con Echo nei dodici mesi successivi.",
  "secondi": 13
 }
];
window.AndreaScelta = (() => { const module = { exports: {} };
// Sceglie quale film di Andrea risponde a una domanda.
// Solo regole scritte nel catalogo: niente modelli linguistici, niente rete,
// niente testo generato. In uscita ci sono soltanto ID del catalogo.

const catalogo = {"catalogVersion":"2027-01-02.1","contractVersion":"1.0","note":"Pattern: parole normalizzate (minuscole, senza accenti). '*' = qualsiasi finale di parola, '..' = fino a 4 parole in mezzo. 'strong' porta al film, 'weak' chiede conferma, 'exclude' sono frasi da ignorare per quel tema, 'suppresses' toglie i temi già compresi in quello più preciso.","films":[{"id":"E01","title":"Chi è Echo","status":"ready","testEnabled":true,"publicApproved":false,"durationSeconds":19.15,"containerSeconds":19.233,"transcript":"Radici nella manifattura. Visione digitale. La nostra esperienza nasce da 25 anni di lavoro nei reparti produttivi. Oggi aiutiamo le aziende a digitalizzare i processi, ridurre le attività ripetitive e integrare l’intelligenza artificiale.","strong":["chi siete","chi e echo","cos e echo","cosa e echo","cosa fate","cosa fa echo","di cosa vi occupate","di cosa si occupa echo","parlami di echo","parlatemi di echo","raccontami di echo","raccontatemi di echo","parlami di voi","presentatevi","presentaci echo","che esperienza avete","quale esperienza avete","da quanto tempo lavorate"],"weak":["chi sei","presentati"],"exclude":[],"suppresses":[]},{"id":"E02","title":"Per chi lavoriamo","status":"ready","testEnabled":true,"publicApproved":false,"strong":["per chi lavor*","per chi sono i vostri","a chi vi rivolgete","a chi si rivolge","vostri clienti","che clienti","quali clienti","clientela","tipo di aziend*","tipi di aziend*","quali aziend*","che aziend*","quali settori","che settori","pmi","lavorate con","lavorate anche con","siete adatti","aziend* piccol*","piccol* aziend*"],"weak":["maglieri*","maglific*","tessil*","moda","calzatur*","pelletteri*","confezioni","settore","per chi e","soluzione giusta per"],"exclude":[],"suppresses":[],"transcript":"Affianchiamo i titolari e chi dirige le piccole e medie imprese manifatturiere. Le nostre radici sono nella moda. Entriamo in azienda, ascoltiamo chi lavora nei reparti e vi aiutiamo a decidere dove investire e da dove partire.","durationSeconds":17.04},{"id":"E03","title":"L'analisi in sede","status":"ready","testEnabled":true,"publicApproved":false,"strong":["analisi in sede","analisi preliminare","analisi in azienda","analisi aziendale","analisi dei processi","analisi iniziale","assessment","sopralluogo","venite in azienda","venite da noi","venite in sede","da dove si parte","da dove part*","da dove si comincia","da dove si inizia","da dove iniz*","da dove cominc*","come si comincia","come si inizia","primo passo"],"weak":["analisi","come lavorate","metodo","come funziona il percorso"],"exclude":[],"suppresses":[],"transcript":"Dopo l’analisi preliminare in azienda, definiamo con voi cinque priorità: formazione, software sartoriale, automazione, intelligenza artificiale e comunicazione B2B. Poi affrontiamo la prima, a piccoli passi, ogni giorno, senza fermare la produzione. Formiamo le persone sui processi che introduciamo, perché possano gestirli in autonomia, senza dipendere da noi.","durationSeconds":27.05},{"id":"E04","title":"La digitalizzazione","status":"ready","testEnabled":true,"publicApproved":false,"strong":["excel","fogli","foglio di calcolo","su carta","di carta","stessi dati","stesso dato","cerc* .. documenti","cartace*","digitalizz*","gestional*","erp","dati duplicat*","dati scollegat*","ricopi*","sched* tecnic*","sistemi separati","sistemi scollegati"],"weak":["digitale","digitali","software","comunicazione .. reparti"],"exclude":[],"suppresses":[],"transcript":"Se cambiate una misura e in produzione arriva ancora la vecchia scheda, partiamo da lì. Sviluppiamo per la vostra azienda un software su misura che collega gli strumenti che usate già. È la tecnologia che deve adattarsi all’azienda, non l’azienda alla tecnologia.","durationSeconds":18.04},{"id":"E05","title":"Automazione e agenti AI","status":"ready","testEnabled":true,"publicApproved":false,"strong":["automazion*","automatizz*","intelligenza artificiale","agenti digitali","attivita ripetitive","lavoro ripetitivo"],"weak":["agente","agenti","chatgpt","chat gpt","robot"],"exclude":["agenti di commercio","agente di commercio"],"suppresses":[],"transcript":"Prendiamo un ordine che viene ricopiato a mano. Possiamo valutare come estrarre i dati, controllarli e passarli al gestionale. Prima di procedere decidiamo quali eccezioni richiedono il controllo di una persona.","durationSeconds":15},{"id":"E06","title":"Formazione sull'AI e AI Act","status":"ready","testEnabled":true,"publicApproved":false,"strong":["ai act","alfabetizzazione","regolamento europeo","formazione .. intelligenza artificiale","formar* .. intelligenza artificiale","cors* .. intelligenza artificiale","intelligenza artificiale .. obbligator*","formazione obbligatoria"],"weak":["normativ*","obblighi","conformita"],"exclude":[],"suppresses":["E05","E10"],"transcript":"In aula lavoriamo su attività del reparto. Chi usa l’intelligenza artificiale impara quali dati proteggere e come verificare il risultato. Adattiamo l’alfabetizzazione prevista dall’AI Act ai ruoli e al contesto.","durationSeconds":16},{"id":"E07","title":"Un caso manifatturiero","status":"ready","testEnabled":true,"publicApproved":false,"strong":["caso studio","casi studio","casi reali","caso reale","casi concreti","caso concreto","caso manifatturier*","vostri casi","referenz*","un esempio","qualche esempio","esempi","esempio concreto","progetti realizzati","progetti avete fatto","risultati ottenuti","risultati avete"],"weak":["un caso","dei casi","lavorato con","lavorato per"],"exclude":["per esempio","ad esempio"],"suppresses":[],"transcript":"Immagina un maglificio: la programmazione deve suddividere i colli per la messa in macchina. Possiamo tradurre la regola del reparto in un flusso digitale. Il punto di partenza è la competenza di chi quel lavoro lo fa ogni giorno.","durationSeconds":16},{"id":"E08","title":"La stima indicativa","status":"ready","testEnabled":true,"publicApproved":false,"strong":["prezz*","costo","costi","costa","costano","costerebbe","costera","costare","tariff*","preventiv*","budget","stima","stime","listino","sconto","sconti","quanto chiedete","quanto si paga","quanto si spende"],"weak":["investimento"],"exclude":["costi di produzione","costo di produzione","costo del prodotto","costi industriali","costo industriale","ridurre i costi","tagliare i costi","controllo dei costi","schede prezzo","scheda prezzo"],"suppresses":["E03"],"transcript":"Per una prima stima dobbiamo capire quanti reparti e sedi sono coinvolti, quali strumenti usate e cosa volete ottenere. Raccogliamo queste informazioni insieme. Il team verifica il perimetro prima di indicare un importo.","durationSeconds":16},{"id":"E09","title":"Parliamone in una call","status":"ready","testEnabled":true,"publicApproved":false,"strong":["call","appuntamento","prenot*","videochiamata","parlare con una persona","parlare con qualcuno","parlare con voi","parlare con un consulente","contattar*","contatti","chiamarvi","potete chiamar*","potreste chiamar*","chiamatemi","richiamatemi","un incontro","incontrarci","incontrarvi","colloquio"],"weak":["telefono","calendario"],"exclude":["call center"],"suppresses":[],"transcript":"Raccontaci in breve come lavorate e cosa vorresti migliorare. Puoi correggere il riepilogo prima di confermarlo. Dopo il salvataggio, scegli l’orario della call di trenta minuti con Echo.","durationSeconds":14},{"id":"E10","title":"Formazione: persone autonome","status":"ready","testEnabled":true,"publicApproved":false,"strong":["formazione","formare","formate","corsi","un corso","corso di","workshop","insegnate","imparare"],"weak":["corso","competenze","non sanno usare","pilastri","persone .. autonom*"],"exclude":["nel corso","in corso"],"suppresses":[],"transcript":"Lavoriamo con le persone su un’attività del loro reparto. Proviamo lo strumento insieme e verifichiamo che sappiano usarlo e controllarne il risultato in autonomia.","durationSeconds":11},{"id":"E11","title":"Visione: decidere cosa cambiare","status":"ready","testEnabled":true,"publicApproved":false,"strong":["visione","mappa* .. process*","mappatura","quali processi","cosa automatizzare","cosa resta umano","cosa resta alle persone","governar*","governance","kpi","indicatori","misura* .. risultat*","priorita","roadmap","strategia"],"weak":["come lavorate","metodo","processi","pilastri"],"exclude":[],"suppresses":[],"transcript":"Seguiamo una commessa dall’ordine alla consegna. Con la direzione scegliamo dove intervenire prima e come misurare il risultato.","durationSeconds":10},{"id":"E12","title":"Comunicazione: dare voce alla manifattura","status":"ready","testEnabled":true,"publicApproved":false,"strong":["comunicazione","brand","posizionamento","tono di voce","tone of voice","marketing","linkedin","social","farci conoscere","farsi conoscere"],"weak":["pilastri","b2b","contenuti","visibilita","sito web"],"exclude":["comunicazione interna","comunicazione tra","comunicazione fra"],"suppresses":[],"transcript":"Una manifattura ha valore perché sa fare. Aiutiamo le aziende a raccontare quel valore con una comunicazione B2B coerente, dal posizionamento di marca al sito, ai contenuti e al tono di voce.","durationSeconds":15},{"id":"E13","title":"L'analisi si scomputa","status":"ready","testEnabled":true,"publicApproved":false,"strong":["scomput*","detratt*","detrarre","scalat* .. investimento","si scala","viene scalat*","recuper* .. costo","recuper* .. analisi","analisi .. rimbors*","rimbors* .. analisi","12 mesi","dodici mesi"],"weak":[],"exclude":[],"suppresses":["E03","E08"],"transcript":"Iniziamo dall’analisi preliminare in azienda. Il costo dell’analisi preliminare è scomputabile dall’investimento complessivo sostenuto con Echo nei dodici mesi successivi.","durationSeconds":13}]};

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

return module.exports.creaRouter(); })();
