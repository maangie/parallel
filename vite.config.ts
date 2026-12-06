import { defineConfig } from 'vitest/config';

export default defineConfig({
  // 相対パスで出力し、手元の / でも GitHub Pages の /parallel/ でも、同じビルドが動くようにする
  base: './',
  test: {
    // e2e/ は Playwright で動かすので、Vitest は src/ のテストだけを見る
    include: ['src/**/*.test.ts'],
  },
});
