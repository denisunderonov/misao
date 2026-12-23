import { expect, test } from '@playwright/test';

test('страница появляется после загрузки изображения и не блокируется при ошибке', async ({ page }) => {
  let releaseImage!: () => void;
  const imageReleased = new Promise<void>((resolve) => { releaseImage = resolve; });
  let requestStarted!: () => void;
  const requested = new Promise<void>((resolve) => { requestStarted = resolve; });
  await page.route('**/images/algorithms/binary-search.png', async (route) => {
    requestStarted();
    await imageReleased;
    await route.continue();
  });
  await page.goto('./#/subjects/algorithms/topics/binary-search', { waitUntil: 'domcontentloaded' });
  await requested;
  await expect(page.getByRole('status')).toHaveText('Загрузка материалов…');
  await expect(page.getByRole('heading', { name: 'Бинарный поиск' })).toBeHidden();
  releaseImage();
  await expect(page.getByRole('heading', { name: 'Бинарный поиск' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveCount(0);
  await page.unroute('**/images/algorithms/binary-search.png');
  await page.route('**/images/algorithms/one-pass.png', (route) => route.abort());
  await page.goto('./#/subjects/algorithms/topics/one-pass', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Проход по списку' })).toBeVisible();
});
