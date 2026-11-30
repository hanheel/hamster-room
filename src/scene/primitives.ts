import * as THREE from 'three';

import type { Collider } from '../physics/colliders';

/**
 * 방 좌표 [x, depth, up]
 * - 가구 배치는 바닥 평면(x, depth) + 높이(up) 순서로 생각하는 게 편해서 이 순서를 씀
 * - three.js 좌표로는 (x, up, depth)
 */
export type RoomVec = readonly [x: number, depth: number, up: number];

const materialCache = new Map<string, THREE.MeshStandardMaterial>();

export function material(
  color: string,
  params: THREE.MeshStandardMaterialParameters = {},
): THREE.MeshStandardMaterial {
  const key = color + JSON.stringify(params);
  const cached = materialCache.get(key);
  if (cached) return cached;
  const created = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...params });
  materialCache.set(key, created);
  return created;
}

interface ShapeOptions {
  castShadow?: boolean;
  /** true면 이 도형의 바닥 투영을 그대로 collider로 등록 */
  solid?: boolean;
  material?: THREE.MeshStandardMaterialParameters;
}

interface CylinderOptions extends ShapeOptions {
  segments?: number;
}

export interface Builder {
  readonly group: THREE.Group;
  readonly colliders: Collider[];
  box(origin: RoomVec, size: RoomVec, color: string, options?: ShapeOptions): THREE.Mesh;
  /** origin은 밑면 중심 */
  cylinder(
    origin: RoomVec,
    size: { radius: number; height: number },
    color: string,
    options?: CylinderOptions,
  ): THREE.Mesh;
  add(object: THREE.Object3D): void;
  addCollider(...colliders: Collider[]): void;
}

export function createBuilder(): Builder {
  const group = new THREE.Group();
  const colliders: Collider[] = [];

  const place = (mesh: THREE.Mesh, castShadow: boolean) => {
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  return {
    group,
    colliders,
    box([x, depth, up], [width, size, height], color, options = {}) {
      const { castShadow = true, solid = false, material: params } = options;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, size), material(color, params));
      mesh.position.set(x + width / 2, up + height / 2, depth + size / 2);
      if (solid) colliders.push({ x0: x, x1: x + width, z0: depth, z1: depth + size, top: up + height });
      return place(mesh, castShadow);
    },
    cylinder([x, depth, up], { radius, height }, color, options = {}) {
      const { castShadow = true, solid = false, material: params, segments = 40 } = options;
      const geometry = new THREE.CylinderGeometry(radius, radius, height, segments);
      const mesh = new THREE.Mesh(geometry, material(color, params));
      mesh.position.set(x, up + height / 2, depth);
      if (solid) {
        colliders.push({ x0: x - radius, x1: x + radius, z0: depth - radius, z1: depth + radius, top: up + height });
      }
      return place(mesh, castShadow);
    },
    add(object) {
      group.add(object);
    },
    addCollider(...items) {
      colliders.push(...items);
    },
  };
}
