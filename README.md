# Guida utente di ClantoDesk

Guida HTML completa all'uso di ClantoDesk, pensata per essere pubblicata anche
dai partner con il proprio marchio. È un sito statico: niente build, niente
server, basta copiare la cartella su qualsiasi hosting.

## Personalizzare

Si modifica **un solo file**: [`config.js`](config.js).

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

Esempio per un partner (build `clantodesk/fattoriegarofalo`):

```js
name: "Garofalo Desk",
company: "Fattorie Garofalo S.p.A.",
companyShort: "Fattorie Garofalo",
logo: "assets/img/logo.png",          // sostituito con il logo del partner
repo: "clantodesk/fattoriegarofalo",
filePrefix: "fattoriegarofalo",
downloads: [ /* solo Windows e macOS */ ],
```

Nelle pagine i valori si scrivono come `{{name}}`, `{{companyShort}}`,
`{{supportUrl}}` e così via; `assets/js/guide.js` li sostituisce all'apertura.
Usare solo dati pubblici: niente password, token o dati personali.

## Siti con download e guida (ClantoDesk e partner)

Sul server si caricano **due file**, uguali per tutti tranne il nome del sito:

- `index.php`: scarica questa repo e la serve. Non contiene dati, testi né elenchi.
- `config.php`: una riga con il nome del sito, per esempio `return 'datafelix';`.

Sono pronti in [`sito/`](sito) per ClantoDesk e nella cartella `sito/` della repo di ogni
partner. Tutto il resto si cambia qui e arriva online da solo entro circa 10 minuti dal push su
`main`, senza ricaricare niente:

| Cosa | Dove |
|---|---|
| Nome, azienda, contatti, privacy, colore | `siti/<nome>.js` |
| Logo del partner | `siti/<nome>.png` |
| Elenco dei download | `PROGRAMS` e `CLANTO_PROGRAMS` in `assets/js/guide.js` |
| Testi e grafica | `it/`, `assets/` |

**Nuovo partner:** creare `siti/<repo>.js` e `siti/<repo>.png` (copia di `icons/icon.png`), poi
copiare `sito/` nella sua repo e scrivere il nome in `config.php`. `release` è il nome della
repo in `github.com/clantodesk`.

- **Privacy:** il browser di chi legge contatta solo il sito del partner, mai GitHub (lo
  impone la Content-Security-Policy). I download partono da `clanto.it` solo al clic.
- **Se GitHub non risponde** resta online l'ultima copia scaricata.
- **Requisiti del sito:** HTTPS, PHP 7.4 o successivo con le estensioni `curl` e `zip`,
  connessioni in uscita verso `codeload.github.com` e `clanto.it`, cartella scrivibile dal
  server web (`index.php` crea `cache/`).
- **Requisiti di questa repo:** pubblica, con nome e branch `main` invariati.
- **Versione:** è quella di `clantodesk.php` su `clanto.it`, che non va copiato altrove.
- **Link:** le pagine si aprono con `?p=<nome>`, per esempio `?p=connettersi#link`.
- **Sicurezza:** chi può scrivere su `main` cambia testi, contatti e JavaScript di tutti i siti.
  Proteggere il branch e usare la 2FA. Dalla repo non viene mai eseguito PHP.

Chi non ha PHP può copiare l'intera cartella, come sotto, ma deve aggiornarla a mano.

## Pubblicare

- **GitHub Pages:** nel repo, *Settings → Pages → Deploy from a branch*, cartella
  radice. La guida è su `https://<owner>.github.io/<repo>/`.
- **Qualsiasi hosting web** (HTTPS consigliato): copiare tutti i file così come sono.
- **In locale:** aprire `index.html` nel browser. I link di download
  interrogano l'API pubblica di GitHub; se non risponde portano alla pagina
  della release.

## Struttura

```
config.js            unico file da personalizzare
index.html           apre la guida nella lingua di config.js
it/                  pagine in italiano
  strings.js         testi fissi e menu laterale
assets/fonts/        DM Sans, Outfit e JetBrains Mono (licenza SIL OFL), serviti dal sito
assets/css/          guide.css (impaginazione), mock.css (finestre dell'app)
assets/js/guide.js   applica config.js, menu, indice, download, tema
sito/                i due file da caricare sul server (qui con il nome di ClantoDesk)
siti/                dati e logo di ogni sito
assets/img/logo.png  logo predefinito
```

## Aggiungere una lingua

1. Copiare `it/` in una nuova cartella (es. `en/`).
2. Tradurre `strings.js` e le pagine, cambiando `lang="it"` in `<html>`.
3. Impostare `language: "en"` in `config.js`.

## Schermate

Le finestre dell'app sono ricostruite in HTML e CSS (`assets/css/mock.css`):
nome e logo cambiano con `config.js` e seguono il tema chiaro o scuro. I
numeri arancioni (`<span class="pin">1</span>`, dentro l'elemento indicato,
che ha la classe `rel`) sono spiegati nell'elenco sotto ogni figura.

Nomi tecnici come `ClantoDesk Camera`, `clantodesk.exe`, `it.clanto.clantodesk`
e il servizio `ClantoDesk` restano uguali in tutte le versioni, anche quelle
con un altro marchio: la guida li riporta così.
