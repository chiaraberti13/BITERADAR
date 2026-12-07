# Audit UI/UX e Visual Design

Audit dell'applicazione **effettivamente renderizzata** (Chromium, `scripts/ui-audit.mjs`), non del solo CSS. Riferimento canonico: Studio Design System v2.0.0 (`COMPTIA-SECURITY-SY0-701`); il kit `src/ds/*` è verificato da `npm run ds:check` e non viene modificato qui.

## Metodo e copertura

- 18 rotte × 12 viewport × 2 temi = **432 pagine**, da 320×568 (verticale e orizzontale) a 2560×1440, includendo 768/1024/1280×720 (notebook a altezza ridotta).
- Per ogni pagina: overflow orizzontale e nodi che lo causano, target < 24 px, elementi a contatto (< 4 px) o sovrapposti, testo < 11 px, axe WCAG 2.2 AA (`wcag2a`, `wcag2aa`, `wcag22aa`), header a colpo d'occhio, screenshot di riferimento (320/390/768/1280/1920 chiaro; 390/1280 scuro).
- Verifiche visive a occhio su panoramica, Spot the Phish, analizzatore (320), glossario (desktop e 375) prima e dopo.

## Esito globale

| Misura                      | Risultato                                                            |
| --------------------------- | -------------------------------------------------------------------- |
| Overflow orizzontale        | **0** pagine su 432                                                  |
| Violazioni axe WCAG 2.2 AA  | **0** su 432                                                         |
| Header (hamburger / barra)  | misura adattiva corretta in tutti i viewport (fix già in `data-fit`) |
| Difetti geometrici reali    | 6 (vedi sotto), 4 corretti in questa tranche                         |
| Falsi positivi classificati | 5 (vedi sotto)                                                       |

## Difetti e stato

Priorità: **P1** compromette uso/lettura; **P2** incoerenza visibile; **P3** rifinitura. Dipendenze: nessuna, salvo dove indicato.

