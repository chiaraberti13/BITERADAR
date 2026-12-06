/**
 * Local threat-intelligence snapshot: a small, versioned, fully synthetic dataset used by the
 * IOC explorer lab. Lookups are pure string comparisons: nothing is fetched or resolved, and the
 * reference date is fixed so results are deterministic.
 */
export type IocType = 'domain' | 'ipv4';
export type IocConfidence = 'low' | 'medium' | 'high';
export type IocDisposition = 'reported-malicious' | 'known-benign';

export interface IocEntry {
  indicator: string;
  type: IocType;
  disposition: IocDisposition;
  source: string;
  lastSeen: string;
  confidence: IocConfidence;
}

export const IOC_SNAPSHOT = {
  version: '2026-12-01.1',
  generatedAt: '2026-12-01T00:00:00Z',
  /** Fixed reference date used to compute the age of an observation. */
  referenceDate: '2026-12-06T00:00:00Z',
  coverage: ['domain', 'ipv4'] as IocType[],
  entries: [
    {
      indicator: 'login-secure.badhost.example',
      type: 'domain',
      disposition: 'reported-malicious',
      source: 'Synthetic feed A',
      lastSeen: '2026-12-03T00:00:00Z',
      confidence: 'high'
    },
    {
      indicator: '203.0.113.50',
      type: 'ipv4',
      disposition: 'reported-malicious',
      source: 'Synthetic feed B',
      lastSeen: '2025-10-28T00:00:00Z',
      confidence: 'low'
    },
    {
      indicator: 'cdn.shared-host.example',
      type: 'domain',
      disposition: 'known-benign',
      source: 'Synthetic allowlist',
      lastSeen: '2026-11-20T00:00:00Z',
      confidence: 'medium'
    }
  ] as IocEntry[]
};

export const STALE_AFTER_DAYS = 90;

export interface IocLookup {
  indicator: string;
  type: IocType | 'unsupported';
  snapshotVersion: string;
  matched: boolean;
  entries: (IocEntry & { ageDays: number; stale: boolean })[];
  /** Always true: a snapshot match is an indicator, never a verdict about the message. */
  isVerdict: false;
}

export function classifyIndicator(value: string): IocType | 'unsupported' {
  if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(value) && value.split('.').every((part) => Number(part) < 256)) return 'ipv4';
  if (/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/.test(value)) return 'domain';
  return 'unsupported';
}

export function lookupIndicator(raw: string, snapshot = IOC_SNAPSHOT): IocLookup {
  const indicator = raw.trim().toLowerCase();
  const reference = Date.parse(snapshot.referenceDate);
  const entries = snapshot.entries
    .filter((entry) => entry.indicator === indicator)
    .map((entry) => {
      const ageDays = Math.floor((reference - Date.parse(entry.lastSeen)) / 86_400_000);
      return { ...entry, ageDays, stale: ageDays > STALE_AFTER_DAYS };
    });
  return {
    indicator,
    type: classifyIndicator(indicator),
    snapshotVersion: snapshot.version,
    matched: entries.length > 0,
    entries,
    isVerdict: false
  };
}
