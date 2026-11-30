import * as THREE from 'three';

import { material, type Builder } from '../primitives';

const DARK = '#2f2c28';

/** 침대, 협탁, 스탠드 조명 */
export function buildBed(b: Builder): void {
  // nightstand + lamp
  b.box([0.1, 0.2, 0], [0.75, 0.8, 1.1], DARK, { solid: true });
  b.cylinder([0.47, 0.6, 1.1], { radius: 0.035, height: 0.55 }, DARK);
  const shade = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    material(DARK, { side: THREE.DoubleSide }),
  );
  shade.position.set(0.47, 1.62, 0.6);
  b.add(shade);
  const lampLight = new THREE.PointLight('#ffd9a0', 3, 4.5, 1.6);
  lampLight.position.set(0.47, 1.5, 0.6);
  b.add(lampLight);

  // bed
  b.box([1.0, 0.05, 0], [4.0, 0.25, 2.1], '#cdbfa8');
  b.box([1.0, 0.3, 0], [4.0, 4.2, 0.45], '#8a6a4b');
  b.box([1.0, 0.3, 0.45], [4.0, 4.0, 0.5], '#f4efe6');
  b.box([1.25, 0.45, 0.95], [1.6, 0.8, 0.3], '#fbf8f2');
  b.box([3.15, 0.45, 0.95], [1.6, 0.8, 0.3], '#fbf8f2');
  b.box([0.92, 1.5, 0.95], [4.16, 2.9, 0.3], '#5f6b45');
  b.addCollider(
    { x0: 1.0, x1: 5.0, z0: 0.3, z1: 4.5, top: 0.95 }, // mattress
    { x0: 1.25, x1: 2.85, z0: 0.45, z1: 1.25, top: 1.25 }, // pillow
    { x0: 3.15, x1: 4.75, z0: 0.45, z1: 1.25, top: 1.25 }, // pillow
    { x0: 0.92, x1: 5.08, z0: 1.5, z1: 4.4, top: 1.25 }, // duvet
    { x0: 1.0, x1: 5.0, z0: 0.05, z1: 0.3, top: 2.1 }, // headboard
  );
}
