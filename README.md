<p align="center"><img src="assets/banner.svg" alt="BiteRadar" width="100%"></p>

<p align="center"><a href="README.md">🇬🇧 English</a> · <a href="README.it.md">🇮🇹 Italiano</a></p>

<p align="center">
  <img src="https://github.com/chiaraberti13/BITERADAR/actions/workflows/verify.yml/badge.svg" alt="CI">
  <img src="https://img.shields.io/badge/status-v1.0.0-22D3EE?style=flat-square" alt="Stable version 1.0.0">
  <img src="https://img.shields.io/badge/category-CYBERSECURITY-22D3EE?style=flat-square" alt="Cybersecurity">
  <img src="https://img.shields.io/badge/stack-React%20%2B%20TypeScript-8B949E?style=flat-square" alt="React and TypeScript">
  <img src="https://img.shields.io/badge/privacy-100%25%20client--side-2EA043?style=flat-square" alt="Client-side only">
  <img src="https://img.shields.io/badge/licence-GPL--3.0-2EA043?style=flat-square" alt="GPL-3.0">
</p>

> Learn to spot scams and digital threats through realistic simulations, a plain-words guide and a glossary — and, if you want to go deeper, analyse an email without uploading it anywhere.

<p align="center"><a href="https://biteradar-h8xa.vercel.app/"><strong>Live demo</strong></a> · <a href="SECURITY.md">Security</a> · <a href="CONTRIBUTING.md">Contributing</a> · <a href="LICENSE">Licence</a></p>

---

## 🇬🇧 English

## Six sections

The header organises the lab in six sections that follow the learning chain Guide → Tool → Lab → Simulation → Assessment → Review:

- **Overview** (`#overview`) — your autonomous-recognition progress (no score: what you recognised on your own, at the first attempt) and four role paths (family, office and payments, calmly without rushing, starting in cybersecurity) with local progress.
- **For groups** (`#groups`) — “For schools, families and small businesses”: three ready sessions (family, school, office) using the simulations, guides and closing checks, plus the 20-minute facilitation kit (`public/awareness-kit.md`).
- **Printable card** (`#card`) — a one-page “five questions before you click” sheet to print or save as PDF, with an optional summary that holds only counts from this device.
- **Guide** (`#guide`) — the 32 guides, plus the privacy page (`#privacy`). The former laboratories were folded into the simulations and the analyzer; old `#labs/<id>` and `#study/<id>` links redirect there.
- **Tools** (`#analyzer`, alias `#tools`) — the email analyzer. The Overview offers it as one of three doors; an empty address opens the Overview.
- **Simulations** (`#game`, alias `#simulations`) — Spot the Phish with its 109 scenarios (including a six-case BEC investigation mode), seventeen interactive simulations that imitate the real tools (`#hub`: SMS phone, vishing call, browser and portal, marketplace, chats, QR codes, email, tech-support pop-up, investment group, job offer, "director" payment request, a text-call-email campaign).
- **Glossary** (`#glossary`) — 108 terms in alphabetical order with level filter, "do not confuse with" notes and cross-references, each linked to the guide that teaches it.
- **Assessment** (`#assessment`) — 31 scenario exercises (including legitimate and ambiguous ones, with realistic distractors) with every option explained. Progress stores only the exercise id, the outcome and the day in local storage; never any message content.

All previous addresses keep working. Quiz aggregation from the guides into Assessment is still partial.

## Technical deep dives

Open a deep dive in the **Guide** to inspect synthetic email headers, compare a displayed link with its destination, interpret a DNS snapshot, or prepare a report. Each tool offers three cases. Change a parameter and compare the results before deciding what evidence you would need next. The linked theory module provides a basic track, advanced interpretation, a checklist and a glossary. The exercises run locally with prepared data.

## Overview

**BiteRadar** is an awareness and analysis lab for digital threats: it helps anyone — whatever their technical background — recognise phishing, smishing, vishing, quishing, business email compromise and other scams, understand why they work and choose a safe behaviour. It is also a way in for people starting out in cybersecurity: the guide explains technical terms in plain words, and the analyzer shows what an email proves and what it hides. Everything is deterministic and **100% client-side**: synthetic data, no backend, no upload, no AI involved, and nothing you type or paste ever leaves the browser.

