import type { HamsterRig } from './hamster';

const FOOT_REST_Z = 0.17;
const STRIDE = 0.07;
const FOOT_LIFT = 0.05;
const BOB = 0.035;
const WADDLE = 0.09;
const STEP_FREQUENCY = 8;
const TURN_SPEED = 12;
const POSE_EASE = 10;

/** 방향 전환, 발 내딛기, 뒤뚱임을 매 프레임 갱신 */
export class WalkAnimation {
  private yaw = Math.PI;
  private phase = 0;

  constructor(private readonly rig: HamsterRig) {}

  /** 카메라 쪽(+x, +z)을 바라보게 함 */
  faceCamera(): void {
    this.yaw = Math.PI / 4;
  }

  update(dt: number, { dx, dz, walking }: { dx: number; dz: number; walking: boolean }): void {
    const { body, footL, footR, root } = this.rig;

    if (dx !== 0 || dz !== 0) {
      const target = Math.atan2(dx, dz);
      const diff = Math.atan2(Math.sin(target - this.yaw), Math.cos(target - this.yaw));
      this.yaw += diff * Math.min(1, dt * TURN_SPEED);
    }
    if (walking) this.phase += dt * STEP_FREQUENCY;
    root.rotation.y = this.yaw;

    const k = Math.min(1, dt * POSE_EASE);
    const ease = (from: number, to: number) => from + (to - from) * k;
    const lift = (p: number) => Math.max(0, Math.sin(p)) * FOOT_LIFT;
    const stride = walking ? Math.sin(this.phase) * STRIDE : 0;

    footL.position.z = ease(footL.position.z, FOOT_REST_Z + stride);
    footR.position.z = ease(footR.position.z, FOOT_REST_Z - stride);
    footL.position.y = ease(footL.position.y, walking ? lift(this.phase + Math.PI / 2) : 0);
    footR.position.y = ease(footR.position.y, walking ? lift(this.phase - Math.PI / 2) : 0);
    body.position.y = walking ? Math.abs(Math.cos(this.phase)) * BOB : 0;
    body.rotation.z = ease(body.rotation.z, walking ? Math.sin(this.phase) * WADDLE : 0);
  }
}
