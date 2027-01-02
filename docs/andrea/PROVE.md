# Andrea: rapporto delle prove, 31 dicembre 2026

`node --test tests/andrea/*.test.js`: 70 prove, tutte superate. Dati inventati, Node 22, Chromium.

| Area | Che cosa è stato provato |
|---|---|
| Accettazione | «chi siete» → E01; Excel → E04 da produrre; formazione e prezzi → E10/E08; meteo → nessun film |
| Scelta del film | una domanda per tema, domande ambigue, fuori perimetro, ostili; ogni titolo porta al suo film |
| Contratto | risposta identica al testo, campi in più o errati respinti, limiti di lunghezza |
| Interruzione | la nuova domanda ferma il film; una risposta in ritardo o dopo lo stop viene scartata |
| Errori | versione o ID sconosciuti, 500, rete caduta, attesa troppo lunga → fallback |
| Conferma | doppio clic, ricarica, risposta persa dopo il salvataggio, nuovo tentativo: un solo record |
| Concorrenza | 20 conferme uguali da 4 processi insieme: un solo record |
| Guasti | errore a metà transazione: annullata, 503, nessun calendario; il nuovo tentativo riesce |
| Titolarità | ripresa, correzione e revoca respinte a chi non ha la chiave; dopo la revoca i dati non sono nel file |
| Contenimento | spento in produzione, interruttore generale, ritiro di un film |
| Privacy | nessuna richiesta verso altri siti; chiave non salvata in chiaro; nessun dato nei log |

## Non verificato

- L'interfaccia definitiva di Andrea: le prove nel browser usano un banco senza grafica. Accessibilità, schermi piccoli, sottotitoli e voce vanno collaudati dopo l'integrazione.
- Il film E01: riproduzione e interruzione sono provate con un video generato.
- La conferma su Vercel: manca un database di prova, risponde 503.
- La compatibilità con la rotta già presente in Echo Hub: non consultata.
- Il calendario: controllato l'indirizzo, non aperto.
- La scelta del film è a parole chiave: frasi molto diverse da quelle previste finiscono nel fallback. Il catalogo va ampliato con le domande vere.

`scripts/check_home.py` segnala 5 problemi sulla homepage, presenti anche prima di questo lavoro. La homepage non è stata toccata.

## Homepage con Andrea, 2 gennaio 2027

La pagina usa le regole direttamente nel browser (`andrea/scelta.js`, generato da `node scripts/andrea/scelta.js`): la domanda non viene inviata a nessun server. La rotta `/api/andrea/select` resta disponibile con il contratto 1.0.

I film sono in `andrea/film/`, approvati il 2 gennaio 2027: verticali (`E01.mp4`…`E13.mp4`), su grigio (`grigio-E01.mp4`…`grigio-E13.mp4`) e attesa (`grigio-attesa.mp4`). Se un film non si carica, la pagina mostra la risposta scritta. «Prepara la call» compare solo in locale e sulle anteprime.

    node --test tests/andrea/*.test.js

Con i film presenti le prove della homepage coprono 1440, 1024, 390 e 320 px; senza film quelle prove si saltano.
