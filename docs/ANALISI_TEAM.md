# Analisi multidisciplinare dell'app (2026-12-09)

Revisione del prodotto condotta applicando le prospettive del catalogo [COMPETENZE.md](COMPETENZE.md): prodotto, formazione e valutazione, sicurezza e minacce, UX/UI e accessibilità, ingegneria, qualità, lingue e documentazione. **Sono prospettive professionali applicate da un revisore AI, non revisioni di persone reali**: nessuna certificazione, nessun parere legale, nessun test con utenti è stato eseguito. I numeri sono stati misurati sul repository al commit `9200c37` più le modifiche locali; ciò che non è stato verificato è marcato «da verificare».

Gli esiti operativi sono riportati come attività `AN-xx` in [ROADMAP.md](ROADMAP.md) (sezione «Analisi multidisciplinare»). Questo documento conserva evidenze e ragionamento.

## 1. Fotografia misurata

| Area                           | Dato                                                                                                                                         |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Navigazione                    | 6 sezioni (Panoramica, Guida, Strumenti, Simulazioni, Glossario, Verifica); un indirizzo vuoto apre l'Analizzatore                           |
| Simulazioni interattive        | 12 (BR-001…BR-012), ciascuna con scena frode e scena gemella genuina; 1 decisione finale per scena                                           |
| Spot the Phish                 | 78 scenari: 58 email, 20 chat; risposte 22 legittime, 40 phishing, 16 «verifica altrove»; livelli 1/2/3 = 12/18/16 (gli altri senza livello) |
| Verifica                       | 22 esercizi su 9 domini, di cui 14 su autenticazione, phishing, BEC e threat intelligence; 1 sugli URL, 1 sugli allegati                     |
| Guida                          | 28 guide (15 base, 9 intermedie, 4 avanzate), in media ~280 parole di sezioni per lingua, 64 miti, 109 termini chiave                        |
| Glossario                      | 70 termini con acronimi estesi, «da non confondere» (20) e correlazioni                                                                      |
| Codice                         | ~24.700 righe TS/TSX, 23 file di test unitari (213 test), 30 spec e2e (187 test Chromium)                                                    |
| Persistenza                    | solo preferenze locali versionate (`biteradar.preferences`): esito, tono e giorno; nessun invio di dati                                      |
| Stringhe di interfaccia inline | 359 chiamate `x('it','en')` nei componenti delle simulazioni; 28 componenti con testo bilingue incorporato                                   |
| Peso (build)                   | worker del parser 564 KB, chunk laboratori 464 KB, guide 296 KB, shell 288 KB                                                                |

## 2. Prospettiva di prodotto e strategia (Product Lead, Product Manager, Roadmap Strategist)

**Punti di forza.** Il posizionamento «sensibilizzare tutti, avvicinare chi parte da zero» è coerente con l'impianto: simulazioni di canali reali, gemelle genuine, privacy locale, bilinguismo. L'hub per canale è chiaro.

**AN-01 · L'ingresso è ancora «tool-first» (P0).** `parseRoute` apre l'Analizzatore con indirizzo vuoto, il logo punta a `#analyzer` e il percorso «Nuovo qui?» (`startHere`) inizia con «Prova un esempio nell'Analizzatore». Per una persona non tecnica la prima schermata è un parser di intestazioni email. Il vincolo del progetto chiede accessibilità a chiunque. _Proposta_: pagina d'ingresso con tre porte: «Voglio imparare a riconoscere le truffe» (SMS → simulazioni), «Ho un messaggio sospetto» (che cosa fare adesso, senza gergo) e «Voglio analizzare in modo tecnico» (Analizzatore). Logo e indirizzo vuoto portano alla pagina d'ingresso; `#analyzer` resta stabile.

**AN-02 · Mancano percorsi per ruolo (P1).** Un genitore, un lavoratore d'ufficio con pagamenti, un anziano e chi entra in cybersecurity hanno bisogni diversi, ma l'ordine proposto è unico. _Proposta_: quattro percorsi curati (sequenza di simulazioni, guide e termini) con avanzamento locale.

