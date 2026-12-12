import { describe, expect, it } from 'vitest';
import { parse } from './worker/parse';
import { analyze } from './lib/scoring';

// Deterministic generative fuzzing (seeded PRNG): parser and engine must never hang or throw
// anything other than a controlled Error, whatever bytes they receive.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32;
}
const base = [
  'From: "Desk" <desk@riva.example>',
  'To: learner@lab.example',
  'Subject: =?utf-8?B?T2dnZXR0bw==?=',
  'MIME-Version: 1.0',
  'Content-Type: multipart/mixed; boundary="b1"',
  'Authentication-Results: mx.lab.example; dmarc=pass header.from=riva.example',
  'Received: from relay.example by mx.lab.example; Wed, 4 Mar 2026 12:00:00 +0000',
  '',
  '--b1',
  'Content-Type: text/html; charset=utf-8',
  'Content-Transfer-Encoding: quoted-printable',
  '',
  '<p>Hello <a href=3D"https://x.example/a?b=3Dc">link</a></p>',
  '--b1',
  'Content-Type: application/zip; name="a.zip"',
  'Content-Disposition: attachment; filename="a.zip"',
  'Content-Transfer-Encoding: base64',
  '',
  'UEsDBBQAAQAIAA==',
  '--b1--',
  ''
].join('\r\n');
const tokens = [
  '\r\n',
  '\n',
  '--b1',
  '=?utf-8?Q?',
  '?=',
  'boundary=',
  '\u0000',
  '‮',
  ': ',
  '"',
  '<',
  '>',
  ';',
  '=',
  '\r\n\r\n'
];

function mutate(input: string, r: () => number) {
  let s = input;
  const n = 1 + Math.floor(r() * 12);
  for (let i = 0; i < n; i++) {
    const at = Math.floor(r() * s.length);
    const op = Math.floor(r() * 4);
    if (op === 0) s = s.slice(0, at) + s.slice(at + 1 + Math.floor(r() * 20));
    else if (op === 1) s = s.slice(0, at) + tokens[Math.floor(r() * tokens.length)] + s.slice(at);
    else if (op === 2) s = s.slice(0, at) + s.slice(Math.max(0, at - Math.floor(r() * 50)), at) + s.slice(at);
    else s = s.slice(0, at) + String.fromCharCode(Math.floor(r() * 256)) + s.slice(at);
  }
  return s;
}

describe('generative fuzzing', () => {
  it('never hangs or throws an uncontrolled error on mutated messages', async () => {
    const r = rng(20261212);
    const started = Date.now();
    for (let i = 0; i < 400; i++) {
      const raw = mutate(base, r);
      const parsed = await parse(raw).catch((e: unknown) => {
        expect(e).toBeInstanceOf(Error);
        return null;
      });
      if (!parsed) continue;
      // Once parsing succeeds the engine must not throw at all.
      expect(['strong-risk', 'suspicious', 'no-signal', 'insufficient-data']).toContain(analyze(parsed, '').outcome);
    }
    expect(Date.now() - started).toBeLessThan(20000);
  });
  it('survives random binary input', async () => {
    const r = rng(7);
    for (let i = 0; i < 100; i++) {
      const bytes = new Uint8Array(1 + Math.floor(r() * 2048)).map(() => Math.floor(r() * 256));
      await parse(bytes.buffer).then(
        (v) => analyze(v, ''),
        (e: unknown) => expect(e).toBeInstanceOf(Error)
      );
    }
  });
});
