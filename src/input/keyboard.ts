/**
 * 물리 키 위치(event.code) 기준으로 판별
 * - event.key는 한글 입력 상태에서 ㅈ·ㅁ·ㄴ·ㅇ으로 들어와 WASD를 인식하지 못함
 */
const MOVE_CODES = {
  KeyW: 'w',
  KeyA: 'a',
  KeyS: 's',
  KeyD: 'd',
} as const;
export type MoveKey = (typeof MOVE_CODES)[keyof typeof MOVE_CODES];

const isMoveCode = (code: string): code is keyof typeof MOVE_CODES => Object.hasOwn(MOVE_CODES, code);
const toMoveKey = (code: string): MoveKey | undefined => (isMoveCode(code) ? MOVE_CODES[code] : undefined);

export interface KeyboardHandlers {
  onMoveStart: () => void;
  onSelectPrev: () => void;
  onSelectNext: () => void;
  onConfirm: () => void;
  onJump: () => void;
}

/** 이동 키는 누르고 있는 상태로, 나머지 키는 한 번씩 이벤트로 전달 */
export class Keyboard {
  private readonly pressed = new Set<MoveKey>();
  /** false면 키를 무시하고 기본 동작(스크롤 등)도 막지 않음 */
  private isEnabled = true;

  get enabled(): boolean {
    return this.isEnabled;
  }

  set enabled(value: boolean) {
    this.isEnabled = value;
    if (!value) this.pressed.clear();
  }

  constructor(handlers: KeyboardHandlers) {
    window.addEventListener('keydown', (event) => {
      if (!this.isEnabled) return;
      const moveKey = toMoveKey(event.code);
      if (moveKey) {
        this.pressed.add(moveKey);
        handlers.onMoveStart();
      } else if (event.code === 'ArrowUp') handlers.onSelectPrev();
      else if (event.code === 'ArrowDown') handlers.onSelectNext();
      else if (event.code === 'Enter' || event.code === 'NumpadEnter') {
        // NOTE: 한글 조합 중 Enter는 조합 확정용이라 무시
        if (event.isComposing) return;
        handlers.onConfirm();
      } else if (event.code === 'Space') handlers.onJump();
      else return;
      event.preventDefault();
    });

    window.addEventListener('keyup', (event) => {
      const moveKey = toMoveKey(event.code);
      if (moveKey) this.pressed.delete(moveKey);
    });

    // NOTE: 키를 누른 채 창 포커스를 잃으면 keyup이 오지 않아 계속 걷는 문제를 막음
    window.addEventListener('blur', () => this.pressed.clear());
  }

  isDown(key: MoveKey): boolean {
    return this.pressed.has(key);
  }
}
