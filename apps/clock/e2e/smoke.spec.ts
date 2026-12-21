import { expect, test, type Page } from '@playwright/test';

const structure = {
  name: '年末ホームゲーム',
  startingStack: 20000,
  levels: [
    { type: 'level', minutes: 15, sb: 100, bb: 200, ante: 200 },
    { type: 'level', minutes: 15, sb: 200, bb: 400, ante: 400 },
    { type: 'break', minutes: 10 },
    { type: 'level', minutes: 20, sb: 300, bb: 600, ante: 600 },
  ],
};

async function startTournament(page: Page) {
  await page.goto('/');
  await page.getByRole('textbox').fill(JSON.stringify(structure));
  await page.getByRole('button', { name: '取り込む' }).click();
  await page.getByRole('button', { name: 'この内容で始める' }).click();
  await page.getByRole('button', { name: '開始' }).click();
  await expect(page.getByRole('button', { name: '一時停止' })).toBeVisible();
}

test('shows the same clock to a participant who opens the shared URL', async ({ page, context }) => {
  await startTournament(page);
  await expect(page.locator('.qr-revision').first()).toHaveText('更新 #2');
  const url = await page.getByTestId('qr').getAttribute('data-url');
  expect(url).toContain('#v1.');

  const participant = await context.newPage();
  await participant.goto(url!);
  await expect(participant.getByText('LEVEL 1')).toBeVisible();
  await expect(participant.getByText('100 / 200')).toBeVisible();
  await expect(participant.getByText(/更新 #2 ·/)).toBeVisible();
  await page.getByRole('button', { name: 'QR を表示' }).click();
  await expect(page.locator('.qr-full .qr-revision')).toHaveText('更新 #2');
});

test('keeps the clock in place when it is paused', async ({ page }) => {
  await startTournament(page);
  const time = page.locator('.face-time').first();
  const before = await time.boundingBox();
  await page.getByRole('button', { name: '一時停止' }).click();
  await expect(page.getByText('一時停止中').first()).toBeVisible();
  expect(await time.boundingBox()).toEqual(before);
});

test.describe('on a desktop screen', () => {
  test.use({ viewport: { width: 1280, height: 800 }, hasTouch: false, isMobile: false });

  test('shows the clock, the QR code and the player controls together', async ({ page }) => {
    await startTournament(page);
    await expect(page.getByText('LEVEL 1').first()).toBeInViewport();
    await expect(page.getByTestId('qr')).toBeInViewport();
    await expect(page.getByRole('button', { name: '−1 脱落' })).toBeInViewport();
  });
});
