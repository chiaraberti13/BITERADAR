import { describe, expect, it } from 'vitest';
import { focusedWindow, initialDesktop, reduceDesktop } from './desktop';

const bounds = { w: 900, h: 600 };

describe('virtual desktop window manager', () => {
  it('starts with queue, mail and evidence open and focuses the topmost', () => {
    const d = initialDesktop();
    expect(['queue', 'mail', 'evidence'].every((id) => d.windows[id as 'queue'].open)).toBe(true);
    expect(d.windows.report.open).toBe(false);
    expect(focusedWindow(d)).toBe('evidence');
  });
  it('raises on focus, reopens a minimized window and tracks the focused one', () => {
    let d = reduceDesktop(initialDesktop(), { type: 'minimize', id: 'evidence' });
    expect(focusedWindow(d)).toBe('mail');
    d = reduceDesktop(d, { type: 'focus', id: 'evidence' });
    expect(d.windows.evidence.minimized).toBe(false);
    expect(focusedWindow(d)).toBe('evidence');
    d = reduceDesktop(d, { type: 'open', id: 'report' });
    expect(focusedWindow(d)).toBe('report');
  });
  it('closes, ignores minimize on a closed window and clears focus when none is visible', () => {
    let d = initialDesktop();
    expect(reduceDesktop(d, { type: 'minimize', id: 'report' })).toBe(d);
    for (const id of ['queue', 'mail', 'evidence'] as const) d = reduceDesktop(d, { type: 'close', id });
    expect(focusedWindow(d)).toBeNull();
  });
  it('keeps a moved window inside the desktop bounds', () => {
    let d = reduceDesktop(initialDesktop(), { type: 'move', id: 'queue', dx: -999, dy: -999, bounds });
    expect(d.windows.queue).toMatchObject({ x: 0, y: 0 });
    d = reduceDesktop(d, { type: 'move', id: 'queue', dx: 9999, dy: 9999, bounds });
    expect(d.windows.queue.x).toBe(bounds.w - d.windows.queue.w);
    expect(d.windows.queue.y).toBe(bounds.h - 40);
  });
  it('resets to the initial layout', () => {
    const d = reduceDesktop(initialDesktop(), { type: 'close', id: 'queue' });
    expect(reduceDesktop(d, { type: 'reset' })).toEqual(initialDesktop());
  });
});
