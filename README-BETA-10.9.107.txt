FINHOLDRA BETA 10.9.107 — PACCHETTO COMPLETO GITHUB/NETLIFY

Contenuti da caricare nel branch beta:
- app/ (frontend, asset, funzioni Netlify)
- netlify.toml nella radice repository

Modifiche:
1) Grafici da 1S a MAX: ultimo punto intraday verificato integrato nel giorno corrente, senza trattarlo come chiusura definitiva.
2) Timestamp GEM nel futuro: l'orario non viene presentato come esecuzione reale; la rilevazione è marcata come acquisizione dell'app. Il server alphabet.js delle quotazioni rimane IDENTICO.
3) Grafico 1G GEM: se tra contratti storici e ultima quotazione mancano rilevazioni, il prezzo finale è mostrato isolato, senza collegamento tratteggiato che possa far sembrare noto l'andamento. Collegamento continuo solo se distanza temporale <= 2 minuti.
4) Nuovo pulsante Storico rendimento accanto a Storico transazioni, per ogni posizione, con periodi 1G, 1S, 1M, 3M, 6M, 1A, MAX e metriche ROI euro, ROI percentuale, MWRR annualizzato (solo con >=28 giorni).
5) Grafico rendimento in sola lettura: aggregazione flussi di acquisto/vendita reali, nessuna alterazione di quote, PMC, capitoli o storico.

LIMITI: quotazioni da fonti pubbliche possono essere differite; un timestamp di mercato incoerente viene mostrato solo come ora di acquisizione app; MWRR non calcolabile con dati insufficienti. Per posizioni con transazioni non complete il grafico avvisa della discrepanza quantitativa.

Verifica deploy: testare 1G e 1M Alphabet durante la seduta e Storico rendimento su VWCE. Effettuare hard refresh del browser dopo Netlify deploy.
