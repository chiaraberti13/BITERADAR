import { bi, type Localized } from '../types';

/**
 * Honest coverage of the twelve learning domains: what exists today and what is only planned.
 * Statuses are facts about this repository (guides in `guides.json`, labs in `labs/catalog`,
 * simulations in the game, exercises in `assessment/catalog`), verified by unit tests; a
 * planned domain is never presented as available.
 */
export type Status = 'D' | 'P' | 'PL';

export interface Domain {
  id: string;
  name: Localized;
  /** Guide that teaches the domain, when one exists. */
  guide?: string;
  tool: Status;
  lab: Status;
  simulation: Status;
  assessment: Status;
}

export const DOMAINS: readonly Domain[] = [
  {
    id: 'email-fundamentals',
    name: bi('Fondamenti dell’email (SMTP, MIME, header)', 'Email fundamentals (SMTP, MIME, headers)'),
    guide: 'headers',
    tool: 'D',
    lab: 'PL',
    simulation: 'P',
    assessment: 'P'
  },
  {
    id: 'authentication',
    name: bi('SPF, DKIM, DMARC, ARC, allineamento', 'SPF, DKIM, DMARC, ARC, alignment'),
    guide: 'authentication',
    tool: 'D',
    lab: 'D',
    simulation: 'D',
    assessment: 'D'
  },
  {
    id: 'dns',
    name: bi('DNS e domini (MX, TXT, IDN, Punycode)', 'DNS and domains (MX, TXT, IDN, Punycode)'),
    tool: 'D',
    lab: 'D',
    simulation: 'PL',
    assessment: 'P'
  },
  {
    id: 'forensics',
    name: bi('Email forensics', 'Email forensics'),
    guide: 'forensic-triage',
    tool: 'D',
    lab: 'D',
    simulation: 'P',
    assessment: 'P'
  },
  {
    id: 'phishing',
    name: bi('Phishing e social engineering', 'Phishing and social engineering'),
    guide: 'social-engineering',
    tool: 'D',
    lab: 'PL',
    simulation: 'D',
    assessment: 'D'
  },
  {
    id: 'bec',
    name: bi('Business Email Compromise', 'Business Email Compromise'),
    guide: 'payments',
    tool: 'P',
    lab: 'PL',
    simulation: 'PL',
    assessment: 'P'
  },
  {
    id: 'url',
    name: bi('Analisi degli URL', 'URL analysis'),
    guide: 'links-and-spoofing',
    tool: 'D',
    lab: 'D',
    simulation: 'D',
    assessment: 'P'
  },
  {
    id: 'attachments',
    name: bi('Allegati', 'Attachments'),
    guide: 'attachment-and-container-analysis',
    tool: 'D',
    lab: 'PL',
    simulation: 'P',
    assessment: 'P'
  },
  {
    id: 'messaging',
    name: bi('Sicurezza della messaggistica', 'Messaging security'),
    guide: 'message-scam-field-guide',
    tool: 'D',
    lab: 'PL',
    simulation: 'D',
    assessment: 'P'
  },
  {
    id: 'threat-intel',
    name: bi('Threat intelligence', 'Threat intelligence'),
    guide: 'infrastructure-and-detection',
    tool: 'PL',
    lab: 'PL',
    simulation: 'PL',
    assessment: 'PL'
  },
  {
    id: 'soc',
    name: bi('Operazioni SOC', 'SOC operations'),
    tool: 'PL',
    lab: 'PL',
    simulation: 'PL',
    assessment: 'PL'
  },
  {
    id: 'incident-response',
    name: bi('Incident response', 'Incident response'),
    guide: 'incident-reporting',
    tool: 'P',
    lab: 'D',
    simulation: 'PL',
    assessment: 'PL'
  }
];

export const STATUS_LABEL: Record<Status, Localized> = {
  D: bi('Disponibile', 'Available'),
  P: bi('Parziale', 'Partial'),
  PL: bi('Pianificato', 'Planned')
};
