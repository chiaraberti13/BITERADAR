const N = 25; // version 2 layout

/** Deterministic pseudo-random bits, so the picture is stable between renders. */
function modules(seed: number): boolean[][] {
  let s = seed >>> 0;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return (s >>> 16) & 1;
  };
  const m: boolean[][] = Array.from({ length: N }, () => Array.from({ length: N }, () => rnd() === 1));
  const reserved = Array.from({ length: N }, () => Array<boolean>(N).fill(false));
  const set = (x: number, y: number, v: boolean) => {
    m[y][x] = v;
    reserved[y][x] = true;
  };
  const finder = (ox: number, oy: number) => {
    for (let dy = -1; dy <= 7; dy++)
      for (let dx = -1; dx <= 7; dx++) {
        const x = ox + dx,
          y = oy + dy;
        if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const ring = dx === 0 || dx === 6 || dy === 0 || dy === 6;
        const core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
        set(x, y, dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6 && (ring || core));
      }
  };
  finder(0, 0);
  finder(N - 7, 0);
  finder(0, N - 7);
  for (let i = 8; i < N - 8; i++) {
    set(i, 6, i % 2 === 0);
    set(6, i, i % 2 === 0);
  }
  for (let dy = -2; dy <= 2; dy++)
    for (let dx = -2; dx <= 2; dx++) set(18 + dx, 18 + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  set(8, N - 8, true);
  return m;
}

const MODS = modules(20260305);

/** A realistic-looking QR code picture. It encodes nothing and cannot be scanned. */
export function QrArt({ className }: { className?: string }) {
  const q = 4; // quiet zone
  const size = N + q * 2;
  return (
    <svg className={className} viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges" aria-hidden="true">
      <rect width={size} height={size} fill="#fff" />
      <path
        fill="#111"
        d={MODS.flatMap((row, y) => row.map((on, x) => (on ? `M${x + q} ${y + q}h1v1h-1z` : ''))).join('')}
      />
    </svg>
  );
}
