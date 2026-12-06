import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // e2e/ は Playwright で動かすので、Vitest は src/ のテストだけを見る
    include: ['src/**/*.test.ts'],
  },
});
