# Audit formativo

Matrice di audit prevista dal vincolo «sensibilizzazione e riconoscimento delle minacce digitali» in [AGENTS.md](../AGENTS.md). Va applicata a ogni famiglia di contenuti, strumenti, laboratori e simulazioni; difetti, correzioni, test ed evidenze vanno registrati in [ROADMAP.md](ROADMAP.md). Competenze di riferimento: [COMPETENZE.md](COMPETENZE.md). Principio di fondo: formare un analista che ragiona e decide, non un utente che risolve quiz.

## Criteri (C1–C9)

| ID  | Criterio                 | Domanda di verifica                                                                                       |
| --- | ------------------------ | --------------------------------------------------------------------------------------------------------- |
| C1  | Comprensibilità          | Un utente non tecnico capisce cosa fare e perché, senza gergo non spiegato?                               |
| C2  | Realismo                 | Riproduce strumenti e flusso reali (telefono, chat, posta, social, browser, chiamate, portali)?           |
| C3  | Interattività            | L'utente esplora, ispeziona, decide e vede conseguenze simulate? Nessuna decorazione.                     |
| C4  | Correttezza tecnica      | Fatti verificabili; nessun verdetto assoluto; l'assenza di segnali non prova sicurezza.                   |
| C5  | Progressione             | Dal quotidiano all'analisi tecnica, con assistenza decrescente e casi ambigui.                            |
| C6  | Distrattori              | Plausibili, senza indizi per lunghezza/dettaglio; casi legittimi, fraudolenti, ambigui, non verificabili. |
| C7  | Feedback                 | Ogni alternativa e ogni conseguenza spiegata; distinzione fatti/supposizioni.                             |
| C8  | Accessibilità            | WCAG 2.2 AA, tastiera, contrasto, responsive, tema chiaro/scuro.                                          |
| C9  | Parità IT/EN e sicurezza | Chiavi e qualità equivalenti; dati sintetici, link inerti, nessuna rete, nessun invio reale.              |

Esiti per cella: **OK** (verificato con evidenza), **PARZ** (parziale), **DA FARE** (non verificato), **N/A**.

## Matrice (stato al 2026-12-07, da riesaminare a ogni sessione)

L'esito OK indica soltanto ciò che ha un test o un controllo visivo registrato; le revisioni umane (tecnico-didattiche e linguistiche) non sono state svolte, quindi C1, C6 e C9 (qualità linguistica) restano al massimo PARZ.

| Famiglia                   | C1   | C2   | C3   | C4   | C5   | C6   | C7   | C8   | C9   | Note / difetti aperti                                                                                                                                                                                        |
| -------------------------- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Analizzatore email         | PARZ | OK   | OK   | PARZ | PARZ | N/A  | PARZ | PARZ | PARZ | Tema scuro e matrice viewport da completare                                                                                                                                                                  |
| Guida e glossario          | PARZ | N/A  | PARZ | PARZ | PARZ | N/A  | N/A  | PARZ | PARZ | 28 guide con livello base/intermedio/avanzato; glossario a 66 termini con livello, «da non confondere», voci correlate e collegamento dalle simulazioni; manca revisione umana                               |
| Verifica (quiz)            | PARZ | PARZ | PARZ | PARZ | PARZ | PARZ | PARZ | PARZ | PARZ | C6: lunghezza e posizione bilanciate e protette da test (AF-01); restano solo 3 opzioni per esercizio, nessun esercizio «legittimo da non segnalare» né a risposta multipla, revisione umana dei distrattori |
| Laboratori (6)             | PARZ | PARZ | OK   | PARZ | PARZ | N/A  | PARZ | OK   | PARZ | axe 390/1280 chiaro/scuro su `labs.spec.ts`                                                                                                                                                                  |
| BR-001 telefono/SMS        | PARZ | OK   | OK   | PARZ | PARZ | N/A  | OK   | PARZ | PARZ | Mancano WhatsApp/Telegram/Messenger                                                                                                                                                                          |
| BR-002 vishing             | PARZ | OK   | OK   | PARZ | PARZ | N/A  | OK   | PARZ | PARZ |                                                                                                                                                                                                              |
| BR-003 browser/portale     | PARZ | OK   | OK   | PARZ | PARZ | N/A  | OK   | PARZ | PARZ | Mancano QR (quishing), pop-up assistenza, Wi-Fi                                                                                                                                                              |
| BR-004 marketplace         | PARZ | OK   | OK   | PARZ | PARZ | N/A  | OK   | PARZ | PARZ | Manca romance                                                                                                                                                                                                |
| BR-005 chat «nuovo numero» | PARZ | OK   | OK   | PARZ | PARZ | N/A  | OK   | PARZ | PARZ | App inventata (non WhatsApp/Telegram/Messenger con i loro marchi); manca gruppo/voce                                                                                                                         |
| BR-006 QR su parcometro    | PARZ | OK   | OK   | PARZ | PARZ | N/A  | OK   | PARZ | PARZ | Quishing in contesto fisico; manca QR nelle email                                                                                                                                                            |
| Workspace SOC              | PARZ | OK   | OK   | PARZ | PARZ | N/A  | OK   | PARZ | PARZ | Livello avanzato                                                                                                                                                                                             |

