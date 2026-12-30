/*
 * Testi fissi della guida in italiano e menu laterale. Per una nuova lingua:
 * copiare la cartella it/ (es. in en/), tradurre questo file e le pagine.
 * `keys` aggiunge parole con cui la ricerca trova la pagina.
 */
window.GUIDE_STRINGS = {
  ui: {
    guide: "Guida",
    contents: "Indice",
    commands: "Comandi",
    themeShort: "Tema",
    privacyShort: "Privacy",
    filter: "Cerca nella guida…",
    noResults: "Nessuna sezione trovata",
    onThisPage: "In questa pagina",
    prev: "Precedente",
    next: "Successiva",
    support: "Assistenza",
    website: "Sito web",
    privacy: "Informativa privacy",
    download: "Scarica",
    downloadFor: "Scarica per",
    readGuide: "Leggi la guida",
    version: "Versione",
    otherFormats: "Altri sistemi e formati",
    theme: "Tema chiaro o scuro",
    checking: "Ricerca dell'ultima versione…",
    latestVersion: "Ultima versione:",
    downloadFallback: "Non è stato possibile leggere l'elenco dei file. Tutti i download sono qui:",
    otherSystem: "Il programma va scaricato sul computer da usare. Qui sotto trovi tutti i download disponibili.",
    noDownloads: "I link di download non sono configurati.",
    credit: "{{name}} è basato sul progetto open source RustDesk.",
    license: "Licenza AGPL-3.0",
    sourceCode: "Codice sorgente"
  },
  nav: [
    {
      title: "Per iniziare",
      pages: [
        { file: "index.html", title: "Benvenuto" },
        { file: "installazione.html", title: "Download e installazione", keys: "windows macos linux android ios msi dmg permessi" },
        { file: "primi-passi.html", title: "La finestra principale", keys: "id password stato server pronto" }
      ]
    },
    {
      title: "Assistere un dispositivo",
      pages: [
        { file: "connettersi.html", title: "Collegarsi a un dispositivo", keys: "connetti id password ticket rubrica preferiti recenti link impronta" },
        { file: "sessione.html", title: "Durante la sessione", keys: "toolbar monitor tastiera chat chiamata registrazione modalità privacy riavvio terminale" },
        { file: "schermi.html", title: "Schermi e multimonitor", keys: "monitor multimonitor tutti gli schermi finestre individuali cambia schermo schermo virtuale" },
        { file: "azioni-controllo.html", title: "Azioni controllo", keys: "elevazione ctrl alt canc riavvia blocca input cambia lato password sistema operativo" },
        { file: "visualizzazione.html", title: "Visualizzazione e qualità", keys: "scala qualità codec risoluzione cursore audio appunti modalità privacy" },
        { file: "tastiera-mouse.html", title: "Tastiera e mouse", keys: "modalità mappa legacy traduzione mouse relativo trackpad android" },
        { file: "chat-chiamata.html", title: "Chat e chiamata vocale", keys: "messaggi voce microfono" },
        { file: "registrazione.html", title: "Registrazione e schermate", keys: "video registra cattura schermata" },
        { file: "trasferimento-file.html", title: "Trasferimento file", keys: "file cartelle copia incolla" },
        { file: "terminale.html", title: "Terminale", keys: "shell powershell cmd bash amministratore" },
        { file: "tunnel-rdp.html", title: "Tunnel TCP e RDP", keys: "port forward rdp desktop remoto porta" },
        { file: "stampante-remota.html", title: "Stampante remota", keys: "stampa stampanti" },
        { file: "forwarding-rete.html", title: "Forwarding rete", keys: "porte tunnel nas stampante firewall rdp servizi" },
        { file: "forwarding-webcam.html", title: "Forwarding webcam", keys: "camera teams zoom fotocamera telefono" }
      ]
    },
    {
      title: "Ricevere assistenza",
      pages: [
        { file: "ricevere-assistenza.html", title: "Quando qualcuno si collega", keys: "accetta rifiuta permessi disconnetti consenso webcam" },
        { file: "dispositivi-mobili.html", title: "Telefoni e tablet", keys: "android ios iphone ipad accessibilità notifiche icona flottante" }
      ]
    },
    {
      title: "App per telefono e tablet",
      pages: [
        { file: "controllo-da-telefono.html", title: "Controllare un computer dal telefono", keys: "android iphone ipad sessione gesture tastiera mouse virtuale file webcam" },
        { file: "assistenza-android.html", title: "Farsi assistere su Android", keys: "condividi schermo accessibilità host permessi icona flottante notifiche disconnetti" },
        { file: "impostazioni-mobile.html", title: "Impostazioni su telefono e tablet", keys: "face id biometria password impostazioni fasce orarie report sicurezza" }
      ]
    },
    {
      title: "Impostazioni e sicurezza",
      pages: [
        { file: "impostazioni.html", title: "Le impostazioni", keys: "schede generale sicurezza rete schermo password impostazioni blocco" },
        { file: "impostazioni-elenco.html", title: "Tutte le impostazioni", keys: "elenco opzioni generale rete proxy websocket udp directx d3d texture rendering bitrate sfondo cursore focus permessi predefiniti" },
        { file: "password-accesso.html", title: "Password e modalità di accesso", keys: "password permanente temporanea monouso rotazione approvazione" },
        { file: "autenticazione-2fa.html", title: "Verifica in due passaggi (2FA)", keys: "2fa totp controller fidati chiave dispositivo" },
        { file: "sicurezza-ingresso.html", title: "Sicurezza in ingresso", keys: "dispositivi protetti postura fasce orarie filigrana" },
        { file: "permessi-id.html", title: "ID autorizzati e permessi", keys: "whitelist profili sola visualizzazione assistenza controllo completo" },
        { file: "controllo-file.html", title: "Controllo dei file ricevuti", keys: "antivirus amsi clamav quarantena estensioni direzione" },
        { file: "sicurezza-uscita.html", title: "Sicurezza in uscita", keys: "appunti terminale registrazione stampante" },
        { file: "report-sessioni.html", title: "Report sessioni", keys: "storico audit csv integrità ticket" },
        { file: "audit-siem.html", title: "Audit e SIEM", keys: "syslog cef rfc5424 tls registro eventi" }
      ]
    },
    {
      title: "Protezione contro la fuga di dati",
      pages: [
        { file: "protezione-dati.html", title: "Proteggere i dati durante l'assistenza", keys: "dlp fuga dati filigrana blocco file appunti registrazione stampa" }
      ]
    },
    {
      title: "Accesso da PC non sicuri",
      pages: [
        { file: "dispositivi-protetti.html", title: "Limitare le connessioni da PC non sicuri", keys: "postura dispositivi protetti antivirus firewall aggiornamenti regole blocchi rifiuto" }
      ]
    },
    {
      title: "Gestione e manutenzione",
      pages: [
        { file: "aggiornamenti.html", title: "Aggiornamenti", keys: "aggiorna automatico versione" },
        { file: "gestione-centralizzata.html", title: "Gestione centralizzata", keys: "gpo admx intune mdm policy.json criteri" },
        { file: "riga-di-comando.html", title: "Riga di comando e opzioni", keys: "cli option password get-id" },
        { file: "disinstallazione.html", title: "Disinstallazione", keys: "rimuovi mantieni configurazione cancella tutto msi" }
      ]
    },
    {
      title: "Aiuto",
      pages: [
        { file: "risoluzione-problemi.html", title: "Risoluzione dei problemi", keys: "errore crittografia manomesso rifiutato non raggiungibile" },
        { file: "privacy-dati.html", title: "Privacy e dati", keys: "credenziali cifratura gdpr conservazione" }
      ]
    }
  ]
};
