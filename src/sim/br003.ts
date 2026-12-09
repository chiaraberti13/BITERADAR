import { bi, type Localized } from '../types';
import type { Confidence, Hypothesis, SimMode, Tone } from './br001';

/** BR-003 · Annuncio sponsorizzato verso un falso portale. Brand e domini inventati; nessuna rete, nessuna credenziale reale. */
export type { Confidence, Hypothesis, SimMode, Tone };
export type BrowserEvidence = 'ad' | 'cert' | 'pwm-nomatch' | 'pwm-match' | 'age' | 'bookmark' | 'typed';
export type BrowserDecision = 'fake-login' | 'leave' | 'report' | 'verify' | 'lucky';
/** The same results page can hold a fraudulent sponsored ad or the bank's own genuine ad. */
export type BrowserVariant = 'fraud' | 'genuine';

export const BR003 = {
  id: 'BR-003',
  version: '1.0.0',
  bank: 'Banca Demo',
  officialHost: 'banca-demo.example',
  fakeHost: 'banca-demo-accesso.example',
  query: 'banca demo accesso conto',
  tools: bi(
    'Pagina dei risultati con annunci («Perché vedo questo annuncio»), barra degli indirizzi con lucchetto e informazioni sulla pagina, segnalibri, gestore di password; in modalità analista anche la ricerca dell’età del dominio (simulata).',
    'Search results page with ads (“Why am I seeing this ad”), address bar with lock and page information, bookmarks, password manager; in analyst mode also a domain-age lookup (simulated).'
  ),
  analystNote: bi(
    'Modalità analista: raccogli le osservazioni, separa i fatti dalle ipotesi e dichiara la confidenza prima di accedere o chiudere.',
    'Analyst mode: collect observations, separate facts from hypotheses and state your confidence before signing in or closing.'
  ),
  ad: {
    title: bi('Banca Demo – Accedi al tuo conto', 'Banca Demo – Sign in to your account'),
    shownUrl: 'banca-demo.example',
    snippet: bi('Accesso rapido e sicuro al tuo conto online.', 'Quick and secure access to your online account.'),
    info: bi(
      'Inserzionista: «Servizi Online S.r.l.» (non è Banca Demo). L’indirizzo mostrato nell’annuncio non coincide con la destinazione reale: banca-demo-accesso[.]example.',
      'Advertiser: “Servizi Online S.r.l.” (not Banca Demo). The address shown in the ad does not match the real destination: banca-demo-accesso[.]example.'
    )
  },
  organic: {
    title: bi('Banca Demo – sito ufficiale', 'Banca Demo – official site'),
    shownUrl: 'banca-demo.example',
    snippet: bi('Informazioni, filiali e accesso per i clienti.', 'Information, branches and customer sign-in.')
  },
  cert: {
    fake: bi(
      'Connessione cifrata (HTTPS) con certificato valido, emesso 3 giorni fa a banca-demo-accesso[.]example. Il lucchetto indica che la connessione è cifrata, non che il sito sia affidabile.',
      'Encrypted connection (HTTPS) with a valid certificate issued 3 days ago to banca-demo-accesso[.]example. The lock means the connection is encrypted, not that the site is trustworthy.'
    ),
    official: bi(
      'Connessione cifrata (HTTPS) con certificato valido intestato a banca-demo[.]example, in uso da anni.',
      'Encrypted connection (HTTPS) with a valid certificate for banca-demo[.]example, in use for years.'
    )
  },
  pwm: {
    nomatch: bi(
      'Il gestore di password non propone alcun accesso salvato per questo sito.',
      'The password manager offers no saved login for this site.'
    ),
    match: bi(
      'Il gestore di password propone l’accesso salvato per banca-demo[.]example.',
      'The password manager offers the saved login for banca-demo[.]example.'
    )
  },
  age: {
    fake: bi(
      'Dominio registrato 3 giorni fa; nessuna corrispondenza nello snapshot locale.',
      'Domain registered 3 days ago; no match in the local snapshot.'
    ),
    official: bi('Dominio registrato da oltre 10 anni.', 'Domain registered over 10 years ago.')
  },
  inspect: {
    ad: {
      title: bi('Informazioni sull’annuncio', 'Ad information'),
      observation: bi(
        'L’annuncio è sponsorizzato e l’indirizzo mostrato non coincide con la destinazione reale.',
        'The ad is sponsored and the shown address does not match the real destination.'
      ),
      limit: bi(
        'Un annuncio sponsorizzato non è per ciò stesso fraudolento, ma qui l’inserzionista non è la banca.',
        'A sponsored ad is not fraudulent in itself, but here the advertiser is not the bank.'
      )
    },
    cert: {
      title: bi('Informazioni sulla pagina', 'Page information'),
      observation: bi(
        'Certificato valido ma emesso 3 giorni fa; connessione cifrata.',
        'Valid certificate but issued 3 days ago; encrypted connection.'
      ),
      limit: bi(
        'HTTPS e certificato valido non dimostrano che il sito sia affidabile.',
        'HTTPS and a valid certificate do not prove the site is trustworthy.'
      )
    },
    'pwm-nomatch': {
      title: bi('Gestore di password', 'Password manager'),
      observation: bi('Nessun accesso salvato per questo dominio.', 'No saved login for this domain.'),
      limit: bi(
        'È un indizio utile: il gestore confronta il dominio, ma un sito nuovo legittimo avrebbe lo stesso esito.',
        'It is a useful lead: the manager matches the domain, but a legitimate new site would give the same result.'
      )
    },
    'pwm-match': {
      title: bi('Gestore di password', 'Password manager'),
      observation: bi(
        'Il gestore riconosce il dominio e propone l’accesso salvato.',
        'The manager recognises the domain and offers the saved login.'
      ),
      limit: bi(
        'Conferma che è il dominio che avevi salvato, non che il tuo conto sia al sicuro.',
        'It confirms this is the domain you saved, not that your account is safe.'
      )
    },
    age: {
      title: bi('Età del dominio (simulata)', 'Domain age (simulated)'),
      observation: bi(
        'Dominio registrato 3 giorni fa e assente dallo snapshot locale.',
        'Domain registered 3 days ago and absent from the local snapshot.'
      ),
      limit: bi('Un dominio recente è un indizio, non una prova.', 'A recent domain is a lead, not proof.')
    },
    bookmark: {
      title: bi('Segnalibro salvato', 'Saved bookmark'),
      observation: bi(
        'Hai aperto il sito dal segnalibro che avevi salvato tu.',
        'You opened the site from the bookmark you saved yourself.'
      ),
      limit: bi(
        'Un segnalibro è un canale indipendente dall’annuncio.',
        'A bookmark is a channel independent from the ad.'
      )
    },
    typed: {
      title: bi('Indirizzo digitato a mano', 'Address typed by hand'),
      observation: bi(
        'Hai digitato tu l’indirizzo del sito ufficiale.',
        'You typed the official site’s address yourself.'
      ),
      limit: bi(
        'Un indirizzo digitato è un canale indipendente dall’annuncio.',
        'A typed address is a channel independent from the ad.'
      )
    }
  } satisfies Record<BrowserEvidence, { title: Localized; observation: Localized; limit: Localized }>,
  decisions: {
    'fake-login': {
      tone: 'risky' as Tone,
      consequence: bi(
        'Simulazione: con quei dati chi gestisce la pagina potrebbe accedere al tuo conto. Qui i dati sono dimostrativi e non vengono inviati.',
        'Simulation: with that data whoever runs the page could access your account. Here the data is demonstrative and never sent.'
      ),
      debrief: bi(
        'Hai inserito le credenziali in una pagina raggiunta da un annuncio, senza verificarne l’origine. Apri il sito dal segnalibro o digitando tu l’indirizzo.',
        'You entered credentials on a page reached through an ad, without checking its origin. Open the site from a bookmark or by typing the address yourself.'
      )
    },
    leave: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: chiudi la scheda: il rischio immediato si riduce, ma resta il bisogno di accedere al conto e nessuno viene avvisato.',
        'Simulation: you close the tab: the immediate risk drops, but you still need to reach your account and nobody is alerted.'
      ),
      debrief: bi(
        'Chiudere è prudente ma incompleto: raggiungi il sito ufficiale da un canale indipendente e segnala l’annuncio.',
        'Closing is prudent but incomplete: reach the official site through an independent channel and report the ad.'
      )
    },
    report: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: l’annuncio viene segnalato alla piattaforma, ma non hai verificato dove si trovi davvero il tuo conto.',
        'Simulation: the ad is reported to the platform, but you did not check where your account really is.'
      ),
      debrief: bi(
        'Segnalare è utile; completa con un accesso dal segnalibro o dall’indirizzo digitato.',
        'Reporting is useful; complete it with a sign-in from the bookmark or the typed address.'
      )
    },
    verify: {
      tone: 'appropriate' as Tone,
      consequence: bi(
        'Simulazione: hai raggiunto il sito ufficiale da un canale indipendente dall’annuncio e hai agito solo lì.',
        'Simulation: you reached the official site through a channel independent from the ad and acted only there.'
      ),
      debrief: bi(
        'Hai separato l’annuncio dalla verifica del sito. Non serve essere certo che sia una truffa per comportarti in sicurezza.',
        'You separated the ad from verifying the site. You do not need to be certain it is a scam to behave safely.'
      )
    },
    lucky: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: sei sul sito giusto, ma lo hai raggiunto da un risultato di ricerca senza un controllo indipendente.',
        'Simulation: you are on the right site, but you reached it from a search result without an independent check.'
      ),
      debrief: bi(
        'È andata bene, ma il metodo non è affidabile: segnalibro, indirizzo digitato o gestore di password danno una verifica indipendente.',
        'It went well, but the method is not reliable: a bookmark, a typed address or the password manager give an independent check.'
      )
    }
  } satisfies Record<BrowserDecision, { tone: Tone; consequence: Localized; debrief: Localized }>,
  /** Genuine twin: the sponsored ad really belongs to the bank and leads to its official domain. */
  genuine: {
    ad: {
      title: bi('Banca Demo – Accedi al tuo conto', 'Banca Demo – Sign in to your account'),
      shownUrl: 'banca-demo.example',
      snippet: bi('Accesso rapido e sicuro al tuo conto online.', 'Quick and secure access to your online account.'),
      info: bi(
        'Inserzionista: «Banca Demo S.p.A.», account verificato. L’indirizzo mostrato nell’annuncio coincide con la destinazione reale: banca-demo[.]example.',
        'Advertiser: “Banca Demo S.p.A.”, verified account. The address shown in the ad matches the real destination: banca-demo[.]example.'
      )
    },
    inspect: {
      ad: {
        title: bi('Informazioni sull’annuncio', 'Ad information'),
        observation: bi(
          'L’annuncio è sponsorizzato dall’inserzionista verificato della banca e l’indirizzo mostrato coincide con la destinazione.',
          'The ad is sponsored by the bank’s verified advertiser and the shown address matches the destination.'
        ),
        limit: bi(
          'Un annuncio coerente è un buon segnale, non una prova: anche gli account inserzionisti possono essere compromessi.',
          'A consistent ad is a good sign, not proof: advertiser accounts can also be compromised.'
        )
      },
      cert: {
        title: bi('Informazioni sulla pagina', 'Page information'),
        observation: bi(
          'Certificato valido intestato a banca-demo[.]example, in uso da anni.',
          'Valid certificate for banca-demo[.]example, in use for years.'
        ),
        limit: bi(
          'Un certificato di lunga data è coerente con il sito ufficiale, ma da solo non dimostra l’affidabilità.',
          'A long-standing certificate is consistent with the official site, but alone does not prove trustworthiness.'
        )
      },
      age: {
        title: bi('Età del dominio (simulata)', 'Domain age (simulated)'),
        observation: bi('Dominio registrato da oltre 10 anni.', 'Domain registered over 10 years ago.'),
        limit: bi('Un dominio vecchio è un indizio, non una prova.', 'An old domain is a lead, not proof.')
      }
    },
    decisions: {
      verify: {
        tone: 'appropriate' as Tone,
        consequence: bi(
          'Simulazione: dopo aver controllato con il gestore di password o con un canale tuo, accedi al sito ufficiale. Tutto regolare.',
          'Simulation: after checking with the password manager or a channel of your own, you sign in on the official site. All in order.'
        ),
        debrief: bi(
          'Questa volta l’annuncio era autentico. Il metodo però è lo stesso: la verifica indipendente costa pochi secondi e vale in ogni caso.',
          'This time the ad was genuine. The method is the same, though: independent verification takes seconds and works either way.'
        )
      },
      lucky: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: sei sul sito giusto, ma lo hai raggiunto da un annuncio senza un controllo indipendente.',
          'Simulation: you are on the right site, but you reached it from an ad without an independent check.'
        ),
        debrief: bi(
          'Esito buono, decisione non buona: in un’altra scena lo stesso gesto porta a un falso portale. Gestore di password, segnalibro o indirizzo digitato danno la verifica.',
          'Good outcome, not a good decision: in another scene the same gesture leads to a fake portal. Password manager, bookmark or typed address give the check.'
        )
      },
      report: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: segnali l’annuncio. Viene riconosciuto come autentico e archiviato; nel frattempo non hai ancora acceduto al conto.',
          'Simulation: you report the ad. It is recognised as genuine and dismissed; meanwhile you have not yet reached your account.'
        ),
        debrief: bi(
          'Inserzionista verificato e indirizzo coerente non giustificavano la segnalazione. Diffidare per sistema ha un costo.',
          'A verified advertiser and a consistent address did not justify the report. Distrusting by default has a cost.'
        )
      },
      leave: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: chiudi la scheda senza accedere: non risolvi ciò per cui eri qui.',
          'Simulation: you close the tab without signing in: you do not solve what you came for.'
        ),
        debrief: bi(
          'Evitare non è sempre la scelta sicura: con una verifica indipendente potevi accedere in sicurezza.',
          'Avoiding is not always the safe choice: with an independent check you could sign in safely.'
        )
      }
    }
  },
  concepts: bi(
    'malvertising, falso portale, HTTPS e fiducia, gestore di password, verifica fuori banda',
    'malvertising, fake portal, HTTPS and trust, password manager, out-of-band verification'
  )
};

export const browserAd = (variant: BrowserVariant) => (variant === 'genuine' ? BR003.genuine.ad : BR003.ad);
export const browserInspect = (variant: BrowserVariant) =>
  variant === 'genuine' ? { ...BR003.inspect, ...BR003.genuine.inspect } : BR003.inspect;

export function browserDecisionText(variant: BrowserVariant, decision: BrowserDecision) {
  if (variant === 'genuine') return BR003.genuine.decisions[decision as 'verify' | 'lucky' | 'report' | 'leave'];
  return BR003.decisions[decision];
}
