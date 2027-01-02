/* Collegamento fra l'interfaccia di Andrea e le due rotte /api.
   Nessuna grafica e nessun microfono qui dentro: solo richieste, controlli e stato.
   Uso: AndreaClient.creaSelettore({...}) e AndreaClient.creaConferma({...}). */
(function (radice, fabbrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabbrica();
  else radice.AndreaClient = fabbrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var VERSIONE = '1.0';
  var CALENDARIO = 'https://calendar.app.google/Ffq46UTad1amrEzL7';
  var MEMORIA = 'echo-andrea-conferma-v1';

  function uuid() { return crypto.randomUUID(); }

  /* Fetch con tempo massimo e interruzione esterna. */
  function chiama(fetchFn, url, opzioni, ms, controllo) {
    var timer = setTimeout(function () { controllo.abort(); }, ms);
    return fetchFn(url, Object.assign({ credentials: 'same-origin', cache: 'no-store', redirect: 'error', signal: controllo.signal }, opzioni))
      .then(function (r) {
        return r.json().catch(function () { return null; }).then(function (corpo) {
          return { stato: r.status, corpo: corpo, attesa: Number(r.headers.get('Retry-After')) || null };
        });
      })
      .finally(function () { clearTimeout(timer); });
  }

  /* opzioni: videoPronti (ID con film nell'interfaccia), idNoti (tutti gli ID),
     interrompi (ferma film e sottotitoli), fetch, timeoutMs. */
  function creaSelettore(o) {
    var noti = o.idNoti, pronti = o.videoPronti, interrompi = o.interrompi || function () {};
    var fetchFn = o.fetch || fetch.bind(globalThis);
    var giro = 0, attivo = null, ultima = null;

    function ferma() {
      giro += 1;
      if (attivo) attivo.abort();
      attivo = null;
      interrompi();
    }

    function controlla(r, requestId) {
      var c = r.corpo;
      if (r.stato !== 200 || !c || c.version !== VERSIONE || c.requestId !== requestId || !Array.isArray(c.ids)) return null;
      if (c.ids.some(function (id) { return noti.indexOf(id) < 0; }) || new Set(c.ids).size !== c.ids.length) return null;
      var n = c.ids.length;
      if (c.kind === 'video') return n === 1 && pronti.indexOf(c.ids[0]) >= 0 ? c : null;
      if (c.kind === 'draft') return n === 1 ? c : null;
      if (c.kind === 'clarify') return n >= 1 ? c : null;
      return c.kind === 'fallback' && n === 0 ? c : null;
    }

    /* Restituisce {kind, ids} oppure null se nel frattempo è arrivata una domanda nuova o uno stop. */
    function invia(domanda, confirmedId) {
      ferma();
      var mio = giro, requestId = uuid(), controllo = new AbortController();
      attivo = controllo;
      return chiama(fetchFn, '/api/andrea/select', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ version: VERSIONE, requestId: requestId, question: domanda, confirmedId: confirmedId })
      }, o.timeoutMs || 6000, controllo)
        .then(function (r) { return controlla(r, requestId); }, function () { return null; })
        .then(function (c) {
          if (mio !== giro) return null;
          attivo = null;
          var esito = c ? { kind: c.kind, ids: c.ids } : { kind: 'fallback', ids: [] };
          ultima = { domanda: domanda, proposti: esito.kind === 'clarify' ? esito.ids : [] };
          return esito;
        });
    }

    return {
      chiedi: function (testo) {
        var d = String(testo || '').trim();
        if (!d || Array.from(d).length > 300) { ferma(); return Promise.resolve({ kind: 'fallback', ids: [] }); }
        return invia(d, null);
      },
      conferma: function (id) {
        if (!ultima || ultima.proposti.indexOf(id) < 0) { ferma(); return Promise.resolve({ kind: 'fallback', ids: [] }); }
        return invia(ultima.domanda, id);
      },
      stop: ferma,
      reset: function () { ferma(); ultima = null; }
    };
  }

  /* Conferma della richiesta. La chiave resta la stessa per doppio clic, nuovo tentativo e
     ricarica della pagina; vive in sessionStorage e sparisce chiudendo la scheda. */
  function creaConferma(o) {
    o = o || {};
    var fetchFn = o.fetch || fetch.bind(globalThis);
    var memoria = o.memoria || sessionStorage;
    var inCorso = null, stato = null;

    try { stato = JSON.parse(memoria.getItem(MEMORIA)); } catch (e) { stato = null; }
    if (!stato || !stato.sessionId || !stato.chiave) stato = { sessionId: uuid(), chiave: uuid(), risposte: null };
    function salva() { try { memoria.setItem(MEMORIA, JSON.stringify(stato)); } catch (e) { /* la prova continua senza ripresa */ } }
    salva();

    function richiesta(metodo, risposte) {
      var h = { 'Idempotency-Key': stato.chiave }, corpo;
      if (risposte) {
        h['Content-Type'] = 'application/json';
        corpo = JSON.stringify(Object.assign({}, risposte, { version: VERSIONE, sessionId: stato.sessionId, marketing: risposte.marketing === true }));
      } else h['X-Echo-Session'] = stato.sessionId;
      return chiama(fetchFn, '/api/questionario/prenota', { method: metodo, headers: h, body: corpo }, o.timeoutMs || 10000, new AbortController());
    }

    /* Il calendario esce solo da qui: salvataggio confermato e indirizzo esatto. */
    function esito(r) {
      var c = r.corpo || {};
      if ((r.stato === 200 || r.stato === 201) && c.saved === true && c.receiptId && c.calendar === CALENDARIO) {
        return { esito: 'salvata', receiptId: c.receiptId, calendario: CALENDARIO };
      }
      if (r.stato === 422) return { esito: 'correggi', campi: c.fields || {}, calendario: null };
      if (r.stato === 409) return { esito: 'conflitto', calendario: null };
      if (r.stato === 429) return { esito: 'attendi', secondi: r.attesa, calendario: null };
      return { esito: 'riprova', calendario: null };
    }

    function manda(metodo, risposte) {
      if (inCorso) return inCorso; // doppio clic: una sola richiesta
      stato.risposte = risposte;
      salva();
      inCorso = richiesta(metodo, risposte)
        .then(esito, function () { return { esito: 'riprova', calendario: null }; })
        .finally(function () { inCorso = null; });
      return inCorso;
    }

    return {
      risposte: function () { return stato.risposte; },
      conferma: function (risposte) { return manda('POST', risposte); },
      rettifica: function (risposte) { return manda('PUT', risposte); },
      riprendi: function () {
        return richiesta('GET').then(function (r) { return r.stato === 200 ? r.corpo : null; }, function () { return null; });
      },
      revoca: function () {
        return richiesta('DELETE').then(function (r) {
          var ok = r.stato === 200 && !!r.corpo && r.corpo.revoked === true;
          if (ok) { stato = { sessionId: uuid(), chiave: uuid(), risposte: null }; salva(); }
          return ok;
        }, function () { return false; });
      }
    };
  }

  /* Facciata della stima: finché non c'è un listino pubblico approvato non esiste alcun importo. */
  function stimaOrientativa(risposte) {
    var servono = { sectorSize: 'settore e numero di persone', sitesTeams: 'sedi e reparti', tools: 'strumenti in uso', digitalLevel: 'livello digitale' };
    return {
      stato: 'Stima da validare',
      importo: null,
      modello: '0.9.1',
      nota: 'Stima indicativa e non vincolante, da confermare dopo il confronto con Echo e la definizione del perimetro.',
      mancano: Object.keys(servono).filter(function (k) { return !String((risposte || {})[k] || '').trim(); }).map(function (k) { return servono[k]; })
    };
  }

  return { creaSelettore: creaSelettore, creaConferma: creaConferma, stimaOrientativa: stimaOrientativa };
});
