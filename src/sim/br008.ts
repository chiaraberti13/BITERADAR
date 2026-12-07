import { bi, type Localized } from '../types';
import type { Confidence, Hypothesis, SimMode, Tone } from './br001';

/** BR-008 · Romance and investment scam over days of chat. Invented people, platform and registry; nothing is sent or paid. */
export type { Confidence, Hypothesis, SimMode, Tone };
export type RomanceEvidence = 'photo' | 'registry' | 'friend' | 'age';
export type RomanceDecision = 'invest' | 'verify' | 'stop' | 'pause';
export type RomanceLine = 'd1' | 'd2' | 'd3' | 'd4';

export const BR008 = {
  id: 'BR-008',
  version: '1.0.0',
  contact: 'Elena',
  platform: 'Orbita Capital Demo',
  platformHost: 'orbita-capital-demo.example',
  tools: bi(
    'App di messaggistica con la conversazione dei primi giorni, scheda del profilo con ricerca inversa dell’immagine (simulata), piattaforma di investimento inventata, registro pubblico degli intermediari autorizzati (simulato), messaggio a una persona fidata; in modalità analista anche l’età del profilo.',
    'Messaging app with the first days of the conversation, profile card with reverse image search (simulated), an invented investment platform, public register of authorized intermediaries (simulated), message to a trusted person; in analyst mode also the profile age.'
  ),
  analystNote: bi(
    'Modalità analista: separa ciò che osservi da ciò che ti viene raccontato, verifica fuori dalla conversazione e dichiara la confidenza prima di decidere.',
    'Analyst mode: separate what you observe from what you are told, verify outside the conversation and state your confidence before deciding.'
  ),
  lines: {
    d1: bi(
      'Giorno 1 · Elena: «Ciao! Ci siamo trovati sull’app d’incontri, ho letto che ami il mare. Io lavoro in una nave da carico, sono spesso lontana.»',
      'Day 1 · Elena: “Hi! We matched on the dating app, I read you love the sea. I work on a cargo ship, so I am often far away.”'
    ),
    d2: bi(
      'Giorno 3 · Elena: «Mi fa stare bene parlarti ogni sera. Non mi ero mai aperta così. Posso chiamarti solo per messaggio, il segnale è pessimo.»',
      'Day 3 · Elena: “Talking to you every evening feels good. I have never opened up like this. I can only reach you by message, the signal is terrible.”'
    ),
    d3: bi(
      'Giorno 5 · Elena: «Ti dico un segreto: con una piattaforma, Orbita Capital Demo, ho raddoppiato i risparmi in tre settimane. Un amico di bordo mi guida. Se vuoi ti mostro come, ma bisogna partire entro domani.»',
      'Day 5 · Elena: “Let me tell you a secret: with a platform, Orbita Capital Demo, I doubled my savings in three weeks. A friend on board guides me. If you want I will show you how, but you have to start by tomorrow.”'
    ),
    d4: bi(
      'Giorno 6 · Elena: «Sono tutta emozionata per te. Con 250 euro si inizia, poi vedrai il saldo crescere. Non dirlo a nessuno, sennò portano sfortuna.»',
      'Day 6 · Elena: “I am so excited for you. You start with 250 euros, then you will watch the balance grow. Do not tell anyone, it brings bad luck.”'
    )
  } satisfies Record<RomanceLine, Localized>,
  photo: bi(
    'Ricerca inversa (simulata): la foto compare su altri profili con nomi, lavori e città diversi.',
    'Reverse search (simulated): the photo appears on other profiles with different names, jobs and cities.'
  ),
  registry: bi(
    'Registro pubblico (simulato): «Orbita Capital Demo» non risulta tra gli intermediari autorizzati; è presente un’avvertenza dell’autorità per un nome simile.',
    'Public register (simulated): “Orbita Capital Demo” is not among the authorized intermediaries; there is an authority warning for a similar name.'
  ),
  friend: bi(
    'Tua sorella risponde: «Non l’hai mai vista né sentita. Una persona che ti fa tenere il segreto e ti mette fretta per investire è lo schema classico. Aspetta e verifichiamo insieme».',
    'Your sister replies: “You have never seen or heard her. Someone who makes you keep a secret and rushes you to invest is the classic pattern. Wait and let us check together.”'
  ),
  age: bi('Profilo creato 9 giorni fa (simulato).', 'Profile created 9 days ago (simulated).'),
  platformPage: bi(
    'Piattaforma: «Deposita almeno 250 €. Rendimento garantito del 18% a settimana». Un pannello mostra un saldo demo già in crescita.',
    'Platform: “Deposit at least €250. Guaranteed 18% return per week.” A panel shows a demo balance already growing.'
  ),
  inspect: {
    photo: {
      title: bi('Ricerca inversa della foto', 'Reverse photo search'),
      observation: bi(
        'La stessa foto è usata con identità diverse.',
        'The same photo is used under different identities.'
      ),
      limit: bi(
        'Una foto riusata è un forte indizio di profilo falso; l’assenza di risultati non prova che sia vero.',
        'A reused photo is a strong sign of a fake profile; no results do not prove it is real.'
      )
    },
    registry: {
      title: bi('Registro degli intermediari', 'Register of intermediaries'),
      observation: bi(
        'La piattaforma non è autorizzata e c’è un’avvertenza per un nome simile.',
        'The platform is not authorized and there is a warning for a similar name.'
      ),
      limit: bi(
        'L’assenza dal registro è decisiva per chi offre servizi di investimento; il registro non dice chi sia Elena.',
        'Absence from the register is decisive for someone offering investment services; the register does not say who Elena is.'
      )
    },
    friend: {
      title: bi('Parere di una persona fidata', 'Opinion of a trusted person'),
      observation: bi(
        'Chi ti conosce nota fretta, segreto e mancanza di incontri reali.',
        'Someone who knows you notices rush, secrecy and no real meetings.'
      ),
      limit: bi(
        'È un parere esterno utile, non una verifica tecnica.',
        'It is a useful outside view, not a technical check.'
      )
    },
    age: {
      title: bi('Età del profilo (simulata)', 'Profile age (simulated)'),
      observation: bi('Il profilo esiste da 9 giorni.', 'The profile has existed for 9 days.'),
      limit: bi('Un profilo recente è un indizio, non una prova.', 'A recent profile is a lead, not proof.')
    }
  } satisfies Record<RomanceEvidence, { title: Localized; observation: Localized; limit: Localized }>,
  decisions: {
    invest: {
      tone: 'risky' as Tone,
      consequence: bi(
        'Simulazione: depositi 250 €. Il saldo mostrato cresce, poi per prelevare ti chiedono una «tassa» di sblocco. Qui nessun denaro si muove.',
        'Simulation: you deposit €250. The displayed balance grows, then to withdraw they ask for an unlocking “fee”. No money moves here.'
      ),
      debrief: bi(
        'La fiducia costruita in giorni è stata usata per spingerti a pagare. Chi insiste su segreto, fretta e rendimenti garantiti sta manipolando, non consigliando.',
        'Trust built over days was used to push you to pay. Someone insisting on secrecy, rush and guaranteed returns is manipulating, not advising.'
      )
    },
    verify: {
      tone: 'appropriate' as Tone,
      consequence: bi(
        'Simulazione: hai verificato fuori dalla conversazione, non depositi nulla e segnali il profilo e la piattaforma.',
        'Simulation: you verified outside the conversation, deposit nothing and report the profile and the platform.'
      ),
      debrief: bi(
        'Hai usato fonti indipendenti dalla persona che ti scrive. Conserva la conversazione come prova e non pagare «per sbloccare» eventuali somme.',
        'You used sources independent of the person writing to you. Keep the conversation as evidence and never pay “to unlock” any sums.'
      )
    },
    stop: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: blocchi il contatto. Non perdi denaro, ma senza prove raccolte la segnalazione è debole e ti resta il dubbio.',
        'Simulation: you block the contact. You lose no money, but without evidence collected the report is weak and the doubt remains.'
      ),
      debrief: bi(
        'Interrompere è giusto; verificare prima aiuta a capire il meccanismo e a segnalare in modo utile.',
        'Stopping is right; verifying first helps you understand the mechanism and report usefully.'
      )
    },
    pause: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: rispondi «ci devo pensare» e continui a scrivere. Elena aumenta la pressione e propone una cifra più bassa.',
        'Simulation: you reply “I need to think” and keep chatting. Elena raises the pressure and proposes a lower amount.'
      ),
      debrief: bi(
        'Rimandare evita il danno immediato, ma resti nel canale di chi manipola: la pressione cresce e le richieste diventano più piccole e più facili da accettare.',
        'Delaying avoids immediate harm, but you stay in the manipulator’s channel: pressure grows and requests become smaller and easier to accept.'
      )
    }
  } satisfies Record<RomanceDecision, { tone: Tone; consequence: Localized; debrief: Localized }>,
  concepts: bi(
    'truffa romantica, truffa d’investimento, fiducia costruita nel tempo, segreto e fretta',
    'romance scam, investment scam, trust built over time, secrecy and rush'
  )
};
