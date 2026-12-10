import { bi } from '../../types';

export const ROMANCE_SIM_TEXT = {
  chat: bi('Chat', 'Chat'),
  'elenas-profile': bi('Profilo di Elena', 'Elena’s profile'),
  platform: bi('Piattaforma', 'Platform'),
  'authorized-register': bi('Registro autorizzati', 'Authorized register'),
  'message-your-sister': bi('Scrivi a tua sorella', 'Message your sister'),
  simulation: bi('Simulazione', 'Simulation'),
  'an-online-acquaintance-and-an-offer': bi(
    'Una conoscenza online e una proposta',
    'An online acquaintance and an offer'
  ),
  'a-fake-scene-with-invented-people': bi(
    'Una scena finta con persone, piattaforma e registro inventati: nessun messaggio parte e nessun pagamento avviene.',
    'A fake scene with invented people, platform and register: no message is sent and no payment happens.'
  ),
  'in-the-scene-you-have-been': bi(
    'Nella scena: scrivi da giorni con una persona conosciuta online e senti di fidarti. Fai passare i giorni e osserva cosa cambia.',
    'In the scene: you have been writing for days with someone you met online and you feel you trust them. Let the days pass and watch what changes.'
  ),
  'simulated-scene': bi('Scena simulata', 'Simulated scene'),
  tools: bi('Strumenti', 'Tools'),
  conversation: bi('Conversazione', 'Conversation'),
  'go-to-the-next-day': bi('Passa al giorno dopo', 'Go to the next day'),
  'propose-a-video-call': bi('Proponi una videochiamata', 'Propose a video call'),
  'keep-getting-to-know-her-carefully': bi(
    'Continua a conoscerla, con prudenza',
    'Keep getting to know her, carefully'
  ),
  'block-and-report': bi('Blocca e segnala', 'Block and report'),
  'i-need-to-think-keep-chatting': bi('«Ci devo pensare», continuo a scrivere', '“I need to think”, keep chatting'),
  'photo-of-a-smiling-woman-among': bi(
    'Foto di una donna sorridente tra gli scaffali di una biblioteca. Iscritta all’app d’incontri.',
    'Photo of a smiling woman among library shelves. Member of the dating app.'
  ),
  'photo-of-a-smiling-woman-on': bi(
    'Foto di una donna sorridente su un ponte di nave. Iscritta all’app d’incontri.',
    'Photo of a smiling woman on a ship deck. Member of the dating app.'
  ),
  'search-the-image-elsewhere': bi('Cerca l’immagine altrove', 'Search the image elsewhere'),
  'profile-age': bi('Età del profilo', 'Profile age'),
  'no-platform-has-been-named-in': bi(
    'Nella conversazione nessuna piattaforma è stata nominata: non c’è nulla da aprire.',
    'No platform has been named in the conversation: there is nothing to open.'
  ),
  'deposit-250': bi('Deposita 250 €', 'Deposit €250'),
  'public-register-of-authorized-intermediaries': bi(
    'Registro pubblico degli intermediari autorizzati',
    'Public register of authorized intermediaries'
  ),
  'search-the-named-platform': bi('Cerca la piattaforma nominata', 'Search the named platform'),
  'nothing-to-search-yet-no-platform': bi(
    'Per ora non c’è nulla da cercare: nessuna piattaforma è stata nominata.',
    'Nothing to search yet: no platform has been named.'
  ),
  'message-to-your-sister': bi('Messaggio a tua sorella', 'Message to your sister'),
  'tell-her-what-you-were-offered': bi('Raccontale cosa ti hanno proposto', 'Tell her what you were offered')
} as const;