**AN-03 · Il kit per formatori non è raggiungibile dall'interfaccia (P1).** `public/awareness-kit.md` (workshop di 20 minuti) non è citato in nessun file di `src/` né nei README. _Proposta_: pagina «Per scuole, famiglie e PMI» con kit, scheda stampabile e modalità presentazione.

**AN-04 · Materiale da portare via (P2).** Manca una scheda di una pagina («5 domande prima di cliccare») stampabile e un riepilogo personale dell'allenamento. _Proposta_: export locale in PDF/stampa, senza dati personali.

## 3. Prospettiva formativa e di valutazione (Training Lead, Instructional Designer, Assessment Specialist, Adaptive Learning, Learning Analytics)

**AN-05 · Il primo tentativo è sempre la scena truffa (P0).** In tutte le simulazioni `initialX(mode, variant = 'fraud')` parte dalla frode e la gemella genuina compare solo con «Ripeti». La metrica del progetto (riconoscimento «al primo tentativo») misura quindi solo la capacità di dire «è una truffa», non la calibrazione: un utente che diffida di tutto ottiene sempre «appropriato» al primo colpo. Si rafforza il bias opposto al rischio reale di rifiutare comunicazioni vere. _Proposta_: variante iniziale assegnata in modo deterministico per giorno/sessione (seme), con registrazione della variante nel risultato; la Panoramica separa «truffe riconosciute» da «comunicazioni vere riconosciute».

**AN-06 · Le simulazioni hanno una sola decisione (P1).** Ogni scena si chiude con un'azione; non ci sono conseguenze a catena (per esempio: apri il collegamento → compare il portale falso → inserisci o no i dati → la banca ti richiama). La traccia di evidenze e l'ipotesi sono buone, ma l'esperienza resta «un click e un esito». _Proposta_: concatenare 2–3 decisioni nelle simulazioni più ricche (BR-001, BR-003, BR-012) e introdurre un «secondo canale» (SMS → telefonata → email) per mostrare campagne reali.

**AN-07 · Verifica sbilanciata sul tecnico (P1).** 14 dei 22 esercizi riguardano autenticazione, phishing, BEC e threat intelligence; per QR, voce, romance, marketplace e supporto falso non c'è nessun esercizio, benché esistano le simulazioni. Un esercizio di threat intelligence (`soc-correlation`) resta dopo la rimozione del SOC. _Proposta_: ribilanciare per canale e per livello, aggiungere esercizi di decisione ambigua, rivedere `soc-correlation`.

