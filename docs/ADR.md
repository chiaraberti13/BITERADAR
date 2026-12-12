# Decisioni architetturali (ADR)

Registro sintetico delle scelte che condizionano il progetto. Ogni voce indica contesto, decisione, conseguenze e dove verificarla nel codice. Prospettiva Technical Lead / Principal Software Architect (analisi assistita da AI, non una revisione umana indipendente). Complementa [THREAT_MODEL.md](THREAT_MODEL.md) e la [ROADMAP](ROADMAP.md).

| ID      | Decisione                                                            | Stato                             |
| ------- | -------------------------------------------------------------------- | --------------------------------- |
| ADR-001 | Tutto lato client: nessun dato dell'utente lascia il browser         | Accettata                         |
| ADR-002 | Parsing in un Web Worker con limiti rigidi e a insieme chiuso        | Accettata                         |
| ADR-003 | Motore di regole deterministico, versionato, senza verdetti assoluti | Accettata                         |
| ADR-004 | Contenuto HTML ostile: sanificazione a due livelli + iframe isolato  | Accettata                         |
| ADR-005 | Persistenza locale con allowlist; l'analisi resta solo in memoria    | Accettata                         |
| ADR-006 | Unica richiesta di rete opzionale: DNS over HTTPS, su richiesta      | Accettata                         |
| ADR-007 | Design system come kit congelato (`src/ds/*`, `ds:check`)            | Accettata                         |
| ADR-008 | Contenuti bilingui da cataloghi centralizzati (`bi`)                 | Accettata                         |
| ADR-009 | Pubblicazione diretta su `main` con deploy statico automatico        | Accettata (fino alla fase finale) |
| ADR-010 | Simulazioni di strumenti reali con dati sintetici, mai moduli-quiz   | Accettata                         |

## ADR-001 — Tutto lato client

- **Contesto:** gli utenti analizzano messaggi che possono contenere dati personali; un servizio server-side creerebbe un deposito di dati sensibili e un bersaglio.
- **Decisione:** l'app è statica (Vite/React). Analisi, report ed esportazioni avvengono nel browser.
- **Conseguenze:** nessun account, nessuna telemetria sui contenuti; non è possibile arricchire con intelligence esterna se non su iniziativa dell'utente. La CSP (`vercel.json`, `connect-src`) lo impone.
- **Verifica:** `vercel.json`; [THREAT_MODEL](THREAT_MODEL.md) T1–T2.

## ADR-002 — Parser in Web Worker, limiti rigidi, insieme chiuso

- **Contesto:** il parsing di MIME/MSG è la superficie più esposta a input ostile.
- **Decisione:** parsing in `src/worker/parser.worker.ts`; input massimo 5 MiB, tetti su numero e dimensione delle intestazioni e sull'annidamento; errori controllati, mai crash silenziosi.
- **Conseguenze:** un messaggio malformato produce un errore chiaro e il ritentare è possibile; il thread UI non si blocca.
- **Verifica:** `src/security.test.ts` (limiti), `tests/e2e/app.spec.ts` (recupero dopo errore del worker).

## ADR-003 — Motore deterministico e versionato, senza verdetti assoluti

- **Contesto:** uno strumento formativo che dichiara «sicuro» crea falsa fiducia (vincolo di progetto).
- **Decisione:** regole con evidenza → interpretazione → gravità → qualità dell'evidenza → limiti → spiegazioni legittime; esiti `strong-risk`, `suspicious`, `no-signal`, `insufficient-data`; `ENGINE_VERSION` in `src/lib/scoring.ts`.
- **Conseguenze:** nessun modello opaco; ogni esito è spiegabile e riproducibile; l'assenza di segnali non è una prova di autenticità e la UI lo dice.
- **Verifica:** `src/lib/corpus.test.ts`; test di coerenza README ↔ versione motore.

## ADR-004 — HTML ostile: due livelli e isolamento

