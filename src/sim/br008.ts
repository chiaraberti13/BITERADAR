import { bi, type Localized } from '../types';
import type { Confidence, Hypothesis, SimMode, Tone } from './br001';

/** BR-008 · Romance and investment scam over days of chat. Invented people, platform and registry; nothing is sent or paid. */
export type { Confidence, Hypothesis, SimMode, Tone };
export type RomanceEvidence = 'photo' | 'registry' | 'friend' | 'age' | 'video';
export type RomanceDecision = 'invest' | 'verify' | 'stop' | 'pause' | 'continue';
/** The same conversation can hide a fraud or be a genuine acquaintance: the signals differ, the method does not. */
export type RomanceVariant = 'fraud' | 'genuine';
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
    'Come un analista: separa ciò che osservi da ciò che ti viene raccontato, verifica fuori dalla conversazione e dichiara la confidenza prima di decidere.',
    'As an analyst: separate what you observe from what you are told, verify outside the conversation and state your confidence before deciding.'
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
  } satisfies Record<Exclude<RomanceEvidence, 'video'>, { title: Localized; observation: Localized; limit: Localized }>,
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
  } satisfies Record<Exclude<RomanceDecision, 'continue'>, { tone: Tone; consequence: Localized; debrief: Localized }>,
  video: bi(
    'Proponi una videochiamata. Elena rifiuta: «La webcam della nave non funziona, magari domani». Il giorno dopo c’è un’altra scusa.',
    'You propose a video call. Elena declines: “The ship’s webcam is broken, maybe tomorrow”. The next day there is another excuse.'
  ),
  videoCard: {
    title: bi('Richiesta di videochiamata', 'Video call request'),
    observation: bi(
      'Chi scrive evita la videochiamata con scuse sempre nuove.',
      'The writer avoids the video call with ever-new excuses.'
    ),
    limit: bi(
      'Una connessione scadente è una scusa possibile e vera: da sola non prova nulla.',
      'A poor connection is a possible and true excuse: on its own it proves nothing.'
    )
  },
  /** Genuine twin: a real acquaintance who asks for no money and accepts the checks. */
  genuine: {
    lines: {
      d1: bi(
        'Giorno 1 · Elena: «Ciao! Ci siamo trovati sull’app d’incontri, ho letto che ami il mare. Io lavoro in biblioteca, a Genova. Che libro stai leggendo?»',
        'Day 1 · Elena: “Hi! We matched on the dating app, I read you love the sea. I work at a library in Genoa. What book are you reading?”'
      ),
      d2: bi(
        'Giorno 3 · Elena: «Mi fa piacere scriverti la sera. Sono un po’ timida, ma se ti va una videochiamata breve domenica mi farebbe piacere.»',
        'Day 3 · Elena: “I enjoy writing to you in the evening. I am a bit shy, but if you like a short video call on Sunday I would be glad.”'
      ),
      d3: bi(
        'Giorno 5 · Elena: «Eccomi! È stato bello vederti, grazie. Se vuoi ci vediamo sabato per un caffè in centro, in un posto pubblico: scegli tu il bar.»',
        'Day 5 · Elena: “Here I am! It was nice to see you, thanks. If you like we can meet on Saturday for a coffee downtown, in a public place: you choose the café.”'
      ),
      d4: bi(
        'Giorno 6 · Elena: «Nessuna fretta, davvero. Se preferisci un’altra videochiamata prima, per me va benissimo.»',
        'Day 6 · Elena: “No rush, really. If you prefer another video call first, that is perfectly fine with me.”'
      )
    } satisfies Record<RomanceLine, Localized>,
    photo: bi(
      'Ricerca inversa (simulata): la foto compare solo sul suo profilo e su un post della biblioteca dove lavora.',
      'Reverse search (simulated): the photo appears only on her profile and on a post by the library where she works.'
    ),
    video: bi(
      'Proponi una videochiamata. Elena accetta: la persona che vedi è quella delle foto e risponde alle tue domande.',
      'You propose a video call. Elena accepts: the person you see is the one in the photos and answers your questions.'
    ),
    friend: bi(
      'Tua sorella risponde: «Mi sembra una bella cosa. Vai con calma, incontratevi in un posto pubblico e dimmi dove sei».',
      'Your sister replies: “It sounds nice. Take it slow, meet in a public place and tell me where you are.”'
    ),
    age: bi('Profilo creato 3 anni fa (simulato).', 'Profile created 3 years ago (simulated).'),
    inspect: {
      photo: {
        title: bi('Ricerca inversa della foto', 'Reverse photo search'),
        observation: bi(
          'La foto è coerente con una sola identità e con il suo lavoro.',
          'The photo is consistent with a single identity and her job.'
        ),
        limit: bi(
          'Una foto coerente è un buon indizio, non prova che chi scrive sia quella persona.',
          'A consistent photo is a good sign, not proof that the writer is that person.'
        )
      },
      registry: {
        title: bi('Registro degli intermediari', 'Register of intermediaries'),
        observation: bi(
          'Nessuna piattaforma è stata nominata: non c’è nulla da verificare nel registro.',
          'No platform was named: there is nothing to check in the register.'
        ),
        limit: bi(
          'L’assenza di proposte economiche è un buon segnale, non una garanzia per il futuro.',
          'The absence of financial offers is a good sign, not a guarantee for the future.'
        )
      },
      friend: {
        title: bi('Parere di una persona fidata', 'Opinion of a trusted person'),
        observation: bi(
          'Chi ti conosce non vede fretta né segreto e consiglia prudenza e luoghi pubblici.',
          'Someone who knows you sees no rush or secrecy and advises caution and public places.'
        ),
        limit: bi('È un parere esterno, non una verifica tecnica.', 'It is an outside view, not a technical check.')
      },
      age: {
        title: bi('Età del profilo (simulata)', 'Profile age (simulated)'),
        observation: bi('Il profilo esiste da 3 anni.', 'The profile has existed for 3 years.'),
        limit: bi('Un profilo vecchio è un indizio, non una prova.', 'An old profile is a lead, not proof.')
      },
      video: {
        title: bi('Videochiamata', 'Video call'),
        observation: bi(
          'La persona accetta, appare e interagisce in tempo reale.',
          'The person accepts, appears and interacts in real time.'
        ),
        limit: bi(
          'Oggi i video si possono falsificare: resta una verifica utile, ma non assoluta.',
          'Videos can be faked today: it is a useful check, but not an absolute one.'
        )
      }
    },
    decisions: {
      continue: {
        tone: 'appropriate' as Tone,
        consequence: bi(
          'Simulazione: continui a conoscerla con calma, dopo videochiamata e controlli, e ti accordi per un caffè in un luogo pubblico.',
          'Simulation: you keep getting to know her calmly, after the video call and checks, and agree on a coffee in a public place.'
        ),
        debrief: bi(
          'Non ogni conoscenza online è una truffa: qui nessuno chiede denaro, la persona si lascia verificare e non c’è fretta. La prudenza serve a poter continuare, non a smettere.',
          'Not every online acquaintance is a scam: here nobody asks for money, the person lets herself be verified and there is no rush. Caution is there to let you continue, not to stop.'
        )
      },
      pause: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: continui a scrivere senza aver verificato nulla. Qui è andata bene, ma non lo sapevi.',
          'Simulation: you keep writing without verifying anything. It went well here, but you did not know.'
        ),
        debrief: bi(
          'Fidarsi senza verificare funziona finché la persona è onesta. Una foto, una videochiamata o un parere fidato costano poco e distinguono i due casi.',
          'Trusting without verifying works as long as the person is honest. A photo search, a video call or a trusted opinion cost little and tell the two cases apart.'
        )
      },
      stop: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: blocchi e segnali il profilo. Elena, che non aveva fatto nulla di scorretto, scompare dalla tua vita.',
          'Simulation: you block and report the profile. Elena, who had done nothing wrong, disappears from your life.'
        ),
        debrief: bi(
          'Il sospetto per principio colpisce anche le persone vere e svuota le segnalazioni. Cercare indizi concreti (denaro, fretta, segreto, rifiuto di verifiche) è più utile del diffidare di tutti.',
          'Suspicion on principle also hits real people and empties reports. Looking for concrete signs (money, rush, secrecy, refusal of checks) is more useful than distrusting everyone.'
        )
      }
    }
  },
  concepts: bi(
    'truffa romantica, truffa d’investimento, fiducia costruita nel tempo, segreto e fretta',
    'romance scam, investment scam, trust built over time, secrecy and rush'
  )
};

export const romanceScene = (variant: RomanceVariant) => (variant === 'genuine' ? BR008.genuine : BR008);
export const romanceLines = (variant: RomanceVariant) => (variant === 'genuine' ? BR008.genuine.lines : BR008.lines);

/** Evidence cards for the analyst notebook, matching the scene being played. */
export const romanceInspect = (variant: RomanceVariant) =>
  variant === 'genuine' ? BR008.genuine.inspect : { ...BR008.inspect, video: BR008.videoCard };

/** Outcome text for a decision in the given variant. */
export function romanceDecisionText(variant: RomanceVariant, decision: RomanceDecision) {
  if (variant === 'genuine') return BR008.genuine.decisions[decision as 'continue' | 'pause' | 'stop'];
  return BR008.decisions[decision as Exclude<RomanceDecision, 'continue'>];
}
