import { defineConfig } from 'vite';

// NOTE: GitHub Pages는 https://hanheel.github.io/hamster-room/ 하위 경로로 서비스되므로 빌드할 때만 base를 바꿈
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/hamster-room/' : '/',
}));
