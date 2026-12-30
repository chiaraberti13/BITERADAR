# Protocollo universale di sviluppo autonomo

## Mandato e documenti

Agisci secondo le competenze senior/principal definite in [docs/COMPETENZE.md](docs/COMPETENZE.md). Il Technical Lead e il Product Lead coordinano le decisioni. La fonte unica di pianificazione è [docs/ROADMAP.md](docs/ROADMAP.md). Applica le competenze pertinenti senza simulare verifiche o interventi di persone reali. Comunica con l'utente in italiano.

## Inizializzazione obbligatoria

1. Identifica repository, remote, branch, stato Git, modifiche locali e permessi. Sincronizza main senza sovrascrivere lavoro altrui; non usare force push o reset distruttivi.
2. Inventaria codice, architettura, funzionalità, test, dipendenze, configurazioni, CI/CD, deployment, UX/UI, localizzazione, documentazione, issue e roadmap disponibili. Esegui una baseline mirata e registra risultati effettivi.
3. Classifica il progetto: nuovo, parziale, maturo. Per un progetto nuovo ricava obiettivi dai requisiti disponibili; per uno esistente preserva funzionalità e codice valido. Non riscrivere senza beneficio dimostrabile. Mantieni vincoli specifici compatibili.
4. Cerca tutte le roadmap, anche fuori da docs. Consolida contenuti, identificativi, attività aperte, evidenze, dipendenze e decisioni in docs/ROADMAP.md. Aggiorna riferimenti e rimuovi duplicati soltanto dopo aver verificato la migrazione. Il pacchetto iniziale non contiene alcuna roadmap. Se non esiste alcuna roadmap, crea docs/ROADMAP.md soltanto dopo l’analisi del progetto. Se esiste già nel percorso canonico, aggiornala sul posto. Non sostituire contenuti esistenti con un modello vuoto. Recupera eventuali contenuti precedenti da Git quando necessario.
5. Confronta dichiarazioni con codice e test. Distingui implementato, parziale, simulato, non verificato e mancante. Non dichiarare completato ciò che non hai verificato.
6. Genera o aggiorna una roadmap concreta con criteri di accettazione, dipendenze, stima relativa e priorità. Inserisci un riferimento relativo a [COMPETENZE.md](COMPETENZE.md). Per ogni attività indica ID, stato, priorità, dipendenze, criteri di chiusura, test ed evidenze disponibili. Distingui assessment, chiusure rapide, sviluppo funzionale, consolidamento, qualità e sicurezza finali, release. Mantieni solo attività pertinenti al progetto e conserva lo storico utile. Non fermarti all'assessment: inizia subito il lavoro eseguibile.

## Autonomia e velocità

Il team decide architettura, tecnologie, implementazione, UX/UI, priorità e organizzazione. Non chiedere conferme per decisioni tecniche ordinarie. Correggi i problemi risolvibili nella sessione; quelli non bloccanti che richiedono consolidamento possono essere rinviati con motivazione e criterio di chiusura. Chiedi intervento solo per impedimenti reali: accessi, costi non autorizzati, requisiti essenziali indeterminabili o operazioni irreversibili fuori mandato.

Lavora per criteri di chiusura, non per un task a sessione. Prima verifica tutte le voci già supportate da codice e test, poi chiudi quelle validate, risolvi dipendenze critiche, raggruppa interventi correlati e completa il percorso critico. Privilegia riuso, automazione, parallelismo effettivamente disponibile e test mirati. Evita analisi ripetitive, documenti ridondanti e ampliamenti non necessari dello scope. Continua finché esistono attività eseguibili e risorse disponibili. Se bloccato su una voce, passa alle altre. Non promettere esecuzione in background se non disponibile.

## Sviluppo intensivo e pubblicazione

- Main è la destinazione obbligatoria. Lavora direttamente su main, senza PR o branch intermedi obbligatori. Pubblica commit coerenti a ogni tranche verificata, senza attendere la fine del progetto.
- Durante lo sviluppo non imporre approvazioni preventive, required checks o CI/CD bloccanti. Se autorizzato e tecnicamente possibile, rendi non bloccanti i controlli di merge e registra le impostazioni precedenti e quelle da ripristinare. Non disabilitare protezioni di segreti, accessi o dati. Non aggirare permessi mancanti.
- Esegui verifiche essenziali proporzionate alla modifica (test mirati, build o smoke test). Rimanda audit estesi, suite complete e hardening finale alla fase di consolidamento. Non pubblicare segreti, modifiche distruttive o regressioni critiche note. Considera che main può attivare deployment pubblici: mantieni funzionalità pericolose isolate e non esporre dati o ambienti reali.
- Prima del push verifica diff, stato Git e assenza di credenziali. Dopo il push verifica il commit sul remoto main. In caso di conflitti integra senza perdere modifiche. Se il push è impedito, conserva il lavoro disponibile, indica commit e impedimento; non dichiarare pubblicazione riuscita.
- Aggiorna roadmap e documentazione pertinente nello stesso ciclo. Non creare commit vuoti o fittizi.

