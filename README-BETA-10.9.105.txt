Finholdra Beta 10.9.105 — completa

- Grafici GEM da 1S a MAX: l’ultima quotazione verificata viene integrata nella serie e aggiornata automaticamente con la scheda aperta, senza sostituire i giorni storici.
- Grafici 1G GEM: caricamento iniziale ampliato da 14 a 26 pagine di contratti; aggiornamento incrementale da 3 a 4 pagine.
- Alphabet: NON modificato app/netlify/functions/alphabet.js.
- Nessuna modifica ai percorsi Netlify: base app, publish ., functions netlify/functions.
- Gli storici restano limitati alle quotazioni pubblicate dalle fonti. Per 1G l'ultimo minuto non è garantibile se Borsa Italiana è differita.

INSTALLAZIONE: sul branch beta di GitHub caricare app/ e netlify.toml nella radice; NON caricare l'archivio direttamente su Netlify.
