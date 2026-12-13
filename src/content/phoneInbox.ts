import { bi, type Localized } from '../types';

/**
 * AN-20 — interface realism for the virtual phone (BR-001).
 *
 * A real Messages app shows an inbox of conversations, and a real lock screen
 * shows a stack of notifications. In isolation a single scam SMS is easy to
 * spot; in a realistic inbox it sits next to ordinary, legitimate messages, so
 * the learner has to recognise it in context.
 *
 * These benign threads are inert and read-only: they carry no links to open and
 * no decision to take. They are synthetic (invented people, a reserved `.example`
 * bank) and bilingual. Each one ends with a short teaching note that says why it
 * is benign AND what would still be worth watching — never a verdict that "no
 * signals" proves safety.
 */
export interface InboxThread {
  id: 'friend' | 'bank';
  /** App/name shown in the list and the thread header. */
  contact: Localized;
  /** One-line context under the name (e.g. "saved contact"). */
  sub: Localized;
  /** Synthetic clock time, shown in the list and on the lock screen. */
  time: string;
  /** Short last-message preview for the inbox row. */
  preview: Localized;
  /** The read-only exchange, oldest first. */
  messages: Localized[];
  /** Teaching note: why it is benign, and what to still watch for. */
  note: Localized;
}

export const INBOX_THREADS: readonly InboxThread[] = [
  {
    id: 'bank',
    contact: bi('BancaDemo', 'DemoBank'),
    sub: bi('codice richiesto da te', 'code you just requested'),
    time: '08:55',
    preview: bi('Il tuo codice è 492013. Non condividerlo.', 'Your code is 492013. Do not share it.'),
    messages: [
      bi(
        'BancaDemo: il tuo codice di accesso è 492013. Scade tra 5 minuti. Non comunicarlo a nessuno e non inserirlo in pagine aperte da un link.',
        'DemoBank: your login code is 492013. It expires in 5 minutes. Do not tell it to anyone and do not enter it in pages opened from a link.'
      )
    ],
    note: bi(
      'È un codice che hai richiesto tu per entrare nella tua banca, senza link da cliccare: è legittimo. Il segnale di allarme non è il codice in sé, ma chi te lo chiede o un link che ti invita a digitarlo. Una banca vera non ti chiede mai di comunicare o reinserire il codice altrove.',
      'This is a code you requested yourself to sign in to your bank, with no link to click: it is legitimate. The warning sign is not the code itself, but anyone who asks you for it or a link inviting you to type it in. A real bank never asks you to share or re-enter the code elsewhere.'
    )
  },
  {
    id: 'friend',
    contact: bi('Giulia', 'Giulia'),
    sub: bi('contatto salvato', 'saved contact'),
    time: '08:41',
    preview: bi('Ci vediamo alle 18 al cinema?', 'See you at 6 at the cinema?'),
    messages: [
      bi('Ciao! Ci vediamo alle 18 davanti al cinema?', 'Hi! See you at 6 in front of the cinema?'),
      bi('Perfetto, porto io i biglietti.', 'Perfect, I’ll bring the tickets.')
    ],
    note: bi(
      'Messaggio fra contatti salvati, senza link né richieste: non c’è nulla da verificare. Diffida però se un «amico» chiede all’improvviso soldi, codici o un bonifico urgente: l’account potrebbe essere stato rubato, e allora la verifica si fa con una chiamata o di persona.',
      'A message between saved contacts, with no link and no request: there is nothing to check. Still, be wary if a “friend” suddenly asks for money, codes or an urgent transfer: the account may have been stolen, and then you verify with a call or in person.'
    )
  }
];