It has three complementary parts:

1. **Interactive simulations and Spot the Phish.** Seventeen simulations that imitate the tools of each channel (phone, chat, browser, marketplace, mail), each with a scam version and a genuine one; and a game with realistic scenarios where the right answer may be _legitimate_, _phishing_ or _"I can't tell — I'll verify through another channel"_, plus a **Daily Challenge** with a spoiler-free shareable result.
2. **Guide and glossary.** 32 guides by level, each opening with an "in plain words" box, and a glossary with expanded acronyms and "do not confuse" notes.
3. **Email analyzer.** Who the message claims to be from and where it really comes from; what **SPF, DKIM and DMARC** report, whether they are **aligned** and whether that header can be trusted at all; links extracted and rendered non-clickable ("defanged"); the clues found, each with its own _why_ and its own _limits_; and, crucially, **what could not be checked**.

BiteRadar is honest about its limits by design: there is **no green light**. A clean analysis means "no obvious signals with the available data" — never "this email is safe".

## 🗺️ Architecture Diagram

```mermaid
flowchart TD
    app["Bilingual interface"] --> worker["EML and MSG worker"]
    worker --> trust["Trust boundary and rules"]
    trust --> result["Outcome and evidence"]
    result --> report["Preview and export"]
    app --> game["Game, UTC challenge and campaigns"]
```

## Features

