import * as THREE from 'three';

import { material } from '../scene/primitives';

/** 걷기 애니메이션이 움직이는 부분 */
export interface HamsterRig {
  /** 위치·방향을 잡는 최상위 그룹 */
  root: THREE.Group;
  /** 뒤뚱임·들썩임을 주는 몸 전체 */
  body: THREE.Group;
  footL: THREE.Group;
  footR: THREE.Group;
}

export const HAMSTER_SCALE = 0.85;
/** 몸통 실루엣 (반지름, 높이). 회전체로 돌려 서양배 모양을 만듦 */
const BODY_PROFILE: [radius: number, height: number][] = [
  [0.0, 0.0],
  [0.3, 0.02],
  [0.42, 0.13],
  [0.45, 0.3],
  [0.43, 0.48],
  [0.44, 0.62],
  [0.38, 0.79],
  [0.25, 0.92],
  [0.0, 0.98],
];

type Vec3 = [number, number, number];

const soft = (color: string, params: THREE.MeshStandardMaterialParameters = {}) =>
  material(color, { roughness: 0.55, ...params });

export function createHamster(): HamsterRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  const sphere = new THREE.SphereGeometry(1, 40, 24);

  const FUR = soft('#dc9a5c');
  const CREAM = soft('#f7e0b2');
  const PINK = soft('#f0a28e');
  const EAR_INNER = soft('#f2aaa2');
  const EYE = material('#111111', { roughness: 0.08 });
  const HIGHLIGHT = material('#ffffff', { roughness: 0.2 });
  const NUT = soft('#e9c88c', { roughness: 0.75 });

  const part = (
    parent: THREE.Object3D,
    geometry: THREE.BufferGeometry,
    mat: THREE.Material,
    transform: { position: Vec3; scale?: Vec3; rotation?: Vec3 },
  ) => {
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(...transform.position);
    mesh.scale.set(...(transform.scale ?? [1, 1, 1]));
    mesh.rotation.set(...(transform.rotation ?? [0, 0, 0]));
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // body + face
  const profile = new THREE.SplineCurve(BODY_PROFILE.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(48);
  part(body, new THREE.LatheGeometry(profile, 56), FUR, { position: [0, 0, 0], scale: [1, 1, 0.9] });
  part(body, sphere, CREAM, { position: [0, 0.26, 0.24], scale: [0.3, 0.24, 0.2] }); // belly
  part(body, sphere, CREAM, { position: [0, 0.59, 0.2], scale: [0.39, 0.14, 0.22] }); // cheeks
  part(body, sphere, CREAM, { position: [0, 0.615, 0.34], scale: [0.13, 0.085, 0.08] }); // muzzle
  part(body, sphere, PINK, { position: [0, 0.665, 0.41], scale: [0.045, 0.032, 0.032] }); // nose

  const whiskerMaterial = new THREE.LineBasicMaterial({ color: '#7a6a5a' });
  [-1, 1].forEach((side) => {
    part(body, sphere, EYE, { position: [side * 0.14, 0.74, 0.32], scale: [0.062, 0.068, 0.045] });
    part(body, sphere, HIGHLIGHT, { position: [side * 0.14 - 0.018, 0.765, 0.36], scale: [0.013, 0.013, 0.01] });
    part(body, sphere, FUR, {
      position: [side * 0.27, 0.9, 0.0],
      scale: [0.11, 0.11, 0.05],
      rotation: [0, 0, -side * 0.45],
    });
    part(body, sphere, EAR_INNER, {
      position: [side * 0.27, 0.9, 0.035],
      scale: [0.065, 0.065, 0.025],
      rotation: [0, 0, -side * 0.45],
    });
    part(body, sphere, FUR, {
      position: [side * 0.24, 0.43, 0.28],
      scale: [0.075, 0.13, 0.08],
      rotation: [0.3, 0, side * 0.7],
    }); // arm
    part(body, sphere, PINK, { position: [side * 0.11, 0.41, 0.42], scale: [0.05, 0.045, 0.045] }); // hand

    const whiskers = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(side * 0.15, 0.62, 0.41),
      new THREE.Vector3(side * 0.34, 0.66, 0.36),
      new THREE.Vector3(side * 0.15, 0.6, 0.41),
      new THREE.Vector3(side * 0.33, 0.56, 0.36),
    ]);
    body.add(new THREE.LineSegments(whiskers, whiskerMaterial));
  });

  // peanut
  const peanut = new THREE.Group();
  peanut.position.set(0, 0.46, 0.45);
  peanut.rotation.set(0.25, 0, -0.5);
  part(peanut, sphere, NUT, { position: [0, 0.075, 0], scale: [0.075, 0.09, 0.07] });
  part(peanut, sphere, NUT, { position: [0, -0.07, 0], scale: [0.08, 0.095, 0.075] });
  part(peanut, sphere, NUT, { position: [0, 0, 0], scale: [0.06, 0.06, 0.055] });
  body.add(peanut);

  // feet
  const createFoot = (x: number) => {
    const foot = new THREE.Group();
    foot.position.set(x, 0, 0.17);
    part(foot, sphere, PINK, { position: [0, 0.035, 0], scale: [0.09, 0.04, 0.12] });
    body.add(foot);
    return foot;
  };
  const footL = createFoot(-0.16);
  const footR = createFoot(0.16);

  root.add(body);
  root.scale.setScalar(HAMSTER_SCALE);
  return { root, body, footL, footR };
}
