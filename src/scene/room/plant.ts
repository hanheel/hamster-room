import * as THREE from 'three';

import { material, type Builder } from '../primitives';

const FOLIAGE: [x: number, depth: number, up: number, radius: number, color: string][] = [
  [0.85, 9.0, 4.4, 0.75, '#6f8a52'],
  [0.6, 9.3, 3.8, 0.6, '#5d7646'],
  [1.15, 8.7, 3.9, 0.55, '#7d985f'],
  [0.9, 8.95, 5.1, 0.5, '#88a36a'],
  [0.65, 9.15, 4.7, 0.45, '#55703f'],
];

/** 앞쪽 모서리 화분 */
export function buildPlant(b: Builder): void {
  b.cylinder([0.85, 9.0, 0], { radius: 0.42, height: 0.85 }, '#a8643c', { solid: true });
  b.cylinder([0.85, 9.0, 0.85], { radius: 0.05, height: 2.6 }, '#5b4634');

  FOLIAGE.forEach(([x, depth, up, radius, color]) => {
    const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, 1), material(color, { flatShading: true }));
    leaf.position.set(x, up, depth);
    leaf.castShadow = true;
    b.add(leaf);
  });
}