- **Contesto:** mostrare il corpo HTML di un messaggio sospetto è utile ma pericoloso.
- **Decisione:** sanificazione propria (`readContent`) più DOMPurify, poi rendering in `iframe sandbox=""` senza permessi; i link non si seguono dal contenuto.
- **Conseguenze:** alcune rese originali (stili, immagini remote) non sono riprodotte; accettato a favore della sicurezza.
- **Verifica:** `src/security.test.ts`, `src/security.dom.test.ts` (18 payload ostili).

## ADR-005 — Persistenza con allowlist

- **Contesto:** servono lingua e progressi, non i contenuti analizzati.
- **Decisione:** lo store (`biteradar.preferences`, versione 7) persiste solo preferenze e progressi tramite `partialize`; lo stato validato a ogni caricamento (`merge`); `analysis` è transitoria e si cancella con il pulsante dedicato e quando si lascia lo strumento (smontaggio di `Analyzer`); chiudere la scheda la elimina perché non è mai scritta su disco.
- **Conseguenze:** cambiare una forma persistita richiede una migrazione di versione e un test.
- **Verifica:** `src/store.ts`; `tests/e2e/openanalysis.spec.ts`.

## ADR-006 — DNS over HTTPS opzionale

- **Contesto:** verificare SPF/DKIM/DMARC dal vivo è didatticamente prezioso ma implica una richiesta di rete.
- **Decisione:** solo su azione esplicita dell'utente, solo verso `cloudflare-dns.com/dns-query`, consentito dalla CSP; l'esito distingue «nome inesistente» da «ricerca fallita» e conserva l'orario.
- **Conseguenze:** i nomi di dominio interrogati sono visibili al resolver scelto; dichiarato in privacy.
- **Verifica:** `vercel.json`, `tests/e2e/app.spec.ts` (DNS).

## ADR-007 — Design system congelato

- **Contesto:** coerenza visiva e accessibilità su molte superfici.
- **Decisione:** il kit `src/ds/*` e `public/ds-theme-init.js` non si modifica; l'identità del prodotto vive in `src/index.css` sopra i token; `npm run ds:check` fallisce se il kit cambia.
- **Verifica:** `npm run ds:check`; [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).

## ADR-008 — Bilinguismo centralizzato

- **Contesto:** il prodotto è IT/EN con parità richiesta.
- **Decisione:** ogni testo è una coppia `bi(it, en)` in cataloghi (`src/i18n/*`, contenuti in `src/content/*`); niente stringhe hardcoded nei componenti; test di parità.
- **Verifica:** test i18n in vitest; [REVISIONE_LINGUISTICA.md](REVISIONE_LINGUISTICA.md).

## ADR-009 — Pubblicazione diretta su `main`

- **Contesto:** mandato di sviluppo intensivo senza PR intermedie; Vercel distribuisce `main`.
- **Decisione:** push fast-forward su `main` dopo ogni tranche verificata, senza force push; i controlli CI sono eseguiti e controllati a ogni commit; tag e release solo su richiesta esplicita e dopo la validazione finale.
- **Conseguenze:** `main` è sempre ciò che gli utenti vedono: le funzionalità non pronte vanno isolate. I gate definitivi e le protezioni si attivano nella fase conclusiva.
- **Verifica:** [ROADMAP](ROADMAP.md) (registro delle tranche).

## ADR-010 — Simulazioni fedeli agli strumenti, dati sintetici

- **Contesto:** l'obiettivo è formare chi ragiona, non chi memorizza risposte.
- **Decisione:** ogni simulazione riproduce interfacce e flusso del ruolo reale (webmail, telefono, chat, browser, SIEM/ticketing nel dominio SOC) con identità e link inerti; ogni quesito ha alternative plausibili, spiegate una per una; si valutano ipotesi, evidenze e calibrazione, non solo l'esito.
- **Verifica:** [AUDIT_FORMATIVO.md](AUDIT_FORMATIVO.md), [SCENARIO_STANDARD.md](SCENARIO_STANDARD.md), [LEARNING_MODEL.md](LEARNING_MODEL.md).
