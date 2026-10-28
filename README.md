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
assets/css/          guide.css (impaginazione), mock.css (finestre dell'app)
assets/js/guide.js   applica config.js, menu, indice, download, tema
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
