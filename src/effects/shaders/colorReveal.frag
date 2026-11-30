uniform sampler2D tScene;
uniform vec2 uCenter;   // 원 중심 (drawing buffer 픽셀, 좌하단 원점)
uniform float uRadius;  // 원 반지름 (픽셀)
uniform float uFeather; // 가장자리가 흐려지는 폭 (픽셀)

varying vec2 vUv;

const float GRAY_SCALE = 0.84;
const float GRAY_LIFT = 0.15;
const float RING_INSET = 5.0;
const float RING_OPACITY = 0.45;

void main() {
  vec4 src = texture2D(tScene, vUv);
  float alpha = src.a;
  // render target은 premultiplied linear 값이라 되돌린 뒤 sRGB로 변환
  vec3 color = pow(max(src.rgb / max(alpha, 0.0001), 0.0), vec3(1.0 / 2.2));

  float luminance = dot(color, vec3(0.299, 0.587, 0.114));
  vec3 gray = vec3(luminance * GRAY_SCALE + GRAY_LIFT);

  float dist = distance(gl_FragCoord.xy, uCenter);
  float reveal = 1.0 - smoothstep(uRadius - uFeather, uRadius, dist);
  vec3 result = mix(gray, color, reveal);

  float ring = (1.0 - smoothstep(0.0, 1.3, abs(dist - (uRadius - RING_INSET)))) * RING_OPACITY;
  result = mix(result, vec3(1.0), ring);

  float outAlpha = max(alpha, ring);
  gl_FragColor = vec4(result * outAlpha, outAlpha);
}
