import * as THREE from 'three';

import { material, type Builder } from '../primitives';

const WALL = '#e6dfd3';
const FRAME = '#3d3a35';
const CURTAIN = '#f0e8da';
const GLASS = '#d6e6ef';

/** 벽 두 면, 바닥, 창문, 침대 위 액자(LinkedIn) */
export function buildShell(b: Builder): void {
  const flat = { castShadow: false };

  // walls + floor
  b.box([-0.45, -0.45, -0.6], [0.45, 10.45, 9.0], WALL, flat);
  b.box([0, -0.45, -0.6], [10, 0.45, 9.0], WALL, flat);
  b.box([0, 0, -0.6], [10, 10, 0.6], '#d9c6a8', flat);
  for (let i = 1; i < 10; i++) b.box([i - 0.01, 0, 0], [0.02, 10, 0.002], '#cbb594', flat);

  // window + curtains (left wall)
  b.box([0, 1.4, 3.6], [0.06, 2.6, 4.0], FRAME, flat);
  b.box([0.02, 1.55, 3.75], [0.06, 2.3, 3.7], GLASS, {
    ...flat,
    material: { emissive: GLASS, emissiveIntensity: 0.55 },
  });
  b.box([0.04, 2.67, 3.75], [0.06, 0.07, 3.7], FRAME, flat);
  b.box([0.04, 1.55, 5.6], [0.06, 2.3, 0.07], FRAME, flat);
  b.box([0.05, 0.95, 3.3], [0.12, 0.55, 4.6], CURTAIN);
  b.box([0.05, 3.85, 3.3], [0.12, 0.55, 4.6], CURTAIN);

  // art above bed (LinkedIn)
  b.box([1.8, 0, 3.5], [2.0, 0.06, 2.3], '#2f2c28', flat);
  b.box([1.9, 0.02, 3.6], [1.8, 0.06, 2.1], '#f3ece0', flat);
  b.box([2.4, 0.05, 3.9], [0.8, 0.04, 0.7], '#2f2c28', flat);
  const dot = new THREE.Mesh(new THREE.CircleGeometry(0.33, 40), material('#c0703f'));
  dot.position.set(2.8, 5.05, 0.1);
  b.add(dot);
}
