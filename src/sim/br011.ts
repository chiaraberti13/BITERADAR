import { bi, type Localized } from '../types';
import type { Confidence, Hypothesis, SimMode, Tone } from './br001';

/** BR-011 · Group chat: a known member's hijacked account posts a link and asks for a code. Invented people and domains. */
export type { Confidence, Hypothesis, SimMode, Tone };
export type GroupEvidence = 'member' | 'link' | 'callback' | 'others' | 'age';
export type GroupDecision = 'follow' | 'verify' | 'report' | 'leave' | 'vote';
/** The same scene can be a fraud or a genuine message: the signals differ, the safe method does not. */
export type GroupVariant = 'fraud' | 'genuine';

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
    'Come un analista: un mittente conosciuto non è un’evidenza di sicurezza; cerca verifiche indipendenti e dichiara la confidenza prima di decidere.',
    'As an analyst: a known sender is not evidence of safety; look for independent checks and state your confidence before deciding.'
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
  } satisfies Record<Exclude<GroupDecision, 'vote'>, { tone: Tone; consequence: Localized; debrief: Localized }>,
  /** Genuine twin: Giulia really shares the school contest; the link goes to the school's own domain. */
  genuine: {
    messages: {
      group: bi(
        'Giulia (nel gruppo «Genitori 3B»): «Mio figlio è tra i finalisti del concorso di disegno della scuola! Si vota dal sito della scuola, trovate il link: scuola-demo-3b.example/concorso. Non serve registrarsi.»',
        'Giulia (in the “Parents 3B” group): “My son is a finalist in the school drawing contest! You vote on the school’s site, here is the link: scuola-demo-3b.example/concorso. No sign-up needed.”'
      ),
      others: bi(
        'Sotto il messaggio due genitori hanno scritto «Votato!» e un terzo ringrazia per la segnalazione.',
        'Under the message two parents have written “Voted!” and a third thanks her for the heads-up.'
      )
    },
    member: bi(
      'Il messaggio arriva dal numero salvato di Giulia e ha il suo solito tono: condivide spesso novità della scuola e non chiede mai codici.',
      'The message comes from Giulia’s saved number and has her usual tone: she often shares school news and never asks for codes.'
    ),
    link: bi(
      'Anteprima inerte: il collegamento porta a scuola-demo-3b.example/concorso, lo stesso dominio del sito della scuola, e mostra l’elenco dei finalisti senza chiedere numero né codici.',
      'Inert preview: the link leads to scuola-demo-3b.example/concorso, the same domain as the school’s site, and shows the list of finalists without asking for a number or any codes.'
    ),
    callback: bi(
      'Chiami Giulia sul numero salvato: «Sì, sono io! Il concorso è quello della scuola, vota pure se ti va».',
      'You call Giulia on her saved number: “Yes, it is me! The contest is the school’s, vote if you like.”'
    ),
    others: bi(
      'Gli altri genitori hanno votato senza problemi e nessuno ha avuto difficoltà con il proprio account.',
      'The other parents voted without trouble and nobody had any problem with their account.'
    ),
    age: bi(
      'Attività simulata: il messaggio è stato inviato alle 18:40, dal dispositivo abituale di Giulia.',
      'Simulated activity: the message was sent at 6:40 PM, from Giulia’s usual device.'
    )
  },
  genuineDecisions: {
    vote: {
      tone: 'appropriate' as Tone,
      consequence: bi(
        'Simulazione: apri il collegamento, vedi i finalisti e voti senza dare numeri né codici. Il voto è registrato. Qui non si apre nulla.',
        'Simulation: you open the link, see the finalists and vote without giving numbers or codes. The vote is counted. Nothing is opened here.'
      ),
      debrief: bi(
        'Questa volta il messaggio era autentico: dominio della scuola, nessuna richiesta di codici. Il segnale decisivo non era «chi scrive» ma «cosa viene chiesto» e dove porta il collegamento.',
        'This time the message was genuine: the school’s domain, no request for codes. The decisive signal was not “who writes” but “what is asked” and where the link leads.'
      )
    },
    report: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: avvisi l’amministratore e il gruppo che «potrebbe essere una truffa». Giulia, imbarazzata, deve spiegare che il concorso è vero.',
        'Simulation: you alert the admin and the group that it “might be a scam”. Giulia, embarrassed, has to explain that the contest is real.'
      ),
      debrief: bi(
        'Dare l’allarme senza evidenze costa fiducia al gruppo e rende meno credibili i prossimi avvisi. Prima verifica: anteprima del collegamento e una telefonata.',
        'Raising the alarm without evidence costs the group’s trust and makes future alerts less credible. Verify first: link preview and a call.'
      )
    },
    leave: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: esci dal gruppo. Non voti e perdi gli avvisi della scuola per tuo figlio.',
        'Simulation: you leave the group. You do not vote and you lose the school notices for your child.'
      ),
      debrief: bi(
        'Uscire evita ogni rischio ma anche ogni beneficio: la sicurezza serve a poter partecipare, non a isolarsi.',
        'Leaving avoids every risk but also every benefit: security is there to let you take part, not to isolate you.'
      )
    }
  } satisfies Record<
    Exclude<GroupDecision, 'verify' | 'follow'>,
    { tone: Tone; consequence: Localized; debrief: Localized }
  >,
  concepts: bi(
    'account rubato, codice di verifica, fiducia nel mittente, difesa collettiva',
    'hijacked account, verification code, trust in the sender, collective defense'
  )
};