**AN-08 · Nessuna mappa di competenze (P1).** Gli standard del repository prevedono `skills` e prerequisiti, ma né simulazioni né esercizi dichiarano quale competenza esercitano (verifica fuori banda, ispezione del collegamento, lettura dell'autenticazione, calibrazione della confidenza…). Senza mappa non si possono costruire percorsi, ripassi mirati né dire «ti manca la verifica fuori banda». _Proposta_: tag di competenza su simulazioni, esercizi e guide; vista «le tue competenze» locale.

**AN-09 · Ripasso e adattività assenti (P2).** Il ripasso esiste solo per gli esercizi di Verifica; le simulazioni non propongono ripetizione dilazionata, né suggeriscono la prossima scena in base agli errori. _Proposta_: suggerimento locale «prossima scena» basato su competenze deboli e su scene non provate.

**AN-10 · Gli errori non sono interpretati (P2).** Il tono (rischioso/incompleto/appropriato) e il giorno sono salvati, non il tipo di errore (pagato senza verifica, aperto allegato, fiducia nel dominio autenticato…). _Proposta_: registrare il codice di decisione localmente (senza testo libero) per mostrare gli errori più frequenti.

**AN-11 · Spot the Phish pende verso l'email (P2).** 58 scenari su 78 sono email (74%), mentre l'utenza generale incontra soprattutto SMS, chat, chiamate e QR. _Proposta_: ampliare gli scenari di chat e aggiungere QR, vocali e chiamate come casi di Spot the Phish a risposta rapida.

## 4. Prospettiva di sicurezza e minacce (Social Engineering, Threat Intelligence, Security Awareness, Detection/SOC, Compliance)

Argomenti del vincolo del progetto con copertura buona: phishing, smishing, vishing, quishing, BEC, impersonificazione, SIM swap, romance, marketplace, deepfake vocali, quishing.

**AN-12 · Minacce non ancora coperte da una simulazione (P1).** Verificate come assenti tra le 12 scene: finto supporto tecnico con pop-up/telefonata (`tech support scam`), sextortion, truffa del CEO su chat aziendale (Teams/Slack/WhatsApp), investimenti/trading con finti consulenti (la guida esiste, la simulazione no), offerte di lavoro (idem), «falso operatore» luce/gas, truffe di affitti e biglietti, truffe verso anziani e minori. _Proposta_: priorità a supporto tecnico, investimento, lavoro e CEO fraud su chat (alto danno economico o psicologico).

**AN-13 · Contesto italiano da rafforzare (P2).** Tra le 12 simulazioni non c'è nessun caso su identità digitale, PagoPA, bollette, INPS/Agenzia delle Entrate o PEC (nei 78 scenari di Spot the Phish: da verificare). La guida `pec-and-legal-notices` esiste. _Proposta_: una simulazione «avviso ufficiale» con scena genuina (verificabile dal portale reale digitato a mano).

**AN-14 · Dopo l'errore manca il piano d'azione (P1).** La guida «Ho cliccato, e adesso?» esiste, ma gli esiti rischiosi delle simulazioni non la collegano e non offrono un «cosa faccio adesso» operativo (cambio password, avviso banca, blocco carta, segnalazione). _Proposta_: dopo un esito rischioso, una scheda «Cosa fare adesso» contestuale al canale (numeri e canali ufficiali generici, mai reali) e link alla guida.

**AN-15 · SOC e threat intelligence ridotti (P3).** Dopo la rimozione della postazione SOC restano `soc`, `siem`, `triage`, `playbook` nel glossario e `soc-correlation` nella Verifica: coerente come cultura generale, ma va dichiarato come «approfondimento» per non confondere il pubblico non tecnico.

## 5. Prospettiva UX/UI, design e accessibilità (UX Designer, UX Researcher, Visual/UI, Accessibility, Design System)

**AN-16 · Barra di scene ripetuta in ogni simulazione (P1).** `SimNav` mostra 13 link a ogni scena; dopo l'introduzione dell'hub è rumore, soprattutto su mobile. _Proposta_: sostituire con «← Tutte le simulazioni» e «Scena successiva →» in base al percorso.

**AN-17 · Struttura di Guida e Strumenti (P1).** La Guida elenca 28 schede ordinate per livello; per un principiante conta di più «per argomento» (telefono, chat, web, posta, denaro). «Strumenti» è una voce a sé con un solo strumento. _Proposta_: Guida organizzata per canale/tema con filtro livello; valutare di fondere Strumenti nella pagina d'ingresso («Analisi tecnica») e liberare una voce di menu.

**AN-18 · Persistono i laboratori come ibrido (P2).** Teoria `#study` e pratica `#labs` sono raggiungibili solo dalla Guida; il caso pratico resta nella forma «parametro → risultato». _Proposta_: chiudere PR-03 portando la competenza nelle modalità analista delle simulazioni e togliere il codice (1.012 righe di catalogo, chunk da 464 KB).

**AN-19 · Linguaggio dell'interfaccia (P2).** Termini come «Evidenze», «Ipotesi», «Triage», «Dominio» compaiono nelle simulazioni prima che il lettore li conosca; `TermHelp` aiuta ma è chiuso di default. _Proposta_: percorso «assistito» (default per i primi accessi) con termini espansi in linea, riducendo l'assistenza con la progressione (vincolo «ridurre gradualmente l'assistenza»).

**AN-20 · Realismo delle interfacce (P2).** Le scene sono pannelli semplici dentro una cornice: telefono e client di posta imitano la struttura, non ancora l'aspetto (notifiche, anteprime in elenco, barra del telefono). _Proposta_: elenco messaggi realistico per Posta, notifiche e schermata di blocco per SMS/chat.

**AN-21 · Accessibilità da validare con persone (P1, differita).** Axe, tastiera, contrasto, zoom 200% e forced-colors sono verificati automaticamente; la prova con lettore di schermo reale e con utenti anziani o con basso livello digitale non è stata fatta (già tracciata in `VALIDATION.md`). Nessuna dichiarazione di conformità WCAG è fondata finché non avviene.

## 6. Prospettiva di ingegneria e architettura (Principal Architect, Frontend, Software Quality, Performance, Supply Chain)

**AN-22 · Testi dell'interfaccia non centralizzati (P1).** 359 chiamate `x('it','en')` nei componenti delle simulazioni e 28 componenti con testo bilingue incorporato: la parità IT/EN non è verificabile per chiavi, contro la regola di AGENTS.md («centralizza i cataloghi i18n, evita stringhe hardcoded»). I dati di scena (`br*.ts`) usano già `bi()` con parità forzata dai tipi e dai test. _Proposta_: catalogo `i18n/sim.ts` con chiavi, test di parità, migrazione progressiva dai componenti più grandi.

**AN-23 · Componenti di simulazione ripetitivi (P2).** Le dodici simulazioni ripetono lo stesso schema (stato, riduttore, barra, quaderno, esito). `SimParts` copre le parti di interfaccia; il motore di stato è ancora copiato. _Proposta_: un «motore di scena» generico (viste, azioni, evidenze, decisioni) con definizione dichiarativa per ridurre codice e rischio di divergenza; richiede cautela per non appiattire le scene.

**AN-24 · Pagina e metadati disallineati (P1).** Titolo della pagina e manifest dicono «Phishing forensics & Spot the Phish» / «Phishing Forensics»: non riflettono il nuovo posizionamento. _Proposta_: titolo, descrizione, manifest e README allineati («riconoscere truffe e minacce digitali»).

**AN-25 · Documentazione interna datata (P2).** `LEARNING_MODEL.md`, `DESIGN_SYSTEM.md`, `AUDIT_UI_UX.md` e `SCENARIO_STANDARD.md` descrivono ancora «Laboratori» e SOC come sezioni. _Proposta_: aggiornare allo stato reale; `AUDIT_UI_UX` marcare come storici i punti SOC.

**AN-26 · Peso e caricamento (P3).** Il chunk dei laboratori (464 KB) e il worker del parser (564 KB) pesano; il primo si elimina con AN-18, il secondo è necessario per l'Analizzatore e già caricato a richiesta. Lighthouse è verde sulla pagina principale; il resto è da verificare sulle pagine di simulazione.

**AN-27 · Test su più browser lenti e fragili (P2).** La suite Firefox/WebKit va in timeout sotto carico per le navigazioni a solo hash (`page.reload()` già noto). _Proposta_: eseguirla con meno processi in parallelo e con un helper di navigazione stabile; non è un difetto dell'app, ma limita la fiducia nella compatibilità.

## 7. Prospettiva di qualità, lingue e documentazione (QA Lead, Content QA, Italian/English Language, Terminology, Technical Writer)

**AN-28 · Nessuna revisione umana dei testi (P0 per il rilascio, differita).** Tutti i testi IT/EN delle 12 simulazioni, delle guide e del glossario sono scritti e rivisti da un'AI. Servono revisione madrelingua italiana e inglese e un controllo del contenuto da parte di un esperto di sicurezza prima di dichiarare i contenuti pronti per un pubblico ampio. Non è stata fatta alcuna revisione umana.

**AN-29 · Guide brevi per una «guida approfondita» (P1).** In media ~280 parole di sezioni per guida e solo 4 guide avanzate: sufficiente come introduzione, ma sotto la profondità richiesta dal vincolo «guida approfondita, strutturata per livelli». _Proposta_: arricchire le guide base con esempi quotidiani, le avanzate con casi lavorati (intestazioni, DMARC non allineato, allegati) e aggiungere almeno altre 3–4 guide avanzate (BEC con thread hijacking, analisi di un allegato, ricostruzione di una timeline).

**AN-30 · Termini non spiegati nelle scene (P2).** `TermHelp` mostra 2–3 termini per scena; il glossario ha 70 voci. _Proposta_: segnalare nel testo delle scene i termini con una sottolineatura leggera cliccabile (tooltip accessibile) per ridurre il salto verso il glossario.

**AN-31 · Contenuti con possibile eccesso di risposta «giusta» riconoscibile (P2, da verificare).** Le decisioni sono già bilanciate per lunghezza e dettaglio (AF-06), ma non c'è un controllo automatico che rilevi uno squilibrio di lunghezza fra le opzioni. _Proposta_: test statistico di lunghezza delle alternative nelle scene e negli esercizi.

## 8. Ordine di esecuzione consigliato

1. **AN-05** (variante iniziale casuale con registrazione) e **AN-01** (porta d'ingresso): cambiano ciò che il prodotto misura e a chi si rivolge. Piccoli, alto impatto.
2. **AN-16** (barra scene) e **AN-24** (metadati): chiusure rapide.
3. **AN-14** («Cosa fare adesso» dopo un errore) e **AN-12** (nuove simulazioni: supporto tecnico, investimento, lavoro, CEO fraud su chat).
4. **AN-08** (mappa competenze) con **AN-07** (ribilanciamento della Verifica) e **AN-09/10** (ripasso e analisi degli errori).
5. **AN-18/PR-03** (chiusura laboratori), **AN-17** (struttura Guida), **AN-22** (centralizzazione i18n).
6. **AN-02/03/04** (percorsi per ruolo, pagina formatori, materiale stampabile), **AN-29** (guide).
7. Differite: **AN-21**, **AN-28** (persone), **AN-27** (compatibilità), **AN-26** (peso).

## 9. Cosa NON cambiare

- La regola «nessun dato personale, nessun invio»: è un punto di forza e non va indebolita per misurare l'apprendimento; ogni analisi resta locale.
- Il principio «nessun verdetto assoluto»: l'assenza di indicatori non prova la sicurezza.
- Le scene gemelle genuine e la calibrazione della confidenza: sono il tratto più distintivo del prodotto.
- Il kit di design `src/ds/*` e `public/ds-theme-init.js`: non si toccano.

---

# Seconda valutazione — l'app serve davvero a chi parte da zero? (2026-12-10)

Prospettive attivate: Training Lead, Instructional Designer, Coach/Mentore, Divulgatore, Assessment Specialist, Scenario/Simulation Designer, UX Designer, UX Researcher, UI/Visual, Accessibility, UX Writer, Terminology. Metodo: schermate reali a 390 px (Panoramica, hub, scena, Guida, Glossario) più lettura di contenuti e dati; è una valutazione del team come prospettive, non una revisione umana (AN-28 resta aperta). Obiettivi di prodotto valutati: (A) sensibilizzare chi non sa nulla; (B) strumento di studio per principianti che entrano nel mondo cyber.

## Verdetto

L'impianto è **ben pensato**: scene su canali reali, gemelle genuine, nessun verdetto assoluto, privacy locale, guida per livelli, percorsi per ruolo. Non va riprogettato. Va però **riequilibrato su tre punti** dove oggi il prodotto parla la lingua di chi lo ha costruito e non quella di chi lo usa: l'ingresso, la voce delle simulazioni, il vocabolario.

## Cosa funziona (da non toccare)

- La struttura «situazione → decisione → conseguenza → cosa fare adesso» e la variante genuina: insegnano calibrazione, non paranoia.
- Le tre porte d'ingresso e i quattro percorsi: danno un ordine a un catalogo di 17 scene e 28 guide.
- Gli stati vuoti onesti («non ancora provato», nessun punteggio, nessuna certificazione).

## Difetti e proposte (nuovi rispetto alla prima analisi)

**V-01 · L'ingresso mostra un muro di stati vuoti (P0, corretto in questa tranche).** Sotto le tre porte la Panoramica elencava 17 righe «Non ancora provato», poi i suggerimenti, poi le competenze: i percorsi, cioè la guida più utile per un principiante, comparivano oltre i 2.300 px su mobile. _Correzione_: a primo accesso solo porte e percorsi; i pannelli di progresso compaiono dopo la prima scena o il primo esercizio.

**V-02 · Le simulazioni parlano in «linguaggio da progettista» (P0).** Il titolo porta il codice interno («… · BR-005»), l'introduzione apre con «Strumenti imitati: Chat con scheda contatto, rubrica…» e la scena inizia circa 700 px più in basso; la modalità si chiama «Analista». Chi non sa nulla vuole leggere prima «ti scrive tua madre da un numero nuovo: cosa fai?». _Proposta_: aprire con una frase di situazione, spostare «strumenti imitati» in un riquadro richiudibile (resta, per il principio delle simulazioni), togliere i codici BR dal titolo e dalle schede (tenerli solo come etichetta tecnica), rinominare «Analista» in «Guarda come un analista» con una riga di spiegazione.

**V-03 · Il glossario non è ancora una porta d'ingresso (P1, avviata).** Prima: 70 termini, molti tecnici (MTA-STS, TLS-RPT, BIMI) e quasi nessuna parola quotidiana. In questa tranche: +10 termini di base (URL, dominio, HTTPS e lucchetto, gestore di password, passkey, verifica in due passaggi, antivirus, cookie di sessione, spam, incidente di sicurezza), con il campo `level` che permette a una parola semplice di restare «Base» anche se la guida che la insegna è avanzata. Mancano ancora le parole che la gente incontra nelle notizie (trojan, spyware, keylogger, botnet, hacker, patch, firewall, VPN, backup, prestanome, sextortion, furto d'identità) perché **nessuna guida le insegna**: ogni termine del glossario deve puntare a una guida che lo spiega (test esistente), quindi vanno scritti insieme alle guide (AN-29). Mancano anche le parole del mestiere (log, alert, escalation, EDR, TTP, MITRE ATT&CK, CVE, zero-day, IDS/IPS, IAM, least privilege), tutte da dichiarare come approfondimento (AN-15).

**V-04 · Un termine «semplice» ma con definizione in due livelli (P1).** Ogni voce dovrebbe avere: (1) «in parole semplici» in una frase senza altri termini tecnici, (2) «per chi vuole approfondire» con il nome tecnico, (3) esempio quotidiano, (4) «non confonderlo con». Oggi molte voci mescolano i livelli nella stessa frase. _Proposta_: struttura a tre campi, con test che vieti sigle non espanse nella frase semplice.

**V-05 · Il principiante non sa «cosa gli manca» (P1).** Le competenze sono visibili solo dopo aver giocato. Manca un percorso a tappe esplicito per chi vuole studiare: livello 0 (riconoscere), 1 (verificare), 2 (leggere i segnali tecnici), 3 (indagare). I quattro percorsi per ruolo sono ordinati per persona, non per profondità, e «Parto dalla cybersecurity» è corto (5 scene, 5 guide). _Proposta_: tracciare il livello di ciascun percorso e chiudere il percorso con un esercizio di sintesi (un caso nuovo, mai visto, da risolvere con la propria traccia di evidenze).

**V-06 · Poca pratica di ragionamento scritto (P1).** Le scelte sono guidate; l'analista vero deve anche motivare. Manca un punto in cui l'utente scrive due righe di ipotesi e confidenza e le confronta con quelle di riferimento (solo locale, senza invio). Allinea il prodotto al principio permanente (ipotesi, evidenze, confidenza, verifica indipendente).

**V-07 · Mobile: la scena parte troppo in basso (P1).** Oltre all'introduzione lunga (V-02), l'ordine «intestazione → tre pulsanti di navigazione → termini utili → modalità → scena» spinge l'interazione sotto la piega. _Proposta_: scena subito dopo il titolo, navigazione tra scene in coda.

**V-08 · Il «cosa devo fare se è reale» è nascosto (P2).** «Cosa fare adesso» compare solo dopo un esito rischioso. Un principiante vuole un numero di pagina sempre raggiungibile («ho già cliccato / ho già pagato»). _Proposta_: collegamento fisso in Panoramica e nel menu della Guida a «Ho già cliccato: che fare» (la guida esiste).

## Cosa dice l'analisi sul «valore» del progetto

Il pubblico A (zero conoscenza) è servito bene dal contenuto ma male dall'ingresso e dal vocabolario (V-01…V-04, V-07): sono correzioni piccole e ad alto impatto. Il pubblico B (principianti che vogliono entrare nel campo) trova buone basi tecniche e un Analizzatore reale, ma gli manca una **progressione dichiarata** e pratica di ragionamento scritto (V-05, V-06). Non servono nuove piattaforme né nuove postazioni: servono meno parole da progettista, più parole quotidiane, e una scala visibile dal riconoscere all'indagare.

---

# Terza valutazione — qualità percepita, contenuto e forma (2026-12-11)

Metodo: build di `main` (`f2a1473`) servita in locale, schermate reali a 1280 e 390 px di Panoramica, Simulazioni (hub e scena), Spot the Phish, Guida, Glossario; lettura del codice e dei dati; conteggi misurati. Prospettive attivate (revisione AI, non umana): Product Lead, Training Lead, Instructional Designer, Assessment Specialist, Divulgatore, UX Designer, Visual/UI Designer, Art Director, Design System Specialist, Accessibility, UX Writer, Security Awareness, Security/Content QA, Project Supervisor.

## Verdetto

Il **contenuto** e la **struttura didattica** sono solidi e fuori dal comune (scene su canali reali con gemella genuina, nessun verdetto assoluto, privacy locale, 103 casi, 17 scene, 32 guide, 108 termini, bilinguismo con catalogo testato). La **presentazione è invece mediocre**, e la critica è fondata: l'app oggi sembra un documento ben fatto, non un prodotto. Mancano identità visiva, gerarchia, ritmo e un ingresso che porti una persona a zero conoscenza dentro una scena in meno di dieci secondi. Il lavoro svolto finora ha corretto molti difetti di dettaglio (AN-01…AN-37) ma non ha ancora affrontato il **livello prodotto**: come appare, come guida, come invoglia. Questo è il lavoro che resta da fare prima di qualsiasi «validazione finale».

## Cosa funziona (non toccare)

- Il modello «situazione → decisione → conseguenza → cosa fare adesso» e la scena gemella genuina.
- Il tono onesto: nessun punteggio assoluto, «cosa non puoi concludere», stati vuoti sinceri.
- Parità IT/EN verificata da test; privacy locale; accessibilità (axe) integrata nei test e2e.
- La ricchezza dei canali: SMS, chiamate, vocali, chat, social, marketplace, QR, email.

## Difetti rilevati (evidenze dalle schermate)

**N-01 · «Simulazioni» apre la porta sbagliata (P0).** La voce di menu porta a Spot the Phish (pannello di controllo con 4 modalità e 2 menu), non all'elenco delle 17 scene; l'elenco si raggiunge solo da un piccolo link «Tutte le simulazioni». Chi parte da zero atterra sullo strumento più denso e più «da addetti ai lavori». Spot the Phish compare poi nell'hub come «Altro allenamento», cioè all'ultimo posto.

**N-02 · Nessuna identità visiva (P0).** Tutte le pagine usano la stessa scheda bianca con bordo sottile: nessuna illustrazione, nessuna icona di canale (SMS, telefono, chat, email), nessun elemento che dica «qui si fa pratica». La Panoramica apre con un blocco di soccorso testuale e con un sottotitolo astratto («laboratorio di sensibilizzazione e analisi delle minacce digitali… dichiarare cosa non puoi concludere»), poco comprensibile per chi non conosce il tema. Le tre porte sono in griglia a due colonne con la terza orfana. Nessun «eroe» che mostri un esempio concreto di messaggio sospetto.

**N-03 · Il primo schermo di Spot the Phish è un cruscotto (P0).** Prima del caso compaiono: titolo, una pillola che sembra un pulsante ma non lo è («Simulazioni interattive: SMS, chiamate…»), «Come funziona?», quattro modalità, due menu a tendina e un testo che parla di «telemetria email» e «scorciatoie tasti». Il caso reale parte oltre la prima schermata a 390 px; il blocco «Esplora un’email com’è davvero» è più lungo del compito. È il contrario di «situazione prima».

**N-04 · L'hub delle scene è un elenco uniforme (P1).** 17 schede identiche con la stessa riga «Non ancora provata» ripetuta 17 volte: nessun punto di partenza consigliato, nessun tempo stimato, nessun segno di canale, nessuna gerarchia tra «inizia da qui» e «per dopo». La progressione (base → intermedio) è solo una parola in maiuscolo.

**N-05 · Pagine troppo lunghe e poco guidate (P1).** Guida: 12.400 px su mobile con 32 guide e un percorso consigliato fatto di link sottolineati dentro riquadri; Glossario: 34.000 px, con voci tutte identiche; Panoramica: 2.700 px. Mancano raggruppamento per canale/tema, anteprime e «continua da dove eri» (AN-17 ancora TODO).

**N-06 · Spot the Phish è, nel nucleo, un quiz a tre risposte (P1).** Per quanto incorniciato da webmail e telefono simulati, il gesto è «legittimo / phishing / verifica altrove»: la parte di ipotesi, confidenza e catena di conseguenze (richiesta dal principio permanente del progetto) è presente nelle 17 scene ma assente nei 103 casi. Rischio: il pubblico più numeroso si allena sul formato meno formativo.

**N-07 · Registro linguistico ancora tecnico in superficie (P1).** Termini come «telemetria», «evidenze», «indizi», «modalità cittadino e analista» compaiono nelle prime schermate; per chi parte da zero sono barriere. Il glossario spiega i termini, ma la prima schermata non dovrebbe averne bisogno. La revisione umana madrelingua (AN-28) non è avvenuta: tutti i testi sono prodotti e revisionati solo da prospettive AI.

**N-08 · Nessun riscontro da utenti reali (P0 di rischio).** Nessuna delle valutazioni (nemmeno questa) è un test con persone. Sappiamo che il codice funziona e che i testi sono coerenti; non sappiamo se una persona di 60 anni capisca la prima schermata. AN-21 e AN-28 restano bloccate perché servono persone.

**N-09 · Lacune di contenuto già note (P2).** Avvisi ufficiali italiani (SPID/CIE, PagoPA, PEC, Agenzia Entrate) in forma di scena (AN-13); canale vocale e QR dedicati nel drill; percorso per anziani; conseguenze a catena nel drill; SOC/SIEM presentati come approfondimento (AN-15).

## Piano di correzione proposto (attività AN-38…AN-45)

Ordinato per impatto sull'obiettivo «chiunque, da zero, capisce subito e vuole continuare». Il design system canonico (`src/ds/*`) non si modifica: l'identità visiva si costruisce con componenti e illustrazioni di prodotto sopra i token esistenti.

1. **AN-38** — «Simulazioni» apre l'hub; Spot the Phish diventa una scheda in evidenza, con la modalità semplice come predefinita.
2. **AN-39** — Panoramica a «eroe»: una frase semplice di scopo, un messaggio sospetto di esempio cliccabile come primo contatto, tre porte con icona; soccorso spostato in fascia secondaria.
3. **AN-40** — Hub delle scene a cartelle visive: icona di canale, durata, difficoltà, «Inizia da qui» sulle 3 scene di ingresso, stato di avanzamento sintetico invece di 17 righe uguali.
4. **AN-41** — Spot the Phish: primo schermo «caso prima»; impostazioni raccolte in un pannello a scomparsa; modalità e filtri dopo il primo caso; pillola resa non-pulsante.
5. **AN-42** — Passata linguistica di superficie: sostituire il gergo nelle prime schermate (telemetria, evidenze, indizi, cittadino/analista) con parole comuni e portare il gergo a un solo livello di approfondimento.
6. **AN-43** — Ipotesi e confidenza anche nel drill: dopo la risposta, un passo breve «quanto sei sicuro e perché» con confronto, e una riga di conseguenze per ciascuna scelta.
7. **AN-44** — Guida e Glossario a scorrimento guidato: raggruppamento per canale/tema (AN-17), anteprime, «riprendi da qui», glossario con «in parole semplici» in evidenza e dettaglio tecnico a richiesta.
8. **AN-45** — Protocollo di prova con persone reali (5 profili) pronto da usare: script, compiti, criteri; resta BLOCKED l'esecuzione, ma è l'unico modo per smettere di giudicare da dentro.

## Rischi e limiti dichiarati

- Questa valutazione è una prospettiva AI su schermate e codice: **non** sostituisce test di usabilità, revisione madrelingua, né verifica con screen reader.
- Il lavoro di forma richiede nuove risorse visive (illustrazioni, icone): saranno sintetiche e coerenti con i token, senza marchi reali.
- Un rifacimento visivo tocca molte schermate: le soglie di peso (≤240/≤340 KiB gzip), l'accessibilità e la parità IT/EN restano criteri di chiusura di ogni tranche.
