import { bi, type Localized } from '../types';
import type { Confidence, Hypothesis, SimMode, Tone } from './br001';

/** BR-010 · Voice note from a "relative" with a cloned voice. Invented people and numbers; no audio, nothing is sent. */
export type { Confidence, Hypothesis, SimMode, Tone };
export type VoiceEvidence = 'voice' | 'number' | 'codeword' | 'callback' | 'audio';
export type VoiceDecision = 'pay' | 'verify' | 'block' | 'reply';

export const BR010 = {
  id: 'BR-010',
  version: '1.0.0',
  relative: 'Marco',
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
  } satisfies Record<VoiceEvidence, { title: Localized; observation: Localized; limit: Localized }>,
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
  } satisfies Record<VoiceDecision, { tone: Tone; consequence: Localized; debrief: Localized }>,
  concepts: bi(
    'voce clonata, parola d’ordine, richiamata su canale noto, urgenza e segreto',
    'cloned voice, code word, call back on a known channel, urgency and secrecy'
  )
};
