import { expect, test } from '@playwright/test';

test('новая страница не показывается до загрузки изображения, ошибка не блокирует переход', async ({ page }) => {
  await page.goto('./#/subjects/algorithms', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Алгоритмы', level: 1 })).toBeVisible();
  let releaseImage!: () => void;
  const imageReleased = new Promise<void>((resolve) => { releaseImage = resolve; });
  let requestStarted!: () => void;
  const requested = new Promise<void>((resolve) => { requestStarted = resolve; });
  await page.route('**/images/algorithms/binary-search.png', async (route) => {
    requestStarted();
    await imageReleased;
    await route.continue();
  });
  await page.locator('a[href$="/topics/binary-search"]').click();
  await requested;
  await page.waitForTimeout(3500);
  await expect(page.getByRole('heading', { name: 'Алгоритмы', level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Бинарный поиск', level: 1 })).toBeHidden();
  await expect(page.getByText('Загрузка материалов…')).toHaveCount(0);
  releaseImage();
  await expect(page.getByRole('heading', { name: 'Бинарный поиск', level: 1 })).toBeVisible();
  await page.unroute('**/images/algorithms/binary-search.png');
  await page.route('**/images/algorithms/one-pass.png', (route) => route.abort());
  await page.goto('./#/subjects/algorithms/topics/one-pass', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Проход по списку' })).toBeVisible();
});

test('обе иллюстрации совёнка загружены до показа поиска', async ({ page }) => {
  let releaseImage!: () => void;
  const imageReleased = new Promise<void>((resolve) => { releaseImage = resolve; });
  let requestStarted!: () => void;
  const requested = new Promise<void>((resolve) => { requestStarted = resolve; });
  await page.route('**/images/owl-not-found.png', async (route) => {
    requestStarted();
    await imageReleased;
    await route.continue();
  });
  await page.goto('./#/knowledge', { waitUntil: 'domcontentloaded' });
  await requested;
  await expect(page.getByRole('heading', { name: 'База знаний', level: 1 })).toBeHidden();
  releaseImage();
  await expect(page.getByRole('heading', { name: 'База знаний', level: 1 })).toBeVisible();
  await page.getByLabel('Поиск по названию').fill('несуществующая тема');
  await expect(page.locator('img[src*="owl-not-found"]:visible')).toHaveJSProperty('complete', true);
});
