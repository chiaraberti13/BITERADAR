import { bi, type Localized } from '../types';
import type { Confidence, Hypothesis, SimMode, Tone } from './br001';

/** BR-009 · Fake customer support on a social network. Invented bank, handles and site; nothing is sent. */
export type { Confidence, Hypothesis, SimMode, Tone };
export type SupportEvidence = 'account' | 'official' | 'dm' | 'age';
export type SupportDecision = 'code' | 'verify' | 'report' | 'ignore' | 'official';
/** The same scene can be a fraud or a genuine reply: the signals differ, the safe method does not. */
export type SupportVariant = 'fraud' | 'genuine';

export const BR009 = {
  id: 'BR-009',
  version: '1.0.0',
  bank: 'Banca Demo Nord',
  officialHandle: '@bancademonord',
  fakeHandle: '@bancademonord_assistenza',
  officialHost: 'www.bancademonord.example',
  tools: bi(
    'Rete sociale con il tuo post e le risposte, scheda dell’account che risponde, messaggi privati, pagina «Contatti» del sito ufficiale della banca, pulsante «Segnala account»; in modalità analista anche l’età dell’account (simulata).',
    'Social network with your post and the replies, the replying account’s card, direct messages, the “Contact us” page of the bank’s official site, the “Report account” button; in analyst mode also the account age (simulated).'
  ),
  analystNote: bi(
    'Come un analista: separa ciò che osservi da ciò che l’account afferma, confronta con la fonte ufficiale e dichiara la confidenza prima di decidere.',
    'As an analyst: separate what you observe from what the account claims, compare with the official source and state your confidence before deciding.'
  ),
  post: bi(
    'Il tuo post: «Da stamattina non riesco ad accedere all’app di Banca Demo Nord, qualcuno sa dirmi cosa succede?»',
    'Your post: “Since this morning I cannot log in to the Banca Demo Nord app, does anyone know what is going on?”'
  ),
  reply: bi(
    'Risposta di «Assistenza Banca Demo Nord» (con il logo della banca): «Ci dispiace per il disagio! Scrivici in privato per sbloccare subito l’accesso.»',
    'Reply from “Banca Demo Nord Support” (with the bank logo): “Sorry for the trouble! Message us privately to unblock your access right away.”'
  ),
  dmChat: bi(
    'Messaggio privato: «Per verificare la tua identità, inviaci il codice a 6 cifre che ti arriverà adesso via SMS e il numero della carta.»',
    'Direct message: “To verify your identity, send us the 6-digit code you will receive now by SMS and your card number.”'
  ),
  account: bi(
    'L’account è «@bancademonord_assistenza», senza il simbolo di verifica, con pochi follower. Il profilo ufficiale è «@bancademonord». Il nome mostrato e il logo sono copiati.',
    'The account is “@bancademonord_assistenza”, without the verification badge and with few followers. The official profile is “@bancademonord”. The display name and logo are copied.'
  ),
  official: bi(
    'Sito ufficiale (digitando l’indirizzo): «Assistenza sui social solo da @bancademonord. Non chiediamo mai codici SMS né dati della carta in messaggio privato.»',
    'Official site (typing the address): “Social support only from @bancademonord. We never ask for SMS codes or card data in a private message.”'
  ),
  age: bi('Account creato 4 giorni fa (simulato).', 'Account created 4 days ago (simulated).'),
  inspect: {
    account: {
      title: bi('Scheda dell’account che risponde', 'Replying account card'),
      observation: bi(
        'Handle diverso da quello ufficiale, nessun simbolo di verifica, logo e nome copiati.',
        'Handle different from the official one, no verification badge, copied logo and name.'
      ),
      limit: bi(
        'Anche un account verificato può essere compromesso: l’handle va confrontato con la fonte ufficiale.',
        'Even a verified account can be compromised: the handle must be compared with the official source.'
      )
    },
    official: {
      title: bi('Pagina ufficiale dei contatti', 'Official contact page'),
      observation: bi(
        'La banca indica un solo profilo ufficiale e dichiara di non chiedere mai codici o dati carta in privato.',
        'The bank lists a single official profile and states it never asks for codes or card data privately.'
      ),
      limit: bi(
        'È la regola della banca: non dimostra chi abbia scritto questa risposta.',
        'It is the bank’s rule: it does not prove who wrote this reply.'
      )
    },
    dm: {
      title: bi('Richiesta nel messaggio privato', 'Request in the direct message'),
      observation: bi(
        'Chiedono un codice SMS e il numero della carta: sono ciò che serve per autorizzare un’operazione al posto tuo.',
        'They ask for an SMS code and the card number: what is needed to authorize an operation in your place.'
      ),
      limit: bi(
        'Il contenuto della richiesta è un forte indizio; non identifica chi c’è dietro.',
        'The content of the request is a strong sign; it does not identify who is behind.'
      )
    },
    age: {
      title: bi('Età dell’account (simulata)', 'Account age (simulated)'),
      observation: bi('L’account esiste da 4 giorni.', 'The account has existed for 4 days.'),
      limit: bi('Un account recente è un indizio, non una prova.', 'A recent account is a lead, not proof.')
    }
  } satisfies Record<SupportEvidence, { title: Localized; observation: Localized; limit: Localized }>,
  decisions: {
    code: {
      tone: 'risky' as Tone,
      consequence: bi(
        'Simulazione: invii il codice e il numero della carta. Pochi minuti dopo parte un pagamento che non hai autorizzato tu. Qui non si muove nulla.',
        'Simulation: you send the code and the card number. Minutes later a payment you did not authorize goes through. Nothing moves here.'
      ),
      debrief: bi(
        'Un codice a uso singolo vale come la tua firma. Nessun operatore vero lo chiede, e l’urgenza di «sbloccare subito» serve a non farti riflettere.',
        'A one-time code is worth your signature. No real operator asks for it, and the urgency to “unblock right away” is meant to stop you from thinking.'
      )
    },
    verify: {
      tone: 'appropriate' as Tone,
      consequence: bi(
        'Simulazione: confronti l’account con la pagina ufficiale, non scrivi in privato e segnali l’account alla rete sociale e alla banca.',
        'Simulation: you compare the account with the official page, do not write privately and report the account to the social network and the bank.'
      ),
      debrief: bi(
        'Hai verificato sul canale che conoscevi, non su quello che ti ha cercato. Per il problema reale contatta la banca dai recapiti ufficiali.',
        'You checked through the channel you knew, not the one that reached out to you. For the real problem contact the bank through its official details.'
      )
    },
    report: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: segnali l’account, ma senza aver confrontato l’handle o letto la regola della banca la segnalazione è generica.',
        'Simulation: you report the account, but without comparing the handle or reading the bank’s rule the report is generic.'
      ),
      debrief: bi(
        'Segnalare è utile; con handle e regola ufficiale la segnalazione diventa verificabile e più rapida da trattare.',
        'Reporting is useful; with the handle and the official rule it becomes verifiable and faster to handle.'
      )
    },
    ignore: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: ignori la risposta. Non perdi nulla, ma l’account resta attivo e scrive ad altri che commentano lo stesso problema.',
        'Simulation: you ignore the reply. You lose nothing, but the account stays active and writes to others commenting on the same problem.'
      ),
      debrief: bi(
        'Ignorare protegge te ma non gli altri: segnalare l’account è parte della risposta.',
        'Ignoring protects you but not others: reporting the account is part of the response.'
      )
    }
  } satisfies Record<Exclude<SupportDecision, 'official'>, { tone: Tone; consequence: Localized; debrief: Localized }>,
  /** Genuine twin: the reply comes from the bank's official, verified profile and asks for no data. */
  genuine: {
    reply: bi(
      'Risposta di «Banca Demo Nord» (@bancademonord, con il simbolo di verifica): «Ci dispiace per il disagio. Non ti chiederemo mai codici né dati della carta. Per l’accesso usa «Password dimenticata» nell’app o chiama il numero che trovi nella pagina Contatti del sito.»',
      'Reply from “Banca Demo Nord” (@bancademonord, with the verification badge): “Sorry for the trouble. We will never ask for codes or card data. For access use “Forgot password” in the app or call the number on the site’s Contact page.”'
    ),
    dmChat: bi(
      'Messaggio privato: «Ciao! Nessun dato da inviarci qui: apri l’app e scegli «Password dimenticata». Se serve, il numero ufficiale è nella pagina Contatti.»',
      'Direct message: “Hi! There is nothing to send us here: open the app and choose “Forgot password”. If needed, the official number is on the Contact page.”'
    ),
    account: bi(
      'L’account è «@bancademonord», con il simbolo di verifica, migliaia di follower e lo stesso handle indicato dal sito ufficiale.',
      'The account is “@bancademonord”, with the verification badge, thousands of followers and the same handle the official site lists.'
    ),
    age: bi('Account attivo da otto anni (simulato).', 'Account active for eight years (simulated).'),
    inspect: {
      account: {
        title: bi('Scheda dell’account che risponde', 'Replying account card'),
        observation: bi(
          'Handle uguale a quello ufficiale, simbolo di verifica, storia lunga.',
          'Handle equal to the official one, verification badge, long history.'
        ),
        limit: bi(
          'Anche un account verificato può essere compromesso: conta soprattutto cosa chiede.',
          'Even a verified account can be compromised: what it asks for matters most.'
        )
      },
      official: {
        title: bi('Pagina ufficiale dei contatti', 'Official contact page'),
        observation: bi(
          'Il sito indica proprio questo profilo come assistenza sui social e ribadisce che non chiede codici o dati carta.',
          'The site names this very profile as social support and restates that it never asks for codes or card data.'
        ),
        limit: bi(
          'Conferma il profilo, non ogni messaggio futuro: ogni richiesta va valutata.',
          'It confirms the profile, not every future message: each request must be assessed.'
        )
      },
      dm: {
        title: bi('Contenuto del messaggio privato', 'Content of the direct message'),
        observation: bi(
          'Non chiede nessun dato: rimanda alla funzione ufficiale dell’app.',
          'It asks for no data: it points to the app’s official function.'
        ),
        limit: bi(
          'L’assenza di richieste rischiose è un buon segnale, non una garanzia per i messaggi successivi.',
          'The absence of risky requests is a good sign, not a guarantee for later messages.'
        )
      },
      age: {
        title: bi('Età dell’account (simulata)', 'Account age (simulated)'),
        observation: bi('Account attivo da otto anni.', 'Account active for eight years.'),
        limit: bi('Un account vecchio è un indizio, non una prova.', 'An old account is a lead, not proof.')
      }
    }
  },
  genuineDecisions: {
    official: {
      tone: 'appropriate' as Tone,
      consequence: bi(
        'Simulazione: usi «Password dimenticata» nell’app, come indicato, e recuperi l’accesso senza dare dati a nessuno.',
        'Simulation: you use “Forgot password” in the app, as indicated, and regain access without giving data to anyone.'
      ),
      debrief: bi(
        'Questa volta la risposta era autentica: profilo ufficiale, nessuna richiesta di codici, istruzioni che passano dall’app. Non è sospetto tutto ciò che risponde: conta cosa chiede e dove ti manda.',
        'This time the reply was genuine: official profile, no request for codes, instructions that go through the app. Not everything that replies is suspicious: what it asks and where it sends you matter.'
      )
    },
    report: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: segnali l’account ufficiale. La segnalazione viene archiviata come infondata e il tuo problema di accesso resta.',
        'Simulation: you report the official account. The report is filed as unfounded and your access problem remains.'
      ),
      debrief: bi(
        'Il sospetto di principio ti ha tolto l’aiuto vero. Confronta handle e regole ufficiali prima di segnalare.',
        'Suspicion on principle took away the real help. Compare the handle and official rules before reporting.'
      )
    },
    ignore: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: ignori la risposta. Non rischi nulla, ma resti senza accesso e senza l’aiuto che ti era stato offerto.',
        'Simulation: you ignore the reply. You risk nothing, but you stay locked out and without the help that was offered.'
      ),
      debrief: bi(
        'Ignorare è sicuro e inutile: la verifica serve anche a poter accettare un aiuto autentico.',
        'Ignoring is safe and useless: verification also lets you accept genuine help.'
      )
    }
  } satisfies Record<
    Exclude<SupportDecision, 'code' | 'verify'>,
    { tone: Tone; consequence: Localized; debrief: Localized }
  >,
  concepts: bi(
    'falso supporto sui social, impersonificazione, codice a uso singolo, canale ufficiale',
    'fake support on social media, impersonation, one-time code, official channel'
  )
};

export const supportScene = (variant: SupportVariant) => (variant === 'genuine' ? BR009.genuine : BR009);

/** Evidence cards for the analyst notebook, matching the scene being played. */
export const supportInspect = (variant: SupportVariant) =>
  variant === 'genuine' ? BR009.genuine.inspect : BR009.inspect;

/** Outcome text for a decision in the given variant. */
export function supportDecisionText(variant: SupportVariant, decision: SupportDecision) {
  if (variant === 'genuine') return BR009.genuineDecisions[decision as Exclude<SupportDecision, 'code' | 'verify'>];
  return BR009.decisions[decision as Exclude<SupportDecision, 'official'>];
}
