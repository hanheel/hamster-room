import { HAMSTER_SCALE, type HamsterRig } from './hamster';

const SHRINK_SECONDS = 0.12;
const GROW_SECONDS = 0.3;
const OVERSHOOT = 1.25;

type Phase = 'idle' | 'shrink' | 'grow';

const easeInBack = (t: number) => t * t * (2.2 * t - 1.2);
const easeOutBack = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

/**
 * 순간이동 연출
 * - 제자리에서 작아지며 사라진 뒤(onSwap에서 위치 변경), 새 위치에서 통통 튀며 나타남
 */
export class PopAnimation {
  private phase: Phase = 'idle';
  private elapsed = 0;
  private onSwap: (() => void) | null = null;
  private onDone: (() => void) | null = null;

  constructor(private readonly rig: HamsterRig) {}

  get isPlaying(): boolean {
    return this.phase !== 'idle';
  }

  play({ onSwap, onDone }: { onSwap: () => void; onDone: () => void }): void {
    this.phase = 'shrink';
    this.elapsed = 0;
    this.onSwap = onSwap;
    this.onDone = onDone;
  }

  update(dt: number): void {
    if (this.phase === 'idle') return;
    this.elapsed += dt;

    if (this.phase === 'shrink') {
      const t = Math.min(1, this.elapsed / SHRINK_SECONDS);
      this.setScale(1 - easeInBack(t), 1 + t * 0.3);
      if (t < 1) return;
      this.onSwap?.();
      this.phase = 'grow';
      this.elapsed = 0;
      return;
    }

    const t = Math.min(1, this.elapsed / GROW_SECONDS);
    const size = easeOutBack(t);
    // NOTE: 나타날 때 세로로 살짝 늘었다가 돌아오며 '뿅' 느낌을 줌
    const stretch = 1 + Math.sin(t * Math.PI) * (OVERSHOOT - 1);
    this.setScale(size, stretch);
    if (t < 1) return;
    this.setScale(1, 1);
    this.phase = 'idle';
    this.onDone?.();
    this.onSwap = null;
    this.onDone = null;
  }

  private setScale(size: number, stretchY: number): void {
    const base = HAMSTER_SCALE * Math.max(0, size);
    this.rig.root.scale.set(base, base * stretchY, base);
  }
}