| ID    | Pri | Schermata                           | Difetto osservato (misurato)                                                                                                                                                                                                                                               | Impatto                                                  | Stato                                                                        |
| ----- | --- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------- |
| UX-01 | P2  | Glossario                           | Campo di ricerca e filtri di livello **a contatto** (0 px); colonna del termine di larghezza diversa a ogni riga, definizioni non allineate                                                                                                                                | Ritmo verticale e leggibilità                            | **FIXED** (`.gl-filters`, griglia a colonna fissa 15 rem, impilata < 720 px) |
| UX-02 | P2  | Glossario                           | «Vedi anche» e link «Guida» accodati sulla stessa riga senza separazione                                                                                                                                                                                                   | Link difficili da distinguere                            | **FIXED** (`.gl-extra`, una riga per blocco)                                 |
| UX-03 | P2  | Guida                               | Link «Apri la teoria dei laboratori» alto 20 px, sotto il minimo di 24 px (WCAG 2.5.8) e incoerente con le altre CTA                                                                                                                                                       | Target piccolo                                           | **FIXED** (usa `.guide-cta`)                                                 |
| UX-04 | P3  | Guide mobili (≤ 380 px)             | `code` dentro `pre` ridotto a 9,84 px (doppia riduzione)                                                                                                                                                                                                                   | Leggibilità esempi tecnici                               | **FIXED** (`.guide-article pre code{font-size:inherit}`)                     |
| UX-05 | P3  | Verifica                            | Radio nativi 13×13 px: area utile data solo dall'etichetta                                                                                                                                                                                                                 | Affordance touch                                         | **FIXED** (1,15 rem)                                                         |
| UX-06 | P3  | Panoramica                          | Nota sul progresso troppo vicina all'elenco                                                                                                                                                                                                                                | Ritmo verticale                                          | **FIXED** (`.autonomy-note`)                                                 |
| UX-07 | P3  | Intestazione di Spot the Phish      | Due link in linea nel paragrafo introduttivo, senza separazione né gerarchia                                                                                                                                                                                               | Azioni poco riconoscibili                                | TODO                                                                         |
| UX-09 | P2  | Altezze ridotte / zoom 400 %        | Header sticky = 57 px su 180 px (32 % dello schermo), rischio focus oscurato (WCAG 2.4.11)                                                                                                                                                                                 | Uso a zoom elevato e landscape                           | **FIXED** (`@media (max-height: 480px)` header statico)                      |
| UX-10 | P1  | Simulazioni BR-003/004/005 e SOC    | Classi `soc-row-sel`/`soc-note` definite solo nel chunk SOC: al caricamento diretto di una simulazione i risultati del browser apparivano come pulsanti con bordo, non come link (difetto invisibile all'audit perché la pagina condivisa aveva già caricato il chunk SOC) | Aspetto incoerente a seconda del percorso di navigazione | **FIXED** (regole spostate in `index.css`)                                   |
| UX-11 | P2  | Simulazioni (titoli)                | `h1` dentro lo stage a dimensione di default del browser (≈2× i titoli di pagina), senza spaziatura verso il testo; badge «Simulazione» del SOC senza stile                                                                                                                | Gerarchia visiva e coerenza                              | **FIXED** (`.mailmock > h1`, `.badge`)                                       |
| UX-12 | P2  | SOC                                 | Titoli/paragrafi/pulsanti del pannello senza ritmo verticale; colonna «Numero» con allineamento verticale incoerente                                                                                                                                                       | Densità e leggibilità                                    | **FIXED** (`.soc-panel …`)                                                   |
| UX-13 | P2  | Chat BR-005                         | Messaggi resi come righe di testo, non come un'app di messaggistica                                                                                                                                                                                                        | Realismo della simulazione                               | **FIXED** (bolle in/out, risposte in riga)                                   |
| UX-14 | P2  | Guide                               | Colonna articolo limitata a 48 rem: a 1280 px un terzo della pagina vuoto a destra, composizione sbilanciata, griglia concetti a 3 colonne con orfano                                                                                                                      | Equilibrio della composizione                            | **FIXED** (card a larghezza piena, testo corrente a 46 rem)                  |
| UX-15 | P3  | Marketplace/finestre simulate       | Pulsanti impilati senza spazio verticale                                                                                                                                                                                                                                   | Elementi attaccati                                       | **FIXED** (`.bw-page .ds-btn`)                                               |
| UX-16 | P3  | Verifica                            | Titolo della domanda (legend) con peso normale, poca gerarchia                                                                                                                                                                                                             | Leggibilità                                              | **FIXED** (legend 600)                                                       |
| UX-17 | P1  | Telefono virtuale (schermate scure) | Testo di chiamata/lock in grigio tenue su sfondo scuro: il colore dei paragrafi globale sovrascriveva il bianco ereditato (leggibilità quasi nulla, non rilevata da axe sul gradiente)                                                                                     | Leggibilità della simulazione di vishing                 | **FIXED** (`.ph-lock p{color:inherit}`)                                      |
| UX-08 | P3  | Intestazioni dei pulsanti           | Pulsanti lingua/tema a 2 px (progetto del kit)                                                                                                                                                                                                                             | Nessuno: è il design del kit                             | WONTFIX (kit canonico)                                                       |

### Falsi positivi dell'audit (classificati, non difetti)

- Tab dell'header a 2 px: progetto del kit.
- `span.gm-compose-btn` 0 px: decorazione `aria-hidden` nel client di posta simulato.
- Overlap «input × Cancella analisi» (analizzatore, 375 px): l'input è dentro `<details>` chiuso; il rect esiste ma non è visibile.
- Overlap `a × a` nel glossario/gioco: riquadri di link in linea che vanno a capo.
- `a 200x20` e `a 427x20` nelle guide: link in linea nel testo (esenti, WCAG 2.5.8) salvo il caso UX-03.

### Scelte accettate

- Laboratori/«Guida allo studio»: colonna di lettura limitata a 74 caratteri (misura editoriale) con spazio libero a destra: accettata per leggibilità.

## Verifiche non ancora svolte

- Zoom e altezze ridotte (UI-A2): eseguito su 73 pagine in tema chiaro (0 overflow, 0 axe); tema scuro non ripetuto.
- Confronto sistematico degli screenshot di tutte le 18 rotte con occhio umano oltre le 5 esaminate (UI-A3).
- Parità visiva IT/EN misurata (le stringhe EN sono più lunghe) (UI-A4).
- Firefox/WebKit: due difetti reali corretti (code scorrevole in Firefox, drawer fuori schermo in WebKit); suite completa da rieseguire (vedi AF-04 in ROADMAP).
