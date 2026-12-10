import { bi } from '../../types';

export const REPORT_TEXT = {
  'report-preview': bi('Anteprima del report', 'Report preview'),
  'check-names-addresses-and-case-ids': bi(
    'Controlla nomi, indirizzi e numeri di pratica. L’oscuramento automatico può lasciare dati personali.',
    'Check names, addresses and case IDs. Automatic redaction can leave personal details.'
  ),
  'included-fields': bi('Campi inclusi', 'Included fields'),
  'sender-subject-and-recipients': bi('Mittente, oggetto e destinatari', 'Sender, subject and recipients'),
  'delivery-trace': bi('Traccia di consegna', 'Delivery trace'),
  indicators: bi('Indicatori', 'Indicators'),
  'redact-personal-data': bi('Oscura i dati personali', 'Redact personal data'),
  'editable-preview': bi('Anteprima modificabile', 'Editable preview'),
  'redact-selection': bi('Oscura selezione', 'Redact selection'),
  'print-pdf': bi('Stampa / PDF', 'Print / PDF')
} as const;
