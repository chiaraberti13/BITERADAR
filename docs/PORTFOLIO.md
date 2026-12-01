<p align="center"><a href="#-english">🇬🇧 English</a> · <a href="#-italiano">🇮🇹 Italiano</a></p>

# Project card — BiteRadar

A one-page summary of BiteRadar for a CV, a portfolio or a technical interview. Every figure below is reproducible from this repository; metrics not re-measured in this document are linked to their validation record.

![BiteRadar analyzer](../assets/analyzer.png)

## 🇬🇧 English

### In one line

A deterministic, fully client-side email-forensics assistant and "Spot the Phish" learning game — bilingual (IT/EN), with no upload and no backend.

### Problem

Non-experts cannot easily tell a legitimate email from a convincing phishing attempt, and most online checkers require uploading the message (a privacy risk) or return an over-confident "safe / unsafe" verdict. Email authentication (SPF, DKIM, DMARC) is powerful but hard to read correctly.

### Solution

BiteRadar parses an `.eml`, `.msg` or raw-header message entirely in the browser and shows the evidence, each clue paired with what it means and what it cannot prove. It identifies the trust boundary (only the authentication the trusted receiver added is treated as verified, per RFC 8601/8617), classifies the result into four honest outcomes, and — by design — never shows a green "safe" light. A progressive learning hub and a scenario game turn the tool into a training resource.

### What it demonstrates (evidenced by the codebase)

- **Email-authentication forensics** — trust-boundary model and a deterministic, versioned rule engine over SPF/DKIM/DMARC alignment, display-name impersonation, look-alike (IDN) domains, link/label mismatch, bare-IP links and attachment metadata (`src/lib`, `src/rules`).
- **Secure handling of hostile content** — parsing isolated in a resource-bounded Web Worker; HTML rendered in a sandboxed `<iframe>` with its own strict CSP and sanitised with DOMPurify (`src/worker`, `src/components/Results.tsx`).
- **Privacy by design** — no backend, no upload, no telemetry; the only opt-in network request (DNS-over-HTTPS) is disclosed and enforced by the app CSP.
- **Accessibility** — keyboard navigation, live regions and WCAG 2.2 AA checks (axe) across breakpoints.
- **Internationalisation** — type-checked IT/EN catalogs with enforced key parity, plus bilingual domain content and generated static learning pages.
- **Engineering practice** — TypeScript, React 19, Vite, Tailwind; unit (Vitest) and end-to-end (Playwright) tests, an offline/PWA build and a Thunderbird extension package.

### Verified results

Reproduced in this repository with `npm ci` on Node 22+:

| Check                 | Command            | Result                                                   |
| --------------------- | ------------------ | -------------------------------------------------------- |
| Unit tests            | `npm test`         | 53 passing                                               |
| End-to-end (Chromium) | `npm run test:e2e` | 22 passing                                               |
| Dependency audit      | `npm audit`        | 0 vulnerabilities                                        |
| Accessibility         | axe WCAG 2.2 AA    | 0 violations on analyzer, results, guide and learn pages |
| Types / lint / format | `npm run verify`   | clean                                                    |

Performance and automated-accessibility scores (Lighthouse 97/100 and 100/100) and the mobile cold-start benchmark are recorded in [VALIDATION.md](VALIDATION.md); they are not re-measured here.

### Tech stack

TypeScript · React 19 · Vite · Tailwind CSS · Zustand (in-memory) · postal-mime · DOMPurify · Web Worker + sandboxed iframe · Vitest · Playwright · Vercel (static SPA).

### Links

- Repository: https://github.com/chiaraberti13/BITERADAR
- Live demo (published): https://biteradar-h8xa.vercel.app/
- READMEs: [English](../README.md) · [Italiano](../README.it.md)

### Ready-to-paste CV line

> **BiteRadar** — Designed and built a deterministic, 100% client-side email-forensics assistant and anti-phishing learning game (TypeScript, React, Web Worker isolation, DOMPurify, bilingual IT/EN, WCAG 2.2 AA, Vitest + Playwright). No backend: the message never leaves the browser.

---

## 🇮🇹 Italiano

### In una riga