export const groupScene = (variant: GroupVariant) => (variant === 'genuine' ? BR011.genuine : BR011);

/** Outcome text for a decision in the given variant. */
export function groupDecisionText(variant: GroupVariant, decision: GroupDecision) {
  if (variant === 'genuine') return BR011.genuineDecisions[decision as Exclude<GroupDecision, 'verify' | 'follow'>];
  return BR011.decisions[decision as Exclude<GroupDecision, 'vote'>];
}

type GroupCard = { title: Localized; observation: Localized; limit: Localized };

/** Evidence cards for the analyst notebook, matching the scene being played. */
export function groupInspect(variant: GroupVariant): Record<GroupEvidence, GroupCard> {
  if (variant === 'fraud') return BR011.inspect;
  const c = (title: Localized, observation: Localized, limit: Localized): GroupCard => ({
    title,
    observation,
    limit
  });
  return {
    member: c(
      BR011.inspect.member.title,
      bi(
        'Numero giusto e stile abituale: Giulia condivide spesso novità della scuola e non chiede mai codici.',
        'Right number and usual style: Giulia often shares school news and never asks for codes.'
      ),
      bi(
        'Lo stile giusto è un indizio, non una prova: un account rubato può imitarlo.',
        'The right style is a sign, not proof: a hijacked account can imitate it.'
      )
    ),
    link: c(
      BR011.inspect.link.title,
      bi(
        'Dominio uguale a quello del sito della scuola; la pagina non chiede numero né codici.',
        'Same domain as the school’s site; the page asks for no number and no codes.'
      ),
      bi(
        'Il dominio coerente è un buon indizio; la conferma di Giulia o della scuola lo rende solido.',
        'A consistent domain is a good sign; confirmation from Giulia or the school makes it solid.'
      )
    ),
    callback: c(
      BR011.inspect.callback.title,
      bi('Giulia conferma di aver scritto lei il messaggio.', 'Giulia confirms she wrote the message.'),
      BR011.inspect.callback.limit
    ),
    others: c(
      BR011.inspect.others.title,
      bi(
        'Chi ha votato non ha avuto problemi con il proprio account.',
        'Those who voted had no problem with their account.'
      ),
      BR011.inspect.others.limit
    ),
    age: c(
      BR011.inspect.age.title,
      bi('Inviato alle 18:40 dal dispositivo abituale.', 'Sent at 6:40 PM from the usual device.'),
      bi('Un orario normale è un indizio, non una prova.', 'A normal time is a sign, not proof.')
    )
  };
}
