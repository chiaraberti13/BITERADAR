import { bi, type Localized } from '../types';
import type { Confidence, Hypothesis, SimMode, Tone } from './br001';

/** BR-009 · Fake customer support on a social network. Invented bank, handles and site; nothing is sent. */
export type { Confidence, Hypothesis, SimMode, Tone };
export type SupportEvidence = 'account' | 'official' | 'dm' | 'age';
export type SupportDecision = 'code' | 'verify' | 'report' | 'ignore';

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
    'Modalità analista: separa ciò che osservi da ciò che l’account afferma, confronta con la fonte ufficiale e dichiara la confidenza prima di decidere.',
    'Analyst mode: separate what you observe from what the account claims, compare with the official source and state your confidence before deciding.'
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
  } satisfies Record<SupportDecision, { tone: Tone; consequence: Localized; debrief: Localized }>,
  concepts: bi(
    'falso supporto sui social, impersonificazione, codice a uso singolo, canale ufficiale',
    'fake support on social media, impersonation, one-time code, official channel'
  )
};
