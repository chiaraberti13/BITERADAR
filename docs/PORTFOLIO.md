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

- **Email-authentication & delivery forensics** — trust-boundary model and deterministic rule engine (`1.1.0`) over SPF/DKIM/DMARC alignment, ARC context, bottom-to-top `Received` hop timeline anomalies, invisible Unicode/bidi characters, ASCII typosquatting, IDN Punycode, open-redirect URLs, dangerous URI schemes, static PDF/ZIP/ISO/HTML-smuggling attachment markers, nested `.eml`/`.msg` inspection, and `IOC JSON` export (`src/lib`, `src/rules`).
- **Secure handling of hostile content** — parsing isolated in a resource-bounded Web Worker; HTML rendered in a sandboxed `<iframe>` with its own strict CSP and sanitised with DOMPurify (`src/worker`, `src/components/Results.tsx`).
- **Privacy by design** — no backend, no upload, no telemetry; opt-in DNS-over-HTTPS lookups (SPF, DMARC, and extended MX/MTA-STS/BIMI/DKIM posture checks) are user-triggered and enforced by the app CSP.
- **Accessibility** — keyboard navigation, live regions and WCAG 2.2 AA design discipline.
- **Internationalisation** — type-checked IT/EN catalogs with enforced key parity, 12 progressive guides (4 per level) generating 24 static pages, telemetry-driven Spot the Phish scenarios, and a 3-pack Trainer workshop.
- **Engineering practice** — TypeScript, React 19, Vite, Tailwind; unit (Vitest) and end-to-end (Playwright) tests, an offline/PWA build and a Thunderbird extension package.

### Verified results

Reproduced in this repository on Node 22:

| Check                 | Command            | Result                                                                                  |
| --------------------- | ------------------ | --------------------------------------------------------------------------------------- |
| Unit tests            | `npm test`         | 56 passing                                                                              |
| End-to-end (Chromium) | `npm run test:e2e` | 22 passing in baseline CI (Chromium binary required; not re-executed in this container) |
| Dependency audit      | `npm audit`        | 0 vulnerabilities on baseline CI with lockfile (no `package-lock.json` in container)    |
| Accessibility         | axe WCAG 2.2 AA    | 0 violations recorded on baseline CI                                                    |
| Types / lint / format | `npm run verify`   | clean (format, `tsc --noEmit`, ESLint, Vitest + coverage, production build)             |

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

- **Analisi forense di autenticazione e consegna email** — modello di confine di fiducia e motore di regole (`1.1.0`) su allineamento SPF/DKIM/DMARC, contesto ARC, anomalie temporali nella timeline `Received`, caratteri Unicode invisibili/bidi, typosquatting ASCII, IDN Punycode, open-redirect, schemi URI pericolosi, marker statici per PDF/ZIP/ISO/HTML smuggling, ispezione ricorsiva di `.eml`/`.msg` annidati ed export `IOC JSON` (`src/lib`, `src/rules`).
- **Gestione sicura di contenuti ostili** — analisi isolata in un Web Worker con limiti di risorse; HTML reso in un `<iframe>` sandbox con CSP propria e sanificato con DOMPurify (`src/worker`, `src/components/Results.tsx`).
- **Privacy by design** — nessun backend, nessun upload, nessuna telemetria; le query DNS-over-HTTPS opzionali (SPF, DMARC e controllo esteso MX/MTA-STS/BIMI/DKIM) partono solo su clic esplicito dell'utente e sono imposte dalla CSP.
- **Accessibilità** — navigazione da tastiera, regioni live e disciplina WCAG 2.2 AA.
- **Internazionalizzazione** — cataloghi IT/EN tipizzati con parità delle chiavi garantita, 20 guide progressive (8 base, 8 intermedie, 4 avanzate) con 40 pagine statiche generate, scenari Spot the Phish con telemetria e laboratorio Formatori a 3 pacchetti.
- **Pratica ingegneristica** — TypeScript, React 19, Vite, Tailwind; test unitari (Vitest) ed end-to-end (Playwright), build offline/PWA ed estensione Thunderbird.

### Risultati verificati

Riproducibili in questo repository su Node 22:

| Controllo             | Comando            | Esito                                                                           |
| --------------------- | ------------------ | ------------------------------------------------------------------------------- |
| Test unitari          | `npm test`         | 56 superati                                                                     |
| End-to-end (Chromium) | `npm run test:e2e` | 22 superati nella CI baseline (richiede Chromium; non rieseguita nel container) |
| Audit dipendenze      | `npm audit`        | 0 vulnerabilità in CI baseline con lockfile (`package-lock.json` assente qui)   |
| Accessibilità         | axe WCAG 2.2 AA    | 0 violazioni registrate nella CI baseline                                       |
| Tipi / lint / formato | `npm run verify`   | pulito (Prettier, `tsc --noEmit`, ESLint, Vitest + coverage, build di prod.)    |

I punteggi di prestazione e accessibilità automatica (Lighthouse 97/100 e 100/100) e il benchmark di avvio a freddo su mobile sono registrati in [VALIDATION.md](VALIDATION.md); non sono rimisurati qui.

### Tecnologie

TypeScript · React 19 · Vite · Tailwind CSS · Zustand (in memoria) · postal-mime · DOMPurify · Web Worker + iframe sandbox · Vitest · Playwright · Vercel (SPA statica).

### Collegamenti

- Repository: https://github.com/chiaraberti13/BITERADAR
- Demo pubblica: https://biteradar-h8xa.vercel.app/
- README: [English](../README.md) · [Italiano](../README.it.md)

### Riga pronta per il CV

> **BiteRadar** — Progettato e sviluppato un assistente di analisi forense delle email e gioco anti-phishing, deterministico e 100% lato client (TypeScript, React, isolamento in Web Worker, DOMPurify, bilingue IT/EN, WCAG 2.2 AA, Vitest + Playwright). Nessun backend: il messaggio non lascia mai il browser.
