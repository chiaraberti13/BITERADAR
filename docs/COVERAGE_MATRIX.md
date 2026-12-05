# Matrice di copertura e migrazione — BITERADAR (Email Forensics & SOC Lab)

Stato verificato il 2026-12-05 su `main` (`e5f7e24`); la sezione 3 e la nota 3a riflettono la tranche EV-02/EV-03 (vedi [ROADMAP.md](ROADMAP.md)). Legenda: **D** disponibile e testato · **P** parziale · **PL** pianificato · **NA** non applicabile. Modello e standard: [LEARNING_MODEL.md](LEARNING_MODEL.md), [SCENARIO_STANDARD.md](SCENARIO_STANDARD.md).

## 1. Baseline

| Controllo                                                                      | Esito (2026-12-05)    |
| ------------------------------------------------------------------------------ | --------------------- |
| `tsc`, `eslint`, `prettier` sui file toccati                                   | verdi                 |
| Test unitari (`vitest`)                                                        | 6 file, 79 test verdi |
| E2E (`playwright`: app, campaign, guide, labs, onboarding, report, simulation) | 75/75 verdi           |
| Build (`vite build` + guide statiche + offline)                                | verde                 |

Inventario: Analizzatore EML/MSG con parsing in worker, trust model, regole deterministiche, indicatori defanged, redazione ed export · Spot the Phish (Daily Challenge, campagna awareness a 9 casi) · 78 scenari (58 email, 20 messaggistica) con webmail e smartphone simulati · **28 guide** (15 base, 9 intermedie, 4 avanzate) con pratica · 4 laboratori (Trust, Links, DNS, Report) × 3 casi · glossario · estensione Thunderbird · PWA/offline · IT/EN.

## 2. AS-IS → TO-BE

| AS-IS (rotta hash)                                 | TO-BE                                                                     | Azione                  | Alias / regressione                |
| -------------------------------------------------- | ------------------------------------------------------------------------- | ----------------------- | ---------------------------------- |
| —                                                  | **Panoramica**                                                            | nuovo                   | —                                  |
| `guide`, `guide/<slug>`, `privacy`                 | **Guida** (28 guide + percorsi)                                           | conservare, indicizzare | rotte invariate                    |
| `study` (teoria dei laboratori)                    | **Guida › Teoria dei laboratori**                                         | accorpare               | `study[/<id>]` → `guide/labs/<id>` |
| `analyzer`, `analyzer/sample/<id>`                 | **Strumenti › Analizzatore**                                              | conservare              | alias dei due percorsi             |
| `labs[/<id>]`                                      | **Laboratori** (Trust, Links, DNS, Report)                                | conservare              | `labs/<id>` invariato              |
| `game` (Spot the Phish, Daily Challenge, campagna) | **Simulazioni** (webmail/smartphone, caso legittimo/ambiguo/problematico) | ricollocare             | `game` → `simulations/phish`       |
| Glossario (nel componente Guida)                   | **Glossario** A–Z                                                         | estrarre                | —                                  |
| Quiz nelle guide                                   | **Verifica** (+ ripasso)                                                  | aggregare               | —                                  |

## 3. Copertura dei dodici domini

| #   | Dominio                                 | Guida                                   | Strumento  | Laboratorio            | Simulazione                | Verifica        |
| --- | --------------------------------------- | --------------------------------------- | ---------- | ---------------------- | -------------------------- | --------------- |
| 1   | Email fundamentals (SMTP, MIME, header) | D (`headers`)                           | D          | PL (timeline Received) | P                          | P               |
| 2   | SPF, DKIM, DMARC, ARC, alignment        | D (`authentication`)                    | D          | D (Trust)              | D                          | D (4 esercizi)  |
| 3   | DNS e domini (MX, TXT, IDN, Punycode)   | P                                       | D          | D (DNS)                | PL                         | P               |
| 4   | Email forensics                         | D (`forensic-triage`)                   | D          | D                      | P                          | P               |
| 5   | Phishing e social engineering           | D                                       | D          | —                      | D (78 scenari)             | D (2 esercizi)  |
| 6   | BEC                                     | P (`payments`)                          | P          | PL                     | PL                         | P (1 esercizio) |
| 7   | URL analysis                            | D (`links-and-spoofing`)                | D          | D (Links)              | D                          | P               |
| 8   | Allegati                                | D (`attachment-and-container-analysis`) | D          | PL                     | P                          | P               |
| 9   | Messaging security                      | D                                       | D          | —                      | D (20 chat)                | P               |
| 10  | Threat intelligence                     | P (`infrastructure-and-detection`)      | PL         | PL                     | PL                         | PL              |
| 11  | SOC operations                          | P                                       | PL         | PL                     | PL (SOC Analyst Workspace) | PL              |
| 12  | Incident response                       | D (`incident-reporting`)                | P (Report) | D (Report)             | PL (Incident Ticketing)    | PL              |

**3a. Verifica.** La sezione Verifica contiene 11 esercizi a scenario sintetico (4 SPF/DKIM/DMARC e inoltro, 1 fondamenti, 2 forensics, 1 BEC, 1 URL/Punycode, 2 phishing), ognuno con tutte le opzioni spiegate e il rimando alla guida. Un dominio può essere marcato **D** in Verifica solo se ha almeno un esercizio (vincolo verificato da `src/content/learningModel.test.ts`); l'aggregazione dei quiz già presenti nelle guide dentro Verifica resta **P**: i quiz delle guide non sono ancora raccolti nella nuova sezione, e il dominio Messaging security è stato riportato da D a **P** perché non ha esercizi propri.

Ambienti: Webmail/smartphone **D** (da potenziare) · SOC Analyst Workspace **PL** · Threat Intelligence Console **PL** · Incident Ticketing **PL**. Percorsi: Security Awareness (base) **P**, Email Forensics (intermedio) **P**, SOC Analyst (avanzato) **PL**.

## 4. Vincoli da preservare

28 guide e 78 scenari non si riducono; «nessun segnale evidente» ≠ «email sicura»; i messaggi dell'utente non vengono persistiti; funzioni di rete opzionali restano separate e consensuali.

## 5. Verifiche manuali

Revisione tecnica/didattica e linguistica, prove con tecnologie assistive reali: **non svolte**.
