import type { LinkTarget } from '../config/links';

export interface Pills {
  setActive(index: number): void;
}

const ARROW_ICON = `<svg class="pill-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>`;

/** 왼쪽 링크 목록. 평소엔 화살표 원만 있고, 선택되면 원이 늘어나 버튼 전체를 채움 */
export function createPills({
  container,
  targets,
  onPick,
}: {
  container: HTMLElement;
  targets: readonly LinkTarget[];
  onPick: (index: number) => void;
}): Pills {
  const buttons = targets.map((target, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pill';
    button.innerHTML = `${ARROW_ICON}<span class="pill-label">${target.pillLabel}</span>`;
    button.addEventListener('click', () => onPick(index));
    container.appendChild(button);
    return button;
  });

  return {
    setActive(index) {
      buttons.forEach((button, i) => button.classList.toggle('active', i === index));
    },
  };
}
