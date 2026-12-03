FINHOLDRA Beta 10.9.120 — sincronizzazione quotazioni

1) Grafico e card: il prezzo visualizzato nella card della scheda titolo ora coincide con l'ultimo punto verificato quando quel punto ha un timestamp almeno pari alla quotazione salvata.
2) ETF e altri mercati Yahoo: la funzione quote ricerca l'ultima candela intraday a un minuto disponibile, con fallback allo storico 5d; seleziona il dato più recente documentato fra candela e metadata.
3) Il refresh registra la data/orario restituiti dalla fonte; non promuove prezzi differiti a prezzi attuali solo perché la richiesta è stata completata ora.
4) Tooltip: rimossa l'indicazione "rilevata dall'app"; l'eventuale ritardo del prezzo viene indicato quando supera 2 minuti.
5) Il modulo Netlify Alphabet originale è invariato. Prezzi in tempo reale entro due minuti non possono essere garantiti su fonti pubbliche differite.

Installare app/ e netlify.toml nella root del branch beta, senza modificare la configurazione Netlify.