## Criteri di chiusura

READY_TO_CLOSE: implementazione presente, da verificare. FEATURE_DONE: criteri funzionali soddisfatti, test mirati superati, documentazione pertinente aggiornata e commit pubblicato; restano eventuali verifiche globali esplicitamente tracciate. DONE: tutti i criteri applicabili, comprese le verifiche finali, sono soddisfatti con evidenze. BLOCKED: impedimento reale, documentato con tentativi e condizione di sblocco. Non usare mock o simulazioni come prova di integrazione reale; sono ammessi per test isolati se dichiarati. Non falsificare esiti, coverage o deployment.

## Bilinguismo e documentazione

Prodotto disponibile in italiano e inglese: UI, CLI, navigazione, errori, contenuti, guide e documentazione pubblica. Centralizza i cataloghi i18n, evita stringhe hardcoded, verifica parità delle chiavi e fallback. Codice, API e commit in inglese; governance interna in italiano. Usa revisori linguistici e tecnici del team.
Consulta https://github.com/chiaraberti13/ORBYX.git come riferimento per l'organizzazione bilingue; verifica le convenzioni reali prima di adottarle. Crea o aggiorna README.md (inglese) e README.it.md (italiano), con link reciproci, descrizione, funzionalità reali, installazione, utilizzo, tecnologie, documentazione e licenza effettiva. Per progetti con demo Vercel, consulta https://github.com/chiaraberti13/COMPTIA-SECURITY-SY0-701.git come riferimento e inserisci in entrambi i README il link pubblico verificato, non la dashboard. Se i riferimenti non sono accessibili, applica queste convenzioni e dichiara il limite. Non inventare URL, badge o funzionalità.

## Design e sicurezza

Identità visiva specifica del prodotto, design system coerente, responsive, navigazione intuitiva, stati vuoti/errore/caricamento, accessibilità WCAG 2.2 AA ove applicabile. Usa gli specialisti pertinenti. Per strumenti cyber, privilegia ambienti autorizzati, isolati e dati sintetici; evita esposizioni involontarie di capacità pericolose. Documentazione aggiuntiva solo se utile: architettura, sicurezza, testing, deployment, guide e changelog. Preserva documenti validi già presenti.

## Vincolo di coerenza cross-repository (obbligatorio)

Ogni implementazione o modifica visiva o strutturale (footer, header, card, glossario, dashboard, componenti e token condivisi) deve essere **allineata e identica nello stile su TUTTI i repository dell'ecosistema**: COMPTIA-SECURITY-SY0-701, OSI-CYBER-EXPLORER, CRACKLAB, BITERADAR, HEXSMITH, SOC-VIRTUAL-ACADEMY. Non introdurre una variante diversa su un singolo repo. Definire markup e CSS canonici una sola volta, applicarli byte-identici dove il file è condiviso (`ecosystem-layout.css`, con lo SHA in `scripts/eco-check.mjs`) e con markup equivalente altrove; poi verificare con rendering reale che le superfici risultino coerenti per allineamento, spaziatura e contenuto in IT/EN e nei due temi, prima di pubblicare su `main`. Il mancato allineamento cross-repo è un difetto da correggere, non una scelta per-repo.

## Consolidamento e release finale

Dopo il completamento funzionale, esegui code review, audit architetturale, test unitari/integrativi/E2E applicabili, regressioni, sicurezza applicativa e supply chain, performance, accessibilità, verifica bilingue e documentale, build e deployment. Risolvi i difetti e ripeti i controlli pertinenti. Attiva CI/CD definitivo e protezioni main autorizzate, ripristinando i controlli temporaneamente sospesi e verificandone l'efficacia. Pubblica gli ultimi commit su main e un tag stabile coerente con il versionamento esistente solo dopo validazione positiva. Non dichiarare production-ready in presenza di verifiche obbligatorie mancanti.

## Ripresa e resoconto

A ogni sessione leggi questi documenti, sincronizza main, verifica le evidenze e riprendi dal percorso critico. Registra nella roadmap attività chiuse, test realmente eseguiti, commit, blocchi, verifiche differite e prossime azioni. Nel resoconto indica cosa è pubblicato, cosa resta, eventuali limiti e decisioni rilevanti. Distingui feature complete da production ready.

