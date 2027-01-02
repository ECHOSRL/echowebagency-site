# Andrea: contratto 1.0 fra interfaccia e server

Ambiente di prova. In produzione le due rotte rispondono sempre 503.

## 1. Scelta del film: `POST /api/andrea/select`

Nessun altro campo è accettato: niente audio, recapiti o contesto.

```json
{"version":"1.0","requestId":"demo-1","question":"Chi siete?","confirmedId":null}
```

- `question`: 1–300 caratteri. `requestId`: 1–64 fra lettere, numeri, `-` e `_`; nuovo a ogni invio.
- `confirmedId`: per confermare si rimanda **la stessa domanda** con l'ID scelto. Il server non tiene sessioni: rifà il conto e accetta solo un ID che aveva davvero proposto.

Risposta 200:

```json
{"version":"1.0","requestId":"demo-1","kind":"video","ids":["E01"]}
```

| `kind` | `ids` | L'interfaccia |
|---|---|---|
| `video` | uno, film abilitato per la prova | lo riproduce |
| `draft` | uno, copione non registrato | dice che il film non c'è ancora |
| `clarify` | da uno a quattro, nell'ordine in cui compaiono nella domanda | chiede quale tema |
| `fallback` | vuoto | propone testo verificato o confronto con Echo |

Mai link o testo generato. Con gli errori (403 altro sito, 405, 422 dati non validi, 429 con `Retry-After`, 503 spento) il corpo è comunque un `fallback`.

Catalogo e parole chiave: `api/_andrea/catalog.json`. Per abilitare un film: `status: "ready"` e `testEnabled: true`. `publicApproved` è un promemoria, oggi `false` per tutti.

## 2. Conferma della richiesta: `/api/questionario/prenota`

`POST` con intestazione `Idempotency-Key: <UUID>`, la stessa per doppio clic, nuovo tentativo e ricarica.

```json
{"version":"1.0","sessionId":"11111111-1111-4111-8111-111111111111","nameRole":"Demo, titolare","email":"demo@example.org","companySite":"Demo","sectorSize":"Tessile, 10–49","goalPriority":"Ordini, alta","sitesTeams":"Una sede, produzione","tools":"Excel","digitalLevel":"Carta o fogli separati","availability":"Mattina","privacyVersion":"test-v1","marketing":false}
```

Servono `version`, `sessionId`, `nameRole`, `companySite` e `privacyVersion`; il resto può essere vuoto. `marketing` assente vale `false`. In prova l'email deve stare su un dominio riservato (`example.org`, `.test`…): un indirizzo vero riceve 422.

| Stato | Significato | Corpo |
|---|---|---|
| 201 | salvata ora | `{"saved":true,"receiptId":"demo-001","calendar":"https://calendar.app.google/Ffq46UTad1amrEzL7"}` |
| 200 | già salvata, stessa ricevuta | identico |
| 409 | chiave o sessione già usate con dati diversi | `{"saved":false,"error":"conflict"}` |
| 422 | dati da correggere | `{"saved":false,"error":"validation","fields":{"email":"…"}}` |
| 429 | troppi tentativi | `{"saved":false,"error":"rate_limit"}` e `Retry-After` |
| 503 | non disponibile | `{"saved":false,"error":"unavailable"}` |

Il calendario compare solo con `saved: true`. Aprirlo non è una prenotazione.

### Aggiunte per il titolare (non cambiano il `POST`)

Titolare è chi presenta insieme chiave di conferma e sessione. «Non esiste» e «non è tua» danno la stessa risposta, 404.

- `GET` con `X-Echo-Session`: rilegge le risposte salvate.
- `PUT` con stessa chiave e stesso `sessionId`: corregge, mantiene la ricevuta, aumenta `revision`.
- `DELETE` con `X-Echo-Session`: cancella le risposte. Un vecchio reinvio non le ricrea (409).

## 3. Collegare l'interfaccia

`andrea-client.js` contiene la parte delicata, senza grafica:

```html
<script src="/andrea-client.js"></script>
<script>
  const selettore = AndreaClient.creaSelettore({ idNoti, videoPronti: ['E01'], interrompi: fermaFilm });
  selettore.chiedi(testo).then(mostra);   // {kind, ids}; null = risposta superata, da ignorare
  selettore.conferma('E08').then(mostra); // solo un ID appena proposto
  selettore.stop();                       // oppure reset()

  const conferma = AndreaClient.creaConferma();
  conferma.conferma(risposte).then(mostraEsito); // {esito, receiptId, calendario, campi}
</script>
```

- `esito`: `salvata`, `correggi`, `conflitto`, `attendi`, `riprova`. `calendario` è valorizzato solo con `salvata`.
- Le risposte restano in `sessionStorage` fino alla chiusura della scheda o alla revoca; `conferma.risposte()` le ripristina dopo una ricarica.
- `AndreaClient.stimaOrientativa(risposte)` restituisce «Stima da validare», importo `null` e i dati mancanti. Non contiene formule.

Da sistemare all'integrazione, in `vercel.json`:

- `Permissions-Policy` oggi vieta il microfono a tutto il sito (`microphone=()`). Per la domanda a voce serve `microphone=(self)` sulla sola pagina di Andrea.
- La CSP consente video solo dallo stesso dominio: il film va servito dal sito, non da un link esterno.
- La dettatura integrata di alcuni browser manda l'audio ai server del produttore: va detto nell'informativa, oppure si lascia solo il testo.

## 4. Accensione e spegnimento

| Variabile | Effetto |
|---|---|
| `VERCEL_ENV=production` | tutto spento, sempre |
| `VERCEL_ENV=preview` | scelta del film accesa |
| `ANDREA_ENABLED=1` / `0` | accende in locale / spegne subito ovunque |
| `ANDREA_REVOKED_IDS=E01` | ritira singoli film |
| `ANDREA_SANDBOX_DB=/percorso/coda.sqlite` | coda di prova; se manca, la conferma risponde 503 |

La coda su file funziona in locale. Sulle anteprime Vercel il disco non dura, quindi la conferma risponde 503 invece di fingere un salvataggio: lì serve un database di prova. Anche il limite di richieste oggi vale per singola istanza.

## 5. Provare

Avviare il sito in locale:

```bash
node scripts/andrea/server.js 8741
```

Eseguire le prove (servono Playwright con Chromium e ffmpeg):

```bash
node --test tests/andrea/*.test.js
```

Vedere la coda commerciale di prova:

```bash
node scripts/andrea/coda.js
```
