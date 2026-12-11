# Modello delle minacce di BiteRadar

Stato: prima versione, scritta il 2026-12-11 dalla prospettiva Security Architect / AppSec (analisi assistita da AI, non un audit indipendente né un penetration test). Ogni affermazione sotto è riferita a un punto del codice o della configurazione; ciò che non è stato verificato è dichiarato tale. Si affianca a [SECURITY.md](../SECURITY.md).

## Cosa si protegge

1. **Il dispositivo dell'utente** quando apre un messaggio ostile (anche solo sintetico) nello strumento di analisi.
2. **La riservatezza dei messaggi analizzati**: nessun contenuto di email lascia il browser.
3. **L'onestà dei risultati**: uno strumento di formazione che dà un falso senso di sicurezza è un danno.

## Perimetro e confini di fiducia

- Applicazione interamente lato client (React/Vite), nessun backend né account. Fonte: assenza di endpoint propri; `connect-src` in `vercel.json` ammette solo `'self'` e `https://cloudflare-dns.com/dns-query`.
- **Messaggio caricato (`.eml`, `.msg`, testo)** = input ostile. Va trattato come tale in ogni punto.
- **Contenuti del prodotto** (scenari, guide, glossario) = dati statici nel repository, tutti sintetici.
- **Preferenze e progressi** = `localStorage` del browser (chiave `biteradar.preferences`); non contengono il contenuto delle email.

## Minacce e controlli

| #   | Minaccia                                                             | Controllo osservato                                                                                                                                                                                                                                 | Limite o verifica mancante                                                                                                           |
| --- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| T1  | HTML ostile del messaggio esegue script o carica risorse             | Corpo mostrato in `<iframe sandbox="">` (senza permessi) in `Results.tsx`; CSP `script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'` in `vercel.json`                                                                                  | Test di regressione XSS mirati e fuzzing del rendering non ancora eseguiti (voce da aprire)                                          |
| T2  | File troppo grande o malformato esaurisce memoria / blocca la pagina | Parser in Web Worker; limite `MAX_BYTES = 5 MiB` in `src/worker/parse.ts`                                                                                                                                                                           | Nessun fuzzing di MIME/MSG; limiti sugli allegati annidati da verificare                                                             |
| T3  | Fuga di dati verso terzi                                             | Nessun upload; l'unica richiesta di rete è la ricerca DNS-over-HTTPS avviata dall'utente (`src/lib/dns.ts`: solo dominio validato, `credentials: 'omit'`, `referrerPolicy: 'no-referrer'`, niente reindirizzamenti); `Referrer-Policy: no-referrer` | La ricerca DoH rivela a Cloudflare il dominio interrogato: è dichiarato come eccezione opt-in; l'interfaccia deve continuare a dirlo |
| T4  | I report esportati contengono dati personali                         | Redazione di destinatari, IPv4 privati, parametri URL e alcune credenziali negli URL; anteprima manuale                                                                                                                                             | Copertura incompleta (IPv6, token nei percorsi, nomi di allegati, identificativi personali): voce AN-54                              |
| T5  | Contenuto stantio o manomesso nella cache offline                    | Service worker registrato solo in produzione (`src/main.tsx`)                                                                                                                                                                                       | Controllo degli aggiornamenti della cache e dell'integrità non verificato in questa sessione                                         |
| T6  | Compromissione della supply chain (dipendenze, CI)                   | Lockfile, CI con controlli (`verify.yml`); `npm audit` registrato nella roadmap storica                                                                                                                                                             | Azioni GitHub non fissate a SHA; nessun SBOM; scansione continua assente (voce AN-46/AN-55)                                          |
| T7  | Clickjacking / incorporamento                                        | `X-Frame-Options: DENY`, `frame-ancestors 'none'`                                                                                                                                                                                                   | —                                                                                                                                    |
| T8  | Esiti ingannevoli (falso senso di sicurezza)                         | Nessun verdetto «sicuro»; «nessun segnale» ≠ sicuro; esito `insufficient-data`                                                                                                                                                                      | Rivedere il vocabolario del modello di fiducia («osservato», «dichiarato», «verificato»): voce di audit esterno da valutare          |
| T9  | Persistenza non voluta dei contenuti                                 | I contenuti analizzati non si salvano; cancellazione esplicita nella pagina                                                                                                                                                                         | Indicatore visibile di «analisi aperta» e cancellazione rapida non ancora presenti (AN-54)                                           |
| T10 | Uso improprio dei contenuti formativi                                | Dati sintetici, link inerti (`.example`, `[.]`), nessun invio reale                                                                                                                                                                                 | —                                                                                                                                    |

## Fuori perimetro

Sicurezza del dispositivo o del browser dell'utente; attaccanti con accesso al `localStorage` del profilo; infrastruttura di hosting oltre alle intestazioni definite in `vercel.json`.

## Come si aggiorna

A ogni nuova funzione con superficie di input o di rete: aggiungere la riga, indicare controllo e prova. Una riga senza prova resta «da verificare».
