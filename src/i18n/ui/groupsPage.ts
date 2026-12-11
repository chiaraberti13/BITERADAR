import { bi } from '../../types';

export const GROUPS_TEXT = {
  title: bi('Per scuole, famiglie e PMI', 'For schools, families and small businesses'),
  lead: bi(
    'Un modo semplice per parlare di truffe digitali insieme, senza lezioni tecniche e senza vergogna. Tutto gira nel browser di ciascuno: non serve installare nulla né creare account.',
    'A simple way to talk about digital scams together, without technical lectures and without shame. Everything runs in each person’s browser: nothing to install, no accounts.'
  ),
  'how-title': bi('Come condurre una sessione', 'How to run a session'),
  'how-1': bi(
    'Parti da una situazione, non da una definizione: fate una simulazione e chiedete «che cosa hai notato?» prima di dire cosa era giusto.',
    'Start from a situation, not a definition: play a simulation and ask “what did you notice?” before saying what was right.'
  ),
  'how-2': bi(
    'Date valore al ragionamento: la risposta «non lo so, verifico da un’altra strada» è una buona risposta. Il gioco alterna messaggi falsi e autentici proprio perché diffidare di tutto non è una soluzione.',
    'Value the reasoning: “I do not know, I will check another way” is a good answer. The simulations alternate fake and genuine messages precisely because distrusting everything is not a solution.'
  ),
  'how-3': bi(
    'Nessuno viene messo in imbarazzo: chi ci è caduto è una risorsa, perché racconta come succede davvero. Chiudete con una regola sola da portare a casa.',
    'Nobody is put on the spot: someone who fell for it is a resource, because they show how it really happens. Close with one single rule to take home.'
  ),
  'how-4': bi(
    'I progressi restano sul dispositivo di ciascuno. Se prendete appunti sul gruppo, tenetili fuori dall’applicazione, anonimi, e pubblicate risultati aggregati solo con il consenso dei partecipanti.',
    'Progress stays on each person’s device. If you take notes about the group, keep them outside the application, anonymous, and publish aggregate results only with the participants’ consent.'
  ),
  'plans-title': bi('Tre sessioni pronte', 'Three ready sessions'),
  'plan-minutes': bi('minuti', 'minutes'),
  'plan-scenes': bi('Simulazioni, in questo ordine', 'Simulations, in this order'),
  'plan-guides': bi('Per approfondire', 'To go further'),
  'plan-check': bi('Verifica di sintesi del percorso', 'Closing check of the path'),
  'plan-rule': bi('La regola da portare a casa', 'The rule to take home'),
  'family-name': bi('In famiglia', 'In the family'),
  'family-who': bi(
    'Genitori, nonni, ragazzi: chi usa WhatsApp, SMS e social e riceve messaggi da «conoscenti».',
    'Parents, grandparents, teenagers: people who use WhatsApp, texts and social media and receive messages from “acquaintances”.'
  ),
  'family-talk': bi(
    'Chiedete a ciascuno di raccontare un messaggio strano ricevuto di recente. Poi concordate insieme come ci si verifica a vicenda (una parola in famiglia, il numero di sempre).',
    'Ask each person to tell about a strange message they received recently. Then agree together how you verify each other (a family code word, the usual number).'
  ),
  'family-rule': bi(
    'Se qualcuno, anche «di famiglia», chiede soldi o codici per messaggio, chiamalo tu al numero di sempre.',
    'If someone, even “family”, asks for money or codes by message, call them yourself on the usual number.'
  ),
  'school-name': bi('A scuola', 'At school'),
  'school-who': bi(
    'Classi delle superiori e dei primi anni di università, con un docente o un educatore che conduce.',
    'Upper-secondary classes and first-year university, with a teacher or educator leading.'
  ),
  'school-talk': bi(
    'Discutete perché i messaggi funzionano (curiosità, paura, voglia di piacere) e che cosa fare se qualcuno viene ricattato o ha inviato una foto: non è una colpa, si chiede aiuto subito a un adulto di fiducia.',
    'Discuss why the messages work (curiosity, fear, wanting to be liked) and what to do if someone is blackmailed or sent a photo: it is not their fault, you ask a trusted adult for help straight away.'
  ),
  'school-rule': bi(
    'Un ricatto non si paga e non si affronta da soli: salva le prove, smetti di rispondere e chiedi aiuto.',
    'A blackmail is not paid and not faced alone: keep the evidence, stop replying and ask for help.'
  ),
  'office-name': bi('In ufficio e nelle PMI', 'At the office and in small businesses'),
  'office-who': bi(
    'Titolari, amministrazione, assistenza clienti: chi riceve fatture, richieste di pagamento e messaggi «del capo».',
    'Owners, accounts, customer service: people who receive invoices, payment requests and messages “from the boss”.'
  ),
  'office-talk': bi(
    'Chiedete chi, in azienda, può cambiare un IBAN o autorizzare un pagamento urgente, e come si conferma: stabilite una regola scritta e un posto dove segnalare senza timore.',
    'Ask who in the company can change an IBAN or approve an urgent payment, and how it is confirmed: set a written rule and a place to report without fear.'
  ),
  'office-rule': bi(
    'Ogni cambio di coordinate di pagamento si conferma con il numero già in anagrafica, mai con quello scritto nel messaggio.',
    'Every change of payment details is confirmed on the number already on file, never the one written in the message.'
  ),
  'material-title': bi('Materiale da usare', 'Material to use'),
  'material-card': bi(
    'La scheda «Cinque domande prima di cliccare», da stampare',
    'The “Five questions before you click” card, to print'
  ),
  'material-kit': bi(
    'Scheda di conduzione di 20 minuti con scheda di valutazione anonima (file Markdown)',
    '20-minute facilitation sheet with an anonymous scoring sheet (Markdown file)'
  ),
  'material-help': bi(
    'Guida «Ho cliccato, e adesso?» per chi ha già agito',
    'The “I clicked, and now?” guide for people who already acted'
  ),
  'material-paths': bi('I percorsi per ruolo nella Panoramica', 'The role paths in the Overview'),
  limits: bi(
    'Limiti: i materiali non sono una certificazione né una consulenza legale, i testi non sono stati rivisti da formatori esterni e le simulazioni usano solo persone, aziende e numeri inventati.',
    'Limits: the material is not a certification or legal advice, the texts have not been reviewed by outside trainers and the simulations use only invented people, companies and numbers.'
  )
} as const;
