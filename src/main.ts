import './styles/main.css';
import './styles/blog.css';

import * as THREE from 'three';

import { renderBlog } from './blog/blogView';
import { navigate, onRouteChange, parseRoute, ROUTE_HASH, type Route } from './blog/router';
import { createHamster } from './character/hamster';
import { CharacterController } from './character/controller';
import { PopAnimation } from './character/popAnimation';
import { WalkAnimation } from './character/walkAnimation';
import { LINK_TARGETS } from './config/links';
import { ColorReveal } from './effects/colorReveal';
import { Keyboard } from './input/keyboard';
import { CharacterBody } from './physics/characterBody';
import { buildRoom } from './scene/room';
import { addLights, createCamera, createRenderer, fitCamera } from './scene/setup';
import { createPills } from './ui/pills';
import { createTags } from './ui/tags';
import { createToast } from './ui/toast';

const START_POSITION = new THREE.Vector2(6.6, 6.3);
/** 컬러 원 중심을 캐릭터 발이 아닌 몸통 높이에 맞춤 */
const REVEAL_CENTER_HEIGHT = 0.45;
const MAX_FRAME_DT = 0.05;
/** 이 거리 안에 들어가면 해당 링크가 자동으로 선택됨 */
const NEAR_DISTANCE = 1.3;

const getElement = (id: string): HTMLElement => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`#${id} element not found`);
  return element;
};

const stage = getElement('stage');
const pillsContainer = getElement('pills');
const focusHint = getElement('focusHint');
const blogContainer = getElement('blog');
const showToast = createToast(getElement('toast'));

// scene
const renderer = createRenderer(stage);
const camera = createCamera();
const scene = new THREE.Scene();
addLights(scene);
const room = buildRoom();
scene.add(room.group);

// character
const hamster = createHamster();
scene.add(hamster.root);
const body = new CharacterBody(room.colliders, START_POSITION);
const walkAnimation = new WalkAnimation(hamster);
const popAnimation = new PopAnimation(hamster);
const colorReveal = new ColorReveal();

// selection + input
let selected = 0;
const tags = createTags(stage, LINK_TARGETS);

const select = (index: number) => {
  selected = (index + LINK_TARGETS.length) % LINK_TARGETS.length;
  pills.setActive(selected);
  tags.setActive(selected);
};

/** 사이트 안 주소(#/...)는 화면 전환, 외부 주소는 새 탭, 주소가 없으면 토스트 */
const openLink = (index: number) => {
  const target = LINK_TARGETS[index];
  if (!target) return;
  if (target.url.startsWith('#')) navigate(target.url);
  else if (target.url) window.open(target.url, '_blank', 'noopener');
  else showToast(target.arrivalMessage);
};

/** 걸어가지 않고 목적지로 바로 순간이동한 뒤 링크를 엶 (pill 클릭, Enter 공통) */
const teleportToSelected = () => {
  const index = selected;
  const target = LINK_TARGETS[index];
  if (!target || popAnimation.isPlaying) return;
  controller.stop();
  popAnimation.play({
    onSwap: () => {
      body.teleport(target.goal);
      walkAnimation.faceCamera();
    },
    // NOTE: 클릭 후 1초 안에 열리므로 브라우저의 팝업 차단(사용자 동작 후 일정 시간 내 허용)에 걸리지 않음
    onDone: () => openLink(index),
  });
};

/** 캐릭터 근처에 있는 링크. 없으면 -1 */
let nearIndex = -1;

const findNearIndex = (): number => {
  let nearest = -1;
  let nearestDistance = NEAR_DISTANCE;
  LINK_TARGETS.forEach((target, index) => {
    const distance = target.goal.distanceTo(body.position);
    if (distance >= nearestDistance) return;
    nearest = index;
    nearestDistance = distance;
  });
  return nearest;
};

