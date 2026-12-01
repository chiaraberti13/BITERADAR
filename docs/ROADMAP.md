# Roadmap BiteRadar

[Competenze](COMPETENZE.md) · [Protocollo di validazione](VALIDATION.md) · [Changelog](../CHANGELOG.md)

## Obiettivi del prodotto

BiteRadar aiuta a leggere un'email sospetta e a capire cosa dimostra, cosa nasconde e cosa resta da verificare, con un gioco "Spot the Phish" per allenarsi. È deterministico, bilingue IT/EN e interamente lato client: nessun upload, nessun backend, nessun verdetto verde. Risolve il problema di distinguere messaggi legittimi e phishing senza competenze forensi. Il pubblico comprende utenti non esperti che vogliono imparare, formatori, e valutatori/recruiter che devono coglierne valore e cura professionale al primo sguardo. Ogni proposta è filtrata su chiarezza didattica, onestà dei limiti e qualità da portfolio.

## Assessment del 28 novembre 2026

BiteRadar è un progetto maturo. La versione stabile [v1.0.0](https://github.com/chiaraberti13/BITERADAR/tree/v1.0.0) è taggata sul commit `0146a7f`. La pagina GitHub Releases risultava vuota. La roadmap precedente, rimossa dopo il rilascio, è consultabile integralmente [nel tag](https://github.com/chiaraberti13/BITERADAR/blob/v1.0.0/docs/ROADMAP.md). Le fasi sotto conservano i risultati e i criteri ancora pertinenti.

La baseline di `main` è `4c8d64d`. La [CI](https://github.com/chiaraberti13/BITERADAR/actions/runs/46151748252) ha completato l'installazione da lockfile e si è fermata al controllo Prettier di `AGENTS.md` e `docs/COMPETENZE.md`. Il [run precedente all'introduzione dei documenti](https://github.com/chiaraberti13/BITERADAR/actions/runs/46128149917) era verde e includeva il nuovo menu mobile. Al momento dell'assessment non risultavano issue aperte.

La verifica locale della correzione ha superato Prettier, TypeScript, ESLint, 48 test Vitest con copertura e build su Node 24.22.3. Il dominio pubblico ha restituito HTTP 200.

## Implementazione e verifiche storiche

- **Fasi 0–1, fondazioni e analizzatore.** SPA React e TypeScript, worker, analisi EML e intestazioni, confine di fiducia, quattro esiti, copertura, scoring versionato, report Markdown, esempi sintetici e glossario IT/EN. Il corpus storico include quattro classi di esito e 12 fixture legittime con 0 esiti rossi.
- **Fase 2, formati e isolamento.** Lettura MSG, anteprima HTML isolata, lettura ARC e test su input sintetici. Le prove storiche coprono equivalenza EML/MSG, limiti del parser e assenza di caricamenti esterni nella preview collaudata.
- **Fase 3, gioco e v1.0.** 24 scenari bilingui a tre risposte, sfida UTC, condivisione, report HTML/PDF con oscuramento, indicatori e DNS su richiesta. Il changelog registra 48 test unitari e 17 test browser per v1.0.0, inclusi cinque percorsi simulati. Le prove di esportazione confrontano il testo di HTML e PDF con l'anteprima.
- **Fase 4, formazione e distribuzione.** Editor e campagna pre/post, raccolte community, guide, kit, uso offline e pacchetto Thunderbird. Il protocollo documenta una prova nel client ESR con una ricevuta sintetica e uno smoke test di cinque esempi italiani in produzione.

## Percorso di chiusura

| ID    | Stato   | Priorità | Dipendenze         | Costo  | Criterio di chiusura ed evidenza                                                                                         |
| ----- | ------- | -------- | ------------------ | ------ | ------------------------------------------------------------------------------------------------------------------------ |
| BR-01 | DONE    | P0       | —                  | Minimo | Formattazione dei documenti di governance e verifica Prettier. Confermare la suite sul commit pubblicato.                |
| BR-02 | DONE    | P1       | —                  | Minimo | README allineati tra lingue, tag e limiti di accessibilità. Verificare link e corrispondenza delle affermazioni.         |
| BR-03 | DONE    | P0       | BR-01, BR-02       | Breve  | CI completa sul commit di main, incluso audit, E2E, Lighthouse e XPI. Registrare deployment, fumo IT/EN e rollback.      |
| BR-04 | DONE    | P1       | BR-03              | Breve  | Verificare il tag e la pubblicazione GitHub della release stabile. Registrare le protezioni finali e lo stato dei check. |
| BR-05 | BLOCKED | P2       | Lettore di schermo | Medio  | Provare esito, regione live, anteprima e gioco con tecnologia assistiva reale. Registrare ambiente, riscontri e difetti. |
| BR-06 | BLOCKED | P3       | Cinque volontari   | Medio  | Raccogliere osservazioni anonime e punteggi pre/post secondo il protocollo. Registrare denominatori e adozione del kit.  |

BR-05 e BR-06 proseguono dopo il rilascio secondo il protocollo storico. Axe, test tastiera e snapshot ARIA documentano il collaudo automatico. Il test di campagna verifica il conteggio pre/post su una sequenza sintetica.

## Evidenze della tranche pubblicata

Il commit [`37d3752`](https://github.com/chiaraberti13/BITERADAR/commit/37d375254aa70436d3e0822d0cea0756685526f8) ha superato la [CI completa](https://github.com/chiaraberti13/BITERADAR/actions/runs/46153344407). In locale sono passati 48 test unitari e 17 test Chromium, l'audit npm ha restituito zero vulnerabilità, Lighthouse ha misurato 97/100 per le prestazioni e 100/100 per l'accessibilità automatica e il controllo ZIP del pacchetto Thunderbird è riuscito. La [release GitHub v1.0.0](https://github.com/chiaraberti13/BITERADAR/releases/tag/v1.0.0) è pubblicata sul tag esistente. Per il rollback di codice resta disponibile il tag verificato. La corrispondenza tra URL Vercel e commit richiede una verifica del deployment.

## Revisione evolutiva del 28 novembre 2026

Baseline `277d4d0`, con [CI completa](https://github.com/chiaraberti13/BITERADAR/actions/runs/46153535322) e release v1.0.0 verificata. Il repository indica `main` come protetto. Le verifiche di configurazione amministrativa richiedono un accesso distinto.

| ID    | Area                  | Stato | Priorità | Costo | Dipendenze | Impatto e criterio di chiusura                                                                                                                                                                                                                                                  |
| ----- | --------------------- | ----- | -------- | ----- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BR-07 | Report e privacy      | DONE  | P0       | Breve | —          | Bozza e maschere conservate tra schede e lingue. Modifiche ai campi disponibili dopo ripristino esplicito. Export HTML e PDF coerenti con l'anteprima.                                                                                                                          |
| BR-08 | Mobile e bilingue     | DONE  | P1       | Breve | —          | Tab raggiunge il primo link dopo l'apertura. Escape restituisce il focus. L'attivazione porta al contenuto. Il controllo file descrive l'apertura locale.                                                                                                                       |
| BR-09 | Indicatori e DNS      | DONE  | P1       | Breve | —          | Fixture con alternative testo e HTML conferma copertura e deduplica. Un resolver che non risponde lascia nuovamente disponibile l'azione entro il timeout.                                                                                                                      |
| BR-10 | Prestazioni e offline | DONE  | P2       | Medio | BR-09      | Misurare download e tempo alla prima analisi con cache fredda e rete mobile. Verificare il costo del dizionario confusabili nel worker da circa 553 kB e la resa del precache. Valutare caricamento differito solo con un miglioramento ripetibile e senza regressioni offline. |

La revisione conferma l'architettura client-side con worker e storage in memoria. Evita la gestione server di messaggi e mantiene la distribuzione statica. Una riscrittura del frontend o un backend di analisi hanno costo alto e un beneficio non dimostrato sui flussi osservati. La priorità va agli errori riproducibili nel report, nella navigazione e negli indicatori. BR-01 e BR-02 si chiudono con la CI già completata. BR-05 e BR-06 richiedono le prove sul campo già definite.

La tranche ha superato formattazione, TypeScript, ESLint, 49 test Vitest, 19 test Chromium e build. Lighthouse ha misurato 97/100 per le prestazioni e 100/100 per l’accessibilità automatica. Audit npm senza vulnerabilità e verifica ZIP del pacchetto Thunderbird riuscita.

Il commit [`65800b2`](https://github.com/chiaraberti13/BITERADAR/commit/65800b2c9044537ade2b3a86055e0bc346f02788) ha superato la [CI completa](https://github.com/chiaraberti13/BITERADAR/actions/runs/46154002762) e il deployment Vercel. Sul dominio pubblico gli asset JavaScript, CSS e worker coincidono byte per byte con la build verificata. HTTP 200 e header CSP, Referrer-Policy e Permissions-Policy confermati. In Chrome l’esempio sintetico Conferma biblioteca ha restituito l’esito atteso sia in italiano sia in inglese.

Per BR-10 il worker pesa 553.099 byte sul disco e 230.193 byte con gzip locale. Il dizionario confusabili pesa circa 96 KiB nel pacchetto sorgente. Il precache include gli asset generati e va verificato insieme al primo avvio offline prima di separare i moduli del worker.

## Sessione di potenziamento del 28 novembre 2026

Obiettivo di prodotto: assistente deterministico e client-side che mostra cosa un'email prova, cosa nasconde e cosa resta da verificare, con gioco "Spot the Phish" bilingue IT/EN; nessun upload, nessun backend, nessun verdetto verde. Ogni proposta è filtrata su questo criterio.

**Matrice delle evidenze (baseline su `63d9708`).** Installazione da lockfile con 0 vulnerabilità. Prettier, TypeScript ed ESLint puliti. 49 → **53 test Vitest** (coverage `lib` 92,3% stmt, 100% funzioni) e build di produzione riuscita. Gli E2E Playwright girano con il browser pinnato assente nell'ambiente: con `CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` i **19 test Chromium** passano (18,3 s). La config `playwright.config.ts` già espone `CHROMIUM_PATH`.

**Analisi critica del motore di detection.** Il motore copriva autenticazione, allineamento, conflitti, BEC-by-role, reply/return mismatch, link label-mismatch, IDN confusabili, urgenza e allegati. Due lacune concrete rispetto alle aspettative di un analista: (a) un nome visualizzato che cita un indirizzo diverso dal mittente reale non era segnalato (`scoring.ts` usava `displayName` solo per il ruolo BEC); (b) un link verso un indirizzo IP letterale non era segnalato pur essendo `Link.host` già disponibile. Scartata l'euristica sul linguaggio di credential-harvest per rischio di falsi positivi e dipendenza dalla lingua; differita BR-10 (split worker) per rischio di regressione offline.

| ID    | Area           | Stato | Priorità | Costo | Dipendenze | Criterio di chiusura ed evidenza                                                                                                                                                                                                                                                                                                 |
| ----- | -------------- | ----- | -------- | ----- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BR-11 | Impersonazione | DONE  | P1       | S     | —          | Regola `identity.display` (medium, reported): segnala un indirizzo nel display name con dominio organizzativo diverso dal From. Prima: `"assistenza@banca.example" <mail@riva.example>` con DMARC pass → `no-signal`. Dopo → `suspicious`. Caso di eco con stesso dominio resta `no-signal`. Test corpus IT/EN e build superati. |
| BR-12 | Link a IP      | DONE  | P1       | S     | —          | Regola `link.ip` (medium, reported): segnala host IPv4/IPv6 letterale. Fixture HTML con `http://203.0.113.9/login` e `http://[2001:db8::9]/go` → `suspicious` con `link.ip`. Nessun falso positivo sul corpus legittimo.                                                                                                         |

Entrambe le regole hanno severità `medium` e qualità `reported`: non possono da sole produrre `strong-risk` (che richiede un `high` verificato), coerentemente con la scelta di non emettere mai un verdetto verde. `ENGINE_VERSION` passa a `1.0.2` e il changelog registra le due regole. La metrica anti-falsi-positivi del corpus resta entro il 5% sul denominatore benigno aggiornato (13 fixture).

## Ripresa del 28 novembre 2026

Base sincronizzata `7c7a682` (merge di `0d643f9`). La [CI sul merge](https://github.com/chiaraberti13/BITERADAR/actions/runs/46181955307) è verde. BR-11 e BR-12 sono presenti su main, con engine 1.0.2, test del corpus e changelog. Riconfermati con 53 test Vitest, typecheck, lint e build da installazione con lockfile. Suite Chromium: 19/19 al secondo run completo e archivio XPI integro. Il primo run, in parallelo al benchmark, ha avuto un errore su «Estratto incompleto». Quattro ripetizioni isolate sono passate. La causa dell’errore intermittente non è stata isolata.

- **BR-04 — DONE.** Release pubblica `v1.0.0` verificata. La regola GitHub su `main` richiede il check `verify`, vieta cancellazione e force push e lascia disattivato l'obbligo di pull request. È una protezione preesistente, verificata nelle impostazioni.
- **BR-10 — DONE.** Tre sessioni Chromium 141.0.7390.37, cache inizialmente vuota, 390 × 844, latenza simulata 150 ms, 1,6 Mbit/s in download, CPU rallentata 4×. Prima analisi mediana 3.134 ms (2.916–3.458), disponibilità offline mediana 3.200 ms (2.944–3.504). Tre riavvii offline riusciti. CDP ha registrato 257.126 byte per il solo target pagina prima dell'esito. Il precache conteneva 21 risorse per 933.056 byte di contenuto. Il worker aggiornato pesa 554.285 byte (230.652 gzip), inclusa la dipendenza il cui dizionario sorgente pesa 95.779 byte. Il precache scarica tutti i chunk generati, quindi dividere il dizionario lasciando invariata la strategia di installazione non ridurrebbe da solo il volume di risorse necessarie per preparare l'offline. Si mantiene il bundle attuale. Il [protocollo](VALIDATION.md#mobile-performance-and-offline--prestazioni-mobile-e-offline) rende ripetibile la misura.
- **BR-05 — BLOCKED.** Questa sessione non dispone di un lettore di schermo desktop. Riprendere su una postazione con tecnologia assistiva e verbalizzare esito, aggiornamento live, anteprima e feedback di gioco secondo il protocollo.
- **BR-06 — BLOCKED.** Mancano i dati di cinque partecipanti reali. Riprendere dal kit bilingue e raccogliere risposte e punteggi anonimi prima di calcolare le metriche.

Avanzamento del backlog canonico: 10 attività DONE su 12 ID (BR-01–BR-12), con due verifiche sul campo bloccate.

## Verifica successiva e ripresa

Base sincronizzata `69dcd7b` con [CI verde](https://github.com/chiaraberti13/BITERADAR/actions/runs/46183020232). Nessuna voce READY_TO_CLOSE. Dall’errore intermittente registrato nell’ultima sessione emergeva una lacuna certa: un problema di avvio del worker o un timeout veniva presentato con lo stesso messaggio generico riservato agli input illeggibili. La modifica distingue queste condizioni e mantiene il limite di sei secondi.

| ID    | Area                 | Stato | Priorità | Costo | Dipendenze | Criterio di chiusura ed evidenza                                                                                                                                                                                                                |
| ----- | -------------------- | ----- | -------- | ----- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BR-13 | Ripresa dell’analisi | DONE  | P2       | Breve | BR-03      | Messaggi IT/EN distinti per guasto di avvio e timeout. Il controllo torna disponibile e conserva l’input. Due prove Chromium simulano rispettivamente il caricamento fallito e il timeout, più esito per intestazioni incomplete dopo il retry. |

- **BR-05 — BLOCKED.** Il nuovo tentativo con `dbus-run-session -- true` è terminato con «Failed to open socket: Operation not permitted». Il [protocollo con lettore di schermo](VALIDATION.md#screen-reader-smoke-test--prova-con-lettore-di-schermo) specifica ora i quattro controlli IT/EN e i dati da registrare. Riprendere da una postazione che disponga di lettore di schermo, voce e browser.
- **BR-06 — BLOCKED.** Il [kit IT/EN](../public/awareness-kit.md) ora esplicita criteri per le tre domande e denominatori per risposte mancanti e punteggi appaiati. Riprendere con cinque volontari per raccogliere le risposte effettive.

Verifiche locali: 53 test Vitest, 21 test Chromium e build superati. «Estratto incompleto» ha superato anche otto ripetizioni durante il benchmark, con tre riavvii offline riusciti. La causa del precedente episodio intermittente resta indeterminata.

Avanzamento aggiornato: 11 attività DONE su 13 ID (BR-01–BR-13).

## Accessibilità del gioco

**BR-14 — DONE.** Priorità P2, costo breve, collegata a BR-05. In Spot the Phish la regione live esiste prima della risposta. In allenamento annuncia il titolo del feedback, nel pre-test conferma la registrazione senza esporre la soluzione. Tab raggiunge il pulsante successivo e Invio sposta il focus sul titolo del nuovo caso o del risultato. Playwright verifica la persistenza del nodo, il focus e l’assenza di spoiler. La verifica locale ha superato 53 test Vitest, 22 test Chromium, formattazione, tipi, lint e build.

BR-05 resta BLOCKED per la prova vocale con tecnologia assistiva. BR-06 resta BLOCKED fino alla raccolta dei dati da cinque partecipanti. Avanzamento corrente: 12 attività DONE su 14 ID (BR-01–BR-14).

## Laboratorio virtuale e lavoro residuo

Rieseguite 9 prove Playwright sul codice di `7514531`: cinque percorsi guidati, aggiornamento della regione live dell’analizzatore, navigazione e feedback del gioco, esportazione HTML/PDF e conteggio separato dei punteggi della campagna. I riscontri riguardano dati sintetici, albero di accessibilità, focus e calcolo dei punteggi.

- **BR-05 — BLOCKED.** Eseguire il [protocollo IT/EN](VALIDATION.md#screen-reader-smoke-test--prova-con-lettore-di-schermo) su un desktop fisico o virtuale con un lettore di schermo reale. Registrare gli annunci effettivi di esito, copertura, anteprima e gioco. L’ambiente di esecuzione corrente rifiuta il socket Unix necessario a D-Bus.
- **BR-06 — BLOCKED.** Eseguire il [laboratorio bilingue](../public/awareness-kit.md) anche da remoto, con almeno cinque volontari non esperti e consenzienti. Raccogliere le risposte anonime alle tre domande di comprensione e i punteggi individuali appaiati prima e dopo. Il conteggio su risposte prestabilite è già verificato.

Stato corrente del backlog: **12 attività DONE su 14 ID**. Le due attività aperte sono verifiche sul campo. Eventuali difetti osservati vanno registrati con evidenza e criterio di correzione.

## Preparazione del rilascio 1.1.0 (29 novembre 2026)

Le migliorie accumulate dopo `v1.0.0` (regole `identity.display` e `link.ip` con engine `1.0.2`, distinzione guasto/timeout dell'analisi, accessibilità del gioco e della navigazione mobile, conservazione delle maschere nel report) sono confezionate come **1.1.0**. In questa tranche di preparazione: `package.json` e `package-lock.json` passano a `1.1.0`; il `CHANGELOG` consolida la sezione `[Unreleased]` in `## [1.1.0] — 2026-11-29` ordinata per area; `[Unreleased]` resta vuota per il lavoro futuro.

I badge e il testo "versione stabile" dei README restano a `v1.0.0`: non si dichiara un nuovo stabile prima della validazione, secondo AGENTS.md. Il tag `v1.1.0`, la GitHub Release e il bump dei badge README sono rinviati alla chiusura positiva dei gate.

| ID    | Area    | Stato          | Priorità | Costo | Dipendenze | Criterio di chiusura ed evidenza                                                                                                                                                                                                                                                             |
| ----- | ------- | -------------- | -------- | ----- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BR-15 | Release | READY_TO_CLOSE | P1       | Breve | BR-03      | Versione `1.1.0` in `package.json`/lockfile e CHANGELOG datato pronti sul commit candidato. Chiusura: CI completa verde sul commit, Lighthouse e audit riconfermati, corrispondenza Vercel ↔ commit, poi tag `v1.1.0`, Release e bump dei badge README. Verifiche a carico della maintainer. |

Passi residui per la release (da eseguire dopo i test della maintainer): 1) far passare la CI completa e i gate finali sul commit candidato; 2) aggiornare i badge e il testo "versione stabile" dei due README a `v1.1.0`; 3) creare il tag annotato `v1.1.0` sul commit validato; 4) pubblicare la GitHub Release con le note dal CHANGELOG; 5) verificare che il deployment pubblico corrisponda al commit taggato.

## Sessione didattica e portfolio (30 novembre 2026)

Obiettivo: rendere l'app comprensibile al primo sguardo per utenti non esperti e per valutatori/recruiter, e curata a livello professionale. Baseline su `773c27b`: 53 test Vitest, 22 test Chromium (con `CHROMIUM_PATH`), typecheck, lint e build verdi da installazione con lockfile; 0 vulnerabilità.

**Analisi critica (UX Designer + UX Writer + Product Lead).** La demo pubblica apriva direttamente sul riquadro di caricamento file: chi non conosce il dominio non trovava nessuna spiegazione di cosa fosse BiteRadar, perché conti e come leggere gli esiti (`App.tsx` non mostra una presentazione; `src/components/Analyzer.tsx:126` aveva solo un titolo e una riga). La tagline canonica `app.tagline` era definita in `src/i18n/it.ts:7` ma non renderizzata in nessun componente. Mancava progressive disclosure introduttiva per i non esperti.

| ID    | Area                 | Stato        | Priorità | Costo | Dipendenze | Criterio di chiusura ed evidenza                                                                                                                                                                                                                                                                                                                                                                    |
| ----- | -------------------- | ------------ | -------- | ----- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BR-16 | Onboarding didattico | FEATURE_DONE | P1       | M     | —          | Landing dell'analizzatore con tagline canonica, caratteristiche chiave, sezione "Come funziona in tre passi" e legenda dei quattro esiti in linguaggio semplice. Prima: solo titolo + una riga sopra il drop-file. Dopo: il progetto si capisce in ~30 s senza gergo. Bilingue IT/EN. 22 test Chromium e scansioni axe WCAG 2.2 AA (390/768/1280) superati; nessun nuovo `role="status"`; build OK. |

La modifica è additiva e non cambia la logica di analisi: nessun rischio di regressione sul motore. Prossime opportunità didattiche candidate (da valutare): collegamenti contestuali dalla legenda alla Guida, e microcopy degli stati vuoti/errore già coperti ma rivedibili. Avanzamento backlog: **13 DONE/FEATURE_DONE su 16 ID** (BR-15 release in attesa dei gate; BR-05/BR-06 bloccate sul campo).

## Sessione didattica a livelli, portfolio e sicurezza (1 dicembre 2026)

Obiettivo: didattica a livelli progressivi, valorizzazione professionale per CV/portfolio e manutenzione di sicurezza. Baseline su `f88a47b`: 53 test Vitest, 22 test Chromium, typecheck, lint e build verdi da installazione con lockfile.

**Analisi critica (Instructional Designer + AppSec + Product Lead + Technical Writer).** La pagina Guida elencava tre schede piatte senza livelli né percorso: un principiante non sapeva da dove iniziare. L'app era priva di una scheda sintetica per CV/portfolio. `npm audit` segnalava una vulnerabilità critica (`cross-spawn`, dipendenza dev transitiva) con fix non-breaking.

| ID    | Area                     | Stato        | Priorità | Costo  | Dipendenze | Criterio di chiusura ed evidenza                                                                                                                                                                                                                                                                                                                                                    |
| ----- | ------------------------ | ------------ | -------- | ------ | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BR-17 | Sicurezza dipendenze     | DONE         | P0       | Minimo | —          | `npm audit fix` sulla transitiva `cross-spawn` (GHSA-ghv9-86vm-4v8m). Prima: 1 vulnerabilità critica. Dopo: 0 vulnerabilità da installazione pulita con lockfile; 53 test, lint e build superati.                                                                                                                                                                                   |
| BR-18 | Hub didattico a livelli  | FEATURE_DONE | P1       | M      | —          | Pagina Guida riorganizzata come percorso base → intermedio → avanzato, con badge di livello (pallino colorato + etichetta testuale) e obiettivo per guida, riflessi nelle pagine statiche `/learn` IT/EN. Axe WCAG 2.2 AA 0 violazioni su hub e pagina formativa; 22 test Chromium; build genera 6 pagine.                                                                          |
| BR-19 | Valorizzazione portfolio | FEATURE_DONE | P2       | S      | —          | `docs/PORTFOLIO.md` bilingue (problema, soluzione, competenze dimostrate, risultati verificati, tecnologie, riga CV) con soli dati riproducibili; screenshot `assets/analyzer.png` e `assets/guide.png` aggiornati; link dai due README. La liveness della demo non è verificabile da questo ambiente (proxy blocca `vercel.app`): registrata in VALIDATION.md, non rimisurata qui. |

Avanzamento backlog: **16 DONE/FEATURE_DONE su 19 ID** (BR-15 release in attesa dei gate; BR-05/BR-06 bloccate sul campo).

## Revisione visiva e correzione link guida (1 dicembre 2026)

Riscontro dalla maintainer: visivi poco professionali ("glifi da terminale", card piatte) e **link delle guide non funzionanti**. Verifica: `vercel.json` non ha un rewrite SPA, quindi le pagine `/learn/...` sono servite solo se presenti nel build; in `npm run dev` non sono generate (solo da `npm run build`), da cui il 404. Causa confermata.

| ID    | Area                 | Stato        | Priorità | Costo | Dipendenze | Criterio di chiusura ed evidenza                                                                                                                                                                                                                                                                                                     |
| ----- | -------------------- | ------------ | -------- | ----- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| BR-20 | Link guida in-app    | FEATURE_DONE | P0       | M     | —          | Le guide si leggono nell'app: hub → articolo `#guide/<slug>` con procedura "passo per passo", fonte ufficiale e CTA all'analizzatore. Niente più navigazione a pagine statiche che danno 404 nel dev server. Routing App esteso (`baseRoute`); 22 test Chromium verdi.                                                               |
| BR-21 | Sistema iconografico | FEATURE_DONE | P1       | M     | —          | Set di icone SVG coerenti (`src/components/icons.tsx`) al posto dei glifi `▲◇○? ✉` e dei numeri nei cerchi, su landing e guida; profondità sulle card. Accessibilità invariata (icone decorative `aria-hidden`). Axe WCAG 2.2 AA 0 violazioni e nessuno scroll orizzontale su `#analyzer`, `#guide`, `#guide/<slug>` a 390/768/1280. |

Le pagine statiche `/learn` restano generate (deep-link/SEO/offline) ma non sono più il percorso primario in-app. Avanzamento backlog: **18 DONE/FEATURE_DONE su 21 ID**.

## Qualità dei contenuti didattici (1 dicembre 2026)

Riscontro dalla maintainer: scenari di "Spot the Phish" e esempi della guida banali e poco professionali; la fonte BEC della guida non funziona. Verifica: la sorgente era `https://www.ic3.gov/CrimeInfo/BusinessEmailCompromise` (path inesistente); la pagina IC3 corrente è `https://www.ic3.gov/CrimeInfo/BEC` (confermato via ricerca web; la liveness non è verificabile dal sandbox perché il proxy blocca `ic3.gov`). Gli scenari usavano nomi inventati infantili ("Circolo Gesso", "Officina Luna", "Archivio Corallo"...) e frasi vaghe.

| ID    | Area                  | Stato        | Priorità | Costo  | Dipendenze | Criterio di chiusura ed evidenza                                                                                                                                                                                                                                                                                                                            |
| ----- | --------------------- | ------------ | -------- | ------ | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BR-22 | Fonte guida BEC       | DONE         | P0       | Minimo | —          | Sorgente della guida "Verificare un cambio di IBAN" corretta a `https://www.ic3.gov/CrimeInfo/BEC`. Build rigenera le pagine `/learn` con il nuovo URL. URL confermato come pagina BEC corrente via ricerca; liveness non verificabile dal sandbox (proxy).                                                                                                 |
| BR-23 | Scenari professionali | FEATURE_DONE | P1       | M      | —          | 24 scenari riscritti con cue concreti e osservabili (dominio simile, Reply-To, DMARC pass su account compromesso, codice OTP, IBAN, screenshot...) e riferimenti generici professionali al posto dei nomi inventati; set community ripulito. Titoli/risposte accoppiati ai test preservati; 53 test unitari e 22 Chromium verdi (campagna, trainer, gioco). |

La struttura "verifica tramite un altro canale" è mantenuta: è il cuore pedagogico del prodotto (nessun verdetto dal solo messaggio). Avanzamento backlog: **20 DONE/FEATURE_DONE su 23 ID**.