## Difetti e azioni aperte

1. **AF-01 (PARTIAL, 2026-12-07)** Audit dei distrattori e della lunghezza delle opzioni in Verifica (C6). Fatto: misurato il difetto (risposta corretta più lunga in 16/16 esercizi, posizioni 3/8/5), riscritte le 16 opzioni con distrattori plausibili e lunghezza simile, posizioni 6/5/5, risposta più lunga 6/16, test `catalog.test.ts` come guardia. Aggiunti 6 esercizi (22 in totale) su comunicazioni legittime, ambigue e non verificabili: avviso di corriere coerente con un ordine reale, avviso IT confermato dalla intranet, newsletter con fornitore di invio, nuovo numero WhatsApp di un collega, codice OTP non richiesto, fattura attesa con macro. Il test `catalog.test.ts` verifica anche che la risposta indicata coincida con la spiegazione «Corretto». Residuo: più di 3 alternative, più casi legittimi nei livelli avanzati, revisione umana.
2. **AF-02 (PARTIAL, 2026-12-07)** Canali familiari e scenari (C2, C5). Fatto: BR-005 (chat, impersonificazione) e BR-006 (quishing). Residuo: romance/investimento in chat lunga, gruppi, note vocali, falsa assistenza via social, QR in email; revisione umana.
3. **AF-03 (PARTIAL, 2026-12-07)** Guida per livelli e glossario esteso (C1, C5). Verificato che le 28 guide hanno già un livello; il glossario è passato da 22 a 66 termini (minacce quotidiane, inganno, autenticazione, danni, strumenti SOC), con filtro per livello (derivato dalla guida), 16 voci con «da non confondere», voci correlate, acronimi espansi e link contestuali dai risultati delle sei simulazioni. Residuo: revisione terminologica umana IT/EN, tooltip contestuali nelle simulazioni (oggi solo link a fine esito), percorso guida esplicito per livello nell'indice, test con utenti non tecnici.
4. **AF-04** Revisione umana tecnico-didattica e linguistica IT/EN; tema scuro e Firefox/WebKit delle simulazioni (C8, C9).
5. **AF-05 (PARTIAL, 2026-12-07)** Metrica di successo: autonomia e riconoscimento, non punteggi (C5, C7). Fatto: la Panoramica mostra «Il tuo riconoscimento autonomo» (nessun punteggio): per ognuna delle 6 simulazioni se il rischio è stato riconosciuto da soli al primo tentativo, dopo N tentativi o non ancora; per la Verifica quante risposte erano corrette al primo tentativo, prima del feedback. Dati locali minimi (id, esito, tentativi, giorno), azzerabili. Residuo: la metrica misura il comportamento nelle simulazioni, non il trasferimento fuori piattaforma (non misurabile qui); SOC e laboratori non ancora tracciati; scenari ripetibili con varianti per evitare la memorizzazione; nessuna validazione con utenti.
