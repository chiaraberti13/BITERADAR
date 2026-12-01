# Changelog

All notable changes to BiteRadar are documented in this file. The project follows [Semantic Versioning](https://semver.org/) and keeps this structure compatible with [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). The rule engine carries its own separate version, reported in every analysis report.

## [Unreleased]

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
