import { bi } from '../../types';

export const MARKET_SIM_TEXT = {
  'appropriate-decision': bi('Decisione appropriata', 'Appropriate decision'),
  'prudent-but-incomplete': bi('Decisione prudente, ma incompleta', 'Prudent, but incomplete'),
  'potentially-risky-decision': bi('Decisione potenzialmente rischiosa', 'Potentially risky decision'),
  listing: bi('Annuncio', 'Listing'),
  seller: bi('Venditore', 'Seller'),
  chat: bi('Chat', 'Chat'),
  help: bi('Aiuto', 'Help'),
  'image-search': bi('Ricerca immagine', 'Image search'),
  simulation: bi('Simulazione', 'Simulation'),
  'marketplace-a-listing-and-a-seller': bi(
    'Marketplace · un annuncio e un venditore',
    'Marketplace · a listing and a seller'
  ),
  'a-fake-marketplace-app-with-invented': bi(
    'Un’app di compravendita finta con nomi inventati: nessun pagamento e nessun messaggio reale.',
    'A fake marketplace app with invented names: no real payment or message.'
  ),
  perspective: bi('Prospettiva', 'Perspective'),
  'in-the-scene': bi('Nella scena', 'In the scene'),
  'look-like-an-analyst': bi('Guarda come un analista', 'Look like an analyst'),
  'in-the-scene-you-want-to': bi(
    'Nella scena: vuoi comprare una bici usata; decidi come procedere con il venditore.',
    'In the scene: you want to buy a used bike; decide how to proceed with the seller.'
  ),
  'simulated-marketplace-app': bi('App marketplace simulata', 'Simulated marketplace app'),
  sections: bi('Sezioni', 'Sections'),
  'seller-2': bi('venditore', 'seller'),
  'compare-the-price': bi('Confronta il prezzo', 'Compare the price'),
  price: bi('Prezzo', 'Price'),
  'against-an-average-of': bi('contro una media di', 'against an average of'),
  'buy-with-protected-payment': bi('Acquista con Pagamento Protetto', 'Buy with Protected Payment'),
  'report-seller': bi('Segnala venditore', 'Report seller'),
  'leave-the-listing': bi('Esci dall’annuncio', 'Leave the listing'),
  conversation: bi('Conversazione', 'Conversation'),
  you: bi('Tu', 'You'),
  note: bi('Annota', 'Note'),
  'preview-the-link': bi('Anteprima del collegamento', 'Preview the link'),
  'link-preview': bi('Anteprima del collegamento', 'Link preview'),
  destination: bi('Destinazione', 'Destination'),
  open: bi('Apri', 'Open'),
  cancel: bi('Annulla', 'Cancel'),
  'leave-the-conversation': bi('Lascia la conversazione', 'Leave the conversation'),
  'help-centre': bi('Centro assistenza', 'Help centre'),
  'reverse-image-search-simulated': bi('Ricerca inversa dell’immagine (simulata)', 'Reverse image search (simulated)'),
  'search-the-photo': bi('Cerca la foto', 'Search the photo'),
  'evidence-notebook': bi('Taccuino delle evidenze', 'Evidence notebook'),
  'use-the-apps-tools-to-collect': bi(
    'Usa gli strumenti dell’app per raccogliere osservazioni.',
    'Use the app’s tools to collect observations.'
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
  'you-checked-the-platforms-official-rule': bi(
    'Hai verificato la regola ufficiale della piattaforma.',
    'You checked the platform’s official rule.'
  ),
  'the-platforms-official-rule-was-not': bi(
    'Manca la verifica della regola ufficiale della piattaforma.',
    'The platform’s official rule was not checked.'
  ),
  'related-concepts': bi('Concetti associati', 'Related concepts'),
  'repeat-simulation': bi('Ripeti simulazione', 'Repeat simulation')
} as const;
