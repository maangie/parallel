import { expect, test, type Page } from '@playwright/test';

/**
 * 画面の色を種類ごとに数えた結果。
 */
type ColorCounts = {
  /** 空色の画素の数 */
  sky: number;
  /** 緑(床)の画素の数 */
  green: number;
  /** 画面の左半分にある灰色(円柱)の画素の数 */
  grayLeft: number;
  /** 画面の右半分にある灰色(円柱)の画素の数 */
  grayRight: number;
};

/**
 * 画面のスクリーンショットを撮り、空・床・円柱の色の画素を数える。
 * WebGL の canvas は描画のたびに中身が消えるので、canvas からではなくスクリーンショットから読む。
 *
 * @param page - 調べるページ
 * @returns 色の種類ごとの画素の数
 */
const countColors = async (page: Page): Promise<ColorCounts> => {
  const png = (await page.screenshot()).toString('base64');
  return page.evaluate(async (base64) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const canvas = new OffscreenCanvas(image.width, image.height);
    const context = canvas.getContext('2d')!;
    context.drawImage(image, 0, 0);
    const { data, width } = context.getImageData(0, 0, image.width, image.height);
    const counts = { sky: 0, green: 0, grayLeft: 0, grayRight: 0 };
    for (let i = 0; i < data.length; i += 4) {
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      const x = (i / 4) % width;
      if (Math.abs(r - 0x87) < 25 && Math.abs(g - 0xce) < 25 && Math.abs(b - 0xeb) < 25) {
        counts.sky++;
      } else if (g > 60 && g > r * 2 && g > b * 2) {
        counts.green++;
      } else if (Math.abs(r - g) < 12 && Math.abs(g - b) < 12 && r > 60 && r < 245) {
        if (x < width / 2) counts.grayLeft++;
        else counts.grayRight++;
      }
    }
    return counts;
  }, png);
};

/**
 * ページを開き、OrbitControls の読み込みまで済むのを待つ。
 *
 * @param page - 開くページ
 */
const openApp = async (page: Page) => {
  const controlsLoaded = page.waitForResponse((response) => /OrbitControls.*\.js$/.test(response.url()));
  // baseURL(/parallel/)からの相対パスで開く
  await page.goto('./');
  await expect(page).toHaveURL(/\/parallel\/$/);
  await controlsLoaded;
  await expect(page.locator('canvas')).toBeVisible();
};

test.describe('🌐 ページの表示', () => {
  test('📄 タイトルが「Three.js App」になっている', async ({ page }) => {
    await openApp(page);
    await expect(page).toHaveTitle('Three.js App');
  });

  test('🖼️ canvas が 1 枚だけあり、画面いっぱいの大きさで描かれる', async ({ page }) => {
    await openApp(page);
    const canvas = page.locator('canvas');
    await expect(canvas).toHaveCount(1);
    const box = await canvas.boundingBox();
    expect(box).toMatchObject({ x: 0, y: 0, width: 1280, height: 720 });
  });

  test('🧯 読み込みから描画まで、エラーが 1 つも出ない', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(`💥 ${error.message}`));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(`🚨 ${message.text()}`);
    });
    await openApp(page);
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
  });
});

test.describe('🎨 シーンの描画', () => {
  test('🌤️ 空・🟩 床・🏛️ 2 本の円柱が、どれも画面に映っている', async ({ page }) => {
    await openApp(page);
    await expect(async () => {
      const { sky, green, grayLeft, grayRight } = await countColors(page);
      expect(sky, '🌤️ 空').toBeGreaterThan(1280 * 720 * 0.2);
      expect(green, '🟩 床').toBeGreaterThan(1280 * 720 * 0.05);
      expect(grayLeft, '🏛️ 左の円柱').toBeGreaterThan(500);
      expect(grayRight, '🏛️ 右の円柱').toBeGreaterThan(500);
    }).toPass();
  });

  test('⚖️ 2 本の円柱は左右対称に映っている', async ({ page }) => {
    await openApp(page);
    const { grayLeft, grayRight } = await countColors(page);
    expect(grayLeft / grayRight).toBeGreaterThan(0.8);
    expect(grayLeft / grayRight).toBeLessThan(1.25);
  });
});

test.describe('🖱️ マウス操作 (OrbitControls)', () => {
  test('🔄 ドラッグすると視点が回り、⚖️ 左右の対称がくずれる', async ({ page }) => {
    await openApp(page);
    const before = await page.screenshot();
    await page.mouse.move(640, 360);
    await page.mouse.down();
    await page.mouse.move(840, 360, { steps: 10 });
    await page.mouse.up();
    await expect.poll(async () => (await page.screenshot()).equals(before)).toBe(false);
    const { sky, green, grayLeft, grayRight } = await countColors(page);
    expect(sky, '🌤️ 空は映ったまま').toBeGreaterThan(0);
    expect(green, '🟩 床も映ったまま').toBeGreaterThan(0);
    const ratio = grayLeft / grayRight;
    expect(ratio < 0.8 || ratio > 1.25, `⚖️ 左右の円柱の比 ${ratio.toFixed(2)} が 1 から離れる`).toBe(true);
  });

  test('🔍 ホイールでズームすると、床が大きく映る', async ({ page }) => {
    await openApp(page);
    const before = await countColors(page);
    await page.mouse.move(640, 360);
    await page.mouse.wheel(0, -500);
    await expect.poll(async () => (await countColors(page)).green).toBeGreaterThan(before.green * 1.2);
  });
});
