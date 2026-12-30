# Download e guida di ClantoDesk

Pagina di download e guida all'uso di ClantoDesk, pubblicate anche dai partner con il proprio
marchio. Un push su `main` aggiorna **tutti i siti** da solo, in circa 10 minuti.

## Cosa modificare

| Cosa | Dove |
|---|---|
| Nome, azienda, contatti, privacy, colore di un sito | `siti/<nome>.js` |
| Logo di un partner | `siti/<nome>.png` |
| Elenco dei download | `PROGRAMS` (tutti) e `CLANTO_PROGRAMS` (solo ClantoDesk) in `assets/js/guide.js` |
| Pagina di download | `it/scarica.html` |
| Pagine della guida | `it/*.html` |
| Menu laterale e testi fissi | `it/strings.js` |
| Frasi trovate dalla ricerca | `assets/js/ricerca-it.js`, creato dallo script qui sotto |
| Grafica | `assets/css/` |
| Link alla licenza e al codice sorgente | `SOURCE_URL` in `assets/js/guide.js` |

Dopo ogni modifica ai testi delle pagine o al menu va ricreato l'indice della ricerca (Python 3),
da includere nello stesso commit:

```
python strumenti/indice-ricerca.py
```

Nelle pagine i dati del sito si scrivono come `{{name}}`, `{{companyShort}}`, `{{supportUrl}}` e
così via: `assets/js/guide.js` li sostituisce all'apertura. Usare solo dati pubblici: niente
password, token o dati personali.

## File sul server

Sul server vanno **due file**, uguali per tutti tranne il nome del sito:

- `index.php`: scarica questa repo e la serve. Non contiene dati, testi né elenchi.
- `config.php`: una riga con il nome del sito, per esempio `return 'datafelix';`.

Quelli di ClantoDesk sono in [`sito/`](sito) e si caricano su `supporto.clanto.it/clantodesk/`;
quelli dei partner sono nella cartella `sito/` delle loro repo. Si ricaricano solo se cambia
`index.php`: in quel caso va copiato anche nelle repo dei partner.

- **Requisiti del server:** HTTPS, PHP 7.4 o successivo con le estensioni `curl` e `zip`,
  connessioni in uscita verso `codeload.github.com` e `clanto.it`, cartella scrivibile dal
  server web (`index.php` crea `cache/`).
- **Requisiti di questa repo:** pubblica, con nome e branch `main` invariati.
- **Se GitHub non risponde** resta online l'ultima copia scaricata.
- **Versione e download:** passano da `clantodesk.php` su `clanto.it`, che non va copiato
  altrove. L'app Android si scarica da Google Play.
- **Indirizzi:** la pagina iniziale è quella di download; le altre si aprono con `?p=<nome>`,
  per esempio `?p=connettersi#link`.
- **Motori di ricerca e anteprime dei link:** `index.php` scrive già nella pagina nome e dati del
  sito, indirizzo canonico e immagine. Titolo e descrizione si cambiano in testa a ogni `it/*.html`.
- **Privacy:** le pagine caricano file solo dal sito che le pubblica, mai da GitHub (lo impone
  la Content-Security-Policy). Gli altri siti si contattano solo facendo clic su un link.
- **Sicurezza:** chi può scrivere su `main` cambia testi, contatti e JavaScript di tutti i siti.
  Proteggere il branch e usare la 2FA. Dalla repo non viene mai eseguito PHP.

## Nuovo partner

1. Creare `siti/<repo>.js` partendo da quello di un altro partner. `release` è il nome della
   repo in `github.com/clantodesk`.
2. Copiare `icons/icon.png` della sua repo in `siti/<repo>.png`.
3. Copiare `sito/` nella sua repo e scrivere `<repo>` in `config.php`.

I partner hanno solo i download per Windows e macOS: sui telefoni si usa l'app ClantoDesk.

## Struttura

```
sito/                i due file da caricare sul server (qui quelli di ClantoDesk)
siti/                dati e logo di ogni sito
it/                  pagine in italiano
  scarica.html       pagina di download, quella iniziale dei siti
  strings.js         testi fissi e menu laterale
assets/js/guide.js   dati del sito, menu, indice, download, piè di pagina, tema
assets/js/ricerca-it.js  frasi per la ricerca (file generato)
strumenti/           script che crea l'indice della ricerca
assets/css/          guide.css (impaginazione), mock.css (finestre dell'app)
assets/fonts/        DM Sans, Outfit e JetBrains Mono (licenza SIL OFL)
assets/img/          logo di ClantoDesk e delle app mobili
config.js            dati della sola copia statica
index.html           apre la guida nella copia statica
```

## Copia statica, senza PHP

Su un hosting senza PHP si può copiare l'intera cartella, ma va aggiornata a mano. Vale anche
per GitHub Pages e per aprire `index.html` in locale. I dati si scrivono in
[`config.js`](config.js), non in `siti/`:

| Campo | Cosa cambia |
|---|---|
| `name` | Nome del software in tutte le pagine e nelle schermate ricostruite |
| `mobileName` | Nome delle app Android e iOS. Per i partner resta `ClantoDesk`: le build con marchio esistono solo per Windows e macOS |
| `mobileLogo` | Icona delle app mobili nelle schermate dei telefoni (`assets/img/logo-mobile.png`): per i partner resta quella di ClantoDesk |
| `company` | Ragione sociale, nel piè di pagina e nei contatti |
| `companyShort` | Nome breve usato nei testi dell'app (es. «server Clanto»). Per le build dei partner corrisponde al campo `company` di `brand.json` |
| `logo` | Logo della guida e delle schermate. Sostituire `assets/img/logo.png` (PNG quadrato, almeno 256×256) o indicare un altro percorso o URL `https` |
| `repo` | Repo GitHub delle release (`owner/repo`): i link di download si generano da qui |
| `filePrefix` | Inizio dei nomi dei file delle release (`file-prefix` di `brand.json`) |
| `downloads` | Piattaforme mostrate nella pagina di download; togliere quelle non pubblicate |
| `website`, `supportUrl`, `email`, `phone` | Contatti. Un valore vuoto nasconde la voce |
| `privacyUrl` | Informativa privacy |
| `accentColor` | Colore dei link e dei pulsanti della guida |

In questo caso il browser chiede i file dell'ultima release all'API pubblica di GitHub; se non
risponde, i link portano alla pagina della release.

## Aggiungere una lingua

1. Copiare `it/` in una nuova cartella (es. `en/`).
2. Tradurre `strings.js` e le pagine, cambiando `lang="it"` in `<html>`, e creare l'indice
   della ricerca con `python strumenti/indice-ricerca.py en`.
3. Per la copia statica impostare `language: "en"` in `config.js`. `sito/index.php` serve solo
   `it/`: per un'altra lingua va modificato e ricaricato sui server.

## Schermate

Le finestre dell'app sono ricostruite in HTML e CSS (`assets/css/mock.css`):
nome e logo cambiano con i dati del sito e seguono il tema chiaro o scuro. I
numeri arancioni (`<span class="pin">1</span>`, dentro l'elemento indicato,
che ha la classe `rel`) sono spiegati nell'elenco sotto ogni figura.

Nomi tecnici come `ClantoDesk Camera`, `clantodesk.exe`, `it.clanto.clantodesk`
e il servizio `ClantoDesk` restano uguali in tutte le versioni, anche quelle
con un altro marchio: la guida li riporta così.
