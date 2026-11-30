import * as THREE from 'three';

export interface LinkTarget {
  id: string;
  /** 방 안 태그에 표시되는 이름 */
  label: string;
  /** 왼쪽 pill 문구 */
  pillLabel: string;
  url: string;
  /** 도착했을 때 띄우는 토스트 문구 */
  arrivalMessage: string;
  /** 태그를 붙일 오브젝트 위치 (three.js 좌표) */
  anchor: THREE.Vector3;
  /** 캐릭터가 멈출 위치 (x, z). 가구 위면 그 윗면에 올라섬 */
  goal: THREE.Vector2;
  /** goal이 높은 곳일 때 걸어가서 점프를 시작할 바닥 위치 */
  approach?: THREE.Vector2;
}

export const LINK_TARGETS: readonly LinkTarget[] = [
  {
    id: 'github',
    label: 'Github',
    pillLabel: 'Github 둘러보기',
    url: 'https://github.com/hanheel',
    arrivalMessage: 'Github를 새 탭으로 엶 (시안이라 생략)',
    anchor: new THREE.Vector3(7.72, 4.15, 0.45),
    goal: new THREE.Vector2(7.65, 4.0),
  },
  {
    id: 'blog',
    label: '기술블로그',
    pillLabel: '기술블로그 읽기',
    url: '#/blog',
    arrivalMessage: '기술블로그를 새 탭으로 엶 (시안이라 생략)',
    anchor: new THREE.Vector3(0.5, 4.2, 6.3),
    goal: new THREE.Vector2(1.7, 6.3),
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    pillLabel: 'LinkedIn 보기',
    // TODO: LinkedIn 주소 확정 후 입력
    url: '',
    arrivalMessage: 'LinkedIn을 새 탭으로 엶 (시안이라 생략)',
    anchor: new THREE.Vector3(2.8, 5.95, 0.05),
    // NOTE: 액자가 침대 위 벽에 걸려 있어 침대 이불 위까지 올라감
    goal: new THREE.Vector2(2.8, 2.2),
    approach: new THREE.Vector2(2.8, 5.0),
  },
];
