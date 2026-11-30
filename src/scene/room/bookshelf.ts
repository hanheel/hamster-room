import type { Builder } from '../primitives';

const BOOK_COLORS = ['#d9cdb8', '#6f7d55', '#b5683e', '#e8e1d2', '#3f5266', '#c9a25a', '#8b8b7a'] as const;
const SHELF_BOTTOMS = [0.12, 1.4, 2.68] as const;

/** 왼쪽 벽 책장(기술블로그) */
export function buildBookshelf(b: Builder): void {
  b.box([0, 5.0, 0], [1.0, 2.6, 4.0], '#4a3a2c', { solid: true });

  SHELF_BOTTOMS.forEach((bottom, row) => {
    b.box([0.9, 5.1, bottom + 1.15], [0.12, 2.4, 0.08], '#5a4836', { castShadow: false });

    // NOTE: 책 폭·높이·빈칸을 고정 수식으로 섞어 새로고침해도 같은 배치가 나오게 함
    let depth = 5.2 + row * 0.12;
    let k = row * 3;
    while (depth < 7.25) {
      const width = 0.16 + ((k * 37) % 5) * 0.035;
      const height = 0.7 + ((k * 13) % 4) * 0.09;
      const color = BOOK_COLORS[k % BOOK_COLORS.length] ?? BOOK_COLORS[0];
      if ((k * 7) % 8 !== 0) b.box([0.25, depth, bottom], [0.8, Math.min(width, 7.4 - depth), height], color);
      depth += width + 0.025;
      k++;
    }
  });
}
