import type { Language } from '../types';

const ITEMS = [
  { id: 'br-001', href: '#sim', it: 'BR-001 · SMS', en: 'BR-001 · SMS' },
  { id: 'br-002', href: '#sim/br-002', it: 'BR-002 · Vishing', en: 'BR-002 · Vishing' },
  { id: 'br-003', href: '#sim/br-003', it: 'BR-003 · Browser e portale', en: 'BR-003 · Browser and portal' },
  { id: 'br-004', href: '#sim/br-004', it: 'BR-004 · Marketplace', en: 'BR-004 · Marketplace' },
  { id: 'br-005', href: '#sim/br-005', it: 'BR-005 · Chat «nuovo numero»', en: 'BR-005 · Chat “new number”' },
  { id: 'br-006', href: '#sim/br-006', it: 'BR-006 · QR sul parcometro', en: 'BR-006 · QR on the meter' },
  { id: 'br-007', href: '#sim/br-007', it: 'BR-007 · QR in un’email', en: 'BR-007 · QR in an email' },
  { id: 'br-008', href: '#sim/br-008', it: 'BR-008 · Conoscenza online', en: 'BR-008 · Online acquaintance' },
  { id: 'br-009', href: '#sim/br-009', it: 'BR-009 · Supporto sui social', en: 'BR-009 · Support on social media' },
  { id: 'br-010', href: '#sim/br-010', it: 'BR-010 · Nota vocale', en: 'BR-010 · Voice note' },
  { id: 'br-011', href: '#sim/br-011', it: 'BR-011 · Chat di gruppo', en: 'BR-011 · Group chat' },
  { id: 'br-012', href: '#sim/br-012', it: 'BR-012 · Fattura con nuovo IBAN', en: 'BR-012 · Invoice with a new IBAN' }
] as const;

/** Switcher shared by the interactive simulations. */
export function SimNav({ current, lang }: { current: (typeof ITEMS)[number]['id']; lang: Language }) {
  return (
    <nav className="sim-nav" aria-label={lang === 'it' ? 'Simulazioni interattive' : 'Interactive simulations'}>
      <a href="#hub">{lang === 'it' ? 'Tutte le simulazioni' : 'All simulations'}</a>
      {ITEMS.map((item) => (
        <a key={item.id} href={item.href} aria-current={item.id === current ? 'page' : undefined}>
          {item[lang]}
        </a>
      ))}
    </nav>
  );
}
