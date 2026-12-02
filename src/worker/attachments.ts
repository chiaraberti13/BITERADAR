import type { AttachmentInfo } from '../types';

const HIGH_RISK_EXT = new Set([
  'exe',
  'scr',
  'bat',
  'cmd',
  'ps1',
  'vbs',
  'vbe',
  'js',
  'jse',
  'wsf',
  'hta',
  'lnk',
  'iso',
  'img',
  'vhd',
  'vhdx',
  'one',
  'msi',
  'dll'
]);

const EXPECTED_SIGNATURES: Record<string, string> = {
  pdf: 'PDF',
  zip: 'ZIP',
  docx: 'ZIP',
  xlsx: 'ZIP',
  pptx: 'ZIP',
  docm: 'ZIP',
  xlsm: 'ZIP',
  pptm: 'ZIP',
  png: 'PNG',
  jpg: 'JPEG',
  jpeg: 'JPEG',
  exe: 'PE',
  dll: 'PE',
  lnk: 'LNK',
  iso: 'ISO',
  svg: 'SVG',
  html: 'HTML',
  htm: 'HTML'
};

export async function inspectFile(
  name: string,
  type: string,
  bytes: Uint8Array,
  options?: { embeddedNote?: boolean }
): Promise<AttachmentInfo> {
  const prefix = Array.from(bytes.subarray(0, 8)).join(',');
  const sample = new TextDecoder('latin1').decode(bytes);
  const head = sample.slice(0, 512).trimStart().toLowerCase();
  const ext = name.toLowerCase().split('.').pop() ?? '';
  const isIso =
    (bytes.length > 0x8006 && sample.slice(0x8001, 0x8006) === 'CD001') ||
    (bytes.length > 0x8806 && sample.slice(0x8801, 0x8806) === 'CD001');

  const signature = sample.startsWith('%PDF-')
    ? 'PDF'
    : prefix.startsWith('80,75,3,4')
      ? 'ZIP'
      : prefix.startsWith('208,207,17,224')
        ? 'OLE'
        : prefix.startsWith('77,90')
          ? 'PE'
          : prefix.startsWith('76,0,0,0,1,20,2,0')
            ? 'LNK'
            : isIso
              ? 'ISO'
              : prefix.startsWith('137,80,78,71')
                ? 'PNG'
                : prefix.startsWith('255,216,255')
                  ? 'JPEG'
                  : head.startsWith('<svg') || (head.startsWith('<?xml') && head.includes('<svg'))
                    ? 'SVG'
                    : head.startsWith('<!doctype html') || head.startsWith('<html')
                      ? 'HTML'
                      : '—';

  const flags: string[] = [];

  if (options?.embeddedNote) {
    flags.push('embedded MSG/OLE (unextracted)');
  }

  if (/\.[a-z0-9]{2,5}\.(exe|scr|bat|cmd|ps1|vbs|js|jse|wsf|hta|lnk|iso|img|vhd|vhdx|html|htm|svg)$/i.test(name)) {
    flags.push('double extension');
  }

  if (HIGH_RISK_EXT.has(ext)) {
    flags.push('high-risk .' + ext);
  }

  if (
    (EXPECTED_SIGNATURES[ext] && EXPECTED_SIGNATURES[ext] !== signature && signature !== '—') ||
    (signature === 'PE' && ext !== 'exe' && ext !== 'dll')
  ) {
    flags.push('extension ≠ signature');
  }

  if (signature === 'PE') flags.push('PE');
  if (signature === 'LNK') flags.push('Windows LNK');
  if (signature === 'ISO') flags.push('Disk image ISO');

  if (signature === 'PDF') {
    for (const flag of ['JavaScript', 'JS', 'EmbeddedFile', 'OpenAction', 'Launch', 'AA', 'RichMedia']) {
      if (new RegExp('/' + flag + '\\b').test(sample)) flags.push('PDF /' + flag);
    }
  }

  if (signature === 'ZIP') {
    if (/vbaProject\.bin/i.test(sample)) flags.push('Office VBA');
    if (/TargetMode\s*=\s*["']External["']/i.test(sample)) flags.push('OOXML external target');
    if (bytes.length >= 8 && (bytes[6] & 0x01) === 0x01) flags.push('encrypted ZIP');
  }

  if (
    signature === 'HTML' ||
    signature === 'SVG' ||
    ext === 'html' ||
    ext === 'htm' ||
    ext === 'svg' ||
    /^(?:text\/html|image\/svg\+xml)$/i.test(type)
  ) {
    if (
      /(<script\b|<foreignObject\b|<meta[^>]+http-equiv\s*=\s*["']?refresh\b|\bon(?:load|error)\s*=|window\.location|URL\.createObjectURL|msSaveOrOpenBlob|\batob\s*\(|String\.fromCharCode)/i.test(
        sample
      )
    ) {
      flags.push('HTML/SVG smuggling');
    }
    if (/(<form\b|type=["']password["'])/i.test(sample)) {
      flags.push('HTML credential form');
    }
  }

  const sha = new Uint8Array(await crypto.subtle.digest('SHA-256', new Uint8Array(bytes)));
  return {
    name,
    type,
    signature,
    flags: [...new Set(flags)],
    size: bytes.length,
    sha256: Array.from(sha, (b) => b.toString(16).padStart(2, '0')).join('')
  };
}
