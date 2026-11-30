import * as THREE from 'three';

import fragmentShader from './shaders/colorReveal.frag?raw';
import vertexShader from './shaders/colorReveal.vert?raw';

const RADIUS = 100;
const RADIUS_PORTRAIT = 70;
const FEATHER = 26;

/**
 * 장면 전체를 흑백으로 그리고, 지정한 원 안쪽만 원래 색을 남기는 후처리
 * - 장면을 render target에 먼저 그린 뒤 full-screen quad에서 합성
 */
export class ColorReveal {
  private readonly target = new THREE.WebGLRenderTarget(1, 1, { samples: 4, type: THREE.HalfFloatType });
  private readonly material: THREE.ShaderMaterial;
  private readonly quadScene = new THREE.Scene();
  private readonly quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private pixelRatio = 1;
  private height = 1;

  constructor() {
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        tScene: { value: this.target.texture },
        uCenter: { value: new THREE.Vector2() },
        uRadius: { value: RADIUS },
        uFeather: { value: FEATHER },
      },
      vertexShader,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      premultipliedAlpha: true,
      blending: THREE.NoBlending,
    });
    this.quadScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material));
  }

  setSize(width: number, height: number, pixelRatio: number): void {
    this.pixelRatio = pixelRatio;
    this.height = height;
    this.target.setSize(width * pixelRatio, height * pixelRatio);
    const radius = width < height ? RADIUS_PORTRAIT : RADIUS;
    this.setUniform('uRadius', radius * pixelRatio);
    this.setUniform('uFeather', FEATHER * pixelRatio);
  }

  /** 원 중심을 CSS 픽셀(좌상단 원점) 기준으로 지정 */
  setCenter(x: number, y: number): void {
    const center = this.material.uniforms.uCenter?.value;
    if (center instanceof THREE.Vector2) {
      center.set(x * this.pixelRatio, (this.height - y) * this.pixelRatio);
    }
  }

  render(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera): void {
    renderer.setRenderTarget(this.target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(this.quadScene, this.quadCamera);
  }

  private setUniform(name: 'uRadius' | 'uFeather', value: number): void {
    const uniform = this.material.uniforms[name];
    if (uniform) uniform.value = value;
  }
}