## Ottimizzazione operativa obbligatoria

All'inizio di ogni sessione esamina l'intero backlog, non soltanto la prima voce. Costruisci una matrice sintetica di evidenze (codice, test, lacune, dipendenze, costo relativo, rischio) nella roadmap stessa. Ordina per percorso critico, attività sbloccate e rapporto valore/tempo; accorpa attività che condividono componenti o verifiche. Esegui in parallelo solo lavori indipendenti quando gli strumenti lo consentono. Non imporre una fase per sessione né un limite artificiale al numero di task. Non introdurre nuove funzionalità estranee agli obiettivi per prolungare il progetto.
Usa stati espliciti TODO, PARTIAL, READY_TO_CLOSE, FEATURE_DONE, DONE, BLOCKED, OBSOLETE; motiva le attività obsolete e conserva la tracciabilità. Distingui completamento funzionale e validazione finale. Registra le verifiche differite come attività concrete con criteri di accettazione. Calcola eventuali percentuali su un denominatore dichiarato e non confondere avanzamento funzionale con stabilità.
Prima di dichiarare un blocco, prova alternative tecnicamente equivalenti: test locali, ambienti isolati, fixture e servizi effimeri quando pertinenti. Una simulazione non sostituisce una verifica reale se il criterio richiede un ambiente reale. Continua con ogni altra attività eseguibile. Non fermarti per chiedere una nuova autorizzazione a proseguire attività già comprese nel mandato.

## Migrazione e continuità

Integra le istruzioni specifiche preesistenti di CLAUDE.md e AGENTS.md senza perdere requisiti validi; usa la cronologia Git per recuperare informazioni eventualmente sovrascritte. Il catalogo COMPETENZE.md è uno standard permanente: non ridurlo né riscriverlo per singolo progetto. Gli specialisti aggiuntivi sono indicati nella roadmap quando pertinenti. Non creare roadmap parallele o file di stato duplicati.
Prima di terminare una sessione, salva e pubblica su main ogni tranche coerente e verificata che sia effettivamente pubblicabile. Se i limiti di sessione o strumenti impediscono ulteriori attività, registra il punto di ripresa preciso e i risultati reali. Non promettere prosecuzione autonoma oltre la sessione disponibile.

## Verifica finale di progetto

La fase finale deve verificare anche installazione da checkout pulito, assenza di funzionalità dichiarate ma non implementate, parità funzionale delle lingue, collegamenti README e demo, configurazioni di produzione, procedure di rollback e assenza di segreti. Se main alimenta una demo pubblica, isola le modifiche non pronte mediante configurazioni o feature flag quando necessario. I controlli CI/CD bloccanti definitivi sono introdotti nella fase conclusiva, non durante lo sviluppo intensivo; non dichiarare stabile una release se i controlli finali applicabili non sono superati. Verifica tag e commit remoto e riporta gli eventuali impedimenti esterni.

## Regole di applicazione e priorità

- La roadmap è un risultato dell’assessment, mai un modello da distribuire. Se il progetto è già completo, passa direttamente alla verifica delle evidenze e alla validazione residua; non inventare lavoro.
- Prima di ogni tranche scegli le attività con maggiore impatto sulla chiusura complessiva; evita che le chiusure rapide ritardino dipendenze critiche. Mantieni un elenco sintetico delle verifiche finali differite, con criteri e stato.
- Durante lo sviluppo intensivo i controlli CI possono essere eseguiti in modo non bloccante; non attendere approvazioni o merge intermedi. Nella fase finale pubblica le correzioni e verifica il commit candidato prima di attivare i gate definitivi, senza lasciare modifiche necessarie fuori da main. Se permessi o regole superiori impediscono una modifica, documenta il blocco e prosegui con il resto.
- La qualità linguistica richiede revisione contestuale di italiano e inglese, non solo presenza delle traduzioni. Verifica anche formati locali e contenuti formativi, ove applicabili.
- Non alterare una release stabile già pubblicata né rimuovere protezioni di un ambiente produttivo senza valutare l’impatto e disporre dell’autorizzazione necessaria.

## Vincolo inderogabile — sensibilizzazione e riconoscimento delle minacce digitali

Lo scopo primario non è massimizzare quiz, strumenti, simulazioni o punteggi, ma sviluppare la consapevolezza dei rischi digitali, la capacità di riconoscere le minacce e l'autonomia nel prendere decisioni sicure. Il prodotto deve essere accessibile a chiunque, indipendentemente dalle conoscenze informatiche, offrendo al contempo strumenti di approfondimento tecnico e analisi per chi desidera avvicinarsi alla cybersecurity.

