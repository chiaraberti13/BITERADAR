import { bi } from '../../types';

export const PATTERNS_TEXT = {
  title: bi('Dove ti capita di inciampare', 'Where you tend to slip'),
  lead: bi(
    'Calcolato solo dai tuoi tentativi, su questo dispositivo. Non è un voto: indica che cosa allenare.',
    'Worked out only from your attempts, on this device. It is not a grade: it shows what to practise.'
  ),
  'acted-title': bi(
    'Hai agito su una richiesta falsa senza verificare',
    'You acted on a fake request without checking'
  ),
  'acted-body': bi(
    'Succede a tutti quando c’è fretta. Il gesto che aiuta: prima di cliccare, pagare o dare un codice, controllare da un canale tuo.',
    'It happens to everyone when there is hurry. The gesture that helps: before clicking, paying or giving a code, check through a channel of your own.'
  ),
  'skipped-check-title': bi(
    'Hai evitato il rischio, ma senza verificare',
    'You avoided the risk, but without checking'
  ),
  'skipped-check-body': bi(
    'Segnalare, ignorare o uscire protegge, ma non ti dice se avevi ragione. Con una verifica in più impari a distinguere il vero dal falso.',
    'Reporting, ignoring or leaving protects you, but does not tell you if you were right. One more check teaches you to tell real from fake.'
  ),
  'lucky-title': bi(
    'Hai agito su un messaggio vero senza controllare',
    'You acted on a genuine message without checking'
  ),
  'lucky-body': bi(
    'È andata bene, ma per fortuna e non per metodo: la stessa abitudine con un messaggio falso costa cara.',
    'It went well, but by luck and not by method: the same habit with a fake message is costly.'
  ),
  'over-distrust-title': bi('Hai scartato come falso un messaggio vero', 'You discarded a genuine message as fake'),
  'over-distrust-body': bi(
    'Diffidare di tutto non è una soluzione: una verifica rapida ti avrebbe fatto capire che era autentico.',
    'Distrusting everything is not a solution: a quick check would have shown it was genuine.'
  ),
  times: bi('volte', 'times'),
  where: bi('Dove è successo', 'Where it happened'),
  'try-again': bi('Riprova una scena', 'Try a scene again')
} as const;
