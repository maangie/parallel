import { defineConfig, devices } from '@playwright/test';

/** CI の上で動いているか */
const isCI = !!process.env.CI;

/** E2E テストで開くプレビューサーバーのポート */
const PORT = 4173;

/** GitHub Pages と同じく、サブパスの下で配信して確かめる */
const BASE_PATH = '/parallel/';

/** E2E テストで開く URL */
const BASE_URL = `http://localhost:${PORT}${BASE_PATH}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    viewport: { width: 1280, height: 720 },
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [{
    name: 'chromium',
    use: {
      ...devices['Desktop Chrome'],
      viewport: { width: 1280, height: 720 },
      // GPU のない CI でも同じように WebGL を描けるよう、ソフトウェア描画(SwiftShader)を使う
      launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
    },
  }],
  webServer: {
    command: `yarn build && yarn preview --port ${PORT} --strictPort --base ${BASE_PATH}`,
    url: BASE_URL,
    reuseExistingServer: !isCI,
    timeout: 120_000,
  },
});