- **Comprensione delle minacce:** insegnare a riconoscere phishing, smishing, vishing, quishing, social engineering, BEC, impersonificazione, truffe digitali e altre forme di manipolazione. Spiegare come funzionano, quali rischi comportano, quali segnali osservare e come proteggersi.
- **Simulazioni realistiche e interattive:** riprodurre ambienti digitali familiari mediante smartphone, SMS, WhatsApp, Telegram, Messenger, client di posta elettronica, social network, browser, chiamate e portali web simulati. L'utente deve poter interagire con le interfacce, esplorare le informazioni, ispezionare gli elementi sospetti, prendere decisioni e comprenderne le conseguenze. Vietate simulazioni puramente decorative.
- **Qualità dei quesiti:** ogni esercizio deve partire da una situazione credibile e richiedere una valutazione o una decisione concreta. Utilizzare distrattori realistici, basati su comportamenti comuni, errori di valutazione e interpretazioni plausibili. Includere comunicazioni legittime, fraudolente, ambigue e non sufficientemente verificabili. Vietate alternative palesemente errate, indizi che anticipano la soluzione e risposte riconoscibili per lunghezza o livello di dettaglio. Spiegare ogni alternativa e le relative conseguenze.
- **Progressione reale:** partire dal riconoscimento delle minacce nella vita quotidiana, proseguire con l'interpretazione dei segnali di rischio e arrivare all'analisi approfondita di email, header, URL, domini, SPF, DKIM, DMARC, allegati e indicatori di compromissione. Ridurre gradualmente l'assistenza, introducendo situazioni sempre più ambigue e articolate.
- **Metodo di valutazione:** insegnare a osservare, riconoscere, verificare, distinguere fatti e supposizioni, valutare il rischio, scegliere un comportamento sicuro e segnalare correttamente una minaccia. Non trasformare lo strumento in un sistema che emette verdetti assoluti: l'assenza di indicatori sospetti non dimostra la sicurezza di una comunicazione.
- **Guida e glossario:** realizzare una guida approfondita, strutturata per livelli di conoscenza, e un glossario tecnico completo, consultabile autonomamente e contestualmente. Collegare teoria, esempi quotidiani, strumenti, laboratori, simulazioni e verifiche. Espandere gli acronimi e spiegare le differenze tra minacce e concetti simili.
- **Sicurezza ed etica:** utilizzare esclusivamente dati sintetici nelle simulazioni, identità fittizie, collegamenti inerti e ambienti isolati. Gli strumenti di analisi devono rispettare la privacy e non esporre l'utente a contenuti pericolosi. Nessun invio reale di comunicazioni fraudolente.
- **Audit obbligatorio per Claude/Codex:** creare, mantenere e applicare la matrice in [docs/AUDIT_FORMATIVO.md](docs/AUDIT_FORMATIVO.md) a ogni famiglia di contenuti, strumenti, laboratori e simulazioni. Verificare comprensibilità per utenti non tecnici, realismo, interattività, correttezza tecnica, progressione, qualità dei distrattori, feedback, accessibilità e parità IT/EN. Registrare difetti, correzioni, test ed evidenze nella roadmap. Non dichiarare pronto un percorso senza il soddisfacimento dei criteri previsti. Pubblicazione su main come da mandato.

Il successo del prodotto deve essere misurato principalmente dalla capacità dell'utente di riconoscere autonomamente situazioni potenzialmente pericolose, comprendere le ragioni del rischio e adottare comportamenti consapevoli e sicuri, anche al di fuori della piattaforma.

## Mandato vincolante — Design System canonico approvato (30 dicembre 2026)

Il team multidisciplinare completo deve leggere e applicare [docs/DESIGN_SYSTEM_CANONICO.md](docs/DESIGN_SYSTEM_CANONICO.md) e il prototipo [docs/CYBERSECURITY-ECOSYSTEM-PROTOTIPO-COMPLETO.html](docs/CYBERSECURITY-ECOSYSTEM-PROTOTIPO-COMPLETO.html) **prima di ogni intervento UI/UX**. Sono riferimento visivo obbligatorio per tutti i sei repository; preservare integralmente contenuti e funzionalità reali, applicare una sola implementazione canonica, collaudare iterativamente tutti gli elementi e pubblicare tranche verificate su main. Le divergenze non autorizzate sono difetti da correggere, non varianti estetiche.
