import { bi } from '../../types';

export const GAME_TEXT = {
  legitimate: bi('Legittima', 'Legitimate'),
  phishing: bi('Phishing', 'Phishing'),
  'level-based-practice-1-beginner-3': bi(
    'Allenamento per livello (1 Base → 3 Avanzato) con la spiegazione subito dopo ogni caso. Scorciatoie da tastiera: 1–3.',
    'Level-based practice (1 Beginner → 3 Advanced) with the explanation right after each case. Keyboard shortcuts: 1–3.'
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
    'Indaga le richieste di pagamento: valuta gli elementi, scegli una misura prudente e verifica con un canale separato.',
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
    'Un messaggio alla volta: guardalo, decidi che cosa fare e confronta il tuo ragionamento con la spiegazione.',
    'One message at a time: look at it, decide what to do and compare your reasoning with the explanation.'
  ),
  'more-simulations': bi('Altre simulazioni', 'More simulations'),
  'interactive-simulations-sms-calls-qr-chat': bi(
    'Preferisci scene complete con telefono e chat? Vai alle simulazioni',
    'Prefer full scenes with a phone and chats? Go to the simulations'
  ),
  'confidence-question': bi('Quanto sei sicuro della tua decisione?', 'How sure are you of your decision?'),
  'conf-low': bi('Poco: sto tirando a indovinare', 'Not very: I am guessing'),
  'conf-mid': bi('Abbastanza: ho dei dubbi', 'Fairly: I have some doubts'),
  'conf-high': bi('Molto: sono convinto', 'Very: I am convinced'),
  'consequence-title': bi(
    'Che cosa sarebbe successo con la tua scelta: ',
    'What would have happened with your choice: '
  ),
  'cons-phishing-proceed': bi(
    'Avresti dato a chi scrive ciò che voleva: un clic, un pagamento o un codice. È il momento in cui il danno comincia.',
    'You would have given the sender what they wanted: a click, a payment or a code. This is where the harm starts.'
  ),
  'cons-phishing-report': bi(
    'Hai protetto te stesso e gli altri, ma senza controllare non hai imparato se avevi ragione: la volta dopo potresti segnalare un messaggio vero.',
    'You protected yourself and others, but without checking you did not learn whether you were right: next time you might report a genuine message.'
  ),
  'cons-phishing-verify': bi(
    'La mossa più solida: un controllo su un canale tuo smaschera la truffa prima che costi qualcosa.',
    'The soundest move: a check through a channel of your own exposes the scam before it costs anything.'
  ),
  'cons-legitimate-proceed': bi(
    'Qui è andata bene, perché il messaggio era autentico. Ma la stessa abitudine con un messaggio falso sarebbe costata cara: conta il metodo, non l’esito.',
    'It went well here because the message was genuine. The same habit with a fake message would be costly: method matters, not the outcome.'
  ),
  'cons-legitimate-report': bi(
    'Nessun danno, ma hai segnalato un messaggio vero: potresti aver perso un avviso utile e sprecato attenzione che serve altrove.',
    'No harm, but you reported a genuine message: you may have missed a useful notice and spent attention needed elsewhere.'
  ),
  'cons-legitimate-verify': bi(
    'Un controllo in più su un messaggio vero costa pochi minuti e ti dà certezza: è un costo accettabile.',
    'One extra check on a genuine message costs a few minutes and gives you certainty: an acceptable cost.'
  ),
  'cons-verify-elsewhere-proceed': bi(
    'Hai deciso senza poter sapere: se il messaggio fosse stato falso, avresti pagato tu l’incertezza.',
    'You decided without being able to know: had the message been fake, you would have paid for the uncertainty.'
  ),
  'cons-verify-elsewhere-report': bi(
    'Prudente, ma può essere eccessivo: segnalare è utile se il sospetto resta dopo un controllo, non al posto del controllo.',
    'Cautious, but possibly excessive: reporting is useful if suspicion remains after a check, not instead of one.'
  ),
  'cons-verify-elsewhere-verify': bi(
    'La mossa giusta: quando il messaggio non basta per decidere, la risposta sta fuori dal messaggio.',
    'The right move: when the message is not enough to decide, the answer lies outside the message.'
  ),
  'cal-overconfident': bi(
    'Eri molto sicuro, ma il criterio è diverso: è il segnale più utile di questo caso. Una sicurezza alta senza verifica è il punto debole che i truffatori sfruttano.',
    'You were very sure, but the criterion differs: this is the most useful signal of this case. High confidence without a check is the weak spot scammers exploit.'
  ),
  'cal-underconfident': bi(
    'Avevi ragione anche se non eri sicuro: fidati un po’ di più del metodo che hai usato e conferma con una verifica.',
    'You were right even though you were unsure: trust the method you used a little more, and confirm with a check.'
  ),
  'cal-doubt': bi(
    'Il dubbio era giustificato: quando non sei sicuro, verificare fuori dal messaggio è la mossa che ti protegge.',
    'Your doubt was justified: when you are not sure, checking outside the message is the move that protects you.'
  ),
  'cal-well': bi(
    'Sicurezza e risposta coincidono. Ricorda comunque che l’assenza di segnali sospetti non dimostra che un messaggio sia sicuro.',
    'Confidence and answer match. Remember that the absence of suspicious signals does not prove a message is safe.'
  ),
  'settings-summary': bi('Modalità e filtri', 'Mode and filters'),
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
  'evidence-limit': bi('Che cosa non dimostra: ', 'What it does not prove: '),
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
  'simulated-message-telemetry': bi('Dati simulati del messaggio', 'Simulated message data'),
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
      `La tua scelta differiva (${label}): confronta gli elementi qui sotto.`,
      `Your pick differed (${label}): review the evidence below.`
    )
};
