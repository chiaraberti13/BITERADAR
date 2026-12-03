import type { DnsObservation } from '../lib/dns';
import type { Language } from '../types';

const labels = {
  it: {
    found: 'Record osservato',
    empty: 'Risposta ricevuta, nessun record corrispondente',
    nxdomain: 'Il nome interrogato non esiste (NXDOMAIN)',
    unavailable: 'Consultazione non riuscita',
    revoked: 'Chiave revocata (p= vuoto)',
    published: 'Dati della chiave pubblicati; firma del messaggio da verificare separatamente'
  },
  en: {
    found: 'Record observed',
    empty: 'Response received, no matching record',
    nxdomain: 'Queried name does not exist (NXDOMAIN)',
    unavailable: 'Lookup unsuccessful',
    revoked: 'Key revoked (empty p=)',
    published: 'Key data published; message signature requires separate verification'
  }
};
export function DnsObservations({ rows, lang }: { rows: DnsObservation[]; lang: Language }) {
  const copy = labels[lang];
  return (
    <dl>
      {rows.map((row) => (
        <div key={row.kind}>
          <dt>
            <strong>{row.kind}</strong> · <code>{row.name}</code>
          </dt>
          <dd>
            {copy[row.status]} · <time dateTime={row.observedAt}>{row.observedAt}</time>
            {row.values.map((value, i) => (
              <div key={i}>
                <code>{row.kind === 'DKIM' ? (value === 'p=' ? copy.revoked : copy.published) : value}</code>
              </div>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}
