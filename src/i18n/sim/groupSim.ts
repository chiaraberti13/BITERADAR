import { bi } from '../../types';

export const GROUP_SIM_TEXT = {
  group: bi('Gruppo', 'Group'),
  'giulias-card': bi('Scheda di Giulia', 'Giulia’s card'),
  contacts: bi('Rubrica', 'Contacts'),
  simulation: bi('Simulazione', 'Simulation'),
  'a-message-in-the-parents-group': bi('Un messaggio nel gruppo dei genitori', 'A message in the parents’ group'),
  'a-fake-scene-with-invented-people': bi(
    'Una scena finta con persone e domini inventati: nessun messaggio parte e nessun collegamento si apre.',
    'A fake scene with invented people and domains: no message is sent and no link opens.'
  ),
  'in-the-scene-in-the-parents': bi(
    'Nella scena: nel gruppo dei genitori una persona che conosci chiede un voto e un codice.',
    'In the scene: in the parents’ group someone you know asks for a vote and a code.'
  ),
  'simulated-scene': bi('Scena simulata', 'Simulated scene'),
  sections: bi('Sezioni', 'Sections'),
  'group-conversation': bi('Conversazione di gruppo', 'Group conversation'),
  'open-the-link-preview': bi('Apri l’anteprima del collegamento', 'Open the link preview'),
  'see-who-wrote-the-code': bi('Controlla chi ha scritto il codice', 'See who wrote the code'),
  'link-preview': bi('Anteprima del collegamento', 'Link preview'),
  'open-the-link': bi('Apri il collegamento', 'Open the link'),
  close: bi('Chiudi', 'Close'),
  'alert-the-admin-and-the-group': bi('Avvisa l’amministratore e il gruppo', 'Alert the admin and the group'),
  'leave-the-group': bi('Esci dal gruppo', 'Leave the group'),
  'examine-the-message': bi('Esamina il messaggio', 'Examine the message'),
  'time-and-device': bi('Orario e dispositivo', 'Time and device'),
  'call-giulia-saved-number': bi('Chiama Giulia (numero salvato)', 'Call Giulia (saved number)')
} as const;
