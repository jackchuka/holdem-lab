import { expect, test, type Page } from '@playwright/test';

async function readCards(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'カードの基本' }).click();
  await expect(page.locator('.reader-title')).toHaveText('カードの基本');
  await page.locator('.reader-end').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: '← 目次' }).click();
}

test('reads a lesson to the end and marks it read in the table of contents', async ({ page }) => {
  await readCards(page);
  await expect(page.getByRole('button', { name: /カードの基本/ }).locator('.mark')).toHaveText('✓');
  await expect(page.getByText('1 / 10 読んだ')).toBeVisible();
});

test('solves the basics quiz to the end and shows the score', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '基本ルールのクイズ' }).click();
  const score = page.getByText(/問中 \d+ 問正解/);
  for (let i = 0; i < 40 && !(await score.isVisible()); i++) {
    await page.locator('.opt:enabled').first().click();
    const confirm = page.getByRole('button', { name: '決定' });
    if (await confirm.isVisible()) await confirm.click();
    await page.getByRole('button', { name: /^(次へ|結果を見る)$/ }).click();
  }
  await expect(score).toBeVisible();
  await page.getByRole('button', { name: '目次へ戻る' }).click();
  await expect(page.locator('.toc-item .score').first()).toBeVisible();
});

test('plays the basic practice hand through to the result', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '基本の1ハンド' }).click();
  const result = page.getByRole('heading', { name: '結果' });
  for (let i = 0; i < 120 && !(await result.isVisible()); i++) {
    const actions = page.locator('.practice-actions .btn');
    if (await actions.first().isVisible()) {
      const n = await actions.count();
      for (let k = 0; k < n && (await actions.first().isVisible()); k++) {
        const before = await page.locator('.practice-say').innerText();
        await actions.nth(k).click();
        if ((await page.locator('.practice-say').innerText()) !== before) break;
      }
    } else {
      await page.getByRole('button', { name: /^(次へ|結果を見る)$/ }).click();
    }
  }
  await expect(result).toBeVisible();
  await page.getByRole('button', { name: '目次へ戻る' }).click();
  await expect(page.getByRole('button', { name: /基本の1ハンド/ }).locator('.score')).toBeVisible();
});

test('clears the read marks with 最初からやり直す', async ({ page }) => {
  await readCards(page);
  await expect(page.getByText('1 / 10 読んだ')).toBeVisible();
  await page.getByRole('button', { name: '設定' }).click();
  await page.getByRole('button', { name: '最初からやり直す' }).click();
  await page.getByRole('button', { name: '閉じる' }).click();
  await expect(page.getByText('0 / 10 読んだ')).toBeVisible();
  await expect(page.locator('.toc-item .mark', { hasText: '✓' })).toHaveCount(0);
});

test('links back to the holdem-lab home page', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'holdem-lab' })).toHaveAttribute('href', 'http://localhost:5170/');
});
