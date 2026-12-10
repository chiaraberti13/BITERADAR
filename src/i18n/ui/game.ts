import { bi } from '../../types';

export const GAME_TEXT = {
  legitimate: bi('Legittima', 'Legitimate'),
  phishing: bi('Phishing', 'Phishing'),
  'level-based-practice-1-beginner-3': bi(
    'Allenamento per livello (1 Base → 3 Avanzato) con telemetria email, scorciatoie tasti 1–3 e spiegazione immediata.',
    'Level-based practice (1 Beginner → 3 Advanced) with email telemetry, 1–3 keyboard shortcuts and immediate reasoning.'
  ),
  'one-shared-daily-case-synced-in': bi(
    'Un caso comune al giorno sincronizzato in UTC, ideale per un rapido controllo quotidiano in team.',
    'One shared daily case synced in UTC — ideal for a quick daily team check-in.'
  ),
  '9-case-awareness-protocol-blind-pre': bi(
    'Protocollo a 9 casi: Pre-test (1–3 senza feedback), Allenamento guidato (4–6) e Post-test (7–9 senza feedback) per confrontare i punteggi.',
    '9-case awareness protocol: blind Pre-test (1–3), guided Practice (4–6) and blind Post-test (7–9) to compare scores.'
  ),
  'investigate-payment-requests-assess-evidence-choose': bi(
    'Indaga le richieste di pagamento: valuta le evidenze, scegli una misura prudente e verifica fuori banda.',
    'Investigate payment requests: assess evidence, choose a safe action and verify out of band.'
  ),
  'level-1-foundations-links-iban-otp': bi(
    'Livello 1 · Fondamenta (link, IBAN, OTP, conferme)',
    'Level 1 · Foundations (links, IBAN, OTP, confirmations)'
  ),
  'level-2-context-bec-mailing-lists': bi(
    'Livello 2 · Contesto (BEC, mailing list, inoltri, allegati)',
    'Level 2 · Context (BEC, mailing lists, forwarding, files)'
  ),
  'level-3-technical-idn-punycode-arc': bi(
    'Livello 3 · Tecnico (IDN Punycode, ARC, trust boundary)',
    'Level 3 · Technical (IDN Punycode, ARC, trust boundary)'
  ),
  'image-unavailable': bi('Immagine non disponibile.', 'Image unavailable.'),
  'headers-auth-triage': bi('Header, Auth & Triage', 'Headers, Auth & Triage'),
  'bec-payments-certified-mail': bi('BEC, Pagamenti & PEC', 'BEC, Payments & Certified Mail'),
  'links-idn-attachments': bi('Link, IDN & Allegati', 'Links, IDN & Attachments'),
  'practise-spotting-a-scam-in-email': bi(
    'Allenati a riconoscere una truffa in email, SMS o chat: osserva gli indizi, decidi che cosa fare e confronta il tuo ragionamento con la spiegazione.',
    'Practise spotting a scam in email, SMS or chat: look at the clues, decide what to do and compare your reasoning with the explanation.'
  ),
  'more-simulations': bi('Altre simulazioni', 'More simulations'),
  'interactive-simulations-sms-calls-qr-chat': bi(
    'Simulazioni interattive: SMS, chiamate, QR, chat e altre, in modalità cittadino e analista',
    'Interactive simulations: SMS, calls, QR, chat and more, in citizen and analyst modes'
  ),
  'close-the-explanation': bi('Chiudi la spiegazione', 'Close the explanation'),
  'how-does-it-work': bi('Come funziona?', 'How does it work?'),
  'the-four-steps': bi('I quattro passi', 'The four steps'),
  mode: bi('Modalità', 'Mode'),
  practice: bi('Allenamento', 'Practice'),
  challenge: bi('Sfida', 'Challenge'),
  campaign: bi('Campagna', 'Campaign'),
  'bec-investigation': bi('Indagine BEC', 'BEC investigation'),
  'message-type': bi('Tipo di messaggio', 'Message type'),
  'all-email-sms-chat': bi('Tutti (email, SMS, chat)', 'All (email, SMS, chat)'),
  'email-only-webmail': bi('Solo email (webmail)', 'Email only (webmail)'),
  'sms-only-phone': bi('Solo SMS (telefono)', 'SMS only (phone)'),
  'whatsapp-only-phone': bi('Solo WhatsApp (telefono)', 'WhatsApp only (phone)'),
  'messenger-only-phone': bi('Solo Messenger (telefono)', 'Messenger only (phone)'),
  'qr-codes-only-all-levels': bi('Solo QR code (tutti i livelli)', 'QR codes only (all levels)'),
  'telegram-only-phone': bi('Solo Telegram (telefono)', 'Telegram only (phone)'),
  difficulty: bi('Difficoltà', 'Difficulty'),
  'session-complete': bi('Sessione completata', 'Session complete'),
  'badge-campaign-complete': bi('Badge · Campagna completata', 'Badge · Campaign complete'),
  review: bi('Ripassa', 'Review'),
  'review-session-cases': bi('Rivedi i casi della sessione', 'Review session cases'),
  'your-pick': bi('Tua risposta', 'Your pick'),
  criterion: bi('Criterio', 'Criterion'),
  'why-it-matters': bi('Perché conta: ', 'Why it matters: '),
  'evidence-limit': bi('Limite dell’evidenza: ', 'Evidence limit: '),
  'safe-action': bi('Azione sicura: ', 'Safe action: '),
  'what-finding-would-change-the-next': bi(
    'Quale riscontro cambierebbe il prossimo passo? ',
    'What finding would change the next step? '
  ),
  guide: bi('Guida', 'Guide'),
  restart: bi('Ricomincia', 'Restart'),
  'advance-to-level': bi('Passa al livello ', 'Advance to level '),
  scenario: bi('Scenario', 'Scenario'),
  'data-summary-table-optional': bi('Riepilogo dei dati in tabella (facoltativo)', 'Data summary table (optional)'),
  'simulated-message-telemetry': bi('Telemetria simulata del messaggio', 'Simulated message telemetry'),
  'in-the-message-at-the-top': bi(
    'Nel messaggio: in cima, accanto all’oggetto. Spesso vedi solo il nome; per l’indirizzo tocca il nome o passaci il mouse.',
    'In the message: at the top, next to the subject. You often see only the name; tap or hover the name to see the address.'
  ),
  'almost-invisible-it-appears-only-when': bi(
    'Quasi invisibile: compare solo quando premi «Rispondi» (l’indirizzo nel campo destinatario) o nel sorgente.',
    'Almost invisible: it appears only when you press “Reply” (the address in the recipient field) or in the source.'
  ),
  'only-in-the-source-show-original': bi(
    'Solo nel sorgente (Mostra originale / Visualizza sorgente).',
    'Only in the source (Show original / View source).'
  ),
  'auth-summary': bi('Auth (riepilogo)', 'Auth (summary)'),
  'only-in-the-source-the-authentication': bi(
    'Solo nel sorgente: riga «Authentication-Results». Gmail la riassume in «Mostra originale» con SPF/DKIM/DMARC PASS o FAIL.',
    'Only in the source: the “Authentication-Results” line. Gmail summarises it in “Show original” as SPF/DKIM/DMARC PASS or FAIL.'
  ),
  'hover-the-link-without-clicking-the': bi(
    'Passa il mouse sul link (senza cliccare): l’indirizzo vero appare in basso a sinistra. Da telefono, tieni premuto il link.',
    'Hover the link (without clicking): the real address shows at the bottom left. On a phone, long-press the link.'
  ),
  attachment: bi('Allegato', 'Attachment'),
  'in-the-message-the-attachment-list': bi(
    'Nel messaggio: elenco degli allegati sotto il testo, con nome e dimensione.',
    'In the message: the attachment list under the text, with name and size.'
  ),
  context: bi('Contesto', 'Context'),
  'not-written-in-the-message-you': bi(
    'Non è scritto nel messaggio: lo sai tu (hai richiesto tu l’operazione? conosci questa persona?).',
    'Not written in the message: you know it (did you start this? do you know this person?).'
  ),
  'what-is-the-difference-between-the': bi(
    'Che differenza c’è tra le tre risposte?',
    'What is the difference between the three answers?'
  ),
  'shortcuts-1-legitimate-2-phishing-3': bi(
    'Tasti rapidi: 1 Legittima · 2 Phishing · 3 Dati insufficienti',
    'Shortcuts: 1 Legitimate · 2 Phishing · 3 Insufficient evidence'
  ),
  'what-do-these-steps-mean': bi('Che cosa significano questi passi?', 'What do these steps mean?'),
  'reasoned-answer': bi('Risposta motivata', 'Reasoned answer'),
  'decision-aligned-with-forensic-criteria': bi(
    'Valutazione allineata al criterio forense.',
    'Decision aligned with forensic criteria.'
  ),
  'view-result': bi('Vedi risultato', 'View result'),
  'next-case': bi('Prossimo caso', 'Next case'),
  'deep-dive-in-the-technical-guide': bi('Approfondisci nella guida tecnica', 'Deep dive in the technical guide'),
  copied: bi('Copiato', 'Copied'),
  'copy-the-text-above': bi('Copia il testo qui sopra.', 'Copy the text above.'),
  'copy-result': bi('Copia risultato', 'Copy result')
} as const;

/** Messages with values filled in: each returns both languages. */
export const GAME_FMT = {
  pickDiffered: (label: string) =>
    bi(
      `La tua scelta differiva (${label}): confronta le evidenze qui sotto.`,
      `Your pick differed (${label}): review the evidence below.`
    )
};
