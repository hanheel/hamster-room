import * as THREE from 'three';

import type { Keyboard, MoveKey } from '../input/keyboard';
import type { CharacterBody } from '../physics/characterBody';

type Mode = 'wander' | 'route' | 'manual' | 'idle';

interface Waypoint {
  point: THREE.Vector2;
  /** 도착하면 점프하고 다음 지점으로 계속 이동 (침대처럼 높은 곳에 오를 때) */
  jump: boolean;
}

const SPEED = 1.2;
const WANDER_SPEED_RATIO = 0.7;
const ARRIVE_DISTANCE = 0.08;
/** 입력 없이 이만큼 가만히 있으면 다시 혼자 돌아다님 */
const IDLE_SECONDS_BEFORE_WANDER = 6;
/** 배회 중 가구에 막혀 이만큼 제자리면 다음 지점으로 넘어감 */
const STUCK_SECONDS = 0.6;
/** 아무 입력이 없을 때 돌아다니는 경로 */
const WANDER_PATH = [
  new THREE.Vector2(6.6, 6.3),
  new THREE.Vector2(6.6, 4.4),
  new THREE.Vector2(5.4, 5.2),
  new THREE.Vector2(2.6, 5.6),
  new THREE.Vector2(2.4, 4.9),
  new THREE.Vector2(5.2, 6.4),
];
/** 목적지로 갈 때 먼저 들르는 방 가운데 지점. 가구를 피하는 간단한 우회로 */
const HUB = new THREE.Vector2(5.8, 5.3);

/**
 * 화면 기준 WASD를 바닥 평면 방향으로 바꾼 값
 * - 카메라가 (+x, +z) 쪽에서 내려다보므로 화면 위쪽이 (-x, -z)
 */
const SCREEN_TO_FLOOR: Record<MoveKey, readonly [dx: number, dz: number]> = {
  w: [-1, -1],
  s: [1, 1],
  a: [-1, 1],
  d: [1, -1],
};
const MOVE_KEYS: readonly MoveKey[] = ['w', 'a', 's', 'd'];

export interface Movement {
  dx: number;
  dz: number;
}

/** 키보드 조작, 자동 배회, 목적지 이동을 나눠서 캐릭터 이동 방향을 정함 */
export class CharacterController {
  private mode: Mode = 'wander';
  private route: Waypoint[] = [];
  private wanderIndex = 1;
  private onArrive: (() => void) | null = null;
  private idleSeconds = 0;
  private stuckSeconds = 0;

  constructor(
    private readonly body: CharacterBody,
    private readonly keyboard: Keyboard,
  ) {}

  get isWandering(): boolean {
    return this.mode === 'wander';
  }

  takeManualControl(): void {
    this.mode = 'manual';
    this.idleSeconds = 0;
  }

  stop(): void {
    this.mode = 'idle';
    this.route = [];
    this.onArrive = null;
  }

  /** approach를 주면 그 지점에서 점프해 goal 위로 올라감 */
  goTo({ goal, approach, onArrive }: { goal: THREE.Vector2; approach?: THREE.Vector2; onArrive: () => void }): void {
    this.mode = 'route';
    this.route = [
      { point: HUB.clone(), jump: false },
      ...(approach ? [{ point: approach.clone(), jump: true }] : []),
      { point: goal.clone(), jump: false },
    ];
    this.onArrive = onArrive;
  }

  update(dt: number): Movement {
    const { dx, dz } = this.direction();
    const length = Math.hypot(dx, dz);
    this.updateIdle(dt, length > 0);
    if (length === 0) return { dx: 0, dz: 0 };

    const speed = (this.mode === 'wander' ? SPEED * WANDER_SPEED_RATIO : SPEED) * dt;
    const step = Math.min(speed, length);
    if (this.mode === 'route') {
      this.body.translate((dx / length) * step, (dz / length) * step);
    } else {
      const before = this.body.position.clone();
      this.body.move((dx / length) * step, (dz / length) * step);
      if (this.mode === 'wander') this.updateStuck(dt, before.distanceTo(this.body.position) < step * 0.3);
    }
    return { dx, dz };
  }

  /** 조작이 끝난 뒤 가만히 있는 시간을 세다가 다시 배회를 시작 */
  private updateIdle(dt: number, isMoving: boolean): void {
    const isWaiting = (this.mode === 'manual' || this.mode === 'idle') && !isMoving && this.body.grounded;
    this.idleSeconds = isWaiting ? this.idleSeconds + dt : 0;
    if (this.idleSeconds < IDLE_SECONDS_BEFORE_WANDER) return;
    this.idleSeconds = 0;
    this.startWander();
  }

  private updateStuck(dt: number, isStuck: boolean): void {
    this.stuckSeconds = isStuck ? this.stuckSeconds + dt : 0;
    if (this.stuckSeconds < STUCK_SECONDS) return;
    this.stuckSeconds = 0;
    this.advanceGoal();
  }

  /** 지금 위치에서 가장 가까운 배회 지점부터 이어서 돌아다님 */
  private startWander(): void {
    this.mode = 'wander';
    this.stuckSeconds = 0;
    let nearest = 0;
    WANDER_PATH.forEach((point, index) => {
      const current = WANDER_PATH[nearest];
      if (current && point.distanceTo(this.body.position) < current.distanceTo(this.body.position)) nearest = index;
    });
    this.wanderIndex = nearest;
  }

  private direction(): Movement {
    if (this.mode === 'manual') {
      let dx = 0;
      let dz = 0;
      MOVE_KEYS.forEach((key) => {
        if (!this.keyboard.isDown(key)) return;
        const [kx, kz] = SCREEN_TO_FLOOR[key];
        dx += kx;
        dz += kz;
      });
      return { dx, dz };
    }

    const goal = this.currentGoal();
    if (!goal) return { dx: 0, dz: 0 };

    const toGoal = goal.clone().sub(this.body.position);
    if (toGoal.length() >= ARRIVE_DISTANCE) return { dx: toGoal.x, dz: toGoal.y };

    this.advanceGoal();
    return { dx: 0, dz: 0 };
  }

  private currentGoal(): THREE.Vector2 | undefined {
    if (this.mode === 'route') return this.route[0]?.point;
    if (this.mode === 'wander') return WANDER_PATH[this.wanderIndex];
    return undefined;
  }

  private advanceGoal(): void {
    if (this.mode === 'wander') {
      this.wanderIndex = (this.wanderIndex + 1) % WANDER_PATH.length;
      return;
    }
    const reached = this.route.shift();
    if (reached?.jump) this.body.jump();
    if (this.route.length > 0) return;
    this.mode = 'idle';
    this.onArrive?.();
    this.onArrive = null;
  }
}
