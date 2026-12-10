import { bi } from '../../types';

export const CHAT_MOCK_TEXT = {
  'here-report-and-block-would-be': bi(
    'Qui «Segnala e blocca» sarebbe una mossa sensata se il messaggio ti sembra sospetto. In questa simulazione non parte nulla.',
    'Here “Report and block” would be a sensible move if the message looks suspicious. Nothing is sent in this simulation.'
  ),
  'what-it-is': bi('Che cos’è: ', 'What it is: '),
  'in-this-chat': bi('In questa chat: ', 'In this chat: '),
  'what-you-do': bi('Che cosa fai: ', 'What you do: '),
  simulation: bi('Simulazione', 'Simulation'),
  done: bi(' (fatto)', ' (done)'),
  'simulated-phone': bi('Telefono simulato', 'Simulated phone'),
  simulated: bi('simulato', 'simulated'),
  'chat-simulated': bi('Chat · simulata', 'Chat · simulated'),
  more: bi('Altro', 'More'),
  'contact-info': bi('Info contatto', 'Contact info'),
  'report-and-block': bi('Segnala e blocca', 'Report and block'),
  search: bi('Cerca', 'Search'),
  mute: bi('Silenzia', 'Mute'),
  'saved-in-your-contacts': bi('Salvato nei tuoi contatti.', 'Saved in your contacts.'),
  'not-in-your-contacts': bi('Non è nei tuoi contatti.', 'Not in your contacts.'),
  hide: bi('Nascondi', 'Hide'),
  play: bi('Ascolta', 'Play'),
  destination: bi('Destinazione: ', 'Destination: '),
  'tap-a-link-to-see-where': bi('Tocca un link per vedere dove porta', 'Tap a link to see where it goes'),
  'you-are-about-to-reply-to': bi('Stai per rispondere a questo contatto…', 'You are about to reply to this contact…'),
  'text-message': bi('Messaggio di testo', 'Text message'),
  'type-a-message': bi('Scrivi un messaggio', 'Type a message')
} as const;

/** Messages with values filled in: each returns both languages. */
export const CHAT_MOCK_FMT = {
  participants: (p0: string | number) => bi(`${p0} partecipanti`, `${p0} participants`),
  theLinkIsShortened: (p0: string | number) =>
    bi(
      `Il link è accorciato (${p0}): la destinazione vera non si vede finché non lo apri. È già un motivo per fermarsi.`,
      `The link is shortened (${p0}): the real destination is hidden until you open it. That alone is a reason to stop.`
    ),
  theLinkGoesTo: (p0: string | number) =>
    bi(
      `Il link porta a ${p0}. Confronta questo nome con il sito che conosci: è lo stesso?`,
      `The link goes to ${p0}. Compare this name with the site you know: is it the same?`
    ),
  doesNothingInThe: (p0: string | number, p1: string | number) =>
    bi(`${p0}: nel telefono simulato non fa nulla.`, `${p1}: does nothing in the simulated phone.`)
};
