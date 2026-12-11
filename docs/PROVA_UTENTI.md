# Protocollo di prova con persone reali (AN-45)

**Stato: pronto all'uso, non eseguito.** Nessuna delle valutazioni del progetto (comprese le analisi «multidisciplinari») è un test con persone: sono prospettive AI su codice e schermate. Questo documento serve a sostituire il giudizio «da dentro» con evidenze. Gli esiti reali vanno registrati in [ROADMAP.md](ROADMAP.md) (AN-21, AN-28, AN-45) solo dopo che le sessioni sono avvenute.

## Obiettivo

Verificare che chi parte da zero (A) capisca subito a che cosa serve l'app, completi una scena e sappia dire che cosa farebbe davanti a un messaggio sospetto, e che chi vuole entrare nel mondo cyber (B) trovi un percorso di studio.

## Partecipanti (5 profili, 1 persona ciascuno come minimo)

| #   | Profilo                                                      | Perché                                                  |
| --- | ------------------------------------------------------------ | ------------------------------------------------------- |
| P1  | Over 60, usa smartphone e WhatsApp, nessuna formazione IT    | Pubblico più esposto; prova di leggibilità e linguaggio |
| P2  | Genitore o lavoratore d'ufficio, uso quotidiano di email/app | Pubblico A tipico                                       |
| P3  | Studente o adolescente                                       | Linguaggio, ritmo, motivazione                          |
| P4  | Persona con screen reader o forte ingrandimento              | Accessibilità reale (chiude AN-21)                      |
| P5  | Principiante che vuole entrare in cybersecurity              | Pubblico B: guida, glossario, percorso di studio        |

Consenso informato e nessun dato personale raccolto: si annotano solo età approssimativa, dispositivo e osservazioni. Nessuna registrazione senza consenso scritto.

## Sessione (circa 25 minuti, persona sola davanti all'app, osservatore in silenzio)

L'osservatore non spiega e non suggerisce: annota dove la persona si ferma, rilegge o sbaglia.

1. **Primi 10 secondi** (schermata Panoramica, senza cliccare): «Che cosa pensi che sia questo sito? A chi serve?» Annotare la risposta parola per parola.
2. **Compito 1:** «Prova a capire se un messaggio può essere una truffa.» Osservare quale porta sceglie e dopo quanto tempo.
3. **Compito 2:** completare una scena dell'hub (`Inizia da qui`). Annotare esitazioni, parole non capite, punti in cui cerca aiuto.
4. **Compito 3:** tre casi di Spot the Phish. Alla fine: «Che cosa guardi prima di fidarti di un messaggio?»
5. **Compito 4 (solo P5):** trovare in Guida e Glossario il significato di «SPF» e dire che cosa non dimostra.
6. **Domande finali:** che cosa è stato più utile, che cosa più confuso, che cosa useresti in vita reale, che cosa toglieresti.

## Che cosa si misura

| Misura                                                  | Soglia di successo               |
| ------------------------------------------------------- | -------------------------------- |
| Descrive lo scopo dell'app entro 10 secondi senza gergo | almeno 4 su 5                    |
| Completa la prima scena senza aiuto                     | almeno 4 su 5                    |
| Parole non capite nelle prime schermate (conteggio)     | media ≤ 2 per persona            |
| Dopo i 3 casi, cita almeno due controlli concreti       | almeno 4 su 5                    |
| Non esprime certezza dove il caso era ambiguo           | osservato, non sogliato          |
| P4 completa una scena con solo tastiera e screen reader | sì/no, con elenco degli ostacoli |

## Come si registrano gli esiti

- Una riga per sessione: profilo, dispositivo, esito per misura, tre citazioni, difetti trovati con gravità (P0–P3).
- Ogni difetto diventa un'attività in ROADMAP con criterio di chiusura; nessuna correzione «a sentimento».
- Non attribuire ai risultati più valore di quanto valgano: 5 persone individuano problemi di usabilità, non misurano l'efficacia formativa a lungo termine.

## Limiti

La revisione madrelingua dei testi (AN-28) è un'attività distinta: una persona competente in italiano e una in inglese leggono le schermate nel contesto d'uso reale e segnalano calchi, registro e ambiguità.
