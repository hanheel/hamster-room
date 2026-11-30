import type { Builder } from '../primitives';

const DARK = '#2f2c28';
const SOFA = '#6b7550';

/** 원형 러그, 커피테이블, 라운지체어 */
export function buildLounge(b: Builder): void {
  // rug
  b.cylinder([6.2, 6.9, 0], { radius: 2.0, height: 0.03 }, '#d8ccb6', { segments: 64 });
  b.cylinder([6.2, 6.9, 0.01], { radius: 1.85, height: 0.03 }, '#e7dfd0', { segments: 64 });

  // coffee table
  b.cylinder([5.3, 8.3, 0], { radius: 0.12, height: 0.9 }, DARK);
  b.cylinder([5.3, 8.3, 0.9], { radius: 0.62, height: 0.12 }, DARK);
  b.box([5.05, 8.05, 1.02], [0.5, 0.36, 0.1], '#e9dfcf');
  b.addCollider({ x0: 4.78, x1: 5.82, z0: 7.78, z1: 8.82, top: 1.02 });

  // armchair
  b.box([3.0, 7.6, 0], [0.45, 1.8, 2.0], SOFA);
  b.box([3.0, 7.6, 0], [1.8, 0.32, 1.35], SOFA);
  b.box([3.45, 7.92, 0], [1.35, 1.16, 0.95], '#78835b');
  b.box([3.0, 9.08, 0], [1.8, 0.32, 1.35], SOFA);
  b.addCollider(
    { x0: 3.0, x1: 3.45, z0: 7.6, z1: 9.4, top: 2.0 }, // back
    { x0: 3.45, x1: 4.8, z0: 7.6, z1: 7.92, top: 1.35 }, // arm
    { x0: 3.45, x1: 4.8, z0: 9.08, z1: 9.4, top: 1.35 }, // arm
    { x0: 3.45, x1: 4.8, z0: 7.92, z1: 9.08, top: 0.95 }, // seat
  );
}
