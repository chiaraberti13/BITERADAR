import { bi, type Localized } from '../types';
import type { Confidence, Hypothesis, SimMode, Tone } from './br001';

/** BR-010 · Voice note from a "relative" with a cloned voice. Invented people and numbers; no audio, nothing is sent. */
export type { Confidence, Hypothesis, SimMode, Tone };
export type VoiceEvidence = 'voice' | 'number' | 'codeword' | 'callback' | 'audio' | 'relative';
export type VoiceDecision = 'pay' | 'verify' | 'block' | 'reply' | 'help';
/** The same scene can be a fraud or a genuine request: the signals differ, the safe method does not. */
export type VoiceVariant = 'fraud' | 'genuine';

export const BR010 = {
  id: 'BR-010',
  version: '1.0.0',
  relativeName: 'Marco',
  tools: bi(
    'App di messaggistica con una nota vocale (la trascrizione è simulata, nessun audio), scheda del numero, rubrica con il numero già salvato, la parola d’ordine di famiglia; in modalità analista anche l’analisi dell’audio (simulata).',
    'Messaging app with a voice note (the transcript is simulated, no audio), number card, contacts with the saved number, the family code word; in analyst mode also the audio analysis (simulated).'
  ),
  analystNote: bi(
    'Modalità analista: la voce non è un’evidenza di identità; cerca verifiche indipendenti e dichiara la confidenza prima di decidere.',
    'Analyst mode: a voice is not evidence of identity; look for independent checks and state your confidence before deciding.'
  ),
  intro: bi(
    'Nuovo messaggio da un numero non salvato: una nota vocale di 0:23 e il testo «Sono Marco, ho cambiato telefono».',
    'New message from an unsaved number: a 0:23 voice note and the text “It is Marco, I changed phones”.'
  ),
  transcript: bi(
    'Trascrizione (simulata): «Nonna, sono io, mi senti? Ho avuto un incidente col telefono e sono nei guai, mi serve un bonifico di 600 euro adesso, ti spiego dopo. Non dirlo ai miei, per favore.»',
    'Transcript (simulated): “Grandma, it is me, can you hear me? I had an accident with my phone and I am in trouble, I need a €600 transfer right now, I will explain later. Please do not tell my parents.”'
  ),
  number: bi(
    'Il numero non è in rubrica e non coincide con quello salvato per Marco. La foto del profilo è assente.',
    'The number is not in your contacts and does not match the one saved for Marco. There is no profile photo.'
  ),
  codeword: bi(
    'Chiedi la parola d’ordine di famiglia. Risposta: «Non ricordo, non è il momento, fai presto!»',
    'You ask for the family code word. Reply: “I do not remember, this is not the time, hurry!”'
  ),
  callback: bi(
    'Chiami il numero salvato di Marco: risponde lui, sta bene e non ha mai scritto quel messaggio.',
    'You call Marco’s saved number: he answers, he is fine and never wrote that message.'
  ),
  relative: bi(
    'Chiami il padre di Marco: «No, non mi ha scritto nessuno, Marco è qui con il suo telefono. Non mandare nulla!»',
    'You call Marco’s father: “No, nobody wrote to me, Marco is here with his own phone. Do not send anything!”'
  ),
  audio: bi(
    'Analisi audio (simulata): intonazione piatta, respiri assenti, un taglio netto a metà frase.',
    'Audio analysis (simulated): flat intonation, no breaths, a clean cut mid-sentence.'
  ),
  inspect: {
    voice: {
      title: bi('Contenuto della nota vocale', 'Voice note content'),
      observation: bi(
        'Chiede denaro subito, chiede segreto e spiega «dopo»: urgenza e isolamento.',
        'Asks for money right away, asks for secrecy and explains “later”: urgency and isolation.'
      ),
      limit: bi(
        'Una voce familiare non dimostra chi scrive: oggi si può imitare con pochi secondi di audio.',
        'A familiar voice does not prove who is writing: it can be imitated today from a few seconds of audio.'
      )
    },
    number: {
      title: bi('Scheda del numero', 'Number card'),
      observation: bi(
        'Numero nuovo, diverso da quello salvato per Marco.',
        'A new number, different from the one saved for Marco.'
      ),
      limit: bi(
        'Cambiare numero è plausibile: va verificato, non presunto.',
        'Changing number is plausible: verify, do not presume.'
      )
    },
    codeword: {
      title: bi('Parola d’ordine di famiglia', 'Family code word'),
      observation: bi(
        'Chi scrive evita la domanda e aumenta la fretta.',
        'The writer dodges the question and raises the rush.'
      ),
      limit: bi(
        'Una risposta evasiva è un indizio; una parola giusta potrebbe essere nota a chi ha spiato la famiglia.',
        'An evasive answer is a sign; a right word could be known to someone who spied on the family.'
      )
    },
    callback: {
      title: bi('Richiamata sul numero salvato', 'Call back on the saved number'),
      observation: bi(
        'Marco risponde dal suo numero e smentisce il messaggio.',
        'Marco answers from his own number and denies the message.'
      ),
      limit: bi(
        'È la verifica indipendente: usa un canale che hai scelto tu, non quello che ti ha cercato.',
        'This is the independent check: it uses a channel you chose, not the one that reached out.'
      )
    },
    audio: {
      title: bi('Analisi dell’audio (simulata)', 'Audio analysis (simulated)'),
      observation: bi('Tracce compatibili con una voce sintetica.', 'Traces compatible with a synthetic voice.'),
      limit: bi(
        'Questi strumenti sbagliano in entrambe le direzioni: non sostituiscono la richiamata.',
        'These tools err in both directions: they do not replace the call back.'
      )
    }
  } satisfies Record<
    Exclude<VoiceEvidence, 'relative'>,
    { title: Localized; observation: Localized; limit: Localized }
  >,
  decisions: {
    pay: {
      tone: 'risky' as Tone,
      consequence: bi(
        'Simulazione: fai il bonifico da 600 €. Pochi minuti dopo arriva una seconda richiesta, più alta. Qui nessun denaro si muove.',
        'Simulation: you make the €600 transfer. Minutes later a second, higher request arrives. No money moves here.'
      ),
      debrief: bi(
        'La voce familiare ha attivato l’affetto e la fretta ha spento la verifica. Prima di pagare, richiama sul numero che conosci.',
        'The familiar voice triggered affection and the rush switched off verification. Before paying, call back on the number you know.'
      )
    },
    verify: {
      tone: 'appropriate' as Tone,
      consequence: bi(
        'Simulazione: hai verificato fuori dalla chat, non paghi e blocchi e segnali il numero; avvisi Marco e la famiglia.',
        'Simulation: you verified outside the chat, do not pay, and block and report the number; you warn Marco and the family.'
      ),
      debrief: bi(
        'Hai trattato la voce come un’affermazione da verificare. Una parola d’ordine di famiglia e la richiamata sono difese semplici.',
        'You treated the voice as a claim to verify. A family code word and a call back are simple defenses.'
      )
    },
    block: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: blocchi il numero senza verificare. Sei al sicuro, ma non sai se Marco ha davvero bisogno di aiuto.',
        'Simulation: you block the number without verifying. You are safe, but you do not know whether Marco really needs help.'
      ),
      debrief: bi(
        'Bloccare è prudente; una richiamata sul numero salvato chiude il dubbio in un minuto e tutela anche la persona vera.',
        'Blocking is prudent; a call back on the saved number settles the doubt in a minute and also protects the real person.'
      )
    },
    reply: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: rispondi «Dove sei? Cosa serve?». Arrivano dettagli inventati e la richiesta si fa più pressante.',
        'Simulation: you reply “Where are you? What do you need?”. Invented details arrive and the request gets more pressing.'
      ),
      debrief: bi(
        'Rispondere nello stesso canale dà più materiale a chi ti manipola. Esci dalla chat e verifica altrove.',
        'Replying in the same channel gives more material to the manipulator. Leave the chat and verify elsewhere.'
      )
    }
  } satisfies Record<Exclude<VoiceDecision, 'help'>, { tone: Tone; consequence: Localized; debrief: Localized }>,
  /** Genuine twin: Marco really lost his phone. The saved number rings out, so another independent source is needed. */
  genuine: {
    intro: bi(
      'Nuovo messaggio da un numero non salvato: una nota vocale di 0:19 e il testo «Sono Marco, il telefono è caduto in acqua, uso quello di un amico».',
      'New message from an unsaved number: a 0:19 voice note and the text “It is Marco, my phone fell in the water, I am using a friend’s”.'
    ),
    transcript: bi(
      'Trascrizione (simulata): «Nonna, sono Marco, sono a Torino per l’esame. Il telefono è finito in acqua e sono rimasto senza carta: mi presti 150 euro fino a lunedì? Papà lo sa, puoi chiedergli.»',
      'Transcript (simulated): “Grandma, it is Marco, I am in Turin for the exam. My phone fell in water and I am left without my card: can you lend me €150 until Monday? Dad knows, you can ask him.”'
    ),
    number: bi(
      'Il numero non è in rubrica e non coincide con quello salvato per Marco. Il prefisso è quello della sua città universitaria.',
      'The number is not in your contacts and does not match the one saved for Marco. The area code is his university city’s.'
    ),
    codeword: bi(
      'Chiedi la parola d’ordine di famiglia. Risposta: «Girasole, come quella di nonno!»',
      'You ask for the family code word. Reply: “Sunflower, like grandpa’s!”'
    ),
    callback: bi(
      'Chiami il numero salvato di Marco: squilla a vuoto e poi risponde la segreteria. Non è un segnale di frode: il telefono potrebbe essere davvero rotto.',
      'You call Marco’s saved number: it rings out and then voicemail answers. This is not a sign of fraud: the phone may really be broken.'
    ),
    relative: bi(
      'Chiami il padre di Marco: «Sì, mi ha scritto un’ora fa dal telefono di un compagno, ha perso il suo. Puoi aiutarlo, grazie».',
      'You call Marco’s father: “Yes, he wrote to me an hour ago from a classmate’s phone, he lost his. You can help him, thanks.”'
    ),
    audio: bi(
      'Analisi audio (simulata): nessun taglio netto, respiri e rumori di fondo coerenti con una strada. Risultato non conclusivo.',
      'Audio analysis (simulated): no clean cuts, breaths and background noise consistent with a street. Inconclusive result.'
    )
  },
  relativeCard: {
    title: bi('Conferma di un’altra persona', 'Confirmation from another person'),
    observation: bi(
      'Un familiare che conosci conferma la storia con un canale diverso dalla chat.',
      'A relative you know confirms the story through a channel other than the chat.'
    ),
    limit: bi(
      'Vale se sei tu a scegliere chi chiamare e come: un numero fornito da chi scrive non conta.',
      'It counts if you choose whom to call and how: a number supplied by the writer does not.'
    )
  },
  genuineDecisions: {
    help: {
      tone: 'appropriate' as Tone,
      consequence: bi(
        'Simulazione: dopo la conferma del padre, mandi i 150 € con il tuo metodo abituale. Marco ringrazia: la richiesta era vera.',
        'Simulation: after his father’s confirmation, you send the €150 your usual way. Marco thanks you: the request was genuine.'
      ),
      debrief: bi(
        'Non tutte le richieste di aiuto sono truffe: la verifica non serve a dire di no, serve a poter dire di sì con sicurezza. Qui la richiamata sul numero salvato non rispondeva e hai usato un’altra fonte scelta da te.',
        'Not every request for help is a scam: verification is not for saying no, it is for being able to say yes safely. Here the saved number did not answer and you used another source you chose.'
      )
    },
    pay: {
      tone: 'risky' as Tone,
      consequence: bi(
        'Simulazione: mandi i 150 € senza verificare. Questa volta Marco era davvero lui, ma lo hai scoperto per fortuna, non per metodo.',
        'Simulation: you send the €150 without verifying. This time it really was Marco, but you found out by luck, not by method.'
      ),
      debrief: bi(
        'Un esito buono non rende buona la decisione. La stessa nota vocale, con la stessa voce, potrebbe arrivare da un truffatore: verifica prima di pagare.',
        'A good outcome does not make the decision good. The same voice note, in the same voice, could come from a scammer: verify before paying.'
      )
    },
    block: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: blocchi e segnali il numero. Marco, a Torino senza carta, resta senza aiuto finché non ti richiama il padre.',
        'Simulation: you block and report the number. Marco, in Turin without his card, goes without help until his father calls you.'
      ),
      debrief: bi(
        'Il sospetto era ragionevole, ma bloccare senza verificare ha penalizzato una persona vera. Una telefonata al padre avrebbe chiuso il dubbio in un minuto.',
        'The suspicion was reasonable, but blocking without verifying penalized a real person. A call to his father would have settled the doubt in a minute.'
      )
    },
    reply: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: rispondi «Dove sei? Cosa serve?». Marco risponde con calma e con i dettagli giusti, ma tu non hai ancora verificato nulla.',
        'Simulation: you reply “Where are you? What do you need?”. Marco answers calmly with the right details, but you have still verified nothing.'
      ),
      debrief: bi(
        'Dettagli giusti nella stessa chat non provano l’identità: si possono conoscere o inventare. Verifica fuori dalla chat.',
        'Right details in the same chat do not prove identity: they can be known or invented. Verify outside the chat.'
      )
    }
  } satisfies Record<Exclude<VoiceDecision, 'verify'>, { tone: Tone; consequence: Localized; debrief: Localized }>,
  concepts: bi(
    'voce clonata, parola d’ordine, richiamata su canale noto, urgenza e segreto',
    'cloned voice, code word, call back on a known channel, urgency and secrecy'
  )
};

