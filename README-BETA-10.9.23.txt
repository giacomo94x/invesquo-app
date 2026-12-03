FINHOLDRA BETA 10.9.23 – PACCHETTO COMPLETO GITHUB/NETLIFY

CORREZIONE PRINCIPALE
Le nuove opzioni Noir X e Noir Blue apparivano nelle Impostazioni ma il gestore onchange dello stile rifiutava entrambi i valori e tornava a Flat. Ora entrambi sono ammessi, vengono applicati subito e salvati nel profilo.

COME SELEZIONARE
Impostazioni > Aspetto > Stile dell’interfaccia > Noir Blue oppure Noir X. Il colore del tema è indipendente dallo stile.

INSTALLAZIONE
Caricare le cartelle/file dello ZIP nella radice del branch beta: app/ e netlify.toml. Le Netlify Functions restano in app/netlify/functions. Netlify base=app, publish=., functions=netlify/functions.

Se dopo il deploy vedi vecchi contenuti, aggiorna forzatamente la pagina: Ctrl+F5 su desktop o chiudi e riapri la PWA. Controlla che l'app mostri Beta 10.9.23.

Dati e portafogli non modificati.
