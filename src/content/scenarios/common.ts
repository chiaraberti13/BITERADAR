import { bi } from '../../types';
import type { DecisionKey, DecisionText } from '../../sim/scenario';

type Pair = [string, string];
type Full = [string, string, string, string];

const make = (tone: DecisionText['tone'], c: Pair, d: Pair): DecisionText => ({
  tone,
  consequence: bi(c[0], c[1]),
  debrief: bi(d[0], d[1])
});

/** Decisions of the scam scene: the debriefs of "hold" and "report" are the same for every scenario. */
export function fraudDecisions(c: {
  comply: Full;
  engage: Full;
  ignore: Full;
  /** Closing a false alarm without interacting can itself be the right move. */
  ignoreTone?: DecisionText['tone'];
  verified: Full;
  hold: Pair;
  report: Pair;
}): Record<DecisionKey, DecisionText> {
  const f = (tone: DecisionText['tone'], v: Full) => make(tone, [v[0], v[1]], [v[2], v[3]]);
  return {
    comply: f('risky', c.comply),
    engage: f('risky', c.engage),
    ignore: f(c.ignoreTone ?? 'incomplete', c.ignore),
    verified: f('appropriate', c.verified),
    complyChecked: f('risky', c.comply),
    hold: make('incomplete', c.hold, [
      'Fermarsi è la mossa giusta, ma senza una verifica il dubbio resta: la richiesta è ancora lì e la prossima volta potresti cedere.',
      'Stopping is the right move, but without a check the doubt remains: the request is still there and next time you might give in.'
    ]),
    report: make('incomplete', c.report, [
      'Segnalare è utile e protegge anche gli altri; senza una verifica indipendente, però, non sai se hai ragione e non chiudi il rischio per te.',
      'Reporting is useful and protects others too; without an independent check, though, you do not know whether you are right and you do not close your own risk.'
    ])
  };
}

/** Decisions of the genuine twin: acting blindly on a true message is a good outcome but not a good decision. */
export function genuineDecisions(c: {
  comply: Pair;
  engage: Pair;
  hold: Pair;
  report: Pair;
  ignore: Pair;
  verified: Pair;
  complyChecked: Pair;
}): Record<DecisionKey, DecisionText> {
  return {
    comply: make('incomplete', c.comply, [
      'Esito buono, decisione non verificata: lo stesso gesto su una comunicazione falsa costa caro. Prima si controlla con una fonte tua.',
      'Good outcome, unverified decision: the same move on a fake communication is costly. First you check with a source of your own.'
    ]),
    engage: make('incomplete', c.engage, [
      'Hai agito sul canale proposto dal messaggio. Qui andava bene; per non dipendere da esso, raggiungi lo stesso servizio con un canale che scegli tu.',
      'You acted on the channel the message offered. It was fine here; to avoid depending on it, reach the same service through a channel you choose.'
    ]),
    hold: make('incomplete', c.hold, [
      'Fermarsi è prudente, ma la verifica era a pochi passi: senza completarla non risolvi il dubbio.',
      'Stopping is prudent, but the check was a few steps away: without completing it you do not settle the doubt.'
    ]),
    report: make('incomplete', c.report, [
      'Gli elementi verificabili non giustificavano la segnalazione: diffidare per sistema ha un costo.',
      'The verifiable elements did not justify the report: distrusting by default has a cost.'
    ]),
    ignore: make('incomplete', c.ignore, [
      'Ignorare qui non costa nulla, ma non sapevi se la comunicazione fosse vera: un controllo avrebbe chiuso il dubbio.',
      'Ignoring costs nothing here, but you did not know whether the communication was genuine: a check would have settled it.'
    ]),
    verified: make('appropriate', c.verified, [
      'Hai verificato con fonti tue prima di decidere. Qui la comunicazione era vera, ma il metodo non dipendeva dall’esito.',
      'You verified with sources of your own before deciding. The communication was genuine here, but the method did not depend on the outcome.'
    ]),
    complyChecked: make('appropriate', c.complyChecked, [
      'Questa volta era vera. Hai agito dopo aver controllato con una fonte tua: il metodo vale anche quando l’esito è buono.',
      'This time it was genuine. You acted after checking with a source of your own: the method holds even when the outcome is good.'
    ])
  };
}
