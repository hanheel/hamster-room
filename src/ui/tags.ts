import type * as THREE from 'three';

import type { LinkTarget } from '../config/links';

export interface Tags {
  setActive(index: number): void;
  /** 3D 위치를 화면 좌표로 바꾸는 함수를 받아 태그 위치를 갱신 */
  update(toScreen: (point: THREE.Vector3) => [x: number, y: number]): void;
}

/** 방 안 오브젝트 위에 떠 있는 링크 이름표 */
export function createTags(stage: HTMLElement, targets: readonly LinkTarget[]): Tags {
  const elements = targets.map((target) => {
    const element = document.createElement('div');
    element.className = 'tag';
    element.innerHTML = `<span class="tag-label">${target.label}</span><i class="tag-line"></i>`;
    stage.appendChild(element);
    return element;
  });

  return {
    setActive(index) {
      elements.forEach((element, i) => element.classList.toggle('active', i === index));
    },
    update(toScreen) {
      targets.forEach((target, i) => {
        const element = elements[i];
        if (!element) return;
        const [x, y] = toScreen(target.anchor);
        element.style.left = `${x}px`;
        element.style.top = `${y}px`;
      });
    },
  };
}
