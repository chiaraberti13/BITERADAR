import { bi } from '../../types';

export const CHAT_SIM_TEXT = {
  chat: bi('Chat', 'Chat'),
  'contact-card': bi('Scheda contatto', 'Contact card'),
  contacts: bi('Rubrica', 'Contacts'),
  simulation: bi('Simulazione', 'Simulation'),
  'messaging-app-a-new-number': bi('App di messaggistica · un numero nuovo', 'Messaging app · a new number'),
  'a-fake-chat-app-with-invented': bi(
    'Un’app di chat finta con numeri e nomi inventati: nessun messaggio, chiamata o bonifico è reale.',
    'A fake chat app with invented numbers and names: no message, call or transfer is real.'
  ),
  'in-the-scene-you-receive-a': bi(
    'Nella scena: ricevi un messaggio da un numero nuovo che si presenta come tua madre.',
    'In the scene: you receive a message from a new number presenting itself as your mother.'
  ),
  'simulated-messaging-app': bi('App di messaggistica simulata', 'Simulated messaging app'),
  sections: bi('Sezioni', 'Sections'),
  'conversation-with': bi('Conversazione con', 'Conversation with'),
  conversation: bi('Conversazione', 'Conversation'),
  you: bi('Tu', 'You'),
  note: bi('Annota', 'Note'),
  'open-the-bank-app': bi('Apri l’app della banca', 'Open the bank app'),
  transfer: bi('Bonifico', 'Transfer'),
  'transfer-to': bi('Bonifico a', 'Transfer to'),
  'confirm-transfer': bi('Conferma bonifico', 'Confirm transfer'),
  cancel: bi('Annulla', 'Cancel'),
  'block-and-report': bi('Blocca e segnala', 'Block and report'),
  'leave-the-conversation': bi('Lascia la conversazione', 'Leave the conversation'),
  call: bi('Chiama', 'Call')
} as const;
