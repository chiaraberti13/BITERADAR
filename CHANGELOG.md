# Changelog

All notable changes to BiteRadar are documented in this file. The project follows [Semantic Versioning](https://semver.org/) and keeps this structure compatible with [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). The rule engine carries its own separate version, reported in every analysis report.

## [Unreleased]

- Added an always-reachable “I already clicked: what now” entry: a calm box in the Overview and at the top of the guide list, and a link in every page footer.
- Analyst mode asks for written reasoning (optional, kept only on the page) and, after the decision, lets you compare it with every observation the scene offered and shows what you had not checked.
- Role paths now show four levels (recognise, verify, read the signals, investigate) with the level reached, and end with a closing check made of written cases from the Assessment (`#assessment/path-<id>`).
- Simulations now lead with the situation: the internal code (BR-xxx) moved from the title to a small label, the list of imitated tools is a closed note after the scene together with the scene navigation, and the perspective switch reads “In the scene” / “Look like an analyst”.
- Reduced the first-load JavaScript of the Overview and simulations by about a third (the Overview no longer loads the whole guide corpus just for titles) and added `npm run test:weight`, which checks per-route gzip budgets.
- Added four role paths in the Overview (family, office and payments, calmly without rushing, starting in cybersecurity): ordered scenes, guides and glossary terms, with progress counted only from scenes tried on this device (`src/content/paths.ts`, `Paths.tsx`).
- Removed the SOC analyst workstation (`#soc`): the product focuses on awareness and recognition of digital threats for everyone, with technical depth for people entering cybersecurity; SOC tooling is covered by other apps. The analyst mode inside the simulations stays. Coverage is now eleven domains.
- Fixed stacked blocks touching each other (the guide list and the autonomy list in the Overview now keep a gap), the stale "four labs" wording (there are six), and printing: guides, glossary and simulations used to print blank or without a title because the analyzer's print rules applied to the whole app.
- Added on-demand visual regression baselines (Light/Dark × IT/EN, `npm run test:visual`), a responsive matrix and print/forced-colors tests. Every simulation now alternates a fraudulent scene with a genuine twin.
- Added twelve interactive simulations that imitate the real tools of each scenario (SMS phone, vishing call, browser and portal, marketplace, "new number" chat, parking-meter QR, QR code in an email, romance and investment scam over days of chat, fake bank support on social media, cloned-voice note, group chat with a hijacked account) and a SOC analyst workstation (ticketing, email security, SIEM queries, threat intelligence, playbook). Each decision has simulated consequences; analyst endings require a hypothesis, a confidence level and an independent verification.
- The former laboratories are retired: their skills are trained by the simulations (BR-001, BR-003, BR-012) and the analyzer; `#labs/<id>` and `#study/<id>` redirect to them (`src/navigation.ts`), the lab catalog, workspace and chunk were removed. Migration table in `docs/COVERAGE_MATRIX.md`.
- Every guide now opens with an "In plain words" box and links to the simulations that practise it; four new glossary terms (invoice redirection fraud, Reply-To, double extension, domain age).
- Added a "Back to top" button on every page once you have scrolled, and an A–Z jump bar in the glossary with terms grouped by initial letter.
- Removed the development-status coverage table from the Overview (it described the project, not something a reader can use).
- The first scene of each simulation (scam or genuine twin) now depends on the day instead of always being the scam, and the Overview counts "scams recognized" and "genuine communications recognized" separately; the Overview opens with three doors (learn, suspicious message, technical analysis) and an empty address opens it.
- Nine new Assessment exercises (31 in total) covering voice, romance, marketplace, support, investment, job offers and chat payment requests, and a deterministic "What to do next" suggestion with spaced review on the Overview.
- Competence map and "Your skills" view on the Overview; chained decisions after a risky first choice in three simulations and a new multichannel campaign simulation (BR-017).
- Four new simulations with a genuine twin each: tech-support pop-up (BR-013), investment group (BR-014), job offer (BR-015) and CEO fraud on chat (BR-016).
- After a risky outcome in a scam scene, simulations show a channel-specific "What to do now" plan linked to the guide.
- Simulations now show "All simulations", previous and next links instead of a bar of twelve scenes; page title, description, manifest and README introductions follow the awareness positioning.
- Added the Simulations hub (`#hub`): scenes grouped by channel with personal status.
- Aggiunte dodici simulazioni interattive che imitano gli strumenti reali di ogni scenario (telefono con SMS, chiamata di vishing, browser e portale, marketplace, chat «nuovo numero», QR sul parcometro, QR in un’email, truffa romantica e d’investimento in chat, falso supporto bancario sui social, nota vocale clonata, chat di gruppo con account rubato) e una postazione analista SOC (ticketing, email security, query SIEM, threat intelligence, playbook). Ogni decisione ha conseguenze simulate; i finali da analista richiedono ipotesi, livello di confidenza e verifica indipendente.

- The Glossary grows to 66 terms with level filter, "do not confuse" notes, cross-references and deep links from the simulations; the Assessment grows to 22 exercises, including legitimate and ambiguous communications, with realistic distractors and no length or detail giveaways.
- Il Glossario sale a 66 termini con filtro per livello, note «da non confondere», rimandi e link diretti dalle simulazioni; la Verifica sale a 22 esercizi, comprese comunicazioni legittime e ambigue, con distrattori realistici e senza indizi di lunghezza o dettaglio.

- New "autonomous recognition" panel on the Overview: which simulations you handled on your own at the first attempt and which exercises you got right before any feedback. Stored locally as ids, outcomes and days only.
- Nuovo pannello «riconoscimento autonomo» nella Panoramica: quali simulazioni hai affrontato da solo al primo tentativo e quali esercizi hai risolto prima di ogni feedback. Salvato solo in locale come id, esiti e giorni.

- UI/UX audit on 432+ rendered pages (320–2560 px, light/dark, IT/EN): glossary layout, readable text on dark phone screens, chat bubbles, SOC tables that scroll instead of breaking words, simulation switcher chips, full-width guide cards, non-sticky header on very short viewports; cross-browser fixes for Firefox and WebKit. Details in `docs/AUDIT_UI_UX.md`.
- Audit UI/UX su oltre 432 pagine renderizzate (320–2560 px, chiaro/scuro, IT/EN): layout del glossario, testo leggibile sulle schermate scure del telefono, bolle della chat, tabelle SOC che scorrono invece di spezzare le parole, chip del selettore di simulazioni, card delle guide a larghezza piena, header non fisso su altezze molto ridotte; correzioni cross-browser per Firefox e WebKit. Dettagli in `docs/AUDIT_UI_UX.md`.

- Added a fifth lab, BEC: verify a payment request, with three synthetic cases (settlement confirmation, IBAN change with a diverted reply, IBAN change with no obvious signals) and two views that run the analyzer's real identity and urgency rules. The assessment grows to 13 exercises, three of them on BEC.

- Aggiunto un quinto laboratorio, BEC: verificare una richiesta di pagamento, con tre casi sintetici (conferma di incasso, cambio IBAN con risposta deviata, cambio IBAN senza segnali evidenti) e due viste che eseguono le regole reali di identità e urgenza dell'analizzatore. La Verifica sale a 13 esercizi, tre dei quali sul BEC.

- The lab now has seven sections in the header — Overview, Guide, Tools, Labs, Simulations, Glossary and Assessment — following the chain Guide → Tool → Lab → Simulation → Assessment. Every previous address still works (`#analyzer`, `#game`, `#guide`, `#labs`, `#study`, `#privacy`, sample links) and `#tools` / `#simulations` are new aliases; an empty address still opens the analyzer. New: an Overview with an honest coverage table of twelve domains, an A–Z Glossary of 18 terms linked to their guides, and an Assessment of 11 synthetic scenario exercises that explain every option. Assessment progress stores only the exercise id, the outcome and the day; no message content is ever persisted.

- Il laboratorio ha ora sette sezioni nell'header — Panoramica, Guida, Strumenti, Laboratori, Simulazioni, Glossario e Verifica — secondo la catena Guida → Strumento → Laboratorio → Simulazione → Verifica. Tutti gli indirizzi precedenti continuano a funzionare (`#analyzer`, `#game`, `#guide`, `#labs`, `#study`, `#privacy`, link agli esempi) e `#tools` / `#simulations` sono nuovi alias; un indirizzo vuoto apre ancora l'analizzatore. Novità: una Panoramica con tabella di copertura onesta dei dodici domini, un Glossario A–Z di 18 termini collegati alle guide e una Verifica di 11 esercizi a scenario sintetici che spiegano ogni opzione. I progressi della Verifica salvano solo l'id dell'esercizio, l'esito e il giorno; il contenuto dei messaggi non viene mai conservato.

- Header navigation now collapses into the hamburger drawer only when it does not fit (measured before paint instead of fixed breakpoints), inline tabs are a single 36 px row, the header is 57 px high with or without the navigation, and the brand title wraps instead of being truncated.

- La navigazione dell'header passa nel menu hamburger solo quando non entra (misurata prima del paint invece di soglie fisse), i tab inline sono su un'unica riga alta 36 px, l'header è alto 57 px con o senza navigazione e il titolo del brand va a capo invece di essere troncato.

- Added the shared learning-lab documentation: `docs/LEARNING_MODEL.md`, `docs/SCENARIO_STANDARD.md` and `docs/COVERAGE_MATRIX.md` (AS-IS to TO-BE migration matrix with verified baseline), plus a new evolution section in `docs/ROADMAP.md`. Documentation only; no behaviour change.

- Aggiunta la documentazione comune dei laboratori: `docs/LEARNING_MODEL.md`, `docs/SCENARIO_STANDARD.md` e `docs/COVERAGE_MATRIX.md` (matrice di migrazione AS-IS → TO-BE con baseline verificata), più una nuova sezione di evoluzione in `docs/ROADMAP.md`. Solo documentazione; nessun cambio di comportamento.

- Selected controls now keep their solid primary fill on touch screens (hover rules no longer override `aria-pressed`/`aria-selected`/`aria-current` and run only under `@media (hover: hover)`), action buttons carry one summarising word instead of a sentence (full text kept in the accessible name where the word alone is ambiguous) and stacked blocks inside a panel never touch (20 px rhythm in the Hexsmith tool panels).

- I controlli selezionati mantengono il riempimento primario pieno anche su touch (le regole hover non sovrascrivono più `aria-pressed`/`aria-selected`/`aria-current` e agiscono solo con `@media (hover: hover)`), i pulsanti d'azione riportano una sola parola riassuntiva invece di una frase (testo completo nel nome accessibile dove la sola parola è ambigua) e i blocchi impilati in un pannello non si toccano mai (ritmo di 20 px nei pannelli di Hexsmith).

- Unified the look of every section across the five apps: header controls and brand mark share one 36 px height (hamburger, IT|EN, sun|moon, actions); drawers share one link style with icons; cards are flat with a 1 px stroke, 12 px radius and 20 px padding; headings, table headers and form fields (44 px, 16 px text, strong stroke) follow one standard in the new unlayered `src/ds/content.css`; type sizes snap to one scale (12–30 px) with body copy never below 14 px; truncated content text now wraps; the kit is pixel-based so controls no longer depend on an app's root font size. Content, logic and security are unchanged.

- Uniformato l'aspetto di ogni sezione nelle cinque app: i controlli dell'header e il logo hanno la stessa altezza di 36 px (hamburger, IT|EN, sole|luna, azioni); i drawer condividono lo stesso stile di link con icone; le card sono piatte con bordo 1 px, raggio 12 px e padding 20 px; titoli, intestazioni di tabella e campi dei moduli (44 px, testo 16 px, bordo marcato) seguono un unico standard nel nuovo `src/ds/content.css` senza layer; le dimensioni del testo seguono un'unica scala (12–30 px) con il testo corrente mai sotto 14 px; il testo dei contenuti troncato ora va a capo; il kit è espresso in pixel, così i controlli non dipendono più dal font di base dell'app. Contenuti, logica e sicurezza invariati.

- Unified every button across the ecosystem on the shared `ds-btn` family (default, primary, ghost, danger, success, link; `--sm`, `--icon`, `--block`): same 44 px height, 8 px radius, type and states in all five apps, toggles and filters use `ds-btn--sm` with `aria-pressed`, per-app button styles removed. Exceptions (tabs, radio/checkbox controls, selection cards, training mock-ups) are documented in `docs/DESIGN_SYSTEM.md`.

- Unificati tutti i pulsanti dell'ecosistema sulla famiglia condivisa `ds-btn` (predefinito, primary, ghost, danger, success, link; `--sm`, `--icon`, `--block`): stessa altezza di 44 px, raggio di 8 px, tipografia e stati nelle cinque app; interruttori e filtri usano `ds-btn--sm` con `aria-pressed`; rimossi gli stili di pulsante propri di ogni app. Le eccezioni (tab, controlli radio/checkbox, card di selezione, mock didattici) sono documentate in `docs/DESIGN_SYSTEM.md`.

- Re-aligned the interface to the ecosystem design system v2.0.0 (single header with right-hand hamburger drawer, shared IT|EN and sun|moon selectors, `ds-theme` storage key with migration of the previous preference); content, logic and security mechanisms unchanged.

- Added four bilingual tool simulations with twelve synthetic cases and four linked study modules, each with basic and advanced tracks.

- Design refresh: night mode is back as an explicit choice (sun | moon segmented control, follows the operating system until you pick one, stored with the language in the allowlisted preference; store version 3). Language switch is now a visible IT | EN control. New token-based light and dark palettes (slate-navy neutrals, electric-azure accent, AA contrast checked in both themes), type scale, monospace technical labels, subtle grid backdrop and header hairline. The simulated webmail and phone keep their light look in both themes.
- QR placeholder redrawn as a realistic version-2 layout (finder, alignment and timing patterns, quiet zone); still encodes nothing and cannot be scanned.
- Radius scale unified across the app (6px tags, 8px controls and inner panels, 12px cards and windows, 16px stage); more space above the guide back link.
- "Simulation" label is now a flat tag inside the box (no longer a pill overlapping the border).
- Practice mode: new "QR codes only" filter (all levels). One button shape everywhere (8px rounded rectangle, including guide contents, phone controls and webmail pills); Telegram header contrast fixed.
- Simulations: notes opened in the webmail or phone now close when you click outside the window or press Escape. Ten new email cases (78 scenarios in total) so every scam type in the guides has a case: QR codes (fake parking fine, genuine event ticket, fake EV-charging reactivation), tracking pixels, lookalike domains, fake browser updates, data-breach lures, follow-up scams after a click, fake court notices outside PEC and a genuine report confirmation.
- Gmail-style webmail simulation (top bar with search, Compose, icon folders, Primary/Promotions/Social tabs, starred rows with preview, icon toolbar, sender details with reply-to/mailed-by/signed-by, pill Reply/Forward) and two new phone channels, Messenger and Telegram, with eight new Spot the Phish cases (68 in total) and matching practice filters.
- Chat simulations: twelve new Spot the Phish cases (5 SMS, 7 WhatsApp-style, 60 in total) shown on a simulated phone with contact info, a link that never opens (destination shown in a bar), voice-note transcripts, reply and report controls and plain-language notes.
- Removed the Trainer section (route, editor, facilitator sheet, community sets). Webmail simulation now sits in a separate stage with a simulated browser bar. Eight new awareness guides (message-scam field guide, WhatsApp and messaging apps, delivery/bank/authority messages, "I clicked", job/investment/romance scams, SIM swap and account takeover, social media and marketplaces, protecting family and colleagues) and sixteen new Spot the Phish cases (48 total) with simulated messages and sources.
- UX/UI follow-up: in-page contents nav in guide articles, progress bar in Spot the Phish, numbered Trainer sections, larger secondary text and touch targets, webmail menu as bottom sheet on narrow containers.
- UX/UI review: accordions with chevrons and larger touch targets, readable guide articles (no double numbering, check-marked checklists, card-style previous/next), two-column guide hub on wide screens, minimum 13px small text, contained code blocks on narrow screens.
- Make Spot the Phish and Trainer understandable to a first-time visitor: plain-language intro, a four-step explanation, a worked example, visible mode descriptions, an expandable legend for every clue field (From, Reply-To, Return-Path, SPF/DKIM/DMARC, URL, attachment, context), explanations of the three judgments and three next steps, and an explanation of the two-part score. The Trainer page now states its purpose and audience, offers a two-minute quick start, a plain-language word list (case, set, JSON, expected judgment/action, kit), a field-by-field description of a good case with writing rules, and a 45-minute session plan. The guide hub opens with a suggested path for newcomers. All text is bilingual and held in `src/content/onboarding.ts`; the help opens on the first visit per page load and is never stored.
- Add `scripts/check-links.mjs` (`npm run check:links`) and a separate non-blocking monthly workflow that reports unreachable guide references; add no merge gate.
- Removed the dark theme: the light palette is now the only one (theme button, `Theme` type and `data-theme` styles dropped; only the language is persisted, with a storage migration). Spot the Phish: the data table is now an optional collapsed summary, the to-try checklist sits above the webmail, and the webmail adapts to its container width.
- Webmail mock without numbered markers: the real controls (sender name → contact card, Reply → draft, ⋮ More → Show original, button/QR → status-bar URL, attachment) answer with a note placed right under them; the context clue sits in an "Outside the window" box; a to-try checklist and optional visual hints replace the numbers.
- Webmail simulation: the mail mock is now a three-pane webmail (folders, message list, reading pane, toolbar with decorative actions). Trainer: scenarios accept an optional `mail` block (subject, text, button with destination, attachment); the guided form has the matching fields and a live webmail preview, every set case has a webmail preview, and the facilitation sheet can show the message for projection. Link destinations are plain text, never anchors.
- Spot the Phish: every scenario now shows a realistic synthetic message in the mock (subject, date, body, signature, footer, button with real destination, attachment, quoted thread, simulated QR) and a full generated message source (Received, Authentication-Results, DKIM-Signature, Message-ID). Reserved `.example` names and RFC 5737 addresses only.
- Spot the Phish: interactive mail-client mock (numbered points with arrows): reveal the sender address, the Reply recipient, the real link in the status bar and the message source, with a "where you see it / in this case / how to check" panel and an exploration counter.
- Spot the Phish: six advanced scenarios (26 → 32) where classic clues mislead (supplier IBAN change with all checks passing, genuine newsletter with a DMARC fail, abused sharing service, reply inside a real thread from a lookalike domain, legitimate sign-in alert, call + SMS + reinforcing email). Each simulated field now says where it is visible in a real mail client. The Analyzer's "How it works in three steps and outcome legend" panel moved above the input.
- Add 8 new guides (12 → 20): what phishing is, SMS/voice/messaging scams, QR codes and quishing, data breaches and privacy, HTML tracking and hidden content, lookalike domains, fake updates and malicious downloads, AI-generated phishing and deepfakes. Each has a synthetic example, references and a practice case; rules `body.hidden` and `body.qr` now link to the matching guides.
- Spot the Phish: the help panel starts closed behind a "How does it work?" button at the top; the simulated message shows real `Authentication-Results` source notation on request. Trainer: single consolidated step-by-step quick start.
- Deepen the 12 guides: each now carries an annotated worked example (synthetic headers, URLs, DNS records, a triage note, a detection rule), extra key terms, myths and checklist items, and 3–4 technical references (RFCs, MITRE ATT&CK, NIST, EU regulations). Example blocks and reference lists render in the app and in the static `/learn` pages; guide content is now covered by integrity tests (IT/EN parity, numbered sections, example and reference presence).
- Engine `1.2.0`: `body.hidden` now also detects text whose colour matches its background (WCAG contrast ratio below 1.2:1, inline styles only).
- Add two scenarios to Spot the Phish (26 cases): a QR enrolment lure with no text link and a newsletter with a benign hidden preheader, which teaches that a weak signal alone proves neither phishing nor legitimacy. Level 3 now holds 10 cases.
- Rule engine `1.2.0`: add `body.hidden` (inline-styled hidden HTML text of 40+ visible characters, low severity), `trace.messageid` (Message-ID domain unrelated to From and Return-Path, low severity, suppressed for mailing lists) and `body.qr` (QR-scan invitation with images or image/PDF attachments and no extractable link, medium severity, textual hint only — images are never decoded). HTML parsing now records hidden-text and image counts. Corpus grows by six cases (66 unit tests). The `links-and-spoofing` and `infrastructure-and-detection` guides gain a section each (QR/quishing; hidden text and Message-ID), in IT/EN and in the static pages.
- Redesign typography (`DM Sans`, `Plus Jakarta Sans`, `IBM Plex Mono`), obsidian/alabaster slate WCAG AA palette, concentric radar brand icon (`favicon.svg`, `icon-192.png`, `icon-512.png`), and matching `assets/banner.svg`, plus synced `manifest.webmanifest` theme colors and localized footer copy.
- Expand the progressive Guide (`#guide`) to 12 in-app articles (4 per level: `base`, `intermediate`, `advanced`) with sequential previous/next curriculum navigation and Spot the Phish links, generating 12 IT + 12 EN static pages in `dist/learn/`.
- Upgrade **Spot the Phish** with structured telemetry clues, simulated raw-header toggle, `1`–`3` keyboard shortcuts, per-rule `#guide/<slug>` deep links, post-session case review, next-level advancement, and per-competency breakdown; upgrade **Trainer** (`#trainer`) with a 3-step workshop flow, 3 telemetry-enriched sector packs (`office`, `soc-dfir`, `university-hr`), live validated preview with per-item removal/reset, and full bilingual + telemetry guided builder with strict `clues` validation (`collections.ts`).
- Upgrade detection engine to `1.1.0`: add `identity.invisible`, `link.typosquat`, `link.redirect`, and `trace.timestamp` rules; support RFC 8601 comments in `Authentication-Results`; expand BEC free-webmail providers; add MAPI `PR_SMTP_ADDRESS` (`39FE`) fallback in `.msg` parsing and fallback labels for unnamed nested attachments; extend static inspection for ISO/LNK/SVG/HTML smuggling (`onload`, `foreignObject`, `meta refresh`), PDF active actions (`/OpenAction`, `/Launch`, `/AA`, `/RichMedia`), double extensions, encrypted ZIPs, and external OOXML targets; parse bottom-to-top `Received` hop timeline, ARC context, nested `.eml`/`.msg` re-analysis, Reply-To/Return-Path IOC inclusion, concurrent opt-in DNS posture lookup (MX, MTA-STS, BIMI, DKIM selector + revocation check), and `IOC JSON ↓` export; promote tool-first analyzer workspace layout.
- Restore `.nvmrc` (`22`) for CI workflow resolution and preserve non-blocking `.msg` handling when embedded OLE attachments lack extracted bytes.
- Rewrite the 24 "Spot the Phish" scenarios with concrete, observable cues and professional, role-based wording in place of whimsical invented brand names; apply the same cleanup to the community set.
- Fix the Business Email Compromise guide source, which pointed at a dead IC3 path (`/CrimeInfo/BusinessEmailCompromise` → `/CrimeInfo/BEC`).
- Read guides inside the app: the guide page now opens each guide as an in-app article (`#guide/<slug>`) with a step-by-step layout and an authoritative-source link, instead of linking out to a separate static page that 404s under the dev server.
- Introduce a consistent inline SVG icon set and apply it across the analyzer landing (steps, outcome legend, drop zone) and the guide, replacing placeholder glyphs; add depth to cards. Accessibility unchanged (decorative icons are `aria-hidden`; axe WCAG 2.2 AA clean).
- Add a didactic landing to the analyzer: product tagline, key-property chips, a three-step "how it works" and a plain-language legend of the four outcomes, so non-experts and reviewers grasp the tool at a glance.
- Reorganise the guide page into a progressive beginner → intermediate → advanced learning hub, each guide carrying a level badge and a one-line goal, reflected in the generated IT/EN static pages.
- Add a bilingual project card (`docs/PORTFOLIO.md`) for CV and portfolio use and refresh the repository screenshots.
- Resolve the critical `cross-spawn` dependency advisory (GHSA-ghv9-86vm-4v8m); `npm audit` reports zero vulnerabilities.

## [1.1.0] — 2026-11-29

### Detection engine

- Rule engine `1.0.2`: flag a display name that cites an email address outside the real sender's organisational domain (`identity.display`), and flag links whose host is a bare IPv4 or IPv6 literal (`link.ip`). Both are medium-severity, reported-quality signals and never raise a strong-risk outcome on their own.
- Include visible URLs from both MIME body alternatives and bound the user-initiated DNS lookup.

### Reliability

- Distinguish local analysis startup failures and timeouts from incomplete messages and retain the input for retry.

### Accessibility and navigation

- Announce game feedback through a persistent status region and focus the next case or final result when advancing.
- Follow keyboard order in the mobile navigation and restore focus when the menu is dismissed.

### Privacy

- Preserve manual report redactions across detail tabs and interface language changes, with an explicit preview reset.

## [1.0.0] — 2026-11-27

- Stable release of the analyzer, game and trainer. Acceptance included 48 unit tests and 17 browser tests, including five simulated workflows.

## [1.0.0-rc.1] — 2026-11-26

- Local EML and Outlook MSG parsing in a bounded worker, trust boundary, versioned rules, attachment metadata and opt-in DNS.
- Redacted report preview and Markdown, HTML and print-to-PDF exports.
- Bilingual practice, UTC challenge, 24 scenarios, trainer sets, pre/post campaign and score cards.
- Offline application, six static learning pages, Thunderbird package and workshop kit.
- Labelled synthetic corpus, browser privacy and accessibility checks and Lighthouse gate.

### Repository foundations

- Repository scaffolding and GitHub-facing governance aligned with the account template: bilingual `README.md` / `README.it.md` with the shared banner and badge row, `LICENSE` (GPL-3.0), `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, this changelog, `descrizione.md`, `.github` templates, and the baseline tooling configuration (`.editorconfig`, `.prettierrc.json`, `.nvmrc`, `.npmrc`, `.gitignore`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `vercel.json`, `index.html`).
- Scaffolding e governance GitHub-facing allineati al template dell'account: `README.md` / `README.it.md` bilingui con banner e riga di badge condivisi, `LICENSE` (GPL-3.0), `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, questo changelog, `descrizione.md`, i template `.github` e la configurazione di tooling di base (`.editorconfig`, `.prettierrc.json`, `.nvmrc`, `.npmrc`, `.gitignore`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `vercel.json`, `index.html`).
- Project setup: trust model, four analysis outcomes, versioned rule engine and client-side architecture.
- Impostazione del progetto: modello di fiducia, esiti a quattro livelli, motore di regole versionato e architettura client-side.
- `src/` skeleton mirroring the planned architecture (`worker/`, `lib/`, `rules/`, `content/`, `report/`, `components/`, `i18n/`) with the application entry point, in-memory store, shared type contracts and typed IT/EN UI catalogs.
- Scheletro `src/` che rispecchia l'architettura prevista (`worker/`, `lib/`, `rules/`, `content/`, `report/`, `components/`, `i18n/`) con entry point dell'applicazione, store in memoria, contratti di tipo condivisi e cataloghi UI IT/EN tipizzati.
