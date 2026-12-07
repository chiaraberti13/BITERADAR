<p align="center"><img src="assets/banner.svg" alt="BiteRadar" width="100%"></p>

<p align="center"><a href="README.md">🇬🇧 English</a> · <a href="README.it.md">🇮🇹 Italiano</a></p>

<p align="center">
  <img src="https://github.com/chiaraberti13/BITERADAR/actions/workflows/verify.yml/badge.svg" alt="CI">
  <img src="https://img.shields.io/badge/status-v1.0.0-22D3EE?style=flat-square" alt="Versione stabile 1.0.0">
  <img src="https://img.shields.io/badge/category-CYBERSECURITY-22D3EE?style=flat-square" alt="Cybersecurity">
  <img src="https://img.shields.io/badge/stack-React%20%2B%20TypeScript-8B949E?style=flat-square" alt="React e TypeScript">
  <img src="https://img.shields.io/badge/privacy-100%25%20client--side-2EA043?style=flat-square" alt="Solo lato client">
  <img src="https://img.shields.io/badge/licence-GPL--3.0-2EA043?style=flat-square" alt="GPL-3.0">
</p>

> Capisci cosa un'email dimostra, cosa nasconde e cosa devi verificare — senza caricarla su un server.

<p align="center"><a href="https://biteradar-h8xa.vercel.app/"><strong>Demo live</strong></a> · <a href="SECURITY.md">Sicurezza</a> · <a href="CONTRIBUTING.md">Come contribuire</a> · <a href="LICENSE">Licenza</a></p>

---

## 🇮🇹 Italiano

## Sette sezioni

L'header organizza il laboratorio in sette sezioni che seguono la catena didattica Guida → Strumento → Laboratorio → Simulazione → Verifica → Ripasso:

- **Panoramica** (`#overview`) — i tuoi progressi di riconoscimento autonomo (nessun punteggio: cosa hai riconosciuto da solo, al primo tentativo) e una tabella di copertura onesta dei dodici domini (disponibile, parziale, pianificato).
- **Guida** (`#guide`) — le 28 guide, più le spiegazioni dei quattro laboratori (`#study`) e la pagina privacy (`#privacy`).
- **Strumenti** (`#analyzer`, alias `#tools`) — l'analizzatore di email. Un indirizzo vuoto apre ancora l'analizzatore.
- **Laboratori** (`#labs`) — Trust, Link, DNS, Report e BEC (verifica di una richiesta di pagamento), tre casi sintetici ciascuno.
- **Simulazioni** (`#game`, alias `#simulations`) — Spot the Phish con i suoi 78 scenari (inclusa la modalità Indagine BEC con sei casi), undici simulazioni interattive che imitano gli strumenti reali (`#sim`: telefono con SMS, chiamata di vishing, browser e portale, marketplace, chat «nuovo numero», QR sul parcometro) e una postazione analista SOC (`#soc`: ticketing, email security, query SIEM, threat intel, playbook).
- **Glossario** (`#glossary`) — 66 termini in ordine alfabetico con filtro per livello, note «da non confondere» e rimandi, ognuno collegato alla guida che lo insegna.
- **Verifica** (`#assessment`) — 22 esercizi a scenario (anche legittimi e ambigui, con distrattori realistici) con ogni opzione spiegata. I progressi salvano nello storage locale solo l'id dell'esercizio, l'esito e il giorno; mai il contenuto di un messaggio.

Tutti gli indirizzi precedenti continuano a funzionare. L'aggregazione dei quiz delle guide dentro Verifica è ancora parziale.

## Laboratori e guida allo studio

Apri i **Laboratori** per esaminare intestazioni sintetiche, confrontare un link con la destinazione, interpretare una risposta DNS registrata o preparare un rapporto. Ogni strumento propone tre casi. Cambia un parametro e confronta i risultati prima di decidere quale evidenza cercare. Il modulo di **studio** collegato offre percorso base, approfondimento avanzato, checklist e glossario. Gli esercizi usano dati preparati ed elaborati localmente.

## Panoramica

**BiteRadar** è un **assistente all'analisi** forense delle email, non un motore di verdetti. Incolli un'email grezza (`.eml`, `.msg` o i soli header) e BiteRadar mostra le evidenze, dichiara cosa non ha potuto verificare e suggerisce l'azione sicura — tutto deterministico e **100% lato client**. L'email contiene dati personali e **non lascia mai il browser**: nessun backend, nessun upload, nessuna AI.

Ha due anime complementari:

1. **Analizzatore forense.** Chi dichiara di aver inviato il messaggio e da dove arriva davvero; cosa riportano **SPF, DKIM e DMARC**, se sono **allineati** e se quell'header è attendibile; i link estratti e resi non cliccabili ("defanged"); gli indizi trovati, ciascuno con il proprio _perché_ e i propri _limiti_; e, soprattutto, **cosa non è stato possibile controllare**.
2. **Gioco "Spot the Phish".** Scenari realistici in cui la risposta può essere _legittima_, _phishing_ o _"non posso stabilirlo: verifico tramite un altro canale"_, con una **Sfida del giorno** dal risultato condivisibile senza spoiler.

BiteRadar è onesto sui propri limiti per costruzione: **non esiste un esito verde**. Un'analisi pulita significa "nessun segnale evidente con i dati disponibili", mai "questa email è sicura".

## 🗺️ Diagramma dell’architettura

```mermaid
flowchart TD
    app["Interfaccia bilingue"] --> worker["Worker EML e MSG"]
    worker --> trust["Confine di fiducia e regole"]
    trust --> result["Esito ed evidenze"]
    result --> report["Anteprima ed esportazione"]
    app --> game["Gioco, sfida UTC e campagne"]
```

## Funzionalità

- **Modello di fiducia e timeline degli hop** — Contano solo gli `Authentication-Results` aggiunti dal _ricevente fidato_; tutto ciò che è sotto il confine di fiducia è marcato _"riportato, non verificabile"_. Header in conflitto, salti temporali anomali negli header `Received` e contesto `ARC` / `List-Id` sono evidenziati esplicitamente. Basato su [RFC 8601](https://www.rfc-editor.org/rfc/rfc8601) e [RFC 8617](https://www.rfc-editor.org/rfc/rfc8617) (ARC).
- **Quattro esiti + copertura dell'analisi** — Segnali forti di rischio · Elementi sospetti da verificare · Nessun segnale evidente rilevato · Dati insufficienti. Ogni esito usa icona geometrica, etichetta testuale e sintesi in linguaggio chiaro: il significato non dipende mai dal solo colore. Un pannello di copertura dichiara sempre cosa è stato analizzato e cosa no.
- **Motore di regole deterministico e versionato (`1.2.0`)** — Ogni regola documenta _evidenza → interpretazione → gravità → qualità dell'evidenza → limiti → spiegazioni legittime_. Copre BEC, caratteri Unicode invisibili/bidi, typosquatting ASCII, IDN Punycode, open-redirect, schemi URI pericolosi, marker statici per contenitori/PDF/HTML smuggling, testo HTML nascosto, coerenza del Message-ID, inviti a inquadrare QR senza link verificabili e ri-analisi di `.eml`/`.msg` annidati.
- **Isolamento dei contenuti ostili** — Vista testuale di default; l'HTML, quando aperto, è sanificato e reso dentro un `<iframe sandbox="">` con CSP propria stringente e senza risorse esterne; il parsing gira in un **Web Worker** con limiti di risorse.
- **Privacy by design, imposta tecnicamente** — Nessun upload, nessuna persistenza. Le query DNS-over-HTTPS opzionali tramite Cloudflare (SPF, DMARC e verifica estesa MX/MTA-STS/BIMI/DKIM) partono solo su clic esplicito e sono bloccate dalla CSP (`connect-src`). I report includono oscuramento automatico + manuale prima dell'esportazione in Markdown, HTML, PDF o `IOC JSON`. Ogni record DNS richiesto riporta il nome interrogato, l’orario UTC e l’esito, distinguendo anche un nome inesistente da un errore del resolver.
- **Formazione progressiva, bilingue (IT/EN) e accessibile** — 28 guide in-app su email, SMS, WhatsApp e telefonate (15 base, 9 intermedie, 4 avanzate), scenari Spot the Phish con campi simulati, punteggi separati per giudizio e azione e riscontri specifici per caso. Navigazione da tastiera e supporto a `prefers-reduced-motion`; consulta [verifiche e limiti di accessibilità](ACCESSIBILITY.md). In allenamento puoi riprovare i casi sbagliati. Ogni guida propone un caso con soluzione consultabile dopo la riflessione. Spot the Phish mostra ogni caso come webmail simulata in stile Gmail (cartelle, schede, elenco, barra strumenti, dettagli mittente, risposta, sorgente del messaggio) in un riquadro di simulazione separato; i casi SMS, WhatsApp, Messenger e Telegram compaiono su un telefono simulato (info contatto, link da toccare che non si apre mai, trascrizione dei vocali, comandi di risposta e segnalazione). Da quattro guide puoi aprire un esempio sintetico pertinente nell’analizzatore. Se hai già un caso aperto, puoi conservare messaggio e bozza oppure confermare la sostituzione. Per esportare gli indicatori, controlla l’anteprima IOC JSON dedicata: il file scaricato contiene le modifiche apportate in quella vista.

## Stack tecnologico

| Area       | Scelta                                                   |
| ---------- | -------------------------------------------------------- |
| Linguaggio | TypeScript                                               |
| UI         | React 19                                                 |
| Build tool | Vite                                                     |
| Stile      | Tailwind CSS                                             |
| Stato      | Zustand (in memoria; nessun dato email reso persistente) |
| `.eml`     | postal-mime                                              |
| `.msg`     | CFB/MAPI locale                                          |
| Isolamento | Web Worker + `<iframe sandbox>` + DOMPurify              |
| Test       | Vitest + Playwright                                      |
| Hosting    | Vercel (SPA statica)                                     |

## Struttura del progetto

```
src/
├─ worker/     parsing .eml/.msg nel Web Worker, con limiti di risorse
├─ lib/        modello di fiducia, estrazione URL/IOC, motore di scoring (puro, testato)
├─ rules/      regole: evidenza, interpretazione, gravità, limiti, spiegazioni legittime
├─ content/    scenari del gioco e Sfida del giorno (dati, bilingui, FITTIZI)
├─ report/     esportazione con escaping e oscuramento
├─ components/ Analyzer, OutcomePanel, CoveragePanel, EvidenceList, SandboxedBody, …
├─ i18n/       cataloghi UI tipizzati italiano/inglese
├─ store.ts    stato in memoria (analisi corrente, punteggio, lingua)
└─ types.ts    contratti di tipo condivisi
tests/
└─ corpus/     corpus sintetico etichettato (mai email reali)
```

Regole e scenari sono tenuti come **dati**, separati da logica e UI: aggiungere un segnale o uno scenario significa modificare dati, non codice.

## Avvio rapido

Richiede Node.js 22+ LTS (vedi `.nvmrc`) e npm.

```bash
npm ci            # installa le versioni esatte di package-lock.json
npm run dev       # avvia il server di sviluppo sulla porta 3000
npm run build     # build di produzione + guide statiche + service worker offline
npm test          # esegue i test (Vitest)
npm run typecheck # controllo dei tipi TypeScript
npm run lint      # ESLint
```

**Versione stabile v1.0.0** (il branch corrente include le migliorie non ancora rilasciate del motore `1.2.0`, dell'hub da 28 guide e della nuova simulazione webmail). Sono disponibili analisi locale, report Markdown/HTML/IOC JSON e stampa PDF, 78 scenari (58 email, 20 chat SMS, WhatsApp, Messenger e Telegram), sfida UTC e modalità offline. Il pacchetto Thunderbird si genera con `npm run package:thunderbird`.

## Etica e uso consapevole

Tutti gli scenari del gioco sono **fittizi**: marchi, loghi e persone inventati o parodici, nessuna imitazione di organizzazioni reali. Il repository contiene **solo email sintetiche**, mai file `.eml`/`.msg` reali con dati personali. BiteRadar è un **supporto all'analisi**, non un verdetto tecnico o legale — falsi positivi e negativi sono possibili e vengono spiegati.

## Licenza e termini d'uso

Distribuito con [licenza GNU GPL-3.0](LICENSE). Il progetto può essere utilizzato,
studiato, modificato e ridistribuito mantenendo l'avviso di copyright e licenza.

---

© Chiara Berti — 2026

## Comunità e collaborazione

- [Come contribuire](CONTRIBUTING.md)
- [Codice di condotta](CODE_OF_CONDUCT.md)
- [Segnalazioni di sicurezza](SECURITY.md)
- [Accessibilità e limiti delle verifiche](ACCESSIBILITY.md)
- [Segnalare un problema o proporre un miglioramento](https://github.com/chiaraberti13/BITERADAR/issues/new/choose)
- [Licenza del progetto](LICENSE)

## Verifica e materiali

[Scheda progetto (CV / portfolio)](docs/PORTFOLIO.md) · [Protocollo e limiti dei parser](docs/VALIDATION.md) · [Kit per scuole e PMI](public/awareness-kit.md) · [Design system](docs/DESIGN_SYSTEM.md)
