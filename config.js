/*
 * Dati della copia statica, senza PHP (i siti con sito/index.php usano siti/):
 * è l'UNICO file da modificare per pubblicarla
 * con il proprio marchio. Tutte le pagine leggono questi valori; nomi, link di
 * download, logo, contatti e privacy si aggiornano da soli.
 *
 * Usare solo valori pubblici: niente password, token o dati personali.
 */
window.GUIDE_CONFIG = {
  // Nome del software come appare nell'app (titolo della finestra, barra in alto).
  name: "ClantoDesk",

  // Nome delle app per telefono e tablet (Android e iOS). Le versioni con
  // marchio dei partner esistono solo per Windows e macOS: sui telefoni si usa
  // l'app ClantoDesk, quindi per i partner questo valore resta "ClantoDesk".
  mobileName: "ClantoDesk",
  // Icona delle app mobili, mostrata nelle schermate dei telefoni.
  mobileLogo: "assets/img/logo-mobile.png",

  // Azienda che distribuisce il software (compare nei testi e nel piè di pagina).
  company: "Clanto Services srls",

  // Nome breve dell'azienda, usato nei testi dell'app (es. «server Clanto»).
  companyShort: "Clanto",

  // Logo mostrato nella guida e nelle finestre ricostruite. Percorso relativo
  // alla cartella della guida (consigliato PNG quadrato, almeno 256×256) oppure
  // URL https. Il file predefinito è assets/img/logo.png.
  logo: "assets/img/logo.png",

  // Repo GitHub delle release, nella forma "owner/repo". I link di download
  // vengono generati da qui.
  repo: "clantodesk/clantodesk-client",

  // Inizio dei nomi dei file nelle release (es. clantodesk-1.5.1-x86_64.exe).
  filePrefix: "clantodesk",

  // Download mostrati nella pagina «Installazione». `match` è la fine del nome
  // del file dopo la versione, `url` un indirizzo fisso (es. uno store); si possono
  // togliere le piattaforme non pubblicate.
  downloads: [
    { id: "windows-exe", os: "Windows", label: "Windows (64 bit) — .exe", match: "x86_64.exe" },
    { id: "windows-msi", os: "Windows", label: "Windows (64 bit) — .msi per la distribuzione", match: "x86_64.msi" },
    { id: "macos-arm", os: "macOS", label: "macOS Apple Silicon (M1 e successivi)", match: "aarch64.dmg" },
    { id: "macos-intel", os: "macOS", label: "macOS Intel", match: "x86_64.dmg" },
    { id: "linux-deb", os: "Linux", label: "Linux .deb (Debian, Ubuntu)", match: "x86_64.deb" },
    { id: "linux-rpm", os: "Linux", label: "Linux .rpm (Fedora, RHEL)", match: "x86_64.rpm" },
    { id: "android", os: "Android", label: "Android — Google Play", url: "https://play.google.com/store/apps/details?id=it.clanto.clantodesk" }
  ],

  // Sito dell'azienda.
  website: "https://clanto.it",

  // Contatti per l'assistenza. Lasciare "" per nascondere una voce.
  supportUrl: "https://supporto.clanto.it/",
  email: "",
  phone: "",

  // Informativa privacy del software.
  privacyUrl: "https://supporto.clanto.it/documentazione/privacy-clantodesk/",

  // Schema dei link che aprono una connessione dal browser (es. clantodesk://connect/ID).
  // Resta «clantodesk» anche nelle versioni con marchio dei partner.
  urlScheme: "clantodesk",

  // Lingua predefinita della guida (cartella con le pagine: "it", in futuro "en").
  language: "it",

  // Colore principale della guida (pulsanti, link, evidenziazioni).
  accentColor: "#1456f0"
};
