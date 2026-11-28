# Roadmap BiteRadar

[Competenze](COMPETENZE.md) · [Protocollo di validazione](VALIDATION.md) · [Changelog](../CHANGELOG.md)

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
| BR-04 | PARTIAL | P1       | BR-03              | Breve  | Verificare il tag e la pubblicazione GitHub della release stabile. Registrare le protezioni finali e lo stato dei check. |
| BR-05 | TODO    | P2       | Lettore di schermo | Medio  | Provare esito, regione live, anteprima e gioco con tecnologia assistiva reale. Registrare ambiente, riscontri e difetti. |
| BR-06 | TODO    | P3       | Cinque volontari   | Medio  | Raccogliere osservazioni anonime e punteggi pre/post secondo il protocollo. Registrare denominatori e adozione del kit.  |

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
| BR-10 | Prestazioni e offline | TODO  | P2       | Medio | BR-09      | Misurare download e tempo alla prima analisi con cache fredda e rete mobile. Verificare il costo del dizionario confusabili nel worker da circa 553 kB e la resa del precache. Valutare caricamento differito solo con un miglioramento ripetibile e senza regressioni offline. |

La revisione conferma l'architettura client-side con worker e storage in memoria. Evita la gestione server di messaggi e mantiene la distribuzione statica. Una riscrittura del frontend o un backend di analisi hanno costo alto e un beneficio non dimostrato sui flussi osservati. La priorità va agli errori riproducibili nel report, nella navigazione e negli indicatori. BR-01 e BR-02 si chiudono con la CI già completata. BR-05 e BR-06 richiedono le prove sul campo già definite.

La tranche ha superato formattazione, TypeScript, ESLint, 49 test Vitest, 19 test Chromium e build. Lighthouse ha misurato 97/100 per le prestazioni e 100/100 per l’accessibilità automatica. Audit npm senza vulnerabilità e verifica ZIP del pacchetto Thunderbird riuscita.

Il commit [`65800b2`](https://github.com/chiaraberti13/BITERADAR/commit/65800b2c9044537ade2b3a86055e0bc346f02788) ha superato la [CI completa](https://github.com/chiaraberti13/BITERADAR/actions/runs/46154002762) e il deployment Vercel. Sul dominio pubblico gli asset JavaScript, CSS e worker coincidono byte per byte con la build verificata. HTTP 200 e header CSP, Referrer-Policy e Permissions-Policy confermati. In Chrome l’esempio sintetico Conferma biblioteca ha restituito l’esito atteso sia in italiano sia in inglese.

Per BR-10 il worker pesa 553.099 byte sul disco e 230.193 byte con gzip locale. Il dizionario confusabili pesa circa 96 KiB nel pacchetto sorgente. Il precache include gli asset generati e va verificato insieme al primo avvio offline prima di separare i moduli del worker.
