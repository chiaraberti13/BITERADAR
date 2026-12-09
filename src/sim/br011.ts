import { bi, type Localized } from '../types';
import type { Confidence, Hypothesis, SimMode, Tone } from './br001';

/** BR-011 · Group chat: a known member's hijacked account posts a link and asks for a code. Invented people and domains. */
export type { Confidence, Hypothesis, SimMode, Tone };
export type GroupEvidence = 'member' | 'link' | 'callback' | 'others' | 'age';
export type GroupDecision = 'follow' | 'verify' | 'report' | 'leave';

export const BR011 = {
  id: 'BR-011',
  version: '1.0.0',
  group: bi('Genitori 3B', 'Parents 3B'),
  memberName: 'Giulia',
  linkHost: 'concorso-scuola-voto-demo.example',
  tools: bi(
    'App di messaggistica con un gruppo, scheda del membro, anteprima del collegamento (inerte), rubrica con il numero salvato di Giulia, avviso all’amministratore del gruppo; in modalità analista anche l’orario e l’età dell’attività (simulati).',
    'Messaging app with a group, member card, link preview (inert), contacts with Giulia’s saved number, notice to the group admin; in analyst mode also the activity time and age (simulated).'
  ),
  analystNote: bi(
    'Modalità analista: un mittente conosciuto non è un’evidenza di sicurezza; cerca verifiche indipendenti e dichiara la confidenza prima di decidere.',
    'Analyst mode: a known sender is not evidence of safety; look for independent checks and state your confidence before deciding.'
  ),
  messages: {
    group: bi(
      'Giulia (nel gruppo «Genitori 3B»): «Aiutatemi! Mio figlio è in finale al concorso della scuola, basta un voto da questo link: concorso-scuola-voto-demo.example. Vi arriverà un codice di 6 cifre per confermare, scrivetelo qui sotto!»',
      'Giulia (in the “Parents 3B” group): “Help me! My son is a finalist in the school contest, one vote from this link is enough: concorso-scuola-voto-demo.example. You will receive a 6-digit code to confirm, write it below!”'
    ),
    others: bi(
      'Sotto il messaggio due genitori hanno già scritto un codice e «Fatto!».',
      'Under the message two parents have already written a code and “Done!”.'
    )
  },
  member: bi(
    'Il messaggio arriva dal numero salvato di Giulia, ma il tono è diverso dal solito e non è scritto nel suo stile. Giulia di solito non propone link né codici.',
    'The message comes from Giulia’s saved number, but the tone is different and not in her style. Giulia usually does not share links or codes.'
  ),
  link: bi(
    'Anteprima inerte: il collegamento porta a concorso-scuola-voto-demo.example, un dominio che non appartiene alla scuola e chiede il tuo numero e un codice.',
    'Inert preview: the link leads to concorso-scuola-voto-demo.example, a domain that does not belong to the school and asks for your number and a code.'
  ),
  callback: bi(
    'Chiami Giulia sul numero salvato: «Mi hanno rubato l’account! Non ho scritto io, non date nessun codice!»',
    'You call Giulia on her saved number: “My account was hijacked! I did not write that, do not give any code!”'
  ),
  others: bi(
    'I due genitori che hanno scritto il codice ora non riescono più ad accedere al loro account.',
    'The two parents who wrote the code can no longer log in to their account.'
  ),
  age: bi(
    'Attività simulata: il messaggio è stato inviato alle 3:12 di notte, da un nuovo dispositivo.',
    'Simulated activity: the message was sent at 3:12 AM, from a new device.'
  ),
  inspect: {
    member: {
      title: bi('Scheda del membro', 'Member card'),
      observation: bi(
        'Numero giusto ma stile insolito: richiesta di link e codice, mai fatta prima.',
        'Right number but unusual style: a request for a link and a code, never made before.'
      ),
      limit: bi(
        'Il numero giusto non prova che a scrivere sia la persona: l’account può essere stato rubato.',
        'The right number does not prove the person is writing: the account may have been hijacked.'
      )
    },
    link: {
      title: bi('Anteprima del collegamento', 'Link preview'),
      observation: bi(
        'Dominio estraneo alla scuola che raccoglie numero e codice.',
        'A domain unrelated to the school collecting number and code.'
      ),
      limit: bi(
        'Un dominio estraneo non è una prova da solo: serve la conferma della scuola o di Giulia.',
        'An unrelated domain is not proof on its own: confirmation from the school or Giulia is needed.'
      )
    },
    callback: {
      title: bi('Richiamata a Giulia', 'Call back to Giulia'),
      observation: bi(
        'Giulia conferma di essere stata violata e di non aver scritto quel messaggio.',
        'Giulia confirms she was hijacked and did not write that message.'
      ),
      limit: bi(
        'È la verifica indipendente: un canale scelto da te, non quello del messaggio.',
        'This is the independent check: a channel you chose, not the message’s.'
      )
    },
    others: {
      title: bi('Conseguenze per gli altri membri', 'Consequences for other members'),
      observation: bi(
        'Chi ha condiviso il codice ha perso l’accesso: il meccanismo si propaga di account in account.',
        'Those who shared the code lost access: the mechanism spreads from account to account.'
      ),
      limit: bi(
        'Spiega il rischio ma non sostituisce la verifica sul mittente.',
        'It explains the risk but does not replace checking the sender.'
      )
    },
    age: {
      title: bi('Orario e dispositivo (simulati)', 'Time and device (simulated)'),
      observation: bi('Inviato alle 3:12 da un nuovo dispositivo.', 'Sent at 3:12 AM from a new device.'),
      limit: bi('Un orario anomalo è un indizio, non una prova.', 'An odd time is a lead, not proof.')
    }
  } satisfies Record<GroupEvidence, { title: Localized; observation: Localized; limit: Localized }>,
  decisions: {
    follow: {
      tone: 'risky' as Tone,
      consequence: bi(
        'Simulazione: apri il collegamento, inserisci numero e codice. Perdi l’accesso al tuo account e i tuoi contatti ricevono lo stesso messaggio da te. Qui non si apre nulla.',
        'Simulation: you open the link and enter your number and code. You lose access to your account and your contacts get the same message from you. Nothing is opened here.'
      ),
      debrief: bi(
        'Il messaggio veniva da una persona fidata, e proprio questo ha spento i dubbi. Il codice è la chiave del tuo account: non si condivide con nessuno.',
        'The message came from a trusted person, and that is what switched off doubt. The code is the key to your account: never share it with anyone.'
      )
    },
    verify: {
      tone: 'appropriate' as Tone,
      consequence: bi(
        'Simulazione: hai verificato fuori dal gruppo, non dai il codice e avvisi l’amministratore e il gruppo; Giulia recupera l’account.',
        'Simulation: you verified outside the group, do not give the code and alert the admin and the group; Giulia recovers her account.'
      ),
      debrief: bi(
        'Hai trattato un mittente conosciuto come una cosa da verificare e hai protetto gli altri. Attiva la verifica in due passaggi sul tuo account.',
        'You treated a known sender as something to verify and protected the others. Turn on two-step verification on your own account.'
      )
    },
    report: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: avvisi l’amministratore senza aver verificato nulla. L’avviso è utile, ma non puoi dire con certezza cosa sia successo.',
        'Simulation: you alert the admin without verifying anything. The alert is useful, but you cannot say for sure what happened.'
      ),
      debrief: bi(
        'Avvisare è giusto; una telefonata a Giulia conferma l’account violato e aiuta gli altri a reagire.',
        'Alerting is right; a call to Giulia confirms the hijacked account and helps the others react.'
      )
    },
    leave: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: esci dal gruppo. Sei al sicuro, ma gli altri membri restano esposti e Giulia non sa di essere stata violata.',
        'Simulation: you leave the group. You are safe, but the other members stay exposed and Giulia does not know she was hijacked.'
      ),
      debrief: bi(
        'Uscire protegge te e basta. Avvisa Giulia e l’amministratore: nel gruppo la difesa è collettiva.',
        'Leaving protects only you. Tell Giulia and the admin: in a group, defense is collective.'
      )
    }
  } satisfies Record<GroupDecision, { tone: Tone; consequence: Localized; debrief: Localized }>,
  concepts: bi(
    'account rubato, codice di verifica, fiducia nel mittente, difesa collettiva',
    'hijacked account, verification code, trust in the sender, collective defense'
  )
};
