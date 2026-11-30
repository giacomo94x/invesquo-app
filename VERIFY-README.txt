FINHOLDRA 10.9.99 — PULIZIA CONSERVATIVA

Per il branch beta. NON caricare direttamente lo ZIP su Netlify: estrailo e carica tutto su GitHub senza alterare la struttura.

Cartelle: radice repository/netlify.toml ; radice repository/app/index.html ; app/netlify/functions/*.js ; app/netlify/lib/market-data.js

Netlify: Base app ; Publish . ; Functions netlify/functions. Non modificarle.

Modifiche della 10.9.99: eliminata copia JS inutilizzata test-main.js; versioni allineate su 10.9.99; cache-busting degli asset effettivamente referenziati, senza modifiche alla logica; aggiunto controllo statico di integrita.

IMPORTANTE: GitHub Upload files non elimina automaticamente file vecchi: test-main.js, se gia presente sul repository, restera fino a rimozione manuale. Non cancellare niente per eseguire il deploy.

ALPHABET: modulo 10.9.98 originale mantenuto IDENTICO (storico Investing / Borsa Italiana).
Le fonti quotazioni reali non sono testabili offline.
