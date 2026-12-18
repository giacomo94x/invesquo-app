Beta 10.9.31: Buoni Minori esistenti: diagnosi dati mancanti e stima degli interessi visibile in Investimenti. Nessun movimento inventato.
Beta 10.9.30: proiezione giornaliera indicativa del risparmio postale a partire dal montante e dalla scadenza. Distinzione esplicita dai rendimenti contrattuali anticipati.
Beta 10.9.29: colori icone Academy allineati alle categorie in Investimenti, comprese eventuali personalizzazioni.
Beta 10.9.28: bandierina SVG più grande correttamente impugnata dalla mano sinistra di Finn (a destra sullo schermo), anche durante le animazioni; aggiornato anchor SVG per evitare che la bandiera appaia staccata.
Beta 10.9.27: bandierina di Finn attiva su tutte le schermate quando selezionato In tutta l’app; Noir Blue segue la tinta dinamica anche su card, pulsanti e pannelli.
Beta 10.9.26: rimosso il sottolineato dai tab selezionati mantenendo alone e rilievo; bandierina di Finn più grande, in mano e animata con sventolio periodico.
Beta 10.9.23: fix selezione Noir X / Noir Blue: validazione del menu Aspetto allineata al renderer; palette scura Noir X indipendente dal tema base; asset version aggiornati.
Beta 10.9.22: aggiunto Noir Blue, stile blu rivoluzionario separato da Noir X. Conservate entrambe le versioni e tutti gli altri stili.
Beta 10.9.21: rinumerazione richiesta della build 10.9.118 (stesso codice funzionale e Noir X).
Beta 10.9.118: pulsanti titoli responsivi su mobile in tutti i temi/stili; nuovo stile "Noir X" scuro premium; fix overflow pulsanti Storico rendimento/transazioni.
Beta 10.9.116: GEM recupero invariato, palette dinamiche luminose, Liquid Glass potenziato, Mastro menu/statistiche, cache ricerche e Radar anti-race.
Beta 10.9.115: proporzioni Mira/Mastro; quote nel donut; aggiornamento 1M+; Ingrandisci sotto Acquisti registrati; date a scadenza.
Beta 10.9.114: Mastro con trasparenza reale; MAX Storico rendimento con asse temporale intero e dati ROI solo dal primo acquisto, miglior fonte storica.
Beta 10.9.113: fix 1M+ e MAX, Mastro riallineato a Mira/Nexus, test 3 decimali rimosso, contatori store corretti.
Beta 10.9.112: Finn bubble PC a destra; Radar ETF in parallelo; Nexus analisi tecniche.
## Beta 10.9.102
- Alphabet 1G: prezzi dei singoli contratti su Borsa Italiana (Milano EUR) invece di endpoint Investing intraday non disponibile.
- Alphabet 1S: chiusure Yahoo Milan verificate + riferimento Borsa Italiana datato e ultima contrattazione.
- Il modulo quotazioni Alphabet funzionante resta byte-per-byte invariato.
- Nessuna curva artificiale per intervalli con dati insufficienti.

## Beta 10.9.101
- Alphabet Classe C Milano: recupero storico separato per 1G/1S tramite fonti specifiche Milano EUR, con fallback a rilevazioni verificate.
- Quotazione corrente Alphabet funzionante lasciata invariata.
- Nessuna curva artificiale per sedute senza storico intraday.

## Beta 10.9.96 — stabilizzazione controllo funzioni
- Allineato il nome del servizio dichiarato dall’endpoint health con il frontend.
- Accettate entrambe le identificazioni note nel controllo dello stato, senza alterare la verifica di ok=true.
- Aggiornati version.json, package.json e versione di riserva mostrata nell’interfaccia.
- Percorsi Netlify e altre funzioni invariati.

## Beta 10.9.95
- Ripristinata esclusivamente la funzione Alphabet Milano dalla Beta 10.9.92: 1GOOG.MI, EUR, classe C, senza cambi di ticker o conversioni in USD.
- Nessun cambiamento alle altre funzioni, ai futures, al tema o alla struttura Netlify.

