import { bi } from '../../types';

export const BROWSER_SIM_TEXT = {
  'appropriate-decision': bi('Decisione appropriata', 'Appropriate decision'),
  'prudent-but-incomplete': bi('Decisione prudente, ma incompleta', 'Prudent, but incomplete'),
  'potentially-risky-decision': bi('Decisione potenzialmente rischiosa', 'Potentially risky decision'),
  simulation: bi('Simulazione', 'Simulation'),
  'virtual-browser-ad-and-portal': bi('Browser virtuale · annuncio e portale', 'Virtual browser · ad and portal'),
  'a-fake-browser-with-invented-sites': bi(
    'Un browser finto con siti e brand inventati: nessuna pagina viene caricata davvero e nessun dato viene inviato.',
    'A fake browser with invented sites and brands: no page is really loaded and no data is sent.'
  ),
  perspective: bi('Prospettiva', 'Perspective'),
  'in-the-scene': bi('Nella scena', 'In the scene'),
  'look-like-an-analyst': bi('Guarda come un analista', 'Look like an analyst'),
  'in-the-scene-choose-how-to': bi(
    'Nella scena: scegli come raggiungere e usare il portale della tua banca.',
    'In the scene: choose how to reach and use your bank’s portal.'
  ),
  'simulated-browser': bi('Browser simulato', 'Simulated browser'),
  'back-to-results': bi('Indietro ai risultati', 'Back to results'),
  address: bi('Indirizzo', 'Address'),
  go: bi('Vai', 'Go'),
  'page-info': bi('Info pagina', 'Page info'),
  passwords: bi('Password', 'Passwords'),
  'domain-age': bi('Età dominio', 'Domain age'),
  bookmarks: bi('Segnalibri', 'Bookmarks'),
  'results-for': bi('Risultati per', 'Results for'),
  sponsored: bi('Sponsorizzato', 'Sponsored'),
  'why-am-i-seeing-this-ad': bi('Perché vedo questo annuncio', 'Why am I seeing this ad'),
  'report-ad': bi('Segnala annuncio', 'Report ad'),
  'close-the-tab': bi('Chiudi la scheda', 'Close the tab'),
  'sign-in': bi('Accedi', 'Sign in'),
  'demonstration-fields-enter-no-real-data': bi(
    'Campi dimostrativi: nessun dato reale va inserito e nulla viene inviato.',
    'Demonstration fields: enter no real data; nothing is sent.'
  ),
  user: bi('Utente', 'User'),
  password: bi('Password', 'Password'),
  'page-not-found-simulated': bi('Pagina non trovata (simulata).', 'Page not found (simulated).'),
  'evidence-notebook': bi('Taccuino delle evidenze', 'Evidence notebook'),
  'use-the-browser-tools-to-collect': bi(
    'Usa gli strumenti del browser per raccogliere osservazioni.',
    'Use the browser tools to collect observations.'
  ),
  'what-cannot-be-inferred': bi('cosa non si può dedurre', 'what cannot be inferred'),
  hypothesis: bi('Ipotesi', 'Hypothesis'),
  'suspicious-to-verify': bi('Sospetto da verificare', 'Suspicious, to verify'),
  'probably-legitimate': bi('Probabilmente legittimo', 'Probably legitimate'),
  'insufficient-data': bi('Dati insufficienti', 'Insufficient data'),
  confidence: bi('Confidenza', 'Confidence'),
  low: bi('Bassa', 'Low'),
  medium: bi('Media', 'Medium'),
  high: bi('Alta', 'High'),
  'record-the-hypothesis': bi('Registra l’ipotesi', 'Record the hypothesis'),
  'hypothesis-recorded': bi('Ipotesi registrata', 'Hypothesis recorded'),
  'analyst-review': bi('Revisione dell’analista', 'Analyst review'),
  'calibrated-confidence': bi('Confidenza calibrata.', 'Calibrated confidence.'),
  'confidence-too-high-for-the-evidence': bi(
    'Confidenza troppo alta per le evidenze raccolte.',
    'Confidence too high for the evidence collected.'
  ),
  'the-hypothesis-stays-a-hypothesis-not': bi(
    'L’ipotesi resta un’ipotesi, non una prova.',
    'The hypothesis stays a hypothesis, not proof.'
  ),
  'a-legitimacy-hypothesis-is-not-supported': bi(
    'Un’ipotesi di legittimità non è sostenuta da queste evidenze.',
    'A legitimacy hypothesis is not supported by this evidence.'
  ),
  'you-verified-through-an-independent-channel': bi(
    'Hai verificato da un canale indipendente.',
    'You verified through an independent channel.'
  ),
  'an-independent-channel-check-is-missing': bi(
    'Manca una verifica da un canale indipendente.',
    'An independent-channel check is missing.'
  ),
  'related-concepts': bi('Concetti associati', 'Related concepts'),
  'repeat-simulation': bi('Ripeti simulazione', 'Repeat simulation')
} as const;
