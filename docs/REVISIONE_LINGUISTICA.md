# Revisione linguistica IT/EN (AN-28)

Condotta il 2026-12-11 applicando le prospettive del team previste da [COMPETENZE.md](COMPETENZE.md): **Italian Language Specialist, English Language Specialist, Linguistic QA Specialist, Terminology Specialist, UX Writer, Divulgatore e Technical Editor**. È una revisione del team **applicata come prospettiva professionale (AI)**: non è una revisione di persone reali e non va presentata come tale. Una lettura umana madrelingua resta utile ma non è più un blocco del lavoro: è un controllo aggiuntivo (vedi «Limiti»).

## Metodo

1. **Estrazione**: 3.689 coppie IT/EN (2.946 uniche) da cataloghi UI, simulazioni, scenari, caso per caso, guide, glossario, percorsi, tabelle di verifica.
2. **Audit meccanico** su tutte le coppie: apostrofi e virgolette, spazi, «e-mail» vs «email», forma «tu» vs «Lei», anglicismi e calchi, testi non tradotti, ortografia inglese britannica vs americana, spazio dopo la punteggiatura, frasi troppo lunghe.
3. **Audit terminologico**: frequenze di «link / collegamento / URL / indirizzo», «truffa / frode / inganno», «verifica fuori banda / canale separato», «segnala», «scam / fraud / out-of-band».
4. **Lettura contestuale a campione** (14 coppie casuali non scritte nella sessione, più tutte le schermate di ingresso e i 25 nuovi casi chat), controllando fedeltà di significato, registro, naturalezza.

## Esiti e correzioni

| Difetto                                                                                                                                 | Dove                                                                                    | Correzione                                                                                                                                                                |
| --------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ortografia inglese mista (74 forme britanniche, 11 americane: organizer, organizational, organization, recognizes)                      | scenari, glossario, guide                                                               | convenzione **inglese britannico**; 11 forme normalizzate; guardia di test                                                                                                |
| Calco «verifica fuori banda» (out-of-band) nelle etichette per il pubblico (azione di Spot the Phish, competenze, spiegazioni dei casi) | `it.ts`, `onboarding.ts`, `skills.ts`, scenari, `br005`                                 | «verifica con un canale separato», parallelo all’inglese già esistente «separate channel»; il termine tecnico resta nel glossario e nelle guide avanzate, dove è spiegato |
| «collegamento» e «link» alternati nelle schermate per tutti                                                                             | Panoramica, percorsi, competenze, guida sui QR                                          | in interfaccia si usa **«link»**; «collegamento» resta solo nel senso di connessione                                                                                      |
| Titolo italiano errato di un caso nuovo («ricerca personale da un’agenzia» per «recruiter»)                                             | `chatRows.ts`                                                                           | «Telegram: un recruiter di un’agenzia»                                                                                                                                    |
| 13 frasi di oltre 230 caratteri nelle guide **di base** (fino a 314)                                                                    | guide: phishing, SMS e voce, consegne e banche, social engineering, violazioni, malware | spezzate in frasi brevi, stesso contenuto; test: nessuna frase > 235 caratteri nelle guide di base                                                                        |
| Gergo da analista nelle prime schermate («telemetria», «evidenze», «scorciatoie tasti», «cittadino/analista»)                           | game, taccuini, Panoramica                                                              | sostituito (AN-42); test `plainLanguage.test.ts`                                                                                                                          |

Non sono stati trovati: apostrofi dritti, «e-mail», spazi doppi, testi italiani identici all’inglese, mescolanza tu/Lei (la forma «Lei» compare solo nel testo volutamente burocratico di un’email falsa), refusi evidenti nelle letture a campione.

## Convenzioni fissate (applicate da `src/i18n/languageStyle.test.ts`)

- **Italiano**: forma «tu»; apostrofo tipografico (’) e virgolette «…»; «email» (mai «e-mail»); in interfaccia «link»; «verifica con un canale separato» nel testo per il pubblico, «verifica fuori banda» solo nel glossario e nelle guide avanzate; «truffa» come parola base (frode, raggiro e inganno per sfumature).
- **Inglese**: ortografia britannica (organisation, recognise); «scam» per il linguaggio comune, «fraud» per il registro tecnico; «out-of-band» solo nelle guide avanzate e nel glossario.
- **Leggibilità**: nelle guide di base nessuna frase oltre 235 caratteri; elenchi lunghi spezzati in frasi.

## Limiti dichiarati

- Revisione AI del team: non sostituisce la lettura di una persona madrelingua, utile soprattutto per il registro dei testi più lunghi (guide intermedie e avanzate, dove restano frasi lunghe per scelta tecnica).
- L’audit meccanico non coglie le sfumature di significato; la lettura contestuale è a campione, non integrale.
- Nessuna certificazione o approvazione umana è attribuita a questi testi.