## Beta 10.9.92
- Distribuzione completa: incluse tutte e 12 le funzioni Netlify effettivamente richieste dal frontend.
- Quotazioni Yahoo per strumenti e Alphabet EUR Milano, e indici con verifiche di ticker, valuta e timestamp.
- Endpoint obbligazioni sempre esistenti: rispondono con errore esplicito quando non possono verificare la fonte MOT, senza inventare prezzi.
- Confermata sezione Impostazioni Aspetto dalla 10.9.91.
- Pubblicare da repository GitHub (branch beta) tramite Netlify build o Netlify CLI: il solo drag-and-drop statico non distribuisce le funzioni.

## Beta 10.9.91 — Ripristino sezione Aspetto
- Corretto il nome cercato dal raggruppamento impostazioni: "Aspetto" (non solo "Aspetto e colori").
- Ripristinati Lingua, Tema, Stile, colore dinamico e le restanti impostazioni prima di Aspetto avanzato.
- Conservate le preferenze esistenti: nessun reset del profilo o dei salvataggi.
- Pacchetto completo del sito, incluse le funzioni Netlify già presenti nella beta 10.9.90; nessuna modifica alle funzioni.

## Beta 10.9.90 — Correzione distribuzione e salvataggio
- Tema e Stile nello stesso blocco Aspetto e realmente affiancati anche su iPhone (salvo schermi estremamente stretti).
- Salvataggio delle preferenze verificato leggendo il valore persistito; impossibile ricevere una falsa conferma di salvataggio se il profilo non è attivo o localStorage fallisce.
- Refresh Home grafico dopo applicazione delle preferenze, mantenendo i colori tema.
- I file non modificati, incluse netlify/functions, non fanno parte della patch. NON pubblicare lo ZIP incrementale da solo come deploy Netlify: sovrascrivere i singoli file nel repository GitHub mantenendo tutti gli altri.


## Beta 10.9.94 (pacchetto completo)
- Incorporate le correzioni a futures 1G e controlli grafici.
- Integrate le correzioni a quotazioni Alphabet e BTP dalla patch piu recente.
- Grafico Patrimonio e valore con sfondo legato alla palette effettiva, inclusa tinta dinamica.
- Distribuzione con cartella app/ e Netlify Functions senza cambi ai percorsi.

Beta 10.9.97: Alphabet GEM 1GOOG.MI EUR — recupero da candele Yahoo verificate anche con metadata stale; fallback intraday 5m/15m; nessuna conversione USD e nessun dato sintetico.

Beta 10.9.98 — Modulo Alphabet storico ripristinato dal commit 8b55bf4b (Investing.com Milano EUR → Borsa Italiana GEM; nessun fallback Yahoo). Nessun valore numerico preimpostato.


### Beta 10.9.100
- Alphabet GEM 1G: interrogazione di due endpoint Yahoo per lo storico autentico in EUR; nessuna modifica al modulo quotazioni Investing/Borsa Italiana.
- Se lo storico intraday non è disponibile non viene mostrata una falsa linea piatta.


## Beta 10.9.104
- Grafici 1G GEM: polling attivo ogni 20 secondi durante la visione della scheda e caricamento parziale dei contratti recenti. Latenza reale dipendente dalla fonte.
- Nuovi endpoint dedicati GEM per quotazioni e storico, con controllo ISIN/ticker EUR.
- Prezzi Alphabet invariati: la funzione originaria `alphabet.js` resta identica alla beta funzionante.
- Nessuna modifica alle fonti di ETF, futures, BTP, giochi e temi.

## Beta 10.9.106
- Test non distruttivo nella scheda degli ETF: confronto rendimento reale vs PMC arrotondato a tre decimali. Il rendimento ufficiale del portafoglio, costEur e registro delle operazioni rimangono invariati.
