import type { Builder } from '../primitives';

const DARK = '#2f2c28';
const SCREEN = '#eef2f6';
const CHAIR = '#b4743f';

/** 책상, 모니터(Github), 의자 */
export function buildDesk(b: Builder): void {
  // desk
  b.box([6.55, 1.55, 0], [0.12, 0.12, 2.1], DARK);
  b.box([6.55, 0.25, 0], [0.12, 0.12, 2.1], DARK);
  b.box([8.5, 0.25, 0], [1.3, 1.45, 2.1], '#6d7556');
  b.box([6.45, 0.15, 2.1], [3.45, 1.65, 0.14], '#c69a6a');
  b.addCollider({ x0: 6.45, x1: 9.9, z0: 0.15, z1: 1.8, top: 2.24 });

  // monitor
  b.box([7.6, 0.45, 2.24], [0.25, 0.25, 0.4], DARK);
  b.box([6.75, 0.4, 2.62], [1.95, 0.1, 1.15], '#1f1d1b');
  b.box([6.85, 0.5, 2.72], [1.75, 0.02, 0.96], SCREEN, {
    castShadow: false,
    material: { emissive: SCREEN, emissiveIntensity: 0.35 },
  });
  const codeLines: [x: number, up: number, width: number, color: string][] = [
    [7.0, 3.45, 0.9, '#7aa0c8'],
    [7.15, 3.25, 1.05, '#c98a5a'],
    [7.15, 3.05, 0.45, '#8fae7a'],
  ];
  codeLines.forEach(([x, up, width, color]) =>
    b.box([x, 0.52, up], [width, 0.01, 0.08], color, { castShadow: false }),
  );

  // keyboard + mug
  b.box([6.95, 1.05, 2.24], [1.3, 0.42, 0.05], '#eee8de');
  b.cylinder([9.17, 0.78, 2.24], { radius: 0.16, height: 0.38 }, '#d77b4c');
  b.addCollider(
    { x0: 6.75, x1: 8.7, z0: 0.4, z1: 0.5, top: 3.77 }, // monitor
    { x0: 9.01, x1: 9.33, z0: 0.62, z1: 0.94, top: 2.62 }, // mug
  );

  // office chair
  b.cylinder([7.65, 2.85, 0], { radius: 0.08, height: 1.2 }, DARK);
  b.box([7.1, 2.35, 1.2], [1.1, 1.05, 0.18], CHAIR);
  b.box([7.1, 3.3, 1.38], [1.1, 0.14, 1.25], CHAIR);
  b.addCollider(
    { x0: 7.1, x1: 8.2, z0: 2.35, z1: 3.3, top: 1.38 }, // seat
    { x0: 7.1, x1: 8.2, z0: 3.3, z1: 3.44, top: 2.63 }, // backrest
  );
}