- **Trust model & hop timeline** — Only the `Authentication-Results` added by the _trusted recipient_ count; everything below the trust boundary is marked _"reported, not verifiable"_. Conflicting authentication headers, backward `Received` hop timestamps, and `ARC` / `List-Id` context are surfaced explicitly. Based on [RFC 8601](https://www.rfc-editor.org/rfc/rfc8601) and [RFC 8617](https://www.rfc-editor.org/rfc/rfc8617) (ARC).
- **Four outcomes + analysis coverage** — Strong risk signals · Suspicious elements to verify · No obvious signals detected · Insufficient data. Each outcome uses a distinct geometric indicator, text label and plain-language summary, so meaning never relies on colour alone. A coverage panel always states what was and was not analysed.
- **Deterministic, versioned rule engine (`1.2.0`)** — Each rule documents _evidence → interpretation → severity → evidence quality → limits → legitimate explanations_. Covers BEC impersonation, invisible Unicode/bidi overrides, ASCII typosquatting, IDN Punycode, open-redirect URLs, dangerous URI schemes, attachment container/PDF/HTML-smuggling markers, hidden HTML text, Message-ID consistency, QR-code invitations without inspectable links, and nested `.eml`/`.msg` re-analysis.
- **Hostile-content isolation** — Text view by default; HTML, when opened, is sanitised and rendered inside an `<iframe sandbox="">` with its own strict CSP and no external resources; parsing runs in a **Web Worker** with resource limits.
- **Privacy by design, enforced** — No upload, no persistence. Optional DNS-over-HTTPS queries via Cloudflare (SPF, DMARC, and extended MX/MTA-STS/BIMI/DKIM posture check) run only on explicit click and are enforced by CSP (`connect-src`). Reports include automatic + manual redaction before Markdown, HTML, PDF, or `IOC JSON` export. Each requested DNS record shows its queried name, UTC observation time and outcome, including a missing DNS name or resolver error.
- **Progressive training & bilingual UX (IT/EN)** — 32 in-app guides covering email, SMS, WhatsApp and phone scams, devices, blackmail and SOC reasoning (16 beginner, 10 intermediate, 6 advanced), Spot the Phish cases with simulated message fields, separate judgment and action scores, and case-specific feedback. Keyboard-accessible with `prefers-reduced-motion`; see [accessibility testing and limitations](ACCESSIBILITY.md). In practice mode you can retry the cases you missed. Each guide includes a case with a solution you can reveal after reflecting. Spot the Phish shows each case as a Gmail-style simulated webmail (folders, tabs, message list, toolbar, sender details, reply, message source) inside a separate simulation stage; SMS, WhatsApp, Messenger and Telegram cases appear on a simulated phone (contact info, tappable link that never opens, voice-note transcript, reply and report controls). Four guides link directly to a relevant synthetic analyzer sample. With a case open, you can retain the message and report draft or confirm replacement. To export indicators, review the dedicated IOC JSON preview: the download contains the edits made in that view.

## Tech stack

| Area       | Choice                                          |
| ---------- | ----------------------------------------------- |
| Language   | TypeScript                                      |
| UI         | React 19                                        |
| Build tool | Vite                                            |
| Styling    | Tailwind CSS                                    |
| State      | Zustand (in-memory; no email data is persisted) |
| `.eml`     | postal-mime                                     |
| `.msg`     | Local CFB/MAPI reader                           |
| Isolation  | Web Worker + `<iframe sandbox>` + DOMPurify     |
| Tests      | Vitest + Playwright                             |
| Hosting    | Vercel (static SPA)                             |

## Project structure

```
src/
├─ worker/     .eml/.msg parsing in a Web Worker, with resource limits
├─ lib/        trust model, URL/IOC extraction, scoring engine (pure, tested)
├─ rules/      rules: evidence, interpretation, severity, limits, legitimate explanations
├─ content/    game scenarios and Daily Challenge (data, bilingual, FICTITIOUS)
├─ report/     export with escaping and redaction
├─ components/ Analyzer, OutcomePanel, CoveragePanel, EvidenceList, SandboxedBody, …
├─ i18n/       typed Italian/English UI catalogs
├─ store.ts    in-memory state (current analysis, score, language)
└─ types.ts    shared type contracts
tests/
└─ corpus/     labelled synthetic corpus (never real emails)
```

Rules and scenarios are kept as **data**, separate from logic and UI: adding a signal or a scenario means editing data, not code.

## Getting started

Requires Node.js 22+ LTS (see `.nvmrc`) and npm.

```bash
npm ci            # install the exact versions from package-lock.json
npm run dev       # start on loopback / preview host: http://127.0.0.1:3000
npm run build     # production build + static guide pages + offline service worker
npm test          # run the test suite (Vitest)
npm run typecheck # TypeScript type-check
npm run lint      # ESLint
```

**Stable release v1.0.0** (current `main` includes unreleased v1.2.0 forensic engine, 32-guide hub and the new webmail simulation). Local analysis, Markdown/HTML/IOC JSON reports and print to PDF, 109 Spot the Phish scenarios (58 email, 51 SMS, WhatsApp, Messenger and Telegram-style chats), the UTC challenge and offline mode are available. Build the Thunderbird package with `npm run package:thunderbird`.

**Versions, kept distinct:** published release v1.0.0 · app package `1.1.0` (unreleased, on `main`) · rules engine `1.2.0`. A test compares these figures with the code.

## Ethics & safe use

All game scenarios are **fictitious**: invented or parodic brands, logos and people, with no imitation of real organisations. The repository contains **only synthetic emails**, never real `.eml`/`.msg` files with personal data. BiteRadar is an **analysis aid**, not a technical or legal verdict — false positives and negatives are possible and explained.

## License & terms of use

Released under the [GNU GPL-3.0 License](LICENSE). You may use, study, modify and
redistribute the project while preserving the copyright and licence notice.

---

© Chiara Berti — 2026

## Community and collaboration

- [Contributing](CONTRIBUTING.md)
- [Code of conduct](CODE_OF_CONDUCT.md)
- [Security reports](SECURITY.md)
- [Accessibility and verification limits](ACCESSIBILITY.md)
- [Report a problem or propose an improvement](https://github.com/chiaraberti13/BITERADAR/issues/new/choose)
- [Project license](LICENSE)

## Verification and materials

[Team analysis](docs/ANALISI_TEAM.md) · [Project card (CV / portfolio)](docs/PORTFOLIO.md) · [Protocol and parser limitations](docs/VALIDATION.md) · [Workshop kit](public/awareness-kit.md) · [Design system](docs/DESIGN_SYSTEM.md)