/** 새 링크 근처에 들어갈 때만 선택을 바꿈. 근처에 머무는 동안에는 ↑↓ 선택을 덮어쓰지 않음 */
const updateNearSelection = () => {
  const index = findNearIndex();
  if (index === nearIndex) return;
  nearIndex = index;
  if (index !== -1) select(index);
};

/** 선택한 링크 근처에 있으면 바로 열고, 멀리 있으면 순간이동 후 엶 */
const confirmSelected = () => {
  if (popAnimation.isPlaying) return;
  if (nearIndex === selected) openLink(selected);
  else teleportToSelected();
};

const pills = createPills({
  container: pillsContainer,
  targets: LINK_TARGETS,
  onPick: (index) => {
    // NOTE: 블로그 화면에서는 방이 가려져 있어 순간이동 없이 바로 이동
    if (isBlogOpen) {
      openLink(index);
      return;
    }
    select(index);
    confirmSelected();
    stage.focus();
  },
});

const keyboard = new Keyboard({
  onMoveStart: () => controller.takeManualControl(),
  onSelectPrev: () => select(selected - 1),
  onSelectNext: () => select(selected + 1),
  onConfirm: confirmSelected,
  onJump: () => body.jump(),
});
const controller = new CharacterController(body, keyboard);

select(0);

// blog
let isBlogOpen = false;
const applyRoute = (route: Route) => {
  isBlogOpen = route.view !== 'room';
  keyboard.enabled = !isBlogOpen;
  document.body.classList.toggle('is-blog', isBlogOpen);
  if (isBlogOpen) select(LINK_TARGETS.findIndex((target) => target.url === ROUTE_HASH.list));
  renderBlog(blogContainer, route);
  if (!isBlogOpen) stage.focus();
};
onRouteChange(applyRoute);
applyRoute(parseRoute());

window.addEventListener('keydown', (event) => {
  if (event.code !== 'Escape' || !isBlogOpen) return;
  navigate(parseRoute().view === 'post' ? ROUTE_HASH.list : ROUTE_HASH.room);
});

stage.addEventListener('focus', () => {
  focusHint.style.opacity = '0';
});

// resize
let viewWidth = 1;
let viewHeight = 1;
const resize = () => {
  const rect = stage.getBoundingClientRect();
  viewWidth = Math.max(1, rect.width);
  viewHeight = Math.max(1, rect.height);
  renderer.setSize(viewWidth, viewHeight, false);
  colorReveal.setSize(viewWidth, viewHeight, renderer.getPixelRatio());
  fitCamera(camera, viewWidth / viewHeight);
};
new ResizeObserver(resize).observe(stage);
resize();

// loop
const projected = new THREE.Vector3();
const toScreen = (point: THREE.Vector3): [number, number] => {
  projected.copy(point).project(camera);
  return [((projected.x + 1) / 2) * viewWidth, ((1 - projected.y) / 2) * viewHeight];
};

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), MAX_FRAME_DT);
  // NOTE: 블로그 화면에서는 방이 가려져 있어 계산과 렌더를 멈춤
  if (isBlogOpen) return;

  popAnimation.update(dt);
  const movement = popAnimation.isPlaying ? { dx: 0, dz: 0 } : controller.update(dt);
  body.update(dt);
  hamster.root.position.set(body.position.x, body.height + 0.03, body.position.y);
  // NOTE: 혼자 배회하다 지나가는 것만으로 선택이 바뀌지 않게 직접 움직일 때만 자동 선택
  if (!popAnimation.isPlaying && !controller.isWandering) updateNearSelection();
  walkAnimation.update(dt, { ...movement, walking: body.grounded && (movement.dx !== 0 || movement.dz !== 0) });

  const [centerX, centerY] = toScreen(
    new THREE.Vector3(body.position.x, body.height + REVEAL_CENTER_HEIGHT, body.position.y),
  );
  colorReveal.setCenter(centerX, centerY);
  tags.update(toScreen);
  colorReveal.render(renderer, scene, camera);
});
