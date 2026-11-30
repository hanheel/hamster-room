import * as THREE from 'three';

import { distanceTo, overlaps, type Collider } from './colliders';

const ROOM_SIZE = 10;
const RADIUS = 0.35;
/** 점프 없이 넘을 수 있는 턱 높이 */
const STEP_HEIGHT = 0.12;
/** 발판으로 인정하는 반경 비율. 가장자리에 살짝 걸친 정도로는 올라서지 않게 함 */
const SUPPORT_RADIUS_RATIO = 0.55;
const GRAVITY = 20;
const JUMP_VELOCITY = 8;

/** 캐릭터의 위치, 충돌, 점프·중력을 담당 */
export class CharacterBody {
  readonly position: THREE.Vector2;
  height = 0;
  grounded = true;
  private velocityY = 0;

  constructor(
    private readonly colliders: readonly Collider[],
    start: THREE.Vector2,
  ) {
    this.position = start.clone();
  }

  /** 충돌을 검사하며 이동. 축별로 나눠 벽을 따라 미끄러지게 함 */
  move(dx: number, dz: number): void {
    const nextX = this.position.x + dx;
    if (!this.isBlocked(nextX, this.position.y)) this.position.x = nextX;
    const nextZ = this.position.y + dz;
    if (!this.isBlocked(this.position.x, nextZ)) this.position.y = nextZ;
    this.keepInsideRoom();
  }

  /** 충돌 없이 이동 (자동 경로 이동용) */
  translate(dx: number, dz: number): void {
    this.position.x += dx;
    this.position.y += dz;
  }

  /** 즉시 옮기고, 그 자리의 가장 높은 윗면(침대 등) 위에 세움 */
  teleport(position: THREE.Vector2): void {
    this.position.copy(position);
    this.height = this.topAt(position.x, position.y);
    this.velocityY = 0;
    this.grounded = true;
  }

  jump(): void {
    if (!this.grounded) return;
    this.velocityY = JUMP_VELOCITY;
    this.grounded = false;
  }

  update(dt: number): void {
    const floor = this.supportHeight(this.position.x, this.position.y);
    if (this.grounded && this.height <= floor + 0.001) return;

    this.grounded = false;
    this.velocityY -= GRAVITY * dt;
    this.height += this.velocityY * dt;
    if (this.height <= floor && this.velocityY <= 0) {
      this.height = floor;
      this.velocityY = 0;
      this.grounded = true;
    }
  }

  /**
   * 더 높은 가구 쪽으로 파고드는 이동만 막음
   * - 착지 직후처럼 이미 가구와 겹친 상태에서도 멀어지는 방향으로는 빠져나올 수 있게 함
   */
  private isBlocked(x: number, z: number): boolean {
    return this.colliders.some((collider) => {
      if (collider.top <= this.height + STEP_HEIGHT) return false;
      const next = distanceTo(collider, x, z);
      if (next >= RADIUS) return false;
      return next < distanceTo(collider, this.position.x, this.position.y);
    });
  }

  private keepInsideRoom(): void {
    this.position.x = THREE.MathUtils.clamp(this.position.x, RADIUS, ROOM_SIZE - RADIUS);
    this.position.y = THREE.MathUtils.clamp(this.position.y, RADIUS, ROOM_SIZE - RADIUS);
  }

  private topAt(x: number, z: number): number {
    return this.colliders.reduce(
      (highest, collider) =>
        overlaps(collider, x, z, RADIUS * SUPPORT_RADIUS_RATIO) ? Math.max(highest, collider.top) : highest,
      0,
    );
  }

  private supportHeight(x: number, z: number): number {
    return this.colliders.reduce((highest, collider) => {
      const isUnderfoot =
        overlaps(collider, x, z, RADIUS * SUPPORT_RADIUS_RATIO) &&
        collider.top <= this.height + STEP_HEIGHT;
      return isUnderfoot ? Math.max(highest, collider.top) : highest;
    }, 0);
  }
}