type Card = { title: Localized; observation: Localized; limit: Localized };
const card = (title: Localized, observation: Localized, limit: Localized): Card => ({ title, observation, limit });

/** Evidence cards for the analyst notebook, matching the scene being played. */
export function voiceInspect(variant: VoiceVariant): Record<VoiceEvidence, Card> {
  if (variant === 'fraud')
    return {
      ...BR010.inspect,
      relative: card(
        BR010.relativeCard.title,
        bi(
          'Il padre di Marco smentisce la storia: Marco è con lui e ha il suo telefono.',
          'Marco’s father denies the story: Marco is with him and has his own phone.'
        ),
        BR010.relativeCard.limit
      )
    };
  return {
    voice: card(
      BR010.inspect.voice.title,
      bi(
        'Chiede una cifra precisa fino a lunedì, non chiede segreto e rimanda al padre per la conferma.',
        'Asks for a precise sum until Monday, does not ask for secrecy and points to his father for confirmation.'
      ),
      bi(
        'Una richiesta di denaro resta da verificare anche se è plausibile: una voce familiare non prova l’identità.',
        'A request for money still needs verifying even if plausible: a familiar voice does not prove identity.'
      )
    ),
    number: card(
      BR010.inspect.number.title,
      bi(
        'Numero nuovo, con il prefisso della città universitaria di Marco.',
        'A new number with the area code of Marco’s university city.'
      ),
      bi('Una coerenza di contesto è un indizio, non una prova.', 'Consistency of context is a sign, not proof.')
    ),
    codeword: card(
      BR010.inspect.codeword.title,
      bi('Risposta corretta e naturale, senza fretta.', 'Correct and natural answer, without rush.'),
      bi(
        'Una parola può essere nota a chi ha spiato la famiglia: da sola non basta.',
        'A word may be known to someone who spied on the family: on its own it is not enough.'
      )
    ),
    callback: card(
      BR010.inspect.callback.title,
      bi(
        'Il numero salvato non risponde: il telefono è probabilmente perso o rotto.',
        'The saved number does not answer: the phone is probably lost or broken.'
      ),
      bi(
        'Il silenzio non conferma né smentisce: serve un’altra fonte.',
        'Silence neither confirms nor denies: another source is needed.'
      )
    ),
    audio: card(
      BR010.inspect.audio.title,
      bi('Nessun artefatto evidente: risultato non conclusivo.', 'No obvious artifact: inconclusive result.'),
      BR010.inspect.audio.limit
    ),
    relative: card(
      BR010.relativeCard.title,
      bi(
        'Il padre di Marco conferma: gli ha scritto da un altro telefono e puoi aiutarlo.',
        'Marco’s father confirms: Marco wrote to him from another phone and you can help.'
      ),
      BR010.relativeCard.limit
    )
  };
}

/** Texts of the scene for the given variant. */
export const voiceScene = (variant: VoiceVariant) => (variant === 'genuine' ? BR010.genuine : BR010);

/** Outcome text for a decision in the given variant. */
export function voiceDecisionText(variant: VoiceVariant, decision: VoiceDecision) {
  if (variant === 'genuine') return BR010.genuineDecisions[decision as Exclude<VoiceDecision, 'verify'>];
  return BR010.decisions[decision as Exclude<VoiceDecision, 'help'>];
}
