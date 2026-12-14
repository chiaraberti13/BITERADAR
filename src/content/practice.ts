import { bi, type Localized } from '../types';

/** Interactive simulations whose outcome is tracked (id, tone, day only). */
export const PRACTICE_IDS = [
  'br-001',
  'br-002',
  'br-003',
  'br-004',
  'br-005',
  'br-006',
  'br-007',
  'br-008',
  'br-009',
  'br-010',
  'br-011',
  'br-012',
  'br-013',
  'br-014',
  'br-015',
  'br-016',
  'br-017',
  'br-018',
  'br-019'
] as const;
export type PracticeId = (typeof PRACTICE_IDS)[number];
export type PracticeTone = 'risky' | 'incomplete' | 'appropriate';

export const PRACTICE_INFO: Record<PracticeId, { href: string; title: Localized }> = {
  'br-001': { href: '#sim', title: bi('SMS di consegna', 'Delivery SMS') },
  'br-002': { href: '#sim/br-002', title: bi('Telefonata della banca', 'Call from the bank') },
  'br-003': { href: '#sim/br-003', title: bi('Annuncio e portale', 'Ad and portal') },
  'br-004': { href: '#sim/br-004', title: bi('Marketplace', 'Marketplace') },
  'br-005': { href: '#sim/br-005', title: bi('Chat «nuovo numero»', 'Chat “new number”') },
  'br-006': { href: '#sim/br-006', title: bi('QR sul parcometro', 'QR on the parking meter') },
  'br-007': { href: '#sim/br-007', title: bi('QR in un’email', 'QR in an email') },
  'br-008': { href: '#sim/br-008', title: bi('Conoscenza online', 'Online acquaintance') },
  'br-009': { href: '#sim/br-009', title: bi('Supporto sui social', 'Support on social media') },
  'br-010': { href: '#sim/br-010', title: bi('Nota vocale di un familiare', 'Voice note from a relative') },
  'br-011': { href: '#sim/br-011', title: bi('Chat di gruppo', 'Group chat') },
  'br-012': { href: '#sim/br-012', title: bi('Fattura con nuovo IBAN', 'Invoice with a new IBAN') },
  'br-013': { href: '#sim/br-013', title: bi('Avviso «computer infetto»', '“Infected computer” warning') },
  'br-014': { href: '#sim/br-014', title: bi('Gruppo di investimenti', 'Investment group') },
  'br-015': { href: '#sim/br-015', title: bi('Offerta di lavoro', 'Job offer') },
  'br-016': { href: '#sim/br-016', title: bi('Il direttore in chat', 'The director in chat') },
  'br-017': { href: '#sim/br-017', title: bi('Campagna su più canali', 'Campaign across channels') },
  'br-018': { href: '#sim/br-018', title: bi('Avviso di pagamento ufficiale', 'Official payment notice') },
  'br-019': { href: '#sim/br-019', title: bi('Wi-Fi gratis al bar', 'Free Wi-Fi at the café') }
};
