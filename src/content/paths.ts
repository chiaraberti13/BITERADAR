import { bi, type Localized } from '../types';
import type { PracticeId } from './practice';

/**
 * Role-based learning paths (AN-02): four curated sequences of scenes, guides and terms for people who
 * start from different places. Progress is only what the device really knows: which scenes were tried
 * and which were recognised on the first attempt. Guides and terms are links, not tracked.
 */
export const PATH_IDS = ['family', 'work', 'seniors', 'start-cyber'] as const;
export type PathId = (typeof PATH_IDS)[number];

export interface LearningPath {
  title: Localized;
  forWhom: Localized;
  /** Scenes in the order to try them. */
  scenes: readonly PracticeId[];
  /** Guide slugs (guides.json) to read alongside. */
  guides: readonly string[];
  /** Glossary term ids (glossaryTerms.ts) worth knowing. */
  terms: readonly string[];
}

export const LEARNING_PATHS: Record<PathId, LearningPath> = {
  family: {
    title: bi('In famiglia', 'In the family'),
    forWhom: bi(
      'Per chi usa soprattutto WhatsApp, SMS e social e vuole proteggere sé e i propri cari da messaggi di conoscenti, falsi parenti e false occasioni.',
      'For people who mostly use WhatsApp, SMS and social media and want to protect themselves and their loved ones from messages from “acquaintances”, fake relatives and false opportunities.'
    ),
    scenes: ['br-005', 'br-010', 'br-001', 'br-011', 'br-008', 'br-004'],
    guides: ['protecting-family-and-colleagues', 'whatsapp-and-messaging-app-scams', 'i-clicked-what-now'],
    terms: ['out-of-band', 'voice-cloning', 'deepfake', 'smishing', 'romance-scam']
  },
  work: {
    title: bi('Ufficio e pagamenti', 'Office and payments'),
    forWhom: bi(
      'Per chi gestisce fatture, bonifici, posta aziendale o richieste di colleghi e fornitori, dove l’errore costa denaro.',
      'For people who handle invoices, transfers, company mail or requests from colleagues and suppliers, where a mistake costs money.'
    ),
    scenes: ['br-012', 'br-016', 'br-007', 'br-009', 'br-015', 'br-003'],
    guides: ['payments', 'social-engineering', 'pec-and-legal-notices', 'incident-reporting'],
    terms: ['bec', 'supplier-fraud', 'display-name', 'reply-to', 'impersonation']
  },
  seniors: {
    title: bi('Con calma, senza fretta', 'Calmly, without rushing'),
    forWhom: bi(
      'Per chi riceve telefonate della «banca», avvisi di pacchi e allarmi sul computer, e vuole una regola semplice da ricordare: fermarsi e verificare da soli.',
      'For people who get “bank” calls, parcel notices and computer alarms, and want one simple rule to remember: stop and check on your own.'
    ),
    scenes: ['br-002', 'br-001', 'br-013', 'br-006', 'br-010'],
    guides: ['delivery-bank-and-authority-messages', 'sms-voice-and-messaging-scams', 'i-clicked-what-now'],
    terms: ['vishing', 'otp', 'smishing', 'out-of-band', 'phishing']
  },
  'start-cyber': {
    title: bi('Parto dalla cybersecurity', 'Starting in cybersecurity'),
    forWhom: bi(
      'Per chi vuole passare dal riconoscere un messaggio sospetto a leggere intestazioni, autenticazione e collegamenti con metodo, fino all’Analizzatore.',
      'For people who want to move from spotting a suspicious message to reading headers, authentication and links methodically, up to the Analyzer.'
    ),
    scenes: ['br-003', 'br-007', 'br-012', 'br-017', 'br-014'],
    guides: ['what-is-phishing', 'links-and-spoofing', 'authentication', 'headers', 'forensic-triage'],
    terms: ['spf', 'dkim', 'dmarc', 'alignment', 'lookalike-domain', 'ioc']
  }
};
