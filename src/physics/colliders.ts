/**
 * 바닥 평면(x, z) 위의 직사각형 영역과 그 윗면 높이
 * - 캐릭터보다 높으면 벽처럼 막고, 낮으면 올라설 수 있는 발판이 됨
 */
export interface Collider {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  top: number;
}

export function overlaps(collider: Collider, x: number, z: number, radius: number): boolean {
  return (
    x > collider.x0 - radius &&
    x < collider.x1 + radius &&
    z > collider.z0 - radius &&
    z < collider.z1 + radius
  );
}

/** 점에서 직사각형까지의 바닥 평면 거리. 안쪽이면 0 */
export function distanceTo(collider: Collider, x: number, z: number): number {
  const dx = Math.max(collider.x0 - x, 0, x - collider.x1);
  const dz = Math.max(collider.z0 - z, 0, z - collider.z1);
  return Math.hypot(dx, dz);
}
