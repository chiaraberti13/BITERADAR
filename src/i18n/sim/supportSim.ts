import { bi } from '../../types';

export const SUPPORT_SIM_TEXT = {
  'social-network': bi('Rete sociale', 'Social network'),
  'direct-messages': bi('Messaggi privati', 'Direct messages'),
  'banks-official-site': bi('Sito ufficiale della banca', 'Bank’s official site'),
  simulation: bi('Simulazione', 'Simulation'),
  'bank-support-on-social-media': bi('Supporto della banca sui social', 'Bank support on social media'),
  'a-fake-scene-with-an-invented': bi(
    'Una scena finta con banca, account e sito inventati: nessun messaggio parte e nessun pagamento avviene.',
    'A fake scene with an invented bank, accounts and site: no message is sent and no payment happens.'
  ),
  'in-the-scene-you-have-a': bi(
    'Nella scena: hai un problema con l’app della banca e lo hai scritto pubblicamente; qualcuno ti ha già risposto.',
    'In the scene: you have a problem with the bank app and posted about it publicly; someone has already replied.'
  ),
  'simulated-scene': bi('Scena simulata', 'Simulated scene'),
  tools: bi('Strumenti', 'Tools'),
  'post-and-replies': bi('Post e risposte', 'Post and replies'),
  'replying-account-card': bi('Scheda dell’account che risponde', 'Replying account card'),
  'account-age': bi('Età dell’account', 'Account age'),
  'report-the-account': bi('Segnala l’account', 'Report the account'),
  'ignore-the-reply': bi('Ignora la risposta', 'Ignore the reply'),
  'examine-the-request': bi('Esamina la richiesta', 'Examine the request'),
  'follow-the-messages-instructions': bi('Segui le istruzioni del messaggio', 'Follow the message’s instructions'),
  'open-the-contact-us-page': bi('Apri la pagina «Contatti»', 'Open the “Contact us” page')
} as const;