Un assistente di analisi forense delle email, deterministico e interamente lato client, con gioco didattico "Spot the Phish" — bilingue (IT/EN), senza upload e senza backend.

### Problema

Chi non è esperto fatica a distinguere un'email legittima da un tentativo di phishing ben fatto; molti strumenti online richiedono di caricare il messaggio (rischio privacy) o restituiscono un verdetto "sicuro / non sicuro" troppo netto. L'autenticazione delle email (SPF, DKIM, DMARC) è potente ma difficile da leggere correttamente.

### Soluzione

BiteRadar analizza un messaggio `.eml`, `.msg` o header grezzi interamente nel browser e mostra le evidenze, ogni indizio accompagnato da cosa significa e cosa non dimostra. Individua il confine di fiducia (è considerata verificata solo l'autenticazione aggiunta dal ricevente attendibile, secondo RFC 8601/8617), classifica l'esito in quattro categorie oneste e, per scelta, non mostra mai un semaforo verde. Un hub didattico a livelli e un gioco a scenari trasformano lo strumento in una risorsa formativa.

### Cosa dimostra (con evidenza nel codice)

- **Analisi forense dell'autenticazione email** — modello di confine di fiducia e motore di regole deterministico e versionato su allineamento SPF/DKIM/DMARC, impersonazione nel nome visualizzato, domini simili (IDN), discordanza link/etichetta, link verso IP e metadati degli allegati (`src/lib`, `src/rules`).
- **Gestione sicura di contenuti ostili** — analisi isolata in un Web Worker con limiti di risorse; HTML reso in un `<iframe>` sandbox con CSP propria e sanificato con DOMPurify (`src/worker`, `src/components/Results.tsx`).
- **Privacy by design** — nessun backend, nessun upload, nessuna telemetria; l'unica richiesta di rete facoltativa (DNS-over-HTTPS) è dichiarata e imposta dalla CSP dell'app.
- **Accessibilità** — navigazione da tastiera, regioni live e verifiche WCAG 2.2 AA (axe) ai vari breakpoint.
- **Internazionalizzazione** — cataloghi IT/EN tipizzati con parità delle chiavi garantita, contenuti di dominio bilingui e pagine formative statiche generate.
- **Pratica ingegneristica** — TypeScript, React 19, Vite, Tailwind; test unitari (Vitest) ed end-to-end (Playwright), build offline/PWA ed estensione Thunderbird.

### Risultati verificati

Riproducibili in questo repository con `npm ci` su Node 22+:

| Controllo             | Comando            | Esito                                                             |
| --------------------- | ------------------ | ----------------------------------------------------------------- |
| Test unitari          | `npm test`         | 53 superati                                                       |
| End-to-end (Chromium) | `npm run test:e2e` | 22 superati                                                       |
| Audit dipendenze      | `npm audit`        | 0 vulnerabilità                                                   |
| Accessibilità         | axe WCAG 2.2 AA    | 0 violazioni su analizzatore, risultati, guida e pagine formative |
| Tipi / lint / formato | `npm run verify`   | pulito                                                            |

I punteggi di prestazione e accessibilità automatica (Lighthouse 97/100 e 100/100) e il benchmark di avvio a freddo su mobile sono registrati in [VALIDATION.md](VALIDATION.md); non sono rimisurati qui.

### Tecnologie

TypeScript · React 19 · Vite · Tailwind CSS · Zustand (in memoria) · postal-mime · DOMPurify · Web Worker + iframe sandbox · Vitest · Playwright · Vercel (SPA statica).

### Collegamenti

- Repository: https://github.com/chiaraberti13/BITERADAR
- Demo pubblica: https://biteradar-h8xa.vercel.app/
- README: [English](../README.md) · [Italiano](../README.it.md)

### Riga pronta per il CV

> **BiteRadar** — Progettato e sviluppato un assistente di analisi forense delle email e gioco anti-phishing, deterministico e 100% lato client (TypeScript, React, isolamento in Web Worker, DOMPurify, bilingue IT/EN, WCAG 2.2 AA, Vitest + Playwright). Nessun backend: il messaggio non lascia mai il browser.
