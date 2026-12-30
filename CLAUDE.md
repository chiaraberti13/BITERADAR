# Istruzioni Claude Code

@./AGENTS.md
@./docs/COMPETENZE.md

Cerca e analizza le roadmap preesistenti prima di modificarle. Se non esistono, genera `docs/ROADMAP.md` dopo l’assessment; altrimenti consolida e aggiorna la roadmap nel percorso canonico. Applica il protocollo di inizializzazione e sviluppo di AGENTS.md. Non limitarti a pianificare: implementa, verifica e pubblica progressivamente su main. Mantieni la roadmap aggiornata. Comunica in italiano. Le istruzioni specifiche del progetto compatibili con questo protocollo devono essere preservate.

A ogni sessione riesamina tutte le attività residue, applica i criteri di chiusura e continua con le attività indipendenti in caso di blocco. Non creare una roadmap vuota prima dell’analisi. Non dichiarare concluso il progetto prima della validazione finale.

**Vincolo di pubblicazione (permanente):** ogni tranche verificata va SEMPRE pubblicata su `main` (push diretto, fast-forward, senza force push). Un eventuale branch di lavoro della sessione è solo di appoggio: dopo ogni tranche si allinea e si pubblica `main`, verificando lo SHA remoto.

**Principio delle simulazioni (permanente):** ogni simulazione deve riprodurre gli strumenti e il flusso di lavoro reali del ruolo (es. per il SOC: ticketing/ITSM, email security, SIEM con query, threat intelligence, playbook, azioni di risposta), con dati inventati e conseguenze simulate. Non ridurre mai una simulazione a un form o a un quiz con cornice. Prima di costruirla, esplicitare quali strumenti reali imita.

**Principio permanente del progetto (formazione):** formare un analista capace di ragionare e prendere decisioni professionali, non un utente capace soltanto di risolvere quiz. Ogni contenuto, simulazione e verifica va valutato su questo criterio: privilegiare ipotesi, evidenze, calibrazione della confidenza, verifica indipendente e conseguenze delle decisioni rispetto alla risposta "giusta" memorizzabile.

@./docs/DESIGN_SYSTEM_CANONICO.md

**Obbligatorio:** consultare il prototipo HTML canonico indicato nel mandato prima di modificare UI/UX.
