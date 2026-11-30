import * as THREE from 'three';

const CAMERA_TARGET = new THREE.Vector3(4.8, 2.6, 4.8);
const CAMERA_OFFSET = new THREE.Vector3(30, 25, 30);
/** 화면 세로에 들어갈 월드 단위 높이. 작을수록 방이 크게 보임 */
const FRUSTUM_HEIGHT = 17;

export function createRenderer(container: HTMLElement): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  // NOTE: sRGB 변환은 colorReveal shader에서 직접 하므로 출력은 linear 그대로 둠
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.prepend(renderer.domElement);
  return renderer;
}

export function createCamera(): THREE.OrthographicCamera {
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  camera.position.copy(CAMERA_TARGET).add(CAMERA_OFFSET);
  camera.lookAt(CAMERA_TARGET);
  return camera;
}

export function fitCamera(camera: THREE.OrthographicCamera, aspect: number): void {
  // NOTE: 세로 화면에서는 방 가로폭이 잘리지 않게 높이를 늘림
  const height = aspect < 1 ? (FRUSTUM_HEIGHT / aspect) * 0.85 : FRUSTUM_HEIGHT;
  camera.left = (-height * aspect) / 2;
  camera.right = (height * aspect) / 2;
  camera.top = height / 2;
  camera.bottom = -height / 2;
  camera.updateProjectionMatrix();
}

export function addLights(scene: THREE.Scene): void {
  scene.add(new THREE.HemisphereLight('#ffffff', '#cbbfae', 1.6));

  const sun = new THREE.DirectionalLight('#fff4e4', 2.2);
  sun.position.set(14, 18, 10);
  sun.target.position.set(4, 0, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 });
  sun.shadow.bias = -0.0005;
  sun.shadow.radius = 4;
  scene.add(sun, sun.target);
}
