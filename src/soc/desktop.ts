/** Pure window manager for the virtual SOC desktop: no DOM, deterministic, testable. */
export const WINDOW_IDS = ['queue', 'mail', 'evidence', 'directory', 'assessment', 'timeline', 'report'] as const;
export type WindowId = (typeof WINDOW_IDS)[number];

export interface WinState {
  open: boolean;
  minimized: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
}
export interface DesktopState {
  windows: Record<WindowId, WinState>;
  /** Next z-index to hand out; the focused window always holds the highest one. */
  top: number;
}
export type DesktopAction =
  | { type: 'open'; id: WindowId }
  | { type: 'close'; id: WindowId }
  | { type: 'minimize'; id: WindowId }
  | { type: 'focus'; id: WindowId }
  | { type: 'move'; id: WindowId; dx: number; dy: number; bounds: { w: number; h: number } }
  | { type: 'reset' };

const GEOMETRY: Record<WindowId, [number, number, number, number, boolean]> = {
  queue: [12, 12, 400, 312, true],
  mail: [424, 12, 440, 312, true],
  evidence: [12, 336, 400, 330, true],
  directory: [424, 336, 360, 210, false],
  assessment: [440, 320, 420, 330, false],
  timeline: [60, 300, 420, 260, false],
  report: [90, 50, 560, 520, false]
};

export function initialDesktop(): DesktopState {
  const windows = {} as Record<WindowId, WinState>;
  WINDOW_IDS.forEach((id, i) => {
    const [x, y, w, h, open] = GEOMETRY[id];
    windows[id] = { open, minimized: false, x, y, w, h, z: i + 1 };
  });
  return { windows, top: WINDOW_IDS.length + 1 };
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function reduceDesktop(s: DesktopState, a: DesktopAction): DesktopState {
  if (a.type === 'reset') return initialDesktop();
  const win = s.windows[a.id];
  if (!win) return s;
  const put = (patch: Partial<WinState>, raise = false): DesktopState => ({
    windows: { ...s.windows, [a.id]: { ...win, ...patch, ...(raise ? { z: s.top } : {}) } },
    top: raise ? s.top + 1 : s.top
  });
  switch (a.type) {
    case 'open':
    case 'focus':
      return put({ open: true, minimized: false }, true);
    case 'close':
      return put({ open: false, minimized: false });
    case 'minimize':
      return win.open ? put({ minimized: true }) : s;
    case 'move': {
      const x = clamp(win.x + a.dx, 0, Math.max(0, a.bounds.w - win.w));
      const y = clamp(win.y + a.dy, 0, Math.max(0, a.bounds.h - 40));
      return x === win.x && y === win.y ? s : put({ x, y });
    }
  }
}

/** Window focused right now: the visible one with the highest z-index. */
export function focusedWindow(s: DesktopState): WindowId | null {
  const visible = WINDOW_IDS.filter((id) => s.windows[id].open && !s.windows[id].minimized);
  if (!visible.length) return null;
  return visible.reduce((best, id) => (s.windows[id].z > s.windows[best].z ? id : best));
}
