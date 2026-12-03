FINHOLDRA BETA 10.9.116 COMPLETA
================================
Base: Beta 10.9.115. Struttura: app/ e netlify.toml nella radice di GitHub branch beta.

1. GEM: il recupero dei contratti Milano in EUR mantiene verifica ticker/ISIN e utilizza ora intervalli di prezzo compatibili con le altre azioni GEM; rimosso il limite storico 50-1000 EUR che scartava altri titoli. Quotazione Alphabet lasciata byte-per-byte invariata.
2. Palette dinamiche: verde/rosso più vivi con varianti leggibili per temi chiari.
3. Liquid Glass: maggiore profondità, riflessi e trasparenza (rispetto a preferenze di accessibilità).
4. Finitura premium: gerarchia e focus visivi, adattamento ai temi, senza alterare dati finanziari.
5. Mastro: comandi verticali, nuova lettura delle categorie e verifica dati registrati; nessuna stima di rischio non supportata.
6. Ricerca: richieste identiche coalescenti, cache di 90 secondi, arricchimento dei metadati ISIN e valuta su ticker identici; Radar corregge risultati obsoleti/richieste successive.
7. Consegna: tutti i file frontend e 20 Netlify Functions. Nessun dato del portafoglio modificato.

Controlli: sintassi 28 script inline, moduli JS e Netlify, referenze asset e archivio zip. Le risposte delle fonti esterne e la resa sul deploy Netlify non sono state testate in produzione.
