import { bi } from '../../types';

export const VOICE_SIM_TEXT = {
  chat: bi('Chat', 'Chat'),
  'number-card': bi('Scheda del numero', 'Number card'),
  contacts: bi('Rubrica', 'Contacts'),
  simulation: bi('Simulazione', 'Simulation'),
  'a-voice-note-from-a-relative': bi('Una nota vocale da un familiare', 'A voice note from a relative'),
  'a-fake-scene-with-invented-people': bi(
    'Una scena finta con persone e numeri inventati: nessun audio viene riprodotto, nessun messaggio parte e nessun pagamento avviene.',
    'A fake scene with invented people and numbers: no audio is played, no message is sent and no payment happens.'
  ),
  'in-the-scene-you-are-marcos': bi(
    'Nella scena: sei la nonna di Marco e ricevi una nota vocale con la sua voce da un numero che non conosci.',
    'In the scene: you are Marco’s grandmother and you receive a voice note in his voice from a number you do not know.'
  ),
  'simulated-scene': bi('Scena simulata', 'Simulated scene'),
  sections: bi('Sezioni', 'Sections'),
  conversation: bi('Conversazione', 'Conversation'),
  'play-the-voice-note': bi('Ascolta la nota vocale', 'Play the voice note'),
  'ask-for-the-family-code-word': bi('Chiedi la parola d’ordine di famiglia', 'Ask for the family code word'),
  'analyze-the-audio': bi('Analizza l’audio', 'Analyze the audio'),
  'make-the-600-transfer': bi('Fai il bonifico da 600 €', 'Make the €600 transfer'),
  'block-and-report': bi('Blocca e segnala', 'Block and report'),
  'reply-where-are-you-what-do': bi('Rispondi «Dove sei? Cosa serve?»', 'Reply “Where are you? What do you need?”'),
  'check-the-number': bi('Controlla il numero', 'Check the number'),
  'call-marco-saved-number': bi('Chiama Marco (numero salvato)', 'Call Marco (saved number)'),
  'call-marcos-father': bi('Chiama il padre di Marco', 'Call Marco’s father')
} as const;
